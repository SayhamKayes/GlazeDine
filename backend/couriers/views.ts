import crypto from 'crypto';
import { Router, type Request, type Response } from 'express';
import { requireAdmin } from '../core/auth';
import { getDatabase, updateDatabase } from '../core/database';
import { broadcastChange } from '../core/events';
import { parseCourierInput } from './serializers';

export const couriersRouter = Router();

couriersRouter.get('/', requireAdmin, (_req: Request, res: Response) => {
  const db = getDatabase();
  res.json({ couriers: db.couriers });
});

couriersRouter.post('/', requireAdmin, (req: Request, res: Response) => {
  const parsed = parseCourierInput((req.body || {}) as Record<string, unknown>);
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const created = updateDatabase((store) => {
    const item = {
      id: `cour-${crypto.randomBytes(4).toString('hex')}`,
      ...parsed.data,
    };
    store.couriers.unshift(item);
    return item;
  });

  broadcastChange('couriers', 'created');
  res.status(201).json({ courier: created });
});

couriersRouter.put('/:id', requireAdmin, (req: Request, res: Response) => {
  const db = getDatabase();
  const existing = db.couriers.find((c) => c.id === req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'Courier not found.' });
    return;
  }

  const parsed = parseCourierInput(
    (req.body || {}) as Record<string, unknown>,
    existing
  );
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const updated = updateDatabase((store) => {
    const idx = store.couriers.findIndex((c) => c.id === req.params.id);
    const next = { id: existing.id, ...parsed.data };
    store.couriers[idx] = next;
    return next;
  });

  broadcastChange('couriers', 'updated');
  res.json({ courier: updated });
});

couriersRouter.delete('/:id', requireAdmin, (req: Request, res: Response) => {
  const removed = updateDatabase((store) => {
    const idx = store.couriers.findIndex((c) => c.id === req.params.id);
    if (idx === -1) return null;
    const [deleted] = store.couriers.splice(idx, 1);
    for (const order of store.orders) {
      if (order.courierId === deleted.id) {
        order.courierId = null;
      }
    }
    return deleted;
  });

  if (!removed) {
    res.status(404).json({ error: 'Courier not found.' });
    return;
  }

  broadcastChange('couriers', 'deleted');
  res.json({ deletedId: removed.id });
});
