const express = require("express");
const cors = require("cors");
const { testConnection, db } = require("./config/db");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Welcome route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to EduStore Connect AI API!",
    version: "1.0.0",
  });
});

// Backend health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "EduStore backend is running.",
    status: "OK",
  });
});

// Database health check
app.get("/api/db-health", async (req, res) => {
  try {
    const databaseName = await testConnection();

    res.json({
      success: true,
      message: "Database connection successful.",
      database: databaseName,
    });
  } catch (error) {
    console.error("Database connection error:", error.message);

    res.status(500).json({
      success: false,
      message: "Database connection failed.",
    });
  }
});

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found.",
  });
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`EduStore API running at http://localhost:${PORT}`);
});

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("\nShutting down EduStore API...");

  server.close(async () => {
    await db.end();
    process.exit(0);
  });
});
