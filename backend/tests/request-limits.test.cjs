const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const { RequestLimits, MongoDailyStore, LimitExceeded, defaults, readLimits,
  clientKey, apiLimitMiddleware } = require('../dist/src/request-limits');

const DAY = 86400000;
class DailyFixture {
  counts = new Map();
  async consume(key, limit, now) {
    key = `${Math.floor(now / DAY)}:${key}`;
    const hits = (this.counts.get(key) || 0) + 1;
    this.counts.set(key, hits);
    if (hits > limit) throw new LimitExceeded(Math.ceil((DAY - now % DAY) / 1000));
  }
}
async function serve(app, run) {
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  try { await run(`http://127.0.0.1:${server.address().port}`); }
  finally { await new Promise(resolve => server.close(resolve)); }
}

test('per-client minute limits, stricter auth limits, global cap, and reset', async () => {
  let now = 1000;
  const limits = new RequestLimits(new DailyFixture(), { ...defaults,
    API_REQUESTS_PER_MINUTE: 2, AUTH_REQUESTS_PER_MINUTE: 1,
    TOTAL_REQUESTS_PER_MINUTE: 8 }, () => now);
  await limits.consume('api', 'a');
  await limits.consume('api', 'a');
  await assert.rejects(limits.consume('api', 'a'), LimitExceeded);
  await limits.consume('api', 'b');
  await limits.consume('auth', 'c');
  await assert.rejects(limits.consume('auth', 'c'), LimitExceeded);
  await limits.consume('api', 'd');
  await limits.consume('api', 'e');
  await assert.rejects(limits.consume('api', 'f'), LimitExceeded);
  now = 60000;
  await limits.consume('api', 'a');
});

test('daily per-IP and global limits survive limiter recreation and reset at UTC midnight', async () => {
  let now = 1000;
  const store = new DailyFixture();
  const config = { ...defaults, API_REQUESTS_PER_DAY: 2, TOTAL_REQUESTS_PER_DAY: 4 };
  const first = new RequestLimits(store, config, () => now);
  await first.consume('api', 'a');
  await first.consume('api', 'a');
  const second = new RequestLimits(store, config, () => now);
  await assert.rejects(second.consume('api', 'a'), LimitExceeded);
  await second.consume('api', 'b');
  await assert.rejects(first.consume('socket', 'user'), LimitExceeded);
  now = DAY;
  await first.consume('api', 'a');
});

test('HTTP returns 429/Retry-After before parsing and exempts static, health and preflight', async () => {
  const app = express();
  app.use('/api', apiLimitMiddleware(new RequestLimits(new DailyFixture(),
    { ...defaults, API_REQUESTS_PER_MINUTE: 1 })));
  app.use(express.json());
  app.use((_req, res) => res.json({ ok: true }));
  await serve(app, async base => {
    assert.equal((await fetch(base + '/api/test')).status, 200);
    const blocked = await fetch(base + '/api/test', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: '{invalid',
    });
    assert.equal(blocked.status, 429);
    assert.ok(Number(blocked.headers.get('retry-after')) > 0);
    assert.equal(blocked.headers.get('cache-control'), 'no-store');
    assert.equal((await blocked.json()).code, 'RATE_LIMITED');
    for (const path of ['/', '/healthz', '/assets/file.js']) {
      assert.equal((await fetch(base + path)).status, 200);
    }
    assert.equal((await fetch(base + '/api/test', { method: 'OPTIONS' })).status, 200);
  });
});

test('quota-store failures fail closed without exposing database errors', async () => {
  const app = express();
  app.use('/api', apiLimitMiddleware(new RequestLimits({
    consume: async () => { throw new Error('private database details'); },
  })));
  app.use((_req, res) => res.send('must not reach handler'));
  await serve(app, async base => {
    const response = await fetch(base + '/api/test');
    assert.equal(response.status, 503);
    assert.equal((await response.json()).code, 'QUOTA_UNAVAILABLE');
  });
});

test('forwarded IP spoofing and IPv6 address rotation do not reset client identity', () => {
  const request = header => ({ socket: { remoteAddress: '127.0.0.1' },
    headers: { 'x-forwarded-for': header } });
  assert.equal(clientKey(request('1.2.3.4, 8.8.8.8'), true), '8.8.8.8');
  assert.equal(clientKey(request('5.6.7.8, 8.8.8.8'), true), '8.8.8.8');
  assert.equal(clientKey(request('1.2.3.4'), false), '127.0.0.1');
  assert.equal(clientKey(request('2001:db8:abcd:1200::1'), true),
    clientKey(request('2001:db8:abcd:12ff::2'), true));
  assert.throws(() => readLimits({ API_REQUESTS_PER_DAY: '0' }));
});

