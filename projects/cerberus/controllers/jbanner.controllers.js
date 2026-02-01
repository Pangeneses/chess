const fs = require('fs/promises');
const path = require('path');

const JBANNER_URI = process.env.PUBLIC_URI + 'jbanner/';

if (!JBANNER_URI) {
  throw new Error('JBANNER_URI is not defined in environment variables');
}

const IMAGE_FILENAME_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg|jpeg|png)$/i;

/* =========================================================
   UPLOAD IMAGE
   ========================================================= */
const uploadBanner = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Banner not uploaded'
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
    message: 'Banner uploaded successfully',
    file: fileInfo
  });
};

/* =========================================================
   DELETE BANNER
   ========================================================= */
const deleteBanner = async (req, res) => {
  const safeFilename = path.basename(req.params.filename || '');

  if (!IMAGE_FILENAME_REGEX.test(safeFilename)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid filename'
    });
  }

  const filePath = path.join(JBANNER_URI, safeFilename);

  try {
    await fs.unlink(filePath);
    return res.json({
      success: true,
      message: 'Banner deleted successfully'
    });
  } catch (err) {
    if (err.code === 'ENOENT') {
      return res.status(404).json({
        success: false,
        message: 'Banner not found'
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
  uploadBanner,
  deleteBanner
};
