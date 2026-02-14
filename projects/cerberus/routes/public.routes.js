const express = require('express');
const router = express.Router();

const subdomainMiddleware = require('../middleware/subdomain.middleware');

router.use(subdomainMiddleware);

const abannerRoutes = require('./publicRoutes/abanner.routes');
const jbannerRoutes = require('./publicRoutes/jbanner.routes');
const videoRoutes = require('./publicRoutes/video.routes');
const otherRoutes = require('./publicRoutes/other.routes');

router.use('/abanner', abannerRoutes);
router.use('/jbanner', jbannerRoutes);
router.use('/video', videoRoutes);
router.use('/other', otherRoutes);

module.exports = router;