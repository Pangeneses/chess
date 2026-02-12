const mongoose = require('mongoose');
const path = require('path');

const getUserModel = require('../models/user.model');
const getAlbumModel = require('../models/album.model');
const getTrackModel = require('../models/track.model');

const sanitizers = require('../services/sanitizer.service');

/* =========================================================
   CREATE NEW TRACK
   ========================================================= */
const newTrack = async (req, res) => {
  try {
    const { TrackUserID, TrackAlbumID, TrackTitle, TrackInfo, TrackFilename, TrackDate } = req.body;

    /* ------------------ Validate IDs ------------------ */
    if (!mongoose.Types.ObjectId.isValid(TrackUserID)) {
      return res.status(400).json({ error: 'Valid TrackUserID is required.' });
    }

    if (!mongoose.Types.ObjectId.isValid(TrackAlbumID)) {
      return res.status(400).json({ error: 'Valid TrackAlbumID is required.' });
    }

    /* ------------------ Validate Title ------------------ */
    if (!TrackTitle || typeof TrackTitle !== 'string') {
      return res.status(400).json({ error: 'Track title is required.' });
    }

    /* ------------------ Validate TrackInfo (array of strings) ------------------ */
    if (!Array.isArray(TrackInfo) || TrackInfo.some((i) => typeof i !== 'string')) {
      return res.status(400).json({ error: 'TrackInfo must be an array of strings.' });
    }

    /* ------------------ Validate URL ------------------ */
    if (!TrackFilename || typeof TrackFilename !== 'string') {
      return res.status(400).json({ error: 'Track URL is required.' });
    }

    /* ------------------ Validate Album Exists ------------------ */
    const AlbumModel = getAlbumModel(req.dbName);
    const album = await AlbumModel.findById(TrackAlbumID);

    if (!album) {
      return res.status(404).json({ error: 'Album not found.' });
    }

    /* ------------------ Create Track ------------------ */
    const TrackModel = getTrackModel(req.dbName);

    const track = await new TrackModel({
      TrackUserID,
      TrackAlbumID,
      TrackTitle,
      TrackInfo,
      TrackFilename,
      TrackDate: TrackDate || Date.now(),
      TrackVisibility: true,
    }).save();

    /* ------------------ Append Track to Album ------------------ */
    album.AlbumTracks.push(track._id);
    await album.save();

    return res.status(201).json({
      message: 'Track appended',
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
   GET TRACK BATCH
   ========================================================= */
const getBatch = async (req, res) => {
  try {
    let { TrackIDs } = req.query;

    if (!TrackIDs) {
      return res.status(400).json({ error: 'Missing TrackIDs parameter(s).' });
    }

    const ids = Array.isArray(TrackIDs) ? TrackIDs : [TrackIDs];

    /* ------------------ Validate IDs ------------------ */
    const invalid = ids.find((id) => !mongoose.Types.ObjectId.isValid(id));
    if (invalid) {
      return res.status(400).json({ error: `Invalid TrackID: ${invalid}` });
    }

    const TrackModel = getTrackModel(req.dbName);

    /* ------------------ Fetch Tracks ------------------ */
    const tracks = await TrackModel.find({ _id: { $in: ids } }).lean();

    /* ------------------ Enrich Tracks ------------------ */
    const enriched = await Promise.all(
      tracks.map(async (t) => {
        const UserModel = getUserModel(req.dbName);
        const user = await UserModel.findById(t.TrackUserID).select('Username').lean();

        return {
          ...t,
          TrackID: t._id.toString(),
          TrackUsername: user?.Username || null,
        };
      }),
    );

    /* ------------------ Preserve Request Order ------------------ */
    const ordered = ids.map((id) => enriched.find((t) => t.TrackID === id)).filter(Boolean);

    return res.status(200).json({ Tracks: ordered });
  } catch (err) {
    console.error('Fetch track batch failed:', err);
    return res.status(500).json({ error: 'Failed to fetch track batch' });
  }
};

module.exports = {
  newTrack,
  getBatch,
};
