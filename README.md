# Facebook Arbitrage Campaign Management Platform

A modern, professional SaaS platform for managing Facebook advertising campaigns, tracking arbitrage profitability, and researching competitor ads. Built with React, Node.js, Express, and MongoDB.

## 🚀 Features

### Core Features
- **Campaign Management** - Create, edit, duplicate, and manage Facebook campaigns
- **Ad Sets & Ads** - Full hierarchy support (Campaign → Ad Sets → Ads)
- **Dashboard Analytics** - Real-time performance metrics and insights
- **Ad Library** - Research competitor ads with download capabilities
- **Reports & Analytics** - Track profitability, ROI, and performance metrics
- **Revenue Sources** - Integrate multiple revenue tracking sources
- **Role-Based Access** - Admin and employee roles with permission controls

### Key Capabilities
- ✅ Facebook Ads Manager-inspired UI/UX
- ✅ Real-time campaign tracking
- ✅ Revenue vs Spend analytics
- ✅ Profit/Loss calculations
- ✅ ROI monitoring
- ✅ Ad creative research
- ✅ CSV/Excel export
- ✅ Team access management
- ✅ Responsive design
- ✅ Dark/Light mode support

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (v5 or higher) - [Download](https://www.mongodb.com/try/download/community)
- **npm** or **yarn** package manager

## 🛠️ Installation

### 1. Clone or Navigate to Project Directory
```bash
cd C:\Users\lakshmi.v\Desktop\Launcher
```

### 2. Install Dependencies

Install root dependencies:
```bash
npm install
```

Install all dependencies (client + server):
```bash
npm run install-all
```

Or install separately:
```bash
# Install client dependencies
cd client
npm install

# Install server dependencies
cd ../server
npm install
```

### 3. Configure Environment Variables

The server `.env` file is already created at `server/.env`. Update if needed:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/facebook-arbitrage
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

### 4. Start MongoDB

Make sure MongoDB is running on your system:

**Windows:**
```bash
# If MongoDB is installed as a service, it should start automatically
# Otherwise, run:
mongod
```

**Mac/Linux:**
```bash
sudo systemctl start mongod
# or
brew services start mongodb-community
```

### 5. Create Initial Admin User

Once the server is running, create an admin user by making a POST request:

**Using curl:**
```bash
curl -X POST http://localhost:5000/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Admin User\",\"email\":\"admin@example.com\",\"password\":\"admin123\",\"role\":\"admin\"}"
```

**Or use the demo credentials provided in the login page**

## 🚀 Running the Application

### Development Mode (Recommended)

Run both client and server concurrently:
```bash
npm run dev
```

This will start:
- **Client** on http://localhost:3000
- **Server** on http://localhost:5000

### Run Separately

**Start Server:**
```bash
cd server
npm run dev
```

**Start Client:**
```bash
cd client
npm run dev
```

## 🔐 Demo Credentials

### Admin Account
- **Email:** admin@example.com
- **Password:** admin123

### Employee Account
- **Email:** employee@example.com
- **Password:** employee123

**Note:** You'll need to create these accounts first using the register endpoint or through the application.

## 📁 Project Structure

```
Launcher/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   │   └── Sidebar.jsx
│   │   ├── pages/         # Page components
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Campaigns.jsx
│   │   │   ├── AdSets.jsx
│   │   │   ├── Ads.jsx
│   │   │   ├── AdLibrary.jsx
│   │   │   ├── Reports.jsx
│   │   │   ├── RevenueSources.jsx
│   │   │   └── Login.jsx
│   │   ├── context/       # React context
│   │   │   └── AuthContext.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── server/                # Node.js backend
│   ├── models/           # MongoDB models
│   │   ├── User.js
│   │   ├── Campaign.js
│   │   ├── AdSet.js
│   │   ├── Ad.js
│   │   └── RevenueSource.js
│   ├── routes/           # API routes
│   │   ├── auth.js
│   │   ├── campaigns.js
│   │   ├── adsets.js
│   │   ├── ads.js
│   │   ├── adAccounts.js
│   │   ├── revenueSources.js
│   │   ├── reports.js
│   │   ├── analytics.js
│   │   └── adLibrary.js
│   ├── middleware/       # Express middleware
│   │   └── auth.js
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── package.json          # Root package.json
└── README.md
```

## 🎯 Usage Guide

### 1. Login
- Navigate to http://localhost:3000
- Use demo credentials or create a new account

### 2. Dashboard
- View top spending campaigns
- Monitor ad accounts
- Track overall performance metrics

### 3. Campaigns
- Create new campaigns with objectives and budgets
- Edit existing campaigns
- Duplicate campaigns
- Toggle campaign status (Active/Paused)
- View spend, revenue, profit, and ROI

### 4. Ad Sets
- Create ad sets under campaigns
- Set budgets and bid strategies
- Manage targeting and optimization

### 5. Ads
- Create ads under ad sets
- Set headlines, descriptions, and CTAs
- Monitor ad performance metrics

### 6. Ad Library
- Search competitor ads by keyword or brand
- Filter by country
- Download ad creatives
- Copy ad text
- View ad details and platforms

### 7. Reports
- View comprehensive performance reports
- Filter by date range, campaign, or revenue source
- Export data as CSV or Excel
- Toggle tracking settings

### 8. Revenue Sources (Admin Only)
- Add revenue tracking integrations
- Configure API keys
- Monitor revenue sync status

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Campaigns
- `GET /api/campaigns` - Get all campaigns
- `GET /api/campaigns/top-spending` - Get top 7 spending campaigns
- `POST /api/campaigns` - Create campaign
- `PUT /api/campaigns/:id` - Update campaign
- `DELETE /api/campaigns/:id` - Delete campaign

### Ad Sets
- `GET /api/adsets` - Get all ad sets
- `POST /api/adsets` - Create ad set
- `PUT /api/adsets/:id` - Update ad set
- `DELETE /api/adsets/:id` - Delete ad set

### Ads
- `GET /api/ads` - Get all ads
- `POST /api/ads` - Create ad
- `PUT /api/ads/:id` - Update ad
- `DELETE /api/ads/:id` - Delete ad

### Revenue Sources
- `GET /api/revenue-sources` - Get all sources
- `POST /api/revenue-sources` - Create source (Admin)
- `PUT /api/revenue-sources/:id` - Update source (Admin)
- `DELETE /api/revenue-sources/:id` - Delete source (Admin)

### Reports & Analytics
- `GET /api/reports` - Get reports
- `GET /api/reports/export` - Export reports
- `GET /api/analytics/stats` - Get dashboard stats

### Ad Library
- `GET /api/ad-library/search` - Search ads
- `GET /api/ad-library/download-image` - Download ad image

## 🎨 UI/UX Features

- **Facebook Ads Manager-inspired design**
- **Clean, professional interface**
- **Responsive layout** (mobile, tablet, desktop)
- **Smooth transitions and animations**
- **Interactive hover states**
- **Status badges with color coding**
- **Toggle switches for quick actions**
- **Modal dialogs for forms**
- **Search and filter capabilities**
- **Data tables with sorting**

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control (RBAC)
- Protected API routes
- Admin-only endpoints
- Secure session management

## 📊 Performance Metrics Tracked

- **Spend** - Total ad spend
- **Revenue** - Total revenue generated
- **Profit/Loss** - Revenue minus spend
- **ROI** - Return on investment percentage
- **CPA** - Cost per acquisition
- **CPC** - Cost per click
- **CPM** - Cost per thousand impressions
- **CTR** - Click-through rate
- **EPC** - Earnings per click
- **Margin %** - Profit margin percentage

## 🚀 Production Deployment

### Build for Production

```bash
# Build client
cd client
npm run build

# The build files will be in client/dist/
```

### Environment Variables for Production

Update `server/.env`:
```env
NODE_ENV=production
MONGODB_URI=your-production-mongodb-uri
JWT_SECRET=your-secure-jwt-secret
PORT=5000
```

### Deploy Options

- **Heroku** - Easy deployment with MongoDB Atlas
- **AWS** - EC2 + RDS/DocumentDB
- **DigitalOcean** - Droplets + Managed MongoDB
- **Vercel** (Frontend) + **Railway** (Backend)

## 🛠️ Customization

### Adding New Revenue Sources

Edit `client/src/pages/RevenueSources.jsx` and add to the type options:
```javascript
<option value="YOUR_SOURCE">Your Source Name</option>
```

### Changing Theme Colors

Edit `client/src/index.css` and modify CSS variables:
```css
:root {
  --primary: #1877f2;
  --success: #42b72a;
  /* ... */
}
```

## 📝 Notes

- This is a demo/starter platform with mock data for Ad Library
- For production, integrate with actual Facebook Marketing API
- Revenue source integrations need real API implementations
- MongoDB must be running for the application to work
- Default port 3000 (client) and 5000 (server)

## 🐛 Troubleshooting

### MongoDB Connection Error
```bash
# Make sure MongoDB is running
mongod

# Or check if it's running as a service
```

### Port Already in Use
```bash
# Change ports in:
# - client/vite.config.js (client port)
# - server/.env (server port)
```

### Dependencies Issues
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 📄 License

MIT License - Feel free to use this project for personal or commercial purposes.

## 🤝 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the code comments
3. Check MongoDB connection
4. Verify all dependencies are installed

## 🎉 Getting Started Checklist

- [ ] Install Node.js and MongoDB
- [ ] Clone/navigate to project directory
- [ ] Run `npm run install-all`
- [ ] Start MongoDB
- [ ] Create admin user
- [ ] Run `npm run dev`
- [ ] Open http://localhost:3000
- [ ] Login with demo credentials
- [ ] Start managing campaigns!

---

**Built with ❤️ for Facebook Arbitrage Marketers**
