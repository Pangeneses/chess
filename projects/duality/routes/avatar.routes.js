const avatarController = require('../controllers/avatar.controller');
const multer = require('fastify-multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, process.env.AVATAR_URI || path.join(__dirname, '../avatar'));
  },
  filename: (req, file, cb) => {
    const id = uuidv4();
    console.log(id);
    const ext = path.extname(file.originalname).toLowerCase();
    console.log(ext);
    cb(null, `${id}${ext}`);
    console.log('001');
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only image files are allowed'));
  },
});

async function avatarRoutes(fastify, opts) {
  // 🔍 1. Log the incoming request headers
  fastify.addHook('onRequest', (req, reply, done) => {
    console.log('>>> onRequest CONTENT-TYPE:', req.headers['content-type']);
    done();
  });

  // 🔍 2. Log when preHandler starts (before Multer runs)
  fastify.addHook('preHandler', (req, reply, done) => {
    console.log('>>> preHandler reached for', req.method, req.url);
    done();
  });

  fastify.register(require('fastify-multer').contentParser);

  fastify.get('/', async () => {
    return { message: 'Avatar API ready' };
  });

  fastify.post(
    '/',
    {
      preHandler: upload.single('avatar'),
    },
    avatarController.uploadAvatar,
  );

  fastify.delete('/:filename', avatarController.deleteAvatar);
}

module.exports = avatarRoutes;
