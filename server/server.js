const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = 'arbitrage-pro-secret-2024';

// ─── IN-MEMORY DATABASE ───────────────────────────────────────────────────────
let db = {
  users: [],
  campaigns: [],
  adsets: [],
  ads: [],
  revenueSources: [],
  facebookIntegration: {},
  reportSettings: { revenueSyncing: true, campaignTracking: true, revenueSourceTracking: true }
};

// ─── SEED DEMO DATA ───────────────────────────────────────────────────────────
const seedData = async () => {
  const adminPass = await bcrypt.hash('admin123', 10);
  const empPass = await bcrypt.hash('employee123', 10);

  db.users = [
    { id: '1', name: 'Admin User', email: 'admin@example.com', password: adminPass, role: 'admin', isActive: true },
    { id: '2', name: 'John Employee', email: 'employee@example.com', password: empPass, role: 'employee', isActive: true }
  ];

  db.campaigns = [
    { id: 'c1', name: 'Summer Sale Campaign', objective: 'CONVERSIONS', budget: 500, status: 'ACTIVE', spend: 3420.50, revenue: 5890.75, profit: 2470.25, roi: 72.2, cpa: 12.50, userId: '1', createdAt: new Date('2024-01-15') },
    { id: 'c2', name: 'Black Friday Deals', objective: 'TRAFFIC', budget: 1000, status: 'ACTIVE', spend: 8750.00, revenue: 15200.00, profit: 6450.00, roi: 73.7, cpa: 8.75, userId: '1', createdAt: new Date('2024-01-10') },
    { id: 'c3', name: 'Product Launch Q1', objective: 'BRAND_AWARENESS', budget: 300, status: 'ACTIVE', spend: 2100.00, revenue: 3800.00, profit: 1700.00, roi: 81.0, cpa: 15.00, userId: '1', createdAt: new Date('2024-01-20') },
    { id: 'c4', name: 'Holiday Special', objective: 'CONVERSIONS', budget: 750, status: 'PAUSED', spend: 1250.00, revenue: 1890.00, profit: 640.00, roi: 51.2, cpa: 18.50, userId: '1', createdAt: new Date('2024-01-05') },
    { id: 'c5', name: 'Spring Collection', objective: 'ENGAGEMENT', budget: 400, status: 'ACTIVE', spend: 980.00, revenue: 1650.00, profit: 670.00, roi: 68.4, cpa: 14.00, userId: '1', createdAt: new Date('2024-02-01') },
    { id: 'c6', name: 'Retargeting US', objective: 'CONVERSIONS', budget: 600, status: 'ACTIVE', spend: 4200.00, revenue: 7100.00, profit: 2900.00, roi: 69.0, cpa: 11.00, userId: '1', createdAt: new Date('2024-02-05') },
    { id: 'c7', name: 'Lookalike Audience', objective: 'TRAFFIC', budget: 800, status: 'DRAFT', spend: 0, revenue: 0, profit: 0, roi: 0, cpa: 0, userId: '1', createdAt: new Date('2024-02-10') }
  ];

  db.adsets = [
    { id: 'as1', name: 'US Audience 18-35', campaignId: 'c1', budget: 200, bidStrategy: 'LOWEST_COST', status: 'ACTIVE', spend: 1500, revenue: 2800, roi: 86.7, cpa: 10.00, userId: '1', createdAt: new Date('2024-01-15') },
    { id: 'as2', name: 'UK Audience 25-45', campaignId: 'c1', budget: 150, bidStrategy: 'COST_CAP', status: 'ACTIVE', spend: 1200, revenue: 2100, roi: 75.0, cpa: 12.00, userId: '1', createdAt: new Date('2024-01-15') },
    { id: 'as3', name: 'Mobile Users', campaignId: 'c2', budget: 500, bidStrategy: 'LOWEST_COST', status: 'ACTIVE', spend: 4500, revenue: 8000, roi: 77.8, cpa: 9.00, userId: '1', createdAt: new Date('2024-01-10') },
    { id: 'as4', name: 'Desktop Retarget', campaignId: 'c2', budget: 300, bidStrategy: 'BID_CAP', status: 'PAUSED', spend: 2100, revenue: 3800, roi: 81.0, cpa: 11.00, userId: '1', createdAt: new Date('2024-01-10') }
  ];

  db.ads = [
    { id: 'ad1', name: 'Summer Sale Ad 1', adSetId: 'as1', headline: 'Get 50% Off Summer Collection', description: 'Limited time offer! Shop now and save big.', callToAction: 'SHOP_NOW', status: 'ACTIVE', spend: 750, revenue: 1400, roi: 86.7, ctr: 2.5, cpc: 0.85, cpm: 12.50, userId: '1', createdAt: new Date('2024-01-15') },
    { id: 'ad2', name: 'Summer Sale Ad 2', adSetId: 'as1', headline: "Summer Styles You'll Love", description: 'Discover trending summer fashion at unbeatable prices.', callToAction: 'LEARN_MORE', status: 'ACTIVE', spend: 650, revenue: 1200, roi: 84.6, ctr: 2.8, cpc: 0.75, cpm: 11.20, userId: '1', createdAt: new Date('2024-01-15') },
    { id: 'ad3', name: 'Black Friday Special', adSetId: 'as3', headline: 'Black Friday Mega Sale', description: "Up to 70% off on selected items. Don't miss out!", callToAction: 'SHOP_NOW', status: 'ACTIVE', spend: 2200, revenue: 4000, roi: 81.8, ctr: 3.2, cpc: 0.65, cpm: 10.80, userId: '1', createdAt: new Date('2024-01-10') },
    { id: 'ad4', name: 'Mobile Banner Ad', adSetId: 'as3', headline: 'Exclusive Mobile Deals', description: 'Shop on mobile and get extra 10% off.', callToAction: 'SIGN_UP', status: 'PAUSED', spend: 980, revenue: 1600, roi: 63.3, ctr: 1.9, cpc: 0.92, cpm: 14.00, userId: '1', createdAt: new Date('2024-01-10') }
  ];

  db.revenueSources = [
    { id: 'rs1', name: 'Media.net Main Account', type: 'MEDIA_NET', apiKey: 'demo_key_123', apiSecret: 'demo_secret_456', isActive: true, totalRevenue: 12500.00, lastSyncedAt: new Date(), userId: '1', createdAt: new Date() },
    { id: 'rs2', name: 'Tonic Revenue', type: 'TONIC', apiKey: 'tonic_key_789', apiSecret: 'tonic_secret_012', isActive: true, totalRevenue: 8900.00, lastSyncedAt: new Date(), userId: '1', createdAt: new Date() }
  ];

  console.log('✅ Demo data loaded into memory');
};

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const generateId = () => Math.random().toString(36).substr(2, 9);

