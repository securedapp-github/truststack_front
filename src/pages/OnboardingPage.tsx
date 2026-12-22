import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, KeyRound, LogOut, Sparkles } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';

export function OnboardingPage() {
  const { user, applyTokenAndRefresh, logout } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'create' | 'invite'>('create');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    legalName: '',
    domain: '',
    industry: 'FinTech / Financial Services',
    gstin: '',
    pan: '',
    cin: '',
    contactEmail: user?.email || '',
    contactPhone: '',
    website: '',
    address: '',
  });

  const [inviteToken, setInviteToken] = useState('');

  const handleCreateOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const payload = Object.fromEntries(
        Object.entries(form).filter(([, v]) => String(v).trim() !== ''),
      );
      const res = await api.onboardOrganization(payload);
      await applyTokenAndRefresh(res.accessToken);
      navigate('/pending-approval', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Onboarding failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAcceptInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.acceptInvitation(inviteToken.trim());
      await applyTokenAndRefresh(res.accessToken);
      navigate('/app/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to accept invitation');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <BrandLogo />
          <div className="flex items-center gap-4">
            <span className="text-xs text-slate-500 hidden sm:inline">
              Signed in as <strong className="text-slate-800">{user?.email}</strong>
            </span>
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
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" />
            <span>First-Time Workspace Setup</span>
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            Complete Your Organization Details
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Your Google account isn&apos;t linked to an organization yet.
            Register your company for SecureDApp Super Admin (Org ID 1) approval,
            or join an existing team with an invitation token.
          </p>

          <div className="mt-6 flex gap-2 border-b border-slate-200 pb-4">
            <button
              type="button"
              onClick={() => {
                setMode('create');
                setError(null);
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                mode === 'create'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Building2 className="h-4 w-4" />
              Register New Organization
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('invite');
                setError(null);
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                mode === 'invite'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <KeyRound className="h-4 w-4" />
              Accept Invite Token
            </button>
          </div>

          {error && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          {mode === 'create' ? (
            <form onSubmit={handleCreateOrg} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Organization Name *
                  </label>
                  <input
                    required
                    placeholder="Acme FinTech Pvt Ltd"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Registered Legal Name
                  </label>
                  <input
                    placeholder="Acme Financial Technologies Pvt. Ltd."
                    value={form.legalName}
                    onChange={(e) =>
                      setForm({ ...form, legalName: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Corporate Domain
                  </label>
                  <input
                    placeholder="acmefintech.in"
                    value={form.domain}
                    onChange={(e) => setForm({ ...form, domain: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Industry
                  </label>
                  <input
                    placeholder="FinTech / NBFC / Insurance"
                    value={form.industry}
                    onChange={(e) =>
                      setForm({ ...form, industry: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    GSTIN
                  </label>
                  <input
                    placeholder="29AABCU9603R1ZM"
                    value={form.gstin}
                    onChange={(e) =>
                      setForm({ ...form, gstin: e.target.value.toUpperCase() })
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Corporate PAN
                  </label>
                  <input
                    placeholder="AABCU9603R"
                    value={form.pan}
                    onChange={(e) =>
                      setForm({ ...form, pan: e.target.value.toUpperCase() })
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    MCA CIN
                  </label>
                  <input
                    placeholder="U67190KA2022PTC123456"
                    value={form.cin}
                    onChange={(e) =>
                      setForm({ ...form, cin: e.target.value.toUpperCase() })
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Contact Phone
                  </label>
                  <input
                    placeholder="+91-9876543210"
                    value={form.contactPhone}
                    onChange={(e) =>
                      setForm({ ...form, contactPhone: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Compliance Contact Email
                  </label>
                  <input
                    type="email"
                    value={form.contactEmail}
                    onChange={(e) =>
                      setForm({ ...form, contactEmail: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Website
                  </label>
                  <input
                    placeholder="https://acmefintech.in"
                    value={form.website}
                    onChange={(e) =>
                      setForm({ ...form, website: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Registered Address
                </label>
                <textarea
                  rows={2}
                  placeholder="HSR Layout, Bengaluru, Karnataka 560102"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {submitting
                  ? 'Submitting for Super Admin Approval...'
                  : 'Submit Organization & Continue'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleAcceptInvite} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Invitation Token
                </label>
                <input
                  required
                  placeholder="Paste the 64-char token from your invitation email"
                  value={inviteToken}
                  onChange={(e) => setInviteToken(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {submitting ? 'Joining Organization...' : 'Join Organization'}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
