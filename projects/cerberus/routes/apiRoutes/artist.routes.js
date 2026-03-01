const express = require('express');
const router = express.Router();

// const authorize = require('../middleware/authorize.middleware')
const artistController = require('../../controllers/artist.controller');

// Create a new artist
router.post('/', artistController.newArtist);

// Get a paginated chunk of artist
router.get('/chunk', artistController.getArtistChunk);

// Get a single artist by Artist ID
router.get('/:uid', artistController.getArtistByID);

// Get a single artist by User ID
router.get('/user/:uid', artistController.getArtistByUserID);

// Update entire artist by ID
router.put('/:id', artistController.putArtist);

// Patch (partial update) artist by ID
router.patch('/:id', artistController.patchArtist);

// Delete artist by ID
router.delete('/:id', artistController.deleteArtist);

module.exports = router;
