const express = require('express');
const router = express.Router();

// const authorize = require('../middleware/authorize.middleware')
const albumController = require('../../controllers/album.controller');

// Create new Thread
router.post('/', albumController.newThread);

// Get a paginated chunk of album
router.get('/chunk', albumController.getThreadChunk);

// Get a single album by ID — keep this *after* more specific routes!
router.get('/:id', albumController.getThread);

module.exports = router;