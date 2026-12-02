// @ts-check
const path = require("node:path");

require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const MB = 1024 * 1024;

/**
 * Parse a comma-separated environment variable into a trimmed list.
 * @param {string | undefined} value
 * @returns {string[]}
 */
const parseList = (value) =>
  (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

/**
 * Parse an integer environment variable, falling back when it is missing or invalid.
 * @param {string | undefined} value
 * @param {number} fallback
 * @returns {number}
 */
const parseInteger = (value, fallback) => {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isNaN(parsed) ? fallback : parsed;
};

const env = process.env.NODE_ENV || "development";

const config = Object.freeze({
  env,
  // Debug details are only exposed when development mode is set explicitly,
  // so a host that leaves NODE_ENV unset never leaks stack traces.
  isDevelopment: process.env.NODE_ENV === "development",
  isProduction: env === "production",
  port: parseInteger(process.env.PORT, 3000),

  cors: Object.freeze({
    allowedOrigins: parseList(process.env.ALLOWED_DOMAINS),
  }),

  upload: Object.freeze({
    dir: path.resolve(__dirname, "../uploads"),
    maxFileSize: 100 * MB,
    allowedMimeTypes: Object.freeze([
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "video/mp4",
      "video/mpeg",
      "video/quicktime",
      "application/pdf",
      "text/plain",
      "application/json",
      "application/octet-stream",
    ]),
    retry: Object.freeze({
      attempts: 3,
      baseDelayMs: parseInteger(process.env.UPLOAD_RETRY_BASE_DELAY_MS, 1000),
    }),
  }),

  pinata: Object.freeze({
    jwt: process.env.PINATA_JWT,
    gatewayUrl: "https://gateway.pinata.cloud/ipfs",
  }),

  thirdweb: Object.freeze({
    secretKey: process.env.THIRDWEB_SECRET_KEY,
  }),
});

module.exports = config;
