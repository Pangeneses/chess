const express = require('express');
const router = express.Router();

// const authorize = require('../middleware/authorize.middleware')
const threadController = require('../../controllers/thread.controller');

// Create a new thread
router.post('/', threadController.newThread);

// Get a paginated chunk of thread
router.get('/chunk', threadController.getThreadChunk);

// Get a single thread by ID
router.get('/:id', threadController.getThread);

// Update entire thread by ID
router.put('/:id', threadController.putThread);

// Patch (partial update) thread by ID
router.patch('/:id', threadController.patchThread);

// Delete thread by ID
router.delete('/:id', threadController.deleteThread);

module.exports = router;
