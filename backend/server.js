const config = require("./src/config");
const app = require("./src/app");
const pinataService = require("./utils/pinataService.js");

const { port: PORT } = config;
const { maxFileSize: MAX_FILE_SIZE, dir: UPLOAD_DIR } = config.upload;

// Check the Pinata credentials on startup so misconfiguration shows up in the logs early
const testPinataConnection = async () => {
  try {
    console.log("🔐 Testing Pinata connection...");
    console.log("PINATA_JWT present:", !!config.pinata.jwt);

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
🌍 Environment: ${config.env}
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
