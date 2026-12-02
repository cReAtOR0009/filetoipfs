// @ts-check
const multer = require("multer");
const config = require("../config");
const logger = require("../logger");
const { HttpError } = require("../utils/httpError");

/** @type {import("express").RequestHandler} */
const notFound = (req, res) => {
  res.status(404).json({
    error: "Route not found",
    code: "ROUTE_NOT_FOUND",
    path: req.originalUrl,
  });
};

/** @type {import("express").ErrorRequestHandler} */
const errorHandler = (error, _req, res, _next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        error: "File too large",
        code: "FILE_TOO_LARGE",
        maxSize: config.upload.maxFileSize,
      });
    }

    if (error.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({
        error: "Too many files uploaded",
        code: "TOO_MANY_FILES",
      });
    }
  }

  if (error instanceof HttpError) {
    return res.status(error.status).json({ error: error.message, code: error.code });
  }

  logger.error({ err: error }, "Unhandled error");

  res.status(500).json({
    error: "Internal server error",
    code: "INTERNAL_ERROR",
    ...(config.isDevelopment && { stack: error.stack }),
  });
};

module.exports = { notFound, errorHandler };
