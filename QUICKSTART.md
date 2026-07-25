# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies
```bash
npm run install-all
```

### Step 2: Start MongoDB
Make sure MongoDB is running on your system.

**Windows:**
- MongoDB should start automatically if installed as a service
- Or run `mongod` in a terminal

**Mac:**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
```

### Step 3: Seed Demo Data (Optional but Recommended)
```bash
cd server
node seed.js
cd ..
```

This will create:
- Admin user: admin@example.com / admin123
- Employee user: employee@example.com / employee123
- Sample campaigns, ad sets, and ads
- Revenue sources

### Step 4: Start the Application
```bash
npm run dev
```

This starts both:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

### Step 5: Login
1. Open http://localhost:3000 in your browser
2. Login with:
   - **Email:** admin@example.com
   - **Password:** admin123

## 🎯 What to Try First

1. **Dashboard** - View your campaign performance overview
2. **Campaigns** - Create a new campaign or edit existing ones
3. **Ad Library** - Search for competitor ads (try "Nike" or "Amazon")
4. **Reports** - View detailed analytics and export data
5. **Revenue Sources** - Add your revenue tracking integrations (Admin only)

## 📱 Features to Explore

### Campaign Management
- Click "Create Campaign" to add a new campaign
- Toggle campaigns on/off with the switch
- Click Edit icon to modify campaigns
- Click Duplicate icon to copy campaigns

### Ad Sets & Ads
- Navigate through the hierarchy: Campaigns → Ad Sets → Ads
- Create ad sets under campaigns
- Create ads under ad sets

### Ad Library
- Search for any brand or keyword
- Select a country from the dropdown
- Download ad images
- Copy ad text
- View ad details

### Reports
- Toggle tracking settings
- Filter by date range
- Export as CSV or Excel
- View profitability metrics

## 🔧 Troubleshooting

### MongoDB Not Running
```bash
# Check if MongoDB is running
mongosh

# If not, start it:
# Windows: mongod
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod
```

### Port Already in Use
If port 3000 or 5000 is already in use:

**Change Client Port:**
Edit `client/vite.config.js`:
```javascript
server: {
  port: 3001, // Change to any available port
}
```

**Change Server Port:**
Edit `server/.env`:
```
PORT=5001
```

### Dependencies Error
```bash
# Clear and reinstall
rm -rf node_modules package-lock.json
npm install
cd client && rm -rf node_modules package-lock.json && npm install
cd ../server && rm -rf node_modules package-lock.json && npm install
```

## 📚 Next Steps

1. **Customize the UI** - Edit colors in `client/src/index.css`
2. **Add Real Integrations** - Connect Facebook Marketing API
3. **Deploy to Production** - Follow deployment guide in README.md
4. **Add Team Members** - Create employee accounts
5. **Set Up Revenue Sources** - Configure your revenue tracking APIs

## 💡 Tips

- Use the search bars to quickly find campaigns, ad sets, or ads
- Export reports regularly for offline analysis
- Toggle campaign status instead of deleting for better tracking
- Use the duplicate feature to quickly create similar campaigns
- Check the Dashboard daily for performance insights

## 🎉 You're All Set!

Start managing your Facebook arbitrage campaigns like a pro!

For detailed documentation, see README.md
