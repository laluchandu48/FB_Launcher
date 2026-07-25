const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');

router.get('/search', auth, async (req, res) => {
  try {
    const { query, country } = req.query;
    
    // Mock ad library data
    const mockAds = [
      {
        id: '1',
        pageName: 'Nike',
        headline: 'Just Do It - New Collection',
        description: 'Discover the latest Nike shoes and apparel. Free shipping on orders over $50.',
        imageUrl: 'https://via.placeholder.com/600x400/1877f2/ffffff?text=Nike+Ad',
        callToAction: 'SHOP_NOW',
        status: 'ACTIVE',
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        platforms: ['Facebook', 'Instagram'],
        adUrl: 'https://facebook.com/ads/library'
      },
      {
        id: '2',
        pageName: 'Amazon',
        headline: 'Prime Day Deals',
        description: 'Save up to 50% on electronics, home goods, and more. Prime members get exclusive access.',
        imageUrl: 'https://via.placeholder.com/600x400/ff9900/ffffff?text=Amazon+Ad',
        callToAction: 'LEARN_MORE',
        status: 'ACTIVE',
        startDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        platforms: ['Facebook', 'Instagram', 'Messenger'],
        adUrl: 'https://facebook.com/ads/library'
      },
      {
        id: '3',
        pageName: 'Spotify',
        headline: 'Premium Free for 3 Months',
        description: 'Listen to millions of songs ad-free. Cancel anytime.',
        imageUrl: 'https://via.placeholder.com/600x400/1db954/ffffff?text=Spotify+Ad',
        callToAction: 'SIGN_UP',
        status: 'ACTIVE',
        startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        platforms: ['Facebook', 'Instagram'],
        adUrl: 'https://facebook.com/ads/library'
      },
      {
        id: '4',
        pageName: 'Airbnb',
        headline: 'Book Unique Stays',
        description: 'Find vacation rentals, cabins, beach houses, and more. Book now and save.',
        imageUrl: 'https://via.placeholder.com/600x400/ff5a5f/ffffff?text=Airbnb+Ad',
        callToAction: 'LEARN_MORE',
        status: 'ACTIVE',
        startDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
        platforms: ['Facebook', 'Instagram'],
        adUrl: 'https://facebook.com/ads/library'
      }
    ];

    const filteredAds = mockAds.filter(ad => 
      ad.pageName.toLowerCase().includes(query.toLowerCase()) ||
      ad.headline.toLowerCase().includes(query.toLowerCase())
    );

    res.json(filteredAds);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/download-image', auth, async (req, res) => {
  try {
    // In production, this would download the actual image
    res.json({ message: 'Image download endpoint' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
