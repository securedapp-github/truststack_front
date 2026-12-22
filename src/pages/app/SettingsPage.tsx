import { useEffect, useState } from 'react';
import { Database, Mail, Save, Settings } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import type { OrganizationDetail } from '@/types/api';

export function SettingsPage() {
  const { refreshSession } = useAuth();
  const [org, setOrg] = useState<OrganizationDetail | null>(null);
  const [dbHealth, setDbHealth] = useState<{
    status: string;
    latencyMs: number;
    pool: Record<string, number | null>;
  } | null>(null);
  const [smtpHealth, setSmtpHealth] = useState<{
    enabled: boolean;
    healthy: boolean;
    detail: string;
  } | null>(null);

  const [form, setForm] = useState({
    name: '',
    legalName: '',
    industry: '',
    contactPhone: '',
    website: '',
    address: '',
  });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    api.getCurrentOrg().then((o) => {
      setOrg(o);
      setForm({
        name: o.name || '',
        legalName: o.legalName || '',
        industry: o.industry || '',
        contactPhone: o.contactPhone || '',
        website: o.website || '',
        address: o.address || '',
      });
    });
    api.getDbHealth().then(setDbHealth).catch(() => {});
    api.getSmtpHealth().then(setSmtpHealth).catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      const updated = await api.updateCurrentOrg(form);
      setOrg(updated);
      await refreshSession();
      setSavedMsg('Organization settings saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Organization Settings &amp; Infrastructure
        </h1>
        <p className="text-sm text-slate-500">
          Manage your organization profile, view verified tax identifiers, and
          inspect MySQL connection pool &amp; SMTP status.
        </p>
      </div>

      {savedMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          {savedMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 lg:col-span-7"
        >
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Settings className="h-4 w-4 text-indigo-600" />
            Organization Profile
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Display Name
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Legal Entity Name
              </label>
              <input
                value={form.legalName}
                onChange={(e) =>
                  setForm({ ...form, legalName: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Industry
              </label>
              <input
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Contact Phone
              </label>
              <input
                value={form.contactPhone}
                onChange={(e) =>
                  setForm({ ...form, contactPhone: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                Website
              </label>
              <input
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                Registered Address
              </label>
              <textarea
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </form>

        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-2.5 text-xs">
            <h3 className="text-sm font-bold text-slate-900">
              Registered Compliance Identifiers
            </h3>
            <div className="flex justify-between border-b border-slate-100 py-1.5">
              <span className="text-slate-500">Organization ID</span>
              <span className="font-mono font-semibold">{org?.id}</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 py-1.5">
              <span className="text-slate-500">GSTIN</span>
              <span className="font-mono">{org?.gstin || '—'}</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 py-1.5">
              <span className="text-slate-500">PAN</span>
              <span className="font-mono">{org?.pan || '—'}</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-500">CIN</span>
              <span className="font-mono">{org?.cin || '—'}</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3 text-xs">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Database className="h-4 w-4 text-emerald-600" />
              MySQL Connection Pool
            </h3>
            {dbHealth ? (
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-slate-50 p-2.5">
                  <div className="text-slate-500">Pool Limit</div>
                  <div className="font-mono font-bold text-slate-900">
                    {dbHealth.pool.connectionLimit ?? '—'}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-2.5">
                  <div className="text-slate-500">Query Latency</div>
                  <div className="font-mono font-bold text-emerald-600">
                    {dbHealth.latencyMs} ms
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-2.5">
                  <div className="text-slate-500">Active / Total</div>
                  <div className="font-mono font-bold text-slate-900">
                    {dbHealth.pool.activeConnections ?? 0} /{' '}
                    {dbHealth.pool.totalConnections ?? 0}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-2.5">
                  <div className="text-slate-500">Idle / Queued</div>
                  <div className="font-mono font-bold text-slate-900">
                    {dbHealth.pool.idleConnections ?? 0} /{' '}
                    {dbHealth.pool.queuedRequests ?? 0}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-slate-400">Checking pool...</div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm text-xs">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Mail className="h-4 w-4 text-indigo-600" />
              Pooled SMTP Transport
            </h3>
            <p className="mt-2 text-slate-600">
              {smtpHealth?.detail || 'Checking SMTP readiness...'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
