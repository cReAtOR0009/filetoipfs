// @ts-check
const cors = require("cors");
const config = require("../config");
const logger = require("../logger");

/** @type {import("cors").CorsOptions} */
const corsOptions = {
  origin(origin, callback) {
    // Requests without an origin come from tools such as curl or mobile apps
    if (!origin || config.isDevelopment) return callback(null, true);

    const { allowedOrigins } = config.cors;
    if (allowedOrigins.length > 0 && !allowedOrigins.includes(origin)) {
      // Unknown origins are logged but still allowed for now
      logger.warn({ origin }, "Request from unapproved origin");
    }
    callback(null, true);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
};

module.exports = cors(corsOptions);
