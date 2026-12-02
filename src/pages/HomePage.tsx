import { useMemo, useRef, useState } from 'react';
import type { DishProduct } from '../../backend/core/types';
import { AiConciergeDrawer } from '../components/AiConciergeDrawer';
import { CartDrawer } from '../components/CartDrawer';
import { ChefVideoModal } from '../components/ChefVideoModal';
import { MenuCatalog } from '../components/MenuCatalog';
import { StorySection } from '../components/StorySection';
import DishOrbitCarousel, {
  type Dish,
} from '../components/ui/dish-orbit-carousel';
import { useRestaurant } from '../Context/RestaurantContext';
import { MainLayout } from '../Layouts/MainLayout';
import { EDITORIAL_IMAGES } from '../assets/dishAssets';
import { getOrbitDishes } from '../utils/restaurantLogic';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const { products, settings, loading, error, addToCart, reactToDish } =
    useRestaurant();
  const [previewDish, setPreviewDish] = useState<DishProduct | null>(null);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const orbitProducts = useMemo(() => getOrbitDishes(products), [products]);

  const carouselDishes = useMemo<Dish[]>(
    () =>
      orbitProducts.map((p) => ({
        id: p.id,
        price: p.price,
        title: p.title,
        subtitle: p.subtitle,
        label: p.label,
        eyebrow: p.eyebrow,
        image: p.image,
        alt: p.alt,
        rating: p.rating,
        chef: p.chef,
        kitchen: p.kitchen,
        description: p.description,
        likes: p.likes,
        ingredients: p.ingredients,
        accent: p.accent,
      })),
    [orbitProducts]
  );

  const scrollToMenu = (focusSearch: boolean) => {
    const el = document.getElementById('full-menu');
    el?.scrollIntoView({ behavior: 'smooth' });
    if (focusSearch) {
      window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 450);
    }
  };

  return (
    <MainLayout
      onNavigate={onNavigate}
      onOpenConcierge={() => setConciergeOpen(true)}
    >
      <section id="orbit-showcase" aria-label="Featured dishes showcase">
        {loading ? (
          <div className="flex h-[calc(100svh-64px)] items-center justify-center bg-[#fafafa]">
            <p className="font-display text-sm font-medium text-[#686661]">
              Preparing today&apos;s tasting showcase...
            </p>
          </div>
        ) : error ? (
          <div className="mx-auto max-w-xl px-6 py-24 text-center">
            <p className="font-display text-lg font-semibold text-[#141413]">
              Unable to load live menu
            </p>
            <p className="mt-2 text-sm text-[#686661]">{error}</p>
          </div>
        ) : carouselDishes.length > 0 ? (
          <DishOrbitCarousel
            dishes={carouselDishes}
            height="calc(100svh - 64px)"
            backdrop={settings?.heroBackdrop || EDITORIAL_IMAGES.roomBackdrop}
            fontSrc={EDITORIAL_IMAGES.outfitFont}
            loop={false}
            className="orbit-below-nav"
            onSearch={() => scrollToMenu(true)}
            onMenu={() => scrollToMenu(false)}
            onPlay={(dish) => {
              const matched = orbitProducts.find((p) => p.id === dish.id);
              if (matched) setPreviewDish(matched);
            }}
            onOrder={(dish) => {
              if (dish.id) addToCart(dish.id, true);
            }}
            onReact={(dish, delta) => {
              if (dish.id) void reactToDish(dish.id, delta);
            }}
          />
        ) : null}
      </section>

      <MenuCatalog
        searchInputRef={searchInputRef}
        onPlayDish={(dish) => setPreviewDish(dish)}
      />

      <StorySection />

      <CartDrawer />

      <ChefVideoModal
        dish={previewDish}
        onClose={() => setPreviewDish(null)}
        onOrderDish={(dishId) => addToCart(dishId, true)}
      />

      <AiConciergeDrawer
        open={conciergeOpen}
        onClose={() => setConciergeOpen(false)}
      />
    </MainLayout>
  );
}
