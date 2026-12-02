import {
  ArrowLeft,
  Bike,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import type { ReactNode } from 'react';

export type AdminTabKey =
  | 'overview'
  | 'products'
  | 'orders'
  | 'couriers'
  | 'users'
  | 'settings';

interface AdminLayoutProps {
  brandName: string;
  activeTab: AdminTabKey;
  onSelectTab: (tab: AdminTabKey) => void;
  onLogout: () => void;
  onGoToStorefront?: () => void;
  standaloneAdminPort: boolean;
  children: ReactNode;
}

const NAV_ITEMS: { key: AdminTabKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'products', label: 'Products', icon: UtensilsCrossed },
  { key: 'orders', label: 'Orders', icon: ClipboardList },
  { key: 'couriers', label: 'Couriers', icon: Bike },
  { key: 'users', label: 'Users', icon: Users },
  { key: 'settings', label: 'Site Settings', icon: Settings },
];

export function AdminLayout({
  brandName,
  activeTab,
  onSelectTab,
  onLogout,
  onGoToStorefront,
  standaloneAdminPort,
  children,
}: AdminLayoutProps) {
  return (
    <div className="min-h-screen bg-[#fafafa] text-[#141413] lg:flex">
      <aside className="border-b border-black/[0.08] bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:flex-none lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-6 py-5 lg:block">
          <div>
            <p className="font-display text-lg font-bold tracking-tight text-[#141413]">
              {brandName}
            </p>
            <p className="mt-0.5 text-xs text-[#686661]">
              Admin Panel · {standaloneAdminPort ? 'Port 3001' : 'Live Sync'}
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Sign out of admin panel"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#686661] hover:bg-black/5 lg:hidden"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav
          aria-label="Admin sections"
          className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:gap-1 lg:px-4 lg:py-2"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectTab(item.key)}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#141413] text-white'
                    : 'text-[#686661] hover:bg-black/[0.04] hover:text-[#141413]'
                }`}
              >
                <Icon className="h-4 w-4 flex-none" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="hidden space-y-2 border-t border-black/[0.06] p-4 lg:block">
          {!standaloneAdminPort && onGoToStorefront && (
            <button
              type="button"
              onClick={onGoToStorefront}
              className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-[#686661] hover:bg-black/[0.04] hover:text-[#141413]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              View live storefront
            </button>
          )}
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-[#686661] hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1">
        <header className="flex h-16 items-center justify-between border-b border-black/[0.06] bg-white/80 px-6 backdrop-blur-sm">
          <h1 className="font-display text-base font-semibold capitalize text-[#141413]">
            {activeTab === 'settings' ? 'Site Settings' : activeTab}
          </h1>
          <div className="flex items-center gap-4 text-xs text-[#686661]">
            {!standaloneAdminPort && onGoToStorefront && (
              <button
                type="button"
                onClick={onGoToStorefront}
                className="font-medium text-[#141413] underline-offset-4 hover:underline"
              >
                Live Storefront →
              </button>
            )}
          </div>
        </header>
        <main className="mx-auto max-w-6xl p-6 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
