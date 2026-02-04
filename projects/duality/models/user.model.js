const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    Avatar: {
      type: String,
      match: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|webp)$/i
    },

    UserBio: {
      type: String,
      match: /^[a-zA-Z0-9 .,!?'"()&%:;_\-\n\r]+$/
    },

    UserName: {
      type: String,
      required: true,
      unique: true,
      minlength: 3,
      maxlength: 50,
      match: /^[a-zA-Z0-9]+$/,
      index: true
    },

    FirstName: {
      type: String,
      minlength: 1,
      maxlength: 50,
      match: /^[a-zA-Z-]+$/
    },

    LastName: {
      type: String,
      minlength: 1,
      maxlength: 50,
      match: /^[a-zA-Z-]+$/
    },

    AddressOne: {
      type: String,
      maxlength: 200,
      match: /^[a-zA-Z0-9-. ]+$/
    },

    AddressTwo: {
      type: String,
      maxlength: 200,
      match: /^[a-zA-Z0-9-. ]+$/
    },

    City: {
      type: String,
      maxlength: 100,
      match: /^[a-zA-Z- ]+$/
    },

    Region: {
      type: String,
      maxlength: 100,
      match: /^[a-zA-Z- ]+$/
    },

    Post: {
      type: String,
      maxlength: 20,
      match: /^[a-zA-Z0-9 ]+$/
    },

    Country: {
      type: String,
      maxlength: 100,
      match: /^[a-zA-Z- ]+$/
    },

    EMail: {
      type: String,
      lowercase: true
    },

    Cellphone: {
      type: String,
      match: /^\+[0-9]{7,15}$/
    },

    DateOfBirth: {
      type: Date
    },

    Password: {
      type: String,
      required: true,
      minlength: 8,
      maxlength: 30
    },

    ReEnter: {
      type: String,
      minlength: 8,
      maxlength: 30
    },

    Role: {
      type: String,
      enum: [ 
        'Unauthorized',
        'Banned User',
        'Suspended User',
        'New User',
        'Active User',
        'Inactive User',
        'Creator',
        'Admin',
        'Baphomet',
      ],
      default: 'Unauthorized'
    },

    CreatedDate: {
      type: Date,
      default: Date.now
    }
  }
);

module.exports = mongoose.model('UserModel', UserSchema);
