const mysql = require("mysql2/promise");
const path = require("path");
const dotenv = require("dotenv");

// Load the .env file from the project root
dotenv.config({
  path: path.resolve(__dirname, "../../.env"),
});

// Create a MariaDB connection pool
const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Test database connection
async function testConnection() {
  const connection = await db.getConnection();

  try {
    const [rows] = await connection.query("SELECT DATABASE() AS databaseName");
    return rows[0].databaseName;
  } finally {
    connection.release();
  }
}

module.exports = {
  db,
  testConnection,
};
