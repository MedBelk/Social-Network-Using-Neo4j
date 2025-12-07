FROM node:20-alpine

WORKDIR /app

# Copy package files (use wildcard to make lock file optional)
COPY package.json package-lock.json* ./

# Install dependencies
RUN npm install --production

# Copy all server files
COPY . .

# Create uploads directory
RUN mkdir -p uploads

# Expose port
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD node -e "require('http').get('http://localhost:8080/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start the server
CMD ["node", "index.js"]
