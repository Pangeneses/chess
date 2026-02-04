const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const VideoSchema = new Schema({
  VideoUserID: {
    type: Schema.Types.ObjectId,
    ref: 'UserModel',
    required: [true, `Video requires UserID.`],
  },
  VideoTitle: {
    type: String,
    required: [true, `Video requires title.`],
    trim: true,
    validate: {
        validator: function(v) {
            return /^[a-zA-Z0-9-;?!' ]+$/.test(v);
        },
        message: props => `Video title shouldn't include special characters.`
    }
  },
  VideoDate: {
    type: Date,
    default: Date.now,
    immutable: true
  },
  VideoAccessTier: {
    type: Number,
    required: [true, `Video requires access tier.`],
    min: [0, 'User Access Tier must be minimum 0.'],
    max: [6, 'User Access Tier must be maximum 6.']
  },
  VideoCategory: { 
    type: String, 
    required: [true, `Video requires category.`],
  },
  VideoSubcategory: { 
    type: String, 
    required: [true, `Video requires category.`],
  },
  VideoHashtags: {
    type: [String],
    required: false,
    validate: {
      validator: arr =>
        Array.isArray(arr) &&
        arr.length <= 10 &&
        arr.every(tag => typeof tag === 'string' && tag.length <= 30 && /^#[a-zA-Z0-9]{1,29}$/.test(tag)),
      message: 'Each hashtag must be an alphanumeric string under 30 chars.'
    }
  },
  VideoFile: {
    type: String,
    required: [true, `Video requires filename.`],
    validate: {
        validator: function(v) {
            return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp4)$/.test(v);
        },
        message: props => `Video title shouldn't include special characters.`
    }
  },
  VideoVisibility: {
    type: Boolean,
    required: false,
    unique: false,
    default: true
  }
});

const getVideoModel = (dbName) => {
  const { getConnection } = require('../db');
  const connection = getConnection(dbName);
  return connection.model('VideoModel', VideoSchema);
};

module.exports = getVideoModel;