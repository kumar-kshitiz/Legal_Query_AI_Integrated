# syntax=docker/dockerfile:1
# Build context must be frontend/: docker build -t legal-frontend ./frontend
FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .

# Vite embeds these public URLs at build time. No backend is needed to build.
# /api lets the frontend deploy first; supply the backend HTTPS URL when ready.
ARG VITE_API_BASE_URL=/api
ARG VITE_SOCKET_URL=
ARG VITE_ADMIN_FRONTEND_URL=
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL} \
    VITE_SOCKET_URL=${VITE_SOCKET_URL} \
    VITE_ADMIN_FRONTEND_URL=${VITE_ADMIN_FRONTEND_URL}
RUN npm run build && node scripts/seo.test.mjs

FROM nginx:stable-alpine AS runtime
# The official nginx entrypoint substitutes PORT in the configuration template.
# Cloud Run injects PORT; 8080 is also suitable for local Docker runs.
ENV PORT=8080 NGINX_ENVSUBST_FILTER=^PORT$
COPY docker/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist/ /usr/share/nginx/html/
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -q -O /dev/null "http://127.0.0.1:${PORT}/healthz" || exit 1
CMD ["nginx", "-g", "daemon off;"]
