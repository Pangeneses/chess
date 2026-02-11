require('dotenv').config();

const express = require('express');
const router = express.Router();
const path = require('path');

const upload = require('../../middleware/multer.middleware');
const trackController = require('../../controllers/track.controller');

/* File operations */
router.post(
  '/',
  upload.single('file'),
  trackController.uploadVideoFile
);

router.delete(
  '/:filename',
  (req, res, next) => {
    req.params.filename = path.basename(req.params.filename);
    next();
  },
  trackController.deleteVideoFile
);

module.exports = router;