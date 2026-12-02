import crypto from 'crypto';
import { Router, type Request, type Response } from 'express';
import { requireAdmin } from '../core/auth';
import { getDatabase, updateDatabase } from '../core/database';
import { broadcastChange } from '../core/events';
import { parseUserInput } from './serializers';

export const usersRouter = Router();

usersRouter.get('/', requireAdmin, (_req: Request, res: Response) => {
  const db = getDatabase();
  res.json({ users: db.users });
});

usersRouter.post('/', requireAdmin, (req: Request, res: Response) => {
  const parsed = parseUserInput((req.body || {}) as Record<string, unknown>);
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const created = updateDatabase((store) => {
    const duplicate = store.users.some(
      (u) => u.email.toLowerCase() === parsed.data.email.toLowerCase()
    );
    if (duplicate) return 'DUPLICATE_EMAIL' as const;

    const item = {
      id: `usr-${crypto.randomBytes(4).toString('hex')}`,
      ...parsed.data,
      joinedAt: new Date().toISOString(),
    };
    store.users.unshift(item);
    return item;
  });

  if (created === 'DUPLICATE_EMAIL') {
    res.status(409).json({ error: 'A user with this email already exists.' });
    return;
  }

  broadcastChange('users', 'created');
  res.status(201).json({ user: created });
});

usersRouter.put('/:id', requireAdmin, (req: Request, res: Response) => {
  const db = getDatabase();
  const existing = db.users.find((u) => u.id === req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }

  const parsed = parseUserInput(
    (req.body || {}) as Record<string, unknown>,
    existing
  );
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const updated = updateDatabase((store) => {
    const idx = store.users.findIndex((u) => u.id === req.params.id);
    const next = {
      id: existing.id,
      joinedAt: existing.joinedAt,
      ...parsed.data,
    };
    store.users[idx] = next;
    return next;
  });

  broadcastChange('users', 'updated');
  res.json({ user: updated });
});

usersRouter.delete('/:id', requireAdmin, (req: Request, res: Response) => {
  const removed = updateDatabase((store) => {
    const idx = store.users.findIndex((u) => u.id === req.params.id);
    if (idx === -1) return null;
    const [deleted] = store.users.splice(idx, 1);
    return deleted;
  });

  if (!removed) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }

  broadcastChange('users', 'deleted');
  res.json({ deletedId: removed.id });
});
