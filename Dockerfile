# ---- Build stage ----
FROM node:20-alpine AS deps
WORKDIR /app

# Install only production dependencies
COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts

# ---- Runtime stage ----
FROM node:20-alpine AS runtime
WORKDIR /app

# Create a non-root user for security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy deps and source
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Remove development files that don't belong in the image
RUN rm -rf .env* .git seed/

# Own files as the app user
RUN chown -R appuser:appgroup /app
USER appuser

# Render injects PORT automatically; default to 3000 for local Docker use
ENV NODE_ENV=production
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:3000/api/health || exit 1

CMD ["node", "server.js"]
