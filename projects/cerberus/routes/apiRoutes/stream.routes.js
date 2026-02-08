const express = require('express');
const router = express.Router();

// const authorize = require('../middleware/authorize.middleware')
const streamController = require('../../controllers/stream.controller');

// Create a new live stream
router.post('/', streamController.newStream);

// End a live stream
router.post('/end', streamController.endStream);

// Save stream archive (optional - for post-stream recording)
router.post('/archive', streamController.saveStreamArchive);

// Get all currently live streams
router.get('/live', streamController.getLiveStreams);

// Get a paginated chunk of streams
router.get('/chunk', streamController.getStreamChunk);

// Get stream by Mediasoup ID (for live stream lookup)
router.get('/mediasoup/:mediasoupStreamId', streamController.getStreamByMediasoupId);

// Get a single stream by MongoDB ID — keep this *after* more specific routes!
router.get('/:id', streamController.getStream);

// Update entire stream by ID
router.put('/:id', streamController.putStream);

// Patch (partial update) stream by ID
router.patch('/:id', streamController.patchStream);

// Delete stream by ID
router.delete('/:id', streamController.deleteStream);

module.exports = router;