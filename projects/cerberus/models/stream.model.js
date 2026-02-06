const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const StreamSchema = new Schema({
  StreamUserID: {
    type: Schema.Types.ObjectId,
    ref: 'UserModel',
    required: true
  },
  StreamTitle: {
    type: String,
    required: [true, `Stream requires title.`],
    trim: true,
    validate: {
        validator: function(v) {
            return /^[a-zA-Z0-9-;?!' ]+$/.test(v);
        },
        message: props => `Stream title shouldn't include special characters.`
    }
  },
  StreamDate: {
    type: Date,
    default: Date.now,
    immutable: true
  },
  StreamAccessTier: {
    type: Number,
    required: true,
    min: [0, 'User Access Tier must be minimum 0.'],
    max: [6, 'User Access Tier must be maximum 6.']
  },
  StreamCategory: { 
    type: String, 
    required: true,
  },
  StreamSubcategory: { 
    type: String, 
    required: true,
  },
  StreamHashtags: {
    type: [String],
    required: true,
    validate: {
      validator: arr =>
        Array.isArray(arr) &&
        arr.length <= 10 &&
        arr.every(tag => typeof tag === 'string' && tag.length <= 30 && /^#[a-zA-Z0-9]{1,29}$/.test(tag)),
      message: 'Each hashtag must be an alphanumeric string under 30 chars.'
    }
  },
  StreamURL: {
    type: String,
    required: [true, `Stream requires title.`],
    trim: true,
    validate: {
        validator: function(v) {
            return /^[a-zA-Z0-9-;?!' ]+$/.test(v);
        },
        message: props => `Stream title shouldn't include special characters.`
    }
  },
  StreamVisibility: {
    type: Boolean,
    required: false,
    unique: false,
    default: true
  }
});

const getStreamModel = (dbName) => {
  const { getConnection } = require('../db');
  const connection = getConnection(dbName);
  return connection.model('StreamModel', StreamSchema);
};

module.exports = getStreamModel;