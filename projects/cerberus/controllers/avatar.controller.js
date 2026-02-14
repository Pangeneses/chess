const fs = require('fs/promises');
const path = require('path');

const AVATAR_URI = process.env.AVATAR_URI + 'avatar/';

if (!AVATAR_URI) {
  throw new Error('AVATAR_URI is not defined in environment variables');
}

const AVATAR_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg|jpeg|png)$/i;

/* =========================================================
   UPLOAD IMAGE
   ========================================================= */
const uploadAvatar = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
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

  return res.status(201).json({
    success: true,
    message: 'Avatar uploaded successfully',
    file: fileInfo
  });
};

/* =========================================================
   DELETE AVATAR
   ========================================================= */
const deleteAvatar = async (req, res) => {
  const safeFilename = path.basename(req.params.filename || '');

  if (!AVATAR_REGEX.test(safeFilename)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid filename'
    });
  }

  const filePath = path.join(AVATAR_URI, safeFilename);

  try {
    await fs.unlink(filePath);
    return res.json({
      success: true,
      message: 'Avatar deleted successfully'
    });
  } catch (err) {
    if (err.code === 'ENOENT') {
      return res.status(404).json({
        success: false,
        message: 'Avatar not found'
      });
    }

    console.error('Error deleting file:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete banner'
    });
  }
};

module.exports = {
  uploadAvatar,
  deleteAvatar
};
