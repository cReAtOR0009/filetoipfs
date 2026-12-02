// @ts-check
const path = require("node:path");
const config = require("../config");
const logger = require("../logger");
const pinata = require("../providers/pinata");

/** @type {import("express").RequestHandler} */
const healthCheck = (_req, res) => {
  res.status(200).json({
    status: "success",
    message: "IPFS Server is running",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.env,
  });
};

/** @type {import("express").RequestHandler} */
const getStats = (_req, res) => {
  res.status(200).json({
    status: "success",
    data: {
      server: {
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
        nodeVersion: process.version,
      },
      limits: {
        maxFileSize: config.upload.maxFileSize,
        uploadDir: `${path.basename(config.upload.dir)}/`,
      },
    },
  });
};

/** @type {import("express").RequestHandler} */
const testPinataConnection = async (_req, res) => {
  try {
    const result = await pinata.testAuthentication();
    res.json({ status: "success", message: "Pinata connection working", data: result });
  } catch (error) {
    logger.error({ err: error }, "Pinata connection test failed");
    res.status(500).json({
      status: "error",
      message: "Pinata connection failed",
      error: /** @type {Error} */ (error).message,
    });
  }
};

module.exports = { healthCheck, getStats, testPinataConnection };
