// Express application: middleware, routes and error handling.
const express = require("express");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");
const fs = require("fs");
const path = require("path");
const { ThirdwebStorage } = require("@thirdweb-dev/storage");
const pinataService = require("../utils/pinataService.js");
const config = require("./config");
const corsMiddleware = require("./middleware/cors");
const { uploadLimiter, generalLimiter } = require("./middleware/rateLimit");
const upload = require("./middleware/upload");
const { notFound, errorHandler } = require("./middleware/errors");

const MAX_FILE_SIZE = config.upload.maxFileSize;
const UPLOAD_DIR = config.upload.dir;

const app = express();

const storage = new ThirdwebStorage({
  secretKey: config.thirdweb.secretKey,
});

app.use(corsMiddleware);
app.options("*", corsMiddleware);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(compression());
app.use(morgan(config.isProduction ? "combined" : "dev"));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ======================
// UTILITY FUNCTIONS
// ======================

const cleanupFile = (filePath) => {
  if (fs.existsSync(filePath)) {
    fs.unlink(filePath, (err) => {
      if (err) {
        console.error(`Error deleting temporary file ${filePath}:`, err);
      }
    });
  }
};

const validateFile = (file) => {
  if (!file) {
    return { isValid: false, error: "No file uploaded" };
  }

  if (file.size > MAX_FILE_SIZE) {
    return { isValid: false, error: "File size exceeds maximum limit" };
  }

  return { isValid: true, error: null };
};

// ======================
// ROUTE HANDLERS
// ======================

const healthCheck = (req, res) => {
  res.status(200).json({
    status: "success",
    message: "IPFS Server is running",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.env,
  });
};

// server.js - Updated upload endpoint
const uploadToIPFS = async (req, res) => {
  console.log("using---thirdweb--------");
  let filePath = null;

  try {
    // Validate file
    const validation = validateFile(req.file);
    if (!validation.isValid) {
      return res.status(400).json({
        error: validation.error,
        code: "VALIDATION_ERROR",
      });
    }

    filePath = req.file.path;

    // Read file content
    const fileContent = fs.readFileSync(filePath);

    // Add file size validation
    if (fileContent.length > MAX_FILE_SIZE) {
      return res.status(413).json({
        error: "File size exceeds 100MB limit",
        code: "FILE_TOO_LARGE",
      });
    }

    console.log(`Uploading file to IPFS: ${req.file.originalname} (${fileContent.length} bytes)`);

    // Upload to IPFS with retry logic
    const uploadResult = await retryUpload(() => storage.upload(fileContent), 3);
    const ipfsUrl = storage.resolveScheme(uploadResult);

    console.log(`File uploaded successfully: ${req.file.originalname} -> ${ipfsUrl}`);

    res.status(200).json({
      status: "success",
      message: "File uploaded to IPFS via Thirdweb successfully",
      data: {
        ipfsUrl,
        fileName: req.file.originalname,
        size: req.file.size,
        mimeType: req.file.mimetype,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Error uploading file to IPFS:", error);

    // Handle specific Thirdweb/IPFS errors
    let errorMessage = "Failed to upload file to IPFS";
    let errorCode = "UPLOAD_ERROR";

    if (error.message.includes("ECONNRESET") || error.message.includes("fetch failed")) {
      errorMessage = "Network error connecting to IPFS. Please try again.";
      errorCode = "NETWORK_ERROR";
    } else if (error.message.includes("timeout")) {
      errorMessage = "IPFS upload timeout. Please try again with a smaller file.";
      errorCode = "TIMEOUT_ERROR";
    }

    res.status(500).json({
      error: errorMessage,
      code: errorCode,
      details: config.isDevelopment ? error.message : undefined,
    });
  } finally {
    if (filePath) {
      cleanupFile(filePath);
    }
  }
};

// Retry logic for IPFS uploads
const retryUpload = async (uploadFn, maxRetries = 3) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await uploadFn();
    } catch (error) {
      console.log(`Upload attempt ${attempt} failed:`, error.message);

      if (attempt === maxRetries) {
        throw error;
      }

      // Wait before retry (exponential backoff)
      const delay = Math.min(1000 * Math.pow(2, attempt), 10000);
      console.log(`Retrying in ${delay}ms...`);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
};

const getStats = async (req, res) => {
  try {
    res.status(200).json({
      status: "success",
      data: {
        server: {
          uptime: process.uptime(),
          memoryUsage: process.memoryUsage(),
          nodeVersion: process.version,
        },
        limits: {
          maxFileSize: MAX_FILE_SIZE,
          uploadDir: `${path.basename(UPLOAD_DIR)}/`,
        },
      },
    });
  } catch {
    res.status(500).json({
      error: "Failed to retrieve server statistics",
      code: "STATS_ERROR",
    });
  }
};

// ======================
// ROUTES
// ======================

// Health check route
app.get("/", healthCheck);

// Server statistics
app.get("/api/stats", generalLimiter, getStats);

// File upload route (using the original endpoint for compatibility)
app.post("/api/upload-thirdweb", uploadLimiter, upload, uploadToIPFS);

app.post("/api/upload-pinata", upload, async (req, res) => {
  let filePath = null;

  try {
    if (!req.file) {
      return res.status(400).json({
        error: "No file uploaded",
        code: "NO_FILE",
      });
    }

    filePath = req.file.path;

    // Validate file size
    if (req.file.size > MAX_FILE_SIZE) {
      return res.status(413).json({
        error: "File size exceeds 100MB limit",
        code: "FILE_TOO_LARGE",
      });
    }

    console.log(`📤 Uploading to Pinata: ${req.file.originalname}`);

    // Upload to Pinata
    const pinataResult = await pinataService.uploadFile(filePath, req.file.originalname);

    const ipfsUrl = `${config.pinata.gatewayUrl}/${pinataResult.IpfsHash}`;

    res.status(200).json({
      status: "success",
      message: "File uploaded to IPFS via Pinata",
      data: {
        ipfsUrl,
        ipfsHash: pinataResult.IpfsHash,
        fileName: req.file.originalname,
        size: req.file.size,
        mimeType: req.file.mimetype,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("❌ Upload error:", error.message);

    res.status(500).json({
      error: error.message.includes("authentication")
        ? "Pinata authentication failed. Check your API keys."
        : "Upload failed. Please try again.",
      code: "UPLOAD_ERROR",
    });
  } finally {
    // Clean up temporary file
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
});

// ✅ Simple test route
app.get("/api/pinata-test", async (req, res) => {
  try {
    console.log("🔐 Testing Pinata connection via API...");
    const result = await pinataService.testAuthentication();
    res.json({
      status: "success",
      message: "Pinata connection working",
      data: result,
    });
  } catch (error) {
    console.log("ERROR----------", error);
    res.status(500).json({
      status: "error",
      message: "Pinata connection failed",
      error: error.message,
    });
  }
});

app.use("*", notFound);
app.use(errorHandler);

module.exports = app;
