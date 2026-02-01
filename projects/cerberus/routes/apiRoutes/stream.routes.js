const express = require('express');
const router = express.Router();

// const authorize = require('../middleware/authorize.middleware')
const streamController = require('../../controllers/stream.controller');

// Create a new stream
router.post('/', streamController.newStream);

// Get a paginated chunk of stream
router.get('/chunk', streamController.getStreamChunk);

// Get a single stream by ID — keep this *after* more specific routes!
router.get('/:id', streamController.getStream);

// Update entire stream by ID
router.put('/:id', streamController.putStream);

// Patch (partial update) stream by ID
router.patch('/:id', streamController.patchStream);

// Delete stream by ID
router.delete('/:id', streamController.deleteStream);

module.exports = router;
