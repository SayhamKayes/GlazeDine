import dotenv from 'dotenv';

dotenv.config();

export interface RestaurantEnv {
  NODE_ENV: string;
  PORT: number;
  ADMIN_PORT: number;
  APP_URL: string;
  GEMINI_API_KEY: string;
  ADMIN_PASSCODE: string;
  SESSION_SECRET: string;
}

function parsePort(raw: string | undefined, fallback: number): number {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 && n < 65536 ? n : fallback;
}

export const restaurantEnv: RestaurantEnv = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parsePort(process.env.PORT, 3000),
  ADMIN_PORT: parsePort(process.env.ADMIN_PORT, 3001),
  APP_URL: process.env.APP_URL || 'http://localhost:3000',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  ADMIN_PASSCODE: process.env.ADMIN_PASSCODE || '',
  SESSION_SECRET: process.env.SESSION_SECRET || '',
};
