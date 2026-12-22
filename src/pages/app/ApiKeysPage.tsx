import { useEffect, useState } from 'react';
import { Check, Copy, KeyRound, Plus, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import type { ApiKeyRecord } from '@/types/api';

const AVAILABLE_SCOPES = ['KYC', 'DIGILOCKER', 'KYB', 'OTP', 'ESIGN', 'OCR'];

export function ApiKeysPage() {
  const [keys, setKeys] = useState<ApiKeyRecord[]>([]);
  const [name, setName] = useState('');
  const [rpm, setRpm] = useState('');
  const [scopes, setScopes] = useState<string[]>(['KYC', 'DIGILOCKER', 'OTP']);
  const [createdSecret, setCreatedSecret] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadKeys = () => {
    api.listApiKeys().then(setKeys);
  };

  useEffect(() => {
    loadKeys();
  }, []);

  const toggleScope = (s: string) => {
    setScopes((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s],
    );
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreatedSecret(null);
    setCreating(true);
    try {
      const res = await api.createApiKey({
        name: name.trim(),
        scopes: scopes.length > 0 ? scopes : undefined,
        rateLimitPerMinute: rpm ? Number(rpm) : undefined,
      });
      setCreatedSecret(res.apiKey);
      setName('');
      setRpm('');
      loadKeys();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create API key');
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (id: number) => {
    await api.revokeApiKey(id);
    loadKeys();
  };

  const copySecret = () => {
    if (!createdSecret) return;
    navigator.clipboard.writeText(createdSecret);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Manage API Keys
        </h1>
        <p className="text-sm text-slate-500">
          Generate server-to-server <code>x-api-key</code> credentials for
          calling TrustStack verification endpoints.
        </p>
      </div>

      {createdSecret && (
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-800">
            New API Key Generated — Copy Now (Shown Once)
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <code className="flex-1 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 font-mono text-xs text-slate-900 break-all">
              {createdSecret}
            </code>
            <button
              type="button"
              onClick={copySecret}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" /> Copy Key
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* Create Key Form */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
      >
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <Plus className="h-4 w-4 text-indigo-600" />
          Generate New API Key
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Key Label *
            </label>
            <input
              required
              placeholder="Production Backend Service"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Custom RPM Limit (optional)
            </label>
            <input
              type="number"
              min={1}
              placeholder="Inherit organization RPM"
              value={rpm}
              onChange={(e) => setRpm(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Allowed Scopes
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            {AVAILABLE_SCOPES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => toggleScope(s)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  scopes.includes(s)
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-white text-slate-600'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={creating}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          <KeyRound className="h-4 w-4" />
          <span>{creating ? 'Generating...' : 'Create API Key'}</span>
        </button>
      </form>

      {/* Existing Keys */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">
          Organization API Keys ({keys.length})
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-2.5 font-semibold">Name</th>
                <th className="pb-2.5 font-semibold">Prefix</th>
                <th className="pb-2.5 font-semibold">Scopes</th>
                <th className="pb-2.5 font-semibold">Status</th>
                <th className="pb-2.5 font-semibold">Last Used</th>
                <th className="pb-2.5 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {keys.map((k) => (
                <tr key={k.id}>
                  <td className="py-3 font-semibold text-slate-900">{k.name}</td>
                  <td className="py-3 font-mono text-slate-600">
                    {k.keyPrefix}••••
                  </td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-1">
                      {(k.scopes || ['ALL']).map((sc) => (
                        <span
                          key={sc}
                          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-700"
                        >
                          {sc}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        k.isActive
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {k.isActive ? 'ACTIVE' : 'REVOKED'}
                    </span>
                  </td>
                  <td className="py-3 text-slate-500">
                    {k.lastUsedAt
                      ? new Date(k.lastUsedAt).toLocaleString()
                      : 'Never'}
                  </td>
                  <td className="py-3 text-right">
                    {k.isActive && (
                      <button
                        type="button"
                        onClick={() => handleRevoke(k.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Revoke
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {keys.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No API keys generated yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
