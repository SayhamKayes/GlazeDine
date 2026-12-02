import path from 'path';
import { restaurantEnv } from '../restaurant_env/env';

export const RESTAURANT_SETTINGS = {
  appName: 'Ember & Table',
  apiPrefix: '/api',
  storefrontPort: restaurantEnv.PORT,
  adminPort: restaurantEnv.ADMIN_PORT,
  dataFilePath: path.resolve(process.cwd(), 'data', 'restaurant-db.json'),
  allowedOrigins: [
    `http://localhost:${restaurantEnv.PORT}`,
    `http://127.0.0.1:${restaurantEnv.PORT}`,
    `http://localhost:${restaurantEnv.ADMIN_PORT}`,
    `http://127.0.0.1:${restaurantEnv.ADMIN_PORT}`,
    restaurantEnv.APP_URL,
  ].filter(Boolean),
  jsonBodyLimit: '1mb',
} as const;
