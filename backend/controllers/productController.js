const pool = require('../config/db');

async function getAllCategories(req, res) {
  try {
    const [rows] = await pool.query(`
      SELECT category_id, category_name, description
      FROM categories
      ORDER BY category_name ASC
    `);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Failed to fetch categories.', error: error.message });
  }
}

async function getAllProducts(req, res) {
  try {
    const conditions = [];
    const params = [];

    if (req.query.search) {
      conditions.push('p.product_name LIKE ?');
      params.push(`%${req.query.search}%`);
    }

    if (req.query.category_id) {
      conditions.push('p.category_id = ?');
      params.push(Number(req.query.category_id));
    }

    let sql = `
      SELECT
        p.product_id,
        p.product_name,
        p.brand,
        p.description,
        p.image_url,
        p.unit,
        p.category_id,
        c.category_name,
        MIN(sp.price) AS lowest_price,
        SUM(sp.stock_quantity) AS total_stock,
        COUNT(sp.listing_id) AS store_count
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.category_id
      LEFT JOIN store_products sp
        ON sp.product_id = p.product_id AND sp.is_available = 1
    `;

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += `
      GROUP BY p.product_id, p.product_name, p.brand, p.description, p.image_url,
               p.unit, p.category_id, c.category_name
      ORDER BY p.product_name ASC
    `;

    const [rows] = await pool.query(sql, params);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Failed to fetch products.', error: error.message });
  }
}

async function getProductById(req, res) {
  try {
    const productId = Number(req.params.id);

    const [rows] = await pool.query(`
      SELECT
        p.product_id,
        p.product_name,
        p.brand,
        p.description,
        p.image_url,
        p.unit,
        p.category_id,
        c.category_name,
        MIN(sp.price) AS lowest_price,
        SUM(sp.stock_quantity) AS total_stock,
        COUNT(sp.listing_id) AS store_count
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.category_id
      LEFT JOIN store_products sp
        ON sp.product_id = p.product_id AND sp.is_available = 1
      WHERE p.product_id = ?
      GROUP BY p.product_id, p.product_name, p.brand, p.description, p.image_url,
               p.unit, p.category_id, c.category_name
    `, [productId]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Failed to fetch product.', error: error.message });
  }
}

async function getProductPrices(req, res) {
  try {
    const productId = Number(req.params.id);

    const [products] = await pool.query(`
      SELECT p.*, c.category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.category_id
      WHERE p.product_id = ?
    `, [productId]);

    if (products.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    const [offers] = await pool.query(`
      SELECT
        sp.listing_id,
        sp.price,
        sp.stock_quantity,
        sp.is_available,
        s.store_id,
        s.store_name,
        s.address,
        s.city
      FROM store_products sp
      JOIN stores s ON sp.store_id = s.store_id
      WHERE sp.product_id = ?
      ORDER BY sp.is_available DESC, sp.price ASC
    `, [productId]);

    res.json({
      success: true,
      data: {
        product: products[0],
        offers,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Failed to fetch product prices.', error: error.message });
  }
}

module.exports = { getAllCategories, getAllProducts, getProductById, getProductPrices };    