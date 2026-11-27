# KAZI360 Firestore Security Specification

## 1. Data Invariants
1. **Identity & Role Integrity**: Users may only create their own `users/{userId}` record with `role` in `['professional', 'employer']`. Users cannot self-assign `'admin'` or escalate their role after creation.
2. **Private Document Isolation**: Private credentials (`credentials`), reference contacts (`references`), payment profiles (`paymentProfiles`), invoices (`invoices`), and readiness checklists (`readinessAssessments`) are strictly accessible only to their owning `userId` or a verified Admin.
3. **Shareable Work Passport Boundary**: Only fields explicitly marked `isShareable == true` in `profiles`, `skills`, `skillEvidence`, `portfolioProjects`, and `assessmentResults` (none of which contain contact PII or raw document URLs) may be inspected on the Employer Passport Verification view.
4. **No Fabricated Verification**: Professionals cannot self-approve credentials (`verificationStatus: 'verified'` or `sourceProvenance: 'EXTERNALLY_VERIFIED'`). Only verified Admins may transition verification statuses to `'verified'` or `'rejected'`.
5. **Immutable Ownership & Timestamps**: `userId`/`employerId` and `createdAt` are immutable once created. All `create` writes enforce `createdAt == request.time`, and all `update` writes enforce `updatedAt == request.time`.
6. **Bounded Strings & Arrays**: Every ID is validated against `^[a-zA-Z0-9_\\-]+$` (`<= 128` chars), every string has explicit `.size()` bounds, and every array has `.size() <= MAX` bounds.

## 2. The "Dirty Dozen" Attack Payloads
1. **Self-Admin Escalation**: Creating `/users/attacker` with `role: "admin"`. Expected: `PERMISSION_DENIED`.
2. **Role Mutation**: Updating `/users/amina` `role` from `"professional"` to `"admin"`. Expected: `PERMISSION_DENIED`.
3. **Cross-Tenant Profile Overwrite**: Authenticated user B updating `/profiles/amina_profile` owned by user A. Expected: `PERMISSION_DENIED`.
4. **Private Credential Leak**: Unauthenticated or employer user reading `/credentials/amina_cred_1`. Expected: `PERMISSION_DENIED`.
5. **Forged External Verification**: Professional creating `/credentials/c1` with `verificationStatus: "verified"` and `sourceProvenance: "EXTERNALLY_VERIFIED"`. Expected: `PERMISSION_DENIED`.
6. **Shadow Field Injection**: Updating `/profiles/p1` with an extra ghost field `isExternallyCertified: true`. Expected: `PERMISSION_DENIED`.
7. **ID Poisoning**: Creating `/skills/<1500-char-junk-id>` or invalid characters `../admin`. Expected: `PERMISSION_DENIED`.
8. **Unverified Email Spoofing**: Admin-matching email with `email_verified: false` attempting admin update on `/verificationRequests/vr1`. Expected: `PERMISSION_DENIED`.
9. **Client Timestamp Tampering**: Creating `/invoices/inv1` with backdated `createdAt` instead of server `request.time`. Expected: `PERMISSION_DENIED`.
10. **Owner Reassignment**: Updating `/invoices/inv1` to change `userId` to another user. Expected: `PERMISSION_DENIED`.
11. **Terminal State Bypass**: Professional modifying a `/verificationRequests/vr1` after status reached `'verified'`. Expected: `PERMISSION_DENIED`.
12. **Blanket Collection Scrape**: Unauthenticated or unauthorized `list` query on `/users` or `/references`. Expected: `PERMISSION_DENIED`.
