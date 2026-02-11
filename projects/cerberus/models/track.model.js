const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const TrackSchema = new Schema({
  TrackUserID: {
    type: Schema.Types.ObjectId,
    ref: 'UserModel',
    required: true,
    unique: false
  },
  TrackInfo: {
    type: String,
    required: true,
    trim: false,
    minlength: 0,
    maxlength: 3000,
    unique: false
  },
  TrackDate: {
    type: Date,
    default: Date.now,
    immutable: true,
    unique: false
  },
  TrackToThread: {
    type: Schema.Types.ObjectId,
    required: false,
    default: null
  },
  TrackToTrack: {
    type: Schema.Types.ObjectId,
    required: function () {
      return this.TrackToThread !== null;
    }
  },
  TrackVisibility: {
    type: Boolean,
    required: false,
    unique: false,
    default: true
  }
});

const getTrackModel = (dbName) => {
  const { getConnection } = require('../db');
  const connection = getConnection(dbName);
  return connection.model('TrackModel', TrackSchema);
};

module.exports = getTrackModel;