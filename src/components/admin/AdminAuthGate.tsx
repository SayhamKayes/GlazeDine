import { ArrowLeft, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { apiService, type AuthStatusResponse } from '../../services/api';

interface AdminAuthGateProps {
  onAuthenticated: (token: string) => void;
  onBackToStorefront?: () => void;
  standaloneAdminPort: boolean;
}

export function AdminAuthGate({
  onAuthenticated,
  onBackToStorefront,
  standaloneAdminPort,
}: AdminAuthGateProps) {
  const [status, setStatus] = useState<AuthStatusResponse | null>(null);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiService
      .getAuthStatus()
      .then((res) => {
        if (active) setStatus(res);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to check admin status.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (status?.needsSetup) {
      if (passcode.trim().length < 6) {
        setError('Please choose a password with at least 6 characters.');
        return;
      }
      if (passcode !== confirmPasscode) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const result = status?.needsSetup
        ? await apiService.bootstrapAdmin(passcode)
        : await apiService.loginAdmin(passcode);
      onAuthenticated(result.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#fafafa] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-black/[0.08] bg-white p-8 shadow-[0_24px_60px_-36px_rgba(0,0,0,0.2)]">
        <div className="flex items-center justify-between">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#141413] text-white">
            {status?.needsSetup ? (
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Lock className="h-5 w-5" aria-hidden="true" />
            )}
          </div>
          {!standaloneAdminPort && onBackToStorefront && (
            <button
              type="button"
              onClick={onBackToStorefront}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#686661] hover:text-[#141413]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to storefront
            </button>
          )}
        </div>

        <h1 className="font-display mt-6 text-2xl font-bold tracking-tight text-[#141413]">
          {loading
            ? 'Checking admin portal...'
            : status?.needsSetup
              ? 'Set Admin Password'
              : 'Admin Portal Sign In'}
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#686661]">
          {status?.needsSetup
            ? 'Create the initial owner password to unlock live management for dishes, orders, couriers, users, and landing page settings.'
            : 'Enter your restaurant admin password to manage live dishes, orders, couriers, users, and storefront content.'}
        </p>

        {!loading && (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-passcode"
                className="mb-1.5 block text-xs font-semibold text-[#141413]"
              >
                {status?.needsSetup ? 'New admin password' : 'Admin password'}
              </label>
              <div className="relative">
                <KeyRound
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#686661]"
                  aria-hidden="true"
                />
                <input
                  id="admin-passcode"
                  type="password"
                  required
                  minLength={status?.needsSetup ? 6 : 1}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder={
                    status?.needsSetup
                      ? 'Minimum 6 characters'
                      : 'Enter admin password'
                  }
                  className="h-11 w-full rounded-xl border border-black/10 pl-10 pr-4 text-sm text-[#141413] outline-none focus:border-[#141413]"
                />
              </div>
            </div>

            {status?.needsSetup && (
              <div>
                <label
                  htmlFor="admin-passcode-confirm"
                  className="mb-1.5 block text-xs font-semibold text-[#141413]"
                >
                  Confirm admin password
                </label>
                <input
                  id="admin-passcode-confirm"
                  type="password"
                  required
                  minLength={6}
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  placeholder="Re-enter password"
                  className="h-11 w-full rounded-xl border border-black/10 px-4 text-sm text-[#141413] outline-none focus:border-[#141413]"
                />
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-[#141413] py-3 text-sm font-semibold text-white transition-colors hover:bg-black disabled:opacity-60"
            >
              {submitting
                ? 'Verifying...'
                : status?.needsSetup
                  ? 'Save password & enter admin'
                  : 'Unlock admin portal'}
            </button>
          </form>
        )}

        <p className="mt-6 border-t border-black/[0.06] pt-4 text-xs text-[#686661]">
          {standaloneAdminPort
            ? 'Running on standalone Admin Port 3001 · Live-synced with storefront.'
            : 'Also available standalone on Port 3001 · Changes sync live to the storefront.'}
        </p>
      </div>
    </div>
  );
}
