import { useEffect, useState } from 'react';
import { Eye, FileSearch, X } from 'lucide-react';
import { CATEGORY_BADGE_CLASSES } from '@/data/catalogMeta';
import { api } from '@/lib/api';
import type { PaginatedResponse, VerificationLogEntry } from '@/types/api';

export function AuditLogsPage() {
  const [logs, setLogs] =
    useState<PaginatedResponse<VerificationLogEntry> | null>(null);
  const [page, setPage] = useState(1);
  const [serviceFilter, setServiceFilter] = useState('');
  const [selected, setSelected] = useState<VerificationLogEntry | null>(null);

  useEffect(() => {
    api
      .getVerificationLogs(page, 20, serviceFilter.trim() || undefined)
      .then(setLogs);
  }, [page, serviceFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Verification Audit Logs
          </h1>
          <p className="text-sm text-slate-500">
            Immutable request &amp; response audit trail with masked PII, HTTP
            status, latency, and credit charges.
          </p>
        </div>
        <input
          type="text"
          placeholder="Filter by serviceCode..."
          value={serviceFilter}
          onChange={(e) => {
            setPage(1);
            setServiceFilter(e.target.value.toUpperCase());
          }}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-mono focus:border-indigo-500 focus:outline-none sm:w-64"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-2.5 font-semibold">Request ID</th>
                <th className="pb-2.5 font-semibold">Service</th>
                <th className="pb-2.5 font-semibold">Endpoint</th>
                <th className="pb-2.5 font-semibold">Status</th>
                <th className="pb-2.5 font-semibold text-right">Credits</th>
                <th className="pb-2.5 font-semibold text-right">Latency</th>
                <th className="pb-2.5 font-semibold text-right">Timestamp</th>
                <th className="pb-2.5 font-semibold text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs?.items.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70">
                  <td className="py-3 font-mono text-[11px] text-slate-700">
                    {log.requestId}
                  </td>
                  <td className="py-3">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                          CATEGORY_BADGE_CLASSES[log.category] ||
                          'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {log.category}
                      </span>
                      <span className="font-mono font-semibold text-slate-800">
                        {log.serviceCode}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 font-mono text-[11px] text-slate-500">
                    {log.endpoint}
                  </td>
                  <td className="py-3">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        log.status === 'FAILED'
                          ? 'bg-rose-50 text-rose-700'
                          : log.status === 'INITIATED'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                  <td className="py-3 text-right font-mono font-semibold text-slate-800 tabular-nums">
                    {log.creditsCharged} cr
                  </td>
                  <td className="py-3 text-right font-mono text-slate-500 tabular-nums">
                    {log.latencyMs} ms
                  </td>
                  <td className="py-3 text-right text-slate-500">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(log)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      JSON
                    </button>
                  </td>
                </tr>
              ))}
              {(!logs || logs.items.length === 0) && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">
                    <FileSearch className="mx-auto mb-2 h-6 w-6 text-slate-300" />
                    No verification audit logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {logs && logs.meta.totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-600">
            <span>
              Page {logs.meta.page} of {logs.meta.totalPages} ({logs.meta.total}{' '}
              events)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= logs.meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Audit Event: {selected.requestId}
                </h2>
                <p className="text-xs text-slate-500">
                  {selected.serviceCode} · {selected.endpoint} · IP:{' '}
                  {selected.ipAddress || 'unknown'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <div>
                <div className="mb-1.5 font-bold uppercase tracking-wider text-slate-500">
                  Masked Request Summary
                </div>
                <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-indigo-200">
                  {JSON.stringify(selected.requestSummary, null, 2)}
                </pre>
              </div>
              <div>
                <div className="mb-1.5 font-bold uppercase tracking-wider text-slate-500">
                  Response Summary
                </div>
                <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-emerald-300">
                  {JSON.stringify(
                    selected.errorMessage
                      ? { error: selected.errorMessage }
                      : selected.responseSummary,
                    null,
                    2,
                  )}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
