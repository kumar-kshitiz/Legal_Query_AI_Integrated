import { createHash } from 'node:crypto';
import { isIP } from 'node:net';
import type { IncomingMessage } from 'node:http';
import type { RequestHandler } from 'express';
import { ipKeyGenerator } from 'express-rate-limit';
import type { mongo } from 'mongoose';

const MINUTE = 60_000;
const DAY = 86_400_000;
export const defaults = {
  API_REQUESTS_PER_MINUTE: 60,
  API_REQUESTS_PER_DAY: 1000,
  AUTH_REQUESTS_PER_MINUTE: 5,
  AUTH_REQUESTS_PER_DAY: 50,
  TOTAL_REQUESTS_PER_MINUTE: 600,
  TOTAL_REQUESTS_PER_DAY: 10000,
  SOCKET_EVENTS_PER_MINUTE: 120,
  SOCKET_EVENTS_PER_DAY: 2000,
};
type Limits = typeof defaults;
export function readLimits(env: NodeJS.ProcessEnv = process.env): Limits {
  const limits = { ...defaults };
  for (const key of Object.keys(defaults) as (keyof Limits)[]) {
    const value = Number(env[key] ?? defaults[key]);
    if (!Number.isSafeInteger(value) || value < 1) throw new Error(`${key} must be a positive integer`);
    limits[key] = value;
  }
  return limits;
}

export class LimitExceeded extends Error {
  constructor(public retryAfter: number) { super('Too many requests. Please try again later.'); }
}

export interface Counter { _id: string; hits: number; expiresAt: Date }
export interface DailyStore { consume(key: string, limit: number, now: number): Promise<void> }

// UTC-day buckets survive container restarts and are shared between revisions/regions.
export class MongoDailyStore implements DailyStore {
  constructor(private collection: mongo.Collection<Counter>) {}
  async init() {
    await this.collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  }
  async consume(key: string, limit: number, now: number) {
    const end = (Math.floor(now / DAY) + 1) * DAY;
    const id = `${Math.floor(now / DAY)}:${createHash('sha256').update(key).digest('hex')}`;
    const update = { $inc: { hits: 1 }, $setOnInsert: { expiresAt: new Date(end) } };
    let counter: Counter;
    try {
      counter = await this.collection.findOneAndUpdate({ _id: id }, update,
        { upsert: true, returnDocument: 'after', maxTimeMS: 2000 });
    } catch (error) {
      // Concurrent first requests can race to insert the same uniquely keyed bucket.
      if ((error as { code?: number }).code !== 11000) throw error;
      counter = await this.collection.findOneAndUpdate({ _id: id }, update,
        { returnDocument: 'after', maxTimeMS: 2000 });
    }
    if (!counter) throw new Error('Quota counter unavailable');
    if (counter.hits > limit) throw new LimitExceeded(Math.max(1, Math.ceil((end - now) / 1000)));
  }
}

// Only trust the nearest proxy on Cloud Run. Never use the client-supplied first XFF entry.
// Local/direct deployments ignore forwarded headers. Revisit this if adding another proxy.
export function clientKey(req: IncomingMessage, cloudRun = Boolean(process.env.K_SERVICE)) {
  let ip = req.socket.remoteAddress || '';
  if (cloudRun) {
    const header = req.headers['x-forwarded-for'];
    const forwarded = (Array.isArray(header) ? header.join(',') : header || '').split(',').pop()?.trim();
    if (forwarded && isIP(forwarded)) ip = forwarded;
  }
  return isIP(ip) ? ipKeyGenerator(ip, 56) : 'unknown';
}

export class RequestLimits {
  private minute = -1;
  private counts = new Map<string, number>();
  private blocked = new Map<string, number>();
  constructor(private daily: DailyStore, private limits = readLimits(), private clock = Date.now) {}

  private burst(key: string, limit: number, now: number) {
    const minute = Math.floor(now / MINUTE);
    if (minute !== this.minute) { this.counts.clear(); this.minute = minute; }
    // Bound memory even under many distinct IPs. No eviction that lets clients reset quotas.
    if (!this.counts.has(key) && this.counts.size >= 10000) throw new LimitExceeded(60);
    const hits = (this.counts.get(key) || 0) + 1;
    this.counts.set(key, hits);
    if (hits > limit) throw new LimitExceeded(Math.max(1, Math.ceil(((minute + 1) * MINUTE - now) / 1000)));
  }

  private async day(key: string, limit: number, now: number) {
    const blockedUntil = this.blocked.get(key);
    if (blockedUntil > now) throw new LimitExceeded(Math.ceil((blockedUntil - now) / 1000));
    if (blockedUntil) this.blocked.delete(key);
    try { await this.daily.consume(key, limit, now); }
    catch (error) {
      if (error instanceof LimitExceeded) {
        // Cache only denials; never cache successful quota checks across instances.
        if (this.blocked.size >= 10000) this.blocked.clear();
        this.blocked.set(key, (Math.floor(now / DAY) + 1) * DAY);
      }
      throw error;
    }
  }

  async consume(kind: 'api' | 'auth' | 'socket', identity: string) {
    const now = this.clock();
    const prefix = kind === 'socket' ? 'SOCKET_EVENTS' : kind === 'auth' ? 'AUTH_REQUESTS' : 'API_REQUESTS';
    this.burst('total', this.limits.TOTAL_REQUESTS_PER_MINUTE, now);
    this.burst(`${kind}:${identity}`, this.limits[`${prefix}_PER_MINUTE`], now);
    // The global counter bounds total admitted work even if an attacker rotates IPs.
    await this.day('total', this.limits.TOTAL_REQUESTS_PER_DAY, now);
    await this.day(`${kind}:${identity}`, this.limits[`${prefix}_PER_DAY`], now);
    if (kind === 'auth') {
      this.burst(`api:${identity}`, this.limits.API_REQUESTS_PER_MINUTE, now);
      await this.day(`api:${identity}`, this.limits.API_REQUESTS_PER_DAY, now);
    }
  }
}

export function apiLimitMiddleware(limits: RequestLimits): RequestHandler {
  return async (req, res, next) => {
    if (req.method === 'OPTIONS') { next(); return; }
    const auth = /^\/auth\/(signin|signup|google)(\/|$)/i.test(req.path);
    try {
      await limits.consume(auth ? 'auth' : 'api', clientKey(req));
      next();
    } catch (error) {
      const limited = error instanceof LimitExceeded;
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('Retry-After', limited ? error.retryAfter : 30);
      res.status(limited ? 429 : 503).json({
        code: limited ? 'RATE_LIMITED' : 'QUOTA_UNAVAILABLE',
        message: limited ? error.message : 'Service temporarily unavailable. Please retry later.',
      });
    }
  };
}
