// @ts-check
const fs = require("node:fs");
const multer = require("multer");
const config = require("../config");

const { dir, maxFileSize, allowedMimeTypes } = config.upload;

fs.mkdirSync(dir, { recursive: true });

const upload = multer({
  dest: dir,
  limits: {
    fileSize: maxFileSize,
    files: 1,
  },
  fileFilter(_req, file, cb) {
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`File type ${file.mimetype} is not allowed`));
    }
  },
});

/** Accepts a single file in the `file` form field. */
module.exports = upload.single("file");
