const express = require('express');
const router = express.Router();

// const authorize = require('../middleware/authorize.middleware')
const articleController = require('../../controllers/article.controller');

// Create a new article
router.post('/', articleController.newArticle);

// Get a paginated chunk of article
router.get('/chunk', articleController.getArticleChunk);

// Get a single article by ID — keep this *after* more specific routes!
router.get('/:id', articleController.getArticle);

// Update entire article by ID
router.put('/:id', articleController.putArticle);

// Patch (partial update) article by ID
router.patch('/:id', articleController.patchArticle);

// Delete article by ID
router.delete('/:id', articleController.deleteArticle);

module.exports = router;
