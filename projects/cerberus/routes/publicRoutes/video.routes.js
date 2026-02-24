require('dotenv').config();

const express = require('express');
const router = express.Router();
const path = require('path');

const { upload } = require('../../middleware/multer.middleware');
const videoController = require('../../controllers/video.controller');

/* File operations */
router.post(
  '/',
  upload.single('file'),
  videoController.uploadVideoFile
);

router.delete(
  '/:filename',
  (req, res, next) => {
    req.params.filename = path.basename(req.params.filename);
    next();
  },
  videoController.deleteVideoFile
);

module.exports = router;