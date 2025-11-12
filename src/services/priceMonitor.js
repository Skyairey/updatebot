const CoinGeckoService = require('./coinGeckoService');
const DiscordService = require('./discordService');

class PriceMonitor {
    constructor(config) {
        this.coinGecko = new CoinGeckoService();
        this.discord = new DiscordService();
        
        this.thresholdIncrement = config.thresholdIncrement || 0.001;
        this.checkInterval = config.checkInterval;
        this.channelId = config.channelId;
        this.userId = config.userId;
        
        this.lastPrice = null;
        this.lastTriggeredLevel = null;
        this.intervalId = null;
        this.alertSent = false;
        this.isRunning = false;
        this.priceCheckCount = 0; // Track how many checks we've done
        this.sendUpdatesEvery = config.sendUpdatesEvery || 10; // Base interval
        this.nextUpdateAt = this.generateRandomUpdateInterval(); // Random interval for next update
    }

    /**
     * Generate a random update interval to avoid detection patterns
     * Returns a random number between 4-8 minutes (if checking every minute)
     * @returns {number} Random interval for next update
     */
    generateRandomUpdateInterval() {
        const baseInterval = this.sendUpdatesEvery; // e.g., 5
        const minInterval = Math.max(1, baseInterval - 2); // e.g., 3
        const maxInterval = baseInterval + 3; // e.g., 8
        
        const randomInterval = Math.floor(Math.random() * (maxInterval - minInterval + 1)) + minInterval;
        console.log(`🎲 Next price update in ${randomInterval} checks (~${randomInterval} minutes)`);
        return randomInterval;
    }

    /**
     * Initialize the Discord connection
     * @param {string} token - Discord user token
     */
    async initialize(token) {
        try {
            await this.discord.login(token);
            
            // If no userId specified, use the token owner (selfbot user)
            if (!this.userId || this.userId === 'your_user_id_here') {
                this.userId = this.discord.client.user.id;
                console.log(`🔄 Auto-detected User ID: ${this.userId} (${this.discord.client.user.tag})`);
            }
            
            console.log('✅ Discord service initialized successfully');
        } catch (error) {
            console.error('❌ Failed to initialize Discord service:', error.message);
            throw error;
        }
    }

    /**
     * Start monitoring the HOME token price
     */
    async startMonitoring() {
        if (this.isRunning) {
            console.log('⚠️  Monitoring is already running');
            return;
        }

        console.log(`🔍 Starting HOME price monitoring...`);
        console.log(`🎯 Threshold increment: $${this.thresholdIncrement} (alerts on round levels like $0.02200, $0.02300, etc.)`);
        console.log(`⏱️  Check interval: ${this.checkInterval / 1000} seconds`);
        console.log(`🎲 Random updates: Every ${this.sendUpdatesEvery - 2}-${this.sendUpdatesEvery + 3} minutes (randomized)`);

        this.isRunning = true;
        
        // Initial price check
        await this.checkPrice();

        // Set up interval for regular checks
        this.intervalId = setInterval(async () => {
            await this.checkPrice();
        }, this.checkInterval);

        console.log('✅ Monitoring started successfully');
    }

