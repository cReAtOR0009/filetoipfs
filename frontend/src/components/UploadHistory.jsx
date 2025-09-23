import { Copy, Image, Video, Music, Archive, File, FileText, Trash2, MoreVertical } from "lucide-react";
import { useNotification } from "../contexts/NotificationContext";
import { useState } from "react";

const UploadHistory = ({ uploadHistory, onRemoveItem }) => {
  if (uploadHistory.length === 0) return null;

  return (
    <div className="card">
      <div className="history-header">
        <h3 className="history-title">Recent Uploads</h3>
        {uploadHistory.length > 0 && (
          <button 
            className="clear-history-btn"
            onClick={() => {
              if (window.confirm("Clear all upload history?")) {
                onRemoveItem(null, true); // true indicates clear all
              }
            }}
            title="Clear all history"
          >
            Clear All
          </button>
        )}
      </div>
      <div className="history-list">
        {uploadHistory.map((item) => (
          <HistoryItem key={item.id} item={item} onRemoveItem={onRemoveItem} />
        ))}
      </div>
    </div>
  );
};

const HistoryItem = ({ item, onRemoveItem }) => {
  const { addNotification } = useNotification();
  const [showMenu, setShowMenu] = useState(false);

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

  const formatFileName = (name) => {
    return name.length > 20 ? name.substring(0, 17) + '...' : name;
  };

  const copyUrl = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      addNotification('URL copied to clipboard!', { type: 'success', duration: 2000 });
    } catch (err) {
      addNotification('Failed to copy URL', { type: 'error' });
    }
  };

  const handleRemove = () => {
    if (window.confirm(`Remove "${item.name}" from history?`)) {
      onRemoveItem(item.id);
      addNotification('File removed from history', { type: 'info', duration: 2000 });
    }
    setShowMenu(false);
  };

  return (
    <div className="history-item">
      <div className="history-item-info">
        <div className="history-icon">{getFileIcon(item.type)}</div>
        <div className="file-details">
          <p className="file-name" title={item.name}>{formatFileName(item.name)}</p>
          <p className="file-size">{formatFileSize(item.size)}</p>
          <span className="file-date">
            {new Date(item.timestamp).toLocaleDateString()}
          </span>
        </div>
      </div>
      
      <div className="history-actions">
        <button
          onClick={() => copyUrl(item.url)}
          className="history-copy"
          title="Copy URL"
        >
          <Copy className="copy-icon" size={16} />
        </button>
        
        <div className="history-menu">
          <button 
            className="menu-trigger"
            onClick={() => setShowMenu(!showMenu)}
            title="More options"
          >
            <MoreVertical size={16} />
          </button>
          
          {showMenu && (
            <div className="history-menu-dropdown">
              <button 
                onClick={handleRemove}
                className="menu-item delete"
              >
                <Trash2 size={14} />
                Remove from History
              </button>
            </div>
          )}
        </div>
      </div>
      
      {/* Close menu when clicking outside */}
      {showMenu && (
        <div 
          className="menu-overlay" 
          onClick={() => setShowMenu(false)}
        />
      )}
    </div>
  );
};

export default UploadHistory;