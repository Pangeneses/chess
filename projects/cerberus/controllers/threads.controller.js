const mongoose = require('mongoose');

const ThreadModel = require('../models/threads.model');
const PostModel = require('../models/post.model');
const sanitizers = require('../services/sanitizer.service');

const UserModel = mongoose.model('usermodels', new mongoose.Schema({
    Avatar: String,
    UserBio: String,
    UserName: String,
    FirstName: String,
    LastName: String,
    AddressOne: String,
    AddressTwo: String,
    City: String,
    Region: String,
    Post: String,
    Country: String,
    EMail: String,
    Cellphone: String,
    DateOfBirth: Date,
    Password: String,
    ReEnter: String,
    Role: String,
    CreatedDate: Date}));

const he = require('he');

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
      ThreadHashtags,
      ThreadVisibility
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(ThreadUserID)) {
      return res.status(400).json({ error: 'Valid ThreadUserID is required.' });
    }

    if (typeof ThreadAccess !== 'number' || ThreadAccess < 0 || ThreadAccess > 60) {
      return res.status(400).json({ error: 'ThreadAccess must be 0–60.' });
    }

    if (!ThreadTitle || typeof ThreadTitle !== 'string') {
      return res.status(400).json({ error: 'ThreadTitle is required.' });
    }

    const cleanedCategory = ThreadCategory.replace(/[\s_]/g, '');
    sanitizers.validateCategory(cleanedCategory);

    sanitizers.validateHashtags(ThreadHashtags || []);

    if (!ThreadBody || typeof ThreadBody !== 'string') {
      return res.status(400).json({ error: 'ThreadBody is required.' });
    }

    const cleanedBody = sanitizers.sanitizeBodyFull(ThreadBody);
    const charCount = he.decode(cleanedBody.replace(/<[^>]*>/g, '')).trim().length;

    if (charCount < 100 || charCount > 3000) {
      return res.status(400).json({
        error: 'ThreadPost must be 100–3000 characters.'
      });
    }

    const post = await new PostModel({
      PostUserID: ThreadUserID,
      PostBody: cleanedBody,
      PostDate: ThreadDate || Date.now(),
      PostToPost: null,
      PostToThread: null,
      PostVisibility: true
    }).save();

    const thread = await new ThreadModel({
      ThreadUserID,
      ThreadTitle,
      ThreadDate: ThreadDate || Date.now(),
      ThreadAccess,
      ThreadCategory: cleanedCategory,
      ThreadHashtags,
      ThreadPosts: [post._id],
      ThreadVisibility: ThreadVisibility ?? true
    }).save();

    post.PostToThread = thread._id;
    await post.save();

    return res.status(201).json({
      message: 'Thread created',
      Thread: {
        ...thread.toObject(),
        ThreadID: thread._id.toString(),
        ThreadCategory: sanitizers.insertSpacesBetweenLowerUpper(thread.ThreadCategory)
      }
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
    const thread = await ThreadModel.findById(id).lean();

    if (!thread) {
      return res.status(404).json({ error: 'Thread not found' });
    }

    return res.status(200).json({
      Thread: {
        ...thread,
        ThreadID: thread._id.toString(),
        ThreadCategory: sanitizers.insertSpacesBetweenLowerUpper(thread.ThreadCategory)
      }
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
      ThreadUserID,
      ThreadCategory,
      ThreadHashtags,
      ThreadFrom,
      ThreadTo
    } = req.query;

    const filter = {};

    if (mongoose.Types.ObjectId.isValid(ThreadUserID)) {
      filter.ThreadUserID = ThreadUserID;
    }

    if (ThreadCategory && ThreadCategory !== 'Unspecified') {
      filter.ThreadCategory = ThreadCategory.replace(/[\s_]/g, '');
    }

    if (typeof ThreadHashtags === 'string') {
      ThreadHashtags = [ThreadHashtags];
    }

    if (Array.isArray(ThreadHashtags) && ThreadHashtags.length) {
      filter.ThreadHashtags = { $in: ThreadHashtags };
    }

    if (ThreadFrom && ThreadTo) {
      filter.ThreadDate = {
        $gte: new Date(ThreadFrom),
        $lte: new Date(ThreadTo)
      };
    }

    const chunkLimit = Math.min(parseInt(limit) || 10, 100);
    const sortOrder = direction === 'up' ? 1 : -1;

    if (lastID && mongoose.Types.ObjectId.isValid(lastID)) {
      filter._id = {
        [direction === 'up' ? '$gt' : '$lt']: new mongoose.Types.ObjectId(lastID)
      };
    }

    const threads = await ThreadModel.find(filter)
      .sort({ _id: sortOrder })
      .limit(chunkLimit)
      .lean();

    const formatted = await Promise.all(
      threads.map(async t => {
        const firstPostID = t.ThreadPosts?.[0];

        let post = null;
        let user = null;

        if (firstPostID) {
          post = await PostModel.findById(firstPostID).lean();
          if (post?.PostUserID) {
            user = await UserModel.findById(post.PostUserID)
              .select('UserName Avatar')
              .lean();
          }
        }

        return {
          ...t,
          ThreadID: t._id.toString(),
          ThreadCategory: sanitizers.insertSpacesBetweenLowerUpper(t.ThreadCategory),
          ThreadBody: post?.PostBody ?? '',
          ThreadUserID: post?.PostUserID?.toString(),
          ThreadUserName: user?.UserName ?? 'Unknown',
          ThreadUserAvatar: user?.Avatar ?? null
        };
      })
    );

    return res.status(200).json({ Threads: formatted });

  } catch (err) {
    console.error('Thread chunk failed:', err);
    return res.status(500).json({ error: 'Failed to fetch thread chunk' });
  }
};

module.exports = {
  newThread,
  getThread,
  getThreadChunk
};
