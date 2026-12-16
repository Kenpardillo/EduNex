const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const pool = require('../config/db');

const PROJECT_ROOT = path.resolve(__dirname, '../..');
const RECOMMENDER_PATH = path.join(PROJECT_ROOT, 'ai', '04_recommend_products.py');
const MAX_PYTHON_OUTPUT = 1024 * 1024;
const VALID_CATEGORIES = new Set([
  'School Supplies',
  'Electronics',
  'Bags & Accessories',
  'Books & Notebooks',
  'Other',
]);

function runRecommender(payload) {
  return new Promise((resolve, reject) => {
    const localPython = path.join(PROJECT_ROOT, 'venv', 'Scripts', 'python.exe');
    const python = process.env.PYTHON_EXECUTABLE
      || (fs.existsSync(localPython) ? localPython : 'python');
    const child = spawn(python, [RECOMMENDER_PATH, '--api'], {
      cwd: PROJECT_ROOT,
      windowsHide: true,
    });

    let stdout = '';
    let stderr = '';
    let settled = false;

    function finish(error, result) {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      if (error) reject(error);
      else resolve(result);
    }

    const timeout = setTimeout(() => {
      child.kill();
      finish(new Error('Recommendation request timed out.'));
    }, 15000);

    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (chunk) => {
      stdout += chunk;
      if (stdout.length > MAX_PYTHON_OUTPUT) {
        child.kill();
        finish(new Error('Recommendation output exceeded the limit.'));
      }
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk;
    });
    child.on('error', (error) => finish(error));
    child.on('close', (code) => {
      if (settled) return;
      if (code !== 0) {
        finish(new Error(stderr.trim() || `Recommendation process exited with code ${code}.`));
        return;
      }

      try {
        finish(null, JSON.parse(stdout));
      } catch (error) {
        finish(new Error(`Recommendation process returned invalid output: ${error.message}`));
      }
    });

    child.stdin.on('error', (error) => finish(error));
    child.stdin.end(JSON.stringify(payload));
  });
}

