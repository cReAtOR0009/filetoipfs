// @ts-check
const config = require("../config");
const logger = require("../logger");
const { removeTempFile } = require("../utils/files");

/**
 * Map a provider failure to the status, message and code sent to the client.
 * @param {any} error
 * @param {import("../providers/types").StorageProvider} provider
 */
const describeUploadError = (error, provider) => {
  const status = error.cause?.response?.status;
  const message = String(error.message ?? "");

  if (status === 401 || status === 403 || /unauthori[sz]ed/i.test(message)) {
    return {
      error: `${provider.label} authentication failed. Check your API keys.`,
      code: "UPLOAD_ERROR",
    };
  }
  if (/ECONNRESET|ECONNREFUSED|ENOTFOUND|fetch failed/.test(message)) {
    return { error: "Network error connecting to IPFS. Please try again.", code: "NETWORK_ERROR" };
  }
  if (/timeout|ECONNABORTED/i.test(message)) {
    return {
      error: "IPFS upload timeout. Please try again with a smaller file.",
      code: "TIMEOUT_ERROR",
    };
  }
  return { error: "Upload failed. Please try again.", code: "UPLOAD_ERROR" };
};

/**
 * @typedef {object} UploadHandlerOptions
 * @property {string} successMessage Message returned on success.
 * @property {string} [missingFileCode] Error code returned when no file is attached.
 */

/**
 * Build a request handler that uploads `req.file` with the given provider.
 * @param {import("../providers/types").StorageProvider} provider
 * @param {UploadHandlerOptions} options
 * @returns {import("express").RequestHandler}
 */
const createUploadHandler = (provider, { successMessage, missingFileCode = "NO_FILE" }) => {
  return async (req, res) => {
    const { file } = req;
    if (!file) {
      res.status(400).json({ error: "No file uploaded", code: missingFileCode });
      return;
    }

    try {
      logger.info(
        { provider: provider.name, fileName: file.originalname, size: file.size },
        "Uploading file",
      );

      const { cid, url } = await provider.upload({
        path: file.path,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
      });

      res.status(200).json({
        status: "success",
        message: successMessage,
        data: {
          ipfsUrl: url,
          ipfsHash: cid,
          fileName: file.originalname,
          size: file.size,
          mimeType: file.mimetype,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      logger.error({ err: error, provider: provider.name }, "Upload failed");

      res.status(500).json({
        ...describeUploadError(error, provider),
        ...(config.isDevelopment && { details: /** @type {Error} */ (error).message }),
      });
    } finally {
      await removeTempFile(file.path);
    }
  };
};

module.exports = { createUploadHandler, describeUploadError };
