// components/ResultsSection.jsx
import { useState } from "react";
import { Check, Copy } from "lucide-react";

const ResultsSection = ({ ipfsUrl, onCopy }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await onCopy();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!ipfsUrl) return null;

  return (
    <div className="card">
      <SuccessHeader />
      <UrlContainer ipfsUrl={ipfsUrl} copied={copied} onCopy={handleCopy} />
      <ActionButtons ipfsUrl={ipfsUrl} />
    </div>
  );
};

const SuccessHeader = () => (
  <div className="success-header">
    <div className="success-icon">
      <Check className="file-icon" />
    </div>
    <div>
      <h3 className="success-title">Upload Successful!</h3>
      <p className="success-subtitle">Your file is now stored on IPFS</p>
    </div>
  </div>
);

const UrlContainer = ({ ipfsUrl, copied, onCopy }) => (
  <div className="url-container">
    <div className="url-header">
      <span className="url-label">IPFS URL:</span>
      <button onClick={onCopy} className="copy-btn">
        {copied ? <Check className="copy-icon" /> : <Copy className="copy-icon" />}
        {copied ? "Copied!" : "Copy"}
      </button>
    </div>
    <div className="url-value">{ipfsUrl}</div>
  </div>
);

const ActionButtons = ({ ipfsUrl }) => (
  <div className="action-buttons">
    <a href={ipfsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
      View File
    </a>
    <a
      href={`https://gateway.pinata.cloud/ipfs/${ipfsUrl.split("/ipfs/")[1]}`}
      target="_blank"
      rel="noopener noreferrer"
      className="btn btn-secondary"
    >
      Alternative Gateway
    </a>
  </div>
);

export default ResultsSection;