test('Socket.IO events are limited by authenticated account before event handlers', async () => {
  const { createServer } = require('node:http');
  const { io } = require('socket.io-client');
  const { setupChatSocket } = require('../dist/Config/socketserver');
  const presence = require('../dist/ws/DBservices/userstatus');
  const previousOffline = presence.updateOfflineStatus;
  presence.updateOfflineStatus = async () => null;
  const oldSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'local-socket-test-only';
  const server = createServer();
  const limits = new RequestLimits(new DailyFixture(), { ...defaults, SOCKET_EVENTS_PER_DAY: 2 });
  const sockets = setupChatSocket(server, limits);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const token = jwt.sign({ userId: 'same-account', role: 'Client' }, process.env.JWT_SECRET);
  const client = io(`http://127.0.0.1:${server.address().port}`, {
    transports: ['websocket'], reconnection: false,
    extraHeaders: { cookie: `accessToken=${token}` },
  });
  try {
    await new Promise((resolve, reject) => {
      client.once('connect', resolve);
      client.once('connect_error', reject);
    });
    const limited = new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('No socket rate limit response')), 3000);
      client.once('rate_limit', data => { clearTimeout(timeout); resolve(data); });
    });
    // Unknown events still consume quota but cannot trigger application database writes.
    client.emit('quota_probe'); client.emit('quota_probe'); client.emit('quota_probe');
    assert.ok((await limited).retryAfter > 0);
    await assert.rejects(limits.consume('socket', 'same-account'), LimitExceeded);
  } finally {
    client.close();
    await new Promise(resolve => sockets.close(resolve));
    presence.updateOfflineStatus = previousOffline;
    if (oldSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = oldSecret;
  }
});

test('content writes require login and admin role before touching the database', async () => {
  const previous = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'local-test-only';
  try {
    const app = express();
    app.use(cookieParser());
    for (const name of ['article', 'page', 'media']) {
      app.use('/' + name, require(`../dist/routes/${name}.route`).default);
    }
    await serve(app, async base => {
      const token = jwt.sign({ userId: 'test', role: 'Client' }, process.env.JWT_SECRET);
      for (const name of ['article', 'page', 'media']) {
        for (const method of ['POST', 'DELETE', ...(name === 'media' ? [] : ['PUT'])]) {
          const url = base + '/' + name + (method === 'POST' ? '/' : '/test');
          assert.equal((await fetch(url, { method })).status, 401);
          assert.equal((await fetch(url, { method, headers: { cookie: `accessToken=${token}` } })).status, 403);
        }
      }
    });
  } finally {
    if (previous === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previous;
  }
});

test('real MongoDB: atomic concurrent quota, persisted restart, TTL and day rollover',
  { skip: !process.env.TEST_MONGODB_URI }, async () => {
    const { mongo } = require('mongoose');
    const client = new mongo.MongoClient(process.env.TEST_MONGODB_URI);
    await client.connect();
    // Use only an isolated, explicitly supplied local test database.
    const db = client.db(`quota_test_${process.pid}_${Date.now()}`);
    try {
      const collection = db.collection('request_quotas');
      const first = new MongoDailyStore(collection);
      await first.init();
      const second = new MongoDailyStore(collection);
      const now = Date.now();
      const results = await Promise.allSettled(Array.from({ length: 30 }, (_, i) =>
        (i % 2 ? first : second).consume('same-client', 5, now)));
      assert.equal(results.filter(r => r.status === 'fulfilled').length, 5);
      assert.equal(results.filter(r => r.status === 'rejected' && r.reason instanceof LimitExceeded).length, 25);
      assert.equal(await collection.countDocuments(), 1);
      await assert.rejects(new MongoDailyStore(collection).consume('same-client', 5, now), LimitExceeded);
      await first.consume('same-client', 5, now + DAY);
      assert.equal(await collection.countDocuments(), 2);
      assert.ok((await collection.indexes()).some(index => index.expireAfterSeconds === 0));
    } finally { await db.dropDatabase(); await client.close(); }
  });
