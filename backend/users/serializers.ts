import { isValidEmail, sanitizeText } from '../core/validation';
import { USER_ROLES, type UserAccount, type UserRole } from './models';

export function parseUserInput(
  body: Record<string, unknown>,
  existing?: UserAccount
): { ok: true; data: Omit<UserAccount, 'id' | 'joinedAt'> } | { ok: false; error: string } {
  const name = sanitizeText(body.name ?? existing?.name, 80);
  const email = sanitizeText(body.email ?? existing?.email, 120);
  const phone = sanitizeText(body.phone ?? existing?.phone ?? '', 32);

  if (name.length < 2) {
    return { ok: false, error: 'User name is required.' };
  }
  if (!isValidEmail(email)) {
    return { ok: false, error: 'A valid email address is required.' };
  }

  const rawRole = sanitizeText(
    body.role ?? existing?.role ?? 'Customer',
    24
  ) as UserRole;
  const role = USER_ROLES.includes(rawRole) ? rawRole : 'Customer';

  return {
    ok: true,
    data: {
      name,
      email,
      phone,
      role,
      active:
        typeof body.active === 'boolean'
          ? body.active
          : (existing?.active ?? true),
      totalOrders: existing?.totalOrders ?? 0,
    },
  };
}
