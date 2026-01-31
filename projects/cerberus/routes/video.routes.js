const express = require('express');
const router = express.Router();

// const authorize = require('../middleware/authorize.middleware')
const videoController = require('../controllers/video.controller');

// Create new Video
router.post('/', videoController.newVideo);

// Get a paginated chunk of videos
router.get('/chunk', videoController.getVideoChunk);

// Get a single video by ID — keep this *after* more specific routes!
router.get('/:id', videoController.getVideo);

module.exports = router;
