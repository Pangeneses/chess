const mongoose = require('mongoose');
const path = require('path');

const StreamModel = require('../models/stream.model');
const PerformerModel = require('../../feeds/models/performer.model');
const sanitizers = require('../../feeds/services/sanitizer.service');

/* =========================================================
   CREATE STREAM
   ========================================================= */
const newStream = async (req, res) => {
  try {
    const {
      StreamPerformerID,
      StreamTitle,
      StreamAccessTier,
      StreamCategory,
      StreamHashtags,
      StreamVisibility
    } = req.body;

    if (!StreamPerformerID || !mongoose.Types.ObjectId.isValid(StreamPerformerID)) {
      return res.status(400).json({ error: 'Invalid Performer ID.' });
    }

    const performer = await PerformerModel.findById(StreamPerformerID)
      .select('PerformerTag')
      .lean();

    if (!performer) {
      return res.status(404).json({ error: 'Performer not found.' });
    }

    sanitizers.validateHashtags(StreamHashtags || []);

    const cleanedCategory = StreamCategory.replace(/[\s_]/g, '');
    sanitizers.validateCategory(cleanedCategory);

    const stream = await new StreamModel({
      StreamPerformerID: new mongoose.Types.ObjectId(StreamPerformerID),
      StreamTitle,
      StreamAccessTier,
      StreamCategory: cleanedCategory,
      StreamHashtags,
      StreamVisibility
    }).save();

    return res.status(201).json({
      message: 'Stream created',
      Stream: {
        ...stream.toObject(),
        StreamID: stream._id.toString(),
        StreamCategory: sanitizers.insertSpacesBetweenLowerUpper(stream.StreamCategory),
        StreamPerformerTag: performer.PerformerTag,
      }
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
    const stream = await StreamModel.findById(id).lean();

    if (!stream) {
      return res.status(404).json({ error: 'Stream not found' });
    }

    // Fetch performer data
    const performer = await PerformerModel.findById(stream.StreamPerformerID)
      .select('PerformerTag PerformerBio PerformerAvatar')
      .lean();

    return res.status(200).json({
      Stream: {
        ...stream,
        StreamID: stream._id.toString(),
        StreamCategory: sanitizers.insertSpacesBetweenLowerUpper(stream.StreamCategory),
        StreamPerformerTag: performer?.PerformerTag,
        StreamPerformerBio: performer?.PerformerBio,
        StreamPerformerAvatar: performer?.PerformerAvatar
      }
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
      StreamPerformerID,
      StreamCategory,
      StreamHashtags,
      StreamAccessTier,
      StreamFrom,
      StreamTo
    } = req.query;

    const filter = {};

    if (typeof StreamPerformerID === 'string' && mongoose.Types.ObjectId.isValid(StreamPerformerID)) {
      filter.StreamPerformerID = new mongoose.Types.ObjectId(StreamPerformerID);
    }

    if (typeof StreamCategory === 'string' && StreamCategory.trim() && StreamCategory !== 'Unspecified') {
      filter.StreamCategory = StreamCategory.replace(/[\s_]/g, '');
    }

    if (typeof StreamHashtags === 'string') {
      StreamHashtags = [StreamHashtags];
    }

    if (Array.isArray(StreamHashtags) && StreamHashtags.length) {
      filter.StreamHashtags = { $in: StreamHashtags };
    }

    if (StreamAccessTier !== undefined) {
      const tier = parseInt(StreamAccessTier);
      if (!isNaN(tier) && tier >= 0 && tier <= 6) {
        filter.StreamAccessTier = tier;
      }
    }

    if (StreamFrom && StreamTo) {
      filter.StreamDate = {
        $gte: new Date(StreamFrom),
        $lte: new Date(StreamTo)
      };
    }

    const chunkLimit = Math.min(parseInt(limit) || 10, 100);
    const sortOrder = direction === 'up' ? 1 : -1;

    if (lastID && mongoose.Types.ObjectId.isValid(lastID)) {
      filter._id = { [direction === 'up' ? '$gt' : '$lt']: new mongoose.Types.ObjectId(lastID) };
    }

    const streams = await StreamModel.find(filter)
      .sort({ _id: sortOrder })
      .limit(chunkLimit)
      .lean();

    const performerIds = [...new Set(streams.map(s => s.StreamPerformerID.toString()))];

    const performers = await PerformerModel.find({ _id: { $in: performerIds } })
      .select('PerformerTag PerformerBio PerformerAvatar')
      .lean();

    const performerMap = Object.fromEntries(
      performers.map(p => [p._id.toString(), p])
    );

    return res.status(200).json({
      Streams: streams.map(s => ({
        ...s,
        StreamID: s._id.toString(),
        StreamCategory: sanitizers.insertSpacesBetweenLowerUpper(s.StreamCategory),
        StreamPerformerTag: performerMap[s.StreamPerformerID.toString()]?.PerformerTag,
        StreamPerformerBio: performerMap[s.StreamPerformerID.toString()]?.PerformerBio,
        StreamPerformerAvatar: performerMap[s.StreamPerformerID.toString()]?.PerformerAvatar
      }))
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

    const updated = await StreamModel.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true
    });

    if (!updated) {
      return res.status(404).json({ error: 'Stream not found' });
    }

    // Fetch performer data
    const performer = await PerformerModel.findById(updated.StreamPerformerID)
      .select('PerformerTag PerformerBio PerformerAvatar')
      .lean();

    return res.status(200).json({
      message: 'Stream updated',
      Stream: {
        ...updated.toObject(),
        StreamID: updated._id.toString(),
        StreamCategory: sanitizers.insertSpacesBetweenLowerUpper(updated.StreamCategory),
        StreamPerformerTag: performer?.PerformerTag,
        StreamPerformerBio: performer?.PerformerBio,
        StreamPerformerAvatar: performer?.PerformerAvatar
      }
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
  deleteStream
};