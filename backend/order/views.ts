import crypto from 'crypto';
import { Router, type Request, type Response } from 'express';
import { requireAdmin } from '../core/auth';
import { getDatabase, updateDatabase } from '../core/database';
import { broadcastChange } from '../core/events';
import { ORDER_STATUSES, type OrderStatus } from './models';
import { parseAndPriceOrder } from './serializers';

export const orderRouter = Router();

orderRouter.get('/', requireAdmin, (_req: Request, res: Response) => {
  const db = getDatabase();
  const sorted = [...db.orders].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
  res.json({ orders: sorted });
});

orderRouter.post('/', (req: Request, res: Response) => {
  const db = getDatabase();
  const parsed = parseAndPriceOrder(
    (req.body || {}) as Record<string, unknown>,
    db.products,
    db.settings
  );

  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const now = new Date().toISOString();
  const order = updateDatabase((store) => {
    const seq = 1043 + store.orders.length;
    const record = {
      id: `ord-${crypto.randomBytes(4).toString('hex')}`,
      orderNumber: `ET-${seq}`,
      ...parsed.data,
      status: 'Pending' as OrderStatus,
      courierId: null,
      createdAt: now,
      updatedAt: now,
    };
    store.orders.unshift(record);

    const existingUser = store.users.find(
      (u) => u.email.toLowerCase() === parsed.data.customerEmail.toLowerCase()
    );
    if (existingUser) {
      existingUser.totalOrders += 1;
    } else {
      store.users.unshift({
        id: `usr-${crypto.randomBytes(4).toString('hex')}`,
        name: parsed.data.customerName,
        email: parsed.data.customerEmail,
        phone: parsed.data.customerPhone,
        role: 'Customer',
        active: true,
        totalOrders: 1,
        joinedAt: now,
      });
    }

    return record;
  });

  broadcastChange('orders', 'created');
  broadcastChange('users', 'synced');
  res.status(201).json({ order });
});

orderRouter.patch('/:id', requireAdmin, (req: Request, res: Response) => {
  const body = (req.body || {}) as {
    status?: unknown;
    courierId?: unknown;
  };

  let nextStatus: OrderStatus | undefined;
  if (body.status !== undefined) {
    if (
      typeof body.status !== 'string' ||
      !ORDER_STATUSES.includes(body.status as OrderStatus)
    ) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    nextStatus = body.status as OrderStatus;
  }

  const updated = updateDatabase((store) => {
    const order = store.orders.find((o) => o.id === req.params.id);
    if (!order) return null;

    if (nextStatus) {
      order.status = nextStatus;
    }

    if (body.courierId !== undefined) {
      if (body.courierId === null || body.courierId === '') {
        order.courierId = null;
      } else if (typeof body.courierId === 'string') {
        const courierExists = store.couriers.some(
          (c) => c.id === body.courierId
        );
        if (!courierExists) return 'INVALID_COURIER' as const;
        order.courierId = body.courierId;
      }
    }

    order.updatedAt = new Date().toISOString();
    return order;
  });

  if (updated === 'INVALID_COURIER') {
    res.status(400).json({ error: 'Selected courier does not exist.' });
    return;
  }
  if (!updated) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  broadcastChange('orders', 'updated');
  res.json({ order: updated });
});

orderRouter.delete('/:id', requireAdmin, (req: Request, res: Response) => {
  const deleted = updateDatabase((store) => {
    const idx = store.orders.findIndex((o) => o.id === req.params.id);
    if (idx === -1) return null;
    const [removed] = store.orders.splice(idx, 1);
    return removed;
  });

  if (!deleted) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  broadcastChange('orders', 'deleted');
  res.json({ deletedId: deleted.id });
});
