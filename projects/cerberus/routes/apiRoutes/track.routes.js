const express = require('express');
const router = express.Router();

// const authorize = require('../middleware/authorize.middleware')
const trackController = require('../../controllers/track.controller');

// Get thread track
router.track('/', trackController.newPost);

// Get thread track
router.get('/batch', trackController.getBatch);

module.exports = router;