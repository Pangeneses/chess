const mongoose = require('mongoose');

const path = require('path');
const fs = require('fs/promises');

const getUserModel = require('../models/user.model');
const getStreamModel = require('../models/stream.model');

const sanitizers = require('../services/sanitizer.service');

const PUBLIC_VIDEO_DIR = path.join(__dirname, '../public/stream');

/* =========================================================
   CREATE VIDEO
   ========================================================= */
const newStream = async (req, res) => {
  try {
    const {
      StreamUserID,
      StreamTitle,
      StreamPlot,
      StreamDate,
      StreamCategory,
      StreamHashtags,
      StreamFilename,
      StreamVisibility,
    } = req.body;

    if (!StreamUserID || !mongoose.Types.ObjectId.isValid(StreamUserID)) {
      return res.status(400).json({ error: 'Invalid User ID.' });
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

    const stream = await new StreamModel({
      StreamUserID: new mongoose.Types.ObjectId(StreamUserID),
      StreamTitle,
      StreamPlot,
      StreamCategory: cleanedCategory,
      StreamSubcategory: cleanedSubcategory,
      StreamHashtags,
      StreamFilename,
      StreamVisibility,
    }).save();

    return res.status(201).json({
      message: 'Stream created',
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
   GET SINGLE VIDEO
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
   GET VIDEO CHUNK
   ========================================================= */
const getStreamChunk = async (req, res) => {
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

    if (typeof FilterUserID === 'string' && mongoose.Types.ObjectId.isValid(FilterUserID)) {
      filter.StreamUserID = new mongoose.Types.ObjectId(FilterUserID);
    }

    if (FilterCategory) {
      if (typeof FilterCategory.category === 'string' && FilterCategory.category.trim()) {
        filter.StreamCategory = FilterCategory.category.replace(/[\s_]/g, '');
      }

      if (typeof FilterCategory.subcategory === 'string' && FilterCategory.subcategory.trim()) {
        filter.StreamSubcategory = FilterCategory.subcategory.replace(/[\s_]/g, '');
      }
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

    const streams = await StreamModel.find(filter)
      .sort({ _id: sortOrder })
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
      Streams: results.map((v) => ({
        ...s,
        StreamID: v._id.toString(),
        StreamCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(s.StreamCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(s.StreamSubcategory),
        },
        StreamUsername: userMap[s.StreamUserID.toString()]?.Username,
        StreamUserBio: userMap[s.StreamUserID.toString()]?.UserBio,
        StreamAvatar: userMap[s.StreamUserID.toString()]?.Avatar,
      })),
      hasMore,
    });
  } catch (err) {
    console.error('Chunk fetch failed:', err);
    return res.status(500).json({ error: 'Failed to fetch stream chunk' });
  }
};

/* =========================================================
   UPDATE / PATCH VIDEO
   ========================================================= */
const updateStreamInternal = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid stream ID' });
  }

  try {
    const updates = { ...req.body };

    if (updates.StreamHashtags) {
      sanitizers.validateHashtags(updates.StreamHashtags);
    }

    if (updates.StreamCategory.category) {
      updates.StreamCategory.category = updates.StreamCategory.category.replace(/[\s_]/g, '');
      sanitizers.validateCategory(updates.StreamCategory.category);
    }

    if (updates.StreamCategory.subcategory) {
      updates.StreamCategory.subcategory = updates.StreamCategory.subcategory.replace(/[\s_]/g, '');
      sanitizers.validateCategory(updates.StreamCategory.subcategory);
    }

    if (updates.StreamFilename) {
      if (
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp4|webm|mov)$/i.test(
          updates.StreamFile,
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
          category: sanitizers.insertSpacesBetweenLowerUpper(stream.StreamCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(stream.StreamSubcategory),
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

    return res.status(200).json({ message: 'Stream deleted successfully' });
  } catch (err) {
    console.error('Delete failed:', err);
    return res.status(500).json({ error: 'Failed to delete stream' });
  }
};

/* =========================================================
   UPLOAD VIDEO FILE
   ========================================================= */
const uploadStreamFile = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const publicURL = `https://pangeneses.com/public/stream/${req.file.filename}`;

  return res.status(201).json({
    success: true,
    filename: req.file.filename,
    url: publicURL,
    message: 'Stream file uploaded successfully',
  });
};

/* =========================================================
   DELETE VIDEO FILE
   ========================================================= */
const deleteStreamFile = async (req, res) => {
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
      message: 'Stream file deleted successfully',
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
  newStream,
  getStream,
  getStreamChunk,
  putStream,
  patchStream,
  deleteStream,
  uploadStreamFile,
  deleteStreamFile,
};
