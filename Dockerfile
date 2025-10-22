# Dockerfile for notionx-ai

FROM node:20-alpine
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install --production

# Copy the server wrapper, wrangler config, and source code
COPY server.js wrangler.toml ./
COPY src ./src

# The port the Miniflare server will run on
EXPOSE 8888

# The command to start the server
CMD ["npm", "start"]