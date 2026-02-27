const mongoose = require('mongoose');
const he = require('he');

const getUserModel = require('../models/user.model');
const getPostModel = require('../models/post.model');
const getThreadModel = require('../models/thread.model');

const sanitizers = require('../services/sanitizer.service');

/* =========================================================
   CREATE NEW THREAD (with first post)
   ========================================================= */
const newThread = async (req, res) => {
  try {
    const {
      ThreadUserID,
      ThreadTitle,
      ThreadBody,
      ThreadDate,
      ThreadAccess,
      ThreadCategory,
      ThreadSubcategory,
      ThreadHashtags,
      ThreadVisibility,
    } = req.body;

    /* ---------- validation ---------- */

    if (!ThreadUserID || !mongoose.Types.ObjectId.isValid(ThreadUserID)) {
      return res.status(400).json({ error: 'Valid ThreadUserID is required.' });
    }

    if (!ThreadTitle || typeof ThreadTitle !== 'string') {
      return res.status(400).json({ error: 'ThreadTitle is required.' });
    }

    if (typeof ThreadAccess !== 'number' || ThreadAccess < 0 || ThreadAccess > 60) {
      return res.status(400).json({ error: 'ThreadAccess must be 0 - 60.' });
    }

    const cleanedCategory = ThreadCategory.category.replace(/[\s_]/g, '');
    sanitizers.validateCategory(cleanedCategory);

    const cleanedSubcategory = ThreadCategory.subcategory.replace(/[\s_]/g, '');
    sanitizers.validateCategory(cleanedSubcategory);

    sanitizers.validateHashtags(ThreadHashtags || []);

    if (!ThreadBody || typeof ThreadBody !== 'string') {
      return res.status(400).json({ error: 'ThreadBody is required.' });
    }

    const sanitizedBody = sanitizers.sanitizeBodyFull(ThreadBody);
    const cleanedBody = sanitizedBody.html;
    const charCount = he.decode(sanitizedBody.text).trim().length;

    if (charCount < 100 || charCount > 3000) {
      return res.status(400).json({
        error: 'ThreadPost must be 100 - 3000 characters.',
      });
    }

    /* ---------- create first post ---------- */

    const PostModel = getPostModel(req.dbName);

    const post = await new PostModel({
      PostUserID: ThreadUserID,
      PostBody: cleanedBody,
      PostDate: ThreadDate || Date.now(),
      PostToPost: null,
      PostToThread: null,
      PostVisibility: true,
    }).save();

    /* ---------- create thread ---------- */

    const ThreadModel = getThreadModel(req.dbName);

    const thread = await new ThreadModel({
      ThreadUserID,
      ThreadTitle,
      ThreadDate: ThreadDate || Date.now(),
      ThreadAccess,
      ThreadCategory: cleanedCategory,
      ThreadSubcategory: cleanedSubcategory,
      ThreadHashtags,
      ThreadPosts: [post._id],
      ThreadVisibility: ThreadVisibility ?? true,
    }).save();

    post.PostToThread = thread._id;
    await post.save();

    return res.status(201).json({
      message: 'Thread created',
      Thread: {
        ...thread.toObject(),
        ThreadID: thread._id.toString(),
        ThreadCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(thread.ThreadCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(thread.ThreadSubcategory),
        },
      },
    });
  } catch (err) {
    console.error('Create thread failed:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/* =========================================================
   GET SINGLE THREAD
   ========================================================= */
const getThread = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid Thread ID' });
  }

  try {
    const ThreadModel = getThreadModel(req.dbName);

    const thread = await ThreadModel.findById(id).lean();

    if (!thread) {
      return res.status(404).json({ error: 'Thread not found' });
    }

    return res.status(200).json({
      Thread: {
        ...thread,
        ThreadID: thread._id.toString(),
        ThreadCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(thread.ThreadCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(thread.ThreadSubcategory),
        },
      },
    });
  } catch (err) {
    console.error('Fetch thread failed:', err);
    return res.status(500).json({ error: 'Failed to fetch thread' });
  }
};

/* =========================================================
   GET THREAD CHUNK
   ========================================================= */
const getThreadChunk = async (req, res) => {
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

    /* ---------- optional filters ---------- */

    if (mongoose.Types.ObjectId.isValid(FilterUserID)) {
      filter.ThreadUserID = new mongoose.Types.ObjectId(FilterUserID);
    }

    if (FilterCategory) {
      filter.ThreadCategory = FilterCategory.replace(/[\s_]/g, '');
    }

    if (FilterSubcategory) {
      filter.ThreadSubcategory = FilterSubcategory.replace(/[\s_]/g, '');
    }

    if (typeof FilterHashtag === 'string') {
      FilterHashtag = [FilterHashtag];
    }

    if (Array.isArray(FilterHashtag) && FilterHashtag.length) {
      filter.ThreadHashtags = { $in: FilterHashtag };
    }

    if (FilterFrom && FilterTo) {
      filter.ThreadDate = {
        $gte: new Date(FilterFrom),
        $lte: new Date(FilterTo),
      };
    }

    /* ---------- cursor logic ---------- */

    const chunkLimit = Math.min(parseInt(limit) || 10, 100);
    const sortOrder = direction === 'up' ? 1 : -1;

    if (lastID && mongoose.Types.ObjectId.isValid(lastID)) {
      filter._id = {
        [direction === 'up' ? '$gt' : '$lt']: new mongoose.Types.ObjectId(lastID),
      };
    }

    /* ---------- query ---------- */

    const ThreadModel = getThreadModel(req.dbName);

    const threads = await ThreadModel.find(filter)
      .sort({ _id: sortOrder })
      .limit(chunkLimit)
      .lean();

    /* ---------- hydrate with first post + user ---------- */

    const formatted = await Promise.all(
      threads.map(async (t) => {
        const firstPostID = t.ThreadPosts?.[0];

        let post = null;
        let user = null;

        if (firstPostID) {
          const PostModel = getPostModel(req.dbName);
          post = await PostModel.findById(firstPostID).lean();

          if (post?.PostUserID) {
            const UserModel = getUserModel(req.dbName);
            user = await UserModel.findById(post.PostUserID)
              .select('Username Avatar')
              .lean();
          }
        }

        return {
          ...t,
          ThreadID: t._id.toString(),
          ThreadCategory: {
            category: sanitizers.insertSpacesBetweenLowerUpper(t.ThreadCategory),
            subcategory: sanitizers.insertSpacesBetweenLowerUpper(t.ThreadSubcategory),
          },
          ThreadBody: post?.PostBody ?? '',
          ThreadUserID: post?.PostUserID?.toString(),
          ThreadUsername: user?.Username ?? 'Unknown',
          ThreadAvatar: user?.Avatar ?? null,
        };
      })
    );

    return res.status(200).json({ Threads: formatted });
  } catch (err) {
    console.error('Thread chunk failed:', err);
    return res.status(500).json({ error: 'Failed to fetch thread chunk' });
  }
};

