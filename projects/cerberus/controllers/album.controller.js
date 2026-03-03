const mongoose = require('mongoose');
const path = require('path');

const fs = require('fs/promises');

const getUserModel = require('../models/user.model');
const getArtistModel = require('../models/artist.model');
const getAlbumModel = require('../models/album.model');

const sanitizers = require('../services/sanitizer.service');

/* ========================================================= 
   CREATE NEW ALBUM (WITH ROLLBACK) 
   ========================================================= */
const newAlbum = async (req, res) => {
  try {
    const { AlbumUserID, AlbumTitle, AlbumCredits, AlbumCover, AlbumCategory, AlbumHashtags } =
      req.body;

      console.log('step 1');
    if (!AlbumUserID || !mongoose.Types.ObjectId.isValid(AlbumUserID)) {
      return res.status(400).json({ error: 'Valid AlbumUserID is required.' });
    }

      console.log('step 2');
    const UserModel = getUserModel(req.dbName);
    const user = await UserModel.findById(AlbumUserID).select('Username').lean();

      console.log('step 3');
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

      console.log('step 4');
    if (!AlbumTitle) {
      return res.status(400).json({ error: 'AlbumTitle is required.' });
    }

      console.log('step 5');
    if (!Array.isArray(AlbumCredits)) {
      return res.status(400).json({ error: 'AlbumCredits must be an array.' });
    }

      console.log('step 6');
    sanitizers.validateHashtags(AlbumHashtags || []);

      console.log('step 7');
    if (!AlbumCover) {
      return res.status(400).json({ error: 'AlbumCover is required.' });
    }

      console.log('step 8');
    const AlbumModel = getAlbumModel(req.dbName);

    const album = await AlbumModel.create({
      AlbumUserID,
      AlbumCover,
      AlbumTitle,
      AlbumCredits,
      AlbumCategory: {
        category: AlbumCategory.category.replace(/[\s_]/g, ''),
        subcategory: AlbumCategory.subcategory.replace(/[\s_]/g, ''),
      },
      AlbumHashtags,
      AlbumVisibility: true,
    });

      console.log('step 9');
    const ArtistModel = getArtistModel(req.dbName);
    const artist = await ArtistModel.findOne({ UserID: AlbumUserID }).select('Name').lean();

      console.log('step 10');
    return res.status(201).json({
      message: 'Album created',
      Album: {
        ...album.toObject(),
        AlbumID: album._id.toString(),
        AlbumUsername: user.Username,
        AlbumArtist: artist?.Name || null,
      },
    });
  } catch (err) {
    console.error('\n❌ Create album failed:', err);
    return res.status(500).json({ error: 'Failed to create album' });  // ← was missing!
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

    const ArtistModel = getArtistModel(req.dbName);
    const artist = await ArtistModel.findOne({ UserID: album.AlbumUserID }).select('Name').lean();

    return res.status(200).json({
      Album: {
        ...album,
        AlbumID: album._id.toString(),
        AlbumCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(album.AlbumCategory.category),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(album.AlbumCategory.subcategory),
        },
        AlbumArtist: artist.Name,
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

    /* ---------- USER FILTER ---------- */
    if (mongoose.Types.ObjectId.isValid(FilterUserID)) {
      filter.AlbumUserID = new mongoose.Types.ObjectId(FilterUserID);
      console.log('→ Filter: AlbumUserID =', filter.AlbumUserID.toString());
    }

    /* ---------- CATEGORY FILTERS ---------- */
    if (FilterCategory) {
      const cat = FilterCategory.replace(/[\s_]/g, '');
      filter['AlbumCategory.category'] = cat;
      console.log('→ Filter: AlbumCategory.category =', cat);
    }

    if (FilterSubcategory) {
      const sub = FilterSubcategory.replace(/[\s_]/g, '');
      filter['AlbumCategory.subcategory'] = sub;
      console.log('→ Filter: AlbumCategory.subcategory =', sub);
    }

    /* ---------- HASHTAG FILTER ---------- */
    if (typeof FilterHashtag === 'string') {
      FilterHashtag = [FilterHashtag];
    }

    if (Array.isArray(FilterHashtag) && FilterHashtag.length) {
      filter.AlbumHashtags = { $in: FilterHashtag };
      console.log('→ Filter: AlbumHashtags IN', FilterHashtag);
    }

    /* ---------- DATE FILTER (ISO STRING) ---------- */
    if (FilterFrom && FilterTo) {
      filter.AlbumDate = {
        $gte: FilterFrom,
        $lte: FilterTo,
      };
      console.log('→ Filter: AlbumDate BETWEEN', FilterFrom, 'AND', FilterTo);
    }

    /* ---------- PAGINATION ---------- */
    const chunkLimit = Math.min(parseInt(limit) || 10, 100);
    const sortOrder = direction === 'up' ? 1 : -1;

    if (lastID && mongoose.Types.ObjectId.isValid(lastID)) {
      filter._id = {
        [direction === 'up' ? '$gt' : '$lt']: new mongoose.Types.ObjectId(lastID),
      };
      console.log(`→ Pagination: _id ${direction === 'up' ? '>' : '<'} ${lastID}`);
    }

    /* ---------- QUERY ---------- */
    const AlbumModel = getAlbumModel(req.dbName);
    const ArtistModel = getArtistModel(req.dbName);

    const albums = await AlbumModel.find(filter).sort({ _id: sortOrder }).limit(chunkLimit).lean();

    /* ---------- HYDRATION ---------- */
    const formatted = await Promise.all(
      albums.map(async (album) => {
        const artist = await ArtistModel.findOne({ UserID: album.AlbumUserID })
          .select('Name')
          .lean();

        return {
          ...album,
          AlbumID: album._id.toString(),
          AlbumCategory: {
            category: sanitizers.insertSpacesBetweenLowerUpper(album.AlbumCategory.category),
            subcategory: sanitizers.insertSpacesBetweenLowerUpper(album.AlbumCategory.subcategory),
          },
          AlbumArtist: artist?.Name || null,
        };
      }),
    );
    return res.status(200).json({ Albums: formatted });
  } catch (err) {
    console.error('❌ Album chunk failed:', err);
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

    const ArtistModel = getArtistModel(req.dbName);
    const artist = await ArtistModel.findOne({ UserID: updated.AlbumUserID }).select('Name').lean();

    return res.status(200).json({
      message: 'Album updated',
      Album: {
        ...updated,
        AlbumID: updated._id.toString(),
        AlbumCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(updated.AlbumCategory.category),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(updated.AlbumCategory.subcategory),
        },
        AlbumArtist: artist.Name,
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

/* =========================================================
   UPLOAD IMAGE
   ========================================================= */
const COVER_DIR = '/srv/cerberus/api/public/cover';

const uploadCover = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Cover not uploaded',
    });
  }

  const fileInfo = {
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    filename: req.file.filename,
    size: req.file.size,
  };

  console.log(fileInfo);

  return res.status(201).json({
    success: true,
    message: 'Cover uploaded successfully',
    file: fileInfo,
  });
};

/* =========================================================
   DELETE ABANNER
   ========================================================= */
async function deleteCover(req, res) {
  const filename = req.params.filename.toString();
  const filePath = path.join(COVER_DIR, filename);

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
}

module.exports = {
  newAlbum,
  getAlbum,
  getAlbumChunk,
  putAlbum,
  patchAlbum,
  deleteAlbum,
  uploadCover,
  deleteCover,
};
