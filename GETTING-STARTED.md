# 🚀 Getting Started Guide
## Facebook Arbitrage Campaign Management Platform

Welcome! This guide will help you get the platform up and running in minutes.

---

## 📋 Prerequisites

Before you begin, make sure you have:

1. **Node.js** (v16 or higher)
   - Download: https://nodejs.org/
   - Verify: `node --version`

2. **MongoDB** (v5 or higher)
   - Download: https://www.mongodb.com/try/download/community
   - Verify: `mongosh --version`

3. **npm** (comes with Node.js)
   - Verify: `npm --version`

---

## ⚡ Quick Start (3 Steps)

### Step 1: Check System Requirements
```bash
check-system.bat
```
This will verify all prerequisites are installed.

### Step 2: Install & Setup
```bash
setup.bat
```
This will:
- Install all dependencies
- Seed demo data
- Create demo users

### Step 3: Start the Application
```bash
start.bat
```
This will start both frontend and backend servers.

**That's it!** Open http://localhost:3000 in your browser.

---

## 🔐 Login Credentials

### Admin Account
- **Email:** admin@example.com
- **Password:** admin123
- **Access:** Full platform access including revenue sources

### Employee Account
- **Email:** employee@example.com
- **Password:** employee123
- **Access:** Campaign management only

---

## 📖 Detailed Installation

If you prefer manual installation:

### 1. Install Root Dependencies
```bash
npm install
```

### 2. Install Client Dependencies
```bash
cd client
npm install
cd ..
```

### 3. Install Server Dependencies
```bash
cd server
npm install
cd ..
```

### 4. Configure Environment
The `.env` file is already created in `server/.env`. Default settings:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/facebook-arbitrage
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

### 5. Start MongoDB
Make sure MongoDB is running:
```bash
# Windows (if not running as service)
mongod

# Mac
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### 6. Seed Demo Data
```bash
cd server
npm run seed
cd ..
```

### 7. Start Development Servers
```bash
npm run dev
```

Or start separately:
```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm run dev
```

---

## 🎯 First Steps After Login

### 1. Explore the Dashboard
- View top spending campaigns
- Check ad account summaries
- Monitor key metrics

### 2. Create Your First Campaign
1. Navigate to **Campaigns**
2. Click **Create Campaign**
3. Fill in:
   - Campaign Name
   - Objective (e.g., Conversions)
   - Daily Budget
   - Status
4. Click **Create**

### 3. Add an Ad Set
1. Navigate to **Ad Sets**
2. Click **Create Ad Set**
3. Select your campaign
4. Set budget and bid strategy
5. Click **Create**

### 4. Create an Ad
1. Navigate to **Ads**
2. Click **Create Ad**
3. Select your ad set
4. Add headline and description
5. Choose call-to-action
6. Click **Create**

### 5. Research Competitors
1. Navigate to **Ad Library**
2. Enter a brand name (try "Nike" or "Amazon")
3. Select a country
4. Click **Search**
5. Download images or copy ad text

### 6. View Reports
1. Navigate to **Reports**
2. Select date range
3. Filter by campaign or revenue source
4. Export as CSV or Excel

### 7. Add Revenue Sources (Admin Only)
1. Navigate to **Revenue Sources**
2. Click **Add Revenue Source**
3. Enter details:
   - Source Name
   - Type (Media.net, Tonic, etc.)
   - API credentials
4. Click **Add**

---

## 🎨 Platform Features

### Campaign Management
- ✅ Create, edit, duplicate campaigns
- ✅ Toggle status (Active/Paused)
- ✅ Track spend, revenue, profit, ROI
- ✅ Search and filter

### Ad Sets & Ads
- ✅ Full hierarchy support
- ✅ Budget management
- ✅ Performance tracking
- ✅ Quick actions

### Analytics
- ✅ Real-time dashboard
- ✅ Performance metrics
- ✅ Profitability tracking
- ✅ Export capabilities

### Ad Library
- ✅ Competitor research
- ✅ Download creatives
- ✅ Copy ad text
- ✅ Multi-country search

### Reports
- ✅ Comprehensive analytics
- ✅ Date filtering
- ✅ CSV/Excel export
- ✅ Toggle tracking settings

---

## 🔧 Common Tasks

### Toggle Campaign Status
1. Go to Campaigns page
2. Use the toggle switch next to any campaign
3. Status changes immediately

### Duplicate a Campaign
1. Find the campaign you want to copy
2. Click the duplicate icon
3. A copy is created with "(Copy)" suffix
4. Edit as needed

### Export Reports
1. Go to Reports page
2. Set your filters (date, campaign, etc.)
3. Click "Export CSV" or "Export Excel"
4. File downloads automatically

### Search for Ads
1. Use the search bar at the top of any list
2. Type campaign/ad set/ad name
3. Results filter in real-time

---

## 🐛 Troubleshooting

### MongoDB Connection Error
**Problem:** Can't connect to MongoDB

**Solution:**
```bash
# Check if MongoDB is running
mongosh

