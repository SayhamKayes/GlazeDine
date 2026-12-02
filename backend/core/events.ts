import type { Request, Response } from 'express';

export type SyncTopic =
  | 'products'
  | 'orders'
  | 'couriers'
  | 'users'
  | 'settings';

const clients = new Set<Response>();

export function subscribeEvents(req: Request, res: Response): void {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, ts: Date.now() })}\n\n`);
  clients.add(res);

  const heartbeat = setInterval(() => {
    try {
      res.write(`: heartbeat ${Date.now()}\n\n`);
    } catch {
      clearInterval(heartbeat);
      clients.delete(res);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    clients.delete(res);
  });
}

export function broadcastChange(topic: SyncTopic, action: string): void {
  const payload = JSON.stringify({ topic, action, ts: Date.now() });
  for (const res of clients) {
    try {
      res.write(`event: sync\ndata: ${payload}\n\n`);
    } catch {
      clients.delete(res);
    }
  }
}
