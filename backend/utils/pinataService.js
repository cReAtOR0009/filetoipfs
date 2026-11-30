// backend/utils/pinataService.js
const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
require("dotenv").config();

class PinataService {
  constructor() {
    this.pinataJWT = process.env.PINATA_JWT;
    this.apiKey = process.env.PINATA_API_KEY;
    this.secretKey = process.env.PINATA_SECRET_KEY;
  }

  async testAuthentication() {
    try {
      console.log(
        "Testing Pinata authentication with JWT:",
        this.pinataJWT ? "Present" : "Missing",
      );

      if (!this.pinataJWT) {
        throw new Error("PINATA_JWT environment variable is missing");
      }

      const response = await axios.get("https://api.pinata.cloud/data/testAuthentication", {
        headers: {
          Authorization: `Bearer ${this.pinataJWT}`,
        },
        timeout: 10000,
      });

      console.log("✅ Pinata authentication successful:", response.data);
      return response.data;
    } catch (error) {
      console.error("❌ Pinata authentication failed:", error.message);
      if (error.response) {
        console.error("Response status:", error.response.status);
        console.error("Response data:", error.response.data);
      }
      throw new Error(
        `Pinata authentication failed: ${error.response?.data?.error || error.message}`,
        { cause: error },
      );
    }
  }

  async uploadFile(filePath, fileName) {
    try {
      console.log(`Uploading file to Pinata: ${fileName}`);

      if (!this.pinataJWT) {
        throw new Error("PINATA_JWT environment variable is missing");
      }

      const formData = new FormData();
      const fileStream = fs.createReadStream(filePath);

      formData.append("file", fileStream);

      // Add metadata
      const metadata = JSON.stringify({
        name: fileName,
        keyvalues: {
          uploadedBy: "ipfs-uploader",
          timestamp: new Date().toISOString(),
        },
      });
      formData.append("pinataMetadata", metadata);

      const response = await axios.post(
        "https://api.pinata.cloud/pinning/pinFileToIPFS",
        formData,
        {
          maxBodyLength: "Infinity",
          timeout: 60000,
          headers: {
            "Content-Type": `multipart/form-data; boundary=${formData._boundary}`,
            Authorization: `Bearer ${this.pinataJWT}`,
          },
        },
      );

      console.log("✅ File uploaded to Pinata successfully:", response.data);
      return response.data;
    } catch (error) {
      console.error("❌ Pinata upload error:", error.message);
      if (error.response) {
        console.error("Response status:", error.response.status);
        console.error("Response data:", error.response.data);
      }
      throw new Error(`Pinata upload failed: ${error.response?.data?.error || error.message}`, {
        cause: error,
      });
    }
  }
}

module.exports = new PinataService();
