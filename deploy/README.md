# Google Cloud Run deployment

The root `Dockerfile` builds **one image** containing the public React frontend, Express API, and Socket.IO server. `admin_frontend` is excluded from both the Docker context and Google Cloud source upload. MongoDB runs separately (for example, MongoDB Atlas).

The image listens on `0.0.0.0:$PORT` (8080 by default), runs as a non-root user, starts Node directly, handles termination signals, and only starts accepting connections after MongoDB connects. `/healthz` reports database readiness. The multi-stage build runs the SEO and production routing tests; only compiled output and production backend dependencies enter the runtime image. `.env` files and keys are excluded.

Requests use the same HTTPS origin:

- `/` and topic URLs: frontend HTML shells with page-specific metadata; the original client UI and login requirements are preserved.
- `/api/*`: existing API handlers; unknown API URLs return JSON 404.
- `/socket.io/*`: Socket.IO upgrades handled by the same HTTP server.
- `/robots.txt`, `/sitemap.xml`, and assets: real static files.
- Unknown page URLs: the custom page with HTTP 404 and `noindex`.
- Account pages: noindex, private/no-store responses. API authentication remains in place.

## Build locally

Run from the repository root:

```sh
docker build -t legal-tech-solutions:local .
```

For a local container smoke test, create an untracked environment file outside the repository with real `MONGODB_URI`, `DB`, and `JWT_SECRET`. Add Google OAuth settings if testing Google login. Use an externally reachable MongoDB URI; `localhost` inside the container is the container itself.

```sh
docker run --rm --name legal-tech-solutions -p 8080:8080 \
  --env-file /absolute/path/to/runtime.env \
  legal-tech-solutions:local
```

Then check `http://localhost:8080/healthz` and `http://localhost:8080/about`. Full authentication testing should use HTTPS because production authentication cookies are Secure. Do not pass secrets as Docker build arguments. The optional `VITE_ADMIN_FRONTEND_URL` build argument can point to your separately deployed admin app; it does not build or include that app.

## Configure Google Cloud

### Bulk environment setup for `legalauth-508417`

After creating the runtime service account and setting up `legaltech-mongodb-uri`, run
`node deploy/setup-env.cjs` to validate local settings, then
`node deploy/setup-env.cjs --apply` to upload the remaining secrets and generate deployment files.
The script reads `backend/.env` and `frontend/.env`, with the example files as the settings reference.
It reuses the newest enabled MongoDB secret version without reading or replacing its value.
Other populated secrets receive new versions on each apply. Runtime account access is granted
for every selected secret, including MongoDB.

Production URLs use `https://legaltechsolutions.kshitizkumar.in`; local admin URLs are omitted.
Cloudinary and legacy expiry settings are preserved if populated, although the current code
does not consume them. Cloud Run supplies `PORT`; the Dockerfile sets `NODE_ENV=production`.
Local `.env` files remain unchanged and are excluded from image builds.

Use `gcloud builds submit --config=deploy/cloudbuild.json --project=legalauth-508417 .`
for the generated frontend build settings. The image tag will be the Cloud Build ID.
For deployment, use `deploy/cloud-run.env.yaml` and the exact secret bindings saved in
`deploy/cloud-run.secrets.txt`, instead of the version-1 example below. In fish,
pass `--set-secrets=(string trim < deploy/cloud-run.secrets.txt)`.

Use a Google Cloud project with billing enabled and an authenticated `gcloud` CLI account permitted to build and deploy. Replace the project placeholder, choose your region, and run:

```sh
PROJECT_ID='your-project-id'
REGION='asia-south1'
IMAGE="${REGION}-docker.pkg.dev/${PROJECT_ID}/legaltech/app:initial"

gcloud config set project "$PROJECT_ID"
gcloud services enable run.googleapis.com cloudbuild.googleapis.com \
  artifactregistry.googleapis.com secretmanager.googleapis.com

gcloud artifacts repositories create legaltech \
  --repository-format=docker --location="$REGION"

gcloud iam service-accounts create legaltech-runtime \
  --display-name='Legal Tech Solutions runtime'
```

Create these secrets in Secret Manager and add version **1** to each (using the console or a private file with `gcloud secrets create --data-file=...`):

| Secret name | Value |
| --- | --- |
| `legaltech-mongodb-uri` | Complete MongoDB connection URI, including credentials and any query parameters |
| `legaltech-jwt-secret` | A strong random JWT signing secret |
| `legaltech-google-client-secret` | Your Google OAuth client secret |

