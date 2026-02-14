require('dotenv').config();

const express = require('express');
const router = express.Router();
const path = require('path');

const upload = require('../../middleware/multer.middleware');
const avatarController = require('../../controllers/avatar.controller');

/* Upload banner */
router.post(
  '/',
  upload.single('file'),
  avatarController.uploadAvatar
);

/* Delete banner */
router.delete(
  '/:filename',
  (req, res, next) => {
    req.params.filename = path.basename(req.params.filename);
    next();
  },
  avatarController.deleteAvatar
);

module.exports = router;