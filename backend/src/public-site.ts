import express, { type Application } from 'express';
import path from 'path';
import { existsSync } from 'fs';

// Mount after API routes. Serve the generated page for each URL, never a
// universal home-page fallback (which would overwrite canonical metadata).
export function mountPublicSite(app: Application, directory: string) {
  const root = path.resolve(directory);
  if (!existsSync(path.join(root, 'index.html')) || !existsSync(path.join(root, '404.html'))) {
    throw new Error('PUBLIC_SITE_DIR must contain the completed frontend build.');
  }

  app.use('/api', (_req, res) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.status(404).json({ message: 'API endpoint not found' });
  });

  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    // Only a path is used for redirects; never reflect a host or protocol.
    const pathname = req.path;
    let canonicalPath = pathname.replace(/\/+$/, '') || '/';
    canonicalPath = canonicalPath.replace(/\.html$/, '');
    if (canonicalPath === '/index') canonicalPath = '/';
    if (canonicalPath !== pathname && canonicalPath.startsWith('/') && !canonicalPath.startsWith('//') && !canonicalPath.includes('\\')) {
      const query = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
      return res.redirect(308, canonicalPath + query);
    }
    if (/^\/(?:login|signup|profile|UserQuery|ask-query)(?:\/|$)/i.test(pathname) || pathname.startsWith('/auth/')) {
      res.setHeader('X-Robots-Tag', 'noindex, follow');
      res.setHeader('Cache-Control', 'private, no-store');
    }
    next();
  });

  app.get('/auth/google/success/*path', (_req, res) => {
    res.sendFile(path.join(root, 'auth/google/success.html'));
  });

  app.use(express.static(root, {
    extensions: ['html'],
    index: 'index.html',
    redirect: false,
    dotfiles: 'deny',
    setHeaders(res, file) {
      if (file.startsWith(path.join(root, 'assets') + path.sep)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      } else if (!res.hasHeader('Cache-Control')) {
        res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      }
    },
  }));

  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    res.setHeader('X-Robots-Tag', 'noindex, follow');
    res.setHeader('Cache-Control', 'no-store');
    res.status(404).sendFile(path.join(root, '404.html'));
  });
}
