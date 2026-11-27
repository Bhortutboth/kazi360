/**
 * Security Rules Verification Suite Specification for KAZI360
 * Covers the Dirty Dozen adversarial payloads against firestore.rules.
 */

export interface DirtyDozenScenario {
  id: string;
  collection: string;
  operation: 'create' | 'update' | 'get' | 'list';
  payload: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
  enforcedByRule: string;
}

export const DIRTY_DOZEN_TESTS: DirtyDozenScenario[] = [
  {
    id: 'DD-01-self-admin-create',
    collection: 'users',
    operation: 'create',
    payload: { uid: 'attacker', email: 'a@example.com', displayName: 'Attacker', role: 'admin' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidUserAccount enforces role in ["professional", "employer"] on user create',
  },
  {
    id: 'DD-02-role-escalation-update',
    collection: 'users',
    operation: 'update',
    payload: { role: 'admin' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'users update affectedKeys().hasOnly(["displayName", "organizationName", "updatedAt"]) for non-admins',
  },
  {
    id: 'DD-03-cross-tenant-profile-write',
    collection: 'profiles',
    operation: 'update',
    payload: { headline: 'Hacked Headline' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'profiles update requires existing().userId == request.auth.uid || isAdmin()',
  },
  {
    id: 'DD-04-private-credential-read',
    collection: 'credentials',
    operation: 'get',
    payload: {},
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'credentials read requires existing().userId == request.auth.uid || isAdmin()',
  },
  {
    id: 'DD-05-forged-verification-status',
    collection: 'credentials',
    operation: 'create',
    payload: { verificationStatus: 'verified', sourceProvenance: 'EXTERNALLY_VERIFIED' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'non-admin credential create locks verificationStatus to pending/evidence_provided/needs_review',
  },
  {
    id: 'DD-06-shadow-field-injection',
    collection: 'profiles',
    operation: 'update',
    payload: { headline: 'Dev', isExternallyCertified: true },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidProfile checks keys().hasOnly(...) and update checks affectedKeys().hasOnly(...)',
  },
  {
    id: 'DD-07-id-poisoning',
    collection: 'skills',
    operation: 'create',
    payload: { docId: '../invalid_id_over_128_chars_' + 'a'.repeat(200) },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidId(skillId) requires <= 128 chars matching ^[a-zA-Z0-9_\\-]+$',
  },
  {
    id: 'DD-08-unverified-email-admin-spoof',
    collection: 'verificationRequests',
    operation: 'update',
    payload: { status: 'verified' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isAdmin() mandates request.auth.token.email_verified == true',
  },
  {
    id: 'DD-09-client-timestamp-tampering',
    collection: 'invoices',
    operation: 'create',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'incoming().createdAt == request.time && incoming().updatedAt == request.time',
  },
  {
    id: 'DD-10-owner-reassignment',
    collection: 'invoices',
    operation: 'update',
    payload: { userId: 'victim_uid' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'incoming().userId == existing().userId and affectedKeys().hasOnly(...) excludes userId',
  },
  {
    id: 'DD-11-terminal-state-bypass',
    collection: 'verificationRequests',
    operation: 'update',
    payload: { status: 'pending' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'terminal status verified/rejected locked against non-admin updates',
  },
  {
    id: 'DD-12-blanket-pii-scrape',
    collection: 'references',
    operation: 'list',
    payload: {},
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'references allow list enforces resource.data.userId == request.auth.uid || isAdmin()',
  },
];
