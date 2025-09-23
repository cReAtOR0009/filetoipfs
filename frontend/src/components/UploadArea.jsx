// components/UploadArea.jsx
import { useState, useCallback } from "react";
import { Upload, Image, Video, Music, Archive, File, FileText } from "lucide-react";

const UploadArea = ({ onFileUpload, loading, progress, uploadedFile, isDragActive }) => {
  const [localDragActive, setLocalDragActive] = useState(false);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setLocalDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setLocalDragActive(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setLocalDragActive(false);
    const files = Array.from(e.dataTransfer.files);
    const file = files[0];
    if (file) onFileUpload(file);
  }, [onFileUpload]);

  const handleFileSelect = useCallback((e) => {
    const file = e.target.files[0];
    if (file) onFileUpload(file);
  }, [onFileUpload]);

  const dragActive = isDragActive || localDragActive;

  return (
    <div className="card">
      <div
        className={`dropzone ${dragActive ? "drag-active" : ""} ${loading ? "loading" : ""}`}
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
          <UploadProgress progress={progress} uploadedFile={uploadedFile} />
        ) : (
          <UploadContent dragActive={dragActive} />
        )}
      </div>
    </div>
  );
};

const UploadProgress = ({ progress, uploadedFile }) => (
  <div className="upload-status">
    <div className="spinner-container">
      <div className="spinner-bg"></div>
      <div className="spinner"></div>
    </div>

    <div className="upload-info">
      <p className="upload-text">Uploading to IPFS...</p>
      <p className="upload-progress">{progress}% complete</p>
    </div>

    {uploadedFile && <FilePreview file={uploadedFile} />}

    <div className="progress-bar-container">
      <div
        className="progress-bar"
        style={{ width: `${progress}%` }}
      ></div>
    </div>
  </div>
);

const UploadContent = ({ dragActive }) => (
  <div className="dropzone-content">
    <div className="upload-icon-container">
      <Upload className="upload-icon" />
      {dragActive && <div className="drag-overlay"></div>}
    </div>

    <div>
      <p className="dropzone-text">
        {dragActive ? "Drop your file here!" : "Upload to IPFS"}
      </p>
      <p className="dropzone-hint">
        Drag and drop any file, or click to browse
      </p>
    </div>

    <div className="file-size-hint">
      Supports all file types • Max file size: 100MB
    </div>
  </div>
);

const FilePreview = ({ file }) => {
  const getFileIcon = (fileType) => {
    if (fileType.startsWith("image/")) return <Image className="file-icon" />;
    if (fileType.startsWith("video/")) return <Video className="file-icon" />;
    if (fileType.startsWith("audio/")) return <Music className="file-icon" />;
    if (fileType.startsWith("text/")) return <FileText className="file-icon" />;
    if (fileType.includes("zip") || fileType.includes("rar")) return <Archive className="file-icon" />;
    return <File className="file-icon" />;
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div className="file-preview">
      {getFileIcon(file.type)}
      <div className="file-details">
        <p className="file-name">{file.name}</p>
        <p className="file-size">{formatFileSize(file.size)}</p>
      </div>
    </div>
  );
};

export default UploadArea;