The URI is passed intact to Mongoose; `DB` selects the database. Configure MongoDB network access so this service can reach it. If your database requires a fixed source IP, configure Cloud Run egress through your VPC/Cloud NAT and allow that IP. Do not point Cloud Run at a database on your laptop.

Grant the runtime service account access to each secret:

```sh
for secret in legaltech-mongodb-uri legaltech-jwt-secret legaltech-google-client-secret; do
  gcloud secrets add-iam-policy-binding "$secret" \
    --member="serviceAccount:legaltech-runtime@${PROJECT_ID}.iam.gserviceaccount.com" \
    --role='roles/secretmanager.secretAccessor'
done
```

Edit `deploy/cloud-run.env.yaml` with your database name and Google client ID. Register this exact **Authorized redirect URI** on your Google OAuth web client:

```text
https://legaltechsolutions.kshitizkumar.in/api/auth/google/callback
```

Keep `USER_FRONTEND_URL` without a trailing slash. If an existing separately deployed admin app uses this backend, supply its exact origin as `ADMIN_FRONTEND_URL` at runtime and rebuild with `--build-arg VITE_ADMIN_FRONTEND_URL=https://your-admin-origin` when needed. The admin application itself is outside this image's scope.

## Build and deploy

```sh
gcloud builds submit --tag "$IMAGE" .

gcloud run deploy legal-tech-solutions \
  --image="$IMAGE" \
  --region="$REGION" \
  --service-account="legaltech-runtime@${PROJECT_ID}.iam.gserviceaccount.com" \
  --allow-unauthenticated \
  --port=8080 \
  --cpu=1 --memory=512Mi \
  --min=0 --max=1 \
  --concurrency=80 \
  --timeout=3600 \
  --env-vars-file=deploy/cloud-run.env.yaml \
  --set-secrets='MONGODB_URI=legaltech-mongodb-uri:1,JWT_SECRET=legaltech-jwt-secret:1,GOOGLE_CLIENT_SECRET=legaltech-google-client-secret:1'
```

Use a new image tag for subsequent releases and update secret versions deliberately when rotating secrets. Your Cloud Build service account needs permission to push to the Artifact Registry repository; the deployer needs permission to use the runtime service account. Organisation IAM policies may require your administrator to grant these permissions. No Google Cloud resources are created by adding these files to the repository.

Public invocation is necessary for search engines to reach public pages; the application's authenticated API routes still enforce login. Cloud Run supplies `PORT` itself. Do not place Vite secrets in environment variables: frontend assets are public and frontend settings are baked in during the build. This image builds the API URL as `/api` and the socket client uses the page's origin, so it does not need a rebuild for the generated Cloud Run URL.

