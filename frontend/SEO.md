# SEO and deployment

The canonical URL is `https://legaltechsolutions.kshitizkumar.in`.

The original frontend UI, visible content, styles, loading states, login requirements, and disclaimer modal have been restored. SEO changes are limited to document titles, descriptions, canonical links, social metadata, structured data, sitemap/robots generation, and hosting configuration. The page body is rendered by the original client application; the build does not add introductory sections or pre-render replacement content.

## Build and check

```sh
npm run build --workspace=frontend
npm run test:seo --workspace=frontend
```

The full build generates an HTML shell with route-specific metadata for each known route, plus `sitemap.xml`, `robots.txt`, and a noindex 404 shell. Run the full build rather than `vite build` alone. Metadata is maintained in `src/seo/site.ts` and updated during client-side navigation by `src/seo/Seo.tsx`.

Only `/` and `/disclaimer` are public in the original application. Topic pages, About, account pages, and query screens retain their original authentication behavior and are excluded from the sitemap and marked noindex. As before, visible CMS content requires JavaScript and successful API requests. The original loading and error screens have not been replaced for SEO.

## Deployment

For an independent frontend deployment on Google Cloud, use this folder’s `Dockerfile` and follow [DOCKER.md](./DOCKER.md). It serves the complete `frontend/dist` output. Each extensionless route must receive its corresponding HTML shell, actual assets and indexing files must be served directly, and unknown paths must return HTTP 404. Avoid a universal rewrite to the home page, which would give all routes home-page metadata.

The existing `frontend/vercel.json` remains available for Vercel; Google Cloud does not use it. Configure production API, OAuth, cookies, and CORS values for the deployed frontend/backend. Connect the canonical domain with HTTPS and redirect alternative production domains to it.

Verify ownership in [Google Search Console](https://search.google.com/search-console/about), submit `https://legaltechsolutions.kshitizkumar.in/sitemap.xml`, and inspect the live home-page URL after deployment. Do not submit authenticated pages. Robots.txt allows crawling so that crawlers can read the noindex tags; authentication remains responsible for protecting private data.

Validate metadata and structured data on the deployed domain. SEO improvements do not guarantee indexing or a ranking position. Content/UI changes, new public content, and changes to login requirements require separate approval.
