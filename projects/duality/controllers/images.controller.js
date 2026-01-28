const fs = require('fs/promises');
const path = require('path');

const IMAGES_URI = process.env.IMAGES_URI;

if (!IMAGES_URI) {
  throw new Error('IMAGES_URI is not defined in environment variables');
}

/* =========================================================
   UPLOAD IMAGE
   (Route already saved file; this just responds)
   ========================================================= */
exports.uploadImage = async (req, reply) => {
  if (!req.file) {
    return reply.code(400).send({
      success: false,
      message: 'No file uploaded'
    });
  }

  const fileInfo = {
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    filename: req.file.filename,
    size: req.file.size
  };

  return reply.code(201).send({
    success: true,
    message: 'Image uploaded successfully',
    file: fileInfo
  });
};

/* =========================================================
   DELETE IMAGE
   ========================================================= */
exports.deleteImage = async (req, reply) => {
  const safeFilename = path.basename(req.params.filename);
  const filePath = path.join(IMAGES_URI, safeFilename);

  try {
    await fs.unlink(filePath);
    return reply.send({
      success: true,
      message: 'Image deleted successfully'
    });
  } catch (err) {
    if (err.code === 'ENOENT') {
      return reply.code(404).send({
        success: false,
        message: 'Image not found'
      });
    }

    console.error('Error deleting file:', err);
    return reply.code(500).send({
      success: false,
      message: 'Failed to delete image'
    });
  }
};
