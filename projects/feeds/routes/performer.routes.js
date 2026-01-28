const express = require('express');
const router = express.Router();

const performerController = require('../controllers/performer.controller');

// Create performer
router.post('/', performerController.newPerformer);

// Login performer
router.post('/login', performerController.loginPerformer);

// Scan performers (search/list with cursor pagination)
router.get('/scan', performerController.scanPerformers);

// Get public performer info (limited fields)
router.get('/public/:id', performerController.getPublicPerformerByID);

// Get performer by ID (full info)
router.get('/:id', performerController.getPerformerByID);

// Update performer
router.patch('/:id', performerController.updatePerformer);
router.put('/:id', performerController.updatePerformer);

// Delete performer
router.delete('/:id', performerController.deletePerformer);

module.exports = router;