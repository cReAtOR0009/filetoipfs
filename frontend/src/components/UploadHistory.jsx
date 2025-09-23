// components/UploadHistory.jsx
import { Copy, Image, Video, Music, Archive, File, FileText } from "lucide-react";
// import NotificationSystem, { useNotifications } from "./NotificationSystem";
import { useNotification } from "../contexts/NotificationContext";

const UploadHistory = ({ uploadHistory }) => {
  if (uploadHistory.length === 0) return null;

  return (
    <div className="card">
      <h3 className="history-title">Recent Uploads</h3>
      <div className="history-list">
        {uploadHistory.map((item) => (
          <HistoryItem key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
};

const HistoryItem = ({ item }) => {
   const { addNotification } = useNotification();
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

  const copyUrl = (text) => {
     navigator.clipboard.writeText(text)
     console.log("clicked-----------")
    //  addNotification("File successfully uploaded to IPFS!", "success");
     addNotification('File copied successfully', { 
  type: 'success', 
  duration: 2000 
});
  }
  return (
    <div className="history-item">
          {/* <NotificationSystem notifications={notifications} /> */}
      <div className="history-item-info">
        <div className="history-icon">{getFileIcon(item.type)}</div>
        <div>
          <p className="file-name">{item.name.slice(15)}</p>
          <p className="file-size">{formatFileSize(item.size)}</p>
        </div>
      </div>
      <button
        onClick={() => copyUrl(item.url)}
        className="history-copy"
      >
        <Copy className="copy-icon" />
      </button>
    </div>
  );
};

export default UploadHistory;