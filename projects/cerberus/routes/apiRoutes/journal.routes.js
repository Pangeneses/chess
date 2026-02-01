const express = require('express');
const router = express.Router();

// const authorize = require('../middleware/authorize.middleware')
const journalController = require('../../controllers/journal.controller');

// Post journal description
router.post('/', journalController.updateJournalDesc);

// Get journal description
router.get('/', journalController.getJournalDesc);

module.exports = router;
