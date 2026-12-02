import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { restaurantEnv } from '../restaurant_env/env';
import { getDatabase, updateDatabase } from './database';

const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const ephemeralSecret =
  restaurantEnv.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

function hashPasscode(passcode: string, salt: string): string {
  return crypto.scryptSync(passcode, salt, 64).toString('hex');
}

function timingSafeCompareHex(aHex: string, bHex: string): boolean {
  const a = Buffer.from(aHex, 'hex');
  const b = Buffer.from(bHex, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function timingSafeCompareText(aText: string, bText: string): boolean {
  const aHash = crypto.createHash('sha256').update(aText).digest();
  const bHash = crypto.createHash('sha256').update(bText).digest();
  return crypto.timingSafeEqual(aHash, bHash);
}

export function getAdminAuthStatus(): {
  needsSetup: boolean;
  usingEnvPasscode: boolean;
} {
  if (restaurantEnv.ADMIN_PASSCODE.trim().length > 0) {
    return { needsSetup: false, usingEnvPasscode: true };
  }
  const db = getDatabase();
  const claimed = Boolean(
    db.adminSecurity.passcodeHash && db.adminSecurity.passcodeSalt
  );
  return { needsSetup: !claimed, usingEnvPasscode: false };
}

export function claimInitialPasscode(passcode: string): {
  ok: boolean;
  error?: string;
} {
  const status = getAdminAuthStatus();
  if (!status.needsSetup) {
    return { ok: false, error: 'Admin password is already configured.' };
  }
  if (typeof passcode !== 'string' || passcode.trim().length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters.' };
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const hash = hashPasscode(passcode.trim(), salt);

  updateDatabase((db) => {
    db.adminSecurity = {
      passcodeHash: hash,
      passcodeSalt: salt,
      claimedAt: new Date().toISOString(),
    };
  });

  return { ok: true };
}

export function verifyAdminPasscode(passcode: string): boolean {
  if (typeof passcode !== 'string' || passcode.trim().length === 0) {
    return false;
  }
  const trimmed = passcode.trim();

  if (restaurantEnv.ADMIN_PASSCODE.trim().length > 0) {
    return timingSafeCompareText(trimmed, restaurantEnv.ADMIN_PASSCODE.trim());
  }

  const db = getDatabase();
  const { passcodeHash, passcodeSalt } = db.adminSecurity;
  if (!passcodeHash || !passcodeSalt) {
    return false;
  }
  const candidate = hashPasscode(trimmed, passcodeSalt);
  return timingSafeCompareHex(candidate, passcodeHash);
}

export function issueAdminToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const nonce = crypto.randomBytes(12).toString('hex');
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', exp: expiresAt, nonce })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', ephemeralSecret)
    .update(payload)
    .digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

export function verifyAdminToken(token: string | undefined): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expected = crypto
    .createHmac('sha256', ephemeralSecret)
    .update(payload)
    .digest('base64url');
  if (!timingSafeCompareText(sig, expected)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf-8')
    ) as { role?: string; exp?: number };
    return (
      parsed.role === 'admin' &&
      typeof parsed.exp === 'number' &&
      parsed.exp > Date.now()
    );
  } catch {
    return false;
  }
}

export function extractBearerToken(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  return header.slice(7).trim();
}

export function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const token = extractBearerToken(req);
  if (!verifyAdminToken(token)) {
    res.status(401).json({
      error: 'Admin authentication required.',
    });
    return;
  }
  next();
}
