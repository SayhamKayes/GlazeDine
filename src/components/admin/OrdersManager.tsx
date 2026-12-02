import { ArrowRight, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type {
  CourierRecord,
  OrderRecord,
  OrderStatus,
} from '../../../backend/core/types';
import { apiService } from '../../services/api';
import {
  formatCurrency,
  getNextOrderStatus,
} from '../../utils/restaurantLogic';

interface OrdersManagerProps {
  orders: OrderRecord[];
  couriers: CourierRecord[];
  token: string;
  onChanged: () => Promise<void>;
}

const STATUSES: OrderStatus[] = [
  'Pending',
  'Preparing',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export function OrdersManager({
  orders,
  couriers,
  token,
  onChanged,
}: OrdersManagerProps) {
  const [filterStatus, setFilterStatus] = useState<OrderStatus | 'All'>('All');
  const [error, setError] = useState<string | null>(null);

  const visibleOrders =
    filterStatus === 'All'
      ? orders
      : orders.filter((o) => o.status === filterStatus);

  const updateOrder = async (
    id: string,
    patch: { status?: OrderStatus; courierId?: string | null }
  ) => {
    setError(null);
    try {
      await apiService.updateOrder(id, patch, token);
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update order.');
    }
  };

  const deleteOrder = async (id: string) => {
    setError(null);
    try {
      await apiService.deleteOrder(id, token);
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete order.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#141413]">
            Orders & Dispatch Pipeline
          </h2>
          <p className="text-xs text-[#686661]">
            Assign couriers and advance live customer orders from kitchen to doorstep.
          </p>
        </div>

        <select
          value={filterStatus}
          onChange={(e) =>
            setFilterStatus(e.target.value as OrderStatus | 'All')
          }
          aria-label="Filter orders by status"
          className="h-9 rounded-full border border-black/10 bg-white px-4 text-xs font-medium text-[#141413] outline-none"
        >
          <option value="All">All statuses ({orders.length})</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-black/[0.06] bg-[#fafafa] text-xs font-semibold text-[#686661]">
                <th className="px-5 py-3.5">Order</th>
                <th className="px-4 py-3.5">Customer & Items</th>
                <th className="px-4 py-3.5">Courier</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Total</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06]">
              {visibleOrders.map((order) => {
                const nextStatus = getNextOrderStatus(order.status);
                return (
                  <tr key={order.id} className="hover:bg-[#fafafa]/60">
                    <td className="px-5 py-4 align-top">
                      <p className="font-mono-tabular font-semibold text-[#141413]">
                        {order.orderNumber}
                      </p>
                      <p className="mt-0.5 text-xs text-[#686661]">
                        {order.customerPhone}
                      </p>
                    </td>
                    <td className="px-4 py-4 align-top">
                      <p className="font-medium text-[#141413]">
                        {order.customerName}
                      </p>
                      <p className="text-xs text-[#686661]">
                        {order.deliveryAddress}
                      </p>
                      <p className="mt-1 text-xs text-[#141413]">
                        {order.items
                          .map((i) => `${i.quantity}x ${i.title} ${i.subtitle}`)
                          .join(', ')}
                      </p>
                    </td>
                    <td className="px-4 py-4 align-top">
                      <select
                        aria-label={`Assign courier for order ${order.orderNumber}`}
                        value={order.courierId ?? ''}
                        onChange={(e) =>
                          void updateOrder(order.id, {
                            courierId: e.target.value || null,
                          })
                        }
                        className="h-8 rounded-lg border border-black/10 bg-white px-2.5 text-xs text-[#141413] outline-none"
                      >
                        <option value="">Unassigned</option>
                        {couriers.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.status})
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-4 align-top">
                      <select
                        aria-label={`Status for order ${order.orderNumber}`}
                        value={order.status}
                        onChange={(e) =>
                          void updateOrder(order.id, {
                            status: e.target.value as OrderStatus,
                          })
                        }
                        className="h-8 rounded-lg border border-black/10 bg-white px-2.5 text-xs font-medium text-[#141413] outline-none"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="font-mono-tabular px-4 py-4 text-right align-top font-semibold text-[#141413]">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="px-5 py-4 text-right align-top">
                      <div className="inline-flex items-center gap-2">
                        {nextStatus && (
                          <button
                            type="button"
                            onClick={() =>
                              void updateOrder(order.id, { status: nextStatus })
                            }
                            aria-label={`Advance order ${order.orderNumber} to ${nextStatus}`}
                            className="inline-flex items-center gap-1 rounded-full bg-[#141413] px-3 py-1.5 text-xs font-medium text-white hover:bg-black"
                          >
                            {nextStatus}
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void deleteOrder(order.id)}
                          aria-label={`Delete order ${order.orderNumber}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#686661] hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
