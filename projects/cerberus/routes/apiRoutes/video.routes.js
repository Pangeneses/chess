const express = require('express');
const router = express.Router();

const videoController = require('../../controllers/video.controller');

/* Metadata operations */
router.post('/', videoController.newVideo);
router.get('/chunk', videoController.getVideoChunk);
router.get('/:id', videoController.getVideo);
router.put('/:id', videoController.putVideo);
router.patch('/:id', videoController.patchVideo);
router.delete('/:id', videoController.deleteVideo);

module.exports = router;