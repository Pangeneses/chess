const mongoose = require('mongoose');

const path = require('path');
const fs = require('fs/promises');

const getUserModel = require('../models/user.model');
const getVideoModel = require('../models/video.model');

const sanitizers = require('../services/sanitizer.service');

const PUBLIC_VIDEO_DIR = path.join(__dirname, '../public/video');

/* =========================================================
   CREATE VIDEO
   ========================================================= */
const newVideo = async (req, res) => {
  try {
    const {
      VideoUserID,
      VideoTitle,
      VideoAccessTier,
      VideoCategory,
      VideoHashtags,
      VideoPath,
      VideoThumbnail,
      VideoDuration,
      VideoVisibility,
    } = req.body;

    if (!VideoUserID || !mongoose.Types.ObjectId.isValid(VideoUserID)) {
      return res.status(400).json({ error: 'Invalid User ID.' });
    }

    const UserModel = getUserModel(req.dbName);
    const user = await UserModel.findById(VideoUserID).select('UserTag UserBio UserAvatar').lean();

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    sanitizers.validateHashtags(VideoHashtags || []);

    const cleanedCategory = VideoCategory.category.replace(/[\s_]/g, '');
    const cleanedSubcategory = VideoCategory.subcategory.replace(/[\s_]/g, '');

    sanitizers.validateCategory(cleanedCategory);

    const VideoModel = getVideoModel(req.dbName);

    const video = await new VideoModel({
      VideoUserID: new mongoose.Types.ObjectId(VideoUserID),
      VideoTitle,
      VideoAccessTier,
      VideoCategory: cleanedCategory,
      VideoSubcategory: cleanedSubcategory,
      VideoHashtags,
      VideoPath,
      VideoThumbnail,
      VideoDuration,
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
        VideoUserTag: user.UserTag,
        VideoUserBio: user.UserBio,
        VideoUserAvatar: user.UserAvatar,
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
      .select('UserTag UserBio UserAvatar')
      .lean();

    return res.status(200).json({
      Video: {
        ...video,
        VideoID: video._id.toString(),
        VideoCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(video.VideoCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(video.VideoSubcategory),
        },
        VideoUserTag: user?.UserTag,
        VideoUserBio: user?.UserBio,
        VideoUserAvatar: user?.UserAvatar,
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
      FilterAccessTier,
      FilterFrom,
      FilterTo,
    } = req.query;

    const filter = {};

    if (typeof FilterUserID === 'string' && mongoose.Types.ObjectId.isValid(FilterUserID)) {
      filter.VideoUserID = new mongoose.Types.ObjectId(FilterUserID);
    }

    if (
      typeof FilterCategory.category === 'string' &&
      FilterCategory.category.trim() &&
      FilterCategory.category !== 'Unspecified'
    ) {
      filter.VideoCategory = FilterCategory.category.replace(/[\s_]/g, '');
    }

    if (
      typeof FilterCategory.subcategory === 'string' &&
      FilterCategory.subcategory.trim() &&
      FilterCategory.subcategory !== 'Unspecified'
    ) {
      filter.VideoSubcategory = FilterCategory.subcategory.replace(/[\s_]/g, '');
    }

    if (typeof FilterHashtags === 'string') {
      FilterHashtags = FilterHashtags.split(',').map((tag) => tag.trim());
    }

    if (Array.isArray(FilterHashtags) && FilterHashtags.length) {
      filter.VideoHashtags = { $in: FilterHashtags };
    }

    if (FilterAccessTier !== undefined) {
      const tier = parseInt(FilterAccessTier);
      if (!isNaN(tier) && tier >= 0 && tier <= 6) {
        filter.VideoAccessTier = tier;
      }
    }

    if (FilterFrom && FilterTo) {
      filter.VideoDate = {
        $gte: new Date(FilterFrom),
        $lte: new Date(FilterTo),
      };
    }

    const chunkLimit = Math.min(parseInt(limit) || 10, 100);
    const sortOrder = direction === 'up' ? 1 : -1;

    if (cursor && mongoose.Types.ObjectId.isValid(cursor)) {
      filter._id = { [direction === 'up' ? '$gt' : '$lt']: new mongoose.Types.ObjectId(cursor) };
    }

    const VideoModel = getVideoModel(req.dbName);

    const videos = await VideoModel.find(filter)
      .sort({ _id: sortOrder })
      .limit(chunkLimit + 1)
      .lean();

    const hasMore = videos.length > chunkLimit;
    const results = hasMore ? videos.slice(0, chunkLimit) : videos;

    const userIds = [...new Set(results.map((v) => v.VideoUserID.toString()))];

    const UserModel = getUserModel(req.dbName);
    const users = await UserModel.find({ _id: { $in: userIds } })
      .select('UserTag UserBio UserAvatar')
      .lean();

    const userMap = Object.fromEntries(users.map((u) => [u._id.toString(), u]));

    return res.status(200).json({
      Videos: results.map((v) => ({
        ...v,
        VideoID: v._id.toString(),
        VideoCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(video.VideoCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(video.VideoSubcategory),
        },
        VideoUserTag: userMap[v.VideoUserID.toString()]?.UserTag,
        VideoUserBio: userMap[v.VideoUserID.toString()]?.UserBio,
        VideoUserAvatar: userMap[v.VideoUserID.toString()]?.UserAvatar,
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

    if (updates.VideoHashtags) {
      sanitizers.validateHashtags(updates.VideoHashtags);
    }

    if (updates.VideoCategory.category) {
      updates.VideoCategory.category = updates.VideoCategory.category.replace(/[\s_]/g, '');
      sanitizers.validateCategory(updates.VideoCategory.category);
    }

    if (updates.VideoCategory.subcategory) {
      updates.VideoCategory.subcategory = updates.VideoCategory.subcategory.replace(/[\s_]/g, '');
      sanitizers.validateCategory(updates.VideoCategory.subcategory);
    }

    if (updates.VideoPath) {
      if (
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp4|webm|mov)$/i.test(
          updates.VideoPath,
        )
      ) {
        return res.status(400).json({ error: 'Invalid video filename format.' });
      }
    }

    const VideoModel = getVideoModel(req.dbName);

    const updated = await VideoModel.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ error: 'Video not found' });
    }

    const UserModel = getUserModel(req.dbName);
    const user = await UserModel.findById(updated.VideoUserID)
      .select('UserTag UserBio UserAvatar')
      .lean();

    return res.status(200).json({
      message: 'Video updated',
      Video: {
        ...updated.toObject(),
        VideoID: updated._id.toString(),
        VideoCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(video.VideoCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(video.VideoSubcategory),
        },
        VideoUserTag: user?.UserTag,
        VideoUserBio: user?.UserBio,
        VideoUserAvatar: user?.UserAvatar,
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
   DELETE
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

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp4|webm|mov)$/i.test(
      filename,
    )
  ) {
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
