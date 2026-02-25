const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const { TrackSchema } = require('./track.model');

/* ---------------------------------------------
   Creator Credit Schema
--------------------------------------------- */
const CreatorCreditSchema = new Schema({
  _id: { type: Number, required: true },
  title: { type: String, required: true, trim: true },
  credit: { type: String, required: true, trim: true },
});

/* ---------------------------------------------
   Album Schema
--------------------------------------------- */
const AlbumSchema = new Schema({
  AlbumUserID: {
    type: Schema.Types.ObjectId,
    ref: 'UserModel',
    required: true,
  },

  AlbumCover: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: v =>
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg|jpeg|png)$/i.test(v),
      message: () =>
        `AlbumCover must be a UUID with .webp, .jpg, or .png extension.`,
    },
  },

  AlbumTitle: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: v => /^[a-zA-Z0-9-;?!' ]+$/.test(v),
      message: () => `Album title contains invalid characters.`,
    },
  },

  AlbumCredits: {
    type: [CreatorCreditSchema],
    required: true,
  },

  /* ---------------------------------------------
     EMBEDDED TRACKS (matches Track[])
  --------------------------------------------- */
  AlbumTracks: {
    type: [TrackSchema],
    required: true,
    validate: {
      validator: arr => Array.isArray(arr) && arr.length >= 1,
      message: () => `Album must contain at least one track.`,
    },
  },

  /* ---------------------------------------------
     CategoryFilter { category, subcategory }
  --------------------------------------------- */
  AlbumCategory: {
    category: { type: String, required: true },
    subcategory: { type: String, required: true },
  },

  AlbumHashtags: {
    type: [String],
    required: true,
    validate: {
      validator: arr =>
        Array.isArray(arr) &&
        arr.length <= 10 &&
        arr.every(tag => /^#[A-Za-z0-9]{1,29}$/.test(tag)),
      message: () => `Invalid hashtag format.`,
    },
  },

  AlbumDate: {
    type: Date,
    default: Date.now,
    immutable: true,
  },

  AlbumVisibility: {
    type: Boolean,
    default: true,
  },
});

const getAlbumModel = (dbName) => {
  const { getConnection } = require('../db');
  const connection = getConnection(dbName);
  return connection.model('AlbumModel', AlbumSchema);
};

module.exports = getAlbumModel;
