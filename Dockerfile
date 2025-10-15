FROM node:18-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm install --only=production
COPY . .
EXPOSE 9090
CMD [ "node", "server.js" ] # Or your main entrypoint file