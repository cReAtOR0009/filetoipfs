// IPFSUploader.jsx
import { useState, useCallback, useEffect } from "react";
import { Database } from "lucide-react";
import "./styles/home.css";
import ThemeToggle from "./components/ThemeToggle";
import { NotificationProvider, useNotification } from "./contexts/NotificationContext";

// import { useNotification } from '../contexts/NotificationContext';
import Header from "./components/Header";
import UploadArea from "./components/UploadArea";
import ResultsSection from "./components/ResultsSection";
import UploadHistory from "./components/UploadHistory";
import Footer from "./components/Footer";
import { useUploadToIPFS } from "./utils/uploadService";
import { useUploadHistory } from "./hooks/useUploadHistory";
import DisclaimerSection, { DisclaimerOverlay, useDisclaimer } from "./components/Disclaimer";
import NotificationSystem from "./components/NotificationSystem";
import Platform from "./components/Platform";

export default function IPFSUploader() {
  const {
    showDisclaimer,
    showUploadDisclaimer,
    requireUploadDisclaimer,
    handleUploadAccept,
    handleCancelUpload,
    onAccept,
  } = useDisclaimer();
  const [ipfsUrl, setIpfsUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [platform, setPlatform] = useState("pinata");
  const { addNotification } = useNotification();

  const { uploadHistory, addToHistory, removeFromHistory, clearHistory } = useUploadHistory();

  const handleRemoveFromHistory = (itemId, clearAll = false) => {
    if (clearAll) {
      clearHistory();
      addNotification("All history cleared", { type: "info" });
    } else {
      removeFromHistory(itemId);
    }
  };
  const uploadToIPFS = useUploadToIPFS(platform);

  // In your frontend upload function
  const processFile = async (file) => {
    setLoading(true);
    setProgress(0);
    setUploadedFile(file);

    try {
      const response = await uploadToIPFS(file, setProgress);

      // Extract data based on platform
      let data_ipfsUrl;
      if (platform === "pinata") {
        data_ipfsUrl = response.data.ipfsUrl;
      } else {
        // For thirdweb or other platforms, adjust the path as needed
        data_ipfsUrl = response.data.ipfsUrl || response.ipfsUrl;
      }

      setIpfsUrl(data_ipfsUrl);
      addToHistory(file, data_ipfsUrl);

      addNotification(`File successfully uploaded to IPFS via ${platform}!`, {
        type: "success",
        duration: 2000,
      });

      // Optional: Log platform-specific data
      if (platform === "pinata" && response.data.ipfsHash) {
        console.log("Pinata Hash:", response.data.ipfsHash);
        console.log("Pinata Manager:", response.data.pinataUrl);
      }
    } catch (error) {
      console.error("Upload error:", error);
      addNotification(error.message || "Upload failed. Please try again or switch platform.", {
        action: () => setPlatform(platform === "pinata" ? "thirdweb" : "pinata"),
        actionText: "Switch Platform",
        type: "error",
        duration: 5000,
      });
    } finally {
      setLoading(false);
      setTimeout(() => setProgress(0), 1000);
    }
  };

  const handleCopy = useCallback(async () => {
    if (!ipfsUrl) return;
    try {
      await navigator.clipboard.writeText(ipfsUrl);
      addNotification("URL copied to clipboard!", { type: "success", duration: 2000 });
    } catch (err) {
      addNotification("Failed to copy to clipboard", { type: "error", duration: 2000 });
    }
  }, [ipfsUrl, addNotification]);

  return (
    //  <NotificationProvider>

    <div className="app-container">
      {/* Disclaimer Overlays */}
      {(showDisclaimer || showUploadDisclaimer) && (
        <DisclaimerOverlay
          onAccept={onAccept}
          showUploadDisclaimer={showUploadDisclaimer}
          onUploadAccept={handleUploadAccept}
          onCancelUpload={handleCancelUpload}
        />
      )}

      <NotificationSystem />

      <div className="logo-container">
        <div className="logo">
          <Database className="file-icon" />
        </div>
        <Platform platform={platform} setPlatform={setPlatform} />
        <h1 className="logo-title">IPFS</h1>
        <ThemeToggle />
      </div>

      <div className="main-container">
        <Header />
        <UploadArea
          onFileUpload={processFile}
          loading={loading}
          progress={progress}
          uploadedFile={uploadedFile}
        />
        <ResultsSection ipfsUrl={ipfsUrl} onCopy={handleCopy} />
        <UploadHistory uploadHistory={uploadHistory} onRemoveItem={handleRemoveFromHistory} />
        {/* <DisclaimerSection /> */}
        <Footer />
      </div>
    </div>
    //  </NotificationProvider>
  );
}
