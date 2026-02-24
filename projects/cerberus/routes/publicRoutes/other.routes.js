require('dotenv').config();

const express = require('express');
const router = express.Router();
const path = require('path');

const { upload } = require('../../middleware/multer.middleware');
const otherController = require('../../controllers/other.controller');

/* Upload misc file */
router.post(
  '/',
  upload.single('file'),
  otherController.uploadOther
);

/* Delete misc file */
router.delete(
  '/:filename',
  (req, res, next) => {
    req.params.filename = path.basename(req.params.filename);
    next();
  },
  otherController.deleteOther
);

module.exports = router;