# Dockerfile for hosting the UpdateBot
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY yarn.lock ./

# Install dependencies
RUN yarn install --production

# Copy source code
COPY . .

# Expose port (required by some hosts)
EXPOSE 3000

# Add a simple health endpoint to keep it awake
RUN echo 'const express = require("express"); const app = express(); app.get("/health", (req, res) => res.json({status: "alive", uptime: process.uptime()})); app.listen(process.env.PORT || 3000, () => console.log("Health server running")); require("./updateBot.js");' > server.js

# Start the bot
CMD ["node", "server.js"]