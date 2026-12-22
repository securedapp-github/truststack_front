import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Info,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  CATEGORY_BADGE_CLASSES,
  CATEGORY_LABELS,
  SERVICE_ENDPOINT_META,
} from '@/data/catalogMeta';
import { api } from '@/lib/api';
import type { ServiceCatalogItem, ServiceCategory } from '@/types/api';

const CATEGORIES: Array<'ALL' | ServiceCategory> = [
  'ALL',
  'KYC',
  'DIGILOCKER',
  'KYB',
  'OTP',
  'ESIGN',
  'OCR',
];

export function ServicesPage() {
  const [services, setServices] = useState<ServiceCatalogItem[]>([]);
  const [category, setCategory] = useState<'ALL' | ServiceCategory>('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [togglingCode, setTogglingCode] = useState<string | null>(null);
  const [selectedService, setSelectedService] =
    useState<ServiceCatalogItem | null>(null);
  const [customRpm, setCustomRpm] = useState('');
  const [customDaily, setCustomDaily] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadServices = () => {
    api
      .listServices()
      .then(setServices)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadServices();
  }, []);

  const filtered = useMemo(() => {
    return services.filter((s) => {
      if (category !== 'ALL' && s.category !== category) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [services, category, search]);

  const handleToggle = async (svc: ServiceCatalogItem, nextEnabled: boolean) => {
    setTogglingCode(svc.code);
    setFeedback(null);
    try {
      await api.toggleService(svc.code, { isEnabled: nextEnabled });
      setServices((prev) =>
        prev.map((item) =>
          item.code === svc.code
            ? {
                ...item,
                orgActivation: {
                  ...item.orgActivation!,
                  isEnabled: nextEnabled,
                },
              }
            : item,
        ),
      );
      setFeedback(
        `${svc.name} ${nextEnabled ? 'activated' : 'deactivated'} for your organization.`,
      );
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Unable to update service state.',
      );
    } finally {
      setTogglingCode(null);
    }
  };

  const openDetails = (svc: ServiceCatalogItem) => {
    setSelectedService(svc);
    setCustomRpm(
      svc.orgActivation?.customRateLimitPerMinute
        ? String(svc.orgActivation.customRateLimitPerMinute)
        : '',
    );
    setCustomDaily(
      svc.orgActivation?.customDailyLimit
        ? String(svc.orgActivation.customDailyLimit)
        : '',
    );
  };

  const handleSaveCustomLimits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService) return;
    await api.toggleService(selectedService.code, {
      isEnabled: selectedService.orgActivation?.isEnabled ?? true,
      customRateLimitPerMinute: customRpm ? Number(customRpm) : undefined,
      customDailyLimit: customDaily ? Number(customDaily) : undefined,
    });
    loadServices();
    setSelectedService(null);
  };

  const meta = selectedService
    ? SERVICE_ENDPOINT_META[selectedService.code]
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Manage Services &amp; Specifications
          </h1>
          <p className="text-sm text-slate-500">
            Activate TrustStack verification rails for your organization, view
            credit pricing, API contracts, and per-service rate limits.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search service or code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-medium text-indigo-800">
          {feedback}
        </div>
      )}

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              category === cat
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {cat === 'ALL' ? `All (${services.length})` : CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((svc) => {
            const enabled = svc.orgActivation?.isEnabled ?? false;
            return (
              <div
                key={svc.code}
                className={`flex flex-col justify-between rounded-2xl border p-5 shadow-sm transition ${
                  enabled
                    ? 'border-indigo-200 bg-white'
                    : 'border-slate-200 bg-white/80'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                        CATEGORY_BADGE_CLASSES[svc.category]
                      }`}
                    >
                      {svc.category}
                    </span>
                    <button
                      type="button"
                      disabled={togglingCode === svc.code}
                      onClick={() => handleToggle(svc, !enabled)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                        enabled ? 'bg-indigo-600' : 'bg-slate-200'
                      }`}
                      title={enabled ? 'Deactivate service' : 'Activate service'}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                          enabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  <h3 className="mt-3 text-base font-bold text-slate-900">
                    {svc.name}
                  </h3>
                  <code className="mt-0.5 block font-mono text-[11px] text-slate-500">
                    {svc.code}
                  </code>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                    {svc.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
                  <div className="text-xs">
                    <span className="font-bold text-slate-900 tabular-nums">
                      {svc.creditCost} cr
                    </span>
                    <span className="text-slate-400"> / call · </span>
                    <span className="text-slate-500 tabular-nums">
                      {svc.orgActivation?.customRateLimitPerMinute ??
                        svc.defaultRateLimitPerMinute}{' '}
                      RPM
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openDetails(svc)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Info className="h-3.5 w-3.5 text-indigo-600" />
                    Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Service Details & Custom Limits Modal */}
      {selectedService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span
                  className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                    CATEGORY_BADGE_CLASSES[selectedService.category]
                  }`}
                >
                  {selectedService.category}
                </span>
                <h2 className="mt-2 text-xl font-bold text-slate-900">
                  {selectedService.name}
                </h2>
                <code className="font-mono text-xs text-slate-500">
                  {selectedService.code}
                </code>
              </div>
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              <p className="text-sm text-slate-600">
                {selectedService.description}
              </p>

              <div className="grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-4 text-xs">
                <div>
                  <div className="text-slate-500">Credit Cost</div>
                  <div className="mt-1 text-base font-bold text-slate-900 tabular-nums">
                    {selectedService.creditCost} credits
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Default Rate Limit</div>
                  <div className="mt-1 text-base font-bold text-slate-900 tabular-nums">
                    {selectedService.defaultRateLimitPerMinute} req/min
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Org Status</div>
                  <div
                    className={`mt-1 text-base font-bold ${
                      selectedService.orgActivation?.isEnabled
                        ? 'text-emerald-600'
                        : 'text-slate-500'
                    }`}
                  >
                    {selectedService.orgActivation?.isEnabled
                      ? 'Activated'
                      : 'Disabled'}
                  </div>
                </div>
              </div>

              {meta && (
                <div className="space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Capabilities
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {meta.highlights.map((h) => (
                      <span
                        key={h}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {h}
                      </span>
                    ))}
                  </div>

                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500 pt-2">
                    API Endpoint &amp; Request Sample
                  </div>
                  <div className="rounded-xl bg-slate-950 p-4 font-mono text-xs text-slate-200">
                    <div className="mb-2 text-emerald-400">
                      {meta.method} /api/v1{meta.endpoint}
                    </div>
                    <pre className="overflow-x-auto text-indigo-200">
                      {JSON.stringify(meta.samplePayload, null, 2)}
                    </pre>
                  </div>
                </div>
              )}

              <form
                onSubmit={handleSaveCustomLimits}
                className="rounded-xl border border-slate-200 p-4 space-y-3"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                  <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
                  Organization Quota Overrides (Optional)
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs text-slate-600">
                      Custom RPM Limit
                    </label>
                    <input
                      type="number"
                      min={1}
                      placeholder={String(
                        selectedService.defaultRateLimitPerMinute,
                      )}
                      value={customRpm}
                      onChange={(e) => setCustomRpm(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600">
                      Custom Daily Limit
                    </label>
                    <input
                      type="number"
                      min={1}
                      placeholder="Org Default"
                      value={customDaily}
                      onChange={(e) => setCustomDaily(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedService(null)}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    Save Overrides
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
