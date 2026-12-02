import type { DishCategory, DishProduct } from '../core/types';

export type { DishCategory, DishProduct };

export const DISH_CATEGORIES: DishCategory[] = [
  'Mains',
  'Seafood',
  'Salads',
  'Morning',
  'Desserts',
];

export interface ProductCreatePayload {
  title: string;
  subtitle: string;
  label?: string;
  eyebrow?: string;
  image: string;
  alt?: string;
  price: number;
  rating?: number;
  chef: string;
  kitchen?: string;
  description: string;
  likes?: number;
  ingredients?: string[];
  accent?: string;
  category?: DishCategory;
  prepTimeMinutes?: number;
  featuredInOrbit?: boolean;
  available?: boolean;
  sortOrder?: number;
  videoPreviewCaption?: string;
}
