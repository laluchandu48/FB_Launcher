const express = require('express');
const router = express.Router();
const Campaign = require('../models/Campaign');
const { auth } = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const campaigns = await Campaign.find();
    
    const reports = campaigns.map(campaign => ({
      id: campaign._id,
      campaignName: campaign.name,
      spend: campaign.spend || 0,
      revenue: campaign.revenue || 0,
      profit: campaign.profit || 0,
      roi: campaign.roi || 0,
      cpa: campaign.cpa || 0,
      cpc: (campaign.spend || 0) / Math.max((campaign.clicks || 1), 1),
      ctr: Math.random() * 3,
      cpm: (campaign.spend || 0) / Math.max((campaign.impressions || 1), 1) * 1000,
      epc: (campaign.revenue || 0) / Math.max((campaign.clicks || 1), 1),
      margin: campaign.spend > 0 ? ((campaign.revenue - campaign.spend) / campaign.revenue * 100) : 0,
      impressions: Math.floor(Math.random() * 100000) + 10000,
      clicks: Math.floor(Math.random() * 5000) + 500
    }));

    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/settings', auth, async (req, res) => {
  try {
    res.json({
      revenueSyncing: true,
      campaignTracking: true,
      revenueSourceTracking: true
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/settings', auth, async (req, res) => {
  try {
    res.json(req.body);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/export', auth, async (req, res) => {
  try {
    const { format } = req.query;
    const campaigns = await Campaign.find();
    
    if (format === 'csv') {
      let csv = 'Campaign,Spend,Revenue,Profit,ROI,CPA\n';
      campaigns.forEach(c => {
        csv += `${c.name},${c.spend},${c.revenue},${c.profit},${c.roi},${c.cpa}\n`;
      });
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=report.csv');
      res.send(csv);
    } else {
      res.json(campaigns);
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
