// @ts-check
const fs = require("node:fs/promises");

/**
 * Delete a temporary upload, logging rather than throwing on failure.
 * @param {string | undefined} filePath
 */
const removeTempFile = async (filePath) => {
  if (!filePath) return;
  try {
    await fs.rm(filePath, { force: true });
  } catch (error) {
    console.error(`Error deleting temporary file ${filePath}:`, error);
  }
};

module.exports = { removeTempFile };
