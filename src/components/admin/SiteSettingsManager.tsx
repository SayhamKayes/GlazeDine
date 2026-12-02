import { Check } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { SiteSettings } from '../../../backend/core/types';
import { apiService } from '../../services/api';

interface SiteSettingsManagerProps {
  settings: SiteSettings | null;
  token: string;
  onChanged: () => Promise<void>;
}

export function SiteSettingsManager({
  settings,
  token,
  onChanged,
}: SiteSettingsManagerProps) {
  const [form, setForm] = useState<SiteSettings | null>(settings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  if (!form) {
    return (
      <div className="rounded-2xl border border-black/[0.08] bg-white p-6 text-sm text-[#686661]">
        Loading site settings...
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      await apiService.updateSettings(form, token);
      await onChanged();
      setSaved(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save site settings.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#141413]">
            Landing Page & Storefront Settings
          </h2>
          <p className="text-xs text-[#686661]">
            Every change saved here updates the live storefront immediately.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[#141413] px-5 py-2 text-xs font-semibold text-white hover:bg-black disabled:opacity-60"
        >
          {saved && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
          {saving ? 'Publishing...' : saved ? 'Published live' : 'Save & publish'}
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-black/[0.08] bg-white p-6">
          <h3 className="font-display text-sm font-semibold text-[#141413]">
            Brand & Editorial Story
          </h3>

          <div>
            <label
              htmlFor="set-brand"
              className="mb-1 block text-xs font-medium text-[#686661]"
            >
              Restaurant brand name
            </label>
            <input
              id="set-brand"
              type="text"
              required
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
            />
          </div>

          <div>
            <label
              htmlFor="set-tagline"
              className="mb-1 block text-xs font-medium text-[#686661]"
            >
              Tagline
            </label>
            <input
              id="set-tagline"
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
            />
          </div>

          <div>
            <label
              htmlFor="set-story-headline"
              className="mb-1 block text-xs font-medium text-[#686661]"
            >
              Kitchen story headline
            </label>
            <input
              id="set-story-headline"
              type="text"
              value={form.storyHeadline}
              onChange={(e) =>
                setForm({ ...form, storyHeadline: e.target.value })
              }
              className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
            />
          </div>

          <div>
            <label
              htmlFor="set-story-body"
              className="mb-1 block text-xs font-medium text-[#686661]"
            >
              Kitchen story copy
            </label>
            <textarea
              id="set-story-body"
              rows={4}
              value={form.storyBody}
              onChange={(e) => setForm({ ...form, storyBody: e.target.value })}
              className="w-full rounded-xl border border-black/10 p-3 text-sm outline-none focus:border-[#141413]"
            />
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-black/[0.08] bg-white p-6">
          <h3 className="font-display text-sm font-semibold text-[#141413]">
            Operations, Hours & Delivery Pricing
          </h3>

          <div>
            <label
              htmlFor="set-hours"
              className="mb-1 block text-xs font-medium text-[#686661]"
            >
              Opening hours
            </label>
            <input
              id="set-hours"
              type="text"
              value={form.openingHours}
              onChange={(e) =>
                setForm({ ...form, openingHours: e.target.value })
              }
              className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
            />
          </div>

          <div>
            <label
              htmlFor="set-address"
              className="mb-1 block text-xs font-medium text-[#686661]"
            >
              Street address
            </label>
            <input
              id="set-address"
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="set-phone"
                className="mb-1 block text-xs font-medium text-[#686661]"
              >
                Phone
              </label>
              <input
                id="set-phone"
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
              />
            </div>
            <div>
              <label
                htmlFor="set-email"
                className="mb-1 block text-xs font-medium text-[#686661]"
              >
                Email
              </label>
              <input
                id="set-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="set-delivery-fee"
                className="mb-1 block text-xs font-medium text-[#686661]"
              >
                Delivery ($)
              </label>
              <input
                id="set-delivery-fee"
                type="number"
                step="0.5"
                min="0"
                value={form.deliveryFee}
                onChange={(e) =>
                  setForm({ ...form, deliveryFee: Number(e.target.value) })
                }
                className="font-mono-tabular h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
              />
            </div>
            <div>
              <label
                htmlFor="set-free-threshold"
                className="mb-1 block text-xs font-medium text-[#686661]"
              >
                Free Over ($)
              </label>
              <input
                id="set-free-threshold"
                type="number"
                step="1"
                min="0"
                value={form.freeDeliveryThreshold}
                onChange={(e) =>
                  setForm({
                    ...form,
                    freeDeliveryThreshold: Number(e.target.value),
                  })
                }
                className="font-mono-tabular h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
              />
            </div>
            <div>
              <label
                htmlFor="set-tax-rate"
                className="mb-1 block text-xs font-medium text-[#686661]"
              >
                Tax Rate
              </label>
              <input
                id="set-tax-rate"
                type="number"
                step="0.01"
                min="0"
                max="0.3"
                value={form.taxRate}
                onChange={(e) =>
                  setForm({ ...form, taxRate: Number(e.target.value) })
                }
                className="font-mono-tabular h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
              />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
