import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer, type ViteDevServer } from 'vite';
import { RESTAURANT_SETTINGS } from './backend/restaurant/settings';
import { createRestaurantExpressApp } from './backend/restaurant/wsgi';
import { restaurantEnv } from './backend/restaurant_env/env';

const isProduction = restaurantEnv.NODE_ENV === 'production';
const rootDir = process.cwd();
const distDir = path.resolve(rootDir, 'dist');

function injectPortalMeta(html: string, portal: 'storefront' | 'admin'): string {
  const metaTag = `<meta name="restaurant-portal" content="${portal}" />`;
  return html.replace('</head>', `    ${metaTag}\n  </head>`);
}

async function mountFrontend(
  app: express.Express,
  portal: 'storefront' | 'admin',
  vite: ViteDevServer | null
): Promise<void> {
  if (!isProduction && vite) {
    app.use(vite.middlewares);
    app.use('*', async (req, res, next) => {
      if (req.originalUrl.startsWith('/api')) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(rootDir, 'index.html');
        let html = fs.readFileSync(indexPath, 'utf-8');
        html = await vite.transformIndexHtml(req.originalUrl, html);
        html = injectPortalMeta(html, portal);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (err) {
        next(err);
      }
    });
  } else {
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req, res, next) => {
      if (req.originalUrl.startsWith('/api')) {
        next();
        return;
      }
      const indexPath = path.resolve(distDir, 'index.html');
      if (!fs.existsSync(indexPath)) {
        res.status(503).send('Production bundle not found. Run npm run build first.');
        return;
      }
      const html = injectPortalMeta(fs.readFileSync(indexPath, 'utf-8'), portal);
      res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
    });
  }
}

async function startServers(): Promise<void> {
  const vite = isProduction
    ? null
    : await createViteServer({
        server: { middlewareMode: true },
        appType: 'custom',
      });

  const storefrontApp = createRestaurantExpressApp();
  await mountFrontend(storefrontApp, 'storefront', vite);

  storefrontApp.listen(RESTAURANT_SETTINGS.storefrontPort, '0.0.0.0', () => {
    console.log(
      `[Ember & Table] Storefront + API running on http://localhost:${RESTAURANT_SETTINGS.storefrontPort}`
    );
  });

  if (RESTAURANT_SETTINGS.adminPort !== RESTAURANT_SETTINGS.storefrontPort) {
    const adminApp = createRestaurantExpressApp();
    await mountFrontend(adminApp, 'admin', vite);

    const adminServer = adminApp.listen(
      RESTAURANT_SETTINGS.adminPort,
      '0.0.0.0',
      () => {
        console.log(
          `[Ember & Table] Standalone Admin Panel running on http://localhost:${RESTAURANT_SETTINGS.adminPort}`
        );
      }
    );

    adminServer.on('error', (err: NodeJS.ErrnoException) => {
      if (err.code === 'EADDRINUSE') {
        console.warn(
          `[Ember & Table] Admin port ${RESTAURANT_SETTINGS.adminPort} already in use; Admin remains available at /admin on port ${RESTAURANT_SETTINGS.storefrontPort}.`
        );
      } else {
        console.error('[Ember & Table] Admin server error:', err.message);
      }
    });
  }
}

startServers().catch((err) => {
  console.error('[Ember & Table] Failed to start server:', err);
  process.exit(1);
});
