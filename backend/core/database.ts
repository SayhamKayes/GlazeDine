import fs from 'fs';
import path from 'path';
import { RESTAURANT_SETTINGS } from '../restaurant/settings';
import { createSeedDatabase } from './seed';
import type { RestaurantDatabaseSchema } from './types';

let cache: RestaurantDatabaseSchema | null = null;

function ensureDataDir(): void {
  const dir = path.dirname(RESTAURANT_SETTINGS.dataFilePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function writeAtomic(data: RestaurantDatabaseSchema): void {
  ensureDataDir();
  const target = RESTAURANT_SETTINGS.dataFilePath;
  const tmp = `${target}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmp, target);
}

export function getDatabase(): RestaurantDatabaseSchema {
  if (cache) return cache;

  const target = RESTAURANT_SETTINGS.dataFilePath;
  if (fs.existsSync(target)) {
    try {
      const raw = fs.readFileSync(target, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<RestaurantDatabaseSchema>;
      const seed = createSeedDatabase();
      cache = {
        products: Array.isArray(parsed.products) ? parsed.products : seed.products,
        orders: Array.isArray(parsed.orders) ? parsed.orders : seed.orders,
        couriers: Array.isArray(parsed.couriers) ? parsed.couriers : seed.couriers,
        users: Array.isArray(parsed.users) ? parsed.users : seed.users,
        settings: { ...seed.settings, ...(parsed.settings || {}) },
        adminSecurity: { ...seed.adminSecurity, ...(parsed.adminSecurity || {}) },
      };
      return cache;
    } catch {
      cache = createSeedDatabase();
      writeAtomic(cache);
      return cache;
    }
  }

  cache = createSeedDatabase();
  writeAtomic(cache);
  return cache;
}

export function updateDatabase<T>(
  mutator: (db: RestaurantDatabaseSchema) => T
): T {
  const db = getDatabase();
  const result = mutator(db);
  writeAtomic(db);
  return result;
}
