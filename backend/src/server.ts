import http from 'http'
import mongoose from 'mongoose';
import { mountPublicSite } from './public-site';
import express, { Application } from "express";
import cors from "cors";
import authRoutes from "../routes/auth.route";
import queryRoutes from "../routes/query.route";
import articleRoutes from "../routes/article.route";
import faqRoutes from "../routes/faq.route";
import mediaRoutes from "../routes/media.route";
import pageRoutes from "../routes/page.route";
import aboutRoutes from "../routes/about.route";
import adminRoutes from "../routes/user.route";
import analyticsRoutes from "../routes/analytics.routes";
import homeContentRoutes from "../routes/home.route";
import assistanceControllerRoutes from "../routes/assistance.route";
import contactUsRoutes from "../routes/contact.route";
import socialLinksRoutes from "../routes/links.route";
import searchIndex  from '../routes/searchindex.route';

import mongodb from "../Database/Db";
import { setupChatSocket } from "../Config/socketserver"
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import { authenticate } from '../middlewares/auth.middleware';
import { requireAdmin } from '../middlewares/requireAdmin';
import { apiLimitMiddleware, MongoDailyStore, RequestLimits, Counter } from './request-limits';

dotenv.config();

// mongoose.connect('mongodb://127.0.0.1:27017/legalize')
//   .then(() => console.log('Database connected!'))
//   .catch((err) => console.log('MongoDB Error: ', err));

// mongoose.connect(process.env.MONGODB_URI)
//   .then(() => console.log("Connected to MongoDB Atlas"))
//   .catch(err => console.error("Error connecting to MongoDB Atlas:", err));

const app: Application = express();
// Store access is deferred until MongoDB connects; startup initializes its TTL index.
let dailyStore: MongoDailyStore;
const requestLimits = new RequestLimits({ consume: (...args) => dailyStore.consume(...args) });
app.disable('x-powered-by');
app.get('/healthz', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.status(mongoose.connection.readyState === 1 ? 200 : 503).json({
    status: mongoose.connection.readyState === 1 ? 'ok' : 'unavailable',
  });
});

const allowedSites = [
  process.env.USER_FRONTEND_URL,
  process.env.ADMIN_FRONTEND_URL,
  // process.env.NODE_ENV === 'development'
  //   ? process.env.LOCALHOST_FRONTEND_URL
  //   : null,
].filter(Boolean);

console.log("cors allowed sites - ", allowedSites);

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);

    const isAllowed = allowedSites.some(site => {
      try {
        const requestHost = new URL(origin).hostname;
        const allowedHost = new URL(site).hostname;

        return (
          requestHost === allowedHost ||
          requestHost.endsWith(`.${allowedHost}`)
        );
      } catch {
        return false;
      }
    });

    if (isAllowed) {
      return callback(null, true);
    }

    return callback(null, false);
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Access-Control-Allow-Origin'],     
  credentials: true                                     
}));
app.options('/*any', cors());

// Reject excessive requests before body parsing, authentication, or business queries.
app.use('/api', apiLimitMiddleware(requestLimits));
app.use(express.json({ limit: '100kb' }));

app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
console.log("frontend url - ", process.env.USER_FRONTEND_URL);

if (!process.env.PUBLIC_SITE_DIR) {
  app.get('/', (_req, res) => { res.json({ message: 'working' }); });
}

app.use("/api/queries",authenticate,queryRoutes);
app.use("/api/faqs",authenticate, faqRoutes);
app.use("/api/analytics",authenticate,requireAdmin,analyticsRoutes);
app.use("/api/user",authenticate,adminRoutes);


app.use("/api/auth",authRoutes);
app.use("/api/articles",articleRoutes);
app.use("/api/media",mediaRoutes);
app.use("/api/pages",pageRoutes);
app.use("/api/abouts",aboutRoutes);
app.use("/api/home",homeContentRoutes);
app.use("/api/assistance",assistanceControllerRoutes);
app.use("/api/contactus", contactUsRoutes);
app.use("/api/links",socialLinksRoutes);
app.use("/api/search",searchIndex);

const httpServer = http.createServer(app);
const server = setupChatSocket(httpServer, requestLimits);

if (process.env.PUBLIC_SITE_DIR) mountPublicSite(app, process.env.PUBLIC_SITE_DIR);

const port = Number(process.env.PORT || 8080);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be a valid TCP port');

// Do not accept traffic until the database is ready.
void mongodb().then(async () => {
  dailyStore = new MongoDailyStore(mongoose.connection.db.collection<Counter>('request_quotas'));
  await dailyStore.init();
  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`Server is listening on port ${port}`);
  });
}).catch(() => {
  console.error('Unable to initialize request quotas; server will not accept traffic.');
  process.exit(1);
});

const shutdown = () => {
  const timeout = setTimeout(() => process.exit(1), 8000);
  timeout.unref();
  server.close(() => {
    void mongoose.disconnect().then(() => process.exit(0));
  });
};
process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);

export { app, server };
