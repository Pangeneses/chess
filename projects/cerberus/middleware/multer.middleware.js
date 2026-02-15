const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');

const PUBLIC_BASE = path.join(__dirname, '../public');

const ensureDirectories = () => {
  const dirs = ['abanner', 'jbanner', 'video', 'stream', 'other'];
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
    abanner: path.join(PUBLIC_BASE, 'abanner'),
    jbanner: path.join(PUBLIC_BASE, 'jbanner'),
    video: path.join(PUBLIC_BASE, 'video'),
    stream: path.join(PUBLIC_BASE, 'stream'),
    other: path.join(PUBLIC_BASE, 'other'),
  };
  return destinations[mediaType] || path.join(PUBLIC_BASE, 'other');
};

const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    console.log('=== MULTER DESTINATION DEBUG ===');
    console.log('req.path:', req.path);
    console.log('req.originalUrl:', req.originalUrl);
    console.log('req.baseUrl:', req.baseUrl);

    let mediaType = 'other';

    if (req.originalUrl.includes('/public/abanner')) {
      mediaType = 'abanner';
    } else if (req.originalUrl.includes('/public/video')) {
      mediaType = 'video';
    } else if (req.originalUrl.includes('/public/jbanner')) {
      mediaType = 'jbanner';
    } else if (req.originalUrl.includes('/public/stream')) {
      mediaType = 'stream';

    } else if (req.body.mediaType) {
      mediaType = req.body.mediaType;
    }

    const destination = getDestination(mediaType);

    console.log('mediaType:', mediaType);
    console.log('destination:', destination);
    console.log('================================');

    cb(null, destination);
  },

  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const filename = `${uuidv4()}${ext}`;
    console.log('Generated filename:', filename);
    cb(null, filename);
  }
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
