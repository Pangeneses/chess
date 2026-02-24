require('dotenv').config();

const express = require('express');
const router = express.Router();
const path = require('path');

const { upload } = require('../../middleware/multer.middleware');
const albumController = require('../../controllers/album.controller');

router.post(
  '/',
  upload.single('file'),
  albumController.uploadCover
);

router.delete(
  '/:filename',
  (req, res, next) => {
    req.params.filename = path.basename(req.params.filename);
    next();
  },
  albumController.deleteCover
);

module.exports = router;