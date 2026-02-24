require('dotenv').config();

const express = require('express');
const router = express.Router();
const path = require('path');

const { upload } = require('../../middleware/multer.middleware');
const jbannerController = require('../../controllers/jbanner.controllers');

/* Upload banner */
router.post(
  '/',
  upload.single('file'),
  jbannerController.uploadBanner
);

/* Delete banner */
router.delete(
  '/:filename',
  (req, res, next) => {
    req.params.filename = path.basename(req.params.filename);
    next();
  },
  jbannerController.deleteBanner
);

module.exports = router;