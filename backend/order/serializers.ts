import type { DishProduct, OrderItem, SiteSettings } from '../core/types';
import { isValidEmail, sanitizeText } from '../core/validation';

export interface ValidatedOrderDraft {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  notes: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
}

export function parseAndPriceOrder(
  body: Record<string, unknown>,
  products: DishProduct[],
  settings: SiteSettings
): { ok: true; data: ValidatedOrderDraft } | { ok: false; error: string } {
  const customerName = sanitizeText(body.customerName, 80);
  const customerEmail = sanitizeText(body.customerEmail, 120);
  const customerPhone = sanitizeText(body.customerPhone, 32);
  const deliveryAddress = sanitizeText(body.deliveryAddress, 200);
  const notes = sanitizeText(body.notes, 240);

  if (customerName.length < 2) {
    return { ok: false, error: 'Please enter your full name.' };
  }
  if (!isValidEmail(customerEmail)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (customerPhone.length < 6) {
    return { ok: false, error: 'Please enter a valid phone number.' };
  }
  if (deliveryAddress.length < 5) {
    return { ok: false, error: 'Please enter your delivery address.' };
  }

  const rawItems = body.items;
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return { ok: false, error: 'Your cart must include at least one dish.' };
  }

  const items: OrderItem[] = [];
  for (const entry of rawItems) {
    if (!entry || typeof entry !== 'object') continue;
    const { productId, quantity } = entry as {
      productId?: unknown;
      quantity?: unknown;
    };
    const pid = sanitizeText(productId, 64);
    const qty = Math.floor(Number(quantity));
    if (!pid || !Number.isInteger(qty) || qty < 1 || qty > 50) {
      return { ok: false, error: 'Invalid item quantity in order.' };
    }
    const product = products.find((p) => p.id === pid && p.available);
    if (!product) {
      return {
        ok: false,
        error: 'One or more dishes in your cart are currently unavailable.',
      };
    }
    const lineTotal = Math.round(product.price * qty * 100) / 100;
    items.push({
      productId: product.id,
      title: product.title,
      subtitle: product.subtitle,
      unitPrice: product.price,
      quantity: qty,
      lineTotal,
      image: product.image,
    });
  }

  if (items.length === 0) {
    return { ok: false, error: 'Order contains no valid items.' };
  }

  const subtotal =
    Math.round(items.reduce((sum, i) => sum + i.lineTotal, 0) * 100) / 100;
  const deliveryFee =
    subtotal >= settings.freeDeliveryThreshold ? 0 : settings.deliveryFee;
  const tax = Math.round(subtotal * settings.taxRate * 100) / 100;
  const total = Math.round((subtotal + deliveryFee + tax) * 100) / 100;

  return {
    ok: true,
    data: {
      customerName,
      customerEmail,
      customerPhone,
      deliveryAddress,
      notes,
      items,
      subtotal,
      deliveryFee,
      tax,
      total,
    },
  };
}
