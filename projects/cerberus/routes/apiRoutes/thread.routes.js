const express = require('express');
const router = express.Router();

// const authorize = require('../middleware/authorize.middleware')
const threadController = require('../../controllers/thread.controller');

// Create new Thread
router.post('/', threadController.newThread);

// Get a paginated chunk of threads
router.get('/chunk', threadController.getThreadChunk);

// Get a single thread by ID — keep this *after* more specific routes!
router.get('/:id', threadController.getThread);

module.exports = router;
