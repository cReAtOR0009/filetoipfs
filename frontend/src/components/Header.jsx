// components/Header.jsx
import { Shield, Zap, Globe, Info, AlertTriangle } from "lucide-react";

const Header = () => (
  <div className="header">
    <h1 className="main-title">IPFS Uploader</h1>

    <p className="subtitle">
      This project implements a full-stack decentralized file storage system using IPFS technology.
      The architecture consists of a React frontend interface coupled with a secure Node.js backend
      server. Files are processed through Pinata/Thirdweb's SDK to ensure reliable uploads to the
      IPFS network, creating tamper-proof, permanent storage links. The solution provides users with
      immutable file storage capabilities while maintaining security and accessibility.
    </p>

    <FeaturePills />
    <InstructionsDisclaimer />
  </div>
);

const FeaturePills = () => (
  <div className="feature-pills">
    <div className="feature-pill">
      <Shield className="pill-icon green" />
      <span>Secure</span>
    </div>
    <div className="feature-pill">
      <Zap className="pill-icon yellow" />
      <span>Fast</span>
    </div>
    <div className="feature-pill">
      <Globe className="pill-icon blue" />
      <span>Decentralized</span>
    </div>
  </div>
);

const InstructionsDisclaimer = () => (
  <div className="instruction-disclaimer_container">
    <InstructionsSection />
    <DisclaimerSection />
  </div>
);

const InstructionsSection = () => (
  <div className="instructions-container">
    <h3 className="instructions-title">
      <Info className="instructions-icon" />
      How It Works
    </h3>
    <ol className="instructions-list">
      <li>Drag & drop any file or click to browse</li>
      <li>Wait for the upload to complete</li>
      <li>Copy your permanent IPFS link</li>
      <li>Share your file with anyone, anywhere</li>
    </ol>
  </div>
);

const DisclaimerSection = () => (
  <div className="disclaimer-container">
    <h4 className="disclaimer-title">
      <AlertTriangle className="disclaimer-icon" />
      Important Legal Disclaimer
    </h4>
    <div className="disclaimer-content">
      <p>
        <strong>Copyright Notice:</strong> This service provides access to IPFS storage
        infrastructure. You retain copyright ownership of your original content, but understand the
        implications of decentralized storage.
      </p>
      <ul className="disclaimer-list">
        <li> You maintain copyright ownership of your original creative works</li>
        <li> Files are stored on decentralized IPFS network, not on our servers</li>
        <li> Uploads create permanent, immutable records accessible to anyone with the link</li>
        <li>We do not claim ownership of your files, but cannot control distribution</li>
        <li>Once uploaded, files may be replicated across the IPFS network indefinitely</li>
        <li>You are solely responsible for ensuring you have distribution rights</li>
        <li>We provide storage infrastructure but cannot delete files from IPFS</li>
        <li>Consider files uploaded as publicly accessible permanent records</li>
      </ul>
    </div>
  </div>
);

export default Header;
