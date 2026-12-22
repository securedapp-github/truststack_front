import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Coins,
  Layers,
  Play,
  TrendingUp,
} from 'lucide-react';
import { CATEGORY_BADGE_CLASSES } from '@/data/catalogMeta';
import { api } from '@/lib/api';
import type {
  BillingBalance,
  CreditLedgerEntry,
  ServiceCatalogItem,
  ServiceUsageStat,
  UsageTimelinePoint,
} from '@/types/api';

export function DashboardPage() {
  const [balance, setBalance] = useState<BillingBalance | null>(null);
  const [usageByService, setUsageByService] = useState<ServiceUsageStat[]>([]);
  const [services, setServices] = useState<ServiceCatalogItem[]>([]);
  const [recentLedger, setRecentLedger] = useState<CreditLedgerEntry[]>([]);
  const [granularity, setGranularity] = useState<'day' | 'month'>('day');
  const [metric, setMetric] = useState<'calls' | 'credits'>('calls');
  const [timeline, setTimeline] = useState<UsageTimelinePoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getBalance(),
      api.getUsageByService(),
      api.listServices(),
      api.getLedger(1, 6),
    ])
      .then(([bal, usage, svcs, ledger]) => {
        setBalance(bal);
        setUsageByService(usage);
        setServices(svcs);
        setRecentLedger(ledger.items);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    api
      .getUsageTimeline(granularity)
      .then((res) => setTimeline(res.points))
      .catch(() => setTimeline([]));
  }, [granularity]);

  const totalCalls = useMemo(
    () => usageByService.reduce((acc, s) => acc + s.totalCalls, 0),
    [usageByService],
  );
  const successfulCalls = useMemo(
    () => usageByService.reduce((acc, s) => acc + s.successfulCalls, 0),
    [usageByService],
  );
  const activeServicesCount = useMemo(
    () => services.filter((s) => s.orgActivation?.isEnabled).length,
    [services],
  );

  const maxTimelineVal = useMemo(() => {
    const vals = timeline.map((p) =>
      metric === 'calls' ? p.totalCalls : p.creditsUsed,
    );
    return Math.max(1, ...vals);
  }, [timeline, metric]);

  const maxServiceCredits = useMemo(
    () => Math.max(1, ...usageByService.map((u) => u.creditsUsed)),
    [usageByService],
  );

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Organization Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            Real-time TrustStack API volume, credit ledger balance, and
            service-wise consumption.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            to="/app/verify"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Play className="h-3.5 w-3.5" />
            Test in Playground
          </Link>
          <Link
            to="/app/services"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Manage Services
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Main Credit Balance</span>
            <Coins className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900 tabular-nums">
            {(balance?.mainBalance ?? 0).toLocaleString()} cr
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Alert threshold: {balance?.lowBalanceThreshold ?? 100} cr
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Credits Consumed</span>
            <TrendingUp className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900 tabular-nums">
            {(balance?.totalConsumed ?? 0).toLocaleString()} cr
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Total credited: {(balance?.totalCredited ?? 0).toLocaleString()} cr
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Verification Calls</span>
            <Activity className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900 tabular-nums">
            {totalCalls.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-emerald-600 font-medium">
            {totalCalls > 0
              ? `${Math.round((successfulCalls / totalCalls) * 100)}% success rate`
              : 'No calls recorded yet'}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Activated Services</span>
            <Layers className="h-4 w-4 text-violet-600" />
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900 tabular-nums">
            {activeServicesCount} / {services.length}
          </div>
          <Link
            to="/app/services"
            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
          >
            Configure services <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* Day / Month Usage Timeline + Service Breakdown */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <BarChart3 className="h-4 w-4 text-indigo-600" />
                Usage Over Time
              </h2>
              <p className="text-xs text-slate-500">
                {granularity === 'day' ? 'Daily (last 30 days)' : 'Monthly (last 12 months)'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setGranularity('day')}
                  className={`rounded-md px-2.5 py-1 font-semibold transition ${
                    granularity === 'day'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500'
                  }`}
                >
                  Day
                </button>
                <button
                  type="button"
                  onClick={() => setGranularity('month')}
                  className={`rounded-md px-2.5 py-1 font-semibold transition ${
                    granularity === 'month'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500'
                  }`}
                >
                  Month
                </button>
              </div>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setMetric('calls')}
                  className={`rounded-md px-2.5 py-1 font-semibold transition ${
                    metric === 'calls'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-500'
                  }`}
                >
                  Calls
                </button>
                <button
                  type="button"
                  onClick={() => setMetric('credits')}
                  className={`rounded-md px-2.5 py-1 font-semibold transition ${
                    metric === 'credits'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-500'
                  }`}
                >
                  Credits
                </button>
              </div>
            </div>
          </div>

          {timeline.length === 0 ? (
            <div className="mt-10 flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 text-center">
              <p className="text-sm font-medium text-slate-600">
                No verification calls in this window yet
              </p>
              <Link
                to="/app/verify"
                className="mt-2 text-xs font-semibold text-indigo-600 hover:underline"
              >
                Run a test verification in API Playground →
              </Link>
            </div>
          ) : (
            <div className="mt-6 flex h-56 items-end gap-2 overflow-x-auto pb-2 pt-6">
              {timeline.map((pt) => {
                const value =
                  metric === 'calls' ? pt.totalCalls : pt.creditsUsed;
                const heightPct = Math.max(8, Math.round((value / maxTimelineVal) * 100));
                return (
                  <div
                    key={pt.period}
                    className="group flex min-w-[36px] flex-1 flex-col items-center gap-1.5"
                  >
                    <div className="relative flex h-40 w-full items-end justify-center">
                      <div className="pointer-events-none absolute -top-7 hidden whitespace-nowrap rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-white group-hover:block tabular-nums">
                        {value} {metric === 'calls' ? 'calls' : 'cr'}
                      </div>
                      <div
                        style={{ height: `${heightPct}%` }}
                        className="w-full max-w-[32px] rounded-t-lg bg-gradient-to-t from-indigo-600 to-indigo-400 transition-all group-hover:from-indigo-700 group-hover:to-indigo-500"
                      />
                    </div>
                    <span className="text-[10px] font-medium text-slate-500 tabular-nums">
                      {granularity === 'day' ? pt.period.slice(5) : pt.period}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Service-wise Usage */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Service-Wise Usage
            </h2>
            <Link
              to="/app/audit-logs"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Audit Logs →
            </Link>
          </div>
          {usageByService.length === 0 ? (
            <div className="mt-8 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
              Once your organization executes verification APIs, credit burn and
              latency per service will appear here.
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {usageByService.slice(0, 6).map((item) => {
                const widthPct = Math.max(
                  6,
                  Math.round((item.creditsUsed / maxServiceCredits) * 100),
                );
                return (
                  <div key={item.serviceCode} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                            CATEGORY_BADGE_CLASSES[item.category] ||
                            'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {item.category}
                        </span>
                        <span className="truncate font-mono font-semibold text-slate-800">
                          {item.serviceCode}
                        </span>
                      </div>
                      <span className="shrink-0 font-semibold text-slate-700 tabular-nums">
                        {item.totalCalls} calls · {item.creditsUsed} cr
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        style={{ width: `${widthPct}%` }}
                        className="h-full rounded-full bg-indigo-600"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Ledger Activity */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            Recent Credit Ledger Activity
          </h2>
          <Link
            to="/app/credits"
            className="text-xs font-semibold text-indigo-600 hover:underline"
          >
            View Full Ledger →
          </Link>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-2.5 font-semibold">Type</th>
                <th className="pb-2.5 font-semibold">Description</th>
                <th className="pb-2.5 font-semibold">Service</th>
                <th className="pb-2.5 font-semibold text-right">Amount</th>
                <th className="pb-2.5 font-semibold text-right">Balance After</th>
                <th className="pb-2.5 font-semibold text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentLedger.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70">
                  <td className="py-3">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        row.type === 'DEDUCTION'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {row.type}
                    </span>
                  </td>
                  <td className="py-3 text-slate-700">{row.description}</td>
                  <td className="py-3 font-mono text-slate-500">
                    {row.serviceCode || '—'}
                  </td>
                  <td
                    className={`py-3 text-right font-mono font-semibold tabular-nums ${
                      row.amount < 0 ? 'text-rose-600' : 'text-emerald-600'
                    }`}
                  >
                    {row.amount > 0 ? `+${row.amount}` : row.amount} cr
                  </td>
                  <td className="py-3 text-right font-mono text-slate-800 tabular-nums">
                    {row.balanceAfter.toLocaleString()} cr
                  </td>
                  <td className="py-3 text-right text-slate-500">
                    {new Date(row.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
              {recentLedger.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">
                    No ledger entries yet.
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
