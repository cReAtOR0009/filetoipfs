// @ts-check
const express = require("express");
const { providers } = require("../providers");
const { createUploadHandler } = require("../controllers/upload");
const { healthCheck, getStats, testPinataConnection } = require("../controllers/system");
const { uploadLimiter, generalLimiter } = require("../middleware/rateLimit");
const upload = require("../middleware/upload");

const router = express.Router();

router.get("/", healthCheck);
router.get("/api/stats", generalLimiter, getStats);
router.get("/api/pinata-test", testPinataConnection);

router.post(
  "/api/upload-pinata",
  upload,
  createUploadHandler(providers.pinata, {
    successMessage: "File uploaded to IPFS via Pinata",
  }),
);

router.post(
  "/api/upload-thirdweb",
  uploadLimiter,
  upload,
  createUploadHandler(providers.thirdweb, {
    successMessage: "File uploaded to IPFS via Thirdweb successfully",
    missingFileCode: "VALIDATION_ERROR",
  }),
);

module.exports = router;
