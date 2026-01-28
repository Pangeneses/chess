const fs = require('fs/promises');
const path = require('path');

const AVATARS_URI = process.env.AVATARS_URI;

if (!AVATARS_URI) {
  throw new Error('AVATARS_URI is not defined in environment variables');
}

exports.uploadAvatar = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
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

  return res.status(201).json({
    success: true,
    message: 'Avatar uploaded successfully',
    file: fileInfo
  });
};

exports.deleteAvatar = async (req, res) => {
  const safeFilename = path.basename(req.params.filename);
  const filePath = path.join(AVATARS_URI, safeFilename);

  try {
    await fs.unlink(filePath);
    return res.status(200).json({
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

    console.error('Error deleting avatar:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete avatar'
    });
  }
};