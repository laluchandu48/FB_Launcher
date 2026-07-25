# 🚀 Quick Reference Card

## Facebook Arbitrage Campaign Management Platform

---

## ⚡ Quick Commands

```bash
# Check system requirements
check-system.bat

# Install everything and seed data
setup.bat

# Start the application
start.bat

# Or manually start both servers
npm run dev
```

---

## 🌐 URLs

- **Frontend:** http://localhost:3000
- **Backend:** http://localhost:5000
- **Health Check:** http://localhost:5000/api/health

---

## 🔐 Demo Login

**Admin:**
- Email: admin@example.com
- Password: admin123

**Employee:**
- Email: employee@example.com
- Password: employee123

---

## 📁 Important Files

| File | Purpose |
|------|---------|
| `README.md` | Complete documentation |
| `QUICKSTART.md` | Quick start guide |
| `GETTING-STARTED.md` | Detailed setup guide |
| `CONFIGURATION.md` | Configuration options |
| `FEATURES.md` | Complete feature list |
| `PROJECT-CHECKLIST.md` | Implementation checklist |

---

## 🛠️ Common Commands

### Installation
```bash
npm run install-all          # Install all dependencies
cd server && npm run seed    # Seed demo data
```

### Development
```bash
npm run dev                  # Start both servers
npm run client              # Start frontend only
npm run server              # Start backend only
```

### Database
```bash
mongod                      # Start MongoDB
mongosh                     # MongoDB shell
```

---

## 📊 Platform Features

✅ Campaign Management
✅ Ad Sets & Ads
✅ Dashboard Analytics
✅ Ad Library Research
✅ Reports & Export
✅ Revenue Sources
✅ Team Access Control
✅ Role-Based Permissions

---

## 🎯 Navigation

- **Dashboard** - Overview and metrics
- **Campaigns** - Manage campaigns
- **Ad Sets** - Manage ad sets
- **Ads** - Manage ads
- **Ad Library** - Research competitors
- **Reports** - Analytics and export
- **Revenue Sources** - Admin only

---

## 🔧 Troubleshooting

**MongoDB not running?**
```bash
mongod
```

**Port in use?**
- Change in `client/vite.config.js` (frontend)
- Change in `server/.env` (backend)

**Dependencies error?**
```bash
npm run install-all
```

**Login not working?**
```bash
cd server && npm run seed
```

---

## 📞 Support

1. Check documentation files
2. Review browser console
3. Check server logs
4. Verify MongoDB is running
5. Ensure dependencies are installed

---

## 🎉 You're Ready!

Open http://localhost:3000 and start managing campaigns!

---

**Built for Facebook Arbitrage Marketers | Production Ready**
