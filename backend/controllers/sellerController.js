const pool = require('../config/db');

async function getMyStore(req, res) {
  try {
    const [stores] = await pool.query(
      'SELECT * FROM stores WHERE owner_id = ?',
      [req.user.userId]
    );

    if (stores.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No store is assigned to this seller account yet.',
      });
    }

    const store = stores[0];

    const [listings] = await pool.query(
      `SELECT
        sp.listing_id,
        sp.price,
        sp.stock_quantity,
        sp.is_available,
        p.product_id,
        p.product_name,
        c.category_name
      FROM store_products sp
      JOIN products p ON sp.product_id = p.product_id
      LEFT JOIN categories c ON p.category_id = c.category_id
      WHERE sp.store_id = ?
      ORDER BY p.product_name ASC`,
      [store.store_id]
    );

    res.json({
      success: true,
      data: { store, listings },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to load seller store.',
      error: error.message,
    });
  }
}

async function updateListing(req, res) {
  try {
    const listingId = Number(req.params.listingId);
    const { price, stockQuantity, isAvailable } = req.body;

    const parsedPrice = Number(price);
    const parsedStock = Number(stockQuantity);

    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Price must be a positive number.',
      });
    }

    if (Number.isNaN(parsedStock) || parsedStock < 0) {
      return res.status(400).json({
        success: false,
        message: 'Stock quantity cannot be negative.',
      });
    }

    const [owned] = await pool.query(
      `SELECT sp.listing_id
       FROM store_products sp
       JOIN stores s ON sp.store_id = s.store_id
       WHERE sp.listing_id = ? AND s.owner_id = ?`,
      [listingId, req.user.userId]
    );

    if (owned.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit listings of your own store.',
      });
    }

    await pool.query(
      'UPDATE store_products SET price = ?, stock_quantity = ?, is_available = ? WHERE listing_id = ?',
      [parsedPrice, parsedStock, isAvailable ? 1 : 0, listingId]
    );

    res.json({
      success: true,
      message: 'Listing updated successfully.',
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to update listing.',
      error: error.message,
    });
  }
}

module.exports = { getMyStore, updateListing };