const mongoose = require('mongoose');
const path = require('path');

const VideoModel = require('../models/video.model');
const PerformerModel = require('../../feeds/models/performer.model');
const sanitizers = require('../../feeds/services/sanitizer.service');

/* =========================================================
   CREATE VIDEO
   ========================================================= */
const newVideo = async (req, res) => {
  try {
    const {
      VideoPerformerID,
      VideoTitle,
      VideoAccessTier,
      VideoCategory,
      VideoHashtags,
      VideoFile,
      VideoVisibility
    } = req.body;

    if (!VideoPerformerID || !mongoose.Types.ObjectId.isValid(VideoPerformerID)) {
      return res.status(400).json({ error: 'Invalid Performer ID.' });
    }

    const performer = await PerformerModel.findById(VideoPerformerID)
      .select('PerformerTag')
      .lean();

    if (!performer) {
      return res.status(404).json({ error: 'Performer not found.' });
    }

    sanitizers.validateHashtags(VideoHashtags || []);

    const cleanedCategory = VideoCategory.replace(/[\s_]/g, '');
    sanitizers.validateCategory(cleanedCategory);

    const video = await new VideoModel({
      VideoPerformerID: new mongoose.Types.ObjectId(VideoPerformerID),
      VideoTitle,
      VideoAccessTier,
      VideoCategory: cleanedCategory,
      VideoHashtags,
      VideoFile,
      VideoVisibility
    }).save();

    return res.status(201).json({
      message: 'Video created',
      Video: {
        ...video.toObject(),
        VideoID: video._id.toString(),
        VideoCategory: sanitizers.insertSpacesBetweenLowerUpper(video.VideoCategory),
        VideoPerformerTag: performer.PerformerTag,
      }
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
    const video = await VideoModel.findById(id).lean();

    if (!video) {
      return res.status(404).json({ error: 'Video not found' });
    }

    // Fetch performer data
    const performer = await PerformerModel.findById(video.VideoPerformerID)
      .select('PerformerTag PerformerBio PerformerAvatar')
      .lean();

    return res.status(200).json({
      Video: {
        ...video,
        VideoID: video._id.toString(),
        VideoCategory: sanitizers.insertSpacesBetweenLowerUpper(video.VideoCategory),
        VideoPerformerTag: performer?.PerformerTag,
        VideoPerformerBio: performer?.PerformerBio,
        VideoPerformerAvatar: performer?.PerformerAvatar
      }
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
      lastID,
      direction = 'down',
      VideoPerformerID,
      VideoCategory,
      VideoHashtags,
      VideoAccessTier,
      VideoFrom,
      VideoTo
    } = req.query;

    const filter = {};

    if (typeof VideoPerformerID === 'string' && mongoose.Types.ObjectId.isValid(VideoPerformerID)) {
      filter.VideoPerformerID = new mongoose.Types.ObjectId(VideoPerformerID);
    }

    if (typeof VideoCategory === 'string' && VideoCategory.trim() && VideoCategory !== 'Unspecified') {
      filter.VideoCategory = VideoCategory.replace(/[\s_]/g, '');
    }

    if (typeof VideoHashtags === 'string') {
      VideoHashtags = [VideoHashtags];
    }

    if (Array.isArray(VideoHashtags) && VideoHashtags.length) {
      filter.VideoHashtags = { $in: VideoHashtags };
    }

    if (VideoAccessTier !== undefined) {
      const tier = parseInt(VideoAccessTier);
      if (!isNaN(tier) && tier >= 0 && tier <= 6) {
        filter.VideoAccessTier = tier;
      }
    }

    if (VideoFrom && VideoTo) {
      filter.VideoDate = {
        $gte: new Date(VideoFrom),
        $lte: new Date(VideoTo)
      };
    }

    const chunkLimit = Math.min(parseInt(limit) || 10, 100);
    const sortOrder = direction === 'up' ? 1 : -1;

    if (lastID && mongoose.Types.ObjectId.isValid(lastID)) {
      filter._id = { [direction === 'up' ? '$gt' : '$lt']: new mongoose.Types.ObjectId(lastID) };
    }

    const videos = await VideoModel.find(filter)
      .sort({ _id: sortOrder })
      .limit(chunkLimit)
      .lean();

    const performerIds = [...new Set(videos.map(v => v.VideoPerformerID.toString()))];

    const performers = await PerformerModel.find({ _id: { $in: performerIds } })
      .select('PerformerTag PerformerBio PerformerAvatar')
      .lean();

    const performerMap = Object.fromEntries(
      performers.map(p => [p._id.toString(), p])
    );

    return res.status(200).json({
      Videos: videos.map(v => ({
        ...v,
        VideoID: v._id.toString(),
        VideoCategory: sanitizers.insertSpacesBetweenLowerUpper(v.VideoCategory),
        VideoPerformerTag: performerMap[v.VideoPerformerID.toString()]?.PerformerTag,
        VideoPerformerBio: performerMap[v.VideoPerformerID.toString()]?.PerformerBio,
        VideoPerformerAvatar: performerMap[v.VideoPerformerID.toString()]?.PerformerAvatar
      }))
    });

  } catch (err) {
    console.error('Chunk fetch failed:', err);
    return res.status(500).json({ error: 'Failed to fetch video chunk' });
  }
};

/* =========================================================
   UPDATE / PATCH
   ========================================================= */
const updateVideoInternal = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid video ID' });
  }

  try {
    const updates = { ...req.body };

    sanitizers.validateHashtags(updates.VideoHashtags || []);

    if (updates.VideoCategory) {
      sanitizers.validateCategory(updates.VideoCategory);
    }

    if (updates.VideoFile) {
      // Validate video filename format
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp4)$/.test(updates.VideoFile)) {
        return res.status(400).json({ error: 'Invalid video filename format.' });
      }
    }

    const updated = await VideoModel.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true
    });

    if (!updated) {
      return res.status(404).json({ error: 'Video not found' });
    }

    // Fetch performer data
    const performer = await PerformerModel.findById(updated.VideoPerformerID)
      .select('PerformerTag PerformerBio PerformerAvatar')
      .lean();

    return res.status(200).json({
      message: 'Video updated',
      Video: {
        ...updated.toObject(),
        VideoID: updated._id.toString(),
        VideoCategory: sanitizers.insertSpacesBetweenLowerUpper(updated.VideoCategory),
        VideoPerformerTag: performer?.PerformerTag,
        VideoPerformerBio: performer?.PerformerBio,
        VideoPerformerAvatar: performer?.PerformerAvatar
      }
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

module.exports = {
  newVideo,
  getVideo,
  getVideoChunk,
  putVideo,
  patchVideo,
  deleteVideo
};