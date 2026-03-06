const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs/promises');

const getUserModel = require('../models/user.model');
const getStreamModel = require('../models/stream.model');

const axios = require('axios');

const sanitizers = require('../services/sanitizer.service');

const PUBLIC_VIDEO_DIR = path.join(__dirname, '../public/stream');

/* =========================================================
   CREATE LIVE STREAM
   ========================================================= */
const newStream = async (req, res) => {
  try {
    const {
      StreamUserID,
      StreamTitle,
      StreamPlot,
      StreamCategory,
      StreamHashtags,
      StreamVisibility,
      mediasoupStreamId,
    } = req.body;

    if (!StreamUserID || !mongoose.Types.ObjectId.isValid(StreamUserID)) {
      return res.status(400).json({ error: 'Invalid User ID.' });
    }

    if (!mediasoupStreamId || typeof mediasoupStreamId !== 'string') {
      return res.status(400).json({ error: 'Mediasoup stream ID required.' });
    }

    const UserModel = getUserModel(req.dbName);
    const user = await UserModel.findById(StreamUserID).select('Username UserBio Avatar').lean();

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    sanitizers.validateHashtags(StreamHashtags || []);

    const cleanedCategory = StreamCategory.category.replace(/[\s_]/g, '');
    const cleanedSubcategory = StreamCategory.subcategory.replace(/[\s_]/g, '');

    sanitizers.validateCategory(cleanedCategory);

    const StreamModel = getStreamModel(req.dbName);

    // Check if stream with this mediasoupStreamId already exists
    const existing = await StreamModel.findOne({ mediasoupStreamId }).lean();
    if (existing) {
      return res.status(409).json({ error: 'Stream already exists with this ID.' });
    }

    console.log(req.dbName);

    const stream = await new StreamModel({
      StreamUserID: new mongoose.Types.ObjectId(StreamUserID),
      StreamTitle,
      StreamPlot,
      StreamCategory: cleanedCategory,
      StreamSubcategory: cleanedSubcategory,
      StreamHashtags,
      StreamVisibility,
      isLive: true,
      mediasoupStreamId,
      dbOrigin: req.dbName, 
    }).save();

    await axios.post(
      'http://127.0.0.1:50002/api/internal',
      {
        mediasoupStreamId: stream.mediasoupStreamId,
        dbOrigin: req.dbName
      }
    );

    console.log(stream);

    return res.status(201).json({
      message: 'Live stream created',
      Stream: {
        ...stream.toObject(),
        StreamID: stream._id.toString(),
        StreamCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(stream.StreamCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(stream.StreamSubcategory),
        },
        StreamUsername: user.Username,
        StreamUserBio: user.UserBio,
        StreamAvatar: user.Avatar,
      },
    });
  } catch (err) {
    console.error('Create stream failed:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/* =========================================================
   END LIVE STREAM
   ========================================================= */
const endStream = async (req, res) => {
  try {
    const { mediasoupStreamId } = req.body;

    if (!mediasoupStreamId) {
      return res.status(400).json({ error: 'Mediasoup stream ID required.' });
    }

    const StreamModel = getStreamModel(req.dbName);

    const stream = await StreamModel.findOne({ mediasoupStreamId });

    if (!stream) {
      return res.status(404).json({ error: 'Stream not found.' });
    }

    if (!stream.isLive) {
      return res.status(400).json({ error: 'Stream already ended.' });
    }

    // Mark stream as ended
    stream.isLive = false;
    stream.StreamEndedAt = new Date();
    await stream.save();

    return res.status(200).json({
      message: 'Stream ended',
      StreamID: stream._id.toString(),
      StreamEndedAt: stream.StreamEndedAt,
    });
  } catch (err) {
    console.error('End stream failed:', err);
    return res.status(500).json({ error: 'Failed to end stream' });
  }
};

/* =========================================================
   GET STREAM BY MEDIASOUP ID
   ========================================================= */
const getStreamByMediasoupId = async (req, res) => {
  const { mediasoupStreamId } = req.params;

  if (!mediasoupStreamId) {
    return res.status(400).json({ error: 'Mediasoup stream ID required' });
  }

  try {
    const StreamModel = getStreamModel(req.dbName);

    const stream = await StreamModel.findOne({ mediasoupStreamId }).lean();

    if (!stream) {
      return res.status(404).json({ error: 'Stream not found' });
    }

    const UserModel = getUserModel(req.dbName);

    const user = await UserModel.findById(stream.StreamUserID)
      .select('Username UserBio Avatar')
      .lean();

    return res.status(200).json({
      Stream: {
        ...stream,
        StreamID: stream._id.toString(),
        StreamCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(stream.StreamCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(stream.StreamSubcategory),
        },
        StreamUsername: user?.Username,
        StreamUserBio: user?.UserBio,
        StreamAvatar: user?.Avatar,
      },
    });
  } catch (err) {
    console.error('Fetch stream failed:', err);
    return res.status(500).json({ error: 'Failed to fetch stream' });
  }
};

/* =========================================================
   GET SINGLE STREAM (BY MONGODB ID)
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
      .select('Username UserBio Avatar')
      .lean();

    return res.status(200).json({
      Stream: {
        ...stream,
        StreamID: stream._id.toString(),
        StreamCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(stream.StreamCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(stream.StreamSubcategory),
        },
        StreamUsername: user?.Username,
        StreamUserBio: user?.UserBio,
        StreamAvatar: user?.Avatar,
      },
    });
  } catch (err) {
    console.error('Fetch stream failed:', err);
    return res.status(500).json({ error: 'Failed to fetch stream' });
  }
};

/* =========================================================
   GET LIVE STREAMS
   ========================================================= */
const getLiveStreams = async (req, res) => {
  try {
    const { limit = 20 } = req.query;

    const StreamModel = getStreamModel(req.dbName);

    const streams = await StreamModel.find({ isLive: true })
      .sort({ StreamDate: -1 })
      .limit(parseInt(limit))
      .lean();

    const userIds = [...new Set(streams.map((s) => s.StreamUserID.toString()))];

    const UserModel = getUserModel(req.dbName);
    const users = await UserModel.find({ _id: { $in: userIds } })
      .select('Username UserBio Avatar')
      .lean();

    const userMap = Object.fromEntries(users.map((u) => [u._id.toString(), u]));

    return res.status(200).json({
      Streams: streams.map((s) => ({
        ...s,
        StreamID: s._id.toString(),
        StreamCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(s.StreamCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(s.StreamSubcategory),
        },
        StreamUsername: userMap[s.StreamUserID.toString()]?.Username,
        StreamUserBio: userMap[s.StreamUserID.toString()]?.UserBio,
        StreamAvatar: userMap[s.StreamUserID.toString()]?.Avatar,
      })),
    });
  } catch (err) {
    console.error('Fetch live streams failed:', err);
    return res.status(500).json({ error: 'Failed to fetch live streams' });
  }
};

/* =========================================================
   GET STREAM CHUNK (FOR BROADCAST LISTING - LIVE + ARCHIVED)
   ========================================================= */
const getStreamChunk = async (req, res) => {
  try {
    let {
      limit,
      cursor,
      direction = 'down',
      FilterUserID,
      FilterCategory,
      FilterSubcategory,
      FilterHashtags,
      FilterFrom,
      FilterTo,
      onlyLive, // New: filter for only live streams
      onlyArchived, // New: filter for only archived streams
    } = req.query;

    const filter = {};

    // Live/Archived filtering
    if (onlyLive === 'true') {
      filter.isLive = true;
    } else if (onlyArchived === 'true') {
      filter.isLive = false;
    }
    // else: return both live and archived (default for broadcasts listing)

    if (typeof FilterUserID === 'string' && mongoose.Types.ObjectId.isValid(FilterUserID)) {
      filter.StreamUserID = new mongoose.Types.ObjectId(FilterUserID);
    }

    if (FilterCategory && typeof FilterCategory === 'string' && FilterCategory.trim()) {
      filter.StreamCategory = FilterCategory.replace(/[\s_]/g, '');
    }

    if (FilterSubcategory && typeof FilterSubcategory === 'string' && FilterSubcategory.trim()) {
      filter.StreamSubcategory = FilterSubcategory.replace(/[\s_]/g, '');
    }

    if (typeof FilterHashtags === 'string') {
      FilterHashtags = FilterHashtags.split(',').map((tag) => tag.trim());
    }

    if (Array.isArray(FilterHashtags) && FilterHashtags.length) {
      filter.StreamHashtags = { $in: FilterHashtags };
    }

    if (FilterFrom && FilterTo) {
      filter.StreamDate = {
        $gte: new Date(FilterFrom),
        $lte: new Date(FilterTo),
      };
    }

    const chunkLimit = Math.min(parseInt(limit) || 10, 100);
    const sortOrder = direction === 'up' ? 1 : -1;

    if (cursor && mongoose.Types.ObjectId.isValid(cursor)) {
      filter._id = { [direction === 'up' ? '$gt' : '$lt']: new mongoose.Types.ObjectId(cursor) };
    }

    const StreamModel = getStreamModel(req.dbName);

    // Sort by StreamDate descending so live streams (most recent) appear first
    const streams = await StreamModel.find(filter)
      .sort({ StreamDate: sortOrder })
      .limit(chunkLimit + 1)
      .lean();

    const hasMore = streams.length > chunkLimit;
    const results = hasMore ? streams.slice(0, chunkLimit) : streams;

    const userIds = [...new Set(results.map((v) => v.StreamUserID.toString()))];

    const UserModel = getUserModel(req.dbName);
    const users = await UserModel.find({ _id: { $in: userIds } })
      .select('Username UserBio Avatar')
      .lean();

    const userMap = Object.fromEntries(users.map((u) => [u._id.toString(), u]));

    return res.status(200).json({
      Streams: results.map((s) => ({
        ...s,
        StreamID: s._id.toString(),
        StreamCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(s.StreamCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(s.StreamSubcategory),
        },
        StreamUsername: userMap[s.StreamUserID.toString()]?.Username,
        StreamUserBio: userMap[s.StreamUserID.toString()]?.UserBio,
        StreamAvatar: userMap[s.StreamUserID.toString()]?.Avatar,
        isLive: s.isLive, // Include live status
        mediasoupStreamId: s.mediasoupStreamId, // Include for live stream playback
        StreamEndedAt: s.StreamEndedAt, // Include end time for archived streams
      })),
      hasMore,
    });
  } catch (err) {
    console.error('Chunk fetch failed:', err);
    return res.status(500).json({ error: 'Failed to fetch stream chunk' });
  }
};

/* =========================================================
   UPDATE / PATCH STREAM
   ========================================================= */
const updateStreamInternal = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid stream ID' });
  }

  try {
    const updates = { ...req.body };

    // Don't allow changing these fields
    delete updates.StreamUserID;
    delete updates.StreamDate;
    delete updates.mediasoupStreamId;
    delete updates.isLive;

    if (updates.StreamHashtags) {
      sanitizers.validateHashtags(updates.StreamHashtags);
    }

    if (updates.StreamCategory) {
      updates.StreamCategory = updates.StreamCategory.replace(/[\s_]/g, '');
      sanitizers.validateCategory(updates.StreamCategory);
    }

    if (updates.StreamSubcategory) {
      updates.StreamSubcategory = updates.StreamSubcategory.replace(/[\s_]/g, '');
    }

    if (updates.StreamFilename) {
      if (
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp4|webm)$/i.test(
          updates.StreamFilename,
        )
      ) {
        return res.status(400).json({ error: 'Invalid stream filename format.' });
      }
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
      .select('Username UserBio Avatar')
      .lean();

    return res.status(200).json({
      message: 'Stream updated',
      Stream: {
        ...updated.toObject(),
        StreamID: updated._id.toString(),
        StreamCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(updated.StreamCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(updated.StreamSubcategory),
        },
        StreamUsername: user?.Username,
        StreamUserBio: user?.UserBio,
        StreamAvatar: user?.Avatar,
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

    // If there's an archived file, optionally delete it
    if (deleted.StreamFilename) {
      const filePath = path.join(PUBLIC_VIDEO_DIR, deleted.StreamFilename);
      try {
        await fs.unlink(filePath);
      } catch (err) {
        console.warn('Failed to delete stream file:', err);
      }
    }

    return res.status(200).json({ message: 'Stream deleted successfully' });
  } catch (err) {
    console.error('Delete failed:', err);
    return res.status(500).json({ error: 'Failed to delete stream' });
  }
};

/* =========================================================
   SAVE STREAM ARCHIVE (optional - for post-stream recording)
   ========================================================= */
const saveStreamArchive = async (req, res) => {
  console.log('saveStreamArchive body:', req.body);

  try {
    const { mediasoupStreamId, filename } = req.body;

    if (!mediasoupStreamId || !filename) {
      return res.status(400).json({ error: 'Mediasoup stream ID and filename required.' });
    }

    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp4|webm)$/i.test(
        filename,
      )
    ) {
      return res.status(400).json({ error: 'Invalid filename format.' });
    }

    const StreamModel = getStreamModel(req.dbName);

    const stream = await StreamModel.findOne({ mediasoupStreamId });

    if (!stream) {
      return res.status(404).json({ error: 'Stream not found.' });
    }

    stream.StreamFilename = filename;
    await stream.save();

    return res.status(200).json({
      message: 'Stream archive saved',
      StreamID: stream._id.toString(),
      StreamFilename: filename,
    });
  } catch (err) {
    console.error('Save archive failed:', err);
    return res.status(500).json({ error: 'Failed to save archive' });
  }
};

module.exports = {
  newStream,
  endStream,
  getStream,
  getStreamByMediasoupId,
  getLiveStreams,
  getStreamChunk,
  putStream,
  patchStream,
  deleteStream,
  saveStreamArchive,
};