import { clampNumber, sanitizeText } from '../core/validation';
import { COURIER_STATUSES, type CourierRecord, type CourierStatus } from './models';

export function parseCourierInput(
  body: Record<string, unknown>,
  existing?: CourierRecord
): { ok: true; data: Omit<CourierRecord, 'id'> } | { ok: false; error: string } {
  const name = sanitizeText(body.name ?? existing?.name, 80);
  const phone = sanitizeText(body.phone ?? existing?.phone, 32);
  const vehicle = sanitizeText(body.vehicle ?? existing?.vehicle ?? 'Electric Cargo Bike', 64);
  const zone = sanitizeText(body.zone ?? existing?.zone ?? 'Central District', 64);

  if (name.length < 2) {
    return { ok: false, error: 'Courier name is required.' };
  }
  if (phone.length < 6) {
    return { ok: false, error: 'Courier phone number is required.' };
  }

  const rawStatus = sanitizeText(
    body.status ?? existing?.status ?? 'Available',
    24
  ) as CourierStatus;
  const status = COURIER_STATUSES.includes(rawStatus) ? rawStatus : 'Available';

  return {
    ok: true,
    data: {
      name,
      phone,
      vehicle,
      zone,
      status,
      rating:
        Math.round(clampNumber(body.rating ?? existing?.rating ?? 4.8, 1, 5, 4.8) * 10) /
        10,
      completedDeliveries: Math.round(
        clampNumber(
          body.completedDeliveries ?? existing?.completedDeliveries ?? 0,
          0,
          100000,
          0
        )
      ),
    },
  };
}
