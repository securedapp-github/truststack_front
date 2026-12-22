import type {
  ApiKeyRecord,
  AuthProfileResponse,
  BillingBalance,
  CreditLedgerEntry,
  OrganizationDetail,
  OrgInvitation,
  OrgMember,
  PaginatedResponse,
  ServiceCatalogItem,
  ServiceUsageStat,
  UsageTimelinePoint,
  UserRole,
  VerificationLogEntry,
} from '@/types/api';

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1';

const TOKEN_STORAGE_KEY = 'truststack_access_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export function getGoogleLoginUrl(): string {
  return `${API_BASE}/auth/google`;
}

export class ApiError extends Error {
  status: number;
  errorCode?: string;
  details?: unknown;

  constructor(
    message: string,
    status: number,
    errorCode?: string,
    details?: unknown,
  ) {
    super(message);
    this.status = status;
    this.errorCode = errorCode;
    this.details = details;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const text = await res.text();
  let json: Record<string, unknown> = {};
  if (text) {
    try {
      json = JSON.parse(text) as Record<string, unknown>;
    } catch {
      json = { message: text };
    }
  }

  if (!res.ok) {
    const rawMsg = json.message;
    const message = Array.isArray(rawMsg)
      ? rawMsg.join(', ')
      : (rawMsg as string) || `Request failed (${res.status})`;
    throw new ApiError(message, res.status, json.errorCode as string, json);
  }

  return json as T;
}

export const api = {
  // Auth
  me: () => request<AuthProfileResponse>('/auth/me'),
  devLogin: (email: string, fullName?: string) =>
    request<AuthProfileResponse>('/auth/dev-login', {
      method: 'POST',
      body: JSON.stringify({ email, fullName }),
    }),
  verifyGoogleIdToken: (idToken: string) =>
    request<AuthProfileResponse>('/auth/google/token', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    }),

  // Organizations
  onboardOrganization: (payload: Record<string, unknown>) =>
    request<{
      message: string;
      accessToken: string;
      organization: OrganizationDetail;
    }>('/organizations/onboard', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  acceptInvitation: (token: string) =>
    request<{
      message: string;
      accessToken: string;
      organization: OrganizationDetail;
    }>('/organizations/invitations/accept', {
      method: 'POST',
      body: JSON.stringify({ token }),
    }),
  getCurrentOrg: () => request<OrganizationDetail>('/organizations/current'),
  updateCurrentOrg: (payload: Record<string, unknown>) =>
    request<OrganizationDetail>('/organizations/current', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  listMembers: () => request<OrgMember[]>('/organizations/members'),
  updateMemberRole: (userId: number, role: UserRole) =>
    request<OrgMember>(`/organizations/members/${userId}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    }),
  removeMember: (userId: number) =>
    request<{ removed: boolean }>(`/organizations/members/${userId}`, {
      method: 'DELETE',
    }),
  inviteMember: (email: string, role: UserRole) =>
    request<OrgInvitation>('/organizations/invitations', {
      method: 'POST',
      body: JSON.stringify({ email, role }),
    }),
  listInvitations: () => request<OrgInvitation[]>('/organizations/invitations'),
  revokeInvitation: (id: number) =>
    request<OrgInvitation>(`/organizations/invitations/${id}`, {
      method: 'DELETE',
    }),
  listApiKeys: () => request<ApiKeyRecord[]>('/organizations/api-keys'),
  createApiKey: (payload: {
    name: string;
    scopes?: string[];
    rateLimitPerMinute?: number;
  }) =>
    request<ApiKeyRecord & { apiKey: string; warning: string }>(
      '/organizations/api-keys',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    ),
  revokeApiKey: (id: number) =>
    request<{ revoked: boolean }>(`/organizations/api-keys/${id}`, {
      method: 'DELETE',
    }),

  // Services Catalog
  listServices: () => request<ServiceCatalogItem[]>('/services'),
  toggleService: (
    serviceCode: string,
    payload: {
      isEnabled: boolean;
      customRateLimitPerMinute?: number;
      customDailyLimit?: number;
    },
  ) =>
    request<unknown>(`/services/${serviceCode}/activation`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  // Billing, Ledger & Usage
  getBalance: () => request<BillingBalance>('/billing/balance'),
  getLedger: (page = 1, limit = 20, serviceCode?: string) => {
    const qs = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    if (serviceCode) qs.set('serviceCode', serviceCode);
    return request<PaginatedResponse<CreditLedgerEntry>>(
      `/billing/ledger?${qs.toString()}`,
    );
  },
  getUsageByService: () =>
    request<ServiceUsageStat[]>('/billing/usage-by-service'),
  getUsageTimeline: (granularity: 'day' | 'month') =>
    request<{ granularity: 'day' | 'month'; points: UsageTimelinePoint[] }>(
      `/billing/usage-timeline?granularity=${granularity}`,
    ),
  getVerificationLogs: (page = 1, limit = 20, serviceCode?: string) => {
    const qs = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    if (serviceCode) qs.set('serviceCode', serviceCode);
    return request<PaginatedResponse<VerificationLogEntry>>(
      `/billing/logs?${qs.toString()}`,
    );
  },

  // Verification execution (Playground)
  executeVerification: (endpoint: string, body: Record<string, unknown>) =>
    request<Record<string, unknown>>(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  // Super Admin (Org ID 1)
  adminListOrgs: (status?: string) =>
    request<OrganizationDetail[]>(
      `/admin/organizations${status ? `?status=${status}` : ''}`,
    ),
  adminApproveOrg: (
    id: number,
    payload: {
      initialCredits?: number;
      rateLimitPerMinute?: number;
      dailyQuotaLimit?: number;
      enableAllServices?: boolean;
    },
  ) =>
    request<OrganizationDetail>(`/admin/organizations/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminRejectOrg: (id: number, reason: string) =>
    request<OrganizationDetail>(`/admin/organizations/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),
  adminUpdateOrgStatus: (id: number, status: string, reason?: string) =>
    request<OrganizationDetail>(`/admin/organizations/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, reason }),
    }),
  adminUpdateOrgLimits: (
    id: number,
    payload: {
      rateLimitPerMinute?: number;
      dailyQuotaLimit?: number;
      lowBalanceThreshold?: number;
    },
  ) =>
    request<OrganizationDetail>(`/admin/organizations/${id}/limits`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  adminAdjustCredits: (
    id: number,
    payload: {
      type: 'TOPUP' | 'BONUS' | 'REFUND' | 'ADJUSTMENT';
      amount: number;
      referenceId?: string;
      description: string;
    },
  ) =>
    request<unknown>(`/admin/organizations/${id}/credits`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminListServices: () => request<ServiceCatalogItem[]>('/admin/services'),
  adminUpdateService: (
    code: string,
    payload: {
      creditCost?: number;
      defaultRateLimitPerMinute?: number;
      isActive?: boolean;
    },
  ) =>
    request<ServiceCatalogItem>(`/admin/services/${code}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  adminAnalytics: () =>
    request<{
      organizationsByStatus: Array<{
        status: string;
        count: string;
        totalBalance: string;
      }>;
      serviceUsageBreakdown: Array<{
        serviceCode: string;
        category: string;
        totalCalls: string;
        creditsConsumed: string;
      }>;
    }>('/admin/analytics'),

  // Health
  getDbHealth: () =>
    request<{
      status: string;
      latencyMs: number;
      pool: Record<string, number | null>;
    }>('/health/db'),
  getSmtpHealth: () =>
    request<{ enabled: boolean; healthy: boolean; detail: string }>(
      '/health/smtp',
    ),
};
