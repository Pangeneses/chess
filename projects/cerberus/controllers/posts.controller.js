const mongoose = require('mongoose');
const path = require('path');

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
   CREATE NEW POST
   ========================================================= */
const newPost = async (req, res) => {
  try {
    const {
      PostUserID,
      PostBody,
      PostDate,
      PostThreadID
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(PostUserID)) {
      return res.status(400).json({ error: 'Valid PostUserID is required.' });
    }

    if (!mongoose.Types.ObjectId.isValid(PostThreadID)) {
      return res.status(400).json({ error: 'Valid PostThreadID is required.' });
    }

    if (!PostBody || typeof PostBody !== 'string') {
      return res.status(400).json({ error: 'PostBody must be a non-empty string.' });
    }

    const cleanedBody = sanitizers.sanitizeBodyFull(PostBody);
    const charCount = he
      .decode(cleanedBody.replace(/<[^>]*>/g, ''))
      .trim().length;

    if (charCount < 100 || charCount > 3000) {
      return res.status(400).json({
        error: 'ThreadPost must be 100–3000 characters.'
      });
    }

    const thread = await ThreadModel.findById(PostThreadID);

    if (!thread) {
      return res.status(404).json({ error: 'Thread not found.' });
    }

    const lastPostID =
      thread.ThreadPosts.length > 0
        ? thread.ThreadPosts[thread.ThreadPosts.length - 1]
        : null;

    const post = await new PostModel({
      PostUserID,
      PostBody: cleanedBody,
      PostDate: PostDate || Date.now(),
      PostToPost: lastPostID,
      PostToThread: PostThreadID,
      PostVisibility: true
    }).save();

    thread.ThreadPosts.push(post._id);
    await thread.save();

    return res.status(201).json({
      message: 'Post appended',
      Post: {
        ...post.toObject(),
        PostID: post._id.toString()
      }
    });

  } catch (err) {
    console.error('Create post failed:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/* =========================================================
   GET POST BATCH
   ========================================================= */
const getBatch = async (req, res) => {
  try {
    let { PostIDs } = req.query;

    if (!PostIDs) {
      return res.status(400).json({ error: 'Missing PostIDs parameter(s).' });
    }

    const ids = Array.isArray(PostIDs) ? PostIDs : [PostIDs];

    const invalid = ids.find(id => !mongoose.Types.ObjectId.isValid(id));
    if (invalid) {
      return res.status(400).json({ error: `Invalid PostID: ${invalid}` });
    }

    const posts = await PostModel.find({ _id: { $in: ids } }).lean();

    const enriched = await Promise.all(
      posts.map(async p => {
        const user = await UserModel.findById(p.PostUserID)
          .select('UserName Avatar')
          .lean();

        return {
          PostID: p._id.toString(),
          PostBody: p.PostBody,
          PostDate: p.PostDate,
          PostToThread: p.PostToThread,
          PostToPost: p.PostToPost,
          PostUserID: p.PostUserID?.toString(),
          PostUserName: user?.UserName ?? 'Unknown',
          PostUserAvatar: user?.Avatar ?? null
        };
      })
    );

    // preserve request order
    const ordered = ids
      .map(id => enriched.find(p => p.PostID === id))
      .filter(Boolean);

    return res.status(200).json({ Posts: ordered });

  } catch (err) {
    console.error('Fetch post batch failed:', err);
    return res.status(500).json({ error: 'Failed to fetch post batch' });
  }
};

module.exports = {
  newPost,
  getBatch
};
