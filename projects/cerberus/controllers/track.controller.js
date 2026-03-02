const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs/promises');

const getUserModel = require('../models/user.model');
const getTrackModel = require('../models/track.model');

const sanitizers = require('../services/sanitizer.service');

const TRACK_FILE_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp4|mkv)$/i;

const TRACK_DIR = '/srv/cerberus/api/public/track';

/* =========================================================
   CREATE NEW TRACK
   ========================================================= */
const newTrack = async (req, res) => {
  try {
    const {
      TrackUserID,
      TrackAlbumID,
      TrackNumber,
      TrackTitle,
      TrackFilename,
      TrackContainer,
      TrackDate,
    } = req.body;

    /* ---------- validation ---------- */

    if (!TrackUserID || !mongoose.Types.ObjectId.isValid(TrackUserID)) {
      return res.status(400).json({ error: 'Valid TrackUserID is required.' });
    }

    if (!TrackAlbumID || !mongoose.Types.ObjectId.isValid(TrackAlbumID)) {
      return res.status(400).json({ error: 'Valid TrackAlbumID is required.' });
    }

    if (typeof TrackNumber !== 'number') {
      return res.status(400).json({ error: 'TrackNumber must be a number.' });
    }

    if (!TrackTitle || typeof TrackTitle !== 'string') {
      return res.status(400).json({ error: 'TrackTitle is required.' });
    }

    if (!TrackFilename || !TRACK_FILE_REGEX.test(TrackFilename)) {
      return res.status(400).json({ error: 'Invalid TrackFilename format.' });
    }

    if (!TrackContainer || typeof TrackContainer !== 'object') {
      return res.status(400).json({ error: 'TrackContainer is required.' });
    }

    /* ---------- create track ---------- */

    const TrackModel = getTrackModel(req.dbName);

    const track = await new TrackModel({
      TrackUserID,
      TrackAlbumID,
      TrackNumber,
      TrackTitle,
      TrackFilename,
      TrackContainer,
      TrackDate: TrackDate || Date.now(),
      TrackVisibility: true,
    }).save();

    return res.status(201).json({
      message: 'Track created',
      Track: {
        ...track.toObject(),
        TrackID: track._id.toString(),
      },
    });

  } catch (err) {
    console.error('Create track failed:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/* =========================================================
   GET SINGLE TRACK
   ========================================================= */
const getTrack = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid Track ID' });
  }

  try {
    const TrackModel = getTrackModel(req.dbName);
    const track = await TrackModel.findById(id).lean();

    if (!track) {
      return res.status(404).json({ error: 'Track not found' });
    }

    const UserModel = getUserModel(req.dbName);
    const user = await UserModel.findById(track.TrackUserID)
      .select('Username')
      .lean();

    return res.status(200).json({
      Track: {
        ...track,
        TrackID: track._id.toString(),
        TrackUsername: user?.Username ?? null,
      },
    });
  } catch (err) {
    console.error('Fetch track failed:', err);
    return res.status(500).json({ error: 'Failed to fetch track' });
  }
};

/* =========================================================
   GET TRACK BATCH (CHUNK)
   ========================================================= */
const getTrackList = async (req, res) => {
  try {
    let { TrackIDs } = req.query;

    if (!TrackIDs) {
      return res.status(400).json({ error: 'Missing TrackIDs parameter(s).' });
    }

    const ids = Array.isArray(TrackIDs) ? TrackIDs : [TrackIDs];

    const invalid = ids.find((id) => !mongoose.Types.ObjectId.isValid(id));
    if (invalid) {
      return res.status(400).json({ error: `Invalid TrackID: ${invalid}` });
    }

    const TrackModel = getTrackModel(req.dbName);
    const tracks = await TrackModel.find({ _id: { $in: ids } }).lean();

    const enriched = await Promise.all(
      tracks.map(async (t) => {
        const UserModel = getUserModel(req.dbName);
        const user = await UserModel.findById(t.TrackUserID)
          .select('Username')
          .lean();

        return {
          ...t,
          TrackID: t._id.toString(),
          TrackUsername: user?.Username ?? null,
        };
      })
    );

    const ordered = ids.map((id) => enriched.find((t) => t.TrackID === id)).filter(Boolean);

    return res.status(200).json({ Tracks: ordered });
  } catch (err) {
    console.error('Fetch track batch failed:', err);
    return res.status(500).json({ error: 'Failed to fetch track batch' });
  }
};

const getTracksByAlbumID = async (req, res) => {
  try {
    const { TrackAlbumID, sort = 'TrackNumber' } = req.query;

    if (!TrackAlbumID || !mongoose.Types.ObjectId.isValid(TrackAlbumID)) {
      return res.status(400).json({ error: 'Valid TrackAlbumID is required.' });
    }

    const TrackModel = getTrackModel(req.dbName);

    const tracks = await TrackModel.find({ TrackAlbumID })
      .sort({ [sort]: 1 })
      .lean();

    const enriched = await Promise.all(
      tracks.map(async (t) => {
        const UserModel = getUserModel(req.dbName);
        const user = await UserModel.findById(t.TrackUserID)
          .select('Username')
          .lean();

        return {
          ...t,
          TrackID: t._id.toString(),
          TrackUsername: user?.Username ?? null,
        };
      })
    );

    return res.status(200).json({ Tracks: enriched });
  } catch (err) {
    console.error('Fetch tracks by album failed:', err);
    return res.status(500).json({ error: 'Failed to fetch tracks' });
  }
};

/* =========================================================
   UPDATE / PATCH TRACK
   ========================================================= */
const updateTrackInternal = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid Track ID' });
  }

  try {
    const updates = { ...req.body };

    /* ---------- validation ---------- */

    // TrackFilename (optional)
    if (updates.TrackFilename) {
      if (!TRACK_FILE_REGEX.test(updates.TrackFilename)) {
        return res.status(400).json({ error: 'Invalid TrackFilename format.' });
      }
    }

    // TrackNumber (optional)
    if (updates.TrackNumber !== undefined) {
      if (typeof updates.TrackNumber !== 'number') {
        return res.status(400).json({ error: 'TrackNumber must be a number.' });
      }
    }

    // TrackTitle (optional)
    if (updates.TrackTitle !== undefined) {
      if (typeof updates.TrackTitle !== 'string') {
        return res.status(400).json({ error: 'TrackTitle must be a string.' });
      }
    }

    // TrackContainer (optional)
    if (updates.TrackContainer !== undefined) {
      if (typeof updates.TrackContainer !== 'object') {
        return res.status(400).json({ error: 'TrackContainer must be an object.' });
      }
    }

    const TrackModel = getTrackModel(req.dbName);

    const updated = await TrackModel.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).lean();

    if (!updated) {
      return res.status(404).json({ error: 'Track not found' });
    }

    // hydrate username
    const UserModel = getUserModel(req.dbName);
    const user = await UserModel.findById(updated.TrackUserID)
      .select('Username')
      .lean();

    return res.status(200).json({
      message: 'Track updated',
      Track: {
        ...updated,
        TrackID: updated._id.toString(),
        TrackUsername: user?.Username ?? null,
      },
    });

  } catch (err) {
    console.error('Update track failed:', err);
    return res.status(500).json({ error: 'Failed to update track' });
  }
};

