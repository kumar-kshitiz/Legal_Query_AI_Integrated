import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { publicPages, privatePages, pageForPath, renderHead, SITE_URL } from '../.prerender/entry-server.js';

const frontend = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(frontend, 'dist');
const template = await readFile(resolve(dist, 'index.html'), 'utf8');
if (!template.includes('<!--seo-head-->') || !template.includes('<div id="root"></div>')) {
  throw new Error('The HTML template is missing a prerender insertion point.');
}

for (const page of [...publicPages, ...privatePages, pageForPath('/404')]) {
  // Emit route-specific head tags without changing the original client UI,
  // loading states, authentication flow, or disclaimer modal.
  const html = template.replace('<!--seo-head-->', renderHead(page));
  const output = resolve(dist, page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`);
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, html);
}

await writeFile(resolve(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${publicPages.map(page => `  <url><loc>${SITE_URL}${page.path}</loc></url>`).join('\n')}\n</urlset>\n`);
// Do not block account URLs here: crawlers must be able to see their noindex.
await writeFile(resolve(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
await rm(resolve(frontend, '.prerender'), { recursive: true, force: true });
console.log(`Generated metadata for ${publicPages.length} public pages plus protected pages, 404, sitemap.xml, and robots.txt.`);
