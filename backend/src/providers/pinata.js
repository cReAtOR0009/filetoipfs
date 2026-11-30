// @ts-check
const fs = require("node:fs");
const axios = require("axios");
const FormData = require("form-data");
const config = require("../config");
const logger = require("../logger");
const { withRetry } = require("../utils/retry");

const API_URL = "https://api.pinata.cloud";

/**
 * Turn an axios failure into an error with a readable message.
 * @param {string} prefix
 * @param {any} error
 */
const toPinataError = (prefix, error) => {
  if (error.response) {
    logger.warn(
      { status: error.response.status, body: error.response.data },
      "Pinata returned an error",
    );
  }
  return new Error(`${prefix}: ${error.response?.data?.error || error.message}`, { cause: error });
};

const authHeaders = () => {
  if (!config.pinata.jwt) {
    throw new Error("PINATA_JWT environment variable is missing");
  }
  return { Authorization: `Bearer ${config.pinata.jwt}` };
};

/**
 * Network failures, rate limiting and server errors are worth retrying; other errors are not.
 * @param {any} error
 */
const isTransientError = (error) => {
  const status = error.response?.status;
  return status === undefined || status === 429 || status >= 500;
};

/** @param {import("./types").UploadedFile} file */
const buildForm = (file) => {
  const form = new FormData();
  form.append("file", fs.createReadStream(file.path), { filename: file.originalName });
  form.append(
    "pinataMetadata",
    JSON.stringify({
      name: file.originalName,
      keyvalues: {
        uploadedBy: "ipfs-uploader",
        timestamp: new Date().toISOString(),
      },
    }),
  );
  return form;
};

/** @type {import("./types").StorageProvider & { testAuthentication: () => Promise<unknown> }} */
const pinata = {
  name: "pinata",
  label: "Pinata",

  async upload(file) {
    try {
      const headers = authHeaders();

      // The form wraps a read stream, so a fresh one is built for every attempt
      const send = () => {
        const form = buildForm(file);
        return axios.post(`${API_URL}/pinning/pinFileToIPFS`, form, {
          maxBodyLength: Infinity,
          maxContentLength: Infinity,
          timeout: 60_000,
          headers: { ...form.getHeaders(), ...headers },
        });
      };

      const response = await withRetry(send, {
        ...config.upload.retry,
        shouldRetry: isTransientError,
      });

      const cid = response.data.IpfsHash;
      return { cid, url: `${config.pinata.gatewayUrl}/${cid}` };
    } catch (error) {
      throw toPinataError("Pinata upload failed", error);
    }
  },

  async testAuthentication() {
    try {
      const response = await axios.get(`${API_URL}/data/testAuthentication`, {
        headers: authHeaders(),
        timeout: 10_000,
      });
      return response.data;
    } catch (error) {
      throw toPinataError("Pinata authentication failed", error);
    }
  },
};

module.exports = pinata;
