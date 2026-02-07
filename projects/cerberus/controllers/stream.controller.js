const mongoose = require('mongoose');

const getUserModel = require('../models/user.model');
const getStreamModel = require('../models/stream.model');

const sanitizers = require('../services/sanitizer.service');

/* =========================================================
   CREATE STREAM
   ========================================================= */
const newStream = async (req, res) => {
  try {
    const {
      StreamUserID,
      StreamTitle,
      StreamAccessTier,
      StreamCategory,
      StreamSubcategory,
      StreamHashtags,
      StreamVisibility,
    } = req.body;

    if (!StreamUserID || !mongoose.Types.ObjectId.isValid(StreamUserID)) {
      return res.status(400).json({ error: 'Invalid User ID.' });
    }

    const UserModel = getUserModel(req.dbName);

    const user = await UserModel.findById(StreamUserID).select('Username').lean();

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    sanitizers.validateHashtags(StreamHashtags || []);

    const cleanedCategory = StreamCategory.replace(/[\s_]/g, '');
    sanitizers.validateCategory(cleanedCategory);

    const cleanedSubcategory = StreamSubcategory.replace(/[\s_]/g, '');
    sanitizers.validateCategory(cleanedSubcategory);

    const StreamModel = getStreamModel(req.dbName);

    const stream = await new StreamModel({
      StreamUserID: new mongoose.Types.ObjectId(StreamUserID),
      StreamTitle,
      StreamAccessTier,
      StreamCategory: cleanedCategory,
      StreamSubcategory: cleanedSubcategory,
      StreamHashtags,
      StreamVisibility,
    }).save();

    return res.status(201).json({
      message: 'Stream created',
      Stream: {
        ...stream.toObject(),
        StreamID: stream._id.toString(),
        StreamCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(video.StreamCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(video.StreamSubcategory),
        },
        StreamUsername: user.Username,
      },
    });
  } catch (err) {
    console.error('Create stream failed:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/* =========================================================
   GET SINGLE STREAM
   ========================================================= */
const getStream = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid Stream ID' });
  }

  try {
    const StreamModel = getStreamModel(req.dbName);

    const stream = await StreamModel.findById(id).lean();

    if (!stream) {
      return res.status(404).json({ error: 'Stream not found' });
    }

    const UserModel = getUserModel(req.dbName);

    const user = await UserModel.findById(stream.StreamUserID)
      .select('Username UserBio UserAvatar')
      .lean();

    return res.status(200).json({
      Stream: {
        ...stream,
        StreamID: stream._id.toString(),
        StreamCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(video.StreamCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(video.StreamSubcategory),
        },
        StreamUsername: user?.Username,
        StreamUserBio: user?.UserBio,
        StreamUserAvatar: user?.UserAvatar,
      },
    });
  } catch (err) {
    console.error('Fetch stream failed:', err);
    return res.status(500).json({ error: 'Failed to fetch stream' });
  }
};

/* =========================================================
   GET STREAM CHUNK
   ========================================================= */
const getStreamChunk = async (req, res) => {
  try {
    let {
      limit,
      lastID,
      direction = 'down',
      FilterUserID,
      FilterCategory,
      FilterSubcategory,
      FilterHashtags,
      FilterAccessTier,
      FilterFrom,
      FilterTo,
    } = req.query;

    const filter = {};

    if (typeof FilterUserID === 'string' && mongoose.Types.ObjectId.isValid(FilterUserID)) {
      filter.StreamUserID = new mongoose.Types.ObjectId(FilterUserID);
    }

    if (
      typeof FilterCategory === 'string' &&
      FilterCategory.trim() &&
      FilterCategory !== 'Unspecified'
    ) {
      filter.StreamCategory = FilterCategory.replace(/[\s_]/g, '');
    }

    if (
      typeof FilterSubcategory === 'string' &&
      FilterSubcategory.trim() &&
      FilterSubcategory !== 'Unspecified'
    ) {
      filter.StreamSubcategory = FilterSubcategory.replace(/[\s_]/g, '');
    }

    if (typeof FilterHashtags === 'string') {
      FilterHashtags = [FilterHashtags];
    }

    if (Array.isArray(FilterHashtags) && FilterHashtags.length) {
      filter.StreamHashtags = { $in: FilterHashtags };
    }

    if (FilterAccessTier !== undefined) {
      const tier = parseInt(FilterAccessTier);
      if (!isNaN(tier) && tier >= 0 && tier <= 6) {
        filter.StreamAccessTier = tier;
      }
    }

    if (FilterFrom && FilterTo) {
      filter.StreamDate = {
        $gte: new Date(FilterFrom),
        $lte: new Date(FilterTo),
      };
    }

    const chunkLimit = Math.min(parseInt(limit) || 10, 100);
    const sortOrder = direction === 'up' ? 1 : -1;

    if (lastID && mongoose.Types.ObjectId.isValid(lastID)) {
      filter._id = { [direction === 'up' ? '$gt' : '$lt']: new mongoose.Types.ObjectId(lastID) };
    }

    const StreamModel = getStreamModel(req.dbName);

    const streams = await StreamModel.find(filter)
      .sort({ _id: sortOrder })
      .limit(chunkLimit)
      .lean();

    const userIds = [...new Set(streams.map((s) => s.StreamUserID.toString()))];

    const UserModel = getUserModel(req.dbName);

    const users = await UserModel.find({ _id: { $in: userIds } })
      .select('Username UserBio UserAvatar')
      .lean();

    const userMap = Object.fromEntries(users.map((p) => [p._id.toString(), p]));

    return res.status(200).json({
      Streams: streams.map((s) => ({
        ...s,
        StreamID: s._id.toString(),
        StreamCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(video.StreamCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(video.StreamSubcategory),
        },
        StreamUsername: userMap[s.StreamUserID.toString()]?.Username,
        StreamUserBio: userMap[s.StreamUserID.toString()]?.UserBio,
        StreamUserAvatar: userMap[s.StreamUserID.toString()]?.UserAvatar,
      })),
    });
  } catch (err) {
    console.error('Chunk fetch failed:', err);
    return res.status(500).json({ error: 'Failed to fetch stream chunk' });
  }
};

/* =========================================================
   UPDATE / PATCH
   ========================================================= */
const updateStreamInternal = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid stream ID' });
  }

  try {
    const updates = { ...req.body };

    sanitizers.validateHashtags(updates.StreamHashtags || []);

    if (updates.StreamCategory) {
      sanitizers.validateCategory(updates.StreamCategory);
    }

    const StreamModel = getStreamModel(req.dbName);

    const updated = await StreamModel.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ error: 'Stream not found' });
    }

    const UserModel = getUserModel(req.dbName);

    const user = await UserModel.findById(updated.StreamUserID)
      .select('Username UserBio UserAvatar')
      .lean();

    return res.status(200).json({
      message: 'Stream updated',
      Stream: {
        ...updated.toObject(),
        StreamID: updated._id.toString(),
        StreamCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(video.StreamCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(video.StreamSubcategory),
        },
        StreamUsername: user?.Username,
        StreamUserBio: user?.UserBio,
        StreamUserAvatar: user?.UserAvatar,
      },
    });
  } catch (err) {
    console.error('Update failed:', err);
    return res.status(500).json({ error: 'Failed to update stream' });
  }
};

const putStream = updateStreamInternal;
const patchStream = updateStreamInternal;

/* =========================================================
   DELETE
   ========================================================= */
const deleteStream = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid stream ID' });
  }

  try {
    const StreamModel = getStreamModel(req.dbName);

    const deleted = await StreamModel.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ error: 'Stream not found' });
    }

    return res.status(200).json({ message: 'Stream deleted successfully' });
  } catch (err) {
    console.error('Delete failed:', err);
    return res.status(500).json({ error: 'Failed to delete stream' });
  }
};

module.exports = {
  newStream,
  getStream,
  getStreamChunk,
  putStream,
  patchStream,
  deleteStream,
};
