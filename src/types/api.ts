export type UserRole = 'SUPER_ADMIN' | 'ORG_ADMIN' | 'DEVELOPER' | 'VIEWER';
export type OrganizationStatus =
  | 'PENDING_APPROVAL'
  | 'ACTIVE'
  | 'REJECTED'
  | 'SUSPENDED';
export type ServiceCategory =
  | 'KYC'
  | 'DIGILOCKER'
  | 'KYB'
  | 'OTP'
  | 'ESIGN'
  | 'OCR';

export interface AuthUser {
  id: number;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  role: UserRole;
  organizationId: number | null;
  isSuperAdmin: boolean;
}

export interface OrganizationSummary {
  id: number;
  name: string;
  slug: string;
  status: OrganizationStatus;
  isSuperAdminOrg: boolean;
  creditBalance: number;
}

export interface OrganizationDetail extends OrganizationSummary {
  legalName: string | null;
  domain: string | null;
  gstin: string | null;
  pan: string | null;
  cin: string | null;
  industry: string | null;
  contactEmail: string;
  contactPhone: string | null;
  address: string | null;
  website: string | null;
  lowBalanceThreshold: number;
  rateLimitPerMinute: number;
  dailyQuotaLimit: number;
  approvedAt: string | null;
  rejectionReason: string | null;
  createdAt: string;
}

export interface AuthProfileResponse {
  user: AuthUser;
  organization: OrganizationSummary | null;
  needsOrgOnboarding: boolean;
  accessToken?: string;
}

export interface ServiceCatalogItem {
  id: number;
  code: string;
  name: string;
  category: ServiceCategory;
  description: string;
  creditCost: number;
  defaultRateLimitPerMinute: number;
  isActive?: boolean;
  orgActivation?: {
    isEnabled: boolean;
    customRateLimitPerMinute: number | null;
    customDailyLimit: number | null;
    activatedAt: string | null;
  };
}

export interface BillingBalance {
  organizationId: number;
  organizationName: string;
  mainBalance: number;
  lowBalanceThreshold: number;
  totalCredited: number;
  totalConsumed: number;
}

export interface CreditLedgerEntry {
  id: number;
  organizationId: number;
  type: 'TOPUP' | 'DEDUCTION' | 'REFUND' | 'ADJUSTMENT' | 'BONUS';
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  serviceCode: string | null;
  referenceId: string | null;
  description: string;
  createdAt: string;
}

export interface ServiceUsageStat {
  serviceCode: string;
  category: ServiceCategory;
  totalCalls: number;
  successfulCalls: number;
  failedCalls: number;
  creditsUsed: number;
  avgLatencyMs: number;
}

export interface UsageTimelinePoint {
  period: string;
  totalCalls: number;
  successfulCalls: number;
  failedCalls: number;
  creditsUsed: number;
}

export interface VerificationLogEntry {
  id: number;
  requestId: string;
  organizationId: number;
  userId: number | null;
  apiKeyId: number | null;
  serviceCode: string;
  category: ServiceCategory;
  endpoint: string;
  status: 'INITIATED' | 'SUCCESS' | 'FAILED' | 'PENDING';
  creditsCharged: number;
  httpStatus: number;
  latencyMs: number;
  requestSummary: Record<string, unknown> | null;
  responseSummary: Record<string, unknown> | null;
  errorMessage: string | null;
  ipAddress: string | null;
  createdAt: string;
}

export interface OrgMember {
  id: number;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  role: UserRole;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface OrgInvitation {
  id: number;
  email: string;
  role: UserRole;
  token: string;
  status: 'PENDING' | 'ACCEPTED' | 'REVOKED' | 'EXPIRED';
  expiresAt: string;
  createdAt: string;
}

export interface ApiKeyRecord {
  id: number;
  name: string;
  keyPrefix: string;
  isActive: boolean;
  scopes: string[] | null;
  rateLimitPerMinute: number | null;
  lastUsedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
