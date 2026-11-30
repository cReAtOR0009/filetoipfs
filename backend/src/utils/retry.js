// @ts-check
const logger = require("../logger");

/**
 * @typedef {object} RetryOptions
 * @property {number} [attempts] Total number of attempts, including the first one.
 * @property {number} [baseDelayMs] Delay before the first retry; doubles on each retry.
 * @property {number} [maxDelayMs] Upper bound for a single delay.
 * @property {(error: any) => boolean} [shouldRetry] Return false to fail immediately.
 */

const sleep = (/** @type {number} */ ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Run an async operation, retrying with exponential backoff when it fails.
 * @template T
 * @param {() => Promise<T>} operation
 * @param {RetryOptions} [options]
 * @returns {Promise<T>}
 */
const withRetry = async (operation, options = {}) => {
  const {
    attempts = 3,
    baseDelayMs = 1000,
    maxDelayMs = 10_000,
    shouldRetry = () => true,
  } = options;

  for (let attempt = 1; ; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (attempt >= attempts || !shouldRetry(error)) throw error;

      const delay = Math.min(baseDelayMs * 2 ** attempt, maxDelayMs);
      const reason = error instanceof Error ? error.message : String(error);
      logger.warn({ attempt, delay, reason }, "Attempt failed, retrying");
      await sleep(delay);
    }
  }
};

module.exports = { withRetry };
