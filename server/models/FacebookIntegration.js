const mongoose = require('mongoose');

const facebookIntegrationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  appId: { type: String, default: '' },
  appSecret: { type: String, default: '' },
  accessToken: { type: String, default: '' },
  isConnected: { type: Boolean, default: false },
  connectedAccountName: { type: String, default: '' },
  connectedAccountEmail: { type: String, default: '' },
  connectedAccountId: { type: String, default: '' },
  selectedAdAccounts: [{
    accountId: String,
    name: String,
    status: String
  }],
  businesses: [{
    businessId: String,
    name: String
  }],
  lastSyncedAt: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('FacebookIntegration', facebookIntegrationSchema);
