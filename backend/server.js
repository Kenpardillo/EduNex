const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const express = require('express');
const cors = require('cors');
const pool = require('./config/db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to EduStore Connect AI API!',
    version: '1.0.0',
  });
});

app.get('/api/health', async (req, res) => {
  let databaseStatus = 'not_connected';

  try {
    await pool.query('SELECT 1');
    databaseStatus = 'connected';
  } catch (error) {
    console.log('Database check failed:', error.message);
  }

  res.json({
    success: true,
    message: 'EduStore backend is running.',
    status: 'OK',
    database: databaseStatus,
    timestamp: new Date().toISOString(),
  });
});

app.listen(PORT, () => {
  console.log(`EduStore Connect AI backend running on http://localhost:${PORT}`);
});