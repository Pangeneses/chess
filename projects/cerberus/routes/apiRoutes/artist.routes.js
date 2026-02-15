const express = require('express');
const router = express.Router();

// const authorize = require('../middleware/authorize.middleware')
const artistController = require('../../controllers/artist.controller');

// Post artist
router.post('/', artistController.updateArtist);

// Get artist
router.get('/', artistController.updateArtist);

// Get artists chunk
router.get('/chunk', artistController.getArtistChunk);

// Delete artist
router.delete('/:id', artistController.getArtist);

module.exports = router;