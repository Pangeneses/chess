const getInternalStreamModel = require('../models/internal.model');

exports.storedb = async (req, res) => {
  try {
    const InternalStream = getInternalStreamModel(); // <-- call here

    await InternalStream.findOneAndUpdate(
      { mediasoupStreamId: req.body.mediasoupStreamId },
      { dbOrigin: req.body.dbOrigin },
      { upsert: true },
    );

    res.json({ ok: true });
  } catch (err) {
    console.error('Internal store failed:', err);
    res.status(500).json({ error: 'Internal error' });
  }
};

exports.getdb = async (req, res) => {
  try {
    const InternalStream = getInternalStreamModel(); // <-- call here

    const record = await InternalStream.findOne({
      mediasoupStreamId: req.params.mediasoupStreamId,
    });

    if (!record) return res.status(404).json({ error: 'Not found' });

    res.json({ dbOrigin: record.dbOrigin });
  } catch (err) {
    console.error('Internal lookup failed:', err);
    res.status(500).json({ error: 'Internal error' });
  }
};
