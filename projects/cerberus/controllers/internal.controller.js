const InternalStream = require('../models/internal.model');

exports.storedb = async (req, res) => {
  try {
    const { mediasoupStreamId, dbOrigin } = req.body;

    if (!mediasoupStreamId || !dbOrigin) {
      return res.status(400).json({ error: 'Missing fields' });
    }

    await InternalStream.findOneAndUpdate(
      { mediasoupStreamId },
      { dbOrigin },
      { upsert: true }
    );

    res.status(200).json({ message: 'Stored' });
  } catch (err) {
    console.error('Internal store failed:', err);
    res.status(500).json({ error: 'Internal error' });
  }
};
