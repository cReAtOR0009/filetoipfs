// server.js
const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const compression = require("compression");
const morgan = require("morgan");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const { ThirdwebStorage } = require("@thirdweb-dev/storage");
const  pinataService  = require('./utils/pinataService.js');

// Environment configuration
require("dotenv").config();

// Constants 
const PORT = process.env.PORT || 3000;
const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
const UPLOAD_DIR = "uploads/"; 

// Initialize Express app
const app = express();

// Thirdweb Storage initialization
const storage = new ThirdwebStorage({
  secretKey: process.env.THIRDWEB_SECRET_KEY,
});


//CORS configuration - allow all origins in development
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    
    // In development, allow all origins
    if (process.env.NODE_ENV === 'development') {
      return callback(null, true);
    }
    
    // In production, restrict to specific domains
    const allowedDomains = process.env.ALLOWED_DOMAINS 
      ? process.env.ALLOWED_DOMAINS.split(',') 
      : [];
    
    if (allowedDomains.indexOf(origin) !== -1 || allowedDomains.length === 0) {
      callback(null, true);
    } else {
      // Still allow the request but log it (don't block)
      console.log('CORS warning: Request from unapproved origin:', origin);
      callback(null, true); 
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};


// Apply CORS middleware
app.use(cors(corsOptions));

// Handle preflight requests
app.options('*', cors(corsOptions));

// ======================
// MIDDLEWARE CONFIGURATION
// ======================

// Security headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Rate limiting
const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 uploads per windowMs
  message: {
    error: "Too many upload attempts, please try again later.",
    retryAfter: 900
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: {
    error: "Too many requests, please try again later."
  }
});

// Compression middleware
app.use(compression());

// Logging middleware
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ======================
// FILE UPLOAD CONFIGURATION
// ======================

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Configure multer for file uploads
const upload = multer({
  dest: UPLOAD_DIR,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1
  },
  fileFilter: (req, file, cb) => {
    // Basic security check
    const allowedMimeTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'video/mp4',
      'video/mpeg',
      'video/quicktime',
      'application/pdf',
      'text/plain',
      'application/json',
      'application/octet-stream'
    ]; 
    
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`File type ${file.mimetype} is not allowed`), false);
    }
  }
});

// ✅ Test Pinata connection on startup with error handling
const testPinataConnection = async () => {
  try {
    console.log('🔐 Testing Pinata connection...');
    console.log('PINATA_JWT present:', !!process.env.PINATA_JWT);
    
    await pinataService.testAuthentication();
    console.log('✅ Pinata connection successful');
  } catch (error) {
    console.error('❌ Pinata connection failed:', error.message);
    console.log('⚠️  Uploads will fail until Pinata is properly configured');
  }
};

// Call the function
testPinataConnection();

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
    environment: process.env.NODE_ENV || 'development'
  });
};

// server.js - Updated upload endpoint
const uploadToIPFS = async (req, res) => {
  console.log("using---thirdweb--------")
  let filePath = null;
  
  try {
    // Validate file
    const validation = validateFile(req.file);
    if (!validation.isValid) {
      return res.status(400).json({ 
        error: validation.error,
        code: "VALIDATION_ERROR"
      });
    }

    filePath = req.file.path;

    // Read file content
    const fileContent = fs.readFileSync(filePath);
    
    // Add file size validation
    if (fileContent.length > 100 * 1024 * 1024) { // 100MB
      return res.status(413).json({
        error: "File size exceeds 100MB limit",
        code: "FILE_TOO_LARGE"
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
        timestamp: new Date().toISOString()
      }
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
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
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
      await new Promise(resolve => setTimeout(resolve, delay));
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
          nodeVersion: process.version
        },
        limits: {
          maxFileSize: MAX_FILE_SIZE,
          uploadDir: UPLOAD_DIR
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      error: "Failed to retrieve server statistics",
      code: "STATS_ERROR"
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
app.post("/api/upload-thirdweb", uploadLimiter, upload.single("file"), uploadToIPFS);

app.post("/api/upload-pinata", upload.single("file"), async (req, res) => {
  let filePath = null;
  
  try {
    if (!req.file) {
      return res.status(400).json({ 
        error: "No file uploaded",
        code: "NO_FILE" 
      });
    }

    filePath = req.file.path;
    
    // Validate file size
    if (req.file.size > 100 * 1024 * 1024) {
      return res.status(413).json({
        error: "File size exceeds 100MB limit",
        code: "FILE_TOO_LARGE"
      });
    }

    console.log(`📤 Uploading to Pinata: ${req.file.originalname}`);

    // Upload to Pinata
    const pinataResult = await pinataService.uploadFile(filePath, req.file.originalname);
    
    const ipfsUrl = `https://gateway.pinata.cloud/ipfs/${pinataResult.IpfsHash}`;

    res.status(200).json({
      status: "success",
      message: "File uploaded to IPFS via Pinata",
      data: {
        ipfsUrl,
        ipfsHash: pinataResult.IpfsHash,
        fileName: req.file.originalname,
        size: req.file.size,
        mimeType: req.file.mimetype,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error("❌ Upload error:", error.message);
    
    res.status(500).json({
      error: error.message.includes('authentication') 
        ? "Pinata authentication failed. Check your API keys." 
        : "Upload failed. Please try again.",
      code: "UPLOAD_ERROR"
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
    console.log('🔐 Testing Pinata connection via API...');
    const result = await pinataService.testAuthentication();
    res.json({ 
      status: "success",  
      message: "Pinata connection working",
      data: result
    });
  } catch (error) {
    console.log("ERROR----------", error)
    res.status(500).json({ 
      status: "error", 
      message: "Pinata connection failed",
      error: error.message 
    });
  }
});


// ======================
// ERROR HANDLING MIDDLEWARE
// ======================

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    error: "Route not found",
    code: "ROUTE_NOT_FOUND",
    path: req.originalUrl
  });
});

// Global error handler
app.use((error, req, res, next) => {
  // Multer errors
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        error: "File too large",
        code: "FILE_TOO_LARGE",
        maxSize: MAX_FILE_SIZE
      });
    }
    
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        error: "Too many files uploaded",
        code: "TOO_MANY_FILES"
      });
    }
  }

  // CORS errors - return proper CORS headers even for errors
  if (error.message === 'Not allowed by CORS') {
    return res.status(403).json({
      error: "CORS policy violation",
      code: "CORS_ERROR"
    });
  }

  // Default error response
  console.error("Unhandled error:", error);
  
  res.status(500).json({
    error: "Internal server error",
    code: "INTERNAL_ERROR",
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
});

// ======================
// SERVER INITIALIZATION
// ======================

const server = app.listen(PORT, () => {
  console.log(`
🚀 IPFS Upload Server is running!
📍 Port: ${PORT}
🌍 Environment: ${process.env.NODE_ENV || 'development'}
📁 Upload directory: ${UPLOAD_DIR}
💾 Max file size: ${MAX_FILE_SIZE / (1024 * 1024)}MB
🔧 CORS: Enabled for all origins (development)
🕒 Started at: ${new Date().toISOString()}
  `);
});

// Graceful shutdown
const gracefulShutdown = (signal) => {
  console.log(`\nReceived ${signal}. Starting graceful shutdown...`);
  server.close(() => {
    console.log('HTTP server closed.');
    process.exit(0);
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

module.exports = app;