const putTrack = updateTrackInternal;
const patchTrack = updateTrackInternal;


/* =========================================================
   DELETE TRACK
   ========================================================= */
const deleteTrack = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid Track ID' });
  }

  try {
    const TrackModel = getTrackModel(req.dbName);

    const deleted = await TrackModel.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ error: 'Track not found' });
    }

    return res.status(200).json({ message: 'Track deleted successfully' });
  } catch (err) {
    console.error('Delete track failed:', err);
    return res.status(500).json({ error: 'Failed to delete track' });
  }
};

/* =========================================================
   UPLOAD TRACK FILE
   ========================================================= */
const uploadTrackFile = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const publicURL = `https://pangeneses.com/public/track/${req.file.filename}`;

  return res.status(201).json({
    success: true,
    filename: req.file.filename,
    url: publicURL,
    message: 'Track file uploaded successfully',
  });
};

/* =========================================================
   DELETE TRACK FILE
   ========================================================= */
const deleteTrackFile = async (req, res) => {
  const filename = req.params.filename.toString();

  if (!TRACK_FILE_REGEX.test(filename)) {
    return res.status(400).json({ error: 'Invalid filename format' });
  }

  const filePath = path.join(TRACK_DIR, filename);

  try {
    await fs.unlink(filePath);
    return res.status(200).json({
      success: true,
      message: 'Track file deleted successfully',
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
  newTrack,
  getTrack,
  getTrackList,
  getTracksByAlbumID,
  putTrack,
  patchTrack,
  deleteTrack,
  uploadTrackFile,
  deleteTrackFile,
};
