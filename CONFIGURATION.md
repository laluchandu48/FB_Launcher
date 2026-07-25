# Configuration Guide

## Environment Variables

### Server Configuration (`server/.env`)

```env
# Server Port
PORT=5000

# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/facebook-arbitrage

# JWT Secret (Change this in production!)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Environment
NODE_ENV=development
```

### Production Settings

For production deployment, update these values:

```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/facebook-arbitrage
JWT_SECRET=generate-a-strong-random-secret-key
PORT=5000
```

## Client Configuration

### API Proxy (`client/vite.config.js`)

The client is configured to proxy API requests to the backend:

```javascript
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:5000',
      changeOrigin: true
    }
  }
}
```

For production, update the API base URL in your deployment.

## Database Configuration

### MongoDB Connection String Formats

**Local MongoDB:**
```
mongodb://localhost:27017/facebook-arbitrage
```

**MongoDB Atlas (Cloud):**
```
mongodb+srv://username:password@cluster.mongodb.net/facebook-arbitrage?retryWrites=true&w=majority
```

**MongoDB with Authentication:**
```
mongodb://username:password@localhost:27017/facebook-arbitrage?authSource=admin
```

## Security Configuration

### JWT Secret

Generate a strong JWT secret for production:

```bash
# Using Node.js
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Or use an online generator
# https://www.grc.com/passwords.htm
```

### Password Requirements

Default password hashing uses bcrypt with 10 rounds. To change:

Edit `server/models/User.js`:
```javascript
this.password = await bcrypt.hash(this.password, 12); // Increase rounds
```

## Port Configuration

### Change Client Port

Edit `client/vite.config.js`:
```javascript
server: {
  port: 3001, // Change to desired port
}
```

### Change Server Port

Edit `server/.env`:
```env
PORT=5001
```

## CORS Configuration

By default, CORS is enabled for all origins in development.

For production, edit `server/server.js`:

```javascript
app.use(cors({
  origin: 'https://yourdomain.com',
  credentials: true
}));
```

## Facebook API Integration (Future)

To integrate with Facebook Marketing API:

1. Create a Facebook App at https://developers.facebook.com
2. Get your App ID and App Secret
3. Add to `server/.env`:

```env
FACEBOOK_APP_ID=your_app_id
FACEBOOK_APP_SECRET=your_app_secret
FACEBOOK_ACCESS_TOKEN=your_access_token
```

4. Install Facebook SDK:
```bash
npm install facebook-nodejs-business-sdk
```

## Revenue Source API Configuration

### Media.net Integration

Add to `server/.env`:
```env
MEDIANET_API_KEY=your_api_key
MEDIANET_API_SECRET=your_api_secret
```

### Custom Revenue Source

To add a custom revenue source:

1. Add the type to `server/models/RevenueSource.js`:
```javascript
type: {
  type: String,
  enum: ['MEDIA_NET', 'TONIC', 'PREDICTO', 'CUSTOM', 'YOUR_SOURCE'],
}
```

2. Add to the frontend in `client/src/pages/RevenueSources.jsx`:
```javascript
<option value="YOUR_SOURCE">Your Source Name</option>
```

## Email Configuration (Optional)

For email notifications, add to `server/.env`:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

Install nodemailer:
```bash
cd server
npm install nodemailer
```

## Logging Configuration

For production logging, consider adding Winston:

```bash
cd server
npm install winston
```

Create `server/config/logger.js`:
```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

module.exports = logger;
```

## Performance Optimization

### Enable Compression

```bash
cd server
npm install compression
```

In `server/server.js`:
```javascript
const compression = require('compression');
app.use(compression());
```

### Enable Rate Limiting

```bash
cd server
npm install express-rate-limit
```

In `server/server.js`:
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

## Backup Configuration

### Automated MongoDB Backups

Create a backup script `server/backup.js`:

```javascript
const { exec } = require('child_process');
const path = require('path');

const backupDir = path.join(__dirname, 'backups');
const timestamp = new Date().toISOString().replace(/:/g, '-');
const backupPath = path.join(backupDir, `backup-${timestamp}`);

exec(`mongodump --uri="${process.env.MONGODB_URI}" --out="${backupPath}"`, (error, stdout, stderr) => {
  if (error) {
    console.error('Backup failed:', error);
    return;
  }
  console.log('Backup completed:', backupPath);
});
```

Run daily with cron or Task Scheduler.

## Monitoring Configuration

### Health Check Endpoint

Already configured at `/api/health`

Test with:
```bash
curl http://localhost:5000/api/health
```

### Add Uptime Monitoring

Use services like:
- UptimeRobot (https://uptimerobot.com)
- Pingdom (https://www.pingdom.com)
- StatusCake (https://www.statuscake.com)

## Deployment Checklist

Before deploying to production:

- [ ] Change JWT_SECRET to a strong random value
- [ ] Update MONGODB_URI to production database
- [ ] Set NODE_ENV=production
- [ ] Configure CORS for your domain
- [ ] Enable HTTPS/SSL
- [ ] Set up automated backups
- [ ] Configure monitoring
- [ ] Enable rate limiting
- [ ] Set up error logging
- [ ] Test all API endpoints
- [ ] Review security settings
- [ ] Set up CI/CD pipeline

## Support

For configuration issues:
1. Check the logs in the console
2. Verify environment variables are set correctly
3. Ensure MongoDB is running and accessible
4. Check firewall settings for port access
5. Review the README.md for troubleshooting

---

**Need help?** Check the documentation or review the code comments for detailed explanations.
