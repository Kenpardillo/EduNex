const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

const DEMO_PASSWORD = 'EduStore123!';

async function run() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'edustore_db',
  });

  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const [result] = await connection.query(
    'UPDATE users SET password_hash = ?',
    [hash]
  );

  console.log(`Updated ${result.affectedRows} demo users.`);
  console.log('All accounts now use the same local demo password.');

  await connection.end();
}

run().catch((error) => {
  console.error('Failed to set passwords:', error.message);
  process.exit(1);
});