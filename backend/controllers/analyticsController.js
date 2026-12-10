const fsp = require('fs/promises');
const path = require('path');

const ANALYTICS_PATH = path.join(__dirname, '..', '..', 'ai', 'reports', 'analytics.json');

let cachedData = null;
let cachedMtimeMs = 0;

exports.getSummary = async (req, res) => {
  try {
    const stat = await fsp.stat(ANALYTICS_PATH);

    if (!cachedData || stat.mtimeMs !== cachedMtimeMs) {
      const raw = await fsp.readFile(ANALYTICS_PATH, 'utf8');
      cachedData = JSON.parse(raw);
      cachedMtimeMs = stat.mtimeMs;
    }

    return res.json(cachedData);
  } catch (err) {
    if (err.code === 'ENOENT') {
      return res.status(503).json({
        error: 'Analytics file not found. Run the Python pipeline first.',
      });
    }

    console.error('Analytics error:', err.message);
    return res.status(500).json({ error: 'Failed to load analytics summary.' });
  }
};
