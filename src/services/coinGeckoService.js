const axios = require('axios');

class CoinGeckoService {
    constructor() {
        this.baseURL = process.env.COINGECKO_API_URL || 'https://api.coingecko.com/api/v3';
        this.homeTokenId = 'home'; // CoinGecko ID for HOME token
    }

    /**
     * Fetch the current price of HOME token
     * @returns {Promise<Object>} Price data including USD value and change percentage
     */
    async getHomePrice() {
        try {
            const response = await axios.get(
                `${this.baseURL}/simple/price`,
                {
                    params: {
                        ids: this.homeTokenId,
                        vs_currencies: 'usd',
                        include_24hr_change: true,
                        include_last_updated_at: true
                    }
                }
            );

            const data = response.data[this.homeTokenId];
            
            if (!data) {
                throw new Error('HOME token not found in CoinGecko response');
            }

            return {
                price: data.usd,
                change24h: data.usd_24h_change || 0,
                lastUpdated: new Date(data.last_updated_at * 1000),
                timestamp: Date.now()
            };
        } catch (error) {
            console.error('Error fetching HOME price:', error.message);
            throw error;
        }
    }

    /**
     * Get detailed token information
     * @returns {Promise<Object>} Detailed token data
     */
    async getHomeDetails() {
        try {
            const response = await axios.get(`${this.baseURL}/coins/${this.homeTokenId}`);
            const data = response.data;

            return {
                name: data.name,
                symbol: data.symbol.toUpperCase(),
                currentPrice: data.market_data.current_price.usd,
                marketCap: data.market_data.market_cap.usd,
                volume24h: data.market_data.total_volume.usd,
                change24h: data.market_data.price_change_percentage_24h,
                change7d: data.market_data.price_change_percentage_7d,
                rank: data.market_cap_rank
            };
        } catch (error) {
            console.error('Error fetching HOME details:', error.message);
            throw error;
        }
    }

    /**
     * Format price for display
     * @param {number} price 
     * @returns {string} Formatted price string
     */
    formatPrice(price) {
        if (price < 0.01) {
            return price.toFixed(6);
        } else if (price < 1) {
            return price.toFixed(4);
        } else {
            return price.toFixed(2);
        }
    }

    /**
     * Format percentage change with appropriate emoji
     * @param {number} change 
     * @returns {string} Formatted change string with emoji
     */
    formatChange(change) {
        const emoji = change >= 0 ? '🟢' : '🔴';
        const sign = change >= 0 ? '+' : '';
        return `${emoji} ${sign}${change.toFixed(2)}%`;
    }
}

module.exports = CoinGeckoService;