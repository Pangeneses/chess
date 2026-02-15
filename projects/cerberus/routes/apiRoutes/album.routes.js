const express = require('express');
const router = express.Router();

// const authorize = require('../middleware/authorize.middleware')
const albumController = require('../../controllers/album.controller');

// Create new Thread
router.post('/', albumController.newAlbum);

// Get a paginated chunk of album
router.get('/chunk', albumController.getAlbumChunk);

// Get a single album by ID — keep this *after* more specific routes!
router.get('/:id', albumController.getAlbum);

module.exports = router;