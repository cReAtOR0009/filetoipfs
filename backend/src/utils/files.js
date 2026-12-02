// @ts-check
const fs = require("node:fs/promises");
const logger = require("../logger");

/**
 * Delete a temporary upload, logging rather than throwing on failure.
 * @param {string | undefined} filePath
 */
const removeTempFile = async (filePath) => {
  if (!filePath) return;
  try {
    await fs.rm(filePath, { force: true });
  } catch (error) {
    logger.error({ err: error, filePath }, "Could not delete temporary file");
  }
};

module.exports = { removeTempFile };
