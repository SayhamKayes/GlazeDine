import { Plus, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { UserAccount, UserRole } from '../../../backend/core/types';
import { apiService } from '../../services/api';

interface UsersManagerProps {
  users: UserAccount[];
  token: string;
  onChanged: () => Promise<void>;
}

const ROLES: UserRole[] = ['Customer', 'Chef', 'Manager', 'Admin'];

export function UsersManager({ users, token, onChanged }: UsersManagerProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('Customer');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await apiService.createUser({ name, email, phone, role }, token);
      setName('');
      setEmail('');
      setPhone('');
      setRole('Customer');
      setShowAdd(false);
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add user.');
    } finally {
      setSaving(false);
    }
  };

  const updateRole = async (user: UserAccount, nextRole: UserRole) => {
    setError(null);
    try {
      await apiService.updateUser(user.id, { role: nextRole }, token);
      await onChanged();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update user role.'
      );
    }
  };

  const toggleActive = async (user: UserAccount) => {
    setError(null);
    try {
      await apiService.updateUser(user.id, { active: !user.active }, token);
      await onChanged();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update user status.'
      );
    }
  };

  const handleDelete = async (user: UserAccount) => {
    setError(null);
    try {
      await apiService.deleteUser(user.id, token);
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete user.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#141413]">
            Users & Kitchen Staff
          </h2>
          <p className="text-xs text-[#686661]">
            Manage customer profiles, chefs, floor managers, and admin roles.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#141413] px-4 py-2 text-xs font-semibold text-white hover:bg-black"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add user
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
              Add user account
            </h3>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              aria-label="Close user form"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#686661] hover:bg-black/5"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="user-name"
                className="mb-1 block text-xs font-medium text-[#686661]"
              >
                Full name
              </label>
              <input
                id="user-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
              />
            </div>
            <div>
              <label
                htmlFor="user-email"
                className="mb-1 block text-xs font-medium text-[#686661]"
              >
                Email
              </label>
              <input
                id="user-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
              />
            </div>
            <div>
              <label
                htmlFor="user-phone"
                className="mb-1 block text-xs font-medium text-[#686661]"
              >
                Phone
              </label>
              <input
                id="user-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm outline-none focus:border-[#141413]"
              />
            </div>
            <div>
              <label
                htmlFor="user-role"
                className="mb-1 block text-xs font-medium text-[#686661]"
              >
                Role
              </label>
              <select
                id="user-role"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="h-10 w-full rounded-xl border border-black/10 bg-white px-3 text-sm outline-none focus:border-[#141413]"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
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
              {saving ? 'Saving...' : 'Create user'}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-black/[0.06] bg-[#fafafa] text-xs font-semibold text-[#686661]">
                <th className="px-5 py-3.5">User</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Orders</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06]">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-[#fafafa]/60">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-[#141413]">{user.name}</p>
                    <p className="text-xs text-[#686661]">
                      {user.email}
                      {user.phone ? ` · ${user.phone}` : ''}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      aria-label={`Role for ${user.name}`}
                      value={user.role}
                      onChange={(e) =>
                        void updateRole(user, e.target.value as UserRole)
                      }
                      className="h-8 rounded-lg border border-black/10 bg-white px-2.5 text-xs font-medium text-[#141413] outline-none"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="font-mono-tabular px-4 py-3.5 text-sm text-[#141413]">
                    {user.totalOrders}
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => void toggleActive(user)}
                      className={`text-xs font-semibold ${
                        user.active ? 'text-emerald-700' : 'text-[#686661]'
                      }`}
                    >
                      {user.active ? 'Active' : 'Paused'}
                    </button>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => void handleDelete(user)}
                      aria-label={`Delete user ${user.name}`}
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
