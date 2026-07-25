const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  objective: {
    type: String,
    enum: ['CONVERSIONS', 'TRAFFIC', 'ENGAGEMENT', 'LEADS', 'BRAND_AWARENESS'],
    default: 'CONVERSIONS'
  },
  budget: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'PAUSED', 'DRAFT', 'IN_REVIEW', 'REJECTED', 'COMPLETED'],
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
  profit: {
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
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  facebookCampaignId: {
    type: String,
    unique: true,
    sparse: true
  },
  adAccountId: {
    type: String
  }
});

campaignSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  if (this.spend > 0) {
    this.profit = this.revenue - this.spend;
    this.roi = (this.profit / this.spend) * 100;
  }
  next();
});

module.exports = mongoose.model('Campaign', campaignSchema);
