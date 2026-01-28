require('dotenv').config();

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const avatarController = require('../controllers/avatar.controller');

const router = express.Router();

const AVATARS_URI = process.env.AVATARS_URI;

if (!AVATARS_URI) {
  throw new Error('AVATARS_URI is not defined in environment variables');
}

if (!fs.existsSync(AVATARS_URI)) {
  fs.mkdirSync(AVATARS_URI, { recursive: true });
}

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.webp', '.png']);
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/webp',
  'image/png'
]);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, AVATARS_URI);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return cb(new Error('Invalid file extension'));
    }
    
    const filename = `${uuidv4()}${ext}`;
    cb(null, filename);
  }
});

const fileFilter = (req, file, cb) => {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(new Error('Invalid file type'), false);
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 
  }
});

router.post('/', upload.single('avatar'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'No file uploaded'
    });
  }

  return res.status(201).json({
    success: true,
    filename: req.file.filename,
    mimetype: req.file.mimetype
  });
});

router.delete('/:filename', (req, res) => {
  const safeFilename = path.basename(req.params.filename);
  avatarController.deleteAvatar(
    { ...req, params: { filename: safeFilename } },
    res
  );
});

router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large (max 10MB)'
      });
    }
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }
  
  if (err) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }
  
  next();
});

module.exports = router;