import { Clock, Flame, ShoppingBag, Star, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { DishProduct } from '../../backend/core/types';
import { formatCurrency } from '../utils/restaurantLogic';

interface ChefVideoModalProps {
  dish: DishProduct | null;
  onClose: () => void;
  onOrderDish: (dishId: string) => void;
}

export function ChefVideoModal({
  dish,
  onClose,
  onOrderDish,
}: ChefVideoModalProps) {
  return (
    <AnimatePresence>
      {dish && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Chef preparation preview for ${dish.title} ${dish.subtitle}`}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.25 }}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl"
          >
            <div
              className="relative flex flex-col items-center justify-center px-8 py-12"
              style={{
                background: `radial-gradient(circle at 50% 45%, ${dish.accent}55 0%, #141413 100%)`,
              }}
            >
              <button
                type="button"
                onClick={onClose}
                aria-label="Close chef preview"
                className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>

              <motion.img
                src={dish.image}
                alt={dish.alt}
                animate={{ rotate: 360 }}
                transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
                className="h-44 w-44 object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.45)]"
              />

              <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-white/75">
                CHEF TABLE REEL · {dish.kitchen}
              </p>
              <h3 className="font-display mt-1 text-2xl font-bold text-white">
                <span className="font-light">{dish.title}</span> {dish.subtitle}
              </h3>
            </div>

            <div className="p-6 sm:p-7">
              <p className="text-sm leading-relaxed text-[#686661]">
                {dish.videoPreviewCaption || dish.description}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium text-[#686661]">
                <span className="inline-flex items-center gap-1.5 text-[#141413]">
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  {dish.chef}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {dish.prepTimeMinutes} min prep
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#141413]">
                  <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span className="font-mono-tabular">
                    {dish.rating.toFixed(1)}
                  </span>
                </span>
              </div>

              <div className="mt-5 border-t border-black/[0.06] pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#686661]">
                  Key Ingredients
                </p>
                <p className="mt-1.5 text-sm text-[#141413]">
                  {dish.ingredients.join(' · ')}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between gap-4">
                <span className="font-mono-tabular text-lg font-semibold text-[#141413]">
                  {formatCurrency(dish.price)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onOrderDish(dish.id);
                    onClose();
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#141413] px-5 py-2.5 text-sm font-semibold text-white hover:bg-black"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  Add to order
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
