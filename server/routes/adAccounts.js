const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');

// Mock ad accounts data
router.get('/', auth, async (req, res) => {
  try {
    const adAccounts = [
      {
        id: '1',
        name: 'Main Ad Account',
        accountId: 'act_123456789',
        spend7d: 5420.50,
        status: 'ACTIVE'
      },
      {
        id: '2',
        name: 'Secondary Account',
        accountId: 'act_987654321',
        spend7d: 3210.75,
        status: 'ACTIVE'
      },
      {
        id: '3',
        name: 'Test Account',
        accountId: 'act_456789123',
        spend7d: 890.25,
        status: 'PAUSED'
      }
    ];
    res.json(adAccounts);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
