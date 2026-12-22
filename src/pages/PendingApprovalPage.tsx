import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, LogOut, RefreshCw, ShieldAlert } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { useAuth } from '@/context/AuthContext';

export function PendingApprovalPage() {
  const { user, organization, refreshSession, logout } = useAuth();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(false);

  const handleCheck = async () => {
    setChecking(true);
    await refreshSession();
    setChecking(false);
    if (organization?.status === 'ACTIVE') {
      navigate('/app/dashboard', { replace: true });
    }
  };

  const isPending = organization?.status === 'PENDING_APPROVAL';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <BrandLogo />
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-lg w-full rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
              isPending
                ? 'bg-amber-50 text-amber-600'
                : 'bg-rose-50 text-rose-600'
            }`}
          >
            {isPending ? (
              <Clock className="h-7 w-7" />
            ) : (
              <ShieldAlert className="h-7 w-7" />
            )}
          </div>
          <h1 className="mt-5 text-2xl font-bold text-slate-900">
            {isPending
              ? 'Organization Pending Approval'
              : `Organization ${organization?.status || 'Inactive'}`}
          </h1>
          <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
            {isPending ? (
              <>
                <strong>{organization?.name}</strong> (ID:{' '}
                <code>{organization?.id}</code>) has been submitted. SecureDApp
                Super Admin (Org ID 1) reviews and approves all new
                organizations before API keys &amp; credits are activated.
              </>
            ) : (
              <>
                Your organization <strong>{organization?.name}</strong> is
                currently marked as <strong>{organization?.status}</strong>.
                Contact{' '}
                <a
                  href="mailto:himanshu@securedapp.in"
                  className="text-indigo-600 underline"
                >
                  himanshu@securedapp.in
                </a>
                .
              </>
            )}
          </p>

          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-xs text-slate-600 space-y-1">
            <div>
              <span className="font-semibold text-slate-800">Account:</span>{' '}
              {user?.fullName} ({user?.email})
            </div>
            <div>
              <span className="font-semibold text-slate-800">Org Slug:</span>{' '}
              <code>{organization?.slug}</code>
            </div>
            <div>
              <span className="font-semibold text-slate-800">Status:</span>{' '}
              <span className="font-semibold text-amber-700">
                {organization?.status}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCheck}
            disabled={checking}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`}
            />
            <span>{checking ? 'Checking Status...' : 'Refresh Approval Status'}</span>
          </button>
        </div>
      </main>
    </div>
  );
}
