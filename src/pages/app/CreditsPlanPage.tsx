import { useEffect, useState } from 'react';
import { Coins, Gauge, ShieldCheck, Wallet } from 'lucide-react';
import { api } from '@/lib/api';
import type {
  BillingBalance,
  CreditLedgerEntry,
  OrganizationDetail,
  PaginatedResponse,
} from '@/types/api';

export function CreditsPlanPage() {
  const [balance, setBalance] = useState<BillingBalance | null>(null);
  const [org, setOrg] = useState<OrganizationDetail | null>(null);
  const [ledger, setLedger] =
    useState<PaginatedResponse<CreditLedgerEntry> | null>(null);
  const [page, setPage] = useState(1);
  const [serviceFilter, setServiceFilter] = useState('');

  useEffect(() => {
    Promise.all([api.getBalance(), api.getCurrentOrg()]).then(([b, o]) => {
      setBalance(b);
      setOrg(o);
    });
  }, []);

  useEffect(() => {
    api
      .getLedger(page, 15, serviceFilter.trim() || undefined)
      .then(setLedger);
  }, [page, serviceFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Credits Ledger &amp; Plan Limits
        </h1>
        <p className="text-sm text-slate-500">
          Organization main balance, SecureDApp-provisioned rate quotas, and
          immutable credit transaction history.
        </p>
      </div>

      {/* Balance & Plan Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-800 p-6 text-white shadow-md">
          <div className="flex items-center justify-between text-xs font-medium text-indigo-100">
            <span>Main Credit Balance</span>
            <Wallet className="h-4 w-4" />
          </div>
          <div className="mt-3 text-3xl font-extrabold tabular-nums">
            {(balance?.mainBalance ?? 0).toLocaleString()} cr
          </div>
          <div className="mt-3 text-xs text-indigo-100">
            Low-balance SMTP alert at{' '}
            <strong>{balance?.lowBalanceThreshold ?? 100} cr</strong>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Lifetime Credits Summary</span>
            <Coins className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Total Credited / Top-ups</span>
              <span className="font-bold text-emerald-600 tabular-nums">
                +{(balance?.totalCredited ?? 0).toLocaleString()} cr
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Total Verification Spend</span>
              <span className="font-bold text-rose-600 tabular-nums">
                -{(balance?.totalConsumed ?? 0).toLocaleString()} cr
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Plan &amp; API Rate Limits</span>
            <Gauge className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Org Rate Limit</span>
              <span className="font-bold text-slate-900 tabular-nums">
                {org?.rateLimitPerMinute ?? 120} req / min
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Daily API Quota</span>
              <span className="font-bold text-slate-900 tabular-nums">
                {(org?.dailyQuotaLimit ?? 10000).toLocaleString()} / day
              </span>
            </div>
            <div className="flex items-center gap-1.5 pt-1 text-xs text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              To top up credits, contact SecureDApp Admin (Org ID 1)
            </div>
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-bold text-slate-900">
            Immutable Credits Ledger
          </h2>
          <input
            type="text"
            placeholder="Filter by serviceCode (e.g. KYC_PAN)"
            value={serviceFilter}
            onChange={(e) => {
              setPage(1);
              setServiceFilter(e.target.value.toUpperCase());
            }}
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-mono focus:border-indigo-500 focus:outline-none sm:w-64"
          />
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-2.5 font-semibold">ID</th>
                <th className="pb-2.5 font-semibold">Type</th>
                <th className="pb-2.5 font-semibold">Service</th>
                <th className="pb-2.5 font-semibold">Description</th>
                <th className="pb-2.5 font-semibold">Reference</th>
                <th className="pb-2.5 font-semibold text-right">Amount</th>
                <th className="pb-2.5 font-semibold text-right">After</th>
                <th className="pb-2.5 font-semibold text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ledger?.items.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50/70">
                  <td className="py-3 font-mono text-slate-400">#{entry.id}</td>
                  <td className="py-3">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        entry.type === 'DEDUCTION'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {entry.type}
                    </span>
                  </td>
                  <td className="py-3 font-mono text-slate-600">
                    {entry.serviceCode || '—'}
                  </td>
                  <td className="py-3 text-slate-700">{entry.description}</td>
                  <td className="py-3 font-mono text-[11px] text-slate-500">
                    {entry.referenceId || '—'}
                  </td>
                  <td
                    className={`py-3 text-right font-mono font-semibold tabular-nums ${
                      entry.amount < 0 ? 'text-rose-600' : 'text-emerald-600'
                    }`}
                  >
                    {entry.amount > 0 ? `+${entry.amount}` : entry.amount}
                  </td>
                  <td className="py-3 text-right font-mono text-slate-900 tabular-nums">
                    {entry.balanceAfter.toLocaleString()}
                  </td>
                  <td className="py-3 text-right text-slate-500">
                    {new Date(entry.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
              {(!ledger || ledger.items.length === 0) && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No ledger transactions match this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {ledger && ledger.meta.totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-600">
            <span>
              Page {ledger.meta.page} of {ledger.meta.totalPages} (
              {ledger.meta.total} entries)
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
                disabled={page >= ledger.meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
