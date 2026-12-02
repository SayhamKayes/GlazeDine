import { useEffect, useRef } from 'react';

export interface SyncMessage {
  topic: 'products' | 'orders' | 'couriers' | 'users' | 'settings';
  action: string;
  ts: number;
}

export function useLiveSync(onSync: (msg: SyncMessage) => void): void {
  const callbackRef = useRef(onSync);
  callbackRef.current = onSync;

  useEffect(() => {
    let source: EventSource | null = null;
    let reconnectTimer: number | null = null;
    let disposed = false;

    const connect = () => {
      if (disposed) return;
      source = new EventSource('/api/events');
      source.addEventListener('sync', (evt) => {
        try {
          const parsed = JSON.parse((evt as MessageEvent).data) as SyncMessage;
          callbackRef.current(parsed);
        } catch {
          // ignore malformed event payload
        }
      });
      source.onerror = () => {
        source?.close();
        if (!disposed) {
          reconnectTimer = window.setTimeout(connect, 3000);
        }
      };
    };

    connect();

    return () => {
      disposed = true;
      if (reconnectTimer !== null) {
        window.clearTimeout(reconnectTimer);
      }
      source?.close();
    };
  }, []);
}
