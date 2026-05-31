FROM node:20-alpine AS base
WORKDIR /app

# Install dependencies based on lockfile
COPY package.json package-lock.json ./
RUN npm ci --only=production

# Copy source
COPY . .

# Build the packages
RUN npm run build

# Expose the default port
EXPOSE 3099

# Use non‑root user for security
USER node

# Command to start the API server.  Users may override PORT and DATA_DIR via environment variables.
CMD ["npm", "start"]