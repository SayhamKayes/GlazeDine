import assert from 'node:assert/strict';
import test from 'node:test';
import { createSeedDatabase } from '../../backend/core/seed';
import { parseAndPriceOrder } from '../../backend/order/serializers';
import {
  calculateCartTotals,
  filterCatalogProducts,
  getNextOrderStatus,
  getOrbitDishes,
  upsertCartItem,
} from './restaurantLogic';

const seed = createSeedDatabase();

test('calculateCartTotals applies delivery fee below threshold and waives above threshold', () => {
  const below = calculateCartTotals(
    [{ productId: 'dish-egg', quantity: 1 }],
    seed.products,
    seed.settings
  );
  assert.equal(below.itemCount, 1);
  assert.equal(below.subtotal, 14);
  assert.equal(below.deliveryFee, 4.5);
  assert.equal(below.freeDeliveryRemaining, 31);
  assert.equal(below.tax, 1.12);
  assert.equal(below.total, 19.62);

  const above = calculateCartTotals(
    [{ productId: 'dish-ribeye', quantity: 2 }],
    seed.products,
    seed.settings
  );
  assert.equal(above.subtotal, 68);
  assert.equal(above.deliveryFee, 0);
  assert.equal(above.freeDeliveryRemaining, 0);
  assert.equal(above.tax, 5.44);
  assert.equal(above.total, 73.44);
});

test('upsertCartItem adds, increments, decrements, and removes entries cleanly', () => {
  let cart = upsertCartItem([], 'dish-ribeye', 1);
  assert.deepEqual(cart, [{ productId: 'dish-ribeye', quantity: 1 }]);

  cart = upsertCartItem(cart, 'dish-ribeye', 2);
  assert.deepEqual(cart, [{ productId: 'dish-ribeye', quantity: 3 }]);

  cart = upsertCartItem(cart, 'dish-ribeye', -3);
  assert.deepEqual(cart, []);
});

test('getOrbitDishes returns only available featured dishes in sort order', () => {
  const orbit = getOrbitDishes(seed.products);
  assert.equal(orbit.length, 5);
  assert.equal(orbit[0].id, 'dish-ribeye');
  assert.equal(orbit[4].id, 'dish-egg');
});

test('filterCatalogProducts matches ingredients, categories, and sorting', () => {
  const byIngredient = filterCatalogProducts(seed.products, 'beluga', 'All');
  assert.equal(byIngredient.length, 1);
  assert.equal(byIngredient[0].id, 'dish-seabass');

  const saladsByPrice = filterCatalogProducts(
    seed.products,
    '',
    'Salads',
    'price-asc'
  );
  assert.equal(saladsByPrice.length, 2);
  assert.equal(saladsByPrice[0].id, 'dish-melon');
  assert.equal(saladsByPrice[1].id, 'dish-salmon');
});

test('getNextOrderStatus advances through active workflow and stops at terminal states', () => {
  assert.equal(getNextOrderStatus('Pending'), 'Preparing');
  assert.equal(getNextOrderStatus('Preparing'), 'Out for Delivery');
  assert.equal(getNextOrderStatus('Out for Delivery'), 'Delivered');
  assert.equal(getNextOrderStatus('Delivered'), null);
  assert.equal(getNextOrderStatus('Cancelled'), null);
});

test('parseAndPriceOrder rejects invalid input and computes authoritative totals server-side', () => {
  const invalid = parseAndPriceOrder(
    {
      customerName: 'A',
      customerEmail: 'bad-email',
      customerPhone: '123',
      deliveryAddress: 'St',
      items: [],
    },
    seed.products,
    seed.settings
  );
  assert.equal(invalid.ok, false);

  const valid = parseAndPriceOrder(
    {
      customerName: 'Nadia Rahman',
      customerEmail: 'nadia@example.com',
      customerPhone: '+1 415 555 0199',
      deliveryAddress: '101 Waterfront Way',
      notes: 'No pepper',
      items: [{ productId: 'dish-ribeye', quantity: 1 }],
    },
    seed.products,
    seed.settings
  );
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.data.subtotal, 34);
    assert.equal(valid.data.deliveryFee, 4.5);
    assert.equal(valid.data.tax, 2.72);
    assert.equal(valid.data.total, 41.22);
  }
});
