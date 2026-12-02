// @ts-check
const pino = require("pino");
const config = require("./config");

const defaultLevel = config.env === "test" ? "silent" : "info";

/** Pretty-print in development when pino-pretty is installed; emit JSON lines otherwise. */
const prettyTransport = () => {
  if (!config.isDevelopment) return undefined;
  try {
    require.resolve("pino-pretty");
    return { target: "pino-pretty", options: { colorize: true, ignore: "pid,hostname" } };
  } catch {
    return undefined;
  }
};

const logger = pino({
  level: process.env.LOG_LEVEL || defaultLevel,
  transport: prettyTransport(),
  redact: ["req.headers.authorization", "req.headers.cookie"],
});

module.exports = logger;
