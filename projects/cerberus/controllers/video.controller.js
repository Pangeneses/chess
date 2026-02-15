const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs/promises');

const getUserModel = require('../models/user.model');
const getVideoModel = require('../models/video.model');

const sanitizers = require('../services/sanitizer.service');

const PUBLIC_VIDEO_DIR = path.join(__dirname, '../public/video');

const VIDEO_FILE_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp4|webm|mov)$/i;

/* =========================================================
   CREATE VIDEO
   ========================================================= */
const newVideo = async (req, res) => {
  try {
    const {
      VideoUserID,
      VideoTitle,
      VideoPlot,
      VideoDate,
      VideoCategory,
      VideoHashtags,
      VideoFilename,
      VideoVisibility,
    } = req.body;

    /* ---------- validation ---------- */

    if (!VideoUserID || !mongoose.Types.ObjectId.isValid(VideoUserID)) {
      return res.status(400).json({ error: 'Invalid User ID.' });
    }

    if (!VideoTitle || typeof VideoTitle !== 'string') {
      return res.status(400).json({ error: 'VideoTitle is required.' });
    }

    if (!VideoCategory || typeof VideoCategory !== 'object') {
      return res.status(400).json({ error: 'VideoCategory is required.' });
    }

    const cleanedCategory = VideoCategory.category?.replace(/[\s_]/g, '');
    const cleanedSubcategory = VideoCategory.subcategory?.replace(/[\s_]/g, '');

    sanitizers.validateCategory(cleanedCategory);
    sanitizers.validateCategory(cleanedSubcategory);

    sanitizers.validateHashtags(VideoHashtags || []);

    if (!VideoFilename || !VIDEO_FILE_REGEX.test(VideoFilename)) {
      return res.status(400).json({ error: 'Invalid video filename format.' });
    }

    /* ---------- ensure user exists ---------- */

    const UserModel = getUserModel(req.dbName);
    const user = await UserModel.findById(VideoUserID)
      .select('Username UserBio Avatar')
      .lean();

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    /* ---------- create video ---------- */

    const VideoModel = getVideoModel(req.dbName);

    const video = await new VideoModel({
      VideoUserID: new mongoose.Types.ObjectId(VideoUserID),
      VideoTitle,
      VideoPlot,
      VideoDate: VideoDate || Date.now(),
      VideoCategory: cleanedCategory,
      VideoSubcategory: cleanedSubcategory,
      VideoHashtags,
      VideoFilename,
      VideoVisibility,
    }).save();

    return res.status(201).json({
      message: 'Video created',
      Video: {
        ...video.toObject(),
        VideoID: video._id.toString(),
        VideoCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(video.VideoCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(video.VideoSubcategory),
        },
        VideoUsername: user.Username,
        VideoUserBio: user.UserBio,
        VideoAvatar: user.Avatar,
      },
    });
  } catch (err) {
    console.error('Create video failed:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/* =========================================================
   GET SINGLE VIDEO
   ========================================================= */
const getVideo = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid Video ID' });
  }

  try {
    const VideoModel = getVideoModel(req.dbName);

    const video = await VideoModel.findById(id).lean();

    if (!video) {
      return res.status(404).json({ error: 'Video not found' });
    }

    const UserModel = getUserModel(req.dbName);
    const user = await UserModel.findById(video.VideoUserID)
      .select('Username UserBio Avatar')
      .lean();

    return res.status(200).json({
      Video: {
        ...video,
        VideoID: video._id.toString(),
        VideoCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(video.VideoCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(video.VideoSubcategory),
        },
        VideoUsername: user?.Username,
        VideoUserBio: user?.UserBio,
        VideoAvatar: user?.Avatar,
      },
    });
  } catch (err) {
    console.error('Fetch video failed:', err);
    return res.status(500).json({ error: 'Failed to fetch video' });
  }
};

/* =========================================================
   GET VIDEO CHUNK
   ========================================================= */
const getVideoChunk = async (req, res) => {
  try {
    let {
      limit,
      cursor,
      direction = 'down',
      FilterUserID,
      FilterCategory,
      FilterHashtags,
      FilterFrom,
      FilterTo,
    } = req.query;

    const filter = {};

    /* ---------- optional filters ---------- */

    if (typeof FilterUserID === 'string' && mongoose.Types.ObjectId.isValid(FilterUserID)) {
      filter.VideoUserID = new mongoose.Types.ObjectId(FilterUserID);
    }

    if (FilterCategory) {
      if (FilterCategory.category) {
        filter.VideoCategory = FilterCategory.category.replace(/[\s_]/g, '');
      }
      if (FilterCategory.subcategory) {
        filter.VideoSubcategory = FilterCategory.subcategory.replace(/[\s_]/g, '');
      }
    }

    if (typeof FilterHashtags === 'string') {
      FilterHashtags = FilterHashtags.split(',').map((t) => t.trim());
    }

    if (Array.isArray(FilterHashtags) && FilterHashtags.length) {
      filter.VideoHashtags = { $in: FilterHashtags };
    }

    if (FilterFrom && FilterTo) {
      filter.VideoDate = {
        $gte: new Date(FilterFrom),
        $lte: new Date(FilterTo),
      };
    }

    /* ---------- cursor logic ---------- */

    const chunkLimit = Math.min(parseInt(limit) || 10, 100);
    const sortOrder = direction === 'up' ? 1 : -1;

    if (cursor && mongoose.Types.ObjectId.isValid(cursor)) {
      filter._id = { [direction === 'up' ? '$gt' : '$lt']: new mongoose.Types.ObjectId(cursor) };
    }

    /* ---------- query ---------- */

    const VideoModel = getVideoModel(req.dbName);

    const videos = await VideoModel.find(filter)
      .sort({ _id: sortOrder })
      .limit(chunkLimit + 1)
      .lean();

    const hasMore = videos.length > chunkLimit;
    const results = hasMore ? videos.slice(0, chunkLimit) : videos;

    /* ---------- hydrate user ---------- */

    const userIds = [...new Set(results.map((v) => v.VideoUserID.toString()))];

    const UserModel = getUserModel(req.dbName);
    const users = await UserModel.find({ _id: { $in: userIds } })
      .select('Username UserBio Avatar')
      .lean();

    const userMap = Object.fromEntries(users.map((u) => [u._id.toString(), u]));

    return res.status(200).json({
      Videos: results.map((v) => ({
        ...v,
        VideoID: v._id.toString(),
        VideoCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(v.VideoCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(v.VideoSubcategory),
        },
        VideoUsername: userMap[v.VideoUserID.toString()]?.Username,
        VideoUserBio: userMap[v.VideoUserID.toString()]?.UserBio,
        VideoAvatar: userMap[v.VideoUserID.toString()]?.Avatar,
      })),
      hasMore,
    });
  } catch (err) {
    console.error('Chunk fetch failed:', err);
    return res.status(500).json({ error: 'Failed to fetch video chunk' });
  }
};

/* =========================================================
   UPDATE / PATCH VIDEO
   ========================================================= */
const updateVideoInternal = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid video ID' });
  }

  try {
    const updates = { ...req.body };

    /* ---------- validation ---------- */

    if (updates.VideoHashtags) {
      sanitizers.validateHashtags(updates.VideoHashtags);
    }

    if (updates.VideoCategory) {
      if (updates.VideoCategory.category) {
        updates.VideoCategory.category = updates.VideoCategory.category.replace(/[\s_]/g, '');
        sanitizers.validateCategory(updates.VideoCategory.category);
      }
      if (updates.VideoCategory.subcategory) {
        updates.VideoCategory.subcategory = updates.VideoCategory.subcategory.replace(/[\s_]/g, '');
        sanitizers.validateCategory(updates.VideoCategory.subcategory);
      }
    }

    if (updates.VideoFilename) {
      if (!VIDEO_FILE_REGEX.test(updates.VideoFilename)) {
        return res.status(400).json({ error: 'Invalid video filename format.' });
      }
    }

    /* ---------- apply update ---------- */

    const VideoModel = getVideoModel(req.dbName);

    const updated = await VideoModel.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).lean();

    if (!updated) {
      return res.status(404).json({ error: 'Video not found' });
    }

    const UserModel = getUserModel(req.dbName);
    const user = await UserModel.findById(updated.VideoUserID)
      .select('Username UserBio Avatar')
      .lean();

    return res.status(200).json({
      message: 'Video updated',
      Video: {
        ...updated,
        VideoID: updated._id.toString(),
        VideoCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(updated.VideoCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(updated.VideoSubcategory),
        },
        VideoUsername: user?.Username,
        VideoUserBio: user?.UserBio,
        VideoAvatar: user?.Avatar,
      },
    });
  } catch (err) {
    console.error('Update failed:', err);
    return res.status(500).json({ error: 'Failed to update video' });
  }
};