The initial maximum is one instance because the existing Socket.IO server has no cross-instance message adapter. This is an initial deployment constraint, not a scaling solution: rollouts/restarts can still interrupt sessions, and the client reconnects. Before enabling multiple instances or splitting traffic between revisions, add a shared adapter such as Redis and test message delivery across instances. WebSockets are subject to Cloud Run request timeouts, so the example allows one hour and retains client reconnection. See [Google's WebSocket guidance](https://docs.cloud.google.com/run/docs/triggering/websockets).

## Request limits and cost controls

`backend/src/request-limits.ts` applies these configurable defaults:

| Scope | Per minute | Per UTC day |
| --- | ---: | ---: |
| API attempts per IP (IPv6 /56 subnet) | 60 | 1,000 |
| Sign-in, sign-up and Google OAuth attempts per IP | 5 | 50 |
| Socket.IO events per authenticated account | 120 | 2,000 |
| Total API attempts, socket handshakes and events | 600 | 10,000 |

Set the corresponding `*_REQUESTS_PER_*` and `SOCKET_EVENTS_PER_*` variables in
`deploy/cloud-run.env.yaml`; see `backend/.env.example` for their exact names.
The bulk setup script carries these settings forward. Rebuild and deploy the image to
activate the implementation; changing the local YAML alone does not change the live service.

API throttling runs before body parsing and business queries. Rejections return HTTP 429,
`Retry-After` and `Cache-Control: no-store`. Quota storage failure returns 503 rather than
allowing unmetered requests. Static pages/assets, health checks and OPTIONS requests are
excluded. Socket handshakes consume API quota; each incoming authenticated socket event
consumes account and global quotas. Exceeding event quotas emits `rate_limit` and disconnects
the socket. Payloads are capped at 100 KiB for HTTP JSON and 64 KiB for socket messages.

Daily counters live in the existing MongoDB `request_quotas` collection, use atomic updates,
and expire through a TTL index. They persist across restarts and are shared by all **updated**
services using the same database. Minute counters are local to each process and reset on
restart; keep the current one-instance maximum. Fixed windows can allow bursts across their
boundaries. Global quota is charged before per-client daily quota, so rejected client attempts
can also consume global quota. An exhausted global daily quota blocks everyone's API/chat
until 00:00 UTC (05:30 IST). These are intentional starting limits, not a capacity estimate.

Client IP identification trusts only the rightmost forwarded address when `K_SERVICE` is
present (the direct Cloud Run deployment). Local development ignores forwarding headers.
Verify this assumption on both the custom domain and `run.app` after deployment; revisit it
before adding a proxy. Never enable blanket trust of all forwarded headers.

Rate limiting does not guarantee free-tier spending: rejected traffic, static requests,
WebSocket connection time and quota database operations still consume resources. Keep min
instances at zero and max at one, and remove the unused Mumbai deployment after checking
the Singapore deployment. Older images do not enforce these limits. Google now offers
[spend cap budgets (Preview)](https://docs.cloud.google.com/billing/docs/how-to/budgets-spend-caps)
for Cloud Run; these use gross estimated costs, exclude credits, and enforcement is not
instant. Other services such as builds and image storage require separate budget monitoring.
An alerts-only budget does not stop usage.

Validation: `npm run build --workspace=backend` followed by
`node --test backend/tests/*.test.cjs`. The MongoDB concurrency/persistence test runs only
when `TEST_MONGODB_URI` points to an isolated local test server. It creates and drops its own
uniquely named test database; do not point this setting at production.

## Domain routing

Route **all paths** on `legaltechsolutions.kshitizkumar.in` to this service. For production, configure a Google Cloud external Application Load Balancer with a serverless NEG and a managed certificate, then use the DNS records required by that configuration. Google Cloud Run's direct domain mapping has regional and production limitations; do not assume it is available for the chosen region. See [Google's custom-domain options](https://docs.cloud.google.com/run/docs/mapping-custom-domains).

Enable HTTPS, keep API/account responses out of shared caches, and allow WebSocket upgrades. Do not cache `/api/*`, `/socket.io/*`, or `/healthz`. Fingerprinted `/assets/*` files have immutable cache headers. Prefer the custom domain for public links; canonical URLs already point there. Configure HTTPS/canonical-host redirects at the load balancer, and avoid treating the generated `run.app` hostname as a second production website. If restricting Cloud Run ingress to the load balancer, use the appropriate Cloud Run ingress setting after configuring it.

```sh
curl -I https://legaltechsolutions.kshitizkumar.in/healthz/
curl -I https://legaltechsolutions.kshitizkumar.in/about
curl -I https://legaltechsolutions.kshitizkumar.in/about/
curl -I https://legaltechsolutions.kshitizkumar.in/does-not-exist
curl -I https://legaltechsolutions.kshitizkumar.in/profile
curl https://legaltechsolutions.kshitizkumar.in/sitemap.xml
```

Expect 200, 200, 308, 404, and a private/noindex profile response respectively. Test email/password login, Google sign-in, and a real chat conversation after deploying with production credentials. Submit the sitemap in Search Console using the remaining steps in [the SEO guide](../frontend/SEO.md).

Use the trailing slash on the public health URL: deployment checks confirmed
`/healthz/` returns the application's readiness JSON, while `/healthz` returns a
Google-generated 404. The container's local `/healthz` probe still works.

For future uploads, use persistent object storage such as Cloud Storage. The container filesystem is disposable; the current disk-upload helper is not a persistent storage solution. Existing media routes do not invoke that helper.

This Docker image also runs on Compute Engine or another container host behind an HTTPS reverse proxy. `vercel.json` is not used in the container; the tested Express static middleware handles production page routing.

References: [Cloud Run container contract](https://docs.cloud.google.com/run/docs/container-contract), [Node.js startup guidance](https://docs.cloud.google.com/run/docs/tips/nodejs), [gcloud run deploy](https://docs.cloud.google.com/sdk/gcloud/reference/run/deploy).
