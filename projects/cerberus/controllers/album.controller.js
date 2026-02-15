const mongoose = require('mongoose');

const getUserModel = require('../models/user.model');
const getAlbumModel = require('../models/album.model');
const getTrackModel = require('../models/track.model');

const sanitizers = require('../services/sanitizer.service');

/* =========================================================
   CREATE NEW ALBUM
   ========================================================= */
const newAlbum = async (req, res) => {
  try {
    const {
      AlbumUserID,
      AlbumBandName,
      AlbumTitle,
      AlbumCredits,
      AlbumCover,
      AlbumDate,
      AlbumCategory,
      AlbumHashtags,
    } = req.body;

    /* ---------- validation ---------- */

    if (!AlbumUserID || !mongoose.Types.ObjectId.isValid(AlbumUserID)) {
      return res.status(400).json({ error: 'Valid AlbumUserID is required.' });
    }

    const UserModel = getUserModel(req.dbName);
    const user = await UserModel.findById(AlbumUserID).select('Username').lean();
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    if (!AlbumBandName || typeof AlbumBandName !== 'string') {
      return res.status(400).json({ error: 'Band name is required.' });
    }

    if (!AlbumTitle || typeof AlbumTitle !== 'string') {
      return res.status(400).json({ error: 'AlbumTitle is required.' });
    }

    if (!Array.isArray(AlbumCredits) || AlbumCredits.some((i) => typeof i !== 'string')) {
      return res.status(400).json({ error: 'AlbumCredits must be an array of strings.' });
    }

    if (
      !AlbumCategory ||
      typeof AlbumCategory.category !== 'string' ||
      typeof AlbumCategory.subcategory !== 'string'
    ) {
      return res.status(400).json({
        error: 'AlbumCategory must contain { category: string, subcategory: string }.'
      });
    }

    const cleanedCategory = AlbumCategory.category.replace(/[\s_]/g, '');
    const cleanedSubcategory = AlbumCategory.subcategory.replace(/[\s_]/g, '');

    sanitizers.validateCategory(cleanedCategory);
    sanitizers.validateCategory(cleanedSubcategory);

    sanitizers.validateHashtags(AlbumHashtags || []);

    /* ---------- create album ---------- */

    const AlbumModel = getAlbumModel(req.dbName);

    const album = await new AlbumModel({
      AlbumUserID,
      AlbumBandName,
      AlbumTitle,
      AlbumCredits,
      AlbumCover,
      AlbumTracks: [],
      AlbumDate: AlbumDate || Date.now(),
      AlbumCategory: cleanedCategory,
      AlbumSubcategory: cleanedSubcategory,
      AlbumHashtags,
      AlbumVisibility: true,
    }).save();

    return res.status(201).json({
      message: 'Album created',
      Album: {
        ...album.toObject(),
        AlbumID: album._id.toString(),
        AlbumCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(album.AlbumCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(album.AlbumSubcategory),
        },
        AlbumUsername: user.Username,
      },
    });
  } catch (err) {
    console.error('Create album failed:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/* =========================================================
   GET SINGLE ALBUM
   ========================================================= */
const getAlbum = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid Album ID' });
  }

  try {
    const AlbumModel = getAlbumModel(req.dbName);
    const album = await AlbumModel.findById(id).lean();

    if (!album) {
      return res.status(404).json({ error: 'Album not found' });
    }

    const UserModel = getUserModel(req.dbName);
    const user = await UserModel.findById(album.AlbumUserID).select('Username').lean();

    return res.status(200).json({
      Album: {
        ...album,
        AlbumID: album._id.toString(),
        AlbumCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(album.AlbumCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(album.AlbumSubcategory),
        },
        AlbumUsername: user?.Username,
      },
    });
  } catch (err) {
    console.error('Fetch album failed:', err);
    return res.status(500).json({ error: 'Failed to fetch album' });
  }
};

/* =========================================================
   GET ALBUM CHUNK
   ========================================================= */
const getAlbumChunk = async (req, res) => {
  try {
    let {
      limit,
      lastID,
      direction = 'down',
      FilterUserID,
      FilterCategory,
      FilterSubcategory,
      FilterHashtag,
      FilterFrom,
      FilterTo,
    } = req.query;

    const filter = {};

    /* ---------- filters ---------- */

    if (mongoose.Types.ObjectId.isValid(FilterUserID)) {
      filter.AlbumUserID = new mongoose.Types.ObjectId(FilterUserID);
    }

    if (FilterCategory) {
      filter.AlbumCategory = FilterCategory.replace(/[\s_]/g, '');
    }

    if (FilterSubcategory) {
      filter.AlbumSubcategory = FilterSubcategory.replace(/[\s_]/g, '');
    }

    if (typeof FilterHashtag === 'string') {
      FilterHashtag = [FilterHashtag];
    }

    if (Array.isArray(FilterHashtag) && FilterHashtag.length) {
      filter.AlbumHashtags = { $in: FilterHashtag };
    }

    if (FilterFrom && FilterTo) {
      filter.AlbumDate = {
        $gte: new Date(FilterFrom),
        $lte: new Date(FilterTo),
      };
    }

    /* ---------- pagination ---------- */

    const chunkLimit = Math.min(parseInt(limit) || 10, 100);
    const sortOrder = direction === 'up' ? 1 : -1;

    if (lastID && mongoose.Types.ObjectId.isValid(lastID)) {
      filter._id = {
        [direction === 'up' ? '$gt' : '$lt']: new mongoose.Types.ObjectId(lastID),
      };
    }

    const AlbumModel = getAlbumModel(req.dbName);
    const albums = await AlbumModel.find(filter)
      .sort({ _id: sortOrder })
      .limit(chunkLimit)
      .lean();

    /* ---------- hydrate with first track + user ---------- */

    const formatted = await Promise.all(
      albums.map(async (album) => {
        let user = null;

        const firstTrackID = album.AlbumTracks?.[0];
        if (firstTrackID) {
          const TrackModel = getTrackModel(req.dbName);
          const track = await TrackModel.findById(firstTrackID).lean();

          if (track?.TrackUserID) {
            const UserModel = getUserModel(req.dbName);
            user = await UserModel.findById(track.TrackUserID).select('Username').lean();
          }
        }

        return {
          ...album,
          AlbumID: album._id.toString(),
          AlbumCategory: {
            category: sanitizers.insertSpacesBetweenLowerUpper(album.AlbumCategory),
            subcategory: sanitizers.insertSpacesBetweenLowerUpper(album.AlbumSubcategory),
          },
          AlbumUsername: user?.Username ?? null,
        };
      })
    );

    return res.status(200).json({ Albums: formatted });
  } catch (err) {
    console.error('Album chunk failed:', err);
    return res.status(500).json({ error: 'Failed to fetch album chunk' });
  }
};

/* =========================================================
   UPDATE / PATCH ALBUM
   ========================================================= */
const updateAlbumInternal = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid Album ID' });
  }

  try {
    const updates = { ...req.body };

    /* ---------- validation ---------- */

    if (updates.AlbumCategory) {
      if (updates.AlbumCategory.category) {
        updates.AlbumCategory.category = updates.AlbumCategory.category.replace(/[\s_]/g, '');
        sanitizers.validateCategory(updates.AlbumCategory.category);
      }
      if (updates.AlbumCategory.subcategory) {
        updates.AlbumCategory.subcategory = updates.AlbumCategory.subcategory.replace(/[\s_]/g, '');
        sanitizers.validateCategory(updates.AlbumCategory.subcategory);
      }
    }

    if (updates.AlbumHashtags) {
      sanitizers.validateHashtags(updates.AlbumHashtags);
    }

    /* ---------- apply update ---------- */

    const AlbumModel = getAlbumModel(req.dbName);

    const updated = await AlbumModel.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).lean();

    if (!updated) {
      return res.status(404).json({ error: 'Album not found' });
    }

    const UserModel = getUserModel(req.dbName);
    const user = await UserModel.findById(updated.AlbumUserID).select('Username').lean();

    return res.status(200).json({
      message: 'Album updated',
      Album: {
        ...updated,
        AlbumID: updated._id.toString(),
        AlbumCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(updated.AlbumCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(updated.AlbumSubcategory),
        },
        AlbumUsername: user?.Username,
      },
    });
  } catch (err) {
    console.error('Update album failed:', err);
    return res.status(500).json({ error: 'Failed to update album' });
  }
};

const putAlbum = updateAlbumInternal;
const patchAlbum = updateAlbumInternal;

/* =========================================================
   DELETE ALBUM
   ========================================================= */
const deleteAlbum = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid Album ID' });
  }

  try {
    const AlbumModel = getAlbumModel(req.dbName);

    const deleted = await AlbumModel.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ error: 'Album not found' });
    }

    return res.status(200).json({ message: 'Album deleted successfully' });
  } catch (err) {
    console.error('Delete album failed:', err);
    return res.status(500).json({ error: 'Failed to delete album' });
  }
};

module.exports = {
  newAlbum,
  getAlbum,
  getAlbumChunk,
  putAlbum,
  patchAlbum,
  deleteAlbum,
};
