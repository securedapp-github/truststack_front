import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Play, Sparkles } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { SERVICE_ENDPOINT_META } from '@/data/catalogMeta';
import { api } from '@/lib/api';
import type { ServiceCatalogItem } from '@/types/api';

export function VerifyPlaygroundPage() {
  const { refreshSession } = useAuth();
  const [services, setServices] = useState<ServiceCatalogItem[]>([]);
  const [selectedCode, setSelectedCode] = useState('KYC_PAN');
  const [selectedActionId, setSelectedActionId] = useState<string>('');
  const [payloadText, setPayloadText] = useState('');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.listServices().then((list) => {
      setServices(list);
      const firstEnabled = list.find((s) => s.orgActivation?.isEnabled);
      const initialCode = firstEnabled?.code || list[0]?.code || 'KYC_PAN';
      setSelectedCode(initialCode);
      const meta = SERVICE_ENDPOINT_META[initialCode];
      const firstAction = meta?.actions?.[0];
      setSelectedActionId(firstAction?.id || '');
      setPayloadText(
        JSON.stringify(
          firstAction?.samplePayload || meta?.samplePayload || {},
          null,
          2,
        ),
      );
    });
  }, []);

  const handleSelectService = (code: string) => {
    setSelectedCode(code);
    setResult(null);
    setError(null);
    const meta = SERVICE_ENDPOINT_META[code];
    const firstAction = meta?.actions?.[0];
    setSelectedActionId(firstAction?.id || '');
    setPayloadText(
      JSON.stringify(
        firstAction?.samplePayload || meta?.samplePayload || {},
        null,
        2,
      ),
    );
  };

  const handleSelectAction = (actionId: string) => {
    const meta = SERVICE_ENDPOINT_META[selectedCode];
    const action = meta?.actions?.find((a) => a.id === actionId);
    if (!action) return;
    setSelectedActionId(actionId);
    setError(null);

    // Auto-fill challengeId & sandboxOtp from the previous send OTP response if available
    let nextPayload = action.samplePayload;
    if (action.id === 'verify' && result?.data && typeof result.data === 'object') {
      const data = result.data as Record<string, unknown>;
      if (typeof data.challengeId === 'string') {
        nextPayload = {
          challengeId: data.challengeId,
          otp: typeof data.sandboxOtp === 'string' ? data.sandboxOtp : '123456',
        };
      }
    }
    setPayloadText(JSON.stringify(nextPayload, null, 2));
  };

  const selectedService = services.find((s) => s.code === selectedCode);
  const meta = SERVICE_ENDPOINT_META[selectedCode];
  const activeAction = meta?.actions?.find((a) => a.id === selectedActionId);
  const activeEndpoint = activeAction?.endpoint || meta?.endpoint || '';
  const activeMethod = activeAction?.method || meta?.method || 'POST';
  const isActivated = selectedService?.orgActivation?.isEnabled ?? false;

  const handleRun = async () => {
    if (!activeEndpoint) return;
    setError(null);
    setResult(null);
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(payloadText) as Record<string, unknown>;
    } catch {
      setError('Invalid JSON payload.');
      return;
    }

    setRunning(true);
    try {
      const res = await api.executeVerification(activeEndpoint, parsed);
      setResult(res);
      await refreshSession();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification call failed');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Verification API Playground
        </h1>
        <p className="text-sm text-slate-500">
          Execute live verification APIs against your organization&apos;s
          activated services and inspect credit deduction &amp; JSON responses.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 lg:col-span-6">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Select TrustStack Service
            </label>
            <select
              value={selectedCode}
              onChange={(e) => handleSelectService(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-indigo-500 focus:outline-none"
            >
              {services.map((s) => (
                <option key={s.code} value={s.code}>
                  [{s.category}] {s.name} ({s.creditCost} cr){' '}
                  {s.orgActivation?.isEnabled ? '✓ Active' : '— Disabled'}
                </option>
              ))}
            </select>
          </div>

          {!isActivated && selectedService && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <strong>{selectedService.code}</strong> is not activated for
                your organization yet.{' '}
                <Link
                  to="/app/services"
                  className="font-bold underline hover:text-amber-950"
                >
                  Activate it in Manage Services →
                </Link>
              </div>
            </div>
          )}

          {meta?.actions && meta.actions.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {meta.actions.map((action) => (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => handleSelectAction(action.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    selectedActionId === action.id
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}

          {meta && (
            <div className="rounded-xl bg-slate-900 px-3.5 py-2.5 font-mono text-xs text-slate-200">
              <span className="mr-2 rounded bg-emerald-500/20 px-1.5 py-0.5 text-emerald-400">
                {activeMethod}
              </span>
              /api/v1{activeEndpoint}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Request Body (JSON)
            </label>
            <textarea
              rows={10}
              value={payloadText}
              onChange={(e) => setPayloadText(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-950 p-4 font-mono text-xs text-indigo-200 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            disabled={running}
            onClick={handleRun}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
          >
            <Play className="h-4 w-4" />
            <span>
              {running
                ? 'Executing Verification...'
                : `Execute Call (${selectedService?.creditCost ?? 0} credits)`}
            </span>
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-950 p-6 text-slate-200 shadow-sm lg:col-span-6 flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              <Sparkles className="h-4 w-4 text-emerald-400" />
              Live Response Output
            </span>
            {result && (
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                200 OK
              </span>
            )}
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 font-mono text-xs text-rose-300">
              {error}
            </div>
          )}

          <pre className="mt-4 flex-1 overflow-auto font-mono text-xs leading-relaxed text-emerald-300">
            {result
              ? JSON.stringify(result, null, 2)
              : '// Execute a verification request on the left to inspect the TrustStack response, requestId, latency, and remaining credit balance.'}
          </pre>
        </div>
      </div>
    </div>
  );
}
