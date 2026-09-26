# Deploy the frontend independently

Everything required to build this image is inside `frontend/`. It does not copy, build, or start the backend or admin frontend. It preserves the current UI and generates the existing SEO HTML files during the build.

From the repository root:

```sh
docker build -t legal-frontend ./frontend
docker run --rm -p 8080:8080 legal-frontend
```

Or, after uploading only the frontend folder:

```sh
cd frontend
docker build -t legal-frontend .
docker run --rm -p 8080:8080 legal-frontend
```

Open `http://localhost:8080`. The image runs nginx on `0.0.0.0:$PORT` (default 8080), as required by [Cloud Run's container contract](https://docs.cloud.google.com/run/docs/container-contract). The container serves `/healthz`, assets, route-specific HTML, robots.txt, and the sitemap. Missing pages return HTTP 404. Backend availability is not required for startup or the health check.

## Deploy first, connect the backend later

The default build uses `/api` for API calls. Until a backend is connected, API and socket requests return 503; content loaded from the API, login, and query features will be unavailable. The existing loading/error behavior is preserved.

When the backend is deployed, rebuild with its public HTTPS URLs:

```sh
docker build -t legal-frontend \
  --build-arg VITE_API_BASE_URL=https://YOUR-BACKEND-HOST/api \
  --build-arg VITE_SOCKET_URL=https://YOUR-BACKEND-HOST \
  --build-arg VITE_ADMIN_FRONTEND_URL=https://YOUR-ADMIN-HOST \
  ./frontend
```

The admin URL is optional until the admin app is deployed. `VITE_API_BASE_URL` includes `/api`; the socket URL is the backend origin. These are **build arguments**, not runtime environment variables: Vite embeds them in the browser bundle. Rebuild and deploy a new image when changing them. Local `.env` files are deliberately excluded from the image; pass these public configuration values explicitly. Never put backend secrets in Vite variables.

The separately deployed backend must allow the frontend origin for credentialed CORS, support the appropriate cross-site cookie settings, and redirect OAuth callbacks to the frontend's production URL.

## Google Cloud Run

Use this folder as the source/build context and deploy the resulting image to Cloud Run. A frontend-only source deployment from the repository root can use:

```sh
gcloud run deploy legal-frontend \
  --source ./frontend \
  --region YOUR_REGION \
  --allow-unauthenticated \
  --port 8080
```

This builds with the default `/api` setting. When custom backend URLs are needed, build the image using the Docker build arguments above, push it to your Artifact Registry repository, and deploy that image. Runtime Cloud Run environment settings do not replace Vite build arguments.

Connect `legaltechsolutions.kshitizkumar.in` to the frontend service. Cloud Run handles public HTTPS; nginx serves HTTP inside the container. The repository-root Dockerfile is for the earlier combined deployment and is not used by these commands.
