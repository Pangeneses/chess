const express = require('express');
const router = express.Router();

const userRoutes = require('./user.routes');
const avatarRoutes = require('./avatar.routes');
const performerRoutes = require('./performer.routes');
const videoRoutes = require('./video.routes');
const streamRoutes = require('./stream.routes');


router.use('/user', userRoutes);
router.use('/avatar', avatarRoutes);
router.use('/performer', performerRoutes);
router.use('/video', videoRoutes);
router.use('/stream', streamRoutes);

module.exports = router;