require('dotenv').config();

const express = require('express');

const path = require('path');

const multer = require('multer');

const { v4: uuidv4 } = require('uuid');

const imageController = require('../controllers/images.controllers');

const router = express.Router();

const IMAGES_URI = process.env.IMAGES_URI;

if (!IMAGES_URI) {
  throw new Error('IMAGES_URI is not defined in environment variables');
}

/* ===============================
   Validation rules
   =============================== */

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.webp', '.png']);
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp'
]);

/* ===============================
   Multer storage (no overwrite)
   =============================== */

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, IMAGES_URI);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const filename = `${uuidv4()}${ext}`;
    cb(null, filename);
  }
});

/* ===============================
   Multer filter
   =============================== */

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();

  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return cb(new Error('Invalid file extension'));
  }

  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(new Error('Invalid file type'));
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 1 * 1024 * 1024 // 1MB (match your frontend)
  }
});

/* ===============================
   Routes
   =============================== */

// Upload banner
router.post(
  '/banner',
  upload.single('file'),
  imageController.uploadBanner
);

// Delete image
router.delete(
  '/banner/:filename',
  (req, res, next) => {
    // Enforce safe filename (no traversal)
    req.params.filename = path.basename(req.params.filename);
    next();
  },
  imageController.deleteBanner
);

module.exports = router;
