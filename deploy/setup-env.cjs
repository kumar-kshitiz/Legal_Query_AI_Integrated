// Run from any directory. Default: validate only. --apply uploads secrets.
const { readFileSync, writeFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { spawnSync } = require('node:child_process');
const { parse } = require('dotenv');

const project = 'legalauth-508417';
const account = `legaltech-runtime@${project}.iam.gserviceaccount.com`;
const env = parse(readFileSync(resolve(__dirname, '../backend/.env')));
const frontend = parse(readFileSync(resolve(__dirname, '../frontend/.env')));
const backendExample = parse(readFileSync(resolve(__dirname, '../backend/.env.example')));
const frontendExample = parse(readFileSync(resolve(__dirname, '../frontend/.env.sample')));
const secrets = {
  JWT_SECRET: 'legaltech-jwt-secret',
  GOOGLE_CLIENT_SECRET: 'legaltech-google-client-secret',
};
for (const key of ['CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET']) {
  if (env[key]?.trim()) secrets[key] = `legaltech-${key.toLowerCase().replaceAll('_', '-')}`;
}
for (const key of [...Object.keys(secrets), 'DB', 'GOOGLE_CLIENT_ID']) {
  if (!env[key]?.trim()) throw new Error(`Missing ${key} in backend/.env`);
}
const settings = {
  DB: env.DB,
  GOOGLE_CLIENT_ID: env.GOOGLE_CLIENT_ID,
  USER_FRONTEND_URL: 'https://legaltechsolutions.kshitizkumar.in',
  GOOGLE_REDIRECT_URI: 'https://legaltechsolutions.kshitizkumar.in/api/auth/google/callback',
};
for (const key of ['TOKEN_EXPIRY', 'REFRESH_TOKEN_EXPIRY', 'CLOUDINARY_CLOUD_NAME', 'JWT_EXPIRES_IN', 'JWT_COOKIE_NAME']) {
  if (env[key]) settings[key] = env[key];
}
for (const key of ['API_REQUESTS_PER_MINUTE', 'API_REQUESTS_PER_DAY',
  'AUTH_REQUESTS_PER_MINUTE', 'AUTH_REQUESTS_PER_DAY',
  'TOTAL_REQUESTS_PER_MINUTE', 'TOTAL_REQUESTS_PER_DAY',
  'SOCKET_EVENTS_PER_MINUTE', 'SOCKET_EVENTS_PER_DAY']) {
  const value = env[key] ?? backendExample[key];
  if (!Number.isSafeInteger(Number(value)) || Number(value) < 1) throw new Error(`${key} must be a positive integer`);
  settings[key] = value;
}
function productionOrigin(value, key) {
  if (!value?.trim()) return '';
  const url = new URL(value);
  if (['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) {
    console.log(`Skipping local development URL: ${key}`);
    return '';
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new Error(`${key} must be a production HTTPS origin`);
  }
  return url.origin;
}
const adminBackend = productionOrigin(env.ADMIN_FRONTEND_URL, 'ADMIN_FRONTEND_URL');
const adminFrontend = productionOrigin(frontend.VITE_ADMIN_FRONTEND_URL, 'VITE_ADMIN_FRONTEND_URL');
if (adminBackend && adminFrontend && adminBackend !== adminFrontend) {
  throw new Error('Backend and frontend admin origins must match');
}
const adminOrigin = adminFrontend || adminBackend;
if (adminOrigin) settings.ADMIN_FRONTEND_URL = adminOrigin;
const buildSettings = {
  VITE_API_BASE_URL: '/api',
  VITE_SOCKET_URL: '',
  VITE_FRONTEND_URL: settings.USER_FRONTEND_URL,
  VITE_ADMIN_FRONTEND_URL: adminOrigin,
};
console.log(`Checked backend example (${Object.keys(backendExample).length} keys) and frontend sample (${Object.keys(frontendExample).length} keys).`);
console.log(`Project: ${project}`);
console.log('MongoDB: reuse existing legaltech-mongodb-uri; do not upload or change its value.');
console.log(`Secrets: ${Object.keys(secrets).join(', ')}`);
console.log(`Runtime settings: ${Object.keys(settings).join(', ')}`);
console.log('Production frontend: /api; sockets use the page origin. Admin app is deployed separately.');
console.log('Cloudinary and TOKEN_EXPIRY/REFRESH_TOKEN_EXPIRY are preserved when populated, but current code does not read them.');
if (!process.argv.includes('--apply')) {
  console.log('Validation passed. Run with --apply to upload secrets and write deployment settings.');
  process.exit(0);
}

function gcloud(args, input) {
  const result = spawnSync('gcloud', [...args, `--project=${project}`, '--quiet'], {
    input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'],
  });
  if (result.error || result.status !== 0) {
    // Never print subprocess output that might contain submitted secret values.
    throw new Error(`gcloud ${args.slice(0, 3).join(' ')} failed; check CLI authentication and project permissions.`);
  }
  return result.stdout.trim();
}
const existing = new Set(gcloud(['secrets', 'list', '--format=value(name)'])
  .split('\n').map(name => name.split('/').pop()));
// Inspect metadata only, selecting the newest enabled version without reading its value.
const mongoVersions = JSON.parse(gcloud(['secrets', 'versions', 'list', 'legaltech-mongodb-uri', '--format=json']));
const mongoVersion = mongoVersions.filter(version => version.state === 'ENABLED')
  .map(version => version.name.split('/').pop())
  .sort((a, b) => Number(b) - Number(a))[0];
if (!mongoVersion) throw new Error('Existing MongoDB secret has no enabled version');
gcloud(['secrets', 'add-iam-policy-binding', 'legaltech-mongodb-uri',
  `--member=serviceAccount:${account}`, '--role=roles/secretmanager.secretAccessor']);
const bindings = [`MONGODB_URI=legaltech-mongodb-uri:${mongoVersion}`];
for (const [key, name] of Object.entries(secrets)) {
  if (!existing.has(name)) gcloud(['secrets', 'create', name, '--replication-policy=automatic']);
  const version = gcloud(['secrets', 'versions', 'add', name, '--data-file=-', '--format=value(name)'], env[key]);
  const number = version.split('/').pop();
  if (!/^\d+$/.test(number)) throw new Error(`Could not determine version for ${name}`);
  gcloud(['secrets', 'add-iam-policy-binding', name,
    `--member=serviceAccount:${account}`, '--role=roles/secretmanager.secretAccessor']);
  bindings.push(`${key}=${name}:${number}`);
  console.log(`Configured ${key} (version ${number})`);
}
writeFileSync(resolve(__dirname, 'cloud-run.env.yaml'),
  '# Non-secret production settings generated by setup-env.cjs\n' +
  Object.entries(settings).map(([key, value]) => `${key}: ${JSON.stringify(value)}\n`).join(''));
writeFileSync(resolve(__dirname, 'cloud-run.secrets.txt'), bindings.join(',') + '\n');
const image = `asia-south1-docker.pkg.dev/${project}/legaltech/app:$BUILD_ID`;
writeFileSync(resolve(__dirname, 'cloudbuild.json'), JSON.stringify({
  steps: [{ name: 'gcr.io/cloud-builders/docker', args: ['build',
    ...Object.entries(buildSettings).flatMap(([key, value]) => ['--build-arg', `${key}=${value}`]),
    '-t', image, '.'] }],
  images: [image],
}, null, 2) + '\n');
console.log('Saved cloud-run.env.yaml, cloud-run.secrets.txt (names and versions only), and cloudbuild.json.');
