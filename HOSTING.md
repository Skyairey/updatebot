# UpdateBot Deployment Guide

## 🚀 Quick Deploy to Render.com (Recommended)

### Step 1: Prepare Your Code
1. Push your UpdateBot code to GitHub
2. Make repository public (or upgrade Render plan)

### Step 2: Deploy to Render
1. Go to [render.com](https://render.com)
2. Sign up with GitHub
3. Click "New Web Service"
4. Connect your GitHub repo
5. Use these settings:
   - **Build Command**: `yarn install`
   - **Start Command**: `node updateBot.js`
   - **Plan**: Free

### Step 3: Add Environment Variables
In Render dashboard, add:
```
DISCORD_TOKEN=your_actual_token_here
USER_ID=777781655313580065
THRESHOLD_INCREMENT=0.001
CHECK_INTERVAL=60000
COINGECKO_API_URL=https://api.coingecko.com/api/v3
```

### Step 4: Deploy
- Click "Create Web Service"
- Wait for deployment
- Your bot will be running 24/7!

## 🔄 Keep It Awake (Important!)

Free tier sleeps after 15min inactivity. Solutions:

### Option 1: UptimeRobot
1. Sign up at [uptimerobot.com](https://uptimerobot.com)
2. Add your Render URL for monitoring
3. It pings every 5 minutes to keep awake

### Option 2: Cron Job (in your bot)
Add this to keep it alive:
```javascript
// Add to updateBot.js
setInterval(() => {
    console.log('⏰ Keepalive ping:', new Date().toISOString());
}, 14 * 60 * 1000); // Every 14 minutes
```

## 🛡️ Security Notes
- **Never commit .env** to GitHub
- **Use Render's environment variables** for secrets
- **Keep Discord token secure**

## 💰 Cost Comparison
| Service | Free Tier | Always On? | Ease |
|---------|-----------|------------|------|
| Render | 750h/month | ❌ (sleeps) | ⭐⭐⭐⭐⭐ |
| Railway | $5 credit | ✅ | ⭐⭐⭐⭐ |
| Oracle Cloud | Forever | ✅ | ⭐⭐ |
| Home Server | Free | ✅ | ⭐ |

## 🎯 Recommended: Render.com + UptimeRobot
- **Free hosting** for your selfbot
- **24/7 uptime** with monitoring
- **Easy deployment** from GitHub
- **Perfect for small bots** like UpdateBot