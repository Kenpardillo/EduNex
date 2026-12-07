const pool = require('../config/db');

async function getOverview(req, res) {
  try {
    const [[users]] = await pool.query('SELECT COUNT(*) AS total FROM users');
    const [[stores]] = await pool.query('SELECT COUNT(*) AS total FROM stores');
    const [[products]] = await pool.query('SELECT COUNT(*) AS total FROM products');
    const [[listings]] = await pool.query('SELECT COUNT(*) AS total FROM store_products');

    res.json({
      success: true,
      data: {
        users: users.total,
        stores: stores.total,
        products: products.total,
        listings: listings.total,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to load overview.',
      error: error.message,
    });
  }
}

async function getUsers(req, res) {
  try {
    const [rows] = await pool.query(`
      SELECT user_id, full_name, email, role, phone, created_at
      FROM users
      ORDER BY created_at DESC
    `);

    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to load users.',
      error: error.message,
    });
  }
}

async function getStores(req, res) {
  try {
    const [rows] = await pool.query(`
      SELECT
        s.store_id,
        s.store_name,
        s.address,
        s.city,
        u.full_name AS owner_name,
        u.email AS owner_email,
        COUNT(sp.listing_id) AS product_count
      FROM stores s
      JOIN users u ON s.owner_id = u.user_id
      LEFT JOIN store_products sp ON sp.store_id = s.store_id
      GROUP BY s.store_id, s.store_name, s.address, s.city,
               u.full_name, u.email
      ORDER BY s.store_name ASC
    `);

    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to load stores.',
      error: error.message,
    });
  }
}

module.exports = { getOverview, getUsers, getStores };