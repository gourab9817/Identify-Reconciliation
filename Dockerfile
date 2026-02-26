# syntax=docker/dockerfile:1.7

FROM node:22-alpine AS build
WORKDIR /app

# Install deps first for better layer caching
COPY package.json package-lock.json ./
RUN npm ci

# Copy the rest and build (client + server bundle)
COPY . .
RUN npm run build

# ---- runtime ----
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

# Copy built artifacts + node_modules (drizzle-kit is in devDeps; we keep it so we can run db:push)
COPY --from=build /app/package.json /app/package-lock.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/shared ./shared
COPY --from=build /app/drizzle.config.ts ./drizzle.config.ts

EXPOSE 5000

# Default: ensure schema exists, then start the server
CMD ["sh", "-lc", "npm run db:push && node dist/index.cjs"]

