const pool = require('../config/db');

// GET ALL STORES
exports.getAllStores = async (req, res) => {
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
        u.full_name AS owner_name,
        (SELECT COUNT(DISTINCT sp.product_id) FROM store_products sp WHERE sp.store_id = s.store_id) AS product_count
      FROM stores s
      LEFT JOIN users u ON s.owner_id = u.user_id
      ORDER BY s.store_name ASC
    `);

    return res.json({ success: true, stores: rows });
  } catch (err) {
    console.error('getAllStores error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load stores.' });
  }
};

// GET STORE BY ID + PRODUCTS
exports.getStoreById = async (req, res) => {
  const storeId = req.params.id;

  try {
    const [storeRows] = await pool.query(
      `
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
      LEFT JOIN users u ON s.owner_id = u.user_id
      WHERE s.store_id = ?
      LIMIT 1
      `,
      [storeId]
    );

    if (storeRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Store not found.' });
    }

    // Kuhaon ang products gikan sa store_products ug products
    const [productRows] = await pool.query(
      `
      SELECT
        p.product_id,
        p.product_name,
        p.brand,
        p.description,
        p.unit,
        p.image_url,
        c.category_name,
        sp.*
      FROM store_products sp
      JOIN products p ON sp.product_id = p.product_id
      LEFT JOIN categories c ON p.category_id = c.category_id
      WHERE sp.store_id = ?
      ORDER BY p.product_name ASC
      `,
      [storeId]
    );

    return res.json({
      success: true,
      store: storeRows[0],
      products: productRows,
    });
  } catch (err) {
    console.error('getStoreById error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load store.' });
  }
};