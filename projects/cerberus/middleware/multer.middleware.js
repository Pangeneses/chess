const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');

const PUBLIC_BASE = path.join(__dirname, '../public');

const ensureDirectories = () => {
  const dirs = ['jbanner', 'video', 'stream', 'other'];
  dirs.forEach((dir) => {
    const dirPath = path.join(PUBLIC_BASE, dir);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  });
};

ensureDirectories();

const getDestination = (mediaType) => {
  const destinations = {
    jbanner: path.join(PUBLIC_BASE, 'jbanner'),
    video: path.join(PUBLIC_BASE, 'video'),
    stream: path.join(PUBLIC_BASE, 'stream'),
    other: path.join(PUBLIC_BASE, 'other'),
  };
  return destinations[mediaType] || path.join(PUBLIC_BASE, 'other');
};

const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    let mediaType = 'other';

    console.log('=== MULTER DESTINATION DEBUG ===');
    console.log('req.path:', req.path);
    console.log('pathParts:', pathParts);
    console.log('mediaType:', mediaType);
    console.log('destination:', destination);
    console.log('================================');

    if (req.path.includes('/video')) {
      mediaType = 'video';
    } else if (req.path.includes('/jbanner')) {
      mediaType = 'jbanner';
    } else if (req.path.includes('/stream')) {
      mediaType = 'stream';
    } else if (req.body.mediaType) {
      mediaType = req.body.mediaType;
    }

    const destination = getDestination(mediaType);
    console.log('📁 Uploading to:', destination);
    cb(null, destination);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const filename = `${uuidv4()}${ext}`;
    console.log('📝 Generated filename:', filename);
    cb(null, filename);
  },
});

const ALLOWED_IMAGE = new Set(['.jpg', '.jpeg', '.webp', '.png']);
const ALLOWED_VIDEO = new Set(['.mp4', '.webm', '.mov']);
const ALLOWED_AUDIO = new Set(['.mp3', '.wav', '.ogg']);

const ALLOWED_MIME_IMAGE = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_MIME_VIDEO = new Set(['video/mp4', 'video/webm', 'video/quicktime']);
const ALLOWED_MIME_AUDIO = new Set(['audio/mpeg', 'audio/wav', 'audio/ogg']);

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const mime = file.mimetype;

  const isValidImage = ALLOWED_IMAGE.has(ext) && ALLOWED_MIME_IMAGE.has(mime);
  const isValidVideo = ALLOWED_VIDEO.has(ext) && ALLOWED_MIME_VIDEO.has(mime);
  const isValidAudio = ALLOWED_AUDIO.has(ext) && ALLOWED_MIME_AUDIO.has(mime);

  if (isValidImage || isValidVideo || isValidAudio) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type: ${ext} / ${mime}`));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 * 1024,
  },
});

module.exports = upload;
