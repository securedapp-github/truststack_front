import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  FileSignature,
  Fingerprint,
  KeyRound,
  Layers,
  Lock,
  MessageSquareCode,
  ScanText,
  Server,
  Shield,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { useAuth } from '@/context/AuthContext';

const HERO_SNIPPETS = [
  {
    id: 'ovse',
    label: 'OVSE · Aadhaar AVC',
    method: 'POST',
    path: '/api/v1/verify/kyc/ovse/verify-avc',
    request: `{
  "sessionId": "ovse_sess_91a8b2",
  "verifiableCredentialPayload": "eyJhbGciOiJFZERTQSJ9..."
}`,
    response: `{
  "success": true,
  "serviceCode": "KYC_OVSE",
  "creditsCharged": 2.5,
  "data": {
    "avcValid": true,
    "signatureAlgorithm": "EdDSA-Ed25519",
    "issuer": "UIDAI-OVSE-Authority",
    "claims": { "maskedAadhaar": "XXXX-XXXX-8912", "fullName": "Aadhaar AVC Holder" }
  }
}`,
  },
  {
    id: 'digilocker',
    label: 'DigiLocker · APAAR',
    method: 'POST',
    path: '/api/v1/verify/digilocker/education-apaar',
    request: `{
  "apaarId": "123456789012",
  "universityOrBoard": "Visvesvaraya Technological University",
  "degreeName": "B.E. Computer Science"
}`,
    response: `{
  "success": true,
  "serviceCode": "DIGILOCKER_EDUCATION_APAAR",
  "creditsCharged": 3.5,
  "data": {
    "verified": true,
    "academicBankOfCreditsStatus": "VERIFIED_NAD_ABC",
    "creditsEarned": 175
  }
}`,
  },
  {
    id: 'esign',
    label: 'Multi-party eSign',
    method: 'POST',
    path: '/api/v1/verify/esign/documents',
    request: `{
  "title": "Master Services Agreement",
  "sequentialSigning": true,
  "signers": [
    { "name": "Founder", "email": "founder@acme.in", "signingOrder": 1 },
    { "name": "Legal", "email": "legal@securedapp.in", "signingOrder": 2 }
  ]
}`,
    response: `{
  "success": true,
  "serviceCode": "ESIGN_MULTIPARTY",
  "creditsCharged": 5,
  "data": {
    "documentId": "es_doc_48a19c2f",
    "status": "IN_PROGRESS",
    "sequentialSigning": true
  }
}`,
  },
  {
    id: 'kyb',
    label: 'Business KYB',
    method: 'POST',
    path: '/api/v1/verify/kyb/gstin',
    request: `{
  "gstin": "29AABCU9603R1ZM"
}`,
    response: `{
  "success": true,
  "serviceCode": "KYB_BUSINESS",
  "creditsCharged": 4,
  "data": {
    "status": "ACTIVE",
    "constitutionOfBusiness": "Private Limited Company",
    "stateJurisdiction": "Karnataka"
  }
}`,
  },
];

