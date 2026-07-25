const express = require('express');
const router = express.Router();
const Campaign = require('../models/Campaign');
const { auth } = require('../middleware/auth');

router.get('/stats', auth, async (req, res) => {
  try {
    const campaigns = await Campaign.find();
    
    const stats = campaigns.reduce((acc, campaign) => ({
      totalSpend: acc.totalSpend + (campaign.spend || 0),
      totalRevenue: acc.totalRevenue + (campaign.revenue || 0),
      totalProfit: acc.totalProfit + (campaign.profit || 0)
    }), { totalSpend: 0, totalRevenue: 0, totalProfit: 0 });

    stats.avgROI = stats.totalSpend > 0 
      ? ((stats.totalRevenue - stats.totalSpend) / stats.totalSpend * 100) 
      : 0;

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
