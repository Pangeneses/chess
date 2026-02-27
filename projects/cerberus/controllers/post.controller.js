const mongoose = require('mongoose');
const he = require('he');

const getUserModel = require('../models/user.model');
const getPostModel = require('../models/post.model');
const getThreadModel = require('../models/thread.model');

const sanitizers = require('../services/sanitizer.service');

/* =========================================================
   CREATE NEW POST
   ========================================================= */
const newPost = async (req, res) => {
  try {
    const { PostUserID, PostBody, PostDate, PostThreadID } = req.body;

    /* ---------- validation ---------- */

    if (!PostUserID || !mongoose.Types.ObjectId.isValid(PostUserID)) {
      return res.status(400).json({ error: 'Valid PostUserID is required.' });
    }

    if (!PostThreadID || !mongoose.Types.ObjectId.isValid(PostThreadID)) {
      return res.status(400).json({ error: 'Valid PostThreadID is required.' });
    }

    if (!PostBody || typeof PostBody !== 'string') {
      return res.status(400).json({ error: 'PostBody must be a non-empty string.' });
    }

    const cleanedBody = sanitizers.sanitizeBodyFull(PostBody);
    const charCount = he.decode(cleanedBody.replace(/<[^>]*>/g, '')).trim().length;

    if (charCount < 100 || charCount > 3000) {
      return res.status(400).json({
        error: 'PostBody must be 100–3000 characters.',
      });
    }

    /* ---------- ensure thread exists ---------- */

    const ThreadModel = getThreadModel(req.dbName);
    const thread = await ThreadModel.findById(PostThreadID);

    if (!thread) {
      return res.status(404).json({ error: 'Thread not found.' });
    }

    const lastPostID =
      thread.ThreadPosts?.length > 0
        ? thread.ThreadPosts[thread.ThreadPosts.length - 1]
        : null;

    /* ---------- create post ---------- */

    const PostModel = getPostModel(req.dbName);

    const post = await new PostModel({
      PostUserID,
      PostBody: cleanedBody,
      PostDate: PostDate || Date.now(),
      PostToPost: lastPostID,
      PostToThread: PostThreadID,
      PostVisibility: true,
    }).save();

    thread.ThreadPosts.push(post._id);
    await thread.save();

    return res.status(201).json({
      message: 'Post created',
      Post: {
        ...post.toObject(),
        PostID: post._id.toString(),
      },
    });
  } catch (err) {
    console.error('Create post failed:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/* =========================================================
   GET SINGLE POST
   ========================================================= */
const getPost = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid Post ID' });
  }

  try {
    const PostModel = getPostModel(req.dbName);

    const post = await PostModel.findById(id).lean();

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const UserModel = getUserModel(req.dbName);
    const user = await UserModel.findById(post.PostUserID)
      .select('Username Avatar')
      .lean();

    return res.status(200).json({
      Post: {
        ...post,
        PostID: post._id.toString(),
        PostUserID: post.PostUserID?.toString(),
        PostUsername: user?.Username ?? 'Unknown',
        PostAvatar: user?.Avatar ?? null,
      },
    });
  } catch (err) {
    console.error('Fetch post failed:', err);
    return res.status(500).json({ error: 'Failed to fetch post' });
  }
};

/* =========================================================
   GET POST CHUNK (batch by IDs)
   ========================================================= */
const getPostChunk = async (req, res) => {
  try {
    let { PostIDs } = req.query;

    console.log('Raw PostIDs:', PostIDs); // DEBUG
    console.log('Type:', typeof PostIDs); // DEBUG

    if (!PostIDs) {
      return res.status(400).json({ error: 'Missing PostIDs parameter(s).' });
    }

    const ids = Array.isArray(PostIDs) ? PostIDs : [PostIDs];
    
    console.log('Processed ids:', ids); // DEBUG

    const invalid = ids.find((id) => {
      const isValid = mongoose.Types.ObjectId.isValid(id);
      console.log(`Checking ${id}: ${isValid}`); // DEBUG
      return !isValid;
    });
    
    if (invalid) {
      return res.status(400).json({ error: `Invalid PostID: ${invalid}` });
    }

    const PostModel = getPostModel(req.dbName);

    const posts = await PostModel.find({ _id: { $in: ids } }).lean();

    const enriched = await Promise.all(
      posts.map(async (p) => {
        const UserModel = getUserModel(req.dbName);

        const user = await UserModel.findById(p.PostUserID)
          .select('Username Avatar')
          .lean();

        return {
          PostID: p._id.toString(),
          PostBody: p.PostBody,
          PostDate: p.PostDate,
          PostToThread: p.PostToThread,
          PostToPost: p.PostToPost,
          PostUserID: p.PostUserID?.toString(),
          PostUsername: user?.Username ?? 'Unknown',
          PostAvatar: user?.Avatar ?? null,
        };
      })
    );

    // preserve request order
    const ordered = ids.map((id) => enriched.find((p) => p.PostID === id)).filter(Boolean);

    return res.status(200).json({ Posts: ordered });
  } catch (err) {
    console.error('Fetch post batch failed:', err);
    return res.status(500).json({ error: 'Failed to fetch post batch' });
  }
};

/* =========================================================
   UPDATE / PATCH POST
   ========================================================= */
const updatePostInternal = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid Post ID' });
  }

  try {
    const updates = { ...req.body };

    /* ---------- validation ---------- */

    if (updates.PostBody !== undefined) {
      if (!updates.PostBody || typeof updates.PostBody !== 'string') {
        return res.status(400).json({ error: 'PostBody must be a non-empty string.' });
      }

      const cleaned = sanitizers.sanitizeBodyFull(updates.PostBody);
      const len = he.decode(cleaned.replace(/<[^>]*>/g, '')).trim().length;

      if (len < 100 || len > 3000) {
        return res.status(400).json({
          error: 'PostBody must be 100–3000 characters.',
        });
      }

      updates.PostBody = cleaned;
    }

    /* ---------- apply update ---------- */

    const PostModel = getPostModel(req.dbName);

    const updated = await PostModel.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).lean();

    if (!updated) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const UserModel = getUserModel(req.dbName);
    const user = await UserModel.findById(updated.PostUserID)
      .select('Username Avatar')
      .lean();

    return res.status(200).json({
      message: 'Post updated',
      Post: {
        ...updated,
        PostID: updated._id.toString(),
        PostUserID: updated.PostUserID?.toString(),
        PostUsername: user?.Username ?? 'Unknown',
        PostAvatar: user?.Avatar ?? null,
      },
    });
  } catch (err) {
    console.error('Update post failed:', err);
    return res.status(500).json({ error: 'Failed to update post' });
  }
};

const putPost = updatePostInternal;
const patchPost = updatePostInternal;

/* =========================================================
   DELETE POST
   ========================================================= */
const deletePost = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid Post ID' });
  }

  try {
    const PostModel = getPostModel(req.dbName);

    const deleted = await PostModel.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ error: 'Post not found' });
    }

    return res.status(200).json({ message: 'Post deleted successfully' });
  } catch (err) {
    console.error('Delete post failed:', err);
    return res.status(500).json({ error: 'Failed to delete post' });
  }
};

module.exports = {
  newPost,
  getPost,
  getPostChunk,
  putPost,
  patchPost,
  deletePost,
};
