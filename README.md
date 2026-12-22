# TrustStack by Securedapp — Frontend Portal

**Unified Identity & Trust Infrastructure Console**

## Stack
- **React 19 + TypeScript + Vite 6**
- **Tailwind CSS v3**
- **React Router v7**
- **Lucide Icons**

## Quick Start

```bash
cd /Users/himanshugautam/Downloads/securedapp/truststack/front

# 1. Install dependencies
npm install

# 2. Configure API endpoint (defaults to http://localhost:4000/api/v1)
cp .env.example .env

# 3. Start development server on http://localhost:3000
npm run dev

# 4. Production build
npm run build
```

## Included Flows & Pages
- `/` — Public Landing Page showcasing all 22 TrustStack services (KYC, OVSE, DigiLocker, KYB, OTP, eSign, OCR), architecture, credit pricing & **Open App** CTA.
- `/login` & `/auth/callback` — Google SSO login (+ Developer Sandbox login panel for local testing).
- `/onboarding` — First-time organization registration (or invitation token acceptance) when user has no organization.
- `/pending-approval` — Waiting screen until Org ID `1` (`SecureDApp`) approves the organization.
- `/app/dashboard` — Main credit balance, Day / Month interactive usage chart, Service-wise consumption & recent ledger.
- `/app/verify` — Interactive API Playground to test activated services live.
- `/app/services` — Activate/deactivate services, configure custom RPM/daily limits, and inspect API endpoint specs & sample JSON payloads.
- `/app/credits` — Main balance, low-balance threshold, plan quotas, and paginated Credit Ledger.
- `/app/audit-logs` — Paginated verification audit logs with masked PII & JSON inspector modal.
- `/app/users` — Manage members, roles (`ORG_ADMIN`, `DEVELOPER`, `VIEWER`), and send SMTP team/admin invitations.
- `/app/api-keys` — Generate scoped `x-api-key` credentials and revoke keys.
- `/app/settings` — Edit organization profile & check live MySQL pool + SMTP readiness.
- `/app/super-admin` — Exclusive to Org ID `1` (`SecureDApp` / `himanshu@securedapp.in`) for approving organizations, topping up credits, and editing global service pricing.
