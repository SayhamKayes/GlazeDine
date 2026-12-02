import {
  Bike,
  ClipboardList,
  DollarSign,
  UtensilsCrossed,
} from 'lucide-react';
import type { AdminOverviewStats } from '../../../backend/api/models';
import type { DishProduct, OrderRecord } from '../../../backend/core/types';
import { formatCurrency } from '../../utils/restaurantLogic';

interface OverviewTabProps {
  stats: AdminOverviewStats | null;
  orders: OrderRecord[];
  products: DishProduct[];
  onSwitchTab: (
    tab: 'overview' | 'products' | 'orders' | 'couriers' | 'users' | 'settings'
  ) => void;
}

export function OverviewTab({
  stats,
  orders,
  products,
  onSwitchTab,
}: OverviewTabProps) {
  const kpis = [
    {
      label: 'Total Revenue',
      value: formatCurrency(stats?.totalRevenue ?? 0),
      sub: `${stats?.totalOrdersCount ?? 0} total orders`,
      icon: DollarSign,
    },
    {
      label: 'Active Kitchen Orders',
      value: String(stats?.activeOrdersCount ?? 0),
      sub: 'Pending, preparing & en route',
      icon: ClipboardList,
    },
    {
      label: 'Live Menu & Orbit',
      value: `${stats?.orbitProductsCount ?? 0} / ${stats?.availableProductsCount ?? 0}`,
      sub: `Avg rating ${(stats?.averageRating ?? 0).toFixed(1)}`,
      icon: UtensilsCrossed,
    },
    {
      label: 'Couriers Available',
      value: String(stats?.availableCouriersCount ?? 0),
      sub: `${stats?.totalUsersCount ?? 0} registered users`,
      icon: Bike,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-2xl border border-black/[0.08] bg-white p-5"
            >
              <div className="flex items-center justify-between text-[#686661]">
                <span className="text-xs font-semibold uppercase tracking-wider">
                  {item.label}
                </span>
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
              <p className="font-mono-tabular mt-3 text-2xl font-bold text-[#141413]">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-[#686661]">{item.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-black/[0.08] bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#141413]">
              Recent Orders
            </h2>
            <button
              type="button"
              onClick={() => onSwitchTab('orders')}
              className="text-xs font-semibold text-[#141413] underline-offset-4 hover:underline"
            >
              Manage all
            </button>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-black/[0.06] text-xs font-medium text-[#686661]">
                  <th className="pb-2.5 pr-4">Order</th>
                  <th className="pb-2.5 pr-4">Customer</th>
                  <th className="pb-2.5 pr-4">Status</th>
                  <th className="pb-2.5 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05]">
                {orders.slice(0, 5).map((order) => (
                  <tr key={order.id}>
                    <td className="font-mono-tabular py-3 pr-4 font-semibold text-[#141413]">
                      {order.orderNumber}
                    </td>
                    <td className="py-3 pr-4 text-[#141413]">
                      {order.customerName}
                    </td>
                    <td className="py-3 pr-4 text-xs font-medium text-[#686661]">
                      {order.status}
                    </td>
                    <td className="font-mono-tabular py-3 text-right font-medium text-[#141413]">
                      {formatCurrency(order.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-black/[0.08] bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#141413]">
              Orbit Carousel Dishes
            </h2>
            <button
              type="button"
              onClick={() => onSwitchTab('products')}
              className="text-xs font-semibold text-[#141413] underline-offset-4 hover:underline"
            >
              Edit menu
            </button>
          </div>

          <ul className="mt-4 divide-y divide-black/[0.06]">
            {products
              .filter((p) => p.featuredInOrbit && p.available)
              .slice(0, 5)
              .map((dish) => (
                <li
                  key={dish.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="h-3 w-3 flex-none rounded-full"
                      style={{ backgroundColor: dish.accent }}
                    />
                    <img
                      src={dish.image}
                      alt={dish.alt}
                      className="h-9 w-9 flex-none object-contain"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#141413]">
                        {dish.title} {dish.subtitle}
                      </p>
                      <p className="truncate text-xs text-[#686661]">
                        {dish.chef}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-tabular text-xs font-semibold text-[#141413]">
                    {formatCurrency(dish.price)}
                  </span>
                </li>
              ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
