require("dotenv").config();

const app = require("./src/app");
const pinataService = require("./utils/pinataService.js");

const PORT = process.env.PORT || 3000;
const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
const UPLOAD_DIR = "uploads/";

// Check the Pinata credentials on startup so misconfiguration shows up in the logs early
const testPinataConnection = async () => {
  try {
    console.log("🔐 Testing Pinata connection...");
    console.log("PINATA_JWT present:", !!process.env.PINATA_JWT);

    await pinataService.testAuthentication();
    console.log("✅ Pinata connection successful");
  } catch (error) {
    console.error("❌ Pinata connection failed:", error.message);
    console.log("⚠️  Uploads will fail until Pinata is properly configured");
  }
};

testPinataConnection();

const server = app.listen(PORT, () => {
  console.log(`
🚀 IPFS Upload Server is running!
📍 Port: ${PORT}
🌍 Environment: ${process.env.NODE_ENV || "development"}
📁 Upload directory: ${UPLOAD_DIR}
💾 Max file size: ${MAX_FILE_SIZE / (1024 * 1024)}MB
🕒 Started at: ${new Date().toISOString()}
  `);
});

const gracefulShutdown = (signal) => {
  console.log(`\nReceived ${signal}. Starting graceful shutdown...`);
  server.close(() => {
    console.log("HTTP server closed.");
    process.exit(0);
  });
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

module.exports = app;
