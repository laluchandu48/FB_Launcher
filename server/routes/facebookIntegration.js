const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const FacebookIntegration = require('../models/FacebookIntegration');
const axios = require('axios');

// Fetch integration details
router.get('/', auth, async (req, res) => {
  try {
    let integration = await FacebookIntegration.findOne({ userId: req.user._id });
    if (!integration) {
      // Return a blank template
      integration = {
        appId: '',
        appSecret: '',
        accessToken: '',
        isConnected: false,
        connectedAccountName: '',
        connectedAccountEmail: '',
        connectedAccountId: '',
        selectedAdAccounts: [],
        businesses: []
      };
    }
    res.json(integration);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Save credentials
router.post('/save', auth, async (req, res) => {
  try {
    const { appId, appSecret, accessToken } = req.body;
    
    let integration = await FacebookIntegration.findOne({ userId: req.user._id });
    
    if (integration) {
      integration.appId = appId;
      integration.appSecret = appSecret;
      integration.accessToken = accessToken;
      await integration.save();
    } else {
      integration = new FacebookIntegration({
        userId: req.user._id,
        appId,
        appSecret,
        accessToken
      });
      await integration.save();
    }
    
    res.json({ message: 'Facebook API credentials saved successfully', integration });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Connect account (Connects to ACTUAL Facebook Graph API or simulates if "mock" token is given)
router.post('/connect', auth, async (req, res) => {
  try {
    const { appId, appSecret, accessToken, accountName, accountEmail } = req.body;
    
    if (!accessToken) {
      return res.status(400).json({ message: 'Facebook Access Token is required to connect to your Facebook account.' });
    }

    let integration = await FacebookIntegration.findOne({ userId: req.user._id });

    // Handle high-fidelity mock scenario if user explicitly requests it or uses "mock" as token
    if (accessToken === 'mock' || accessToken.toLowerCase() === 'sandbox') {
      const mockAdAccounts = [
        { accountId: 'act_123456789', name: 'Sandbox Ads Main', status: 'ACTIVE' },
        { accountId: 'act_987654321', name: 'Arbitrage Media US', status: 'ACTIVE' },
        { accountId: 'act_456789123', name: 'Test Campaign Sandbox', status: 'PAUSED' }
      ];

      const mockBusinesses = [
        { businessId: 'biz_1122334455', name: 'Sandbox Holdings Ltd' },
        { businessId: 'biz_9988776655', name: 'Lalu Arbitrage Agency' }
      ];

      const updateData = {
        appId: appId || '',
        appSecret: appSecret || '',
        accessToken: accessToken,
        isConnected: true,
        connectedAccountName: accountName || 'L Lalu (Mock Profile)',
        connectedAccountEmail: accountEmail || 'lalu.mock@example.com',
        connectedAccountId: 'fb_102030405060708',
        selectedAdAccounts: mockAdAccounts,
        businesses: mockBusinesses,
        lastSyncedAt: new Date()
      };

      if (integration) {
        Object.assign(integration, updateData);
        await integration.save();
      } else {
        integration = new FacebookIntegration({
          userId: req.user._id,
          ...updateData
        });
        await integration.save();
      }

      return res.json({ message: 'Connected in Simulator Sandbox Mode successfully!', integration });
    }

    // ─────────────────────────────────────────────────────────────────
    // ACTUAL LIVE FACEBOOK MARKETING API CONNECTION
    // ─────────────────────────────────────────────────────────────────
    console.log('Connecting to LIVE Facebook Graph API...');

    try {
      // 1. Fetch live profile details from Facebook Graph API
      const profileRes = await axios.get('https://graph.facebook.com/v19.0/me', {
        params: {
          fields: 'name,email,id',
          access_token: accessToken
        }
      });
      
      const { name, email, id } = profileRes.data;

      // 2. Fetch live ad accounts belonging to the user
      let adAccounts = [];
      try {
        const adAccountsRes = await axios.get('https://graph.facebook.com/v19.0/me/adaccounts', {
          params: {
            fields: 'name,account_id,account_status',
            access_token: accessToken,
            limit: 150
          }
        });
        
        if (adAccountsRes.data && adAccountsRes.data.data) {
          adAccounts = adAccountsRes.data.data.map(acc => ({
            accountId: `act_${acc.account_id || acc.id}`,
            name: acc.name || 'Unnamed Ad Account',
            status: acc.account_status === 1 ? 'ACTIVE' : 'PAUSED' // FB status 1 = active
          }));
        }
      } catch (adError) {
        console.error('Error fetching live ad accounts:', adError.response?.data || adError.message);
      }

      // 3. Fetch live Business Managers (businesses) connected to the user
      let businesses = [];
      try {
        const businessesRes = await axios.get('https://graph.facebook.com/v19.0/me/businesses', {
          params: {
            fields: 'name,id',
            access_token: accessToken,
            limit: 150
          }
        });
        
        if (businessesRes.data && businessesRes.data.data) {
          businesses = businessesRes.data.data.map(biz => ({
            businessId: biz.id,
            name: biz.name || 'Unnamed Business'
          }));
        }
      } catch (bizError) {
        console.error('Error fetching live business managers:', bizError.response?.data || bizError.message);
      }

      // 4. Update the Database record
      const updateData = {
        appId: appId || '',
        appSecret: appSecret || '',
        accessToken,
        isConnected: true,
        connectedAccountName: name || 'Facebook User',
        connectedAccountEmail: email || '',
        connectedAccountId: id,
        selectedAdAccounts: adAccounts,
        businesses: businesses,
        lastSyncedAt: new Date()
      };

      if (integration) {
        Object.assign(integration, updateData);
        await integration.save();
      } else {
        integration = new FacebookIntegration({
          userId: req.user._id,
          ...updateData
        });
        await integration.save();
      }

      return res.json({ 
        message: 'Successfully connected to actual Facebook profile and synced live data!', 
        integration 
      });

    } catch (apiError) {
      console.error('Facebook live API error:', apiError.response?.data || apiError.message);
      const fbErrorMsg = apiError.response?.data?.error?.message || apiError.message || 'Failed to authenticate';
      return res.status(400).json({ 
        message: `Facebook Graph API Error: ${fbErrorMsg}` 
      });
    }

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Disconnect account
router.post('/disconnect', auth, async (req, res) => {
  try {
    let integration = await FacebookIntegration.findOne({ userId: req.user._id });
    
    if (integration) {
      integration.isConnected = false;
      integration.connectedAccountName = '';
      integration.connectedAccountEmail = '';
      integration.connectedAccountId = '';
      integration.selectedAdAccounts = [];
      integration.businesses = [];
      await integration.save();
    }
    
    res.json({ message: 'Facebook account disconnected successfully', integration });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update selected ad accounts
router.post('/ad-accounts', auth, async (req, res) => {
  try {
    const { selectedAdAccounts } = req.body;
    let integration = await FacebookIntegration.findOne({ userId: req.user._id });
    
    if (!integration) {
      return res.status(404).json({ message: 'Integration settings not found' });
    }
    
    integration.selectedAdAccounts = selectedAdAccounts;
    await integration.save();
    
    res.json({ message: 'Ad accounts updated', integration });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
