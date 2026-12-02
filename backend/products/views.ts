import crypto from 'crypto';
import { Router, type Request, type Response } from 'express';
import { requireAdmin } from '../core/auth';
import { getDatabase, updateDatabase } from '../core/database';
import { broadcastChange } from '../core/events';
import { parseProductInput, serializeProduct } from './serializers';

export const productsRouter = Router();

productsRouter.get('/', (_req: Request, res: Response) => {
  const db = getDatabase();
  const sorted = [...db.products]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(serializeProduct);
  res.json({ products: sorted });
});

productsRouter.get('/:id', (req: Request, res: Response) => {
  const db = getDatabase();
  const found = db.products.find((p) => p.id === req.params.id);
  if (!found) {
    res.status(404).json({ error: 'Dish not found.' });
    return;
  }
  res.json({ product: serializeProduct(found) });
});

productsRouter.post('/', requireAdmin, (req: Request, res: Response) => {
  const parsed = parseProductInput((req.body || {}) as Record<string, unknown>);
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const created = updateDatabase((db) => {
    const nextOrder =
      parsed.data.sortOrder === 99
        ? db.products.length + 1
        : parsed.data.sortOrder;
    const item = {
      id: `dish-${crypto.randomBytes(4).toString('hex')}`,
      ...parsed.data,
      sortOrder: nextOrder,
    };
    db.products.push(item);
    return item;
  });

  broadcastChange('products', 'created');
  res.status(201).json({ product: serializeProduct(created) });
});

productsRouter.put('/:id', requireAdmin, (req: Request, res: Response) => {
  const db = getDatabase();
  const existing = db.products.find((p) => p.id === req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'Dish not found.' });
    return;
  }

  const parsed = parseProductInput(
    (req.body || {}) as Record<string, unknown>,
    existing
  );
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const updated = updateDatabase((store) => {
    const idx = store.products.findIndex((p) => p.id === req.params.id);
    const next = { id: existing.id, ...parsed.data };
    store.products[idx] = next;
    return next;
  });

  broadcastChange('products', 'updated');
  res.json({ product: serializeProduct(updated) });
});

productsRouter.delete('/:id', requireAdmin, (req: Request, res: Response) => {
  const removed = updateDatabase((store) => {
    const idx = store.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) return null;
    const [deleted] = store.products.splice(idx, 1);
    return deleted;
  });

  if (!removed) {
    res.status(404).json({ error: 'Dish not found.' });
    return;
  }

  broadcastChange('products', 'deleted');
  res.json({ deletedId: removed.id });
});

productsRouter.post('/:id/react', (req: Request, res: Response) => {
  const delta = Number((req.body as { delta?: number } | undefined)?.delta);
  if (delta !== 1 && delta !== -1) {
    res.status(400).json({ error: 'Reaction delta must be 1 or -1.' });
    return;
  }

  const updated = updateDatabase((store) => {
    const item = store.products.find((p) => p.id === req.params.id);
    if (!item) return null;
    item.likes = Math.max(0, item.likes + delta);
    return item;
  });

  if (!updated) {
    res.status(404).json({ error: 'Dish not found.' });
    return;
  }

  broadcastChange('products', 'reacted');
  res.json({ product: serializeProduct(updated) });
});
