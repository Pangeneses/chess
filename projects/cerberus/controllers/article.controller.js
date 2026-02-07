const mongoose = require('mongoose');
const path = require('path');

const getUserModel = require('../models/user.model');
const getArticleModel = require('../models/article.model');
const getJournalModel = require('../models/journal.model');

const sanitizers = require('../services/sanitizer.service');

const he = require('he');

/* =========================================================
   CREATE ARTICLE
   ========================================================= */
const newArticle = async (req, res) => {
  try {
    const {
      ArticleUserID,
      ArticleTitle,
      ArticleBody,
      ArticleCategory,
      ArticleSubcategory,
      ArticleHashtags,
      ArticleVisibility,
    } = req.body;

    if (!ArticleUserID || !mongoose.Types.ObjectId.isValid(ArticleUserID)) {
      return res.status(400).json({ error: 'Invalid User ID.' });
    }

    const UserModel = getUserModel(req.dbName);
    const user = await UserModel.findById(ArticleUserID).select('Username').lean();

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    sanitizers.validateHashtags(ArticleHashtags || []);

    const cleanedCategory = ArticleCategory.replace(/[\s_]/g, '');
    sanitizers.validateCategory(cleanedCategory);

    const cleanedSubcategory = ArticleSubcategory.replace(/[\s_]/g, '');
    sanitizers.validateCategory(cleanedSubcategory);

    const cleanedBody = sanitizers.sanitizeBodyFull(ArticleBody);
    const charCount = he.decode(cleanedBody.replace(/<[^>]*>/g, '')).trim().length;

    if (charCount < 500) {
      return res.status(400).json({ error: 'Article must be at least 500 characters.' });
    }

    const ArticleModel = getArticleModel(req.dbName);
    const article = await new ArticleModel({
      ArticleUserID: new mongoose.Types.ObjectId(ArticleUserID),
      ArticleTitle,
      ArticleBody: cleanedBody,
      ArticleCategory: cleanedCategory,
      ArticleSubcategory: cleanedSubcategory,
      ArticleHashtags,
      ArticleVisibility,
    }).save();

    return res.status(201).json({
      message: 'Article created',
      Article: {
        ...article.toObject(),
        ArticleID: article._id.toString(),
        ArticleCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(article.ArticleCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(article.ArticleSubcategory),
        },
        ArticleUsername: user.Username,
      },
    });
  } catch (err) {
    console.error('Create article failed:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/* =========================================================
   GET SINGLE ARTICLE
   ========================================================= */
const getArticle = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid Article ID' });
  }

  try {
    const ArticleModel = getArticleModel(req.dbName);

    const article = await ArticleModel.findById(req.params.id);

    if (!article) {
      return res.status(404).json({ error: 'Article not found' });
    }

    const UserModel = getUserModel(req.dbName);

    const user = await UserModel.findById(article.ArticleUserID).select('Username').lean();

    const JournalModel = getJournalModel(req.dbName);

    const journal = await JournalModel.findOne({ UserID: article.ArticleUserID })
      .select('JournalDesc JournalBanner')
      .lean();

    console.log(journal?.JournalBanner);

    return res.status(200).json({
      Article: {
        ...article,
        ArticleID: article._id.toString(),
        ArticleCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(article.ArticleCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(article.ArticleSubcategory),
        },
        ArticleUsername: user?.Username,
        ArticleJournalDesc: journal?.JournalDesc,
        ArticleJournalBanner: journal?.JournalBanner,
      },
    });
  } catch (err) {
    console.error('Fetch article failed:', err);
    return res.status(500).json({ error: 'Failed to fetch article' });
  }
};

/* =========================================================
   GET ARTICLE CHUNK
   ========================================================= */
const getArticleChunk = async (req, res) => {
  try {
    let {
      limit,
      lastID,
      direction = 'down',
      FilterUserID,
      FilterCategory,
      FilterSubcategory,
      FilterHashtag,
      FilterFrom,
      FilterTo,
    } = req.query;

    const filter = {};

    if (typeof FilterUserID === 'string' && mongoose.Types.ObjectId.isValid(FilterUserID)) {
      filter.ArticleUserID = new mongoose.Types.ObjectId(FilterUserID);
    }

    if (
      typeof FilterCategory === 'string' &&
      FilterCategory.trim() &&
      FilterCategory !== 'Unspecified'
    ) {
      filter.ArticleCategory = FilterCategory.replace(/[\s_]/g, '');
    }

    if (
      typeof FilterSubcategory === 'string' &&
      FilterSubcategory.trim() &&
      FilterSubcategory !== 'Unspecified'
    ) {
      filter.ArticleSubcategory = FilterSubcategory.replace(/[\s_]/g, '');
    }

    if (typeof FilterHashtag === 'string') {
      FilterHashtag = [FilterHashtag];
    }

    if (Array.isArray(FilterHashtag) && FilterHashtag.length) {
      filter.ArticleHashtags = { $in: FilterHashtag };
    }

    if (FilterFrom && FilterTo) {
      filter.ArticleDate = {
        $gte: new Date(FilterFrom),
        $lte: new Date(FilterTo),
      };
    }

    const chunkLimit = Math.min(parseInt(limit) || 10, 100);
    const sortOrder = direction === 'up' ? 1 : -1;

    if (lastID && mongoose.Types.ObjectId.isValid(lastID)) {
      filter._id = {
        [direction === 'up' ? '$gt' : '$lt']: new mongoose.Types.ObjectId(lastID),
      };
    }

    const ArticleModel = getArticleModel(req.dbName);
    const articles = await ArticleModel.find(filter)
      .sort({ _id: sortOrder })
      .limit(chunkLimit)
      .lean();

    const userIds = [...new Set(articles.map((a) => a.ArticleUserID.toString()))];
    const UserModel = getUserModel(req.dbName);
    const users = await UserModel.find({ _id: { $in: userIds } })
      .select('Username')
      .lean();

    const userMap = Object.fromEntries(users.map((u) => [u._id.toString(), u]));

    const JournalModel = getJournalModel(req.dbName);
    const journals = await JournalModel.find({ UserID: { $in: userIds } })
      .select('UserID JournalDesc JournalBanner')
      .lean();

    const journalMap = Object.fromEntries(journals.map((j) => [j.UserID.toString(), j]));

    return res.status(200).json({
      Articles: articles.map((a) => ({
        ...a,
        ArticleID: a._id.toString(),
        ArticleCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(article.ArticleCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(article.ArticleSubcategory),
        },
        ArticleUsername: userMap[a.ArticleUserID.toString()]?.Username,
        ArticleJournalDesc: journalMap[a.ArticleUserID.toString()]?.JournalDesc,
        ArticleJournalBanner: journalMap[a.ArticleUserID.toString()]?.JournalBanner,
      })),
    });
  } catch (err) {
    console.error('Chunk fetch failed:', err);
    return res.status(500).json({ error: 'Failed to fetch article chunk' });
  }
};

/* =========================================================
   UPDATE / PATCH
   ========================================================= */
const updateArticleInternal = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid article ID' });
  }

  try {
    const updates = { ...req.body };

    sanitizers.validateHashtags(updates.ArticleHashtags || []);

    if (updates.ArticleCategory) {
      sanitizers.validateCategory(updates.ArticleCategory);
    }

    if (updates.ArticleSubcategory) {
      sanitizers.validateCategory(updates.ArticleSubcategory);
    }

    if (updates.ArticleJournalBanner) {
      sanitizers.validateImageFilename(updates.ArticleJournalBanner);
    }

    if (updates.ArticleBody) {
      const cleaned = sanitizers.sanitizeBodyFull(updates.ArticleBody);
      const len = he.decode(cleaned.replace(/<[^>]*>/g, '')).trim().length;
      if (len < 500) {
        return res.status(400).json({ error: 'Article must be at least 500 characters.' });
      }
      updates.ArticleBody = cleaned;
    }

    const ArticleModel = getArticleModel(req.dbName);

    const updated = await ArticleModel.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ error: 'Article not found' });
    }

    const UserModel = getUserModel(req.dbName);

    const user = await UserModel.findById(updated.ArticleUserID).select('Username').lean();

    const journal = await JournalModel.findOne({ UserID: updated.ArticleUserID })
      .select('UserID JournalDesc JournalBanner')
      .lean();

    return res.status(200).json({
      message: 'Article updated',
      Article: {
        ...updated.toObject(),
        ArticleID: updated._id.toString(),
        ArticleCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(article.ArticleCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(article.ArticleSubcategory),
        },
        ArticleUsername: user?.Username,
        ArticleJournalDesc: journal?.JournalDesc,
        ArticleJournalBanner: journal?.JournalBanner,
      },
    });
  } catch (err) {
    console.error('Update failed:', err);
    return res.status(500).json({ error: 'Failed to update article' });
  }
};

const putArticle = updateArticleInternal;
const patchArticle = updateArticleInternal;

/* =========================================================
   DELETE
   ========================================================= */
const deleteArticle = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid article ID' });
  }

  try {
    const ArticleModel = getArticleModel(req.dbName);

    const deleted = await ArticleModel.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ error: 'Article not found' });
    }

    return res.status(200).json({ message: 'Article deleted successfully' });
  } catch (err) {
    console.error('Delete failed:', err);
    return res.status(500).json({ error: 'Failed to delete article' });
  }
};

module.exports = {
  newArticle,
  getArticle,
  getArticleChunk,
  putArticle,
  patchArticle,
  deleteArticle,
};
