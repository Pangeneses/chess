require('dotenv').config();

const express = require('express');
const router = express.Router();
const path = require('path');

const { upload } = require('../../middleware/multer.middleware');
const abannerController = require('../../controllers/abanner.controller');

router.post(
  '/',
  upload.single('file'),
  abannerController.uploadABanner
);

router.delete(
  '/:filename',
  (req, res, next) => {
    req.params.filename = path.basename(req.params.filename);
    next();
  },
  abannerController.deleteABanner
);

module.exports = router;