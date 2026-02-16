const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/* ---------------------------------------------
   Media Metadata Schema
--------------------------------------------- */
const MediaMetadataSchema = new Schema({
  video: {
    vcodec: { type: String, required: true },
    bitrate: { type: String, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
    fps: { type: Number, required: true },
  },
  audio: {
    acodec: { type: String, required: true },
    samplerate: { type: String, required: true },
    bitDepth: { type: String, required: true },
    channels: { type: Number, required: true },
  },
  duration: { type: String, required: true },
  container: { type: String, required: true },
});

/* ---------------------------------------------
   Track Schema
--------------------------------------------- */
const TrackSchema = new Schema({
  TrackUserID: {
    type: Schema.Types.ObjectId,
    ref: 'UserModel',
    required: true,
  },

  TrackAlbumID: {
    type: Schema.Types.ObjectId,
    ref: 'AlbumModel',
    required: false, // album assigns this later
  },

  TrackNumber: { type: Number, required: true },

  TrackTitle: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: v => /^[a-zA-Z0-9-;?!' ]+$/.test(v),
      message: () => `Track title contains invalid characters.`,
    },
  },

  TrackFilename: {
    type: String,
    required: true,
    validate: {
      validator: v =>
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp4|mkv)$/i.test(v),
      message: () => `TrackFilename must be a UUID with .mp4 or .mkv extension.`,
    },
  },

  TrackContainer: {
    type: MediaMetadataSchema,
    required: true,
  },

  TrackDate: {
    type: Date,
    default: Date.now,
    immutable: true,
  },

  TrackVisibility: {
    type: Boolean,
    default: true,
  },
});

/* ---------------------------------------------
   Export Model + Schema
--------------------------------------------- */
const getTrackModel = (dbName) => {
  const { getConnection } = require('../db');
  const connection = getConnection(dbName);
  return connection.model('TrackModel', TrackSchema);
};

module.exports = {
  getTrackModel,
  TrackSchema,
};