async function recommendProducts(req, res) {
  const productName = typeof req.body?.product_name === 'string'
    ? req.body.product_name.trim()
    : '';
  const budget = Number(req.body?.budget);
  const category = req.body?.category;

  if (!productName || productName.length > 120) {
    return res.status(400).json({
      success: false,
      message: 'Enter a product name up to 120 characters long.',
    });
  }

  if (!Number.isFinite(budget) || budget < 0 || budget > 1000000) {
    return res.status(400).json({
      success: false,
      message: 'Enter a valid budget between ₱0 and ₱1,000,000.',
    });
  }

  if (!VALID_CATEGORIES.has(category)) {
    return res.status(400).json({
      success: false,
      message: 'Select a valid product category.',
    });
  }

  try {
    const [salesColumns] = await pool.query('SHOW COLUMNS FROM sales_history');
    const salesFields = new Set(salesColumns.map((column) => column.Field));
    let popularityJoin;

    if (salesFields.has('product_id') && salesFields.has('quantity_sold')) {
      popularityJoin = `
        LEFT JOIN (
          SELECT product_id, SUM(quantity_sold) AS popularity
          FROM sales_history
          GROUP BY product_id
        ) sales ON sales.product_id = p.product_id
      `;
    } else if (salesFields.has('listing_id') && salesFields.has('quantity')) {
      popularityJoin = `
        LEFT JOIN (
          SELECT sp.product_id, SUM(sh.quantity) AS popularity
          FROM sales_history sh
          JOIN store_products sp ON sp.listing_id = sh.listing_id
          GROUP BY sp.product_id
        ) sales ON sales.product_id = p.product_id
      `;
    } else {
      console.warn('sales_history has no supported product popularity columns; using content-based recommendations only.');
      popularityJoin = `
        LEFT JOIN (
          SELECT NULL AS product_id, NULL AS popularity
          WHERE 1 = 0
        ) sales ON sales.product_id = p.product_id
      `;
    }

    const [products] = await pool.query(`
      SELECT
        p.product_id,
        p.product_name,
        p.brand,
        p.description,
        p.image_url,
        c.category_name,
        MIN(CASE WHEN sp.is_available = 1 THEN sp.price END) AS price,
        COALESCE(sales.popularity, 0) AS popularity
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.category_id
      LEFT JOIN store_products sp ON sp.product_id = p.product_id
      ${popularityJoin}
      GROUP BY p.product_id, p.product_name, p.brand, p.description,
               p.image_url, c.category_name, sales.popularity
    `);

    const [listings] = await pool.query(`
      SELECT
        sp.product_id,
        s.store_id,
        s.store_name,
        s.address,
        s.city,
        s.latitude,
        s.longitude
      FROM store_products sp
      JOIN stores s ON s.store_id = sp.store_id
      WHERE sp.is_available = 1
      ORDER BY s.store_name ASC
    `);

    const storesByProduct = new Map();
    for (const listing of listings) {
      const stores = storesByProduct.get(listing.product_id) || [];
      stores.push({
        store_id: listing.store_id,
        store_name: listing.store_name,
        address: listing.address,
        city: listing.city,
        latitude: listing.latitude,
        longitude: listing.longitude,
      });
      storesByProduct.set(listing.product_id, stores);
    }

    const catalog = products.map((product) => ({
      ...product,
      price: product.price === null ? null : Number(product.price),
      popularity: Number(product.popularity) || 0,
      available_stores: storesByProduct.get(product.product_id) || [],
    }));

    const result = await runRecommender({
      product_name: productName,
      budget,
      category,
      products: catalog,
    });

    return res.json({
      success: true,
      data: {
        ...result,
        data_source: 'EduNex product, store listing, and sales-history tables. Supplied seed records are fictional demo data.',
        rating_note: 'Product ratings are not stored in the current database.',
      },
    });
  } catch (error) {
    console.error('recommendProducts error:', error);
    return res.status(500).json({
      success: false,
      message: 'Recommendations are temporarily unavailable. Please try again.',
    });
  }
}

async function compareProductPrices(req, res) {
  const productName = typeof req.query.product === 'string'
    ? req.query.product.trim()
    : '';

  if (!productName || productName.length > 150) {
    return res.status(400).json({
      success: false,
      message: 'Provide a product name up to 150 characters long.',
    });
  }

  try {
    const [products] = await pool.query(`
      SELECT product_id, product_name, image_url
      FROM products
      WHERE product_name = ?
      LIMIT 1
    `, [productName]);

    if (products.length === 0) {
      return res.json({
        success: true,
        data: {
          product: null,
          offers: [],
          note: 'No matching product is listed in the EduNex catalog.',
        },
      });
    }

    const product = products[0];
    const [offers] = await pool.query(`
      SELECT
        s.store_id,
        s.store_name,
        s.address,
        s.city,
        s.latitude,
        s.longitude,
        sp.price AS product_price
      FROM store_products sp
      JOIN stores s ON s.store_id = sp.store_id
      WHERE sp.product_id = ? AND sp.is_available = 1
      ORDER BY sp.price ASC, s.store_name ASC
    `, [product.product_id]);

    return res.json({
      success: true,
      data: {
        product,
        offers: offers.map((offer) => ({
          ...offer,
          product_price: Number(offer.product_price),
          shipping_cost: null,
          total_price: Number(offer.product_price),
          rating: null,
          product_link: null,
          price_basis: 'In-store pickup; shipping is not listed.',
        })),
        note: offers.length
          ? 'Prices are EduNex store listings; the supplied seed records are fictional demo data. Shipping and ratings are not stored.'
          : 'No currently available store listing was found for this product.',
      },
    });
  } catch (error) {
    console.error('compareProductPrices error:', error);
    return res.status(500).json({
      success: false,
      message: 'Price comparison is temporarily unavailable. Please try again.',
    });
  }
}

module.exports = { compareProductPrices, recommendProducts };
