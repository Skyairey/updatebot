const { Client } = require('discord.js-selfbot-v13');

class DiscordService {
  constructor() {
    this.client = new Client({
      checkUpdate: false,
    });

    this.isReady = false;
    this.setupEventHandlers();
  }

  /**
   * Set up Discord client event handlers
   */
  setupEventHandlers() {
    this.client.on("ready", () => {
      console.log(`🤖 Selfbot logged in as ${this.client.user.tag}`);
      this.isReady = true;
    });

    this.client.on("error", (error) => {
      console.error("Discord client error:", error);
    });

    this.client.on("disconnect", () => {
      console.log("⚠️  Discord client disconnected");
      this.isReady = false;
    });
  }

  /**
   * Login to Discord using user token
   * @param {string} token - Discord user token
   */
  async login(token) {
    try {
      await this.client.login(token);
      return new Promise((resolve) => {
        const checkReady = () => {
          if (this.isReady) {
            resolve();
          } else {
            setTimeout(checkReady, 100);
          }
        };
        checkReady();
      });
    } catch (error) {
      console.error("Failed to login to Discord:", error.message);
      throw error;
    }
  }

  /**
   * Send a message to a specific channel
   * @param {string} channelId - Discord channel ID
   * @param {Object} messageData - Message to send (can be string or embed object)
   */
  async sendMessage(channelId, messageData) {
    try {
      if (!this.isReady) {
        throw new Error("Discord client is not ready");
      }

      const channel = await this.client.channels.fetch(channelId);
      if (!channel) {
        throw new Error(`Channel with ID ${channelId} not found`);
      }

      // Send either plain text or embed
      if (typeof messageData === "string") {
        await channel.send(messageData);
      } else {
        await channel.send(messageData);
      }

      console.log(`📤 Message sent to ${channel.name || "DM"}`);
    } catch (error) {
      console.error("Error sending message:", error.message);
      throw error;
    }
  }

  /**
   * Send a DM to a specific user
   * @param {string} userId - Discord user ID
   * @param {Object} messageData - Message to send (can be string or embed object)
   */
  async sendDM(userId, messageData) {
    try {
      if (!this.isReady) {
        throw new Error("Discord client is not ready");
      }

      const user = await this.client.users.fetch(userId);
      if (!user) {
        throw new Error(`User with ID ${userId} not found`);
      }

      // Send either plain text or embed
      if (typeof messageData === "string") {
        await user.send(messageData);
      } else {
        await user.send(messageData);
      }

      console.log(`📤 DM sent to ${user.tag}`);
    } catch (error) {
      console.error("Error sending DM:", error.message);
      throw error;
    }
  }

  /**
   * Create a rich embed message for level alerts
   * @param {Object} priceData - Price data from CoinGecko
   * @param {number} level - The threshold level that was hit
   */
  createLevelAlert(priceData, level) {
    const isUp = priceData.price >= level;
    const color = isUp ? 0x00ff00 : 0xff0000;
    const emoji = isUp ? "🚀" : "📉";
    const direction = isUp ? "reached" : "dropped to";
    const changeText = priceData.change24h >= 0 ? "+" : "";

    // Create comprehensive message in case embed fails
    const fullMessage = `🚨 **HOME PRICE ALERT!** ${emoji}

💰 **Current Price:** $${priceData.price.toFixed(6)}
🎯 **Level ${direction.toUpperCase()}:** $${level.toFixed(5)}
📊 **24h Change:** ${changeText}${priceData.change24h.toFixed(2)}%

📈 **Next Levels:**
⬆️ **Up:** $${(level + 0.001).toFixed(5)}
⬇️ **Down:** $${(level - 0.001).toFixed(5)}

⏰ ${new Date().toLocaleString()}
🤖 UpdateBot Alert`;

    return {
      content: fullMessage,
      embeds: [{
        title: `${emoji} HOME Price Level Alert!`,
        description: `HOME token has ${direction} the $${level.toFixed(5)} level`,
        color: color,
        fields: [
          {
            name: "💰 Current Price",
            value: `$${priceData.price.toFixed(6)}`,
            inline: true,
          },
          {
            name: "📊 24h Change",
            value: `${changeText}${priceData.change24h.toFixed(2)}%`,
            inline: true,
          },
          {
            name: "🎯 Level Hit",
            value: `$${level.toFixed(5)}`,
            inline: true,
          },
          {
            name: "📈 Next Levels",
            value: `⬆️ $${(level + 0.001).toFixed(5)}\n⬇️ $${(level - 0.001).toFixed(5)}`,
            inline: false,
          }
        ],
        timestamp: new Date().toISOString(),
        footer: {
          text: "UpdateBot • CoinGecko Data",
        }
      }]
    };
  }

  /**
   * Create a price update embed (regular updates, not alerts)
   * @param {Object} priceData - Price data from CoinGecko
   * @param {number} nextUpLevel - Next level above current price
   * @param {number} nextDownLevel - Next level below current price
   */
  createPriceUpdate(priceData, nextUpLevel, nextDownLevel) {
    const changeColor = priceData.change24h >= 0 ? 0x00ff00 : 0xff0000;
    const changeEmoji = priceData.change24h >= 0 ? "📈" : "📉";
    const changeText = priceData.change24h >= 0 ? "+" : "";

    // Create a comprehensive message in case embed fails
    const fullMessage = `📊 **HOME Token Price Update**

💰 **Current Price:** $${priceData.price.toFixed(6)}
📊 **24h Change:** ${changeText}${priceData.change24h.toFixed(2)}% ${changeEmoji}
⏰ **Update Time:** ${new Date().toLocaleTimeString()}

🎯 **Next Alert Levels:**
⬆️ **Up:** $${nextUpLevel.toFixed(5)}
⬇️ **Down:** $${nextDownLevel.toFixed(5)}

🤖 UpdateBot • Regular Update`;

    return {
      content: fullMessage,
      embeds: [{
        title: `${changeEmoji} HOME Token Status`,
        description: `Current price monitoring update`,
        color: changeColor,
        fields: [
          {
            name: "💰 Current Price",
            value: `$${priceData.price.toFixed(6)}`,
            inline: true,
          },
          {
            name: "📊 24h Change",
            value: `${changeText}${priceData.change24h.toFixed(2)}%`,
            inline: true,
          },
          {
            name: "⏰ Update Time",
            value: new Date().toLocaleTimeString(),
            inline: true,
          },
          {
            name: "🎯 Next Alert Levels",
            value: `⬆️ $${nextUpLevel.toFixed(5)}\n⬇️ $${nextDownLevel.toFixed(5)}`,
            inline: false,
          }
        ],
        timestamp: new Date().toISOString(),
        footer: {
          text: "UpdateBot • Regular Price Update",
        }
      }]
    };
  }

  /**
   * Disconnect the Discord client
   */
  disconnect() {
    if (this.client) {
      this.client.destroy();
      this.isReady = false;
      console.log("🔌 Discord client disconnected");
    }
  }
}

module.exports = DiscordService;