const SUITE_CATEGORIES = [
  {
    id: 'KYC',
    title: 'Identity & KYC',
    icon: Fingerprint,
    accent: 'text-indigo-600 bg-indigo-50 border-indigo-200',
    description:
      'Individual identity, biometric face matching, bank validation, and RBI-aligned Video KYC.',
    services: [
      {
        name: 'Aadhaar Verification',
        code: 'KYC_AADHAAR',
        credits: '2.0 credits',
        detail: 'UIDAI OTP & offline demographic validation with masked Aadhaar output.',
      },
      {
        name: 'OVSE (Aadhaar App AVCs)',
        code: 'KYC_OVSE',
        credits: '2.5 credits',
        detail:
          'Verify user identity or Aadhaar Verifiable Credentials (AVCs) directly via the Aadhaar App.',
      },
      {
        name: 'PAN Verification',
        code: 'KYC_PAN',
        credits: '1.5 credits',
        detail: 'Real-time NSDL/ITD PAN check with name match & Aadhaar seeding status.',
      },
      {
        name: 'Bank Account & IFSC',
        code: 'KYC_BANK_IFSC',
        credits: '2.0 credits',
        detail: 'Penny-drop & penniless account verification plus RBI IFSC branch lookup.',
      },
      {
        name: 'Face Match Verification',
        code: 'KYC_FACE_MATCH',
        credits: '3.0 credits',
        detail: 'Match live selfie against Aadhaar or PAN photo with anti-spoof liveness.',
      },
      {
        name: 'Video KYC',
        code: 'KYC_VIDEO_KYC',
        credits: '15.0 credits',
        detail: 'Assisted live Video KYC room orchestration, recording & compliance sign-off.',
      },
    ],
  },
  {
    id: 'DIGILOCKER',
    title: 'DigiLocker Documents',
    icon: FileCheck2,
    accent: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    description:
      'Direct issuer-verified documents pulled cleanly through DigiLocker consent & registries.',
    services: [
      {
        name: 'Driving Licence',
        code: 'DIGILOCKER_DRIVING_LICENCE',
        credits: '2.5 credits',
        detail: 'Parivahan / DigiLocker DL validity, RTO & authorized vehicle classes.',
      },
      {
        name: 'Voter ID (EPIC)',
        code: 'DIGILOCKER_VOTER_ID',
        credits: '2.0 credits',
        detail: 'Election Commission of India EPIC lookup & constituency details.',
      },
      {
        name: 'Passport Documents',
        code: 'DIGILOCKER_PASSPORT',
        credits: '3.0 credits',
        detail: 'MEA Passport file number, MRZ & validity verification.',
      },
      {
        name: 'Birth Certificate',
        code: 'DIGILOCKER_BIRTH_CERT',
        credits: '2.5 credits',
        detail: 'Civil Registration System (CRS) municipal birth record verification.',
      },
      {
        name: 'Marriage Certificate',
        code: 'DIGILOCKER_MARRIAGE_CERT',
        credits: '2.5 credits',
        detail: 'State registrar marriage certificate authenticity check.',
      },
      {
        name: 'Ration Card',
        code: 'DIGILOCKER_RATION_CARD',
        credits: '2.0 credits',
        detail: 'NFSA / state ration card scheme type & family unit validation.',
      },
      {
        name: 'Education Degrees / APAAR ID',
        code: 'DIGILOCKER_EDUCATION_APAAR',
        credits: '3.5 credits',
        detail: 'NAD/ABC APAAR ID, university degrees, marksheets & academic credits.',
      },
      {
        name: 'Vehicle & Transport Documents',
        code: 'DIGILOCKER_VEHICLE_TRANSPORT',
        credits: '2.5 credits',
        detail: 'Vahan RC, motor insurance, fitness, permit & PUC verification.',
      },
      {
        name: 'Utility & Address Documents',
        code: 'DIGILOCKER_UTILITY_ADDRESS',
        credits: '2.0 credits',
        detail: 'Electricity, water & piped gas bills for consumer & address verification.',
      },
    ],
  },
  {
    id: 'KYB',
    title: 'Business KYC (KYB)',
    icon: Building2,
    accent: 'text-amber-600 bg-amber-50 border-amber-200',
    description:
      'Verify corporate entities, directors, GST compliance & MSME status in milliseconds.',
    services: [
      {
        name: 'GSTIN, CIN/MCA, Udyam & Comprehensive KYB',
        code: 'KYB_BUSINESS',
        credits: '4.0 credits',
        detail:
          'Verify GSTIN, MCA company/LLP records, director DINs, Udyam MSME & corporate PAN.',
      },
    ],
  },
  {
    id: 'OTP',
    title: 'Omnichannel OTP',
    icon: MessageSquareCode,
    accent: 'text-sky-600 bg-sky-50 border-sky-200',
    description:
      'Cryptographically hashed OTP challenges across SMS, pooled SMTP Email, and WhatsApp.',
    services: [
      {
        name: 'Mobile OTP',
        code: 'OTP_MOBILE',
        credits: '0.5 credits',
        detail: 'High-throughput SMS OTP dispatch with brute-force attempt lockout.',
      },
      {
        name: 'Email OTP',
        code: 'OTP_EMAIL',
        credits: '0.25 credits',
        detail: 'Pooled SMTP branded verification codes with configurable expiry.',
      },
      {
        name: 'WhatsApp OTP',
        code: 'OTP_WHATSAPP',
        credits: '0.75 credits',
        detail: 'WhatsApp Business template OTP delivery for instant user conversion.',
      },
    ],
  },
  {
    id: 'ESIGN',
    title: 'Document Signing',
    icon: FileSignature,
    accent: 'text-violet-600 bg-violet-50 border-violet-200',
    description:
      'Legally binding multi-party electronic signatures and CCA Aadhaar eSign.',
    services: [
      {
        name: 'eSign API (Multi-party Signing)',
        code: 'ESIGN_MULTIPARTY',
        credits: '5.0 credits',
        detail:
          'Sequential or parallel multi-party envelopes with automated SMTP signer invites.',
      },
      {
        name: 'Aadhaar eSign',
        code: 'ESIGN_AADHAAR',
        credits: '6.0 credits',
        detail: 'CCA-licensed ESP Aadhaar OTP eSign with DSC timestamping & audit hash.',
      },
    ],
  },
  {
    id: 'OCR',
    title: 'AI OCR API',
    icon: ScanText,
    accent: 'text-rose-600 bg-rose-50 border-rose-200',
    description:
      'High-accuracy structured extraction & tamper scoring across identity and utility documents.',
    services: [
      {
        name: 'OCR Document Extraction API',
        code: 'OCR_DOCUMENT',
        credits: '1.5 credits',
        detail:
          'Extract JSON fields from Aadhaar, PAN, Passport, DL, Voter ID, Cheque & Utility bills.',
      },
    ],
  },
];

