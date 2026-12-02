import { ShoppingBag, Sparkles } from 'lucide-react';
import { useRestaurant } from '../Context/RestaurantContext';

interface NavbarProps {
  onNavigate: (path: string) => void;
  onOpenConcierge: () => void;
}

export function Navbar({ onNavigate, onOpenConcierge }: NavbarProps) {
  const { settings, cartTotals, setIsCartOpen } = useRestaurant();

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-black/[0.06] bg-[#fafafa]/85 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-lg font-semibold tracking-tight text-[#141413] whitespace-nowrap"
        >
          {settings?.brandName || 'Ember & Table'}
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-sm font-medium text-[#686661] md:flex"
        >
          <a
            href="#orbit-showcase"
            className="whitespace-nowrap transition-colors hover:text-[#141413]"
          >
            Signatures
          </a>
          <a
            href="#full-menu"
            className="whitespace-nowrap transition-colors hover:text-[#141413]"
          >
            Menu
          </a>
          <a
            href="#our-story"
            className="whitespace-nowrap transition-colors hover:text-[#141413]"
          >
            Kitchen
          </a>
          <button
            type="button"
            onClick={onOpenConcierge}
            className="inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-[#141413]"
          >
            Concierge
          </button>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="/admin"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/admin');
            }}
            className="text-xs font-medium text-[#686661] transition-colors hover:text-[#141413] md:hidden"
          >
            Admin
          </a>
          <button
            type="button"
            onClick={onOpenConcierge}
            aria-label="Open Chef Concierge"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/10 text-[#141413] transition-colors hover:bg-black/5 md:hidden"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Open order bag (${cartTotals.itemCount} items)`}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#141413] px-4 text-sm font-medium text-white transition-transform hover:bg-black active:scale-[0.98]"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="whitespace-nowrap">Order</span>
            <span className="font-mono-tabular text-xs text-white/80">
              {cartTotals.itemCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
