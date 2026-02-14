const express = require('express');
const router = express.Router();

const subdomainMiddleware = require('../middleware/subdomain.middleware');

router.use(subdomainMiddleware);

const artistRoutes = require('./apiRoutes/artists.routes');
const threadRoutes = require('./apiRoutes/thread.routes');
const postRoutes = require('./apiRoutes/post.routes');
const articleRoutes = require('./apiRoutes/article.routes');
const journalRoutes = require('./apiRoutes/journal.routes');
const videoRoutes = require('./apiRoutes/video.routes');
const streamRoutes = require('./apiRoutes/stream.routes');
const albumRoutes = require('./apiRoutes/album.routes');
const trackRoutes = require('./apiRoutes/album.routes');

router.use('/artists', artistsRoutes);
router.use('/thread', threadRoutes);
router.use('/post', postRoutes);
router.use('/article', articleRoutes);
router.use('/journal', journalRoutes);
router.use('/video', videoRoutes);
router.use('/stream', streamRoutes);
router.use('/album', albumRoutes);
router.use('/track', trackRoutes);

module.exports = router;