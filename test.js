require('dotenv').config();
const CoinGeckoService = require('./src/services/coinGeckoService');

async function testPriceFetch() {
    console.log('🧪 Testing CoinGecko API connection...\n');
    
    const coinGecko = new CoinGeckoService();
    
    try {
        // Test basic price fetch
        console.log('📊 Fetching current HOME price...');
        const priceData = await coinGecko.getHomePrice();
        
        console.log('✅ Price fetch successful!');
        console.log(`💰 Current Price: $${coinGecko.formatPrice(priceData.price)}`);
        console.log(`📈 24h Change: ${coinGecko.formatChange(priceData.change24h)}`);
        console.log(`🕐 Last Updated: ${priceData.lastUpdated}`);
        
        // Test threshold calculation
        const increment = 0.001;
        const currentLevel = Math.round(priceData.price / increment) * increment;
        const nextUp = currentLevel + increment;
        const nextDown = currentLevel - increment;
        
        console.log('\n🎯 Threshold Levels:');
        console.log(`⬆️  Next up: $${nextUp.toFixed(5)}`);
        console.log(`🎯 Current level: $${currentLevel.toFixed(5)}`);
        console.log(`⬇️  Next down: $${nextDown.toFixed(5)}`);
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

// Run test if this file is executed directly
if (require.main === module) {
    testPriceFetch();
}

module.exports = testPriceFetch;