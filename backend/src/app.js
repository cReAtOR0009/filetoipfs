// @ts-check
const express = require("express");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");
const config = require("./config");
const corsMiddleware = require("./middleware/cors");
const { notFound, errorHandler } = require("./middleware/errors");
const routes = require("./routes");

const app = express();

app.use(corsMiddleware);
app.options("*", corsMiddleware);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(compression());
app.use(morgan(config.isProduction ? "combined" : "dev"));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use(routes);

app.use("*", notFound);
app.use(errorHandler);

module.exports = app;
