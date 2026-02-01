const express = require('express');
const router = express.Router();

// const authorize = require('../middleware/authorize.middleware')
const postController = require('../../controllers/post.controller');

// Get thread posts
router.post('/', postController.newPost);

// Get thread posts
router.get('/batch', postController.getBatch);

module.exports = router;
