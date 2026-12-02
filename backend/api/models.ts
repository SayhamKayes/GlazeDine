import type { SiteSettings } from '../core/types';

export type { SiteSettings };

export interface AdminOverviewStats {
  totalRevenue: number;
  activeOrdersCount: number;
  totalOrdersCount: number;
  availableProductsCount: number;
  orbitProductsCount: number;
  availableCouriersCount: number;
  totalUsersCount: number;
  averageRating: number;
}
