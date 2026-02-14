const fs = require('fs/promises');
const path = require('path');

const ABANNER_URI = process.env.ABANNER_URI + 'abanner/';

if (!ABANNER_URI) {
  throw new Error('ABANNER_URI is not defined in environment variables');
}

const ABANNER_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg|jpeg|png)$/i;

/* =========================================================
   UPLOAD IMAGE
   ========================================================= */
const uploadABanner = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'ABanner not uploaded'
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
    message: 'ABanner uploaded successfully',
    file: fileInfo
  });
};

/* =========================================================
   DELETE ABANNER
   ========================================================= */
const deleteABanner = async (req, res) => {
  const safeFilename = path.basename(req.params.filename || '');

  if (!ABANNER_REGEX.test(safeFilename)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid filename'
    });
  }

  const filePath = path.join(ABANNER_URI, safeFilename);

  try {
    await fs.unlink(filePath);
    return res.json({
      success: true,
      message: 'ABanner deleted successfully'
    });
  } catch (err) {
    if (err.code === 'ENOENT') {
      return res.status(404).json({
        success: false,
        message: 'ABanner not found'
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
  uploadABanner,
  deleteABanner
};
