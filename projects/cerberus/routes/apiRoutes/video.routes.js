const express = require('express');
const router = express.Router();

const videoController = require('../../controllers/video.controller');

// Create a new video
router.post('/', videoController.newVideo);

// Get a paginated chunk of video
router.get('/chunk', videoController.getVideoChunk);

// Get a single video by ID
router.get('/:id', videoController.getVideo);

// Update entire video by ID
router.put('/:id', videoController.putVideo);

// Patch (partial update) video by ID
router.patch('/:id', videoController.patchVideo);

// Delete video by ID
router.delete('/:id', videoController.deleteVideo);

module.exports = router;
