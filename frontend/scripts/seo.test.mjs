import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { test } from 'node:test';

const output = new URL('../dist/', import.meta.url);
const read = file => readFile(new URL(file, output), 'utf8');
const origin = 'https://legaltechsolutions.kshitizkumar.in';
const publicPaths = ['/', '/disclaimer'];
const fileFor = path => path === '/' ? 'index.html' : `${path.slice(1)}.html`;

for (const path of publicPaths) {
  test(`crawlable initial HTML and metadata: ${path}`, async () => {
    const html = await read(fileFor(path));
    const head = html.split('</head>')[0];
    assert.equal((head.match(/<title\b/g) || []).length, 1);
    assert.equal((head.match(/rel="canonical"/g) || []).length, 1);
    assert.ok(head.includes(`href="${origin}${path}"`));
    assert.match(head, /name="description" content=".{60,}"/);
    assert.match(head, /name="robots" content="index, follow/);
    assert.match(head, /property="og:image" content="https:\/\/legaltechsolutions.kshitizkumar.in\/social-card.png"/);
    assert.match(html, /<div id="root"><\/div>/, 'Original UI is rendered by the client');
    assert.doesNotMatch(html, /data-prerendered|legal-topics/);
    const data = JSON.parse(head.match(/<script data-seo type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    assert.ok(data['@graph'].some(item => item['@type'] === 'WebSite' && item.name === 'Legal Tech Solutions'));
    assert.ok(data['@graph'].some(item => item.url === origin + path));
    if (path !== '/') assert.ok(data['@graph'].some(item => item['@type'] === 'BreadcrumbList'));
    for (const match of html.matchAll(/(?:src|href)="(\/[^"?#]+)"/g)) {
      if (/\.(png|js|css)$/.test(match[1])) await access(new URL(match[1].slice(1), output));
    }
  });
}

test('unique titles and descriptions for public pages', async () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const path of publicPaths) {
    const html = await read(fileFor(path));
    titles.add(html.match(/<title[^>]*>(.*?)<\/title>/)[1]);
    descriptions.add(html.match(/name="description" content="([^"]+)"/)[1]);
  }
  assert.equal(titles.size, publicPaths.length);
  assert.equal(descriptions.size, publicPaths.length);
});

test('private routes and 404 are excluded from indexing', async () => {
  const sitemap = await read('sitemap.xml');
  for (const path of ['/login', '/signup', '/profile', '/UserQuery', '/ask-query', '/auth/google/success', '/about', '/startup-compliance', '/civil-and-personal-issues', '/dispute-resolution', '/legal-initiatives', '/miscellaneous-concerns', '/404']) {
    const html = await read(fileFor(path));
    assert.match(html, /name="robots" content="noindex, follow"/);
    assert.ok(!sitemap.includes(origin + path));
    if (path !== '/404') assert.doesNotMatch(html, /data-prerendered/);
  }
});

test('sitemap and robots expose only canonical public pages', async () => {
  const sitemap = await read('sitemap.xml');
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
  assert.deepEqual(urls.sort(), publicPaths.map(path => origin + path).sort());
  assert.doesNotMatch(sitemap, /<lastmod>|localhost/);
  assert.equal(await read('robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
});

test('social preview exists at the declared dimensions', async () => {
  const png = await readFile(new URL('social-card.png', output));
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
});

test('hosting serves HTML files and preserves genuine missing-page responses', async () => {
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
  assert.equal(config.cleanUrls, true);
  assert.equal(config.trailingSlash, false);
  assert.ok(!config.rewrites.some(rule => rule.destination === '/index.html'));
});
