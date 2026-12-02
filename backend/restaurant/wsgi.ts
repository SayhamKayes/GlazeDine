import express, { type Express } from 'express';
import { RESTAURANT_SETTINGS } from './settings';
import { registerRestaurantUrls } from './urls';

export function createRestaurantExpressApp(): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: RESTAURANT_SETTINGS.jsonBodyLimit }));
  registerRestaurantUrls(app);
  return app;
}
