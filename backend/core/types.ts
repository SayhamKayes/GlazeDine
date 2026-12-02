export type DishCategory = 'Mains' | 'Seafood' | 'Salads' | 'Morning' | 'Desserts';

export interface DishProduct {
  id: string;
  title: string;
  subtitle: string;
  label: string;
  eyebrow: string;
  image: string;
  alt: string;
  price: number;
  rating: number;
  chef: string;
  kitchen: string;
  description: string;
  likes: number;
  ingredients: string[];
  accent: string;
  category: DishCategory;
  prepTimeMinutes: number;
  featuredInOrbit: boolean;
  available: boolean;
  sortOrder: number;
  videoPreviewCaption?: string;
}

export type OrderStatus =
  | 'Pending'
  | 'Preparing'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export interface OrderItem {
  productId: string;
  title: string;
  subtitle: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  image: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  notes: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  status: OrderStatus;
  courierId: string | null;
  createdAt: string;
  updatedAt: string;
}

export type CourierStatus = 'Available' | 'On Delivery' | 'Off Duty';

export interface CourierRecord {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  zone: string;
  status: CourierStatus;
  rating: number;
  completedDeliveries: number;
}

export type UserRole = 'Customer' | 'Chef' | 'Manager' | 'Admin';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  active: boolean;
  totalOrders: number;
  joinedAt: string;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  heroBackdrop: string;
  storyEyebrow: string;
  storyHeadline: string;
  storyBody: string;
  storyDiningImage: string;
  storyChefImage: string;
  address: string;
  phone: string;
  email: string;
  openingHours: string;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  taxRate: number;
  announcement: string;
}

export interface AdminSecurityConfig {
  passcodeHash: string | null;
  passcodeSalt: string | null;
  claimedAt: string | null;
}

export interface RestaurantDatabaseSchema {
  products: DishProduct[];
  orders: OrderRecord[];
  couriers: CourierRecord[];
  users: UserAccount[];
  settings: SiteSettings;
  adminSecurity: AdminSecurityConfig;
}
