// @ts-check
const fs = require("node:fs");
const multer = require("multer");
const config = require("../config");
const { HttpError } = require("../utils/httpError");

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
      cb(new HttpError(415, "UNSUPPORTED_FILE_TYPE", `File type ${file.mimetype} is not allowed`));
    }
  },
});

/** Accepts a single file in the `file` form field. */
module.exports = upload.single("file");
