const mongoose = require('mongoose');
const path = require('path');

const ArticleModel = require('../models/articles.model');
const sanitizers = require('../services/sanitizer.service');

const UserModel = require( process.env.DUALITY_USER_MODEL_PATH );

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
      ArticleImage,
      ArticleCategory,
      ArticleHashtags,
      ArticleVisibility
    } = req.body;

    if (!ArticleUserID || !mongoose.Types.ObjectId.isValid(ArticleUserID)) {
      return res.status(400).json({ error: 'Invalid User ID.' });
    }

    const user = await UserModel.findById(ArticleUserID)
      .select('UserName FirstName LastName')
      .lean();

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    sanitizers.validateHashtags(ArticleHashtags || []);

    const cleanedCategory = ArticleCategory.replace(/[\s_]/g, '');
    sanitizers.validateCategory(cleanedCategory);

    sanitizers.validateImageFilename(ArticleImage);

    const cleanedBody = sanitizers.sanitizeBodyFull(ArticleBody);
    const charCount = he.decode(cleanedBody.replace(/<[^>]*>/g, '')).trim().length;

    if (charCount < 500) {
      return res.status(400).json({ error: 'Article must be at least 500 characters.' });
    }

    const article = await new ArticleModel({
      ArticleUserID: new mongoose.Types.ObjectId(ArticleUserID),
      ArticleTitle,
      ArticleBody: cleanedBody,
      ArticleImage,
      ArticleCategory: cleanedCategory,
      ArticleHashtags,
      ArticleVisibility
    }).save();

    return res.status(201).json({
      message: 'Article created',
      Article: {
        ...article.toObject(),
        ArticleID: article._id.toString(),
        ArticleCategory: sanitizers.insertSpacesBetweenLowerUpper(article.ArticleCategory),
        ArticleUserName: user.UserName,
        ArticleFirst: user.FirstName,
        ArticleLast: user.LastName
      }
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
    const article = await ArticleModel.findById(id).lean();

    if (!article) {
      return res.status(404).json({ error: 'Article not found' });
    }

    return res.status(200).json({
      Article: {
        ...article,
        ArticleID: article._id.toString(),
        ArticleCategory: sanitizers.insertSpacesBetweenLowerUpper(article.ArticleCategory)
      }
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
      ArticleUserID,
      ArticleCategory,
      ArticleHashtags,
      ArticleFrom,
      ArticleTo
    } = req.query;

    const filter = {};

    if (typeof ArticleUserID === 'string' && mongoose.Types.ObjectId.isValid(ArticleUserID)) {
      filter.ArticleUserID = new mongoose.Types.ObjectId(ArticleUserID);
    }

    if (typeof ArticleCategory === 'string' && ArticleCategory.trim() && ArticleCategory !== 'Unspecified') {
      filter.ArticleCategory = ArticleCategory.replace(/[\s_]/g, '');
    }

    if (typeof ArticleHashtags === 'string') {
      ArticleHashtags = [ArticleHashtags];
    }

    if (Array.isArray(ArticleHashtags) && ArticleHashtags.length) {
      filter.ArticleHashtags = { $in: ArticleHashtags };
    }

    if (ArticleFrom && ArticleTo) {
      filter.ArticleDate = {
        $gte: new Date(ArticleFrom),
        $lte: new Date(ArticleTo)
      };
    }

    const chunkLimit = Math.min(parseInt(limit) || 10, 100);
    const sortOrder = direction === 'up' ? 1 : -1;

    if (lastID && mongoose.Types.ObjectId.isValid(lastID)) {
      filter._id = { [direction === 'up' ? '$gt' : '$lt']: new mongoose.Types.ObjectId(lastID) };
    }

    const articles = await ArticleModel.find(filter)
      .sort({ _id: sortOrder })
      .limit(chunkLimit)
      .lean();

    return res.status(200).json({
      Articles: articles.map(a => ({
        ...a,
        ArticleID: a._id.toString(),
        ArticleCategory: sanitizers.insertSpacesBetweenLowerUpper(a.ArticleCategory)
      }))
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

    if (updates.ArticleImage) {
      sanitizers.validateImageFilename(updates.ArticleImage);
    }

    if (updates.ArticleBody) {
      const cleaned = sanitizers.sanitizeBodyFull(updates.ArticleBody);
      const len = he.decode(cleaned.replace(/<[^>]*>/g, '')).trim().length;
      if (len < 500) {
        return res.status(400).json({ error: 'Article must be at least 500 characters.' });
      }
      updates.ArticleBody = cleaned;
    }

    const updated = await ArticleModel.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true
    });

    if (!updated) {
      return res.status(404).json({ error: 'Article not found' });
    }

    return res.status(200).json({
      message: 'Article updated',
      Article: {
        ...updated.toObject(),
        ArticleID: updated._id.toString(),
        ArticleCategory: sanitizers.insertSpacesBetweenLowerUpper(updated.ArticleCategory)
      }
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

  const deleted = await ArticleModel.findByIdAndDelete(id);

  if (!deleted) {
    return res.status(404).json({ error: 'Article not found' });
  }

  return res.status(200).json({ message: 'Article deleted successfully' });
};

module.exports = {
  newArticle,
  getArticle,
  getArticleChunk,
  putArticle,
  patchArticle,
  deleteArticle
};