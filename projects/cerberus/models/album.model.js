const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const AlbumSchema = new Schema({
  AlbumUserID: {
    type: Schema.Types.ObjectId,
    ref: 'UserModel',
    required: true,
  },
  AlbumBandName: {
    type: String,
    required: true,
    unique: false,
    minlength: 3,
    maxlength: 50,
    validate: {
      validator: function (v) {
        return /^[a-zA-Z0-9 ]+$/.test(v);
      },
      message: (props) => `Band name shouldn't include special characters.`,
    },
  },
  AlbumCover: {
    type: String,
    required: false,
    trim: true,
    validate: {
      validator: function (v) {
        return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg|png)$/i.test(v);
      },
      message: props => `ArticleJournalBanner must be a UUID with .webp, .jpg, or .png extension.`
    },
    default: "d741b779-9c57-472a-a983-5c1dcaef7426.webp"
  },
  AlbumTitle: {
    type: String,
    required: [true, `Album requires title.`],
    trim: true,
    validate: {
      validator: function (v) {
        return /^[a-zA-Z0-9-;?!' ]+$/.test(v);
      },
      message: (props) => `Album title shouldn't include special characters.`,
    },
  },
  AlbumCredits: {
    type: [String],
    required: true,
    validate: {
      validator: (arr) =>
        Array.isArray(arr) &&
        arr.every(
          (tag) => typeof tag === 'string' && /^#[a-zA-Z0-9:,. ]{1,29}$/.test(tag),
        ),
      message: 'Each hashtag must be an alphanumeric string.',
    },
  },
  AlbumTracks: {
    type: [Schema.Types.ObjectId],
    ref: 'TrackModel',
    required: true,
    validate: {
      validator: function (arr) {
        return Array.isArray(arr) && arr.length >= 1;
      },
      message: 'Album must be initialized with exactly one track.',
    },
  },
  AlbumDate: {
    type: Date,
    default: Date.now,
    immutable: true,
  },
  AlbumCategory: {
    type: String,
    required: true,
  },
  AlbumSubcategory: {
    type: String,
    required: true,
  },
  AlbumHashtags: {
    type: [String],
    required: true,
    validate: {
      validator: (arr) =>
        Array.isArray(arr) &&
        arr.length <= 10 &&
        arr.every(
          (tag) => typeof tag === 'string' && tag.length <= 30 && /^#[a-zA-Z0-9]{1,29}$/.test(tag),
        ),
      message: 'Each hashtag must be an alphanumeric string under 30 chars.',
    },
  },
  AlbumVisibility: {
    type: Boolean,
    required: false,
    unique: false,
    default: true,
  },
});

const getAlbumModel = (dbName) => {
  const { getConnection } = require('../db');
  const connection = getConnection(dbName);
  return connection.model('AlbumModel', AlbumSchema);
};

module.exports = getAlbumModel;
