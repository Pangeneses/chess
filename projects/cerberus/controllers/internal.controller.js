const InternalStream = require('../models/internal.model')();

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

exports.getdb = async (req, res) => {
  try {
    const { mediasoupStreamId } = req.params;

    const record = await InternalStream.findOne({ mediasoupStreamId });

    if (!record) {
      return res.status(404).json({ error: 'Not found' });
    }

    res.status(200).json({ dbOrigin: record.dbOrigin });
  } catch (err) {
    console.error('Internal lookup failed:', err);
    res.status(500).json({ error: 'Internal error' });
  }
};
