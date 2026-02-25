const mongoose = require('mongoose');

const getUserModel = require('../models/user.model');
const getArtistModel = require('../models/artist.model');

const AVATAR_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg|jpeg|png)$/i;

/* =========================================================
   CREATE ARTIST (UPSERT STYLE)
   ========================================================= */
const newArtist = async (req, res) => {
  try {
    const { UserID, Name, ABanner, About, Location } = req.body;

    /* ---------- validation ---------- */

    if (!UserID || !mongoose.Types.ObjectId.isValid(UserID)) {
      return res.status(400).json({ error: 'Valid UserID is required.' });
    }

    if (!Name || typeof Name !== 'string') {
      return res.status(400).json({ error: 'Artist name is required.' });
    }

    if (ABanner !== undefined) {
      if (typeof ABanner !== 'string' || !AVATAR_REGEX.test(ABanner)) {
        return res.status(400).json({
          error: 'ABanner must be a UUID with .png, .webp or .jpg extension.',
        });
      }
    }

    if (!About || typeof About !== 'string') {
      return res.status(400).json({ error: 'Artist about is required.' });
    }

    if (!Location || typeof Location !== 'string') {
      return res.status(400).json({ error: 'Artist location is required.' });
    }

    /* ---------- ensure user exists ---------- */

    const UserModel = getUserModel(req.dbName);
    const user = await UserModel.findById(UserID).select('_id').lean();

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    /* ---------- create or update (upsert) ---------- */

    const ArtistModel = getArtistModel(req.dbName);
    const userObjectId = new mongoose.Types.ObjectId(UserID);

    const updates = { Name, ABanner, About, Location };

    const artist = await ArtistModel.findOneAndUpdate(
      { UserID: userObjectId },
      {
        $set: updates,
        $setOnInsert: { UserID: userObjectId },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    ).lean();

    return res.status(201).json({
      message: 'Artist created',
      Artist: {
        ...artist,
        ArtistID: artist._id.toString(),
      },
    });
  } catch (err) {
    console.error('Create artist failed:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/* =========================================================
   GET SINGLE ARTIST
   ========================================================= */
const getArtist = async (req, res) => {
  const { UserID } = req.query;

  if (!UserID || !mongoose.Types.ObjectId.isValid(UserID)) {
    return res.status(400).json({ error: 'Valid UserID is required.' });
  }

  try {
    const ArtistModel = getArtistModel(req.dbName);

    const artist = await ArtistModel.findOne({
      UserID: new mongoose.Types.ObjectId(UserID),
    }).lean();

    if (!artist) {
      return res.status(200).json({
        Artist: null,
        message: 'Artist does not exist yet.',
      });
    }

    return res.status(200).json({
      Artist: {
        ...artist,
        ArtistID: artist._id.toString(),
      },
    });
  } catch (err) {
    console.error('Fetch artist failed:', err);
    return res.status(500).json({ error: 'Failed to fetch artist' });
  }
};

const getArtistByUserID = async (req, res) => {
  const { uid } = req.params;

  if (!uid) {
    return res.status(400).json({ error: 'Missing User ID' });
  }

  try {
    const ArtistModel = getArtistModel(req.dbName);
    const artist = await ArtistModel.findOne({ UserID: uid });

    if (!artist) {
      return res.status(404).json({ error: 'Artist not found' });
    }

    console.log(artist);

    return res.status(200).json({
      Artist: {
        ...artist.toObject(),
        ArtistID: artist._id.toString(),
      },
    });
  } catch (err) {
    console.error('Fetch artist failed:', err);
    return res.status(500).json({ error: 'Failed to fetch artist' });
  }
};

/* =========================================================
   GET ARTIST CHUNK
   ========================================================= */
const getArtistChunk = async (req, res) => {
  try {
    let { limit, lastID, direction = 'down', FilterUserID } = req.query;

    const filter = {};

    /* ---------- optional filters ---------- */

    if (typeof FilterUserID === 'string' && mongoose.Types.ObjectId.isValid(FilterUserID)) {
      filter.UserID = new mongoose.Types.ObjectId(FilterUserID);
    }

    /* ---------- cursor logic ---------- */

    const chunkLimit = Math.min(parseInt(limit) || 10, 100);
    const sortOrder = direction === 'up' ? 1 : -1;

    if (lastID && mongoose.Types.ObjectId.isValid(lastID)) {
      filter._id = {
        [direction === 'up' ? '$gt' : '$lt']: new mongoose.Types.ObjectId(lastID),
      };
    }

    /* ---------- query ---------- */

    const ArtistModel = getArtistModel(req.dbName);

    const artists = await ArtistModel.find(filter)
      .sort({ _id: sortOrder })
      .limit(chunkLimit)
      .lean();

    return res.status(200).json({
      Artists: artists.map((a) => ({
        ...a,
        ArtistID: a._id.toString(),
      })),
    });
  } catch (err) {
    console.error('Artist chunk fetch failed:', err);
    return res.status(500).json({ error: 'Failed to fetch artist chunk' });
  }
};

/* =========================================================
   UPDATE / PATCH ARTIST
   ========================================================= */
const updateArtistInternal = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid Artist ID' });
  }

  try {
    const updates = { ...req.body };

    /* ---------- validation ---------- */

    if (updates.UserID !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(updates.UserID)) {
        return res.status(400).json({ error: 'Valid UserID is required.' });
      }
    }

    if (updates.Name !== undefined) {
      if (!updates.Name || typeof updates.Name !== 'string') {
        return res.status(400).json({ error: 'Artist name is required.' });
      }
    }

    if (updates.ABanner !== undefined) {
      if (typeof updates.ABanner !== 'string' || !AVATAR_REGEX.test(updates.ABanner)) {
        return res.status(400).json({
          error: 'ABanner must be a UUID with .png, .webp or .jpg extension.',
        });
      }
    }

    if (updates.About !== undefined) {
      if (!updates.About || typeof updates.About !== 'string') {
        return res.status(400).json({ error: 'Artist about is required.' });
      }
    }

    if (updates.Location !== undefined) {
      if (!updates.Location || typeof updates.Location !== 'string') {
        return res.status(400).json({ error: 'Artist location is required.' });
      }
    }

    /* ---------- apply update ---------- */

    const ArtistModel = getArtistModel(req.dbName);

    const updated = await ArtistModel.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).lean();

    if (!updated) {
      return res.status(404).json({ error: 'Artist not found' });
    }

    return res.status(200).json({
      message: 'Artist updated',
      Artist: {
        ...updated,
        ArtistID: updated._id.toString(),
      },
    });
  } catch (err) {
    console.error('Update artist failed:', err);
    return res.status(500).json({ error: 'Failed to update artist' });
  }
};

const putArtist = updateArtistInternal;
const patchArtist = updateArtistInternal;

/* =========================================================
   DELETE ARTIST
   ========================================================= */
const deleteArtist = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid Artist ID' });
  }

  try {
    const ArtistModel = getArtistModel(req.dbName);

    const deleted = await ArtistModel.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ error: 'Artist not found' });
    }

    return res.status(200).json({ message: 'Artist deleted successfully' });
  } catch (err) {
    console.error('Delete artist failed:', err);
    return res.status(500).json({ error: 'Failed to delete artist' });
  }
};

module.exports = {
  newArtist,
  getArtist,
  getArtistByUserID,
  getArtistChunk,
  putArtist,
  patchArtist,
  deleteArtist,
};
