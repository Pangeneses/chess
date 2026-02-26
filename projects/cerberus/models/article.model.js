const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const ArticleSchema = new Schema({
  ArticleUserID: {
    type: Schema.Types.ObjectId,
    ref: 'UserModel',
    required: true,
  },
  ArticleTitle: {
    type: String,
    required: [true, `Article requires title.`],
    trim: true,
    validate: {
      validator: function (v) {
        // Allows: letters, numbers, spaces, and common punctuation
        // Excludes: < > { } [ ] \ | ` (problematic for HTML/security)
        return /^[a-zA-Z0-9\s.,;:!?'"()\-–—&@#$%*+=/_~]+$/.test(v);
      },
      message: (props) => `Article title contains invalid characters.`,
    },
  },
  ArticleBody: {
    type: String,
    required: [true, `Article requires content.`],
    trim: true,
    validate: {
      validator: function (v) {
        if (!v || v.length < 500) return false;
      },
      message: (props) =>
        `Article must be at least 500 characters and must not contain XML, JavaScript, or HTML tags.`,
    },
  },
  ArticleJournalBanner: {
    type: String,
    required: false,
    trim: true,
    validate: {
      validator: function (v) {
        return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg|jpeg|png)$/i.test(
          v,
        );
      },
      message: (props) =>
        `ArticleJournalBanner must be a UUID with .webp, .jpg, or .png extension.`,
    },
    default: 'd741b779-9c57-472a-a983-5c1dcaef7426.webp',
  },
  ArticleDate: {
    type: Date,
    default: Date.now,
    immutable: true,
  },
  ArticleCategory: {
    type: String,
    required: true,
  },
  ArticleSubcategory: {
    type: String,
    required: true,
  },
  ArticleHashtags: {
    type: [String],
    required: true,
    validate: {
      validator: (arr) =>
        Array.isArray(arr) &&
        arr.length <= 10 &&
        arr.every(
          (tag) => typeof tag === 'string' && tag.length <= 100 && /^#[a-zA-Z0-9]{1,29}$/.test(tag),
        ),
      message: 'Each hashtag must be an alphanumeric string under 100 chars.',
    },
  },
  ArticleVisibility: {
    type: Boolean,
    required: false,
    unique: false,
    default: true,
  },
});

const getArticleModel = (dbName) => {
  const { getConnection } = require('../db');
  const connection = getConnection(dbName);
  return connection.model('ArticleModel', ArticleSchema);
};

module.exports = getArticleModel;
