import type { AdminOverviewStats } from '../../backend/api/models';
import type {
  CourierRecord,
  DishProduct,
  OrderRecord,
  OrderStatus,
  SiteSettings,
  UserAccount,
} from '../../backend/core/types';

export interface AuthStatusResponse {
  needsSetup: boolean;
  usingEnvPasscode: boolean;
  authenticated: boolean;
  adminPort: number;
}

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, { ...options, headers });
  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const apiService = {
  // Public Storefront Endpoints
  getProducts: () =>
    requestJson<{ products: DishProduct[] }>('/api/products').then(
      (r) => r.products
    ),

  getSettings: () =>
    requestJson<{ settings: SiteSettings }>('/api/settings').then(
      (r) => r.settings
    ),

  reactToProduct: (productId: string, delta: 1 | -1) =>
    requestJson<{ product: DishProduct }>(`/api/products/${productId}/react`, {
      method: 'POST',
      body: JSON.stringify({ delta }),
    }).then((r) => r.product),

  placeOrder: (payload: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    deliveryAddress: string;
    notes: string;
    items: { productId: string; quantity: number }[];
  }) =>
    requestJson<{ order: OrderRecord }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }).then((r) => r.order),

  askAiAssistant: (message: string) =>
    requestJson<{ reply: string; recommendedDishIds: string[] }>(
      '/api/ai-assistant/chat',
      {
        method: 'POST',
        body: JSON.stringify({ message }),
      }
    ),

  // Admin Auth Endpoints
  getAuthStatus: (token?: string | null) =>
    requestJson<AuthStatusResponse>('/api/auth/status', {}, token),

  bootstrapAdmin: (passcode: string) =>
    requestJson<{ token: string; expiresAt: number }>('/api/auth/bootstrap', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    }),

  loginAdmin: (passcode: string) =>
    requestJson<{ token: string; expiresAt: number }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    }),

  // Admin Overview & Settings
  getOverview: (token: string) =>
    requestJson<{ stats: AdminOverviewStats }>('/api/overview', {}, token).then(
      (r) => r.stats
    ),

  updateSettings: (settings: Partial<SiteSettings>, token: string) =>
    requestJson<{ settings: SiteSettings }>(
      '/api/settings',
      {
        method: 'PUT',
        body: JSON.stringify(settings),
      },
      token
    ).then((r) => r.settings),

  // Admin Products CRUD
  createProduct: (payload: Partial<DishProduct>, token: string) =>
    requestJson<{ product: DishProduct }>(
      '/api/products',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    ).then((r) => r.product),

  updateProduct: (id: string, payload: Partial<DishProduct>, token: string) =>
    requestJson<{ product: DishProduct }>(
      `/api/products/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      token
    ).then((r) => r.product),

  deleteProduct: (id: string, token: string) =>
    requestJson<{ deletedId: string }>(
      `/api/products/${id}`,
      { method: 'DELETE' },
      token
    ),

  // Admin Orders CRUD
  getOrders: (token: string) =>
    requestJson<{ orders: OrderRecord[] }>('/api/orders', {}, token).then(
      (r) => r.orders
    ),

  updateOrder: (
    id: string,
    payload: { status?: OrderStatus; courierId?: string | null },
    token: string
  ) =>
    requestJson<{ order: OrderRecord }>(
      `/api/orders/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
      token
    ).then((r) => r.order),

  deleteOrder: (id: string, token: string) =>
    requestJson<{ deletedId: string }>(
      `/api/orders/${id}`,
      { method: 'DELETE' },
      token
    ),

  // Admin Couriers CRUD
  getCouriers: (token: string) =>
    requestJson<{ couriers: CourierRecord[] }>('/api/couriers', {}, token).then(
      (r) => r.couriers
    ),

  createCourier: (payload: Partial<CourierRecord>, token: string) =>
    requestJson<{ courier: CourierRecord }>(
      '/api/couriers',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    ).then((r) => r.courier),

  updateCourier: (id: string, payload: Partial<CourierRecord>, token: string) =>
    requestJson<{ courier: CourierRecord }>(
      `/api/couriers/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      token
    ).then((r) => r.courier),

  deleteCourier: (id: string, token: string) =>
    requestJson<{ deletedId: string }>(
      `/api/couriers/${id}`,
      { method: 'DELETE' },
      token
    ),

  // Admin Users CRUD
  getUsers: (token: string) =>
    requestJson<{ users: UserAccount[] }>('/api/users', {}, token).then(
      (r) => r.users
    ),

  createUser: (payload: Partial<UserAccount>, token: string) =>
    requestJson<{ user: UserAccount }>(
      '/api/users',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    ).then((r) => r.user),

  updateUser: (id: string, payload: Partial<UserAccount>, token: string) =>
    requestJson<{ user: UserAccount }>(
      `/api/users/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      token
    ).then((r) => r.user),

  deleteUser: (id: string, token: string) =>
    requestJson<{ deletedId: string }>(
      `/api/users/${id}`,
      { method: 'DELETE' },
      token
    ),
};
