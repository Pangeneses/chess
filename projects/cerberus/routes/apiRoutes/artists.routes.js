const express = require('express');
const router = express.Router();

// const authorize = require('../middleware/authorize.middleware')
const artistController = require('../../controllers/artists.controller');

// Post artist
router.post('/', artistsController.updateArtist);

// Get artist
router.get('/', artistsController.updateArtist);

// Get artists chunk
router.get('/chunk', artistsController.getArtistChunk);

// Delete artist
router.delete('/:id', artistsController.getArtist);

module.exports = router;