import type {
  DishCategory,
  DishProduct,
  OrderStatus,
  SiteSettings,
} from '../../backend/core/types';

export interface CartEntry {
  productId: string;
  quantity: number;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  freeDeliveryRemaining: number;
  tax: number;
  total: number;
}

export function roundCurrency(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function formatCurrency(amount: number): string {
  return `$${roundCurrency(amount).toFixed(2)}`;
}

export function calculateCartTotals(
  cart: CartEntry[],
  products: DishProduct[],
  settings: Pick<SiteSettings, 'deliveryFee' | 'freeDeliveryThreshold' | 'taxRate'>
): CartTotals {
  let itemCount = 0;
  let subtotalRaw = 0;

  for (const entry of cart) {
    if (entry.quantity <= 0) continue;
    const product = products.find((p) => p.id === entry.productId && p.available);
    if (!product) continue;
    itemCount += entry.quantity;
    subtotalRaw += product.price * entry.quantity;
  }

  const subtotal = roundCurrency(subtotalRaw);
  if (itemCount === 0) {
    return {
      itemCount: 0,
      subtotal: 0,
      deliveryFee: 0,
      freeDeliveryRemaining: roundCurrency(settings.freeDeliveryThreshold),
      tax: 0,
      total: 0,
    };
  }

  const freeDeliveryRemaining = roundCurrency(
    Math.max(0, settings.freeDeliveryThreshold - subtotal)
  );
  const deliveryFee =
    subtotal >= settings.freeDeliveryThreshold
      ? 0
      : roundCurrency(settings.deliveryFee);
  const tax = roundCurrency(subtotal * settings.taxRate);
  const total = roundCurrency(subtotal + deliveryFee + tax);

  return {
    itemCount,
    subtotal,
    deliveryFee,
    freeDeliveryRemaining,
    tax,
    total,
  };
}

export function getOrbitDishes(products: DishProduct[]): DishProduct[] {
  const sorted = [...products]
    .filter((p) => p.available)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const featured = sorted.filter((p) => p.featuredInOrbit);
  return featured.length > 0 ? featured : sorted;
}

export function filterCatalogProducts(
  products: DishProduct[],
  query: string,
  category: DishCategory | 'All',
  sortBy: 'featured' | 'rating' | 'price-asc' | 'price-desc' = 'featured'
): DishProduct[] {
  const q = query.trim().toLowerCase();
  const filtered = products.filter((p) => {
    if (!p.available) return false;
    if (category !== 'All' && p.category !== category) return false;
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.subtitle.toLowerCase().includes(q) ||
      p.chef.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.ingredients.some((ing) => ing.toLowerCase().includes(q))
    );
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'rating') return b.rating - a.rating;
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    return a.sortOrder - b.sortOrder;
  });
}

export function getNextOrderStatus(status: OrderStatus): OrderStatus | null {
  const flow: OrderStatus[] = [
    'Pending',
    'Preparing',
    'Out for Delivery',
    'Delivered',
  ];
  const idx = flow.indexOf(status);
  if (idx === -1 || idx === flow.length - 1) return null;
  return flow[idx + 1];
}

export function upsertCartItem(
  cart: CartEntry[],
  productId: string,
  delta: number
): CartEntry[] {
  const existing = cart.find((c) => c.productId === productId);
  if (!existing) {
    return delta > 0 ? [...cart, { productId, quantity: delta }] : cart;
  }
  const nextQty = existing.quantity + delta;
  if (nextQty <= 0) {
    return cart.filter((c) => c.productId !== productId);
  }
  return cart.map((c) =>
    c.productId === productId ? { ...c, quantity: nextQty } : c
  );
}
