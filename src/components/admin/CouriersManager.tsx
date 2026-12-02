import { Plus, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { CourierRecord, CourierStatus } from '../../../backend/core/types';
import { apiService } from '../../services/api';

interface CouriersManagerProps {
  couriers: CourierRecord[];
  token: string;
  onChanged: () => Promise<void>;
}

const STATUSES: CourierStatus[] = ['Available', 'On Delivery', 'Off Duty'];

export function CouriersManager({
  couriers,
  token,
  onChanged,
}: CouriersManagerProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicle, setVehicle] = useState('Electric Cargo Bike');
  const [zone, setZone] = useState('Harbour & Downtown');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await apiService.createCourier(
        { name, phone, vehicle, zone, status: 'Available' },
        token
      );
      setName('');
      setPhone('');
      setShowAdd(false);
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add courier.');
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (courier: CourierRecord, status: CourierStatus) => {
    setError(null);
    try {
      await apiService.updateCourier(courier.id, { status }, token);
      await onChanged();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update courier status.'
      );
    }
  };

  const handleDelete = async (courier: CourierRecord) => {
    setError(null);
    try {
      await apiService.deleteCourier(courier.id, token);
      await onChanged();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to remove courier.'
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#141413]">
            Couriers & Delivery Fleet
          </h2>
          <p className="text-xs text-[#686661]">
            Manage active riders, delivery zones, and real-time dispatch availability.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#141413] px-4 py-2 text-xs font-semibold text-white hover:bg-black"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add courier
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          {error}
        </p>
      )}

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-black/10 bg-white p-6"
        >
          <div className="flex items-center justify-between border-b border-black/[0.06] pb-4">
            <h3 className="font-display text-base font-semibold text-[#141413]">
              Register courier
            </h3>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              aria-label="Close courier form"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#686661] hover:bg-black/5"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="courier-name"
                className="mb-1 block text-xs font-medium text-[#686661]"
              >
                Full name
              </label>
              <input
                id="courier-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rafiq Islam"
                className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
              />
            </div>
            <div>
              <label
                htmlFor="courier-phone"
                className="mb-1 block text-xs font-medium text-[#686661]"
              >
                Phone
              </label>
              <input
                id="courier-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (415) 555-0192"
                className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
              />
            </div>
            <div>
              <label
                htmlFor="courier-vehicle"
                className="mb-1 block text-xs font-medium text-[#686661]"
              >
                Vehicle
              </label>
              <input
                id="courier-vehicle"
                type="text"
                required
                value={vehicle}
                onChange={(e) => setVehicle(e.target.value)}
                className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
              />
            </div>
            <div>
              <label
                htmlFor="courier-zone"
                className="mb-1 block text-xs font-medium text-[#686661]"
              >
                Delivery zone
              </label>
              <input
                id="courier-zone"
                type="text"
                required
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-full border border-black/10 px-4 py-2 text-xs font-semibold text-[#141413]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#141413] px-5 py-2 text-xs font-semibold text-white hover:bg-black disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Add courier'}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-black/[0.06] bg-[#fafafa] text-xs font-semibold text-[#686661]">
                <th className="px-5 py-3.5">Courier</th>
                <th className="px-4 py-3.5">Vehicle & Zone</th>
                <th className="px-4 py-3.5">Deliveries</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06]">
              {couriers.map((courier) => (
                <tr key={courier.id} className="hover:bg-[#fafafa]/60">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-[#141413]">
                      {courier.name}
                    </p>
                    <p className="text-xs text-[#686661]">{courier.phone}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-sm text-[#141413]">{courier.vehicle}</p>
                    <p className="text-xs text-[#686661]">{courier.zone}</p>
                  </td>
                  <td className="font-mono-tabular px-4 py-3.5 text-sm text-[#141413]">
                    {courier.completedDeliveries} · ★ {courier.rating.toFixed(1)}
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      aria-label={`Status for courier ${courier.name}`}
                      value={courier.status}
                      onChange={(e) =>
                        void updateStatus(
                          courier,
                          e.target.value as CourierStatus
                        )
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
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => void handleDelete(courier)}
                      aria-label={`Remove courier ${courier.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#686661] hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
