import type { CourierRecord, CourierStatus } from '../core/types';

export type { CourierRecord, CourierStatus };

export const COURIER_STATUSES: CourierStatus[] = [
  'Available',
  'On Delivery',
  'Off Duty',
];
