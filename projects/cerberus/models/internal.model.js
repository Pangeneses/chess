const { getConnection } = require('../db');
const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const InternalStreamSchema = new Schema({
  mediasoupStreamId: { 
    type: String, 
    required: true, 
    unique: true 
  },
  dbOrigin: { 
    type: String, 
    enum: ['reds', 'hord'], 
    required: true 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
});

module.exports = getConnection('hord').model(
  'InternalStream',
  InternalStreamSchema,
  'internal_streams'
);
