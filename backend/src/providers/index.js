// @ts-check
const pinata = require("./pinata");
const thirdweb = require("./thirdweb");

/** @type {Record<string, import("./types").StorageProvider>} */
const providers = { pinata, thirdweb };

/**
 * @param {string} name
 * @returns {import("./types").StorageProvider | undefined}
 */
const getProvider = (name) => (Object.hasOwn(providers, name) ? providers[name] : undefined);

module.exports = { providers, getProvider };
