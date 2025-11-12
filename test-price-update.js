require('dotenv').config();
const { Client } = require('discord.js-selfbot-v13');
const CoinGeckoService = require('./src/services/coinGeckoService');
const DiscordService = require('./src/services/discordService');

async function testPriceUpdate() {
    console.log('🧪 Testing price update message...\n');
    
    try {
        // Initialize services
        const coinGecko = new CoinGeckoService();
        const discord = new DiscordService();
        
        // Login to Discord
        await discord.login(process.env.DISCORD_TOKEN);
        console.log('✅ Discord connected');
        
        // Get current price
        const priceData = await coinGecko.getHomePrice();
        console.log(`📊 Current HOME price: $${priceData.price.toFixed(6)}`);
        
        // Calculate next levels
        const thresholdIncrement = 0.001;
        const nextUpLevel = Math.ceil(priceData.price / thresholdIncrement) * thresholdIncrement;
        const nextDownLevel = Math.floor(priceData.price / thresholdIncrement) * thresholdIncrement;
        
        // Create and send price update
        const embed = discord.createPriceUpdate(priceData, nextUpLevel, nextDownLevel);
        await discord.sendDM(process.env.USER_ID, embed);
        
        console.log('✅ Price update sent successfully!');
        console.log(`📤 Sent to user: ${process.env.USER_ID}`);
        
        // Cleanup
        discord.disconnect();
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
    
    process.exit(0);
}

testPriceUpdate();