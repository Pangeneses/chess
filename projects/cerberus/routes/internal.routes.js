const express = require('express');
const router = express.Router();
const internalController = require('../../controllers/internal.controller');

router.post('/', internalController.storedb);

module.exports = router;
