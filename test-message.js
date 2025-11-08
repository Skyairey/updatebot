require('dotenv').config();
const { Client } = require('discord.js-selfbot-v13');

const client = new Client({
    checkUpdate: false
});

client.on('ready', async () => {
    console.log(`✅ Logged in as ${client.user.tag}!`);
    console.log(`👤 Your User ID: ${client.user.id}`);
    
    // Get target user ID from command line or env
    const targetUserId = process.argv[2] || process.env.TARGET_USER_ID;
    
    if (!targetUserId || targetUserId === 'another_user_id_here') {
        console.log('❌ Please provide a target user ID:');
        console.log('   node test-message.js USER_ID_HERE');
        console.log('   or update TARGET_USER_ID in .env file');
        process.exit(1);
    }
    
    try {
        console.log(`🎯 Attempting to message user: ${targetUserId}`);
        
        // Fetch the target user
        const targetUser = await client.users.fetch(targetUserId);
        console.log(`✅ Found user: ${targetUser.tag}`);
        
        // Send a test message
        const testMessage = `🤖 **UpdateBot Test Message**
        
Hello! This is a test message from UpdateBot.
        
Current time: ${new Date().toLocaleString()}
        
If you're receiving this, the Discord selfbot is working correctly! 🎉`;

        await targetUser.send(testMessage);
        console.log('✅ Test message sent successfully!');
        
        // Also test with an embed-style message (simplified for selfbot)
        const embedMessage = {
            content: '🚀 **UpdateBot Embed Test**',
            embeds: [{
                title: '🚀 UpdateBot Test',
                description: 'Testing embed message functionality',
                color: 0x00ff00,
                fields: [
                    {
                        name: '💰 Feature',
                        value: 'HOME Token Price Monitoring',
                        inline: true
                    },
                    {
                        name: '⏰ Status', 
                        value: 'Testing Phase',
                        inline: true
                    }
                ],
                timestamp: new Date().toISOString(),
                footer: {
                    text: 'UpdateBot • Discord Selfbot'
                }
            }]
        };
        
        await targetUser.send(embedMessage);
        console.log('✅ Embed message sent successfully!');
        
    } catch (error) {
        console.error('❌ Error sending message:', error.message);
        
        if (error.message.includes('Cannot send messages to this user')) {
            console.log('💡 This usually means:');
            console.log('   - The user has DMs disabled');
            console.log('   - You don\'t share a server with them');
            console.log('   - The user has blocked you');
        }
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