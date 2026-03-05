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

router.use('/admin', authorize(['Guest', 'New User', 'Active User', 'Inactive User', 'Creator', 'Admin', 'Baphomet']), adminRoutes);
router.use('/abanner', authorize(['Guest', 'New User', 'Active User', 'Inactive User', 'Creator', 'Admin', 'Baphomet']), abannerRoutes);
router.use('/jbanner', authorize(['Guest', 'New User', 'Active User', 'Inactive User', 'Creator', 'Admin', 'Baphomet']), jbannerRoutes);
router.use('/video', authorize(['Guest', 'New User', 'Active User', 'Inactive User', 'Creator', 'Admin', 'Baphomet']), videoRoutes);
router.use('/track', authorize(['Guest', 'New User', 'Active User', 'Inactive User', 'Creator', 'Admin', 'Baphomet']), trackRoutes);
router.use('/cover', authorize(['Guest', 'New User', 'Active User', 'Inactive User', 'Creator', 'Admin', 'Baphomet']), coverRoutes);
router.use('/other', authorize(['Guest', 'New User', 'Active User', 'Inactive User', 'Creator', 'Admin', 'Baphomet']), otherRoutes);

module.exports = router;
