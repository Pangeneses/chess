const fs = require('fs/promises');
const path = require('path');

const AVATAR_URI = process.env.AVATAR_URI;

if (!AVATAR_URI) {
  throw new Error('AVATAR_URI is not defined in environment variables');
}

/* =========================================================
   UPLOAD IMAGE
   (Route already saved file; this just responds)
   ========================================================= */
exports.uploadAvatar = async (req, reply) => {
  if (!req.file) {
    return reply.code(400).send({
      success: false,
      message: 'Avatar not uploaded'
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
    message: 'Avatar uploaded successfully',
    file: fileInfo
  });
};

/* =========================================================
   DELETE AVATAR
   ========================================================= */
exports.deleteAvatar = async (req, reply) => {
  const safeFilename = path.basename(req.params.filename);
  const filePath = path.join(AVATAR_URI, safeFilename);

  try {
    await fs.unlink(filePath);
    return reply.send({
      success: true,
      message: 'Avatar deleted successfully'
    });
  } catch (err) {
    if (err.code === 'ENOENT') {
      return reply.code(404).send({
        success: false,
        message: 'Avatar not found'
      });
    }

    console.error('Error deleting file:', err);
    return reply.code(500).send({
      success: false,
      message: 'Failed to delete avatar'
    });
  }
};
