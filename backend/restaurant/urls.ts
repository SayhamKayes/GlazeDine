import type { Express, NextFunction, Request, Response } from 'express';
import { apiRouter } from '../api/urls';
import { RESTAURANT_SETTINGS } from './settings';

export function registerRestaurantUrls(app: Express): void {
  app.use((req: Request, res: Response, next: NextFunction) => {
    const origin = req.headers.origin;
    if (
      origin &&
      (RESTAURANT_SETTINGS.allowedOrigins as readonly string[]).includes(origin)
    ) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader(
        'Access-Control-Allow-Methods',
        'GET, POST, PUT, PATCH, DELETE, OPTIONS'
      );
      res.setHeader(
        'Access-Control-Allow-Headers',
        'Content-Type, Authorization'
      );
    }

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.use(RESTAURANT_SETTINGS.apiPrefix, apiRouter);
}