const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'No token' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = db.users.find(u => u.id === decoded.userId);
    if (!user) return res.status(401).json({ message: 'User not found' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin only' });
  next();
};

// ─── AUTH ROUTES ──────────────────────────────────────────────────────────────
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(u => u.email === email);
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });
  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ message: 'Invalid credentials' });
  const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

app.get('/api/auth/me', authMiddleware, (req, res) => {
  const { id, name, email, role } = req.user;
  res.json({ id, name, email, role });
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  if (db.users.find(u => u.email === email)) return res.status(400).json({ message: 'User exists' });
  const hashed = await bcrypt.hash(password, 10);
  const user = { id: generateId(), name, email, password: hashed, role: role || 'employee', isActive: true };
  db.users.push(user);
  res.status(201).json({ message: 'User created' });
});

// ─── CAMPAIGNS ────────────────────────────────────────────────────────────────
app.get('/api/campaigns', authMiddleware, (req, res) => {
  res.json([...db.campaigns].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});

app.get('/api/campaigns/top-spending', authMiddleware, (req, res) => {
  res.json([...db.campaigns].sort((a, b) => b.spend - a.spend).slice(0, 7));
});

app.get('/api/campaigns/:id', authMiddleware, (req, res) => {
  const c = db.campaigns.find(c => c.id === req.params.id);
  if (!c) return res.status(404).json({ message: 'Not found' });
  res.json(c);
});

app.post('/api/campaigns', authMiddleware, (req, res) => {
  const campaign = { id: generateId(), ...req.body, userId: req.user.id, createdAt: new Date(), updatedAt: new Date() };
  if (campaign.spend > 0) {
    campaign.profit = campaign.revenue - campaign.spend;
    campaign.roi = (campaign.profit / campaign.spend) * 100;
  }
  db.campaigns.push(campaign);
  res.status(201).json(campaign);
});

app.put('/api/campaigns/:id', authMiddleware, (req, res) => {
  const idx = db.campaigns.findIndex(c => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Not found' });
  db.campaigns[idx] = { ...db.campaigns[idx], ...req.body, updatedAt: new Date() };
  const c = db.campaigns[idx];
  if (c.spend > 0) { c.profit = c.revenue - c.spend; c.roi = (c.profit / c.spend) * 100; }
  res.json(db.campaigns[idx]);
});

app.delete('/api/campaigns/:id', authMiddleware, (req, res) => {
  db.campaigns = db.campaigns.filter(c => c.id !== req.params.id);
  res.json({ message: 'Deleted' });
});

// ─── AD SETS ──────────────────────────────────────────────────────────────────
app.get('/api/adsets', authMiddleware, (req, res) => {
  const result = db.adsets.map(as => ({
    ...as,
    campaignName: db.campaigns.find(c => c.id === as.campaignId)?.name || 'Unknown'
  }));
  res.json(result);
});

app.post('/api/adsets', authMiddleware, (req, res) => {
  const adset = { id: generateId(), ...req.body, userId: req.user.id, createdAt: new Date() };
  db.adsets.push(adset);
  res.status(201).json(adset);
});

app.put('/api/adsets/:id', authMiddleware, (req, res) => {
  const idx = db.adsets.findIndex(a => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Not found' });
  db.adsets[idx] = { ...db.adsets[idx], ...req.body };
  res.json(db.adsets[idx]);
});

app.delete('/api/adsets/:id', authMiddleware, (req, res) => {
  db.adsets = db.adsets.filter(a => a.id !== req.params.id);
  res.json({ message: 'Deleted' });
});

// ─── ADS ──────────────────────────────────────────────────────────────────────
app.get('/api/ads', authMiddleware, (req, res) => {
  const result = db.ads.map(ad => {
    const adset = db.adsets.find(a => a.id === ad.adSetId);
    const campaign = db.campaigns.find(c => c.id === adset?.campaignId);
    return { ...ad, adSetName: adset?.name || 'Unknown', campaignName: campaign?.name || 'Unknown' };
  });
  res.json(result);
});

app.post('/api/ads', authMiddleware, (req, res) => {
  const ad = { id: generateId(), ...req.body, userId: req.user.id, createdAt: new Date() };
  db.ads.push(ad);
  res.status(201).json(ad);
});

app.put('/api/ads/:id', authMiddleware, (req, res) => {
  const idx = db.ads.findIndex(a => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Not found' });
  db.ads[idx] = { ...db.ads[idx], ...req.body };
  res.json(db.ads[idx]);
});

app.delete('/api/ads/:id', authMiddleware, (req, res) => {
  db.ads = db.ads.filter(a => a.id !== req.params.id);
  res.json({ message: 'Deleted' });
});

// ─── AD ACCOUNTS ──────────────────────────────────────────────────────────────
app.get('/api/ad-accounts', authMiddleware, (req, res) => {
  res.json([
    { id: '1', name: 'Main Ad Account', accountId: 'act_123456789', spend7d: 5420.50, status: 'ACTIVE' },
    { id: '2', name: 'Secondary Account', accountId: 'act_987654321', spend7d: 3210.75, status: 'ACTIVE' },
    { id: '3', name: 'Test Account', accountId: 'act_456789123', spend7d: 890.25, status: 'PAUSED' }
  ]);
});

// ─── ANALYTICS ────────────────────────────────────────────────────────────────
app.get('/api/analytics/stats', authMiddleware, (req, res) => {
  const totalSpend = db.campaigns.reduce((s, c) => s + (c.spend || 0), 0);
  const totalRevenue = db.campaigns.reduce((s, c) => s + (c.revenue || 0), 0);
  const totalProfit = totalRevenue - totalSpend;
  const avgROI = totalSpend > 0 ? (totalProfit / totalSpend) * 100 : 0;
  res.json({ totalSpend, totalRevenue, totalProfit, avgROI });
});

// ─── REVENUE SOURCES ──────────────────────────────────────────────────────────
app.get('/api/revenue-sources', authMiddleware, (req, res) => res.json(db.revenueSources));

app.post('/api/revenue-sources', authMiddleware, adminOnly, (req, res) => {
  const source = { id: generateId(), ...req.body, isActive: true, totalRevenue: 0, userId: req.user.id, createdAt: new Date() };
  db.revenueSources.push(source);
  res.status(201).json(source);
});

app.put('/api/revenue-sources/:id', authMiddleware, adminOnly, (req, res) => {
  const idx = db.revenueSources.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Not found' });
  db.revenueSources[idx] = { ...db.revenueSources[idx], ...req.body };
  res.json(db.revenueSources[idx]);
});

app.delete('/api/revenue-sources/:id', authMiddleware, adminOnly, (req, res) => {
  db.revenueSources = db.revenueSources.filter(r => r.id !== req.params.id);
  res.json({ message: 'Deleted' });
});

// ─── REPORTS ──────────────────────────────────────────────────────────────────
app.get('/api/reports', authMiddleware, (req, res) => {
  const reports = db.campaigns.map(c => ({
    id: c.id,
    campaignName: c.name,
    spend: c.spend || 0,
    revenue: c.revenue || 0,
    profit: c.profit || 0,
    roi: c.roi || 0,
    cpa: c.cpa || 0,
    cpc: c.spend > 0 ? +(c.spend / 1200).toFixed(2) : 0,
    ctr: +(Math.random() * 3 + 1).toFixed(2),
    cpm: c.spend > 0 ? +(c.spend / 100).toFixed(2) : 0,
    epc: c.revenue > 0 ? +(c.revenue / 1200).toFixed(2) : 0,
    margin: c.revenue > 0 ? +((c.profit / c.revenue) * 100).toFixed(2) : 0
  }));
  res.json(reports);
});

app.get('/api/reports/settings', authMiddleware, (req, res) => res.json(db.reportSettings));

app.put('/api/reports/settings', authMiddleware, (req, res) => {
  db.reportSettings = { ...db.reportSettings, ...req.body };
  res.json(db.reportSettings);
});

app.get('/api/reports/export', authMiddleware, (req, res) => {
  let csv = 'Campaign,Spend,Revenue,Profit,ROI,CPA\n';
  db.campaigns.forEach(c => {
    csv += `"${c.name}",${c.spend},${c.revenue},${c.profit || 0},${c.roi || 0},${c.cpa || 0}\n`;
  });
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=report.csv');
  res.send(csv);
});

// ─── AD LIBRARY ───────────────────────────────────────────────────────────────
app.get('/api/ad-library/search', authMiddleware, (req, res) => {
  const { query = '' } = req.query;
  const mockAds = [
    { id: '1', pageName: 'Nike', headline: 'Just Do It - New Collection', description: 'Discover the latest Nike shoes and apparel. Free shipping on orders over $50. Shop the newest styles today!', imageUrl: 'https://picsum.photos/seed/nike/600/400', callToAction: 'SHOP_NOW', status: 'ACTIVE', startDate: new Date(Date.now() - 30 * 86400000), platforms: ['Facebook', 'Instagram'] },
    { id: '2', pageName: 'Amazon', headline: 'Prime Day Deals - Up to 70% Off', description: 'Save big on electronics, home goods, fashion and more. Prime members get exclusive early access to deals.', imageUrl: 'https://picsum.photos/seed/amazon/600/400', callToAction: 'LEARN_MORE', status: 'ACTIVE', startDate: new Date(Date.now() - 15 * 86400000), platforms: ['Facebook', 'Instagram', 'Messenger'] },
    { id: '3', pageName: 'Spotify', headline: 'Premium Free for 3 Months', description: 'Listen to millions of songs ad-free. Download music. Cancel anytime. Start your free trial today.', imageUrl: 'https://picsum.photos/seed/spotify/600/400', callToAction: 'SIGN_UP', status: 'ACTIVE', startDate: new Date(Date.now() - 7 * 86400000), platforms: ['Facebook', 'Instagram'] },
    { id: '4', pageName: 'Airbnb', headline: 'Book Unique Stays Worldwide', description: 'Find vacation rentals, cabins, beach houses, unique homes and experiences around the world.', imageUrl: 'https://picsum.photos/seed/airbnb/600/400', callToAction: 'LEARN_MORE', status: 'ACTIVE', startDate: new Date(Date.now() - 20 * 86400000), platforms: ['Facebook', 'Instagram'] },
    { id: '5', pageName: 'Apple', headline: 'iPhone 15 Pro - Titanium Design', description: 'The most powerful iPhone ever. A17 Pro chip. 48MP camera system. All-day battery life.', imageUrl: 'https://picsum.photos/seed/apple/600/400', callToAction: 'LEARN_MORE', status: 'ACTIVE', startDate: new Date(Date.now() - 45 * 86400000), platforms: ['Facebook'] },
    { id: '6', pageName: 'Samsung', headline: 'Galaxy S24 Ultra - AI Powered', description: 'Experience the future of mobile with Galaxy AI. Circle to Search, Live Translate, and more.', imageUrl: 'https://picsum.photos/seed/samsung/600/400', callToAction: 'SHOP_NOW', status: 'ACTIVE', startDate: new Date(Date.now() - 10 * 86400000), platforms: ['Facebook', 'Instagram'] }
  ];
  const filtered = query
    ? mockAds.filter(a => a.pageName.toLowerCase().includes(query.toLowerCase()) || a.headline.toLowerCase().includes(query.toLowerCase()) || a.description.toLowerCase().includes(query.toLowerCase()))
    : mockAds;
  res.json(filtered);
});

// ─── FACEBOOK INTEGRATION ─────────────────────────────────────────────────────
app.get('/api/facebook-integration', authMiddleware, (req, res) => {
  const data = db.facebookIntegration[req.user.id] || {
    isConnected: false, connectedAccountName: '', connectedAccountEmail: '',
    connectedAccountId: '', selectedAdAccounts: [], businesses: [], pages: []
  };
  res.json(data);
});

app.post('/api/facebook-integration/save', authMiddleware, (req, res) => {
  db.facebookIntegration[req.user.id] = { ...(db.facebookIntegration[req.user.id] || {}), ...req.body };
  res.json({ message: 'Saved', integration: db.facebookIntegration[req.user.id] });
});

// helper to fetch live FB data
const fetchFBData = async (accessToken) => {
  const axios = require('axios');
  const base = 'https://graph.facebook.com/v19.0';

  // Profile
  const profileRes = await axios.get(`${base}/me`, {
    params: { fields: 'name,id', access_token: accessToken }
  });
  const { name, id } = profileRes.data;
  const email = profileRes.data.email || '';

  // Ad Accounts
  let adAccounts = [];
  try {
    const r = await axios.get(`${base}/me/adaccounts`, {
      params: { fields: 'name,account_id,account_status,currency', access_token: accessToken, limit: 100 }
    });
    adAccounts = (r.data.data || []).map(a => ({
      accountId: `act_${a.account_id || a.id}`,
      name: a.name || 'Unnamed',
      status: a.account_status === 1 ? 'ACTIVE' : 'PAUSED',
      currency: a.currency || ''
    }));
  } catch (e) { console.error('adaccounts error:', e.response?.data?.error?.message); }

  // Business Managers
  let businesses = [];
  try {
    const r = await axios.get(`${base}/me/businesses`, {
      params: { fields: 'name,id', access_token: accessToken, limit: 100 }
    });
    businesses = (r.data.data || []).map(b => ({ businessId: b.id, name: b.name }));
  } catch (e) { console.error('businesses error:', e.response?.data?.error?.message); }

  // Pages
  let pages = [];
  try {
    const r = await axios.get(`${base}/me/accounts`, {
      params: { fields: 'name,id,category', access_token: accessToken, limit: 100 }
    });
    pages = (r.data.data || []).map(p => ({ pageId: p.id, name: p.name, category: p.category || '' }));
  } catch (e) { console.error('pages error:', e.response?.data?.error?.message); }

  return { name, email: email || '', id, adAccounts, businesses, pages };
};

app.post('/api/facebook-integration/connect', authMiddleware, async (req, res) => {
  const { accessToken } = req.body;
  const isMock = !accessToken || ['mock', 'sandbox', 'demo'].includes(accessToken.toLowerCase().trim());

  let integration;

  if (isMock) {
    integration = {
      accessToken, isConnected: true,
      connectedAccountName: 'Demo User (Sandbox)',
      connectedAccountEmail: 'demo@example.com',
      connectedAccountId: 'fb_102030405060708',
      selectedAdAccounts: [
        { accountId: 'act_123456789', name: 'Main Ad Account', status: 'ACTIVE', currency: 'USD' },
        { accountId: 'act_987654321', name: 'Arbitrage Media US', status: 'ACTIVE', currency: 'USD' },
        { accountId: 'act_456789123', name: 'Test Account', status: 'PAUSED', currency: 'USD' }
      ],
      businesses: [
        { businessId: 'biz_1122334455', name: 'Arbitrage Holdings Ltd' },
        { businessId: 'biz_9988776655', name: 'Media Buying Agency' }
      ],
      pages: [
        { pageId: 'pg_111222333', name: 'Arbitrage Pro Page', category: 'Marketing Agency' },
        { pageId: 'pg_444555666', name: 'Media Buyers Hub', category: 'Community' }
      ],
      lastSyncedAt: new Date()
    };
  } else {
    try {
      const data = await fetchFBData(accessToken);
      integration = {
        accessToken, isConnected: true,
        connectedAccountName: data.name,
        connectedAccountEmail: data.email,
        connectedAccountId: data.id,
        selectedAdAccounts: data.adAccounts,
        businesses: data.businesses,
        pages: data.pages,
        lastSyncedAt: new Date()
      };
    } catch (e) {
      const msg = e.response?.data?.error?.message || e.message;
      return res.status(400).json({ message: `Facebook API Error: ${msg}` });
    }
  }

  db.facebookIntegration[req.user.id] = integration;
  res.json({ message: isMock ? 'Connected in sandbox mode!' : 'Connected to live Facebook!', integration });
});

// Sync endpoint — re-fetch live data
app.post('/api/facebook-integration/sync', authMiddleware, async (req, res) => {
  const existing = db.facebookIntegration[req.user.id];
  if (!existing?.isConnected) return res.status(400).json({ message: 'Not connected' });
  const isMock = ['mock', 'sandbox', 'demo'].includes(existing.accessToken?.toLowerCase()?.trim());
  if (isMock) return res.json({ message: 'Sandbox — no live sync', integration: existing });
  try {
    const data = await fetchFBData(existing.accessToken);
    const updated = {
      ...existing,
      connectedAccountName: data.name,
      connectedAccountEmail: data.email,
      connectedAccountId: data.id,
      selectedAdAccounts: data.adAccounts,
      businesses: data.businesses,
      pages: data.pages,
      lastSyncedAt: new Date()
    };
    db.facebookIntegration[req.user.id] = updated;
    res.json({ message: 'Synced successfully!', integration: updated });
  } catch (e) {
    res.status(400).json({ message: e.response?.data?.error?.message || e.message });
  }
});

app.post('/api/facebook-integration/disconnect', authMiddleware, (req, res) => {
  db.facebookIntegration[req.user.id] = {
    isConnected: false, connectedAccountName: '', connectedAccountEmail: '',
    connectedAccountId: '', selectedAdAccounts: [], businesses: [], pages: []
  };
  res.json({ message: 'Disconnected', integration: db.facebookIntegration[req.user.id] });
});

app.post('/api/facebook-integration/ad-accounts', authMiddleware, (req, res) => {
  if (db.facebookIntegration[req.user.id]) {
    db.facebookIntegration[req.user.id].selectedAdAccounts = req.body.selectedAdAccounts;
  }
  res.json({ message: 'Updated', integration: db.facebookIntegration[req.user.id] });
});

// ─── MEDIA UPLOAD ────────────────────────────────────────────────────────────
const multer = require('multer');
const fs = require('fs');
const upload = multer({ dest: 'uploads/', limits: { fileSize: 100 * 1024 * 1024 } });

app.post('/api/facebook/upload-media', authMiddleware, upload.single('file'), async (req, res) => {
  const integration = db.facebookIntegration[req.user.id];
  if (!integration?.isConnected) return res.status(400).json({ message: 'Facebook not connected' });
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

  const { adAccountId, mediaType } = req.body; // mediaType: 'image' | 'video'
  const isMock = ['mock', 'sandbox', 'demo'].includes(integration.accessToken?.toLowerCase()?.trim());

  // Clean up temp file after response
  const cleanup = () => { try { fs.unlinkSync(req.file.path); } catch {} };

  if (isMock) {
    cleanup();
    return res.json({
      hash: 'mock_hash_' + Date.now(),
      videoId: mediaType === 'video' ? 'mock_video_' + Date.now() : null,
      name: req.file.originalname
    });
  }

  try {
    const axios = require('axios');
    const FormData = require('form-data');
    const base = 'https://graph.facebook.com/v19.0';
    const token = integration.accessToken;
    const form = new FormData();

    if (mediaType === 'video') {
      form.append('source', fs.createReadStream(req.file.path), { filename: req.file.originalname });
      form.append('access_token', token);
      const r = await axios.post(`${base}/${adAccountId}/advideos`, form, { headers: form.getHeaders() });
      cleanup();
      return res.json({ videoId: r.data.id, hash: null, name: req.file.originalname });
    } else {
      form.append('filename', fs.createReadStream(req.file.path), { filename: req.file.originalname });
      form.append('access_token', token);
      const r = await axios.post(`${base}/${adAccountId}/adimages`, form, { headers: form.getHeaders() });
      const images = r.data.images;
      const hash = images[Object.keys(images)[0]]?.hash;
      cleanup();
      return res.json({ hash, videoId: null, name: req.file.originalname });
    }
  } catch (e) {
    cleanup();
    res.status(400).json({ message: e.response?.data?.error?.message || e.message });
  }
});

// ─── FETCH PIXELS FOR AD ACCOUNT ─────────────────────────────────────────────
app.get('/api/facebook/pixels/:adAccountId', authMiddleware, async (req, res) => {
  const integration = db.facebookIntegration[req.user.id];
  if (!integration?.isConnected) return res.status(400).json({ message: 'Not connected' });
  const isMock = ['mock', 'sandbox', 'demo'].includes(integration.accessToken?.toLowerCase()?.trim());
  if (isMock) {
    return res.json([
      { id: '111111111111111', name: 'Main Website Pixel' },
      { id: '222222222222222', name: 'Checkout Pixel' }
    ]);
  }
  try {
    const axios = require('axios');
    const accountId = req.params.adAccountId;
    const r = await axios.get(`https://graph.facebook.com/v19.0/${accountId}/adspixels`, {
      params: { fields: 'id,name', access_token: integration.accessToken, limit: 100 }
    });
    res.json(r.data.data || []);
  } catch (e) {
    res.status(400).json({ message: e.response?.data?.error?.message || e.message });
  }
});

// ─── LAUNCH CAMPAIGN ON FACEBOOK ──────────────────────────────────────────────
app.post('/api/campaigns/launch', authMiddleware, async (req, res) => {
  const integration = db.facebookIntegration[req.user.id];
  if (!integration?.isConnected) return res.status(400).json({ message: 'Facebook not connected' });

  const isMock = ['mock', 'sandbox', 'demo'].includes(integration.accessToken?.toLowerCase()?.trim());
  const data = req.body;
  const axios = require('axios');
  const base = 'https://graph.facebook.com/v19.0';
  const token = integration.accessToken;
  const accountId = data.adAccountId; // e.g. act_123456789

  // Map objective to FB API value
  const objectiveMap = {
    AWARENESS: 'OUTCOME_AWARENESS',
    TRAFFIC: 'OUTCOME_TRAFFIC',
    ENGAGEMENT: 'OUTCOME_ENGAGEMENT',
    LEADS: 'OUTCOME_LEADS',
    APP_PROMOTION: 'OUTCOME_APP_PROMOTION',
    SALES: 'OUTCOME_SALES'
  };
  const fbObjective = objectiveMap[data.objective] || data.objective;

  // Map bid strategy
  const bidStrategyMap = {
    LOWEST_COST: 'LOWEST_COST_WITHOUT_CAP',
    COST_CAP: 'COST_CAP',
    BID_CAP: 'LOWEST_COST_WITH_BID_CAP',
    MINIMUM_ROAS: 'LOWEST_COST_WITH_MIN_ROAS'
  };

  let fbCampaignId, fbAdSetId, fbAdId;

  if (isMock) {
    // Sandbox — simulate IDs
    fbCampaignId = 'mock_camp_' + Date.now();
    fbAdSetId = 'mock_adset_' + Date.now();
    fbAdId = 'mock_ad_' + Date.now();
  } else {
    try {
      // ── 1. Create Campaign ──
      const campPayload = {
        name: data.campaignName,
        objective: fbObjective,
        status: data.campaignStatus,
        special_ad_categories: [],
        access_token: token
      };
      if (data.budgetType === 'CBO') {
        campPayload.budget_rebalance_flag = true;
        if (data.budgetPeriod === 'DAILY') campPayload.daily_budget = Math.round(parseFloat(data.budget) * 100);
        else campPayload.lifetime_budget = Math.round(parseFloat(data.budget) * 100);
      }
      if (data.bidStrategy && data.bidStrategy !== 'LOWEST_COST') {
        campPayload.bid_strategy = bidStrategyMap[data.bidStrategy];
      }

      const campRes = await axios.post(`${base}/${accountId}/campaigns`, campPayload);
      fbCampaignId = campRes.data.id;

      // ── 2. Create Ad Set ──
      const budget = data.budgetType === 'ABO' ? parseFloat(data.adSetBudget || data.budget) : parseFloat(data.budget);
      const targeting = {
        age_min: parseInt(data.ageMin),
        age_max: data.ageMax === '65+' ? 65 : parseInt(data.ageMax),
        genders: data.genders === 'ALL' ? [1, 2] : data.genders === 'MALE' ? [1] : [2],
        geo_locations: { countries: Array.isArray(data.countries) && data.countries.length > 0 ? data.countries : ['US'] }
      };
      if (data.interests) {
        targeting.flexible_spec = [{ interests: data.interests.split(',').map((i, idx) => ({ id: String(idx + 1), name: i.trim() })) }];
      }

      const adsetPayload = {
        name: data.adSetName,
        campaign_id: fbCampaignId,
        status: data.adSetStatus,
        targeting,
        billing_event: 'IMPRESSIONS',
        optimization_goal: data.performanceGoal,
        access_token: token
      };
      if (data.budgetPeriod === 'DAILY') adsetPayload.daily_budget = Math.round(budget * 100);
      else adsetPayload.lifetime_budget = Math.round(budget * 100);
      if (data.pixel) adsetPayload.promoted_object = { pixel_id: data.pixel, custom_event_type: data.pixelEvent };
      if (data.placementType === 'MANUAL' && data.placements?.length) {
        const pub_map = { fb_feed: 'facebook', ig_feed: 'instagram', fb_stories: 'facebook', ig_stories: 'instagram', fb_reels: 'facebook', ig_reels: 'instagram', audience_network: 'audience_network', messenger: 'messenger' };
        const pos_map = { fb_feed: 'feed', ig_feed: 'stream', fb_stories: 'story', ig_stories: 'story', fb_reels: 'reels', ig_reels: 'reels', audience_network: 'classic', messenger: 'messenger_home' };
        const publishers = [...new Set(data.placements.map(p => pub_map[p]).filter(Boolean))];
        adsetPayload.targeting.publisher_platforms = publishers;
        if (publishers.includes('facebook')) adsetPayload.targeting.facebook_positions = data.placements.filter(p => pub_map[p] === 'facebook').map(p => pos_map[p]);
        if (publishers.includes('instagram')) adsetPayload.targeting.instagram_positions = data.placements.filter(p => pub_map[p] === 'instagram').map(p => pos_map[p]);
      }

      const adsetRes = await axios.post(`${base}/${accountId}/adsets`, adsetPayload);
      fbAdSetId = adsetRes.data.id;

      // ── 3. Create Ad Creative ──
      const linkData = {
        message: data.primaryText,
        link: data.destinationUrl || 'https://facebook.com',
        name: data.headline,
        description: data.description,
        call_to_action: { type: data.callToAction }
      };
      if (data.mediaHash) linkData.image_hash = data.mediaHash;

      const storySpec = { page_id: data.pageId };
      if (data.mediaVideoId) {
        storySpec.video_data = {
          video_id: data.mediaVideoId,
          message: data.primaryText,
          title: data.headline,
          call_to_action: { type: data.callToAction, value: { link: data.destinationUrl || 'https://facebook.com' } }
        };
      } else {
        storySpec.link_data = linkData;
      }

      const creativePayload = {
        name: `${data.adName} Creative`,
        object_story_spec: storySpec,
        access_token: token
      };
      const creativeRes = await axios.post(`${base}/${accountId}/adcreatives`, creativePayload);
      const creativeId = creativeRes.data.id;

      // ── 4. Create Ad ──
      const adRes = await axios.post(`${base}/${accountId}/ads`, {
        name: data.adName,
        adset_id: fbAdSetId,
        creative: { creative_id: creativeId },
        status: data.adStatus,
        access_token: token
      });
      fbAdId = adRes.data.id;

    } catch (e) {
      const msg = e.response?.data?.error?.message || e.message;
      return res.status(400).json({ message: `Facebook API Error: ${msg}` });
    }
  }

  // Save to local DB
  const campaign = {
    id: generateId(),
    name: data.campaignName,
    objective: data.objective,
    budget: parseFloat(data.budgetType === 'CBO' ? data.budget : (data.adSetBudget || data.budget)) || 0,
    budgetType: data.budgetType,
    bidStrategy: data.bidStrategy,
    status: data.campaignStatus,
    adAccountId: data.adAccountId,
    adAccountName: data.adAccountName,
    fbCampaignId, fbAdSetId, fbAdId,
    spend: 0, revenue: 0, profit: 0, roi: 0, cpa: 0,
    userId: req.user.id,
    createdAt: new Date(), updatedAt: new Date()
  };
  db.campaigns.push(campaign);
  res.status(201).json({ message: isMock ? 'Campaign saved (sandbox)' : 'Campaign launched on Facebook!', campaign, fbCampaignId, fbAdSetId, fbAdId });
});

// ─── HEALTH CHECK ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => res.json({ status: 'OK', db: 'in-memory' }));

// ─── START ────────────────────────────────────────────────────────────────────
const PORT = 5000;
seedData().then(() => {
  app.listen(PORT, () => {
    console.log('');
    console.log('🚀 Server running at http://localhost:' + PORT);
    console.log('📦 Using in-memory database (no MongoDB needed)');
    console.log('');
    console.log('👤 Admin:    admin@example.com    / admin123');
    console.log('👤 Employee: employee@example.com / employee123');
    console.log('');
  });
});
