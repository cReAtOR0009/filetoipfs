// @ts-check
const { rateLimit } = require("express-rate-limit");

const FIFTEEN_MINUTES = 15 * 60 * 1000;

const uploadLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 10,
  message: {
    error: "Too many upload attempts, please try again later.",
    retryAfter: FIFTEEN_MINUTES / 1000,
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const generalLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 100,
  message: {
    error: "Too many requests, please try again later.",
  },
});

module.exports = { uploadLimiter, generalLimiter };
