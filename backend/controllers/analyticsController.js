const fs = require('fs');
const path = require('path');

// backend/controllers -> project root -> ai/reports/analytics.json
const ANALYTICS_PATH = path.join(__dirname, '..', '..', 'ai', 'reports', 'analytics.json');

exports.getSummary = (req, res) => {
  try {
    if (!fs.existsSync(ANALYTICS_PATH)) {
      return res.status(503).json({
        error:
          'Analytics file not found. Run the Python pipeline first: ' +
          'python .\\ai\\03_forecast_demand.py, then 04_recommend_products.py, then 05_build_analytics.py',
      });
    }

    const raw = fs.readFileSync(ANALYTICS_PATH, 'utf8');
    res.json(JSON.parse(raw));
  } catch (err) {
    console.error('Analytics error:', err.message);
    res.status(500).json({ error: 'Failed to load analytics summary.' });
  }
};