const putVideo = updateVideoInternal;
const patchVideo = updateVideoInternal;

/* =========================================================
   DELETE VIDEO
   ========================================================= */
const deleteVideo = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid video ID' });
  }

  try {
    const VideoModel = getVideoModel(req.dbName);

    const deleted = await VideoModel.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ error: 'Video not found' });
    }

    return res.status(200).json({ message: 'Video deleted successfully' });
  } catch (err) {
    console.error('Delete failed:', err);
    return res.status(500).json({ error: 'Failed to delete video' });
  }
};

/* =========================================================
   UPLOAD VIDEO FILE
   ========================================================= */
const uploadVideoFile = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const publicURL = `https://pangeneses.com/public/video/${req.file.filename}`;

  return res.status(201).json({
    success: true,
    filename: req.file.filename,
    url: publicURL,
    message: 'Video file uploaded successfully',
  });
};

/* =========================================================
   DELETE VIDEO FILE
   ========================================================= */
const deleteVideoFile = async (req, res) => {
  const filename = req.params.filename;

  if (!VIDEO_FILE_REGEX.test(filename)) {
    return res.status(400).json({ error: 'Invalid filename format' });
  }

  const filePath = path.join(PUBLIC_VIDEO_DIR, filename);

  try {
    await fs.unlink(filePath);
    return res.status(200).json({
      success: true,
      message: 'Video file deleted successfully',
    });
  } catch (err) {
    if (err.code === 'ENOENT') {
      return res.status(404).json({ error: 'File not found' });
    }
    console.error('Delete failed:', err);
    return res.status(500).json({ error: 'Failed to delete file' });
  }
};

module.exports = {
  newVideo,
  getVideo,
  getVideoChunk,
  putVideo,
  patchVideo,
  deleteVideo,
  uploadVideoFile,
  deleteVideoFile,
};
