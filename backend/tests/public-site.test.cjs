const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const path = require('node:path');
const { mountPublicSite } = require('../dist/src/public-site.js');

// Exercise the actual production static middleware with the real SEO build.
test('production routing preserves SEO, private headers, and API boundaries', async () => {
  const app = express();
  app.get('/api/test', (_req, res) => res.json({ ok: true }));
  mountPublicSite(app, path.resolve(__dirname, '../../frontend/dist'));
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    for (const route of ['/', '/about', '/startup-compliance', '/civil-and-personal-issues', '/dispute-resolution', '/legal-initiatives', '/miscellaneous-concerns', '/disclaimer']) {
      const response = await fetch(base + route);
      assert.equal(response.status, 200, route);
      const html = await response.text();
      assert.ok(html.includes(`rel="canonical" href="https://legaltechsolutions.kshitizkumar.in${route}"`));
      assert.match(html, /<div id="root"><\/div>/);
    }
    for (const [route, destination] of [['/about/', '/about'], ['/about.html?ref=test', '/about?ref=test'], ['/index.html', '/']]) {
      const response = await fetch(base + route, { redirect: 'manual' });
      assert.equal(response.status, 308);
      assert.equal(response.headers.get('location'), destination);
    }
    for (const route of ['/profile', '/login', '/signup', '/UserQuery', '/ask-query', '/auth/google/success', '/auth/google/success/nested']) {
      const response = await fetch(base + route);
      assert.equal(response.status, 200, route);
      assert.equal(response.headers.get('x-robots-tag'), 'noindex, follow');
      assert.equal(response.headers.get('cache-control'), 'private, no-store');
      assert.match(await response.text(), /name="robots" content="noindex, follow"/);
    }
    assert.deepEqual(await (await fetch(base + '/api/test')).json(), { ok: true });
    const missingAPI = await fetch(base + '/api/not-found');
    assert.equal(missingAPI.status, 404);
    assert.match(missingAPI.headers.get('content-type'), /application\/json/);
    for (const route of ['/does-not-exist', '/assets/missing.js', '/.env']) {
      const response = await fetch(base + route);
      assert.equal(response.status, 404, route);
      assert.equal(response.headers.get('x-robots-tag'), 'noindex, follow');
    }
    for (const route of ['/robots.txt', '/sitemap.xml', '/social-card.png']) assert.equal((await fetch(base + route)).status, 200);
    const html = await (await fetch(base)).text();
    const asset = html.match(/src="(\/assets\/[^\"]+\.js)"/)[1];
    assert.equal((await fetch(base + asset)).headers.get('cache-control'), 'public, max-age=31536000, immutable');
    assert.equal((await fetch(base + '/about', { method: 'HEAD' })).status, 200);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
