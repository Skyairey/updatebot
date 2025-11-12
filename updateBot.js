require('dotenv').config();
const PriceMonitor = require('./src/services/priceMonitor');

class UpdateBot {
    constructor() {
        this.monitor = null;
        this.config = {
            thresholdIncrement: parseFloat(process.env.THRESHOLD_INCREMENT) || 0.001,
            checkInterval: parseInt(process.env.CHECK_INTERVAL) || 60000,
            sendUpdatesEvery: parseInt(process.env.SEND_UPDATES_EVERY) || 10,
            channelId: process.env.CHANNEL_ID,
            userId: process.env.USER_ID, // If not provided, will use token owner
            token: process.env.DISCORD_TOKEN
        };

        this.validateConfig();
    }

    /**
     * Validate configuration
     */
    validateConfig() {
        if (!this.config.token) {
            throw new Error('❌ DISCORD_TOKEN is required in .env file');
        }

        if (!this.config.channelId && !this.config.userId) {
            console.warn('⚠️  Neither CHANNEL_ID nor USER_ID is set. Alerts will not be sent.');
        }

        console.log('✅ Configuration validated');
        console.log(`🎯 Threshold increment: $${this.config.thresholdIncrement} (alerts on levels like $0.02200, $0.02300, etc.)`);
        console.log(`⏱️  Check interval: ${this.config.checkInterval / 1000} seconds`);
        console.log(`📋 Channel ID: ${this.config.channelId || 'Not set'}`);
        console.log(`👤 User ID: ${this.config.userId || 'Not set'}`);
    }

    /**
     * Start the UpdateBot
     */
    async start() {
        try {
            console.log('🚀 Starting UpdateBot...');
            
            // Create and initialize price monitor
            this.monitor = new PriceMonitor(this.config);
            await this.monitor.initialize(this.config.token);
            
            // Start monitoring
            await this.monitor.startMonitoring();
            
            console.log('✅ UpdateBot started successfully!');
            console.log('📊 Monitoring HOME token price...');
            
            // Set up graceful shutdown
            this.setupGracefulShutdown();
            
        } catch (error) {
            console.error('❌ Failed to start UpdateBot:', error.message);
            process.exit(1);
        }
    }

    /**
     * Stop the UpdateBot
     */
    async stop() {
        console.log('⏹️  Stopping UpdateBot...');
        
        if (this.monitor) {
            this.monitor.cleanup();
        }
        
        console.log('✅ UpdateBot stopped successfully');
    }

    /**
     * Set up graceful shutdown handlers
     */
    setupGracefulShutdown() {
        const gracefulShutdown = async (signal) => {
            console.log(`\n📡 Received ${signal}. Shutting down gracefully...`);
            await this.stop();
            process.exit(0);
        };

        process.on('SIGINT', gracefulShutdown);
        process.on('SIGTERM', gracefulShutdown);
        process.on('SIGUSR2', gracefulShutdown); // For nodemon
    }

    /**
     * Update monitoring threshold increment
     * @param {number} newIncrement - New threshold increment
     */
    updateThresholdIncrement(newIncrement) {
        if (this.monitor) {
            this.monitor.updateConfig({ thresholdIncrement: newIncrement });
            this.config.thresholdIncrement = newIncrement;
        }
    }

    /**
     * Update check interval
     * @param {number} newInterval - New check interval in milliseconds
     */
    updateInterval(newInterval) {
        if (this.monitor) {
            this.monitor.updateConfig({ checkInterval: newInterval });
            this.config.checkInterval = newInterval;
        }
    }

    /**
     * Get current status
     * @returns {Object} Current status information
     */
    getStatus() {
        if (!this.monitor) {
            return { status: 'stopped' };
        }

        return {
            status: 'running',
            config: this.config,
            monitor: this.monitor.getStatus()
        };
    }
}

// Create and start the bot if this file is run directly
if (require.main === module) {
    const bot = new UpdateBot();
    
    // Display startup banner
    console.log(`
╔══════════════════════════════════════╗
║            🤖 UpdateBot              ║
║        HOME Token Price Monitor      ║
║                                      ║
║   ⚠️  WARNING: This is a selfbot     ║
║   Use at your own risk!              ║
╚══════════════════════════════════════╝
    `);

    bot.start().catch((error) => {
        console.error('❌ Fatal error:', error.message);
        process.exit(1);
    });
}

module.exports = UpdateBot;