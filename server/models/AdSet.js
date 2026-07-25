const mongoose = require('mongoose');

const adSetSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  campaignId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Campaign',
    required: true
  },
  budget: {
    type: Number,
    required: true
  },
  bidStrategy: {
    type: String,
    enum: ['LOWEST_COST', 'COST_CAP', 'BID_CAP'],
    default: 'LOWEST_COST'
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'PAUSED', 'DRAFT'],
    default: 'ACTIVE'
  },
  spend: {
    type: Number,
    default: 0
  },
  revenue: {
    type: Number,
    default: 0
  },
  roi: {
    type: Number,
    default: 0
  },
  cpa: {
    type: Number,
    default: 0
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('AdSet', adSetSchema);
