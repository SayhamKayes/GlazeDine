import type { Request, Response } from 'express';
import {
  claimInitialPasscode,
  extractBearerToken,
  getAdminAuthStatus,
  issueAdminToken,
  verifyAdminPasscode,
  verifyAdminToken,
} from '../core/auth';
import { getDatabase, updateDatabase } from '../core/database';
import { broadcastChange } from '../core/events';
import { clampNumber, isSafeAssetUrl, sanitizeText } from '../core/validation';
import { RESTAURANT_SETTINGS } from '../restaurant/settings';
import type { AdminOverviewStats } from './models';

export function getHealth(_req: Request, res: Response): void {
  res.json({
    ok: true,
    app: RESTAURANT_SETTINGS.appName,
    storefrontPort: RESTAURANT_SETTINGS.storefrontPort,
    adminPort: RESTAURANT_SETTINGS.adminPort,
  });
}

export function getAuthStatus(req: Request, res: Response): void {
  const status = getAdminAuthStatus();
  const token = extractBearerToken(req);
  res.json({
    needsSetup: status.needsSetup,
    usingEnvPasscode: status.usingEnvPasscode,
    authenticated: verifyAdminToken(token),
    adminPort: RESTAURANT_SETTINGS.adminPort,
  });
}

export function bootstrapAdmin(req: Request, res: Response): void {
  const passcode = String(
    (req.body as { passcode?: unknown } | undefined)?.passcode ?? ''
  );
  const result = claimInitialPasscode(passcode);
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }
  const session = issueAdminToken();
  res.status(201).json({
    token: session.token,
    expiresAt: session.expiresAt,
  });
}

export function loginAdmin(req: Request, res: Response): void {
  const status = getAdminAuthStatus();
  if (status.needsSetup) {
    res.status(400).json({
      error: 'Admin password has not been set up yet.',
      needsSetup: true,
    });
    return;
  }

  const passcode = String(
    (req.body as { passcode?: unknown } | undefined)?.passcode ?? ''
  );
  if (!verifyAdminPasscode(passcode)) {
    res.status(401).json({ error: 'Invalid admin password.' });
    return;
  }

  const session = issueAdminToken();
  res.json({
    token: session.token,
    expiresAt: session.expiresAt,
  });
}

export function getSettings(_req: Request, res: Response): void {
  const db = getDatabase();
  res.json({ settings: db.settings });
}

export function updateSettings(req: Request, res: Response): void {
  const body = (req.body || {}) as Record<string, unknown>;
  const db = getDatabase();
  const current = db.settings;

  const heroBackdrop = sanitizeText(
    body.heroBackdrop ?? current.heroBackdrop,
    512
  );
  const storyDiningImage = sanitizeText(
    body.storyDiningImage ?? current.storyDiningImage,
    512
  );
  const storyChefImage = sanitizeText(
    body.storyChefImage ?? current.storyChefImage,
    512
  );

  if (
    !isSafeAssetUrl(heroBackdrop) ||
    !isSafeAssetUrl(storyDiningImage) ||
    !isSafeAssetUrl(storyChefImage)
  ) {
    res
      .status(400)
      .json({ error: 'Image URLs must be relative paths or http(s) URLs.' });
    return;
  }

  const nextSettings = updateDatabase((store) => {
    store.settings = {
      brandName:
        sanitizeText(body.brandName ?? current.brandName, 64) ||
        current.brandName,
      tagline: sanitizeText(body.tagline ?? current.tagline, 160),
      heroBackdrop,
      storyEyebrow: sanitizeText(
        body.storyEyebrow ?? current.storyEyebrow,
        80
      ),
      storyHeadline: sanitizeText(
        body.storyHeadline ?? current.storyHeadline,
        140
      ),
      storyBody: sanitizeText(body.storyBody ?? current.storyBody, 600),
      storyDiningImage,
      storyChefImage,
      address: sanitizeText(body.address ?? current.address, 160),
      phone: sanitizeText(body.phone ?? current.phone, 40),
      email: sanitizeText(body.email ?? current.email, 120),
      openingHours: sanitizeText(
        body.openingHours ?? current.openingHours,
        120
      ),
      deliveryFee:
        Math.round(
          clampNumber(body.deliveryFee ?? current.deliveryFee, 0, 50, 4.5) * 100
        ) / 100,
      freeDeliveryThreshold:
        Math.round(
          clampNumber(
            body.freeDeliveryThreshold ?? current.freeDeliveryThreshold,
            0,
            500,
            45
          ) * 100
        ) / 100,
      taxRate:
        Math.round(
          clampNumber(body.taxRate ?? current.taxRate, 0, 0.3, 0.08) * 1000
        ) / 1000,
      announcement: sanitizeText(
        body.announcement ?? current.announcement,
        160
      ),
    };
    return store.settings;
  });

  broadcastChange('settings', 'updated');
  res.json({ settings: nextSettings });
}

export function getAdminOverview(_req: Request, res: Response): void {
  const db = getDatabase();
  const validOrders = db.orders.filter((o) => o.status !== 'Cancelled');
  const totalRevenue =
    Math.round(validOrders.reduce((s, o) => s + o.total, 0) * 100) / 100;
  const activeOrdersCount = db.orders.filter(
    (o) => o.status === 'Pending' || o.status === 'Preparing' || o.status === 'Out for Delivery'
  ).length;
  const availableProductsCount = db.products.filter((p) => p.available).length;
  const orbitProductsCount = db.products.filter(
    (p) => p.available && p.featuredInOrbit
  ).length;
  const availableCouriersCount = db.couriers.filter(
    (c) => c.status === 'Available'
  ).length;
  const averageRating =
    db.products.length > 0
      ? Math.round(
          (db.products.reduce((s, p) => s + p.rating, 0) / db.products.length) *
            10
        ) / 10
      : 0;

  const stats: AdminOverviewStats = {
    totalRevenue,
    activeOrdersCount,
    totalOrdersCount: db.orders.length,
    availableProductsCount,
    orbitProductsCount,
    availableCouriersCount,
    totalUsersCount: db.users.length,
    averageRating,
  };

  res.json({ stats });
}
