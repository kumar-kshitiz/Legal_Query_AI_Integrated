# syntax=docker/dockerfile:1
# Build from the repository root: docker build -t legal-tech-solutions .
FROM node:22-bookworm-slim AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
COPY frontend/package.json ./frontend/package.json
COPY backend/package.json ./backend/package.json
RUN npm ci --workspace=frontend --workspace=backend --include-workspace-root --no-audit --no-fund

FROM dependencies AS build
COPY frontend ./frontend
COPY backend ./backend
# Public configuration only. Secrets are supplied to the container at runtime.
ENV VITE_API_BASE_URL=/api
ARG VITE_SOCKET_URL=
ENV VITE_SOCKET_URL=${VITE_SOCKET_URL}
ARG VITE_FRONTEND_URL=
ENV VITE_FRONTEND_URL=${VITE_FRONTEND_URL}
ARG VITE_ADMIN_FRONTEND_URL=
ENV VITE_ADMIN_FRONTEND_URL=${VITE_ADMIN_FRONTEND_URL}
RUN npm run build --workspace=frontend \
    && node frontend/scripts/seo.test.mjs \
    && npm run build --workspace=backend \
    && node --test backend/tests/*.test.cjs

FROM node:22-bookworm-slim AS production-dependencies
WORKDIR /app
COPY package.json package-lock.json ./
COPY backend/package.json ./backend/package.json
RUN npm ci --omit=dev --workspace=backend --include-workspace-root --no-audit --no-fund \
    && npm cache clean --force

FROM node:22-bookworm-slim AS runtime
ENV NODE_ENV=production PORT=8080 PUBLIC_SITE_DIR=/app/frontend/dist
WORKDIR /app
COPY --from=production-dependencies --chown=node:node /app/ ./
COPY --from=build --chown=node:node /app/backend/dist ./backend/dist
COPY --from=build --chown=node:node /app/frontend/dist ./frontend/dist
USER node
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + process.env.PORT + '/healthz').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"
CMD ["node", "backend/dist/src/server.js"]
