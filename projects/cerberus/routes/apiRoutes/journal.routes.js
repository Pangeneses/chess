const express = require('express');
const router = express.Router();

// const authorize = require('../middleware/authorize.middleware')
const journalController = require('../../controllers/journal.controller');

// Create a new journal
router.post('/', journalController.newJournal);

// Get a paginated chunk of journal
router.get('/chunk', journalController.getJournalChunk);

// Get a single journal by ID
router.get('/:id', journalController.getJournal);

// Update entire journal by ID
router.put('/:id', journalController.putJournal);

// Patch (partial update) journal by ID
router.patch('/:id', journalController.patchJournal);

// Delete journal by ID
router.delete('/:id', journalController.deleteJournal);

module.exports = router;
