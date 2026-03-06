const express = require('express');
const router = express.Router();

const authorize = require('../middleware/authorize.middleware');

const subdomainMiddleware = require('../middleware/subdomain.middleware');

router.use(subdomainMiddleware);
router.use(authorize());

const artistRoutes = require('./apiRoutes/artist.routes');
const threadRoutes = require('./apiRoutes/thread.routes');
const postRoutes = require('./apiRoutes/post.routes');
const articleRoutes = require('./apiRoutes/article.routes');
const journalRoutes = require('./apiRoutes/journal.routes');
const videoRoutes = require('./apiRoutes/video.routes');
const streamRoutes = require('./apiRoutes/stream.routes');
const albumRoutes = require('./apiRoutes/album.routes');
const trackRoutes = require('./apiRoutes/track.routes');

router.use('/artist', authorize(['Guest', 'New User', 'Active User', 'Inactive User', 'Creator', 'Admin', 'Baphomet']), artistRoutes);
router.use('/thread', authorize(['Guest', 'New User', 'Active User', 'Inactive User', 'Creator', 'Admin', 'Baphomet']), threadRoutes);
router.use('/post', authorize(['Guest', 'New User', 'Active User', 'Inactive User', 'Creator', 'Admin', 'Baphomet']), postRoutes);
router.use('/article', authorize(['Guest', 'New User', 'Active User', 'Inactive User', 'Creator', 'Admin', 'Baphomet']), articleRoutes);
router.use('/journal', authorize(['Guest', 'New User', 'Active User', 'Inactive User', 'Creator', 'Admin', 'Baphomet']), journalRoutes);
router.use('/video', authorize(['Guest', 'New User', 'Active User', 'Inactive User', 'Creator', 'Admin', 'Baphomet']), videoRoutes);
router.use('/stream', authorize(['Guest', 'New User', 'Active User', 'Inactive User', 'Creator', 'Admin', 'Baphomet']), streamRoutes);
router.use('/album', authorize(['Guest', 'New User', 'Active User', 'Inactive User', 'Creator', 'Admin', 'Baphomet']), albumRoutes);
router.use('/track', authorize(['Guest', 'New User', 'Active User', 'Inactive User', 'Creator', 'Admin', 'Baphomet']), trackRoutes);

module.exports = router;

