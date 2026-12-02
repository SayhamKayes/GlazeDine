import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { DishCategory, DishProduct } from '../../../backend/core/types';
import {
  PRESET_ACCENT_COLORS,
  PRESET_DISH_IMAGES,
} from '../../assets/dishAssets';
import { apiService } from '../../services/api';
import { formatCurrency } from '../../utils/restaurantLogic';

interface ProductsManagerProps {
  products: DishProduct[];
  token: string;
  onChanged: () => Promise<void>;
}

const CATEGORIES: DishCategory[] = [
  'Mains',
  'Seafood',
  'Salads',
  'Morning',
  'Desserts',
];

interface DishFormState {
  title: string;
  subtitle: string;
  label: string;
  eyebrow: string;
  price: string;
  rating: string;
  chef: string;
  kitchen: string;
  description: string;
  ingredientsText: string;
  image: string;
  accent: string;
  category: DishCategory;
  prepTimeMinutes: string;
  featuredInOrbit: boolean;
  available: boolean;
  sortOrder: string;
}

const EMPTY_FORM: DishFormState = {
  title: '',
  subtitle: '',
  label: '',
  eyebrow: 'Chef Signature',
  price: '28',
  rating: '4.8',
  chef: 'Chef Mara Lind',
  kitchen: 'Ember Counter, Harbour St',
  description: '',
  ingredientsText: 'Seasonal greens, Brown butter, Sea salt',
  image: PRESET_DISH_IMAGES[0].url,
  accent: PRESET_ACCENT_COLORS[0].hex,
  category: 'Mains',
  prepTimeMinutes: '18',
  featuredInOrbit: true,
  available: true,
  sortOrder: '10',
};

