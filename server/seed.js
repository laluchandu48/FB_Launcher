const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Campaign = require('./models/Campaign');
const AdSet = require('./models/AdSet');
const Ad = require('./models/Ad');
const RevenueSource = require('./models/RevenueSource');

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/facebook-arbitrage');
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Campaign.deleteMany({});
    await AdSet.deleteMany({});
    await Ad.deleteMany({});
    await RevenueSource.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create users (pass plain text passwords, the User model's pre-save hook will hash them)
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'admin123',
      role: 'admin'
    });

    const employee = await User.create({
      name: 'John Employee',
      email: 'employee@example.com',
      password: 'employee123',
      role: 'employee'
    });

    console.log('👤 Created users');

    // Create campaigns
    const campaigns = await Campaign.create([
      {
        name: 'Summer Sale Campaign',
        objective: 'CONVERSIONS',
        budget: 500,
        status: 'ACTIVE',
        spend: 3420.50,
        revenue: 5890.75,
        profit: 2470.25,
        roi: 72.2,
        cpa: 12.50,
        userId: admin._id
      },
      {
        name: 'Black Friday Deals',
        objective: 'TRAFFIC',
        budget: 1000,
        status: 'ACTIVE',
        spend: 8750.00,
        revenue: 15200.00,
        profit: 6450.00,
        roi: 73.7,
        cpa: 8.75,
        userId: admin._id
      },
      {
        name: 'Product Launch',
        objective: 'BRAND_AWARENESS',
        budget: 300,
        status: 'ACTIVE',
        spend: 2100.00,
        revenue: 3800.00,
        profit: 1700.00,
        roi: 81.0,
        cpa: 15.00,
        userId: admin._id
      },
      {
        name: 'Holiday Special',
        objective: 'CONVERSIONS',
        budget: 750,
        status: 'PAUSED',
        spend: 1250.00,
        revenue: 1890.00,
        profit: 640.00,
        roi: 51.2,
        cpa: 18.50,
        userId: admin._id
      },
      {
        name: 'Spring Collection',
        objective: 'ENGAGEMENT',
        budget: 400,
        status: 'ACTIVE',
        spend: 980.00,
        revenue: 1650.00,
        profit: 670.00,
        roi: 68.4,
        cpa: 14.00,
        userId: admin._id
      }
    ]);

    console.log('📢 Created campaigns');

    // Create ad sets
    const adSets = await AdSet.create([
      {
        name: 'US Audience 18-35',
        campaignId: campaigns[0]._id,
        budget: 200,
        bidStrategy: 'LOWEST_COST',
        status: 'ACTIVE',
        spend: 1500.00,
        revenue: 2800.00,
        roi: 86.7,
        cpa: 10.00,
        userId: admin._id
      },
      {
        name: 'UK Audience 25-45',
        campaignId: campaigns[0]._id,
        budget: 150,
        bidStrategy: 'COST_CAP',
        status: 'ACTIVE',
        spend: 1200.00,
        revenue: 2100.00,
        roi: 75.0,
        cpa: 12.00,
        userId: admin._id
      },
      {
        name: 'Mobile Users',
        campaignId: campaigns[1]._id,
        budget: 500,
        bidStrategy: 'LOWEST_COST',
        status: 'ACTIVE',
        spend: 4500.00,
        revenue: 8000.00,
        roi: 77.8,
        cpa: 9.00,
        userId: admin._id
      }
    ]);

    console.log('📊 Created ad sets');

    // Create ads
    await Ad.create([
      {
        name: 'Summer Sale Ad 1',
        adSetId: adSets[0]._id,
        headline: 'Get 50% Off Summer Collection',
        description: 'Limited time offer! Shop now and save big on all summer items.',
        callToAction: 'SHOP_NOW',
        status: 'ACTIVE',
        spend: 750.00,
        revenue: 1400.00,
        roi: 86.7,
        ctr: 2.5,
        cpc: 0.85,
        cpm: 12.50,
        userId: admin._id
      },
      {
        name: 'Summer Sale Ad 2',
        adSetId: adSets[0]._id,
        headline: 'Summer Styles You\'ll Love',
        description: 'Discover trending summer fashion at unbeatable prices.',
        callToAction: 'LEARN_MORE',
        status: 'ACTIVE',
        spend: 650.00,
        revenue: 1200.00,
        roi: 84.6,
        ctr: 2.8,
        cpc: 0.75,
        cpm: 11.20,
        userId: admin._id
      },
      {
        name: 'Black Friday Special',
        adSetId: adSets[2]._id,
        headline: 'Black Friday Mega Sale',
        description: 'Up to 70% off on selected items. Don\'t miss out!',
        callToAction: 'SHOP_NOW',
        status: 'ACTIVE',
        spend: 2200.00,
        revenue: 4000.00,
        roi: 81.8,
        ctr: 3.2,
        cpc: 0.65,
        cpm: 10.80,
        userId: admin._id
      }
    ]);

    console.log('🎨 Created ads');

    // Create revenue sources
    await RevenueSource.create([
      {
        name: 'Media.net Main Account',
        type: 'MEDIA_NET',
        apiKey: 'demo_api_key_123',
        apiSecret: 'demo_secret_456',
        isActive: true,
        totalRevenue: 12500.00,
        lastSyncedAt: new Date(),
        userId: admin._id
      },
      {
        name: 'Tonic Revenue',
        type: 'TONIC',
        apiKey: 'tonic_key_789',
        apiSecret: 'tonic_secret_012',
        isActive: true,
        totalRevenue: 8900.00,
        lastSyncedAt: new Date(),
        userId: admin._id
      }
    ]);

    console.log('💰 Created revenue sources');

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📝 Demo Credentials:');
    console.log('Admin: admin@example.com / admin123');
    console.log('Employee: employee@example.com / employee123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
