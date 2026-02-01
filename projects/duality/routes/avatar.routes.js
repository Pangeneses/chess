const avatarController = require('../controllers/avatar.controller');
const multer = require('fastify-multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, process.env.AVATAR_URI || path.join(__dirname, '../avatar'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'avatar-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only image files are allowed'));
  }
});

async function avatarRoutes(fastify, opts) {
  
  fastify.get('/', async () => {
    return { message: 'Avatar API ready' };
  });

  fastify.post('/upload', {
    preHandler: upload.single('avatar')
  }, avatarController.uploadAvatar);
  
  fastify.delete('/:filename', avatarController.deleteAvatar);

}

module.exports = avatarRoutes;