const express = require('express');
const router = express.Router();

const authorize = require('../middleware/authorize.middleware');

const subdomainMiddleware = require('../middleware/subdomain.middleware');

router.use(subdomainMiddleware);
router.use(authorize());

const adminRoutes = require('./publicRoutes/admin.routes');
const abannerRoutes = require('./publicRoutes/abanner.routes');
const jbannerRoutes = require('./publicRoutes/jbanner.routes');
const videoRoutes = require('./publicRoutes/video.routes');
const trackRoutes = require('./publicRoutes/track.routes');
const coverRoutes = require('./publicRoutes/cover.routes');
const otherRoutes = require('./publicRoutes/other.routes');

router.use('/admin', adminRoutes);
router.use('/abanner', abannerRoutes);
router.use('/jbanner', jbannerRoutes);
router.use('/video', videoRoutes);
router.use('/track', trackRoutes);
router.use('/cover', coverRoutes);
router.use('/other', otherRoutes);

module.exports = router;
