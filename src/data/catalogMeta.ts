import type { ServiceCategory } from '@/types/api';

export interface ServiceActionMeta {
  id: string;
  label: string;
  endpoint: string;
  method: 'POST' | 'GET';
  samplePayload: Record<string, unknown>;
}

export interface ServiceEndpointMeta {
  code: string;
  endpoint: string;
  method: 'POST' | 'GET';
  samplePayload: Record<string, unknown>;
  highlights: string[];
  actions?: ServiceActionMeta[];
}

export const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  KYC: 'Identity & KYC',
  DIGILOCKER: 'DigiLocker Documents',
  KYB: 'Business KYC (KYB)',
  OTP: 'Omnichannel OTP',
  ESIGN: 'Document Signing',
  OCR: 'Document OCR',
};

export const CATEGORY_BADGE_CLASSES: Record<ServiceCategory, string> = {
  KYC: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  DIGILOCKER: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  KYB: 'bg-amber-50 text-amber-700 border-amber-200',
  OTP: 'bg-sky-50 text-sky-700 border-sky-200',
  ESIGN: 'bg-violet-50 text-violet-700 border-violet-200',
  OCR: 'bg-rose-50 text-rose-700 border-rose-200',
};

export const SERVICE_ENDPOINT_META: Record<string, ServiceEndpointMeta> = {
  KYC_AADHAAR: {
    code: 'KYC_AADHAAR',
    endpoint: '/verify/kyc/aadhaar/validate',
    method: 'POST',
    samplePayload: { aadhaarNumber: '123456789012' },
    highlights: ['UIDAI OTP & eKYC', 'Masked Aadhaar output', 'Age band & state check'],
  },
  KYC_OVSE: {
    code: 'KYC_OVSE',
    endpoint: '/verify/kyc/ovse/verify-avc',
    method: 'POST',
    samplePayload: {
      verifiableCredentialPayload: 'eyJhbGciOiJFZERTQSJ9.avc_payload_demo',
      sessionId: 'ovse_sess_demo_01',
    },
    highlights: ['Aadhaar App Verifiable Credentials', 'Ed25519 signature verification', 'Zero raw Aadhaar storage'],
  },
  KYC_PAN: {
    code: 'KYC_PAN',
    endpoint: '/verify/kyc/pan/verify',
    method: 'POST',
    samplePayload: {
      pan: 'ABCDE1234F',
      nameAsPerPan: 'Himanshu Gautam',
      includeAadhaarSeedingStatus: true,
    },
    highlights: ['NSDL/ITD real-time check', 'Aadhaar seeding status', 'Name match score'],
  },
  KYC_BANK_IFSC: {
    code: 'KYC_BANK_IFSC',
    endpoint: '/verify/kyc/bank/verify-account',
    method: 'POST',
    samplePayload: {
      accountNumber: '123456789012',
      ifsc: 'HDFC0000123',
      accountHolderName: 'Himanshu Gautam',
      pennyDrop: false,
    },
    highlights: ['Penny-drop & Penniless modes', 'IFSC branch validation', 'Beneficiary name match'],
  },
  KYC_FACE_MATCH: {
    code: 'KYC_FACE_MATCH',
    endpoint: '/verify/kyc/face-match/verify',
    method: 'POST',
    samplePayload: {
      selfieImage: 'data:image/jpeg;base64,/9j/selfie_demo',
      documentImage: 'data:image/jpeg;base64,/9j/aadhaar_photo_demo',
      referenceDocumentType: 'AADHAAR',
      checkLiveness: true,
    },
    highlights: ['Selfie vs Aadhaar/PAN photo', 'Anti-spoof liveness score', 'Sub-second inference'],
  },
  KYC_VIDEO_KYC: {
    code: 'KYC_VIDEO_KYC',
    endpoint: '/verify/kyc/video-kyc/sessions',
    method: 'POST',
    samplePayload: {
      applicantName: 'Aarav Sharma',
      applicantEmail: 'aarav@example.com',
      applicantPhone: '+919876543210',
    },
    highlights: ['RBI-compliant V-CIP room', 'Agent review & remarks', 'Recorded audit trail'],
  },
  DIGILOCKER_DRIVING_LICENCE: {
    code: 'DIGILOCKER_DRIVING_LICENCE',
    endpoint: '/verify/digilocker/driving-licence',
    method: 'POST',
    samplePayload: { dlNumber: 'KA0120180012345', dateOfBirth: '1995-05-15' },
    highlights: ['Parivahan & DigiLocker pull', 'Vehicle class list', 'Expiry & RTO metadata'],
  },
  DIGILOCKER_VOTER_ID: {
    code: 'DIGILOCKER_VOTER_ID',
    endpoint: '/verify/digilocker/voter-id',
    method: 'POST',
    samplePayload: { epicNumber: 'ABC1234567', state: 'Karnataka' },
    highlights: ['ECI EPIC lookup', 'Constituency & polling booth', 'Instant verification'],
  },
  DIGILOCKER_PASSPORT: {
    code: 'DIGILOCKER_PASSPORT',
    endpoint: '/verify/digilocker/passport',
    method: 'POST',
    samplePayload: { fileNumber: 'BN1061234567890', dateOfBirth: '1995-05-15' },
    highlights: ['MEA Passport record', 'Dispatch & validity status', 'MRZ alignment'],
  },
  DIGILOCKER_BIRTH_CERT: {
    code: 'DIGILOCKER_BIRTH_CERT',
    endpoint: '/verify/digilocker/birth-certificate',
    method: 'POST',
    samplePayload: {
      registrationNumber: 'BC-BLR-2001-009182',
      state: 'Karnataka',
    },
    highlights: ['CRS municipal registry', 'DOB & registrar verification', 'Tamper-proof issuer sign'],
  },
  DIGILOCKER_MARRIAGE_CERT: {
    code: 'DIGILOCKER_MARRIAGE_CERT',
    endpoint: '/verify/digilocker/marriage-certificate',
    method: 'POST',
    samplePayload: {
      certificateNumber: 'MC-KA-2023-44120',
      state: 'Karnataka',
    },
    highlights: ['State registrar lookup', 'Registration date check', 'Legal proof status'],
  },
  DIGILOCKER_RATION_CARD: {
    code: 'DIGILOCKER_RATION_CARD',
    endpoint: '/verify/digilocker/ration-card',
    method: 'POST',
    samplePayload: { rationCardNumber: '291234567890', state: 'Karnataka' },
    highlights: ['NFSA state database', 'Scheme & family count', 'Head of family validation'],
  },
  DIGILOCKER_EDUCATION_APAAR: {
    code: 'DIGILOCKER_EDUCATION_APAAR',
    endpoint: '/verify/digilocker/education-apaar',
    method: 'POST',
    samplePayload: {
      apaarId: '123456789012',
      universityOrBoard: 'Visvesvaraya Technological University',
      degreeName: 'B.E. Computer Science',
      passingYear: '2021',
    },
    highlights: ['APAAR / ABC ID lookup', 'NAD university degrees', 'Academic credits verified'],
  },
  DIGILOCKER_VEHICLE_TRANSPORT: {
    code: 'DIGILOCKER_VEHICLE_TRANSPORT',
    endpoint: '/verify/digilocker/vehicle-transport',
    method: 'POST',
    samplePayload: { registrationNumber: 'KA01AB1234', documentType: 'RC' },
    highlights: ['Vahan RC, Insurance, PUC', 'Fitness & Permit status', 'Fuel & OEM metadata'],
  },
  DIGILOCKER_UTILITY_ADDRESS: {
    code: 'DIGILOCKER_UTILITY_ADDRESS',
    endpoint: '/verify/digilocker/utility-address',
    method: 'POST',
    samplePayload: {
      utilityType: 'ELECTRICITY',
      providerCode: 'BESCOM',
      consumerNumber: '9876543210',
      state: 'Karnataka',
    },
    highlights: ['Electricity / Water / Gas', 'Consumer & address match', 'Active connection check'],
  },
  KYB_BUSINESS: {
    code: 'KYB_BUSINESS',
    endpoint: '/verify/kyb/gstin',
    method: 'POST',
    samplePayload: { gstin: '29AABCU9603R1ZM' },
    highlights: ['GSTIN, CIN/MCA, Udyam', 'Director DIN & status', 'Comprehensive KYB risk'],
  },
  OTP_MOBILE: {
    code: 'OTP_MOBILE',
    endpoint: '/verify/otp/mobile/send',
    method: 'POST',
    samplePayload: { phoneNumber: '+919876543210', expiryMinutes: 5 },
    highlights: ['Carrier-grade SMS OTP', 'Hashed challenge store', 'Brute-force lockout'],
    actions: [
      {
        id: 'send',
        label: 'Send Mobile OTP',
        endpoint: '/verify/otp/mobile/send',
        method: 'POST',
        samplePayload: { phoneNumber: '+919876543210', expiryMinutes: 5 },
      },
      {
        id: 'verify',
        label: 'Verify Mobile OTP',
        endpoint: '/verify/otp/mobile/verify',
        method: 'POST',
        samplePayload: { challengeId: 'otp_ch_paste_here', otp: '123456' },
      },
    ],
  },
  OTP_EMAIL: {
    code: 'OTP_EMAIL',
    endpoint: '/verify/otp/email/send',
    method: 'POST',
    samplePayload: { email: 'user@company.in', expiryMinutes: 10 },
    highlights: ['Pooled SMTP delivery', 'Branded TrustStack mail', 'Attempt rate protection'],
    actions: [
      {
        id: 'send',
        label: 'Send Email OTP',
        endpoint: '/verify/otp/email/send',
        method: 'POST',
        samplePayload: { email: 'user@company.in', expiryMinutes: 10 },
      },
      {
        id: 'verify',
        label: 'Verify Email OTP',
        endpoint: '/verify/otp/email/verify',
        method: 'POST',
        samplePayload: { challengeId: 'otp_ch_paste_here', otp: '123456' },
      },
    ],
  },
  OTP_WHATSAPP: {
    code: 'OTP_WHATSAPP',
    endpoint: '/verify/otp/whatsapp/send',
    method: 'POST',
    samplePayload: { whatsappNumber: '+919876543210', expiryMinutes: 5 },
    highlights: ['WhatsApp Business API', 'High conversion fallback', 'Cryptographic OTP hash'],
    actions: [
      {
        id: 'send',
        label: 'Send WhatsApp OTP',
        endpoint: '/verify/otp/whatsapp/send',
        method: 'POST',
        samplePayload: { whatsappNumber: '+919876543210', expiryMinutes: 5 },
      },
      {
        id: 'verify',
        label: 'Verify WhatsApp OTP',
        endpoint: '/verify/otp/whatsapp/verify',
        method: 'POST',
        samplePayload: { challengeId: 'otp_ch_paste_here', otp: '123456' },
      },
    ],
  },
  ESIGN_MULTIPARTY: {
    code: 'ESIGN_MULTIPARTY',
    endpoint: '/verify/esign/documents',
    method: 'POST',
    samplePayload: {
      title: 'Master Services Agreement',
      documentHashOrBase64:
        'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      sequentialSigning: true,
      signers: [
        { name: 'Signer One', email: 'signer1@company.in', signingOrder: 1 },
        { name: 'Signer Two', email: 'signer2@company.in', signingOrder: 2 },
      ],
    },
    highlights: ['Sequential or parallel order', 'Auto SMTP signer invites', 'SHA-256 signature audit'],
  },
  ESIGN_AADHAAR: {
    code: 'ESIGN_AADHAAR',
    endpoint: '/verify/esign/aadhaar/initiate',
    method: 'POST',
    samplePayload: {
      title: 'Sanction Letter',
      documentHashOrBase64:
        'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      signerName: 'Aarav Sharma',
      signerEmail: 'aarav@example.com',
      aadhaarNumber: '123456789012',
    },
    highlights: ['CCA ESP Aadhaar eSign', 'DSC certificate serial', 'IT Act compliant'],
  },
  OCR_DOCUMENT: {
    code: 'OCR_DOCUMENT',
    endpoint: '/verify/ocr/extract',
    method: 'POST',
    samplePayload: {
      documentType: 'PAN',
      documentImageOrUrl: 'data:image/jpeg;base64,/9j/pan_card_demo',
    },
    highlights: ['PAN, Aadhaar, Passport, Cheque', 'Blur & tamper detection', 'Structured JSON fields'],
  },
};
