import { useCallback } from "react";

// If you want to use it inside a component, keep it as is but remove the export
export const useUploadToIPFS = (platform = "pinata") => {
  let link;
  if (platform === "pinata") {
    link = "https://creatoz-ipfs.onrender.com/api/upload-pinata";
  } else {
    link = "https://creatoz-ipfs.onrender.com/api/upload-thirdweb";
  }

  console.log("link-----------", link);
  const uploadToIPFS = useCallback(
    (file, setProgress) => {
      return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        // Add timeout (30 seconds)
        xhr.timeout = 90000;

        // Progress tracking
        xhr.upload.addEventListener("progress", (event) => {
          if (event.lengthComputable) {
            const percentCompleted = Math.round((event.loaded * 100) / event.total);
            setProgress(percentCompleted);
            // console.log(`Upload progress: ${percentCompleted}%`);
          }
        });

        // Configure request
        xhr.open("POST", link);
        xhr.setRequestHeader("X-Requested-With", "XMLHttpRequest");

        // Handle successful response
        xhr.onload = function () {
          console.log(`Upload response status: ${xhr.status}`);

          try {
            if (xhr.status === 200) {
              const data = JSON.parse(xhr.responseText);
              console.log("Upload successful:", data);
              resolve(data);
            } else if (xhr.status === 413) {
              console.error("Upload failed: File too large");
              reject(new Error("File size exceeds the maximum limit"));
            } else if (xhr.status === 429) {
              console.error("Upload failed: Rate limit exceeded");
              reject(new Error("Too many upload attempts. Please try again later."));
            } else if (xhr.status >= 400 && xhr.status < 500) {
              // Client errors
              let errorMessage = "Upload failed";
              try {
                const errorData = JSON.parse(xhr.responseText);
                errorMessage = errorData.error || errorMessage;
              } catch (e) {
                errorMessage = `Upload failed with status: ${xhr.status} try switching platform`;
              }
              console.error(`Upload failed (${xhr.status}):`, errorMessage);
              reject(new Error(errorMessage));
            } else {
              // Server errors
              console.error(
                `Upload failed with server error (${xhr.status}), try switching platform`,
              );
              reject(new Error("Server error. Please try again later."));
            }
          } catch (parseError) {
            console.error("Error parsing response:", parseError);
            reject(new Error("Invalid server response"));
          }
        };

        // Handle network errors
        xhr.onerror = function () {
          console.error("Network error during upload:", {
            status: xhr.status,
            statusText: xhr.statusText,
            readyState: xhr.readyState,
          });
          reject(new Error("Network error. Please check your connection."));
        };

        // Handle timeout
        xhr.ontimeout = function () {
          console.error("Upload timeout: Request took too long");
          reject(new Error("Upload timeout. Please try again."));
        };

        // Handle abort
        xhr.onabort = function () {
          console.warn("Upload was aborted by the user");
          reject(new Error("Upload was cancelled"));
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
          console.error("Error preparing upload request:", sendError);
          reject(new Error("Failed to prepare upload request"));
        }
      });
    },
    [platform],
  );

  return uploadToIPFS;
};

// regular utility function (without React hooks):
// export const uploadToIPFS = (file, onProgress) => {
//   return new Promise((resolve, reject) => {
//     const xhr = new XMLHttpRequest();

//     xhr.timeout = 90000;

//     xhr.upload.addEventListener("progress", (event) => {
//       if (event.lengthComputable) {
//         const percentCompleted = Math.round(
//           (event.loaded * 100) / event.total
//         );
//         onProgress?.(percentCompleted);
//         console.log(`Upload progress: ${percentCompleted}%`);
//       }
//     });

//     xhr.open("POST", "https://creatoz-ipfs.onrender.com/api/upload");
//     xhr.setRequestHeader("X-Requested-With", "XMLHttpRequest");

//     xhr.onload = function () {
//       console.log(`Upload response status: ${xhr.status}`);

//       try {
//         if (xhr.status === 200) {
//           const data = JSON.parse(xhr.responseText);
//           console.log("Upload successful:", data);
//           resolve(data);
//         } else if (xhr.status === 413) {
//           reject(new Error("File size exceeds the maximum limit"));
//         } else if (xhr.status === 429) {
//           reject(new Error("Too many upload attempts. Please try again later."));
//         } else if (xhr.status >= 400 && xhr.status < 500) {
//           let errorMessage = "Upload failed";
//           try {
//             const errorData = JSON.parse(xhr.responseText);
//             errorMessage = errorData.error || errorMessage;
//           } catch (e) {
//             errorMessage = `Upload failed with status: ${xhr.status}`;
//           }
//           reject(new Error(errorMessage));
//         } else {
//           reject(new Error("Server error. Please try again later."));
//         }
//       } catch (parseError) {
//         reject(new Error("Invalid server response"));
//       }
//     };

//     xhr.onerror = function () {
//       reject(new Error("Network error. Please check your connection."));
//     };

//     xhr.ontimeout = function () {
//       reject(new Error("Upload timeout. Please try again."));
//     };

//     xhr.onabort = function () {
//       reject(new Error("Upload was cancelled"));
//     };

//     try {
//       const formData = new FormData();
//       formData.append("file", file);
//       formData.append("fileName", file.name);
//       formData.append("fileSize", file.size);
//       formData.append("uploadTime", new Date().toISOString());

//       console.log(`Starting upload: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`);
//       xhr.send(formData);
//     } catch (sendError) {
//       reject(new Error("Failed to prepare upload request"));
//     }
//   });
// };
