// @ts-check
const fs = require("node:fs");
const axios = require("axios");
const FormData = require("form-data");
const config = require("../config");

const API_URL = "https://api.pinata.cloud";

/**
 * Turn an axios failure into an error with a readable message.
 * @param {string} prefix
 * @param {any} error
 */
const toPinataError = (prefix, error) => {
  if (error.response) {
    console.error("Pinata response:", error.response.status, error.response.data);
  }
  return new Error(`${prefix}: ${error.response?.data?.error || error.message}`, { cause: error });
};

const authHeaders = () => {
  if (!config.pinata.jwt) {
    throw new Error("PINATA_JWT environment variable is missing");
  }
  return { Authorization: `Bearer ${config.pinata.jwt}` };
};

/** @type {import("./types").StorageProvider & { testAuthentication: () => Promise<unknown> }} */
const pinata = {
  name: "pinata",
  label: "Pinata",

  async upload(file) {
    try {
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

      const response = await axios.post(`${API_URL}/pinning/pinFileToIPFS`, form, {
        maxBodyLength: Infinity,
        maxContentLength: Infinity,
        timeout: 60_000,
        headers: { ...form.getHeaders(), ...authHeaders() },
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
