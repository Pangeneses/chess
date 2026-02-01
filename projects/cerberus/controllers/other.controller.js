const fs = require('fs');
const path = require('path');

const PUBLIC_OTHER_DIR = path.join(__dirname, '../public/other');

/* =========================================================
   UPLOAD OTHER FILE
   ========================================================= */
const uploadOther = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const publicURL = `https://pangeneses.com/public/other/${req.file.filename}`;

  return res.status(201).json({
    success: true,
    filename: req.file.filename,
    url: publicURL,
    message: 'File uploaded successfully'
  });
};

/* =========================================================
   DELETE OTHER FILE
   ========================================================= */
const deleteOther = (req, res) => {
  const filename = req.params.filename;
  
  // Validate UUID format with various extensions
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|jpeg|png|webp|mp3|wav|ogg|mp4|webm|mov)$/i.test(filename)) {
    return res.status(400).json({ error: 'Invalid filename format' });
  }

  const filePath = path.join(PUBLIC_OTHER_DIR, filename);

  fs.unlink(filePath, (err) => {
    if (err) {
      if (err.code === 'ENOENT') {
        return res.status(404).json({ error: 'File not found' });
      }
      console.error('Delete failed:', err);
      return res.status(500).json({ error: 'Failed to delete file' });
    }

    return res.status(200).json({ 
      success: true,
      message: 'File deleted successfully' 
    });
  });
};

module.exports = {
  uploadOther,
  deleteOther
};