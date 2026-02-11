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
      AlbumInfo,
      AlbumCover,
      AlbumTracks,
      AlbumDate,
      AlbumCategory,
      AlbumHashtags,
    } = req.body;

    /* ------------------ Validate User ID ------------------ */
    if (!mongoose.Types.ObjectId.isValid(AlbumUserID)) {
      return res.status(400).json({ error: 'Valid AlbumUserID is required.' });
    }

    const UserModel = getUserModel(req.dbName);
    const user = await UserModel.findById(AlbumUserID).select('Username').lean();
    if (!user) return res.status(404).json({ error: 'User not found.' });

    /* ------------------ Validate Required Fields ------------------ */
    if (!AlbumBandName || typeof AlbumBandName !== 'string') {
      return res.status(400).json({ error: 'Band name is required.' });
    }

    if (!AlbumTitle || typeof AlbumTitle !== 'string') {
      return res.status(400).json({ error: 'AlbumTitle is required.' });
    }

    if (!Array.isArray(AlbumInfo) || AlbumInfo.some((i) => typeof i !== 'string')) {
      return res.status(400).json({ error: 'AlbumInfo must be an array of strings.' });
    }

    if (
      !AlbumCategory ||
      typeof AlbumCategory.category !== 'string' ||
      typeof AlbumCategory.subcategory !== 'string'
    ) {
      return res.status(400).json({
        error: 'AlbumCategory must contain { category: string, subcategory: string }.',
      });
    }

    /* ------------------ Sanitize Category ------------------ */
    const cleanedCategory = AlbumCategory.category.replace(/[\s_]/g, '');
    sanitizers.validateCategory(cleanedCategory);

    const cleanedSubcategory = AlbumCategory.subcategory.replace(/[\s_]/g, '');
    sanitizers.validateCategory(cleanedSubcategory);

    sanitizers.validateHashtags(AlbumHashtags || []);

    /* ------------------ Create Album ------------------ */
    const AlbumModel = getAlbumModel(req.dbName);

    const album = await new AlbumModel({
      AlbumUserID,
      AlbumBandName,
      AlbumTitle,
      AlbumInfo,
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

    if (!album) return res.status(404).json({ error: 'Album not found' });

    if (!mongoose.Types.ObjectId.isValid(album.AlbumUserID)) {
      return res.status(400).json({ error: 'Valid AlbumUserID is required.' });
    }

    const UserModel = getUserModel(req.dbName);
    const user = await UserModel.findById(album.AlbumUserID).select('Username').lean();
    if (!user) return res.status(404).json({ error: 'User not found.' });

    return res.status(200).json({
      Album: {
        ...album,
        AlbumID: album._id.toString(),
        AlbumCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(album.AlbumCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(album.AlbumSubcategory),
        },
        AlbumUsername: user.Username,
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

    /* ------------------ Filters ------------------ */
    if (mongoose.Types.ObjectId.isValid(FilterUserID)) {
      filter.AlbumUserID = FilterUserID;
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

    /* ------------------ Pagination ------------------ */
    const chunkLimit = Math.min(parseInt(limit) || 10, 100);
    const sortOrder = direction === 'up' ? 1 : -1;

    if (lastID && mongoose.Types.ObjectId.isValid(lastID)) {
      filter._id = {
        [direction === 'up' ? '$gt' : '$lt']: new mongoose.Types.ObjectId(lastID),
      };
    }

    const AlbumModel = getAlbumModel(req.dbName);
    const albums = await AlbumModel.find(filter).sort({ _id: sortOrder }).limit(chunkLimit).lean();

    /* ------------------ Format Output ------------------ */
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
          if (!user) return res.status(404).json({ error: 'User not found.' });
        }

        return {
          ...album,
          AlbumID: album._id.toString(),
          AlbumCategory: {
            category: sanitizers.insertSpacesBetweenLowerUpper(talbum.AlbumCategory),
            subcategory: sanitizers.insertSpacesBetweenLowerUpper(album.AlbumSubcategory),
          },
          AlbumUsername: user.Username,
        };
      }),
    );

    return res.status(200).json({ Albums: formatted });
  } catch (err) {
    console.error('Album chunk failed:', err);
    return res.status(500).json({ error: 'Failed to fetch album chunk' });
  }
};

module.exports = {
  newAlbum,
  getAlbum,
  getAlbumChunk,
};
