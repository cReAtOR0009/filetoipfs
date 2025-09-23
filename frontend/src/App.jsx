import { useState, useCallback, useEffect } from 'react';
import { Upload, Copy, Check, FileText, Image, Video, Music, Archive, File, Github, Twitter, Globe, Shield, Zap, Database } from 'lucide-react';

export default function IPFSUploader() {
  const [ipfsUrl, setIpfsUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [uploadHistory, setUploadHistory] = useState([]);

  // Toast notification system
  const [notifications, setNotifications] = useState([]);

  const addNotification = useCallback((message, type = 'info') => {
    const id = Date.now();
    const notification = { id, message, type };
    setNotifications(prev => [...prev, notification]);
    
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  }, []);

const uploadToIPFS = useCallback((file) => {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    
    // Add timeout (30 seconds)
    xhr.timeout = 90000;
    
    // Progress tracking
    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) {
        const percentCompleted = Math.round((event.loaded * 100) / event.total);
        setProgress(percentCompleted);
        console.log(`Upload progress: ${percentCompleted}%`);
      }
    });

    // Configure request
    xhr.open("POST", "https://creatoz-ipfs.onrender.com/api/upload");
    xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest');
    
    // Handle successful response
    xhr.onload = function () {
      console.log(`Upload response status: ${xhr.status}`);
      
      try {
        if (xhr.status === 200) {
          const data = JSON.parse(xhr.responseText);
          console.log('Upload successful:', data);
          resolve(data);
        } else if (xhr.status === 413) {
          console.error('Upload failed: File too large');
          reject(new Error('File size exceeds the maximum limit'));
        } else if (xhr.status === 429) {
          console.error('Upload failed: Rate limit exceeded');
          reject(new Error('Too many upload attempts. Please try again later.'));
        } else if (xhr.status >= 400 && xhr.status < 500) {
          // Client errors
          let errorMessage = 'Upload failed';
          try {
            const errorData = JSON.parse(xhr.responseText);
            errorMessage = errorData.error || errorMessage;
          } catch (e) {
            errorMessage = `Upload failed with status: ${xhr.status}`;
          }
          console.error(`Upload failed (${xhr.status}):`, errorMessage);
          reject(new Error(errorMessage));
        } else {
          // Server errors
          console.error(`Upload failed with server error (${xhr.status})`);
          reject(new Error('Server error. Please try again later.'));
        }
      } catch (parseError) {
        console.error('Error parsing response:', parseError);
        reject(new Error('Invalid server response'));
      }
    };

    // Handle network errors
    xhr.onerror = function () {
      console.error('Network error during upload:', {
        status: xhr.status,
        statusText: xhr.statusText,
        readyState: xhr.readyState
      });
      reject(new Error('Network error. Please check your connection.'));
    };

    // Handle timeout
    xhr.ontimeout = function () {
      console.error('Upload timeout: Request took too long');
      reject(new Error('Upload timeout. Please try again.'));
    };

    // Handle abort
    xhr.onabort = function () {
      console.warn('Upload was aborted by the user');
      reject(new Error('Upload was cancelled'));
    };

    // Prepare and send request
    try {
      const formData = new FormData();
      formData.append("file", file);
      
      // Add additional metadata if needed
      formData.append("fileName", file.name);
      formData.append("fileSize", file.size);
      formData.append("uploadTime", new Date().toISOString());
      
      console.log(`Starting upload: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`);
      xhr.send(formData);
    } catch (sendError) {
      console.error('Error preparing upload request:', sendError);
      reject(new Error('Failed to prepare upload request'));
    }
  });
}, []);

  const getFileIcon = (fileType) => {
    if (fileType.startsWith('image/')) return <Image className="file-icon" />;
    if (fileType.startsWith('video/')) return <Video className="file-icon" />;
    if (fileType.startsWith('audio/')) return <Music className="file-icon" />;
    if (fileType.startsWith('text/')) return <FileText className="file-icon" />;
    if (fileType.includes('zip') || fileType.includes('rar')) return <Archive className="file-icon" />;
    return <File className="file-icon" />;
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragActive(false);
  }, []);

  const handleDrop = useCallback(async (e) => {
    e.preventDefault();
    setIsDragActive(false);
    
    const files = Array.from(e.dataTransfer.files);
    const file = files[0];
    if (!file) return;

    await processFile(file);
  }, []);

  const handleFileSelect = useCallback(async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    await processFile(file);
  }, []);

  const processFile = async (file) => {
    setLoading(true);
    setProgress(0);
    setUploadedFile(file);

    try {
      const data = await uploadToIPFS(file);
      setIpfsUrl(data.ipfsUrl);
      
      // Add to upload history
      const historyItem = {
        id: Date.now(),
        name: file.name,
        size: file.size,
        type: file.type,
        url: data.ipfsUrl,
        timestamp: new Date().toISOString()
      };
      setUploadHistory(prev => [historyItem, ...prev.slice(0, 4)]); // Keep last 5 uploads
      
      addNotification("File successfully uploaded to IPFS!", 'success');
    } catch (error) {
      console.error("Error uploading file to IPFS:", error);
      addNotification("Upload failed. Please try again.", 'error');
    } finally {
      setLoading(false);
      setTimeout(() => setProgress(0), 1000);
    }
  };

  const copyToClipboard = useCallback(async () => {
    if (!ipfsUrl) return;
    
    try {
      await navigator.clipboard.writeText(ipfsUrl);
      setCopied(true);
      addNotification("URL copied to clipboard!", 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      addNotification("Failed to copy to clipboard", 'error');
    }
  }, [ipfsUrl, addNotification]);

  return (
    <>
      <style jsx>{`
        .app-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #0f172a 0%, #581c87 50%, #0f172a 100%);
          position: relative;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        .app-container::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.02'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
          opacity: 0.4;
          z-index: 1;
        }

        .notifications {
          position: fixed;
          top: 1rem;
          right: 1rem;
          z-index: 1000;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .notification {
          padding: 1rem;
          border-radius: 0.75rem;
          box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 10px 10px -5px rgb(0 0 0 / 0.04);
          backdrop-filter: blur(10px);
          transform: translateX(0);
          transition: all 0.3s ease;
          color: white;
          font-weight: 500;
        }

        .notification.success {
          background: rgba(34, 197, 94, 0.9);
        }

        .notification.error {
          background: rgba(239, 68, 68, 0.9);
        }

        .notification.info {
          background: rgba(59, 130, 246, 0.9);
        }

        .main-container {
          position: relative;
          z-index: 10;
          max-width: 64rem;
          margin: 0 auto;
          padding: 2rem 1rem;
        }

        .header {
          text-align: center;
          margin-bottom: 3rem;
        }

        .logo-container {
          display: flex;
          justify-content: center;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .logo {
          padding: 0.75rem;
          background: linear-gradient(135deg, #3b82f6, #8b5cf6);
          border-radius: 1rem;
          color: white;
        }

        .main-title {
          font-size: 3rem;
          font-weight: 700;
          margin-bottom: 1rem;
          background: linear-gradient(135deg, #60a5fa, #a78bfa, #f472b6);
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          color: transparent;
        }

        @media (min-width: 768px) {
          .main-title {
            font-size: 3.75rem;
          }
        }

        .subtitle {
          font-size: 1.25rem;
          color: #cbd5e1;
          margin-bottom: 2rem;
          max-width: 32rem;
          margin-left: auto;
          margin-right: auto;
          line-height: 1.6;
        }

        .feature-pills {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .feature-pill {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(30, 41, 59, 0.5);
          backdrop-filter: blur(10px);
          border-radius: 9999px;
          padding: 0.5rem 1rem;
          border: 1px solid #334155;
          color: #cbd5e1;
          font-size: 0.875rem;
        }

        .pill-icon {
          width: 1rem;
          height: 1rem;
        }

        .pill-icon.green { color: #4ade80; }
        .pill-icon.yellow { color: #facc15; }
        .pill-icon.blue { color: #60a5fa; }

        .card {
          background: rgba(30, 41, 59, 0.3);
          backdrop-filter: blur(24px);
          border-radius: 1.5rem;
          border: 1px solid rgba(71, 85, 105, 0.5);
          padding: 2rem;
          margin-bottom: 2rem;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        }

        .dropzone {
          position: relative;
          border: 2px dashed #475569;
          border-radius: 1rem;
          padding: 3rem;
          text-align: center;
          transition: all 0.3s ease;
          cursor: pointer;
        }

        .dropzone:hover {
          border-color: #64748b;
          background: rgba(71, 85, 105, 0.2);
        }

        .dropzone.drag-active {
          border-color: #a855f7;
          background: rgba(168, 85, 247, 0.1);
          transform: scale(1.02);
        }

        .dropzone.loading {
          border-color: #475569;
          background: rgba(71, 85, 105, 0.3);
          cursor: not-allowed;
        }

        .dropzone-input {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          opacity: 0;
          cursor: pointer;
        }

        .dropzone-input:disabled {
          cursor: not-allowed;
        }

        .upload-status {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
        }

        .spinner-container {
          position: relative;
          width: 5rem;
          height: 5rem;
          margin: 0 auto;
        }

        .spinner-bg {
          position: absolute;
          inset: 0;
          border: 4px solid #475569;
          border-radius: 50%;
          animation: pulse 1s infinite;
        }

        .spinner {
          position: absolute;
          inset: 0;
          border: 4px solid #8b5cf6;
          border-top-color: transparent;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        .upload-info {
          text-align: center;
        }

        .upload-text {
          color: #cbd5e1;
          font-weight: 500;
          margin-bottom: 0.5rem;
        }

        .upload-progress {
          color: #94a3b8;
        }

        .file-preview {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          background: rgba(71, 85, 105, 0.5);
          border-radius: 0.5rem;
          padding: 0.75rem;
          max-width: 21rem;
          margin: 0 auto;
        }

        .file-icon {
          width: 1.25rem;
          height: 1.25rem;
        }

        .file-details {
          text-align: left;
        }

        .file-name {
          font-size: 0.875rem;
          font-weight: 500;
          color: #e2e8f0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 12rem;
        }

        .file-size {
          font-size: 0.75rem;
          color: #94a3b8;
        }

        .progress-bar-container {
          width: 100%;
          max-width: 24rem;
          margin: 0 auto;
          background: #374151;
          border-radius: 9999px;
          height: 0.5rem;
          overflow: hidden;
        }

        .progress-bar {
          height: 100%;
          background: linear-gradient(90deg, #8b5cf6, #3b82f6);
          transition: width 0.3s ease;
          border-radius: 9999px;
        }

        .dropzone-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
        }

        .upload-icon-container {
          position: relative;
          width: 5rem;
          height: 5rem;
          background: linear-gradient(135deg, #8b5cf6, #3b82f6);
          border-radius: 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .upload-icon {
          width: 2rem;
          height: 2rem;
          color: white;
        }

        .drag-overlay {
          position: absolute;
          inset: 0;
          background: rgba(168, 85, 247, 0.2);
          border-radius: 1rem;
          animation: pulse 1s infinite;
        }

        .dropzone-text {
          font-size: 1.25rem;
          font-weight: 600;
          color: #e2e8f0;
          margin-bottom: 0.5rem;
        }

        .dropzone-hint {
          color: #94a3b8;
        }

        .file-size-hint {
          font-size: 0.875rem;
          color: #64748b;
        }

        .success-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
        }

        .success-icon {
          width: 2.5rem;
          height: 2.5rem;
          background: #10b981;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }

        .success-title {
          font-size: 1.25rem;
          font-weight: 600;
          color: #e2e8f0;
        }

        .success-subtitle {
          color: #94a3b8;
        }

        .url-container {
          background: rgba(71, 85, 105, 0.5);
          border-radius: 0.75rem;
          padding: 1rem;
          margin-bottom: 1rem;
        }

        .url-header {
          display: flex;
          align-items: center;
          justify-content: between;
          margin-bottom: 0.5rem;
        }

        .url-label {
          font-size: 0.875rem;
          font-weight: 500;
          color: #cbd5e1;
          flex: 1;
        }

        .copy-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: #8b5cf6;
          color: white;
          padding: 0.375rem 0.75rem;
          border-radius: 0.5rem;
          border: none;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: background-color 0.2s;
        }

        .copy-btn:hover {
          background: #7c3aed;
        }

        .copy-icon {
          width: 1rem;
          height: 1rem;
        }

        .url-value {
          background: #1e293b;
          border-radius: 0.5rem;
          padding: 0.75rem;
          font-family: 'Monaco', 'Menlo', monospace;
          font-size: 0.875rem;
          color: #cbd5e1;
          word-break: break-all;
        }

        .action-buttons {
          display: flex;
          gap: 1rem;
        }

        .btn {
          flex: 1;
          padding: 0.75rem 1.5rem;
          border-radius: 0.75rem;
          font-weight: 500;
          text-align: center;
          text-decoration: none;
          transition: background-color 0.2s;
          border: none;
          cursor: pointer;
        }

        .btn-primary {
          background: #2563eb;
          color: white;
        }

        .btn-primary:hover {
          background: #1d4ed8;
        }

        .btn-secondary {
          background: #475569;
          color: white;
        }

        .btn-secondary:hover {
          background: #334155;
        }

        .history-title {
          font-size: 1.25rem;
          font-weight: 600;
          color: #e2e8f0;
          margin-bottom: 1.5rem;
        }

        .history-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .history-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: rgba(71, 85, 105, 0.3);
          border-radius: 0.75rem;
          padding: 1rem;
        }

        .history-item-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .history-icon {
          padding: 0.5rem;
          background: #475569;
          border-radius: 0.5rem;
        }

        .history-copy {
          padding: 0.5rem;
          color: #94a3b8;
          background: none;
          border: none;
          cursor: pointer;
          transition: color 0.2s;
          border-radius: 0.25rem;
        }

        .history-copy:hover {
          color: white;
        }

        .footer {
          text-align: center;
          color: #94a3b8;
        }

        .footer-text {
          margin-bottom: 1rem;
        }

        .social-links {
          display: flex;
          justify-content: center;
          gap: 1.5rem;
        }

        .social-link {
          color: #94a3b8;
          transition: color 0.2s;
        }

        .social-link:hover {
          color: white;
        }

        .social-icon {
          width: 1.25rem;
          height: 1.25rem;
        }

        @media (max-width: 768px) {
          .main-container {
            padding: 1rem;
          }
          
          .main-title {
            font-size: 2.5rem;
          }
          
          .card {
            padding: 1.5rem;
          }
          
          .dropzone {
            padding: 2rem;
          }
          
          .action-buttons {
            flex-direction: column;
          }
        }
      `}</style>

      <div className="app-container">
        {/* Notification System */}
        <div className="notifications">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`notification ${notification.type}`}
            >
              {notification.message}
            </div>
          ))}
        </div>

        <div className="main-container">
          {/* Header */}
          <div className="header">
            <div className="logo-container">
              <div className="logo">
                <Database className="file-icon" />
              </div>
            </div>
            
            <h1 className="main-title">
              IPFS Uploader
            </h1>
            
            <p className="subtitle">
              Secure, decentralized file storage powered by the InterPlanetary File System. 
              Upload any file and get a permanent, immutable link.
            </p>

            {/* Feature Pills */}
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
          </div>

          {/* Main Upload Section */}
          <div className="card">
            <div
              className={`dropzone ${isDragActive ? 'drag-active' : ''} ${loading ? 'loading' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <input
                type="file"
                onChange={handleFileSelect}
                className="dropzone-input"
                disabled={loading}
              />

              {loading ? (
                <div className="upload-status">
                  <div className="spinner-container">
                    <div className="spinner-bg"></div>
                    <div className="spinner"></div>
                  </div>
                  
                  <div className="upload-info">
                    <p className="upload-text">Uploading to IPFS...</p>
                    <p className="upload-progress">{progress}% complete</p>
                  </div>

                  {uploadedFile && (
                    <div className="file-preview">
                      {getFileIcon(uploadedFile.type)}
                      <div className="file-details">
                        <p className="file-name">{uploadedFile.name}</p>
                        <p className="file-size">{formatFileSize(uploadedFile.size)}</p>
                      </div>
                    </div>
                  )}

                  {/* Progress Bar */}
                  <div className="progress-bar-container">
                    <div
                      className="progress-bar"
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                </div>
              ) : (
                <div className="dropzone-content">
                  <div className="upload-icon-container">
                    <Upload className="upload-icon" />
                    {isDragActive && (
                      <div className="drag-overlay"></div>
                    )}
                  </div>

                  <div>
                    <p className="dropzone-text">
                      {isDragActive ? 'Drop your file here!' : 'Upload to IPFS'}
                    </p>
                    <p className="dropzone-hint">
                      Drag and drop any file, or click to browse
                    </p>
                  </div>

                  <div className="file-size-hint">
                    Supports all file types • Max file size: 100MB
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Results Section */}
          {ipfsUrl && (
            <div className="card">
              <div className="success-header">
                <div className="success-icon">
                  <Check className="file-icon" />
                </div>
                <div>
                  <h3 className="success-title">Upload Successful!</h3>
                  <p className="success-subtitle">Your file is now stored on IPFS</p>
                </div>
              </div>

              <div className="url-container">
                <div className="url-header">
                  <span className="url-label">IPFS URL:</span>
                  <button
                    onClick={copyToClipboard}
                    className="copy-btn"
                  >
                    {copied ? <Check className="copy-icon" /> : <Copy className="copy-icon" />}
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                
                <div className="url-value">
                  {ipfsUrl}
                </div>
              </div>

              <div className="action-buttons">
                <a
                  href={ipfsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  View File
                </a>
                <a
                  href={`https://gateway.pinata.cloud/ipfs/${ipfsUrl.split('/ipfs/')[1]}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                >
                  Alternative Gateway
                </a>
              </div>
            </div>
          )}

          {/* Upload History */}
          {uploadHistory.length > 0 && (
            <div className="card">
              <h3 className="history-title">Recent Uploads</h3>
              <div className="history-list">
                {uploadHistory.map((item) => (
                  <div key={item.id} className="history-item">
                    <div className="history-item-info">
                      <div className="history-icon">
                        {getFileIcon(item.type)}
                      </div>
                      <div>
                        <p className="file-name">{item.name}</p>
                        <p className="file-size">{formatFileSize(item.size)}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => navigator.clipboard.writeText(item.url)}
                      className="history-copy"
                    >
                      <Copy className="copy-icon" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="footer">
            <p className="footer-text">Built with modern web technologies and powered by IPFS</p>
            <div className="social-links">
              <a href="#" className="social-link">
                <Github className="social-icon" />
              </a>
              <a href="#" className="social-link">
                <Twitter className="social-icon" />
              </a>
              <a href="#" className="social-link">
                <Globe className="social-icon" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}