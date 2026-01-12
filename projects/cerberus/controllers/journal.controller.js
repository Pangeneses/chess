const mongoose = require('mongoose');

const JournalDescModel = require('../models/journal.models');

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

const JOURNAL_IMAGE_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg|png)$/i;

/* =========================================================
   CREATE OR UPDATE JOURNAL DESCRIPTION
   ========================================================= */
const updateJournalDesc = async (req, res) => {
  try {
    const { UserID, JournalDesc, JournalBanner } = req.body;

    if (!UserID || !mongoose.Types.ObjectId.isValid(UserID)) {
      return res.status(400).json({ error: 'Valid UserID is required.' });
    }

    if (!JournalDesc || typeof JournalDesc !== 'string') {
      return res.status(400).json({ error: 'JournalDesc is required.' });
    }

    if (JournalBanner !== undefined) {
      if (typeof JournalBanner !== 'string' || !JOURNAL_IMAGE_REGEX.test(JournalBanner)) {
        return res.status(400).json({
          error: 'JournalBanner must be a UUID with .png, .webp or .jpg extension.'
        });
      }
    }

    const user = await UserModel.findById(UserID).select('_id').lean();

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const userObjectId = new mongoose.Types.ObjectId(UserID);
    const updates = { JournalDesc };

    if (JournalBanner !== undefined) {
      updates.JournalBanner = JournalBanner;
    }

    const journal = await JournalDescModel.findOneAndUpdate(
      { UserID: userObjectId },
      {
        $set: updates,
        $setOnInsert: { UserID: userObjectId }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    ).lean();

    return res.status(200).json({
      message: 'Journal description saved',
      JournalDesc: {
        ...journal,
        JournalDescID: journal._id.toString()
      }
    });
  } catch (err) {
    console.error('Save journal description failed:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/* =========================================================
   GET JOURNAL DESCRIPTION
   ========================================================= */
const getJournalDesc = async (req, res) => {

  const userId = req.query.UserID;

  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ error: 'Valid UserID is required.' });
  }

  try {
    const journal = await JournalDescModel.findOne({
      UserID: new mongoose.Types.ObjectId(userId)
    }).lean();

    if (!journal) {
      return res.status(404).json({ error: 'Journal description not found.' });
    }

    return res.status(200).json({
      Journal: {
        ...journal,
        JournalID: journal._id.toString()
      }
    });
  } catch (err) {
    console.error('Fetch journal description failed:', err);
    return res.status(500).json({ error: 'Failed to fetch journal description' });
  }
};

module.exports = {
  updateJournalDesc,
  getJournalDesc
};
