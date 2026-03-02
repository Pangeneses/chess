const express = require('express');
const router = express.Router();

// const authorize = require('../middleware/authorize.middleware')
const albumController = require('../../controllers/album.controller');

// Create a new album
router.post('/', albumController.newAlbum);

// Get a paginated chunk of album
router.get('/chunk', albumController.getAlbumChunk);

// Get a single album by ID
router.get('/:id', albumController.getAlbum);

// Update entire album by ID
router.put('/:id', albumController.putAlbum);

// Patch (partial update) album by ID
router.patch('/:id', albumController.patchAlbum);

// Patch (partial update) album by ID
router.patch('/:id', albumController.patchAlbum);

// Delete album by ID
router.delete('/:id', albumController.deleteAlbum);

module.exports = router;
