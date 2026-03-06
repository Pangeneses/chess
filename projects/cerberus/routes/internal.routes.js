const express = require('express');
const router = express.Router();

const internalController = require('../../controllers/internal.controller');

// store dbOrigin
router.post('/', internalController.storedb);

// retrieve dbOrigin
router.get('/:mediasoupStreamId', internalController.getdb);

module.exports = router;