/* =========================================================
   UPDATE / PATCH THREAD
   ========================================================= */
const updateThreadInternal = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid Thread ID' });
  }

  try {
    const updates = { ...req.body };

    /* ---------- validation ---------- */

    if (updates.ThreadTitle !== undefined) {
      if (!updates.ThreadTitle || typeof updates.ThreadTitle !== 'string') {
        return res.status(400).json({ error: 'ThreadTitle is required.' });
      }
    }

    if (updates.ThreadAccess !== undefined) {
      if (typeof updates.ThreadAccess !== 'number' || updates.ThreadAccess < 0 || updates.ThreadAccess > 60) {
        return res.status(400).json({ error: 'ThreadAccess must be 0 - 60.' });
      }
    }

    if (updates.ThreadCategory) {
      updates.ThreadCategory = updates.ThreadCategory.replace(/[\s_]/g, '');
      sanitizers.validateCategory(updates.ThreadCategory);

      updates.ThreadSubcategory = updates.ThreadSubcategory.replace(/[\s_]/g, '');
      sanitizers.validateCategory(updates.ThreadSubcategory);
    }

    if (updates.ThreadHashtags) {
      sanitizers.validateHashtags(updates.ThreadHashtags);
    }

    /* ---------- apply update ---------- */

    const ThreadModel = getThreadModel(req.dbName);

    const updated = await ThreadModel.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).lean();

    if (!updated) {
      return res.status(404).json({ error: 'Thread not found' });
    }

    return res.status(200).json({
      message: 'Thread updated',
      Thread: {
        ...updated,
        ThreadID: updated._id.toString(),
        ThreadCategory: {
          category: sanitizers.insertSpacesBetweenLowerUpper(updated.ThreadCategory),
          subcategory: sanitizers.insertSpacesBetweenLowerUpper(updated.ThreadSubcategory),
        },
      },
    });
  } catch (err) {
    console.error('Update thread failed:', err);
    return res.status(500).json({ error: 'Failed to update thread' });
  }
};

const putThread = updateThreadInternal;
const patchThread = updateThreadInternal;

/* =========================================================
   DELETE THREAD
   ========================================================= */
const deleteThread = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid Thread ID' });
  }

  try {
    const ThreadModel = getThreadModel(req.dbName);

    const deleted = await ThreadModel.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ error: 'Thread not found' });
    }

    return res.status(200).json({ message: 'Thread deleted successfully' });
  } catch (err) {
    console.error('Delete thread failed:', err);
    return res.status(500).json({ error: 'Failed to delete thread' });
  }
};

module.exports = {
  newThread,
  getThread,
  getThreadChunk,
  putThread,
  patchThread,
  deleteThread,
};
