require('dotenv').config();

// Test the randomization logic
function testRandomization() {
    console.log('🎲 Testing randomization pattern...\n');
    
    const baseInterval = 5; // Base 5 minutes
    const minInterval = Math.max(1, baseInterval - 2); // 3 minutes
    const maxInterval = baseInterval + 3; // 8 minutes
    
    console.log(`📊 Base interval: ${baseInterval} minutes`);
    console.log(`🎯 Random range: ${minInterval}-${maxInterval} minutes\n`);
    
    console.log('🔄 Next 10 update intervals:');
    for (let i = 1; i <= 10; i++) {
        const randomInterval = Math.floor(Math.random() * (maxInterval - minInterval + 1)) + minInterval;
        console.log(`Update ${i.toString().padStart(2)}: ${randomInterval} minutes`);
    }
    
    console.log('\n✅ This pattern helps avoid detection by Discord!');
    console.log('📈 Updates will come at unpredictable times between 3-8 minutes');
}

testRandomization();