    /**
     * Stop monitoring
     */
    stopMonitoring() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        
        this.isRunning = false;
        console.log('⏹️  Monitoring stopped');
    }

    /**
     * Check the current price and send alerts if needed
     */
    async checkPrice() {
        try {
            const priceData = await this.coinGecko.getHomePrice();
            const currentPrice = priceData.price;
            
            console.log(`💰 Current HOME price: $${this.coinGecko.formatPrice(currentPrice)} ${this.coinGecko.formatChange(priceData.change24h)}`);

            this.priceCheckCount++;

            // Check if threshold conditions are met
            if (this.shouldSendAlert(currentPrice)) {
                await this.sendAlert(priceData);
            }
            // Send regular price updates at random intervals
            else if (this.priceCheckCount >= this.nextUpdateAt) {
                await this.sendPriceUpdate(priceData);
                // Reset counter and generate new random interval
                this.priceCheckCount = 0;
                this.nextUpdateAt = this.generateRandomUpdateInterval();
            }

            this.lastPrice = currentPrice;

        } catch (error) {
            console.error('❌ Error checking price:', error.message);
        }
    }

    /**
     * Determine if an alert should be sent based on crossing threshold levels
     * @param {number} currentPrice - Current price of HOME token
     * @returns {boolean} Whether to send an alert
     */
    shouldSendAlert(currentPrice) {
        // First time checking
        if (this.lastPrice === null) {
            // Set initial level but don't alert
            this.lastTriggeredLevel = this.getNearestThresholdLevel(currentPrice);
            return false;
        }

        const currentLevel = this.getNearestThresholdLevel(currentPrice);
        const lastLevel = this.getNearestThresholdLevel(this.lastPrice);

        // Price crossed a new threshold level
        if (currentLevel !== lastLevel && currentLevel !== this.lastTriggeredLevel) {
            this.lastTriggeredLevel = currentLevel;
            return true;
        }

        return false;
    }

    /**
     * Get the nearest threshold level for a given price
     * @param {number} price - Price to check
     * @returns {number} Nearest threshold level
     */
    getNearestThresholdLevel(price) {
        // Round to nearest increment (e.g., 0.02274 -> 0.023)
        return Math.round(price / this.thresholdIncrement) * this.thresholdIncrement;
    }

    /**
     * Send price alert to Discord
     * @param {Object} priceData - Price data from CoinGecko
     */
    async sendAlert(priceData) {
        try {
            const currentPrice = priceData.price;
            const currentLevel = this.getNearestThresholdLevel(currentPrice);
            const direction = currentPrice >= currentLevel ? 'reached' : 'hit';
            
            console.log(`🚨 ALERT: HOME price ${direction} threshold level $${currentLevel.toFixed(5)}!`);

            // Create embed message
            const embed = this.discord.createLevelAlert(priceData, currentLevel);

            // Send DM if specified (prioritizing DM over channel)
            if (this.userId) {
                await this.discord.sendDM(this.userId, embed);
            } else if (this.channelId) {
                await this.discord.sendMessage(this.channelId, embed);
            }

            console.log('✅ Alert sent successfully');

        } catch (error) {
            console.error('❌ Error sending alert:', error.message);
        }
    }

    /**
     * Send regular price update to Discord
     * @param {Object} priceData - Price data from CoinGecko
     */
    async sendPriceUpdate(priceData) {
        try {
            const currentPrice = priceData.price;
            const nextUpLevel = Math.ceil(currentPrice / this.thresholdIncrement) * this.thresholdIncrement;
            const nextDownLevel = Math.floor(currentPrice / this.thresholdIncrement) * this.thresholdIncrement;
            
            console.log(`📊 Sending randomized price update: $${currentPrice.toFixed(6)}`);

            // Create price update embed
            const embed = this.discord.createPriceUpdate(priceData, nextUpLevel, nextDownLevel);

            // Send DM if specified (prioritizing DM over channel)
            if (this.userId) {
                await this.discord.sendDM(this.userId, embed);
            } else if (this.channelId) {
                await this.discord.sendMessage(this.channelId, embed);
            }

            console.log('✅ Randomized price update sent successfully');

        } catch (error) {
            console.error('❌ Error sending price update:', error.message);
        }
    }

    /**
     * Get current monitoring status
     * @returns {Object} Status information
     */
    getStatus() {
        return {
            isRunning: this.isRunning,
            thresholdIncrement: this.thresholdIncrement,
            lastPrice: this.lastPrice,
            lastTriggeredLevel: this.lastTriggeredLevel,
            checkInterval: this.checkInterval,
            priceCheckCount: this.priceCheckCount,
            nextUpdateAt: this.nextUpdateAt,
            uptime: this.isRunning ? Date.now() - this.startTime : 0
        };
    }

    /**
     * Update monitoring configuration
     * @param {Object} newConfig - New configuration options
     */
    updateConfig(newConfig) {
        if (newConfig.thresholdIncrement !== undefined) {
            this.thresholdIncrement = newConfig.thresholdIncrement;
            console.log(`🎯 Threshold increment updated to: $${this.thresholdIncrement}`);
        }

        if (newConfig.checkInterval !== undefined) {
            this.checkInterval = newConfig.checkInterval;
            console.log(`⏱️  Check interval updated to: ${this.checkInterval / 1000} seconds`);
            
            // Restart monitoring with new interval if currently running
            if (this.isRunning) {
                this.stopMonitoring();
                this.startMonitoring();
            }
        }
    }

    /**
     * Cleanup resources
     */
    cleanup() {
        this.stopMonitoring();
        this.discord.disconnect();
        console.log('🧹 Cleanup completed');
    }
}

module.exports = PriceMonitor;