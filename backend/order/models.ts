import type { OrderItem, OrderRecord, OrderStatus } from '../core/types';

export type { OrderItem, OrderRecord, OrderStatus };

export const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Preparing',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];
