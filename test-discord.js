require('dotenv').config();
const { Client } = require('discord.js-selfbot-v13');

const client = new Client({
    checkUpdate: false
});

client.on('ready', async () => {
    console.log(`✅ Logged in as ${client.user.tag}!`);
    console.log(`👤 User ID: ${client.user.id}`);
    
    // Test sending a message to yourself
    try {
        const user = await client.users.fetch(process.env.USER_ID);
        console.log(`🎯 Found user: ${user.tag}`);
        
        // Send a test DM
        await user.send('🤖 UpdateBot test - Discord connection successful!');
        console.log('✅ Test DM sent successfully!');
        
    } catch (error) {
        console.error('❌ Error sending test DM:', error.message);
    }
    
    process.exit(0);
});

client.on('error', (error) => {
    console.error('❌ Discord client error:', error);
});

console.log('🔐 Attempting to login...');
client.login(process.env.DISCORD_TOKEN).catch(error => {
    console.error('❌ Login failed:', error.message);
    process.exit(1);
});