import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, ShieldCheck, Terminal } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { useAuth } from '@/context/AuthContext';
import { api, getGoogleLoginUrl } from '@/lib/api';

export function LoginPage() {
  const { isAuthenticated, needsOrgOnboarding, organization, applyTokenAndRefresh } =
    useAuth();
  const navigate = useNavigate();

  const isDevLoginEnabled =
    import.meta.env.DEV_LOGIN === 'true' ||
    import.meta.env.VITE_DEV_LOGIN === 'true';

  const [showDevPanel, setShowDevPanel] = useState(false);
  const [devEmail, setDevEmail] = useState('himanshu@securedapp.in');
  const [devName, setDevName] = useState('Himanshu Gautam');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    if (needsOrgOnboarding) {
      navigate('/onboarding', { replace: true });
    } else if (organization && organization.status !== 'ACTIVE') {
      navigate('/pending-approval', { replace: true });
    } else {
      navigate('/app/dashboard', { replace: true });
    }
  }, [isAuthenticated, needsOrgOnboarding, organization, navigate]);

  const handleGoogleRedirect = () => {
    window.location.href = getGoogleLoginUrl();
  };

  const handleDevLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.devLogin(devEmail.trim(), devName.trim() || undefined);
      if (res.accessToken) {
        await applyTokenAndRefresh(res.accessToken);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="p-6 flex items-center justify-between max-w-7xl w-full mx-auto">
        <Link to="/">
          <BrandLogo />
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to TrustStack
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/60">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
            Sign in to TrustStack
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Use your corporate Google account. First-time users will be guided
            to register their organization for SecureDApp approval.
          </p>

          <button
            type="button"
            onClick={handleGoogleRedirect}
            className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50 hover:border-slate-400"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>Continue with Google SSO</span>
          </button>

          {isDevLoginEnabled && (
          <div className="mt-6 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={() => setShowDevPanel((v) => !v)}
              className="flex w-full items-center justify-between text-xs font-semibold text-slate-500 hover:text-indigo-600"
            >
              <span className="inline-flex items-center gap-1.5">
                <Terminal className="h-3.5 w-3.5" />
                Developer Sandbox Login (local testing)
              </span>
              <span>{showDevPanel ? 'Hide' : 'Expand'}</span>
            </button>

            {showDevPanel && (
              <form onSubmit={handleDevLogin} className="mt-4 space-y-3">
                {error && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                    {error}
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDevEmail('himanshu@securedapp.in');
                      setDevName('Himanshu Gautam');
                    }}
                    className="flex-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100"
                  >
                    Super Admin (Org 1)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDevEmail(`founder.${Date.now().toString().slice(-4)}@neworg.in`);
                      setDevName('New Org Founder');
                    }}
                    className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    New User (Onboard)
                  </button>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={devEmail}
                    onChange={(e) => setDevEmail(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={devName}
                    onChange={(e) => setDevName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  <KeyRound className="h-4 w-4" />
                  <span>{loading ? 'Signing in...' : 'Dev Sign In'}</span>
                </button>
              </form>
            )}
          </div>
          )}
        </div>
      </div>
    </div>
  );
}