export function ProductsManager({
  products,
  token,
  onChanged,
}: ProductsManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<DishFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sortOrder: String(products.length + 1) });
    setError(null);
    setShowForm(true);
  };

  const openEdit = (dish: DishProduct) => {
    setEditingId(dish.id);
    setForm({
      title: dish.title,
      subtitle: dish.subtitle,
      label: dish.label,
      eyebrow: dish.eyebrow,
      price: String(dish.price),
      rating: String(dish.rating),
      chef: dish.chef,
      kitchen: dish.kitchen,
      description: dish.description,
      ingredientsText: dish.ingredients.join(', '),
      image: dish.image,
      accent: dish.accent,
      category: dish.category,
      prepTimeMinutes: String(dish.prepTimeMinutes),
      featuredInOrbit: dish.featuredInOrbit,
      available: dish.available,
      sortOrder: String(dish.sortOrder),
    });
    setError(null);
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload: Partial<DishProduct> = {
      title: form.title.trim(),
      subtitle: form.subtitle.trim(),
      label: form.label.trim() || `${form.title.trim()} ${form.subtitle.trim()}`,
      eyebrow: form.eyebrow.trim() || 'Chef Signature',
      price: Number(form.price),
      rating: Number(form.rating),
      chef: form.chef.trim(),
      kitchen: form.kitchen.trim(),
      description: form.description.trim(),
      ingredients: form.ingredientsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      image: form.image.trim(),
      accent: form.accent,
      category: form.category,
      prepTimeMinutes: Number(form.prepTimeMinutes),
      featuredInOrbit: form.featuredInOrbit,
      available: form.available,
      sortOrder: Number(form.sortOrder),
    };

    try {
      if (editingId) {
        await apiService.updateProduct(editingId, payload, token);
      } else {
        await apiService.createProduct(payload, token);
      }
      setShowForm(false);
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save dish.');
    } finally {
      setSaving(false);
    }
  };

  const toggleFlag = async (
    dish: DishProduct,
    field: 'featuredInOrbit' | 'available'
  ) => {
    try {
      await apiService.updateProduct(
        dish.id,
        { [field]: !dish[field] },
        token
      );
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update dish.');
    }
  };

  const handleDelete = async (dish: DishProduct) => {
    try {
      await apiService.deleteProduct(dish.id, token);
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete dish.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#141413]">
            Products & Orbit Dishes
          </h2>
          <p className="text-xs text-[#686661]">
            Add, edit, or toggle Orbit Carousel dishes. Changes sync instantly to the landing page.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#141413] px-4 py-2 text-xs font-semibold text-white hover:bg-black"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add dish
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

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-black/[0.06] pb-4">
            <h3 className="font-display text-base font-semibold text-[#141413]">
              {editingId ? 'Edit dish' : 'Add new dish'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              aria-label="Close dish editor"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#686661] hover:bg-black/5"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label
                htmlFor="dish-title"
                className="mb-1 block text-xs font-medium text-[#686661]"
              >
                Title (thin first line)
              </label>
              <input
                id="dish-title"
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Truffle"
                className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
              />
            </div>

            <div>
              <label
                htmlFor="dish-subtitle"
                className="mb-1 block text-xs font-medium text-[#686661]"
              >
                Subtitle (bold second line)
              </label>
              <input
                id="dish-subtitle"
                type="text"
                required
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                placeholder="e.g. Risotto"
                className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
              />
            </div>

            <div>
              <label
                htmlFor="dish-price"
                className="mb-1 block text-xs font-medium text-[#686661]"
              >
                Price (USD)
              </label>
              <input
                id="dish-price"
                type="number"
                step="0.5"
                min="1"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="font-mono-tabular h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
              />
            </div>

            <div>
              <label
                htmlFor="dish-category"
                className="mb-1 block text-xs font-medium text-[#686661]"
              >
                Category
              </label>
              <select
                id="dish-category"
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as DishCategory })
                }
                className="h-10 w-full rounded-xl border border-black/10 bg-white px-3 text-sm outline-none focus:border-[#141413]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="dish-chef"
                className="mb-1 block text-xs font-medium text-[#686661]"
              >
                Chef
              </label>
              <input
                id="dish-chef"
                type="text"
                required
                value={form.chef}
                onChange={(e) => setForm({ ...form, chef: e.target.value })}
                className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
              />
            </div>

            <div>
              <label
                htmlFor="dish-kitchen"
                className="mb-1 block text-xs font-medium text-[#686661]"
              >
                Kitchen station
              </label>
              <input
                id="dish-kitchen"
                type="text"
                value={form.kitchen}
                onChange={(e) => setForm({ ...form, kitchen: e.target.value })}
                className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="dish-description"
                className="mb-1 block text-xs font-medium text-[#686661]"
              >
                Description
              </label>
              <input
                id="dish-description"
                type="text"
                required
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Tasting notes and preparation"
                className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
              />
            </div>

            <div>
              <label
                htmlFor="dish-ingredients"
                className="mb-1 block text-xs font-medium text-[#686661]"
              >
                Ingredients (comma separated)
              </label>
              <input
                id="dish-ingredients"
                type="text"
                value={form.ingredientsText}
                onChange={(e) =>
                  setForm({ ...form, ingredientsText: e.target.value })
                }
                className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
              />
            </div>

            <div>
              <label
                htmlFor="dish-image"
                className="mb-1 block text-xs font-medium text-[#686661]"
              >
                Plate image
              </label>
              <select
                id="dish-image"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                className="h-10 w-full rounded-xl border border-black/10 bg-white px-3 text-sm outline-none focus:border-[#141413]"
              >
                {PRESET_DISH_IMAGES.map((img) => (
                  <option key={img.url} value={img.url}>
                    {img.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="dish-accent"
                className="mb-1 block text-xs font-medium text-[#686661]"
              >
                Orbit arc accent color
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="dish-accent"
                  type="color"
                  value={form.accent}
                  onChange={(e) => setForm({ ...form, accent: e.target.value })}
                  className="h-10 w-12 cursor-pointer rounded-xl border border-black/10 p-1"
                />
                <div className="flex gap-1.5">
                  {PRESET_ACCENT_COLORS.map((swatch) => (
                    <button
                      key={swatch.hex}
                      type="button"
                      onClick={() => setForm({ ...form, accent: swatch.hex })}
                      aria-label={`Select ${swatch.label} accent`}
                      className="h-6 w-6 rounded-full border border-black/10"
                      style={{ backgroundColor: swatch.hex }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-end gap-5 pb-1">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#141413]">
                <input
                  type="checkbox"
                  checked={form.featuredInOrbit}
                  onChange={(e) =>
                    setForm({ ...form, featuredInOrbit: e.target.checked })
                  }
                  className="h-4 w-4 rounded accent-[#141413]"
                />
                Featured in Orbit
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#141413]">
                <input
                  type="checkbox"
                  checked={form.available}
                  onChange={(e) =>
                    setForm({ ...form, available: e.target.checked })
                  }
                  className="h-4 w-4 rounded accent-[#141413]"
                />
                Available
              </label>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-full border border-black/10 px-4 py-2 text-xs font-semibold text-[#141413] hover:bg-black/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#141413] px-5 py-2 text-xs font-semibold text-white hover:bg-black disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingId ? 'Save changes' : 'Create dish'}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-black/[0.06] bg-[#fafafa] text-xs font-semibold text-[#686661]">
                <th className="px-5 py-3.5">Dish</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Orbit Stage</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06]">
              {products.map((dish) => (
                <tr key={dish.id} className="hover:bg-[#fafafa]/60">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={dish.image}
                        alt={dish.alt}
                        className="h-10 w-10 flex-none object-contain"
                      />
                      <div>
                        <p className="font-semibold text-[#141413]">
                          {dish.title} {dish.subtitle}
                        </p>
                        <p className="text-xs text-[#686661]">{dish.chef}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#686661]">
                    {dish.category}
                  </td>
                  <td className="font-mono-tabular px-4 py-3.5 font-medium text-[#141413]">
                    {formatCurrency(dish.price)}
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => void toggleFlag(dish, 'featuredInOrbit')}
                      className={`text-xs font-semibold underline-offset-4 hover:underline ${
                        dish.featuredInOrbit
                          ? 'text-[#141413]'
                          : 'text-[#686661]'
                      }`}
                    >
                      {dish.featuredInOrbit ? 'In Orbit' : 'Catalog only'}
                    </button>
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => void toggleFlag(dish, 'available')}
                      className={`text-xs font-semibold ${
                        dish.available ? 'text-emerald-700' : 'text-red-600'
                      }`}
                    >
                      {dish.available ? 'Live' : 'Hidden'}
                    </button>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(dish)}
                        aria-label={`Edit ${dish.title} ${dish.subtitle}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#686661] hover:bg-black/5 hover:text-[#141413]"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(dish)}
                        aria-label={`Delete ${dish.title} ${dish.subtitle}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#686661] hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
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
