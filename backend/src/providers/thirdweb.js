// @ts-check
const fs = require("node:fs/promises");
const { ThirdwebStorage } = require("@thirdweb-dev/storage");
const config = require("../config");
const { withRetry } = require("../utils/retry");

const storage = new ThirdwebStorage({ secretKey: config.thirdweb.secretKey });

/** @type {import("./types").StorageProvider} */
const thirdweb = {
  name: "thirdweb",
  label: "Thirdweb",

  async upload(file) {
    // The SDK sends a buffered multipart body, so the file is read into memory once.
    const content = await fs.readFile(file.path);

    const uri = await withRetry(() => storage.upload(content), config.upload.retry);
    const url = storage.resolveScheme(uri);
    const [cid] = uri.replace("ipfs://", "").split("/");

    return { cid, url };
  },
};

module.exports = thirdweb;
