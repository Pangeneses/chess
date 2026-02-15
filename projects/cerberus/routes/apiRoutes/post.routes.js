const express = require('express');
const router = express.Router();

// const authorize = require('../middleware/authorize.middleware')
const postController = require('../../controllers/post.controller');

// Create a new post
router.post('/', postController.newPost);

// Get a paginated chunk of post
router.get('/chunk', postController.getPostChunk);

// Get a single post by ID
router.get('/:id', postController.getPost);

// Update entire post by ID
router.put('/:id', postController.putPost);

// Patch (partial update) post by ID
router.patch('/:id', postController.patchPost);

// Delete post by ID
router.delete('/:id', postController.deletePost);

module.exports = router;
