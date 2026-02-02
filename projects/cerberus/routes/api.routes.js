const express = require('express');
const router = express.Router();

const subdomainMiddleware = require('../middleware/subdomain.middleware');

router.use(subdomainMiddleware);

const threadRoutes = require('./apiRoutes/thread.routes');
const postRoutes = require('./apiRoutes/post.routes');
const articleRoutes = require('./apiRoutes/article.routes');
const journalRoutes = require('./apiRoutes/journal.routes');
const videoRoutes = require('./apiRoutes/video.routes');
const streamRoutes = require('./apiRoutes/stream.routes');

router.use('/thread', threadRoutes);
router.use('/post', postRoutes);
router.use('/article', articleRoutes);
router.use('/journal', journalRoutes);
router.use('/video', videoRoutes);
router.use('/stream', streamRoutes);

module.exports = router;