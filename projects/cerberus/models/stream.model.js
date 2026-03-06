const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const StreamSchema = new Schema({
  StreamUserID: {
    type: Schema.Types.ObjectId,
    ref: 'UserModel',
    required: [true, `Stream requires UserID.`],
  },
  StreamTitle: {
    type: String,
    required: [true, `Stream requires title.`],
    trim: true,
    validate: {
      validator: function (v) {
        return /^[a-zA-Z0-9-;?!'. ]+$/.test(v);
      },
      message: (props) => `Stream title shouldn't include special characters.`,
    },
  },
  StreamPlot: {
    type: String,
    required: [false],
  },
  StreamDate: {
    type: Date,
    default: Date.now,
    immutable: true,
  },
  StreamCategory: {
    type: String,
    required: [true, `Stream requires category.`],
  },
  StreamSubcategory: {
    type: String,
    required: [true, `Stream requires category.`],
  },
  StreamHashtags: {
    type: [String],
    required: false,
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
  isLive: {
    type: Boolean,
    default: true,
    required: true,
  },
  mediasoupStreamId: {
    type: String,
    required: true,
    unique: true,
    validate: {
      validator: function(v) {
        return typeof v === 'string' && v.length > 0;
      },
      message: 'Mediasoup stream ID is required',
    },
  },
  StreamEndedAt: {
    type: Date,
    required: false,
  },
  StreamFilename: {
    type: String,
    required: false, 
    validate: {
      validator: function (v) {
        if (!v) return true;
        return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp4|webm)$/i.test(v);
      },
      message: (props) => `Stream filename must be a valid UUID.(mp4|webm) format.`,
    },
  },
  dbOrigin: {
    type: String,
    required: true,
    unique: false
  },
  StreamVisibility: {
    type: Boolean,
    required: false,
    unique: false,
    default: true,
  },
});

StreamSchema.index({ isLive: 1, StreamDate: -1 });
StreamSchema.index({ mediasoupStreamId: 1 });
StreamSchema.index({ StreamUserID: 1, StreamDate: -1 });

const getStreamModel = (dbName) => {
  const { getConnection } = require('../db');
  const connection = getConnection(dbName);
  return connection.model('StreamModel', StreamSchema);
};

module.exports = getStreamModel;