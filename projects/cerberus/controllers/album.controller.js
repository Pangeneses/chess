const mongoose = require('mongoose');
const path = require('path');

const fs = require('fs/promises');

const getUserModel = require('../models/user.model');
const getAlbumModel = require('../models/album.model');
const getTrackModel = require('../models/track.model').getTrackModel;

const getConnection = require('../db').getConnection;

const sanitizers = require('../services/sanitizer.service');

/* ========================================================= 
   CREATE NEW ALBUM (WITH ROLLBACK) 
   ========================================================= */
const newAlbum = async (req, res) => {
  const hord = getConnection('hord');
  const session = await hord.startSession();
  session.startTransaction();

  let uploadedTrackFiles = [];
  let uploadedCoverFile = null;

  try {
    const {
      AlbumUserID,
      AlbumTitle,
      AlbumCredits,
      AlbumCover,
      AlbumTracks,
      AlbumCategory,
      AlbumHashtags,
    } = req.body;

    if (!AlbumUserID || !mongoose.Types.ObjectId.isValid(AlbumUserID)) {
      return res.status(400).json({ error: 'Valid AlbumUserID is required.' });
    }

    const UserModel = getUserModel(req.dbName);

    const user = await UserModel.findById(AlbumUserID).select('Username').lean();

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    if (!AlbumTitle) {
      return res.status(400).json({ error: 'AlbumTitle is required.' });
    }

    if (!Array.isArray(AlbumCredits)) {
      return res.status(400).json({ error: 'AlbumCredits must be an array.' });
    }

    if (!Array.isArray(AlbumTracks) || AlbumTracks.length === 0) {
      return res.status(400).json({ error: 'Album must contain at least one track.' });
    }

    sanitizers.validateHashtags(AlbumHashtags || []);

    /* =========================================================
       TRACK CREATION
       ========================================================= */
    const TrackModel = getTrackModel(req.dbName);
    const embeddedTracks = [];

    for (const track of AlbumTracks) {
      if (!track.TrackFilename) {
        throw new Error(`Track ${track.TrackNumber} missing TrackFilename`);
      }

      uploadedTrackFiles.push(track.TrackFilename);

      const start = Date.now();

      const trackDoc = await TrackModel.create(
        [
          {
            TrackUserID: AlbumUserID,
            TrackAlbumID: null,
            TrackNumber: track.TrackNumber,
            TrackTitle: track.TrackTitle,
            TrackFilename: track.TrackFilename,
            TrackContainer: track.TrackContainer,
            TrackDate: track.TrackDate,
          },
        ],
        { session },
      );

      embeddedTracks.push(trackDoc[0].toObject());
    }

    /* =========================================================
       COVER FILE
       ========================================================= */
    if (!AlbumCover) {
      throw new Error('AlbumCover filename missing');
    }

    uploadedCoverFile = AlbumCover;

    /* =========================================================
       CREATE ALBUM DOCUMENT
       ========================================================= */
    const AlbumModel = getAlbumModel(req.dbName);

    const albumStart = Date.now();
    const album = await AlbumModel.create(
      [
        {
          AlbumUserID,
          AlbumCover,
          AlbumTitle,
          AlbumCredits,
          AlbumTracks: embeddedTracks,
          AlbumCategory: {
            category: AlbumCategory.category.replace(/[\s_]/g, ''),
            subcategory: AlbumCategory.subcategory.replace(/[\s_]/g, ''),
          },
          AlbumHashtags,
          AlbumVisibility: true,
        },
      ],
      { session },
    );

    /* =========================================================
       UPDATE TRACKS WITH ALBUM ID
       ========================================================= */
    const albumID = album[0]._id;

    const updateStart = Date.now();
    await TrackModel.updateMany(
      { _id: { $in: embeddedTracks.map((t) => t._id) } },
      { $set: { TrackAlbumID: albumID } },
      { session },
    );

    /* =========================================================
       COMMIT
       ========================================================= */
    await session.commitTransaction();
    session.endSession();

    return res.status(201).json({
      message: 'Album created',
      Album: {
        ...album[0].toObject(),
        AlbumID: albumID.toString(),
        AlbumUsername: user.Username,
      },
    });
  } catch (err) {
    console.error('\n❌ Create album failed:', err);

    console.log('[ROLLBACK] Aborting transaction…');
    await session.abortTransaction();
    session.endSession();

    console.log('[ROLLBACK] Deleting uploaded files…');
    try {
      for (const filename of uploadedTrackFiles) {
        console.log('Deleting track file:', filename);
        await deleteTrackFile(filename);
      }
      if (uploadedCoverFile) {
        console.log('Deleting cover file:', uploadedCoverFile);
        await deleteCoverFile(uploadedCoverFile);
      }
    } catch (rollbackErr) {
      console.error('❌ Rollback file deletion failed:', rollbackErr);
    }

    console.log('[ROLLBACK] Completed.');
    return res.status(500).json({ error: 'Album creation failed. Rolled back media files.' });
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

    return res.status(200).json({
      Album: {
        ...album,
        AlbumID: album._id.toString(),
        AlbumCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(album.AlbumCategory.category),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(album.AlbumCategory.subcategory),
        },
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
    res.setHeader('Content-Encoding', 'identity');
    console.log('\n================ GET ALBUM CHUNK ================');
    console.log('Timestamp:', new Date().toISOString());
    console.log('DB Origin:', req.dbName);
    console.log('Raw Query Params:', req.query);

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

    console.log('Final Mongo Filter:', JSON.stringify(filter, null, 2));
    console.log('Sort Order:', sortOrder);
    console.log('Limit:', chunkLimit);

    /* ---------- QUERY ---------- */
    const AlbumModel = getAlbumModel(req.dbName);
    console.log('Using AlbumModel from DB:', req.dbName);

    const albums = await AlbumModel.find(filter).sort({ _id: sortOrder }).limit(chunkLimit).lean();

    console.log(`→ Query returned ${albums.length} album(s)`);

    /* ---------- HYDRATION ---------- */
    const formatted = await Promise.all(
      albums.map(async (album) => {
        return {
          ...album,
          AlbumID: album._id.toString(),
          AlbumCategory: {
            category: sanitizers.insertSpacesBetweenLowerUpper(album.AlbumCategory.category),
            subcategory: sanitizers.insertSpacesBetweenLowerUpper(album.AlbumCategory.subcategory),
          },
        };
      }),
    );

    console.log('→ Sending response with', formatted.length, 'album(s)');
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

    return res.status(200).json({
      message: 'Album updated',
      Album: {
        ...updated,
        AlbumID: updated._id.toString(),
        AlbumCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(updated.AlbumCategory.category),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(updated.AlbumCategory.subcategory),
        },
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

/* ======================================================= */
const TRACK_DIR = '/srv/cerberus/public/track';
const COVER_DIR = '/srv/cerberus/public/cover';

const TRACK_FILE_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp3|wav|flac|ogg|m4a)$/i;

/* =========================================================
   UPLOAD TRACK FILE
   ========================================================= */
/* =========================================================
   UPLOAD TRACK FILE (WITH LOGGING)
   ========================================================= */
const uploadTrack = (req, res) => {
  console.log('\n========== TRACK UPLOAD REQUEST ==========');
  console.log('Timestamp:', new Date().toISOString());

  console.log('req.file:', req.file);
  console.log('req.body:', req.body);

  if (!req.file) {
    console.log('❌ No file received by multer');
    return res.status(400).json({ error: 'No file uploaded' });
  }

  console.log('✔ File received:', {
    filename: req.file.filename,
    mimetype: req.file.mimetype,
    size: req.file.size,
  });

  const publicURL = `https://pangeneses.com/public/track/${req.file.filename}`;

  console.log('✔ Upload success, returning response');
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
async function deleteTrack(filename) {
  const filePath = path.join(TRACK_DIR, filename);
  try {
    await fs.unlink(filePath);
  } catch (err) {
    if (err.code !== 'ENOENT') console.error('Track rollback delete failed:', err);
  }
}

const COVER_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg|jpeg|png)$/i;

/* =========================================================
   UPLOAD IMAGE
   ========================================================= */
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
async function deleteCover(filename) {
  const filePath = path.join(COVER_DIR, filename);
  try {
    await fs.unlink(filePath);
  } catch (err) {
    if (err.code !== 'ENOENT') console.error('Cover rollback delete failed:', err);
  }
}

module.exports = {
  newAlbum,
  getAlbum,
  getAlbumChunk,
  putAlbum,
  patchAlbum,
  deleteAlbum,
  uploadTrack,
  deleteTrack,
  uploadCover,
  deleteCover,
};
