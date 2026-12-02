import { useRestaurant } from '../Context/RestaurantContext';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { settings } = useRestaurant();

  return (
    <footer className="border-t border-black/[0.08] bg-[#fafafa] py-14 text-sm text-[#686661]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-lg font-semibold text-[#141413]">
              {settings?.brandName || 'Ember & Table'}
            </p>
            <p className="mt-2 max-w-sm leading-relaxed">
              {settings?.tagline ||
                'Wood-fired seasonal plates crafted to order.'}
            </p>
          </div>

          <div className="md:col-span-4 space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#141413]">
              Visit & Hours
            </p>
            <p>{settings?.address || '42 Harbour Street, Waterfront District'}</p>
            <p>{settings?.openingHours || 'Tue – Sun · 08:00 AM – 10:30 PM'}</p>
            <p>
              {settings?.phone || '+1 (415) 555-0194'} ·{' '}
              {settings?.email || 'reservations@emberandtable.kitchen'}
            </p>
          </div>

          <div className="md:col-span-3 space-y-2 md:text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#141413]">
              Management
            </p>
            <div>
              <a
                href="/admin"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/admin');
                }}
                className="font-medium text-[#141413] underline-offset-4 hover:underline"
              >
                Open Admin Portal
              </a>
            </div>
            <p className="text-xs text-[#686661]">
              Standalone Admin Port: <span className="font-mono-tabular">3001</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
