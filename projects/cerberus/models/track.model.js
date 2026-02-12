const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const TrackSchema = new Schema({
  TrackUserID: {
    type: Schema.Types.ObjectId,
    ref: 'UserModel',
    required: true,
    unique: false,
  },
  TrackAlbumID: {
    type: Schema.Types.ObjectId,
    ref: 'AlbumModel',
    required: true,
    unique: false,
  },
  TrackTitle: {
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
  TrackInfo: {
    type: [String],
    required: true,
    validate: {
      validator: (arr) =>
        Array.isArray(arr) &&
        arr.every((tag) => typeof tag === 'string' && /^#[a-zA-Z0-9:,. ]{1,29}$/.test(tag)),
      message: 'Each hashtag must be an alphanumeric string.',
    },
  },
  TrackFilename: {
    type: String,
    required: [true, `Track requires filename.`],
    validate: {
      validator: function (v) {
        return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.mp4$/.test(v);
      },
      message: (props) => `Video filename must be a valid UUID.mkv format.`,
    },
  },
  TrackDate: {
    type: Date,
    default: Date.now,
    immutable: true,
    unique: false,
  },
  TrackVisibility: {
    type: Boolean,
    required: false,
    unique: false,
    default: true,
  },
});

const getTrackModel = (dbName) => {
  const { getConnection } = require('../db');
  const connection = getConnection(dbName);
  return connection.model('TrackModel', TrackSchema);
};

module.exports = getTrackModel;
