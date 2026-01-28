require('dotenv').config();

const path = require('path');
const fs = require('fs');
const { pipeline } = require('stream/promises');

const { v4: uuidv4 } = require('uuid');

const imageController = require('../controllers/images.controller');

const IMAGES_URI = process.env.IMAGES_URI;

if (!IMAGES_URI) {
  throw new Error('IMAGES_URI is not defined in environment variables');
}

// Allowed extensions + mime types (keep tight)
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.webp', '.png']);
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/webp',
  'image/png'
]);

module.exports = async function imageRoutes(fastify) {

  fastify.post('/', async (req, reply) => {
    const file = await req.file();

    if (!file) {
      return reply.code(400).send({
        success: false,
        message: 'No file uploaded'
      });
    }

    const ext = path.extname(file.filename).toLowerCase();

    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return reply.code(400).send({
        success: false,
        message: 'Invalid file extension'
      });
    }

    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return reply.code(400).send({
        success: false,
        message: 'Invalid file type'
      });
    }

    const filename = `${uuidv4()}${ext}`;
    const filepath = path.join(IMAGES_URI, filename);

    try {
      await pipeline(
        file.file,
        fs.createWriteStream(filepath, { flags: 'wx' }) // no overwrite
      );
    } catch (err) {
      console.error('❌ Image upload failed:', err);
      return reply.code(500).send({
        success: false,
        message: 'Failed to save image'
      });
    }

    return reply.code(201).send({
      success: true,
      filename,
      mimetype: file.mimetype
    });
  });

  fastify.delete('/:filename', async (req, reply) => {
    // enforce safe filename (no traversal)
    const safeFilename = path.basename(req.params.filename);
    return imageController.deleteImage(
      { ...req, params: { filename: safeFilename } },
      reply
    );
  });
};
