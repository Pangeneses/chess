const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const PUBLIC_BASE = path.join(__dirname, '../public');

/* Ensure directories exist */
const DIRS = ['abanner', 'jbanner', 'video', 'stream', 'track', 'cover', 'other'];
DIRS.forEach(dir => {
  const dirPath = path.join(PUBLIC_BASE, dir);
  if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
});

/* Resolve destination folder */
const getDestination = (mediaType) => {
  const map = {
    abanner: 'abanner',
    jbanner: 'jbanner',
    video: 'video',
    stream: 'stream',
    track: 'track',
    cover: 'cover',
    other: 'other',
  };
  return path.join(PUBLIC_BASE, map[mediaType] || 'other');
};

/* Allowed types */
const ALLOWED_EXT = {
  image: new Set(['.jpg', '.jpeg', '.webp', '.png']),
  video: new Set(['.mp4', '.webm', '.mov', '.mkv']),
  audio: new Set(['.mp3', '.wav', '.ogg']),
};

const ALLOWED_MIME = {
  image: new Set(['image/jpeg', 'image/png', 'image/webp']),
  video: new Set(['video/mp4', 'video/webm', 'video/quicktime', 'video/x-matroska']),
  audio: new Set(['audio/mpeg', 'audio/wav', 'audio/ogg']),
};

/* Validate file type */
function validateFile(ext, mime) {
  if (ALLOWED_EXT.image.has(ext) && ALLOWED_MIME.image.has(mime)) return true;
  if (ALLOWED_EXT.video.has(ext) && ALLOWED_MIME.video.has(mime)) return true;
  if (ALLOWED_EXT.audio.has(ext) && ALLOWED_MIME.audio.has(mime)) return true;
  return false;
}

/* Multer storage */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let mediaType = 'other';

    if (req.originalUrl.includes('/public/abanner')) mediaType = 'abanner';
    else if (req.originalUrl.includes('/public/jbanner')) mediaType = 'jbanner';
    else if (req.originalUrl.includes('/public/video')) mediaType = 'video';
    else if (req.originalUrl.includes('/public/stream')) mediaType = 'stream';
    else if (req.originalUrl.includes('/public/track')) mediaType = 'track';
    else if (req.originalUrl.includes('/public/cover')) mediaType = 'cover';
    else if (req.body.mediaType) mediaType = req.body.mediaType;

    cb(null, getDestination(mediaType));
  },

  filename: (req, file, cb) => {
    const id = crypto.randomUUID();
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${id}${ext}`);
  },
});

/* File filter */
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const mime = file.mimetype;

  if (validateFile(ext, mime)) {
    return cb(null, true);
  }

  console.error('\n=== MULTER FILE REJECTED ===');
  console.error('Original name:', file.originalname);
  console.error('Extension:', ext);
  console.error('MIME type:', mime);
  console.error('Route:', req.originalUrl);
  console.error('Reason: File type not allowed');
  console.error('============================\n');

  cb(new Error(`Invalid file type: ${ext} / ${mime}`));
};

/* Multer instances */
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 * 1024, // 10GB
  },
});

const uploadMemory = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
});

module.exports = {
  upload,
  uploadMemory,
};
