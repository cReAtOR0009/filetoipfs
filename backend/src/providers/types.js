// @ts-check

/**
 * A file received from the client and stored temporarily on disk.
 * @typedef {object} UploadedFile
 * @property {string} path Absolute path of the temporary file.
 * @property {string} originalName File name as sent by the client.
 * @property {string} mimeType MIME type reported by the client.
 * @property {number} size Size in bytes.
 */

/**
 * @typedef {object} UploadResult
 * @property {string} cid Content identifier returned by the provider.
 * @property {string} url Gateway URL where the file can be retrieved.
 */

/**
 * A service that pins files to IPFS.
 * @typedef {object} StorageProvider
 * @property {string} name Identifier used in routes and requests, e.g. "pinata".
 * @property {string} label Human-readable name.
 * @property {(file: UploadedFile) => Promise<UploadResult>} upload
 */

module.exports = {};
