# -----------------------------------------
# 1) Build Next.js client
# -----------------------------------------
FROM node:20-alpine AS client-builder

WORKDIR /app/client

COPY client/package*.json ./
RUN npm ci

COPY client ./
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
RUN npm run build


# -----------------------------------------
# 2) Build server dependencies
# -----------------------------------------
FROM node:20-alpine AS server-builder

WORKDIR /app/server

COPY server/package*.json ./
RUN npm ci --only=production

COPY server ./


# -----------------------------------------
# 3) Runtime container (both server + client)
# -----------------------------------------
FROM node:20-alpine

WORKDIR /app

# Copy backend
COPY --from=server-builder /app/server ./server

# Copy Next.js standalone build
COPY --from=client-builder /app/client/.next/standalone ./client
COPY --from=client-builder /app/client/.next/static ./client/.next/static
COPY --from=client-builder /app/client/public ./client/public

# Environment
ENV NODE_ENV=production
ENV PORT=8080

EXPOSE 8080

# Start Express server (which ALSO serves Next.js)
CMD ["node", "server/index.js"]
