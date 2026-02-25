const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const PUBLIC_BASE = path.join(__dirname, '../public');

/* Ensure directories exist */
const ensureDirectories = () => {
  const dirs = ['abanner', 'jbanner', 'video', 'stream', 'track', 'cover', 'other'];
  dirs.forEach((dir) => {
    const dirPath = path.join(PUBLIC_BASE, dir);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  });
};
ensureDirectories();

/* Resolve destination folder */
const getDestination = (mediaType) => {
  const destinations = {
    abanner: path.join(PUBLIC_BASE, 'abanner'),
    jbanner: path.join(PUBLIC_BASE, 'jbanner'),
    video: path.join(PUBLIC_BASE, 'video'),
    stream: path.join(PUBLIC_BASE, 'stream'),
    track: path.join(PUBLIC_BASE, 'track'),
    cover: path.join(PUBLIC_BASE, 'cover'),
    other: path.join(PUBLIC_BASE, 'other'),
  };
  return destinations[mediaType] || destinations.other;
};

/* Storage */
const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    let mediaType = 'other';

    if (req.originalUrl.includes('/public/abanner')) mediaType = 'abanner';
    else if (req.originalUrl.includes('/public/video')) mediaType = 'video';
    else if (req.originalUrl.includes('/public/jbanner')) mediaType = 'jbanner';
    else if (req.originalUrl.includes('/public/stream')) mediaType = 'stream';
    else if (req.originalUrl.includes('/public/track')) mediaType = 'track';
    else if (req.originalUrl.includes('/public/cover')) mediaType = 'cover';
    else if (req.body.mediaType) mediaType = req.body.mediaType;

    cb(null, getDestination(mediaType));
  },

  filename: (req, file, cb) => {
    const id = uuidv4();
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${id}${ext}`);
  },
});

/* Allowed types */
const ALLOWED_IMAGE = new Set(['.jpg', '.jpeg', '.webp', '.png']);
const ALLOWED_VIDEO = new Set(['.mp4', '.webm', '.mov', '.mkv']);
const ALLOWED_AUDIO = new Set(['.mp3', '.wav', '.ogg']);

const ALLOWED_MIME_IMAGE = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_MIME_VIDEO = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-matroska',
]);
const ALLOWED_MIME_AUDIO = new Set(['audio/mpeg', 'audio/wav', 'audio/ogg']);

/* File filter with meaningful failure logs */
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const mime = file.mimetype;

  const isImage = ALLOWED_IMAGE.has(ext) && ALLOWED_MIME_IMAGE.has(mime);
  const isVideo = ALLOWED_VIDEO.has(ext) && ALLOWED_MIME_VIDEO.has(mime);
  const isAudio = ALLOWED_AUDIO.has(ext) && ALLOWED_MIME_AUDIO.has(mime);

  if (isImage || isVideo || isAudio) {
    return cb(null, true);
  }

  // 🔥 High‑signal failure log
  console.error('\n=== MULTER FILE REJECTED ===');
  console.error('Original name:', file.originalname);
  console.error('Extension:', ext);
  console.error('MIME type:', mime);
  console.error('Route:', req.originalUrl);
  console.error('Reason: File type not allowed');
  console.error('============================\n');

  cb(new Error(`Invalid file type: ${ext} / ${mime}`));
};

/* Multer instance */
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 * 1024, // 5GB
  },
});

const uploadMemory = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB per file
  },
});

module.exports = {
  upload,
  uploadMemory,
};
