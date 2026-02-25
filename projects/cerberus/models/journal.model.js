const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const JournalDescSchema = new Schema({
  UserID: {
    type: Schema.Types.ObjectId,
    ref: 'UserModel',
    required: true
  },
  JournalDesc: {
    type: String,
    required: [true, `Journal description required.`],
    trim: true,
    validate: {
      validator: function (v) {
        return /^[a-zA-Z0-9.,-;?!' ]+$/.test(v);
      },
      message: props => `Journal description includes special characters.`
    }
  },
  JournalBanner: {
    type: String,
    required: false,
    trim: true,
    validate: {
      validator: function (v) {
        return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg|jpeg|png)$/i.test(v);
      },
      message: props => `Journal banner must be a UUID with .png, .webp or .jpg extension.`
    },
    default: "d741b779-9c57-472a-a983-5c1dcaef7426.webp"
  },
  JournalDescDate: {
    type: Date,
    default: Date.now,
    immutable: true
  }
});

const getJournalModel = (dbName) => {
  const { getConnection } = require('../db');
  const connection = getConnection(dbName);
  return connection.model('JournalDescModel', JournalDescSchema);
};

module.exports = getJournalModel;