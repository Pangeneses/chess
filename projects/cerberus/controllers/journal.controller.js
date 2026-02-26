const mongoose = require('mongoose');

const getUserModel = require('../models/user.model');
const getJournalModel = require('../models/journal.model');

const JOURNAL_IMAGE_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg|jpeg|png)$/i;

/* =========================================================
   CREATE / UPDATE JOURNAL
   ========================================================= */
const newJournal = async (req, res) => {
  try {
    const { UserID, JournalDesc, JournalBanner } = req.body;

    /* ---------- validation ---------- */

    if (!UserID || !mongoose.Types.ObjectId.isValid(UserID)) {
      return res.status(400).json({ error: 'Valid UserID is required.' });
    }

    if (!JournalDesc || typeof JournalDesc !== 'string') {
      return res.status(400).json({ error: 'JournalDesc is required.' });
    }

    if (JournalBanner !== undefined) {
      if (typeof JournalBanner !== 'string' || !JOURNAL_IMAGE_REGEX.test(JournalBanner)) {
        return res.status(400).json({
          error: 'JournalBanner must be a UUID with .png, .webp or .jpg extension.',
        });
      }
    }

    /* ---------- ensure user exists ---------- */

    const UserModel = getUserModel(req.dbName);
    const user = await UserModel.findById(UserID).select('_id').lean();

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    /* ---------- update or create ---------- */

    const JournalModel = getJournalModel(req.dbName);
    const userObjectId = new mongoose.Types.ObjectId(UserID);

    const updates = { JournalDesc };
    if (JournalBanner !== undefined) updates.JournalBanner = JournalBanner;

    const journal = await JournalModel.findOneAndUpdate(
      { UserID: userObjectId },
      {
        $set: updates,
        $setOnInsert: { UserID: userObjectId },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    ).lean();

    return res.status(200).json({
      message: 'Journal saved',
      Journal: {
        ...journal,
        JournalID: journal._id.toString(),
      },
    });
  } catch (err) {
    console.error('Save journal failed:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/* =========================================================
   GET JOURNAL
   ========================================================= */
const getJournal = async (req, res) => {
  const { UserID } = req.query;

  if (!UserID || !mongoose.Types.ObjectId.isValid(UserID)) {
    return res.status(400).json({ error: 'Valid UserID is required.' });
  }

  try {
    const JournalModel = getJournalModel(req.dbName);

    const journal = await JournalModel.findOne({
      UserID: new mongoose.Types.ObjectId(UserID),
    }).lean();

    if (!journal) {
      return res.status(200).json({
        Journal: null,
        message: 'Journal does not exist yet.',
      });
    }

    return res.status(200).json({
      Journal: {
        ...journal,
        JournalID: journal._id.toString(),
      },
    });
  } catch (err) {
    console.error('Fetch journal failed:', err);
    return res.status(500).json({ error: 'Failed to fetch journal' });
  }
};

/* =========================================================
   UPDATE / PATCH JOURNAL
   ========================================================= */
const updateJournalInternal = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid Journal ID' });
  }

  try {
    const updates = { ...req.body };

    /* ---------- validation ---------- */

    if (updates.JournalDesc !== undefined) {
      if (!updates.JournalDesc || typeof updates.JournalDesc !== 'string') {
        return res.status(400).json({ error: 'JournalDesc is required.' });
      }
    }

    if (updates.JournalBanner !== undefined) {
      if (typeof updates.JournalBanner !== 'string' || !JOURNAL_IMAGE_REGEX.test(updates.JournalBanner)) {
        return res.status(400).json({
          error: 'JournalBanner must be a UUID with .png, .webp or .jpg extension.',
        });
      }
    }

    /* ---------- apply update ---------- */

    const JournalModel = getJournalModel(req.dbName);

    const updated = await JournalModel.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).lean();

    if (!updated) {
      return res.status(404).json({ error: 'Journal not found' });
    }

    return res.status(200).json({
      message: 'Journal updated',
      Journal: {
        ...updated,
        JournalID: updated._id.toString(),
      },
    });
  } catch (err) {
    console.error('Update journal failed:', err);
    return res.status(500).json({ error: 'Failed to update journal' });
  }
};

const putJournal = updateJournalInternal;
const patchJournal = updateJournalInternal;

/* =========================================================
   DELETE JOURNAL
   ========================================================= */
const deleteJournal = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid Journal ID' });
  }

  try {
    const JournalModel = getJournalModel(req.dbName);

    const deleted = await JournalModel.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ error: 'Journal not found' });
    }

    return res.status(200).json({ message: 'Journal deleted successfully' });
  } catch (err) {
    console.error('Delete journal failed:', err);
    return res.status(500).json({ error: 'Failed to delete journal' });
  }
};

module.exports = {
  newJournal,
  getJournal,
  putJournal,
  patchJournal,
  deleteJournal,
};
