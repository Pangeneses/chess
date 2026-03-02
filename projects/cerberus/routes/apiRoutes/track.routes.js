const express = require('express');
const router = express.Router();

// const authorize = require('../middleware/authorize.middleware')
const trackController = require('../../controllers/track.controller');

// Create a new track
router.post('/', trackController.newTrack);

// Get a paginated chunk of track
router.get('/list', trackController.getTrackList);

router.get('/album', trackController.getTracksByAlbumID);

// Get a single track by ID
router.get('/:id', trackController.getTrack);

// Update entire track by ID
router.put('/:id', trackController.putTrack);

// Patch (partial update) track by ID
router.patch('/:id', trackController.patchTrack);

// Delete track by ID
router.delete('/:id', trackController.deleteTrack);

module.exports = router;
