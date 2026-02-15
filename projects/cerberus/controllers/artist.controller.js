const mongoose = require('mongoose');

const getUserModel = require('../models/user.model');
const getArtistModel = require('../models/artist.model');

const AVATAR_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg|png)$/i;

/* =========================================================
   CREATE OR UPDATE ARTIST
   ========================================================= */
const updateArtist = async (req, res) => {
  try {
    const { UserID, Name, Avatar, About, Location } = req.body;

    if (!UserID || !mongoose.Types.ObjectId.isValid(UserID)) {
      return res.status(400).json({ error: 'Valid UserID is required.' });
    }

    if (!Name || typeof Name !== 'string') {
      return res.status(400).json({ error: 'Artist name is required.' });
    }

    if (Avatar !== undefined) {
      if (typeof Avatar !== 'string' || !AVATAR_REGEX.test(Avatar)) {
        return res.status(400).json({
          error: 'Avatar must be a UUID with .png, .webp or .jpg extension.',
        });
      }
    }

    if (!About || typeof About !== 'string') {
      return res.status(400).json({ error: 'Artist about is required.' });
    }

    if (!Location || typeof Location !== 'string') {
      return res.status(400).json({ error: 'Artist location is required.' });
    }

    const UserModel = getUserModel(req.dbName);

    const user = await UserModel.findById(UserID).select('_id').lean();

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const userObjectId = new mongoose.Types.ObjectId(UserID);
    const updates = { Name, Avatar, About, Location };

    const ArtistModel = getArtistModel(req.dbName);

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

    return res.status(200).json({
      message: 'Artist saved',
      Artist: {
        ...artist,
        ArtistID: artist._id.toString(),
      },
    });
  } catch (err) {
    console.error('Save artist description failed:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/* =========================================================
   GET ARTIST
   ========================================================= */
const getArtist = async (req, res) => {
  const userId = req.query.UserID;

  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ error: 'Valid UserID is required.' });
  }

  try {
    const ArtistModel = getArtistModel(req.dbName);

    const artist = await ArtistModel.findOne({
      UserID: new mongoose.Types.ObjectId(userId),
    }).lean();

    if (!artist) {
      return res.status(404).json({ error: 'Artist not found.' });
    }

    return res.status(200).json({
      Artist: {
        ...artist,
        ArtistID: artist._id.toString(),
      },
    });
  } catch (err) {
    console.error('Fetch artist description failed:', err);
    return res.status(500).json({ error: 'Failed to fetch artist' });
  }
};

/* =========================================================
   GET ARTIST CHUNK
   ========================================================= */
const getArtistChunk = async (req, res) => {
  try {
    let {
      limit,
      lastID,
      direction = 'down',
      FilterUserID,
    } = req.query;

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
      Artists: artists,
    });

  } catch (err) {
    console.error('Artist chunk fetch failed:', err);
    return res.status(500).json({ error: 'Failed to fetch artist chunk' });
  }
};



module.exports = {
  updateArtist,
  getArtist,
  getArtistChunk
};
