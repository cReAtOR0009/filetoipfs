// components/Disclaimer.jsx
import { useState, useEffect } from "react";
import { AlertTriangle, X, Check, FileWarning } from "lucide-react";

const DisclaimerSection = () => (
  <div className="disclaimer-container">
    <h4 className="disclaimer-title">
      <AlertTriangle className="disclaimer-icon" />
      Important Disclaimer
    </h4>
    <div className="disclaimer-content">
      <p>
        <strong>Copyright Notice:</strong> Only upload files you own or have permission to
        distribute. IPFS links are permanent and cannot be deleted.
      </p>
      <ul className="disclaimer-list">
        <li>✓ You maintain full ownership and copyright of your uploaded files</li>
        <li>✓ All files become publicly accessible through generated IPFS links</li>
        <li>✓ Uploads create permanent, immutable records on the IPFS network</li>
        <li>✗ Uploading copyrighted material without explicit permission is prohibited</li>
        <li>✗ Distribution of illegal, harmful, or malicious content is strictly forbidden</li>
        <li>✗ You must have proper authorization to upload all submitted content</li>
        <li>✗ You assume complete responsibility for all uploaded files and their compliance</li>
        <li>
          ✗ The service provider bears no liability for user-uploaded content or copyright issues
        </li>
      </ul>
    </div>
  </div>
);

// Overlay Modal for first-time visitors
const DisclaimerOverlay = ({ onAccept, showUploadDisclaimer, onUploadAccept, onCancelUpload }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  if (!isVisible) return null;

  const handleAccept = () => {
    localStorage.setItem("disclaimerAccepted", "true");
    localStorage.setItem("disclaimerAcceptedDate", new Date().toISOString());
    setIsVisible(false);
    onAccept?.();
  };

  const handleUploadAccept = () => {
    localStorage.setItem("uploadDisclaimerAccepted", "true");
    onUploadAccept?.();
  };

  if (showUploadDisclaimer) {
    return (
      <div className="disclaimer-overlay active">
        <div className="disclaimer-modal upload-disclaimer">
          <div className="modal-header">
            <FileWarning className="modal-icon warning" />
            <h3>Upload Disclaimer Agreement</h3>
            <button onClick={onCancelUpload} className="close-btn">
              <X size={20} />
            </button>
          </div>

          <div className="modal-content">
            <div className="warning-banner">
              <AlertTriangle size={24} />
              <strong>Important Legal Notice</strong>
            </div>

            <div className="disclaimer-points">
              <div className="point-group">
                <h4>By uploading, you confirm that:</h4>
                <ul>
                  <li>You own the copyright or have explicit permission to distribute this file</li>
                  <li>The content does not infringe on any intellectual property rights</li>
                  <li>The file does not contain illegal, harmful, or malicious content</li>
                  <li>You understand IPFS links are permanent and cannot be removed</li>
                </ul>
              </div>

              <div className="point-group">
                <h4>You acknowledge that:</h4>
                <ul>
                  <li>Files become publicly accessible to anyone with the link</li>
                  <li>You are solely responsible for the content you upload</li>
                  <li>
                    The service provider is not liable for any legal issues arising from your
                    uploads
                  </li>
                  <li>Violations may result in permanent banning from the service</li>
                </ul>
              </div>
            </div>

            <div className="legal-checkbox">
              <label>
                <input type="checkbox" id="legal-agreement" />
                <span>
                  I have read, understood, and agree to these terms. I confirm I have the legal
                  right to upload this file.
                </span>
              </label>
            </div>
          </div>

          <div className="modal-actions">
            <button onClick={onCancelUpload} className="btn btn-secondary">
              Cancel Upload
            </button>
            <button
              onClick={handleUploadAccept}
              className="btn btn-primary"
              id="accept-upload-btn"
              disabled
            >
              I Accept Responsibility - Continue Upload
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Initial visit overlay
  return (
    <div className="disclaimer-overlay active">
      <div className="disclaimer-modal">
        <div className="modal-header">
          <AlertTriangle className="modal-icon" />
          <h2>Important Legal Disclaimer</h2>
        </div>

        <div className="modal-content">
          <div className="welcome-section">
            <h3>Welcome to IPFS Uploader</h3>
            <p>Before you begin, please read and understand these important terms:</p>
          </div>

          <div className="disclaimer-points">
            <div className="point-item">
              <Check className="point-icon" />
              <span>You retain ownership of your uploaded files</span>
            </div>
            <div className="point-item">
              <Check className="point-icon" />
              <span>Files become publicly accessible via permanent IPFS links</span>
            </div>
            <div className="point-item">
              <AlertTriangle className="point-icon warning" />
              <span>Uploads are permanent and cannot be deleted from the IPFS network</span>
            </div>
            <div className="point-item">
              <X className="point-icon danger" />
              <span>Copyright infringement is strictly prohibited</span>
            </div>
            <div className="point-item">
              <X className="point-icon danger" />
              <span>Illegal or harmful content is forbidden</span>
            </div>
            <div className="point-item">
              <AlertTriangle className="point-icon warning" />
              <span>You assume full legal responsibility for uploaded content</span>
            </div>
          </div>

          <div className="legal-notice">
            <p>
              <strong>Legal Notice:</strong> By using this service, you agree that you are solely
              responsible for ensuring you have the proper rights and permissions to upload any
              content. The service provider disclaims all liability for user-uploaded content.
            </p>
          </div>
        </div>

        <div className="modal-actions">
          <button onClick={handleAccept} className="btn btn-primary">
            I Understand and Accept
          </button>
        </div>
      </div>
    </div>
  );
};

// Hook to manage disclaimer state
export const useDisclaimer = () => {
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [showUploadDisclaimer, setShowUploadDisclaimer] = useState(false);
  const [pendingUpload, setPendingUpload] = useState(null);

  useEffect(() => {
    const accepted = localStorage.getItem("disclaimerAccepted");
    if (!accepted) {
      setShowDisclaimer(true);
    }
  }, []);

  const requireUploadDisclaimer = (file) => {
    const accepted = localStorage.getItem("uploadDisclaimerAccepted");
    if (!accepted) {
      setPendingUpload(file);
      setShowUploadDisclaimer(true);
      return false;
    }
    return true;
  };

  const handleUploadAccept = () => {
    setShowUploadDisclaimer(false);
    return pendingUpload;
  };

  const handleCancelUpload = () => {
    setShowUploadDisclaimer(false);
    setPendingUpload(null);
  };

  return {
    showDisclaimer,
    showUploadDisclaimer,
    requireUploadDisclaimer,
    handleUploadAccept,
    handleCancelUpload,
    onAccept: () => setShowDisclaimer(false),
  };
};

export default DisclaimerSection;
export { DisclaimerOverlay };
