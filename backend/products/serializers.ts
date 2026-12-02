import {
  clampNumber,
  isSafeAssetUrl,
  isValidHexColor,
  sanitizeText,
} from '../core/validation';
import { DISH_CATEGORIES, type DishCategory, type DishProduct } from './models';

export function serializeProduct(product: DishProduct): DishProduct {
  return {
    ...product,
    ingredients: [...product.ingredients],
  };
}

export function parseProductInput(
  body: Record<string, unknown>,
  existing?: DishProduct
): { ok: true; data: Omit<DishProduct, 'id'> } | { ok: false; error: string } {
  const title = sanitizeText(body.title ?? existing?.title, 48);
  const subtitle = sanitizeText(body.subtitle ?? existing?.subtitle, 48);
  const chef = sanitizeText(body.chef ?? existing?.chef, 64);
  const description = sanitizeText(body.description ?? existing?.description, 260);
  const image = sanitizeText(
    body.image ?? existing?.image ?? '/assets/dishes/steak.webp',
    512
  );

  if (!title || !subtitle) {
    return { ok: false, error: 'Both dish title and subtitle are required.' };
  }
  if (!chef) {
    return { ok: false, error: 'Chef name is required.' };
  }
  if (!description) {
    return { ok: false, error: 'Dish description is required.' };
  }
  if (!isSafeAssetUrl(image)) {
    return {
      ok: false,
      error: 'Dish image must be a relative path or http(s) URL.',
    };
  }

  const rawAccent = sanitizeText(body.accent ?? existing?.accent ?? '#f6a37c', 16);
  const accent = isValidHexColor(rawAccent) ? rawAccent : '#f6a37c';

  const rawCategory = sanitizeText(
    body.category ?? existing?.category ?? 'Mains',
    24
  ) as DishCategory;
  const category = DISH_CATEGORIES.includes(rawCategory) ? rawCategory : 'Mains';

  const rawIngredients = body.ingredients ?? existing?.ingredients ?? [];
  const ingredients = Array.isArray(rawIngredients)
    ? rawIngredients
        .map((x) => sanitizeText(x, 40))
        .filter(Boolean)
        .slice(0, 12)
    : typeof rawIngredients === 'string'
      ? rawIngredients
          .split(',')
          .map((x) => sanitizeText(x, 40))
          .filter(Boolean)
          .slice(0, 12)
      : [];

  const price = Math.round(
    clampNumber(body.price ?? existing?.price ?? 22, 1, 999, 22) * 100
  ) / 100;
  const rating =
    Math.round(clampNumber(body.rating ?? existing?.rating ?? 4.7, 1, 5, 4.7) * 10) /
    10;
  const likes = Math.round(
    clampNumber(body.likes ?? existing?.likes ?? 24, 0, 100000, 24)
  );
  const prepTimeMinutes = Math.round(
    clampNumber(body.prepTimeMinutes ?? existing?.prepTimeMinutes ?? 15, 2, 180, 15)
  );
  const sortOrder = Math.round(
    clampNumber(body.sortOrder ?? existing?.sortOrder ?? 99, 0, 1000, 99)
  );

  return {
    ok: true,
    data: {
      title,
      subtitle,
      label: sanitizeText(body.label ?? existing?.label ?? `${title} ${subtitle}`, 52),
      eyebrow: sanitizeText(body.eyebrow ?? existing?.eyebrow ?? 'Chef Signature', 48),
      image,
      alt: sanitizeText(body.alt ?? existing?.alt ?? `${title} ${subtitle}`, 160),
      price,
      rating,
      chef,
      kitchen: sanitizeText(body.kitchen ?? existing?.kitchen ?? 'Ember & Table Kitchen', 64),
      description,
      likes,
      ingredients: ingredients.length > 0 ? ingredients : ['Seasonal produce'],
      accent,
      category,
      prepTimeMinutes,
      featuredInOrbit:
        typeof body.featuredInOrbit === 'boolean'
          ? body.featuredInOrbit
          : (existing?.featuredInOrbit ?? true),
      available:
        typeof body.available === 'boolean'
          ? body.available
          : (existing?.available ?? true),
      sortOrder,
      videoPreviewCaption: sanitizeText(
        body.videoPreviewCaption ??
          existing?.videoPreviewCaption ??
          `${chef} plates ${title} ${subtitle} fresh to order.`,
        220
      ),
    },
  };
}
