const fsp = require('fs/promises');
const path = require('path');
const pool = require('../config/db');

const ANALYTICS_PATH = path.join(__dirname, '..', '..', 'ai', 'reports', 'analytics.json');

let cachedData = null;
let cachedMtimeMs = 0;

async function getSellerSummary(req, res) {
  try {
    const userId = req.user.userId;
    const [stores] = await pool.query(
      'SELECT store_id, store_name FROM stores WHERE owner_id = ? ORDER BY store_id',
      [userId]
    );

    if (stores.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No store is assigned to this seller account yet.',
      });
    }

    const [sales, recentDaily, inventory] = await Promise.all([
      pool.query(
        `SELECT
          DATE_FORMAT(CURDATE(), '%Y-%m-%d') AS today,
          COALESCE(SUM(sh.quantity * sh.unit_price), 0) AS total_revenue,
          COALESCE(SUM(sh.quantity), 0) AS total_units
        FROM sales_history sh
        JOIN store_products sp ON sp.listing_id = sh.listing_id
        JOIN stores s ON s.store_id = sp.store_id
        WHERE s.owner_id = ?`,
        [userId]
      ),
      pool.query(
        `SELECT
          DATE_FORMAT(sh.sale_date, '%Y-%m-%d') AS sale_date,
          SUM(sh.quantity * sh.unit_price) AS revenue,
          SUM(sh.quantity) AS units_sold
        FROM sales_history sh
        JOIN store_products sp ON sp.listing_id = sh.listing_id
        JOIN stores s ON s.store_id = sp.store_id
        WHERE s.owner_id = ?
          AND sh.sale_date >= DATE_SUB(CURDATE(), INTERVAL 13 DAY)
          AND sh.sale_date <= CURDATE()
        GROUP BY sh.sale_date
        ORDER BY sh.sale_date ASC`,
        [userId]
      ),
      pool.query(
        `SELECT
          p.product_id,
          p.product_name,
          c.category_name,
          SUM(CASE WHEN sp.is_available = 1 THEN GREATEST(sp.stock_quantity, 0) ELSE 0 END) AS stock_quantity,
          MIN(CASE WHEN sp.is_available = 1 THEN sp.price ELSE NULL END) AS price,
          MAX(sp.is_available) AS is_available,
          MAX(sp.last_updated) AS last_updated
        FROM stores s
        JOIN store_products sp ON sp.store_id = s.store_id
        JOIN products p ON p.product_id = sp.product_id
        LEFT JOIN categories c ON c.category_id = p.category_id
        WHERE s.owner_id = ?
        GROUP BY p.product_id, p.product_name, c.category_name
        ORDER BY stock_quantity DESC, p.product_name ASC`,
        [userId]
      ),
    ]);

    const [salesTotals] = sales;
    const [dailyRows] = recentDaily;
    const [inventoryRows] = inventory;
    const dailyByDate = new Map(dailyRows.map((item) => [item.sale_date, item]));
    const today = new Date(`${salesTotals[0].today}T00:00:00Z`);
    const recentDays = Array.from({ length: 14 }, (_, index) => {
      const date = new Date(today);
      date.setUTCDate(today.getUTCDate() - 13 + index);
      const saleDate = date.toISOString().slice(0, 10);
      const item = dailyByDate.get(saleDate);
      return item
        ? {
            ...item,
            revenue: Number(item.revenue || 0),
            units_sold: Number(item.units_sold || 0),
          }
        : { sale_date: saleDate, revenue: 0, units_sold: 0 };
    });
    const availableInventory = inventoryRows.map((item) => ({
      ...item,
      stock_quantity: Number(item.stock_quantity || 0),
      price: item.price === null ? null : Number(item.price),
    }));

    return res.json({
      success: true,
      data: {
        scope: 'seller',
        store_name: stores.map((store) => store.store_name).join(', '),
        stores,
        generated_at: new Date().toISOString(),
        kpis: {
          total_revenue: Number(salesTotals[0].total_revenue || 0),
          total_units: Number(salesTotals[0].total_units || 0),
          products_in_stock: availableInventory.filter((item) => item.stock_quantity > 0).length,
          total_stock_units: availableInventory.reduce((total, item) => total + item.stock_quantity, 0),
        },
        recent_daily: recentDays,
        inventory: availableInventory,
      },
    });
  } catch (err) {
    console.error('Seller analytics error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load seller analytics.',
    });
  }
}

exports.getSummary = async (req, res) => {
  if (req.user.role === 'seller') {
    return getSellerSummary(req, res);
  }

  try {
    const stat = await fsp.stat(ANALYTICS_PATH);

    if (!cachedData || stat.mtimeMs !== cachedMtimeMs) {
      const raw = await fsp.readFile(ANALYTICS_PATH, 'utf8');
      cachedData = JSON.parse(raw);
      cachedMtimeMs = stat.mtimeMs;
    }

    return res.json({ ...cachedData, scope: 'admin' });
  } catch (err) {
    if (err.code === 'ENOENT') {
      return res.status(503).json({
        success: false,
        message: 'Analytics file not found. Run the Python pipeline first.',
      });
    }

    console.error('Analytics error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load analytics summary.',
    });
  }
};
