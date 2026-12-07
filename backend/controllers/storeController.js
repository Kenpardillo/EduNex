const pool = require('../config/db');

async function getAllStores(req, res) {
  try {
    const [rows] = await pool.query(`
      SELECT
        s.store_id,
        s.store_name,
        s.description,
        s.address,
        s.city,
        s.latitude,
        s.longitude,
        s.contact_number,
        s.owner_id,
        u.full_name AS owner_name,
        COUNT(sp.listing_id) AS product_count
      FROM stores s
      JOIN users u ON s.owner_id = u.user_id
      LEFT JOIN store_products sp ON sp.store_id = s.store_id
      GROUP BY s.store_id, s.store_name, s.description, s.address, s.city,
               s.latitude, s.longitude, s.contact_number, s.owner_id, u.full_name
      ORDER BY s.store_name ASC
    `);

    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Failed to fetch stores.', error: error.message });
  }
}

async function getStoreById(req, res) {
  try {
    const storeId = Number(req.params.id);

    const [stores] = await pool.query(`
      SELECT
        s.store_id,
        s.store_name,
        s.description,
        s.address,
        s.city,
        s.latitude,
        s.longitude,
        s.contact_number,
        u.full_name AS owner_name
      FROM stores s
      JOIN users u ON s.owner_id = u.user_id
      WHERE s.store_id = ?
    `, [storeId]);

    if (stores.length === 0) {
      return res.status(404).json({ success: false, message: 'Store not found.' });
    }

    const [products] = await pool.query(`
      SELECT
        sp.listing_id,
        sp.price,
        sp.stock_quantity,
        sp.is_available,
        p.product_id,
        p.product_name,
        p.brand,
        c.category_name
      FROM store_products sp
      JOIN products p ON sp.product_id = p.product_id
      LEFT JOIN categories c ON p.category_id = c.category_id
      WHERE sp.store_id = ?
      ORDER BY p.product_name ASC
    `, [storeId]);

    res.json({
      success: true,
      data: {
        ...stores[0],
        products,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Failed to fetch store.', error: error.message });
  }
}

module.exports = { getAllStores, getStoreById };