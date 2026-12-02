import { Clock, Play, Plus, Search, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState, type RefObject } from 'react';
import type { DishCategory, DishProduct } from '../../backend/core/types';
import { useRestaurant } from '../Context/RestaurantContext';
import {
  filterCatalogProducts,
  formatCurrency,
} from '../utils/restaurantLogic';

interface MenuCatalogProps {
  searchInputRef?: RefObject<HTMLInputElement | null>;
  onPlayDish: (dish: DishProduct) => void;
}

const CATEGORIES: (DishCategory | 'All')[] = [
  'All',
  'Mains',
  'Seafood',
  'Salads',
  'Morning',
  'Desserts',
];

export function MenuCatalog({ searchInputRef, onPlayDish }: MenuCatalogProps) {
  const { products, addToCart } = useRestaurant();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<DishCategory | 'All'>('All');
  const [sortBy, setSortBy] = useState<
    'featured' | 'rating' | 'price-asc' | 'price-desc'
  >('featured');

  const filtered = useMemo(
    () => filterCatalogProducts(products, query, category, sortBy),
    [products, query, category, sortBy]
  );

  return (
    <section
      id="full-menu"
      className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col justify-between gap-6 border-b border-black/[0.08] pb-8 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#686661]">
            SEASONAL KITCHEN MENU
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#141413] sm:text-4xl">
            Plated fresh to order
          </h2>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#686661]"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dishes or ingredients"
              aria-label="Search dishes or ingredients"
              className="h-10 w-full rounded-full border border-black/10 bg-white pl-10 pr-4 text-sm text-[#141413] outline-none transition-colors placeholder:text-[#686661] focus:border-[#141413] sm:w-64"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value as
                  | 'featured'
                  | 'rating'
                  | 'price-asc'
                  | 'price-desc'
              )
            }
            aria-label="Sort dishes"
            className="h-10 rounded-full border border-black/10 bg-white pl-4 pr-8 text-sm text-[#141413] outline-none focus:border-[#141413]"
          >
            <option value="featured">Curated order</option>
            <option value="rating">Highest rated</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Menu categories"
        className="mt-6 flex flex-wrap items-center gap-6 border-b border-black/[0.06] pb-3 text-sm"
      >
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(cat)}
              className={`relative pb-2 font-medium transition-colors ${
                active
                  ? 'text-[#141413] after:absolute after:inset-x-0 after:-bottom-[13px] after:h-0.5 after:bg-[#141413]'
                  : 'text-[#686661] hover:text-[#141413]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-black/[0.08] bg-white px-6 py-14 text-center">
          <p className="font-display text-lg font-semibold text-[#141413]">
            No dishes match that filter
          </p>
          <p className="mt-1 text-sm text-[#686661]">
            Try clearing your search or choosing another course category.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
            }}
            className="mt-5 rounded-full bg-[#141413] px-5 py-2 text-sm font-medium text-white hover:bg-black"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((dish, idx) => (
            <motion.article
              key={dish.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.25) }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-black/[0.07] bg-white transition-shadow hover:shadow-[0_18px_40px_-24px_rgba(0,0,0,0.22)]"
            >
              <div
                className="relative flex aspect-[4/3] items-center justify-center overflow-hidden p-6"
                style={{
                  background: `radial-gradient(circle at 50% 50%, ${dish.accent}33 0%, #f7f7f5 72%)`,
                }}
              >
                <img
                  src={dish.image}
                  alt={dish.alt}
                  loading="lazy"
                  className="h-44 w-44 object-contain transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-3 drop-shadow-[0_14px_18px_rgba(0,0,0,0.18)]"
                />
                <button
                  type="button"
                  onClick={() => onPlayDish(dish)}
                  aria-label={`Watch preparation preview for ${dish.title} ${dish.subtitle}`}
                  className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#141413] shadow-sm backdrop-blur-sm transition-transform hover:scale-105"
                >
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#686661]">
                      {dish.category} · {dish.chef}
                    </p>
                    <h3 className="font-display mt-1 text-xl font-bold tracking-tight text-[#141413]">
                      <span className="font-light">{dish.title}</span>{' '}
                      <span>{dish.subtitle}</span>
                    </h3>
                  </div>
                  <span className="font-mono-tabular text-base font-semibold text-[#141413]">
                    {formatCurrency(dish.price)}
                  </span>
                </div>

                <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#686661]">
                  {dish.description}
                </p>

                <div className="mt-4 flex items-center gap-4 text-xs font-medium text-[#686661]">
                  <span className="inline-flex items-center gap-1 text-[#141413]">
                    <Star
                      className="h-3.5 w-3.5 fill-current"
                      style={{ color: dish.accent }}
                      aria-hidden="true"
                    />
                    <span className="font-mono-tabular">
                      {dish.rating.toFixed(1)}
                    </span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {dish.prepTimeMinutes} min
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">
                    {dish.ingredients.slice(0, 2).join(', ')}
                  </span>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-black/[0.06] pt-4">
                  <span className="text-xs text-[#686661]">{dish.kitchen}</span>
                  <button
                    type="button"
                    onClick={() => addToCart(dish.id, true)}
                    aria-label={`Add ${dish.title} ${dish.subtitle} to order`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#141413] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-black"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add to order
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </section>
  );
}
