# Multi-stage Dockerfile for Google Cloud Run (serves React/Vite dist + Express API on $PORT)
FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json ./
COPY client/package*.json ./client/
COPY server/package*.json ./server/

RUN npm --prefix client install
RUN npm --prefix server install --omit=dev

COPY client ./client
RUN npm --prefix client run build

FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080

COPY --from=builder /app/server/package*.json ./server/
COPY --from=builder /app/server/node_modules ./server/node_modules
COPY server ./server
COPY --from=builder /app/client/dist ./client/dist

EXPOSE 8080

CMD ["node", "server/src/index.js"]
