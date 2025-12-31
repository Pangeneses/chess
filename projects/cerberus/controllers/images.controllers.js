const fs = require('fs/promises');
const path = require('path');

const IMAGES_URI = process.env.IMAGES_URI;

if (!IMAGES_URI) {
  throw new Error('IMAGES_URI is not defined in environment variables');
}

/* =========================================================
   UPLOAD IMAGE
   ========================================================= */
exports.uploadImage = async (req, res) => {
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
    message: 'Image uploaded successfully',
    file: fileInfo
  });
};

/* =========================================================
   DELETE IMAGE
   ========================================================= */
exports.deleteImage = async (req, res) => {
  const safeFilename = path.basename(req.params.filename);
  const filePath = path.join(IMAGES_URI, safeFilename);

  try {
    await fs.unlink(filePath);
    return res.json({
      success: true,
      message: 'Image deleted successfully'
    });
  } catch (err) {
    if (err.code === 'ENOENT') {
      return res.status(404).json({
        success: false,
        message: 'Image not found'
      });
    }

    console.error('❌ Error deleting file:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete image'
    });
  }
};
