import { useState, useEffect } from "react";

export const useUploadHistory = () => {
  const [uploadHistory, setUploadHistory] = useState(() => {
    // Initialize state directly from localStorage
    try {
      const savedHistory = localStorage.getItem("uploadHistory");
      return savedHistory ? JSON.parse(savedHistory) : [];
    } catch (error) {
      console.error("Error loading upload history:", error);
      return [];
    }
  });

  // Save to localStorage whenever uploadHistory changes
  useEffect(() => {
    try {
      localStorage.setItem("uploadHistory", JSON.stringify(uploadHistory));
    } catch (error) {
      console.error("Error saving to localStorage:", error);
    }
  }, [uploadHistory]);

  const addToHistory = (file, ipfsUrl) => {
    console.log("addToHistory called with:", file.name, ipfsUrl);

    const historyItem = {
      id: Date.now(),
      name: file.name,
      size: file.size,
      type: file.type,
      url: ipfsUrl,
      timestamp: new Date().toISOString(),
    };

    setUploadHistory((prev) => {
      const newHistory = [historyItem, ...prev.filter((item) => item.url !== ipfsUrl).slice(0, 9)];
      return newHistory;
    });
  };

  const removeFromHistory = (id) => {
    setUploadHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const clearHistory = () => {
    setUploadHistory([]);
  };

  return { uploadHistory, addToHistory, removeFromHistory, clearHistory };
};