export function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [activeSnippet, setActiveSnippet] = useState(HERO_SNIPPETS[0]);
  const [activeCategory, setActiveCategory] = useState<string>('ALL');

  const visibleSuites =
    activeCategory === 'ALL'
      ? SUITE_CATEGORIES
      : SUITE_CATEGORIES.filter((c) => c.id === activeCategory);

  const appTarget = isAuthenticated ? '/app/dashboard' : '/login';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <BrandLogo />
          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#suite" className="transition hover:text-slate-950">
              Verification Suite
            </a>
            <a href="#architecture" className="transition hover:text-slate-950">
              Enterprise Architecture
            </a>
            <a href="#pricing" className="transition hover:text-slate-950">
              Credit Schedule
            </a>
            <a
              href="https://truststack-be.securedapp.io/docs"
              target="_blank"
              rel="noreferrer"
              className="transition hover:text-slate-950"
            >
              API Docs
            </a>
          </nav>
          <div className="flex items-center gap-3">
            {!isAuthenticated && (
              <Link
                to="/login"
                className="hidden text-sm font-semibold text-slate-700 hover:text-indigo-600 sm:inline-block"
              >
                Sign in
              </Link>
            )}
            <Link
              to={appTarget}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/25 transition hover:bg-indigo-700"
            >
              <span>{isAuthenticated ? 'Go to Dashboard' : 'Open App'}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-obsidian text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, rgba(79,70,229,0.55), transparent 42%), radial-gradient(circle at 80% 10%, rgba(16,185,129,0.35), transparent 36%)',
          }}
        />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-24">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Unified Verification API Platform by Securedapp</span>
            </div>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Unified Identity &amp; Trust Infrastructure.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Integrate Aadhaar, OVSE Verifiable Credentials, PAN, Bank &amp; IFSC,
              Video KYC, 9 DigiLocker document rails, Business KYB, Omnichannel
              OTP, Multi-party &amp; Aadhaar eSign, and AI OCR behind one
              multi-tenant credit ledger and scoped API gateway.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to={appTarget}
                className="inline-flex items-center gap-2.5 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-indigo-50"
              >
                <span>
                  {isAuthenticated ? 'Open Console' : 'Open TrustStack'}
                </span>
                <ArrowRight className="h-4 w-4 text-indigo-600" />
              </Link>
              <a
                href="#suite"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/60 px-5 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
              >
                Explore 22 APIs
              </a>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-slate-800 pt-8">
              <div>
                <div className="text-2xl font-bold text-white tabular-nums">22+</div>
                <div className="mt-0.5 text-xs text-slate-400">
                  Verification Services
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-emerald-400 tabular-nums">
                  99.95%
                </div>
                <div className="mt-0.5 text-xs text-slate-400">
                  Uptime
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-indigo-400 tabular-nums">
                  Multi-Tenant
                </div>
                <div className="mt-0.5 text-xs text-slate-400">
                  Google SSO + Org RBAC
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Code Preview */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/90 shadow-2xl">
              <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-800 bg-slate-900/80 px-3 py-2.5">
                {HERO_SNIPPETS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveSnippet(s)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${activeSnippet.id === s.id
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                      }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <div className="border-b border-slate-800/80 px-4 py-2.5 font-mono text-xs text-slate-300">
                <span className="mr-2 rounded bg-emerald-500/20 px-1.5 py-0.5 font-semibold text-emerald-400">
                  {activeSnippet.method}
                </span>
                <span>{activeSnippet.path}</span>
              </div>
              <div className="space-y-4 p-4 font-mono text-xs leading-relaxed">
                <div>
                  <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Request Payload
                  </div>
                  <pre className="overflow-x-auto rounded-lg bg-slate-900/90 p-3 text-indigo-200">
                    {activeSnippet.request}
                  </pre>
                </div>
                <div>
                  <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Verified Response
                  </div>
                  <pre className="overflow-x-auto rounded-lg bg-slate-900/90 p-3 text-emerald-300">
                    {activeSnippet.response}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Complete Verification Suite */}
      <section id="suite" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Unified Verification Catalog
            </div>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Every India-Stack &amp; Enterprise Trust Rail
            </h2>
            <p className="mt-3 max-w-2xl text-slate-600">
              Activate only the services your organization needs. Each API call
              automatically validates org activation, enforces per-service rate
              limits, deducts atomic credits, and writes a masked audit log.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveCategory('ALL')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${activeCategory === 'ALL'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                }`}
            >
              All Pillars (6)
            </button>
            {SUITE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${activeCategory === cat.id
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                  }`}
              >
                {cat.title}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 space-y-12">
          {visibleSuites.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
              >
                <div className="flex flex-col gap-3 border-b border-slate-100 pb-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${pillar.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">
                        {pillar.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex w-fit items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                    {pillar.services.length}{' '}
                    {pillar.services.length === 1 ? 'Service' : 'Services'}
                  </span>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {pillar.services.map((svc) => (
                    <div
                      key={svc.code}
                      className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 transition hover:border-indigo-300 hover:bg-white hover:shadow-sm"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-semibold text-slate-900">
                            {svc.name}
                          </h4>
                          <span className="shrink-0 rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700 tabular-nums">
                            {svc.credits}
                          </span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-slate-600">
                          {svc.detail}
                        </p>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3">
                        <code className="font-mono text-[11px] text-slate-500">
                          {svc.code}
                        </code>
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Enterprise Architecture */}
      <section
        id="architecture"
        className="border-y border-slate-200 bg-white py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Multi-Tenant Governance
            </div>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Built for Regulated Teams, Scale &amp; Security
            </h2>
            <p className="mt-3 text-slate-600">
              From organisation onboarding and admin approvals to
              atomic credit ledgers.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Shield,
                title: 'Google SSO + Org Approval Flow',
                desc: 'Sign in with Google Workspace. New users enter organization details once; Platform admin reviews and activates tenants with custom limits.',
              },
              {
                icon: CreditCard,
                title: 'Atomic Credits Ledger & Main Balance',
                desc: 'Atomic transactions guarantee accurate balance deductions, automatic failure refunds, low-balance SMTP alerts & full ledger history.',
              },
              {
                icon: Layers,
                title: 'Org-Activated Service Controls',
                desc: 'Org Admins toggle individual services on/off and set per-service RPM & daily quotas without code deploys.',
              },
              {
                icon: Users,
                title: 'Multi-Admin Invitations & RBAC',
                desc: 'Invite fellow Org Admins, Developers, and Viewers via pooled SMTP links. Invited teammates auto-join on Google SSO.',
              },
              {
                icon: KeyRound,
                title: 'Scoped x-api-key & Rate Limiting',
                desc: 'Generate SHA-256 hashed server-to-server keys with X-RateLimit-Limit, Remaining, and Reset headers on every verification response.',
              },
              {
                icon: Server,
                title: 'Pooled MySQL, SMTP & Audit Trail',
                desc: 'Tuned mysql2 connection pooling, pooled Nodemailer SMTP, and masked PII verification logs inspectable in real time.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Credit Pricing Summary */}
      <section
        id="pricing"
        className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-obsidian to-indigo-950 p-8 text-white shadow-xl sm:p-12">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                <Zap className="h-3.5 w-3.5" />
                <span>Pay-As-You-Verify Credit Model</span>
              </div>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Transparent per-call credits across every verification rail
              </h2>
              <p className="mt-3 text-slate-300">
                Top up your organization main balance through SecureDApp billing,
                track consumption day-by-day, month-by-month, and per service
                type, and never pay for failed downstream provider calls.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to={appTarget}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-indigo-400"
                >
                  <Lock className="h-4 w-4" />
                  <span>
                    {isAuthenticated ? 'Open TrustStack Console' : 'Open TrustStack'}
                  </span>
                </Link>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-5">
              {[
                { label: 'Email / Mobile / WhatsApp OTP', price: '0.25 – 0.75 cr' },
                { label: 'PAN & Document OCR API', price: '1.50 cr' },
                { label: 'Aadhaar, Bank/IFSC & OVSE', price: '2.00 – 2.50 cr' },
                { label: 'DigiLocker Docs & APAAR', price: '2.00 – 3.50 cr' },
                { label: 'Business KYB & eSign', price: '4.00 – 6.00 cr' },
                { label: 'Assisted Video KYC', price: '15.00 cr' },
              ].map((row) => (
                <div
                  key={row.label}
                  className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur"
                >
                  <div className="text-xs text-slate-300">{row.label}</div>
                  <div className="mt-1 text-lg font-bold text-white tabular-nums">
                    {row.price}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <BrandLogo />
          <div className="text-xs text-slate-500">
            TrustStack by Securedapp · Unified Identity &amp; Trust Infrastructure
            · Contact:{' '}
            <a
              href="mailto:himanshu@securedapp.in"
              className="font-semibold text-indigo-600 hover:underline"
            >
              himanshu@securedapp.in
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
