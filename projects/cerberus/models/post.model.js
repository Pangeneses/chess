const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const PostSchema = new Schema({
  PostUserID: {
    type: Schema.Types.ObjectId,
    ref: 'UserModel',
    required: true,
    unique: false
  },
  PostBody: {
    type: String,
    required: true,
    trim: false,
    minlength: 0,
    maxlength: 3000,
    unique: false
  },
  PostDate: {
    type: Date,
    default: Date.now,
    immutable: true,
    unique: false
  },
  PostToThread: {
    type: Schema.Types.ObjectId,
    required: false,
    default: null
  },
  PostToPost: {
    type: Schema.Types.ObjectId,
    required: function () {
      return this.PostToThread !== null;
    }
  },
  PostVisibility: {
    type: Boolean,
    required: false,
    unique: false,
    default: true
  }
});

const getPostModel = (dbName) => {
  const { getConnection } = require('../db');
  const connection = getConnection(dbName);
  return connection.model('PostModel', PostSchema);
};

module.exports = getPostModel;