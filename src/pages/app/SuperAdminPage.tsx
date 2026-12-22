import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Coins,
  ShieldAlert,
  Sliders,
  XCircle,
} from 'lucide-react';
import { api } from '@/lib/api';
import type { OrganizationDetail, ServiceCatalogItem } from '@/types/api';

export function SuperAdminPage() {
  const [orgs, setOrgs] = useState<OrganizationDetail[]>([]);
  const [services, setServices] = useState<ServiceCatalogItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [tab, setTab] = useState<'orgs' | 'services'>('orgs');
  const [feedback, setFeedback] = useState<string | null>(null);

  // Modals
  const [approveTarget, setApproveTarget] =
    useState<OrganizationDetail | null>(null);
  const [approveForm, setApproveForm] = useState({
    initialCredits: '1000',
    rateLimitPerMinute: '120',
    dailyQuotaLimit: '10000',
    enableAllServices: true,
  });

  const [creditTarget, setCreditTarget] = useState<OrganizationDetail | null>(
    null,
  );
  const [creditForm, setCreditForm] = useState({
    type: 'TOPUP' as 'TOPUP' | 'BONUS' | 'REFUND' | 'ADJUSTMENT',
    amount: '5000',
    referenceId: '',
    description: 'Prepaid credit top-up approved by SecureDApp',
  });

  const loadAll = () => {
    api
      .adminListOrgs(statusFilter === 'ALL' ? undefined : statusFilter)
      .then(setOrgs);
    api.adminListServices().then(setServices);
  };

  useEffect(() => {
    loadAll();
  }, [statusFilter]);

  const handleApprove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!approveTarget) return;
    await api.adminApproveOrg(approveTarget.id, {
      initialCredits: Number(approveForm.initialCredits) || 0,
      rateLimitPerMinute: Number(approveForm.rateLimitPerMinute) || 120,
      dailyQuotaLimit: Number(approveForm.dailyQuotaLimit) || 10000,
      enableAllServices: approveForm.enableAllServices,
    });
    setFeedback(`Approved ${approveTarget.name} (ID ${approveTarget.id}).`);
    setApproveTarget(null);
    loadAll();
  };

  const handleReject = async (org: OrganizationDetail) => {
    const reason = window.prompt(`Rejection reason for ${org.name}:`);
    if (!reason) return;
    await api.adminRejectOrg(org.id, reason);
    setFeedback(`Rejected ${org.name}.`);
    loadAll();
  };

  const handleCreditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!creditTarget) return;
    await api.adminAdjustCredits(creditTarget.id, {
      type: creditForm.type,
      amount: Number(creditForm.amount),
      referenceId: creditForm.referenceId || undefined,
      description: creditForm.description,
    });
    setFeedback(
      `Credited ${creditForm.amount} cr (${creditForm.type}) to ${creditTarget.name}.`,
    );
    setCreditTarget(null);
    loadAll();
  };

  const handleServicePriceUpdate = async (
    svc: ServiceCatalogItem,
    nextCost: number,
  ) => {
    if (Number.isNaN(nextCost) || nextCost <= 0) return;
    await api.adminUpdateService(svc.code, { creditCost: nextCost });
    setFeedback(`Updated ${svc.code} credit cost to ${nextCost} cr.`);
    loadAll();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
            <ShieldAlert className="h-3.5 w-3.5" />
            Org ID 1 · SecureDApp Super Admin
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Platform Governance Console
          </h1>
          <p className="text-sm text-slate-500">
            Approve tenant organizations, top up main credit balances, enforce
            rate limits, and manage global service pricing.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab('orgs')}
            className={`rounded-lg px-3.5 py-2 ${
              tab === 'orgs'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Organizations ({orgs.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('services')}
            className={`rounded-lg px-3.5 py-2 ${
              tab === 'services'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Global Catalog ({services.length})
          </button>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          {feedback}
        </div>
      )}

      {tab === 'orgs' ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap gap-2">
            {['ALL', 'PENDING_APPROVAL', 'ACTIVE', 'REJECTED', 'SUSPENDED'].map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    statusFilter === st
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {st}
                </button>
              ),
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-2.5 font-semibold">ID</th>
                  <th className="pb-2.5 font-semibold">Organization</th>
                  <th className="pb-2.5 font-semibold">Status</th>
                  <th className="pb-2.5 font-semibold text-right">Balance</th>
                  <th className="pb-2.5 font-semibold text-right">Limits</th>
                  <th className="pb-2.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orgs.map((org) => (
                  <tr key={org.id} className="hover:bg-slate-50/70">
                    <td className="py-3 font-mono font-bold text-slate-700">
                      #{org.id}
                    </td>
                    <td className="py-3">
                      <div className="font-bold text-slate-900">{org.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {org.contactEmail} {org.gstin ? `· ${org.gstin}` : ''}
                      </div>
                    </td>
                    <td className="py-3">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          org.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700'
                            : org.status === 'PENDING_APPROVAL'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {org.status}
                      </span>
                    </td>
                    <td className="py-3 text-right font-mono font-semibold text-slate-900 tabular-nums">
                      {Number(org.creditBalance).toLocaleString()} cr
                    </td>
                    <td className="py-3 text-right font-mono text-slate-500 tabular-nums">
                      {org.rateLimitPerMinute} RPM /{' '}
                      {org.dailyQuotaLimit.toLocaleString()} d
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        {org.status === 'PENDING_APPROVAL' && (
                          <>
                            <button
                              type="button"
                              onClick={() => setApproveTarget(org)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 font-semibold text-white hover:bg-emerald-700"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleReject(org)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 font-semibold text-rose-600 hover:bg-rose-50"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => setCreditTarget(org)}
                          className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          <Coins className="h-3.5 w-3.5" />
                          Credits
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Sliders className="h-4 w-4 text-indigo-600" />
            Global Service Catalog Credit Pricing
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-2.5 font-semibold">Code</th>
                  <th className="pb-2.5 font-semibold">Name</th>
                  <th className="pb-2.5 font-semibold">Category</th>
                  <th className="pb-2.5 font-semibold text-right">
                    Credit Cost
                  </th>
                  <th className="pb-2.5 font-semibold text-right">
                    Default RPM
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {services.map((svc) => (
                  <tr key={svc.code}>
                    <td className="py-2.5 font-mono font-semibold text-slate-800">
                      {svc.code}
                    </td>
                    <td className="py-2.5 text-slate-700">{svc.name}</td>
                    <td className="py-2.5 font-mono text-slate-500">
                      {svc.category}
                    </td>
                    <td className="py-2.5 text-right">
                      <input
                        type="number"
                        step="0.25"
                        defaultValue={svc.creditCost}
                        onBlur={(e) => {
                          const val = parseFloat(e.target.value);
                          if (val !== svc.creditCost) {
                            handleServicePriceUpdate(svc, val);
                          }
                        }}
                        className="w-24 rounded-lg border border-slate-200 px-2 py-1 text-right font-mono font-semibold"
                      />
                    </td>
                    <td className="py-2.5 text-right font-mono text-slate-600">
                      {svc.defaultRateLimitPerMinute}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Approve Org Modal */}
      {approveTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleApprove}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <h2 className="text-lg font-bold text-slate-900">
              Approve {approveTarget.name}
            </h2>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700">
                  Initial Welcome Credits
                </label>
                <input
                  type="number"
                  value={approveForm.initialCredits}
                  onChange={(e) =>
                    setApproveForm({
                      ...approveForm,
                      initialCredits: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">
                    Org RPM Limit
                  </label>
                  <input
                    type="number"
                    value={approveForm.rateLimitPerMinute}
                    onChange={(e) =>
                      setApproveForm({
                        ...approveForm,
                        rateLimitPerMinute: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">
                    Daily Quota
                  </label>
                  <input
                    type="number"
                    value={approveForm.dailyQuotaLimit}
                    onChange={(e) =>
                      setApproveForm({
                        ...approveForm,
                        dailyQuotaLimit: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 pt-1 font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={approveForm.enableAllServices}
                  onChange={(e) =>
                    setApproveForm({
                      ...approveForm,
                      enableAllServices: e.target.checked,
                    })
                  }
                />
                Auto-activate all 22 TrustStack services for this org
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setApproveTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Confirm Approval
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Adjust Credits Modal */}
      {creditTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleCreditSubmit}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <h2 className="text-lg font-bold text-slate-900">
              Credit Balance Top-Up — {creditTarget.name}
            </h2>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Type</label>
                  <select
                    value={creditForm.type}
                    onChange={(e) =>
                      setCreditForm({
                        ...creditForm,
                        type: e.target.value as typeof creditForm.type,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="TOPUP">TOPUP</option>
                    <option value="BONUS">BONUS</option>
                    <option value="REFUND">REFUND</option>
                    <option value="ADJUSTMENT">ADJUSTMENT</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700">
                    Amount (Credits)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={creditForm.amount}
                    onChange={(e) =>
                      setCreditForm({ ...creditForm, amount: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700">
                  Reference ID (Invoice / UTR)
                </label>
                <input
                  value={creditForm.referenceId}
                  onChange={(e) =>
                    setCreditForm({
                      ...creditForm,
                      referenceId: e.target.value,
                    })
                  }
                  placeholder="INV-2026-001"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">
                  Description
                </label>
                <input
                  required
                  value={creditForm.description}
                  onChange={(e) =>
                    setCreditForm({
                      ...creditForm,
                      description: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreditTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Apply Credits
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
