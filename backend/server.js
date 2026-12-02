// @ts-check
const config = require("./src/config");
const logger = require("./src/logger");
const app = require("./src/app");
const pinata = require("./src/providers/pinata");

// Check the Pinata credentials on startup so misconfiguration shows up in the logs early
const checkPinataConnection = async () => {
  if (!config.pinata.jwt) {
    logger.warn("PINATA_JWT is not set; Pinata uploads will fail");
    return;
  }
  try {
    await pinata.testAuthentication();
    logger.info("Pinata connection successful");
  } catch (error) {
    logger.error({ err: error }, "Pinata connection failed; uploads will fail until it is fixed");
  }
};

const server = app.listen(config.port, () => {
  logger.info(
    {
      port: config.port,
      env: config.env,
      maxFileSizeMb: config.upload.maxFileSize / (1024 * 1024),
    },
    "IPFS upload server started",
  );
  checkPinataConnection();
});

/** @param {NodeJS.Signals} signal */
const shutdown = (signal) => {
  logger.info({ signal }, "Shutting down");
  server.close(() => {
    logger.info("HTTP server closed");
    process.exit(0);
  });
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

module.exports = app;
