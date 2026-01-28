const express = require('express');
const router = express.Router();

const threadsRoutes = require('./threads.routes');
const postsRoutes = require('./posts.routes');
const articlesRoutes = require('./articles.routes');
const journalRoutes = require('./journal.routes');

router.use('/threads', threadsRoutes);
router.use('/posts', postsRoutes);
router.use('/articles', articlesRoutes);
router.use('/journal', journalRoutes);

module.exports = router;