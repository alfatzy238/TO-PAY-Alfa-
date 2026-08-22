# Multi-stage build for production
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency manifests
COPY package*.json ./

# Install all dependencies
RUN npm ci

# Copy source code
COPY . .

# Build Vite frontend and bundled Express backend
RUN npm run build

# Production runtime image
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Copy package manifests for production dependencies
COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production

# Copy compiled assets from builder
COPY --from=builder /app/dist ./dist

# Expose server port
EXPOSE 3000

# Start compiled server
CMD ["node", "dist/server.cjs"]
