## 🚀 Quick Setup Guide

### Step 1: Get Your Discord Token
1. Open Discord in browser (discord.com)
2. Press F12 → Network tab
3. Send any message in Discord
4. Find a request with "messages" 
5. Copy the "authorization" header value

### Step 2: Get Your User ID  
1. Discord Settings → Advanced → Enable Developer Mode
2. Right-click your username → Copy ID

### Step 3: Update .env file
```env
DISCORD_TOKEN=your_actual_token_here
USER_ID=your_actual_user_id_here
```

### Step 4: Run the bot
```bash
yarn bot
```

## 🎯 How It Works

Current HOME price: **$0.0228**

The bot will alert you when price hits these levels:
- ⬆️ **$0.02400** (up)
- 🎯 **$0.02300** (current level) 
- ⬇️ **$0.02200** (down)
- ⬇️ **$0.02100** (further down)
- ⬆️ **$0.02500** (further up)

**Every $0.001 increment = Alert! 🚨**

## ⚠️ Warning
This is a Discord selfbot - use at your own risk!