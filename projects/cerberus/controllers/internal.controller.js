const getInternalStreamModel = require('../models/internal.model');

exports.storedb = async (req, res) => {
  try {
    const InternalStream = getInternalStreamModel(); 

    const { mediasoupStreamId, dbOrigin } = req.body;

    await InternalStream.findOneAndUpdate(
      { mediasoupStreamId },
      { dbOrigin },
      { upsert: true }
    );

    res.json({ ok: true });
  } catch (err) {
    console.error('Internal store failed:', err);
    res.status(500).json({ error: 'Internal error' });
  }
};

exports.getdb = async (req, res) => {
  try {
    const InternalStream = getInternalStreamModel();

    const record = await InternalStream.findOne({
      mediasoupStreamId: req.params.mediasoupStreamId
    });

    if (!record) return res.status(404).json({ error: 'Not found' });

    res.json({ dbOrigin: record.dbOrigin });
  } catch (err) {
    console.error('Internal lookup failed:', err);
    res.status(500).json({ error: 'Internal error' });
  }
};
