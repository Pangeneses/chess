const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const ArtistSchema = new Schema({
  UserID: {
    type: Schema.Types.ObjectId,
    ref: 'UserModel',
    required: true
  },
  NamedNodeMap: {
    type: String,
    required: [true, `Artist name required.`],
    trim: true,
    validate: {
      validator: function (v) {
        return /^[a-zA-Z0-9- ]+$/.test(v);
      },
      message: props => `Artist name required.`
    },
  },
  About: {
    type: String,
    required: [true, `About artist required.`],
    trim: true,
    validate: {
      validator: function (v) {
        return /^[a-zA-Z0-9.,-;?!' ]+$/.test(v);
      },
      message: props => `About artist includes special characters.`
    }
  },
  ABanner: {
    type: String,
    required: [true, `Artist avatar required.`],
    trim: true,
    validate: {
      validator: function (v) {
        return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg|png)$/i.test(v);
      },
      message: props => `ABanner must be a UUID with .png, .webp or .jpg extension.`
    },
    default: "25f13215-abe6-499b-8507-4b38b0b8ca11.webp"
  },
  Location: {
    type: String,
    required: [true, `Artist avatar required.`],
    trim: true,
    validate: {
      validator: function (v) {
        return /^[a-zA-Z0-9-;, ]+$/.test(v);
      },
      message: props => `Artist location required.`
    },
  },
  ArtistDate: {
    type: Date,
    default: Date.now,
    immutable: true
  }
});

const getArtistModel = (dbName) => {
  const { getConnection } = require('../db');
  const connection = getConnection(dbName);
  return connection.model('ArtistModel', ArtistSchema);
};

module.exports = getArtistModel;