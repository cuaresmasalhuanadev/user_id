# ─── Stage 1: Build Angular Frontend ────────────────────────────────────────
FROM node:20-alpine AS frontend-build
WORKDIR /frontend

COPY canal11-frontend/package*.json ./
RUN npm install

COPY canal11-frontend/ ./
RUN npx ng build --configuration=production

# ─── Stage 2: Backend + Angular Static ───────────────────────────────────────
FROM node:20-alpine
WORKDIR /app

# Install backend dependencies
COPY canal11-backend/package*.json ./
RUN npm install --omit=dev

# Copy backend source
COPY canal11-backend/ ./

# Copy Angular build output into /app/public (served by Express)
COPY --from=frontend-build /frontend/dist/canal11-frontend/browser ./public

ENV NODE_ENV=production
ENV PORT=8087

EXPOSE 8087

CMD ["node", "server.js"]
