// components/Footer.jsx
import { Github, X, Globe } from "lucide-react";

const Footer = () => (
  <div className="footer">
    <p className="footer-text">
      Built with React.js and powered by IPFS through Pinata/thirdWeb
    </p>
    <div className="social-links">
      <a href="https://github.com/cReAtOR0009/filetoipfs" className="social-link">
        <Github className="social-icon" />
      </a>
      <a href="https://x.com/webmaniacz" className="social-link">
        <X className="social-icon" />
      </a>
      <a href="https://5f-creator.netlify.app/" className="social-link">
        <Globe className="social-icon" />
      </a>
    </div>
  </div>
);

export default Footer;