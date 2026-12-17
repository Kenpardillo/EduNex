const { spawn } = require('child_process');
const path = require('path');
const pool = require('../config/db');

const PROJECT_ROOT = path.resolve(__dirname, '../..');
const RECOMMENDER_PATH = path.join(PROJECT_ROOT, 'ai', '04_recommend_products.py');
const PYTHON_EXECUTABLE = process.env.PYTHON_EXECUTABLE || (
  process.platform === 'win32'
    ? path.join(PROJECT_ROOT, 'venv', 'Scripts', 'python.exe')
    : 'python3'
);
const VALID_CATEGORIES = new Set([
  'School Supplies',
  'Electronics',
  'Bags & Accessories',
  'Books & Notebooks',
  'Other',
]);
const CACHE_TTL_MS = 30_000;
const MAX_RECOMMENDER_PROCESSES = 2;
const MAX_PROCESS_OUTPUT_BYTES = 2 * 1024 * 1024;
const RECOMMENDER_TIMEOUT_MS = 30_000;
const MAX_CACHED_RECOMMENDATIONS = 100;
const recommendationCache = new Map();
const inFlightRecommendations = new Map();
const processQueue = [];
let activeProcesses = 0;

function numberOrNull(value) {
  if (value === null || value === undefined || value === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function withRecommenderSlot(task) {
  return new Promise((resolve, reject) => {
    const run = async () => {
      activeProcesses += 1;
      try {
        resolve(await task());
      } catch (error) {
        reject(error);
      } finally {
        activeProcesses -= 1;
        const next = processQueue.shift();
        if (next) next();
      }
    };

    if (activeProcesses < MAX_RECOMMENDER_PROCESSES) run();
    else processQueue.push(run);
  });
}

function runRecommender(payload) {
  return withRecommenderSlot(() => new Promise((resolve, reject) => {
    const child = spawn(PYTHON_EXECUTABLE, [RECOMMENDER_PATH, '--api'], {
      cwd: PROJECT_ROOT,
      windowsHide: true,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    let outputExceeded = false;
    let timedOut = false;
    let stdoutBytes = 0;
    const timeout = setTimeout(() => {
      timedOut = true;
      child.kill();
    }, RECOMMENDER_TIMEOUT_MS);

    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (chunk) => {
      stdout += chunk;
      stdoutBytes += Buffer.byteLength(chunk, 'utf8');
      if (stdoutBytes > MAX_PROCESS_OUTPUT_BYTES) {
        outputExceeded = true;
        child.kill();
      }
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk;
    });
    child.on('error', (error) => {
      clearTimeout(timeout);
      reject(error);
    });
    child.on('close', (code) => {
      clearTimeout(timeout);
      if (timedOut) {
        reject(new Error('Recommendation engine timed out.'));
        return;
      }
      if (outputExceeded) {
        reject(new Error('Recommendation engine output exceeded its limit.'));
        return;
      }
      if (code !== 0) {
        reject(new Error(`Recommendation engine exited with code ${code}: ${stderr.trim()}`));
        return;
      }

      try {
        const result = JSON.parse(stdout);
        if (result.error) {
          reject(new Error(result.error));
          return;
        }
        resolve(result);
      } catch (error) {
        reject(new Error(`Recommendation engine returned invalid output: ${error.message}`));
      }
    });
    child.stdin.on('error', reject);
    child.stdin.end(JSON.stringify(payload));
  }));
}

async function getSalesPopularityJoin() {
  let columns;
  try {
    const [rows] = await pool.query('SHOW COLUMNS FROM sales_history');
    columns = new Set(rows.map((row) => row.Field));
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') {
      return {
        join: 'LEFT JOIN (SELECT NULL AS product_id, NULL AS popularity WHERE 1 = 0) sales ON sales.product_id = p.product_id',
        available: false,
      };
    }
    throw error;
  }

  const dateFilter = columns.has('sale_date')
    ? 'WHERE sh.sale_date >= DATE_SUB(CURDATE(), INTERVAL 180 DAY)'
    : '';
  let salesQuery;

  if (columns.has('listing_id') && columns.has('quantity')) {
    salesQuery = `
      SELECT sp.product_id, SUM(sh.quantity) AS popularity
      FROM sales_history sh
      JOIN store_products sp ON sp.listing_id = sh.listing_id
      ${dateFilter}
      GROUP BY sp.product_id
    `;
  } else if (columns.has('product_id') && (columns.has('quantity_sold') || columns.has('quantity'))) {
    const quantityColumn = columns.has('quantity_sold') ? 'sh.quantity_sold' : 'sh.quantity';
    salesQuery = `
      SELECT sh.product_id, SUM(${quantityColumn}) AS popularity
      FROM sales_history sh
      ${dateFilter}
      GROUP BY sh.product_id
    `;
  } else {
    return {
      join: 'LEFT JOIN (SELECT NULL AS product_id, NULL AS popularity WHERE 1 = 0) sales ON sales.product_id = p.product_id',
      available: false,
    };
  }

  return {
    join: `LEFT JOIN (${salesQuery}) sales ON sales.product_id = p.product_id`,
    available: true,
  };
}

async function loadCatalog() {
  const sales = await getSalesPopularityJoin();
  const [products] = await pool.query(`
    SELECT
      p.product_id,
      p.product_name,
      p.brand,
      p.description,
      p.image_url,
      c.category_name,
      MIN(CASE
        WHEN sp.is_available = 1 AND sp.stock_quantity > 0 AND sp.price > 0
        THEN sp.price
      END) AS price,
      COALESCE(sales.popularity, 0) AS popularity
    FROM products p
    LEFT JOIN categories c ON c.category_id = p.category_id
    LEFT JOIN store_products sp ON sp.product_id = p.product_id
    ${sales.join}
    GROUP BY
      p.product_id, p.product_name, p.brand, p.description, p.image_url,
      c.category_name, sales.popularity
    ORDER BY p.product_name ASC
  `);
  const [listings] = await pool.query(`
    SELECT
      sp.product_id,
      sp.price,
      s.store_id,
      s.store_name,
      s.address,
      s.city,
      s.latitude,
      s.longitude
    FROM store_products sp
    JOIN stores s ON s.store_id = sp.store_id
    WHERE sp.is_available = 1
      AND sp.stock_quantity > 0
      AND sp.price > 0
    ORDER BY sp.product_id ASC, sp.price ASC, s.store_name ASC
  `);

  const storesByProduct = new Map();
  for (const listing of listings) {
    const productId = Number(listing.product_id);
    const stores = storesByProduct.get(productId) || [];
    stores.push({
      store_id: Number(listing.store_id),
      store_name: listing.store_name,
      address: listing.address,
      city: listing.city,
      latitude: numberOrNull(listing.latitude),
      longitude: numberOrNull(listing.longitude),
      price: numberOrNull(listing.price),
    });
    storesByProduct.set(productId, stores);
  }

  return {
    products: products.map((product) => ({
      ...product,
      product_id: Number(product.product_id),
      price: numberOrNull(product.price),
      popularity: numberOrNull(product.popularity) || 0,
      available_stores: storesByProduct.get(Number(product.product_id)) || [],
    })),
    popularityAvailable: sales.available,
  };
}

async function getRecommendationData({ productName, budget, category }) {
  const cacheKey = JSON.stringify([productName.toLocaleLowerCase(), budget, category]);
  const cached = recommendationCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.data;
  if (inFlightRecommendations.has(cacheKey)) return inFlightRecommendations.get(cacheKey);

  const task = (async () => {
    const catalog = await loadCatalog();
    const recommendation = await runRecommender({
      product_name: productName,
      budget,
      category,
      products: catalog.products,
    });
    const data = {
      ...recommendation,
      product_name: productName,
      budget,
      category,
      data_source: recommendation.popularity_available
        ? 'Current EduNex catalog, in-stock listings, and recorded sales history.'
        : 'Current EduNex catalog and in-stock listings; no usable sales-history popularity was available.',
      popularity_data_available: catalog.popularityAvailable && recommendation.popularity_available,
      rating_note: 'Product ratings are not stored in EduNex, so no rating is shown.',
      shipping_note: 'Shipping costs are not stored. Comparison totals use listed in-store prices only.',
    };
    if (recommendationCache.size >= MAX_CACHED_RECOMMENDATIONS) {
      const oldestKey = recommendationCache.keys().next().value;
      recommendationCache.delete(oldestKey);
    }
    recommendationCache.set(cacheKey, { data, expiresAt: Date.now() + CACHE_TTL_MS });
    return data;
  })();

  inFlightRecommendations.set(cacheKey, task);
  try {
    return await task;
  } finally {
    inFlightRecommendations.delete(cacheKey);
  }
}

async function recommendProducts(req, res) {
  const productName = typeof req.body?.product_name === 'string'
    ? req.body.product_name.trim()
    : '';
  const budget = Number(req.body?.budget);
  const category = req.body?.category;

  if (!productName || productName.length > 150) {
    return res.status(400).json({
      success: false,
      message: 'Enter a product name between 1 and 150 characters.',
    });
  }
  if (!Number.isFinite(budget) || budget < 0 || budget > 1_000_000) {
    return res.status(400).json({
      success: false,
      message: 'Budget must be a number between 0 and 1,000,000.',
    });
  }
  if (!VALID_CATEGORIES.has(category)) {
    return res.status(400).json({
      success: false,
      message: 'Select a valid product category.',
    });
  }

  try {
    const data = await getRecommendationData({ productName, budget, category });
    return res.json({ success: true, data });
  } catch (error) {
    console.error('Product recommendation failed:', error);
    return res.status(502).json({
      success: false,
      message: 'Recommendations are temporarily unavailable. Please try again.',
    });
  }
}

async function compareProductPrices(req, res) {
  const productName = typeof req.query.product === 'string' ? req.query.product.trim() : '';
  const requestedProductId = req.query.product_id;
  const productId = requestedProductId === undefined ? null : Number(requestedProductId);

  if (!productName && productId === null) {
    return res.status(400).json({ success: false, message: 'Provide a product name to compare.' });
  }
  if (productId !== null && (!Number.isInteger(productId) || productId <= 0)) {
    return res.status(400).json({ success: false, message: 'Product ID must be a positive integer.' });
  }

  try {
    const [products] = await pool.query(`
      SELECT p.product_id, p.product_name, c.category_name
      FROM products p
      LEFT JOIN categories c ON c.category_id = p.category_id
      WHERE ${productId === null ? 'p.product_name = ?' : 'p.product_id = ?'}
      LIMIT 1
    `, [productId === null ? productName : productId]);
    if (products.length === 0) {
      return res.json({
        success: true,
        data: {
          product: null,
          comparisons: [],
          message: 'This product is not in the current EduNex catalog.',
          note: 'Only current EduNex store listings are compared; no external marketplace prices are used.',
        },
      });
    }

    const product = products[0];
    const [listings] = await pool.query(`
      SELECT
        sp.price AS product_price,
        sp.stock_quantity,
        s.store_id,
        s.store_name,
        s.address,
        s.city,
        s.latitude,
        s.longitude
      FROM store_products sp
      JOIN stores s ON s.store_id = sp.store_id
      WHERE sp.product_id = ?
        AND sp.is_available = 1
        AND sp.stock_quantity > 0
        AND sp.price > 0
      ORDER BY sp.price ASC, s.store_name ASC
    `, [product.product_id]);

    const comparisons = listings.map((listing) => {
      const price = numberOrNull(listing.product_price);
      return {
        store_id: Number(listing.store_id),
        store_name: listing.store_name,
        address: listing.address,
        city: listing.city,
        latitude: numberOrNull(listing.latitude),
        longitude: numberOrNull(listing.longitude),
        product_price: price,
        shipping_cost: null,
        total_price: price,
        rating: null,
        product_link: null,
        stock_quantity: Number(listing.stock_quantity),
      };
    });

    return res.json({
      success: true,
      data: {
        product: {
          product_id: Number(product.product_id),
          product_name: product.product_name,
          category: product.category_name,
        },
        comparisons,
        message: comparisons.length
          ? null
          : 'There are no currently available in-stock store listings for this product.',
        note: 'Shipping costs and ratings are not stored. Total price equals the listed in-store price; pickup only.',
      },
    });
  } catch (error) {
    console.error('Product price comparison failed:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to compare prices right now. Please try again.',
    });
  }
}

module.exports = {
  compareProductPrices,
  recommendProducts,
};
