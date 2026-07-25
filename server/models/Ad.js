const mongoose = require('mongoose');

const adSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  adSetId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AdSet',
    required: true
  },
  headline: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  callToAction: {
    type: String,
    enum: ['LEARN_MORE', 'SHOP_NOW', 'SIGN_UP', 'DOWNLOAD', 'GET_QUOTE'],
    default: 'LEARN_MORE'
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
  ctr: {
    type: Number,
    default: 0
  },
  cpc: {
    type: Number,
    default: 0
  },
  cpm: {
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

module.exports = mongoose.model('Ad', adSchema);