# If not, start it
mongod
```

### Port Already in Use
**Problem:** Port 3000 or 5000 is already in use

**Solution:**
- Change client port in `client/vite.config.js`
- Change server port in `server/.env`

### Dependencies Error
**Problem:** Module not found errors

**Solution:**
```bash
# Reinstall dependencies
npm run install-all

# Or manually
cd client && npm install
cd ../server && npm install
```

### Login Not Working
**Problem:** Can't login with demo credentials

**Solution:**
```bash
# Re-seed the database
cd server
npm run seed
```

### Page Not Loading
**Problem:** Blank page or errors

**Solution:**
1. Check browser console for errors
2. Verify both servers are running
3. Clear browser cache
4. Try incognito/private mode

---

## 📱 Browser Support

Recommended browsers:
- ✅ Chrome (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Edge (latest)

---

## 🎓 Learning Resources

### Understanding the Hierarchy
```
Campaign
  └── Ad Set 1
      ├── Ad 1
      ├── Ad 2
      └── Ad 3
  └── Ad Set 2
      ├── Ad 4
      └── Ad 5
```

### Key Metrics Explained

**Spend:** Total amount spent on ads
**Revenue:** Total earnings from campaigns
**Profit:** Revenue minus Spend
**ROI:** Return on Investment percentage
**CPA:** Cost Per Acquisition
**CPC:** Cost Per Click
**CPM:** Cost Per 1000 Impressions
**CTR:** Click-Through Rate
**EPC:** Earnings Per Click

---

## 🔒 Security Best Practices

### For Production Use:

1. **Change JWT Secret**
   - Edit `server/.env`
   - Use a strong random string

2. **Use Strong Passwords**
   - Change default demo passwords
   - Use password manager

3. **Enable HTTPS**
   - Use SSL certificate
   - Configure reverse proxy

4. **Regular Backups**
   - Backup MongoDB regularly
   - Store backups securely

5. **Update Dependencies**
   - Run `npm audit` regularly
   - Update packages with fixes

---

## 📊 Understanding the Dashboard

### Metric Cards
- **Total Spend:** Sum of all campaign spending
- **Total Revenue:** Sum of all revenue
- **Total Profit:** Revenue minus Spend
- **Average ROI:** Overall return percentage

### Top Campaigns Widget
Shows your 7 highest-spending campaigns with:
- Campaign name
- Current status
- Spend amount
- Revenue
- Profit/Loss
- ROI percentage

### Ad Accounts Widget
Displays all connected ad accounts with:
- Account name
- Account ID
- Last 7 days spend
- Account status

---

## 🎯 Tips for Success

1. **Start Small**
   - Create one campaign first
   - Test with low budgets
   - Scale what works

2. **Monitor Daily**
   - Check dashboard every morning
   - Review top campaigns
   - Pause underperformers

3. **Use Ad Library**
   - Research competitors regularly
   - Save successful ad formats
   - Test similar approaches

4. **Track Everything**
   - Enable all tracking toggles
   - Export reports weekly
   - Analyze trends

5. **Organize Well**
   - Use clear naming conventions
   - Group related campaigns
   - Document strategies

---

## 🚀 Next Steps

Now that you're set up:

1. ✅ Explore all pages
2. ✅ Create test campaigns
3. ✅ Try the Ad Library
4. ✅ Generate reports
5. ✅ Customize settings
6. ✅ Add team members (if admin)
7. ✅ Configure revenue sources
8. ✅ Set up real integrations

---

## 📞 Getting Help

### Documentation
- `README.md` - Complete documentation
- `QUICKSTART.md` - Quick reference
- `CONFIGURATION.md` - Configuration guide
- `FEATURES.md` - Feature list

### Troubleshooting
1. Check the troubleshooting section above
2. Review browser console for errors
3. Check server logs in terminal
4. Verify MongoDB is running
5. Ensure all dependencies are installed

### Common Questions

**Q: Can I use this in production?**
A: Yes! Just update the JWT secret and use a production MongoDB instance.

**Q: How do I add team members?**
A: Use the register endpoint or create users via MongoDB.

**Q: Can I customize the UI?**
A: Yes! Edit the CSS variables in `client/src/index.css`.

**Q: How do I integrate real Facebook ads?**
A: You'll need to implement the Facebook Marketing API integration.

**Q: Is this free to use?**
A: Yes, the platform is open source (MIT License).

---

## 🎉 You're Ready!

You now have a fully functional Facebook Arbitrage Campaign Management Platform.

**Happy Campaign Managing! 🚀**

---

**Need more help?** Check the other documentation files or review the code comments for detailed explanations.
