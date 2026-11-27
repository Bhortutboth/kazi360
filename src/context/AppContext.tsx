import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  DEMO_IDS,
  INITIAL_AMINA_PROFILE,
  INITIAL_APPLICATIONS,
  INITIAL_ASSESSMENT_CATALOG,
  INITIAL_ASSESSMENT_RESULTS,
  INITIAL_CREDENTIALS,
  INITIAL_EVIDENCE,
  INITIAL_INVOICES,
  INITIAL_LEGAL_CHECKLIST,
  INITIAL_NOTIFICATIONS,
  INITIAL_OPPORTUNITIES,
  INITIAL_PAYMENT_PROFILE,
  INITIAL_PORTFOLIO,
  INITIAL_REFERENCES,
  INITIAL_SKILLS,
  INITIAL_VERIFICATION_QUEUE,
} from '../data/seedData';
import {
  calculatePassportCompletion,
  calculateSkillConfidence,
  calculateWorkReadiness,
} from '../lib/scoring';
import type {
  ApplicationRecord,
  AssessmentCatalogItem,
  AssessmentResultRecord,
  CredentialRecord,
  InvoiceRecord,
  LegalChecklistItem,
  NotificationRecord,
  OpportunityRecord,
  PaymentProfileRecord,
  PortfolioProjectRecord,
  ReadinessBreakdown,
  ReferenceRecord,
  SkillEvidenceRecord,
  SkillRecord,
  UserRole,
  VerificationRequestRecord,
  VerificationStatus,
  WorkPassportProfile,
} from '../types/kazi';

const DEMO_STORAGE_KEY = 'kazi360_demo_workspace_v1';

interface DemoWorkspaceState {
  profile: WorkPassportProfile;
  credentials: CredentialRecord[];
  skills: SkillRecord[];
  evidence: SkillEvidenceRecord[];
  assessmentResults: AssessmentResultRecord[];
  portfolio: PortfolioProjectRecord[];
  references: ReferenceRecord[];
  opportunities: OpportunityRecord[];
  applications: ApplicationRecord[];
  legalChecklist: LegalChecklistItem[];
  paymentProfile: PaymentProfileRecord;
  invoices: InvoiceRecord[];
  verificationQueue: VerificationRequestRecord[];
  notifications: NotificationRecord[];
  savedOpportunityIds: string[];
}

function buildInitialDemoState(): DemoWorkspaceState {
  return {
    profile: INITIAL_AMINA_PROFILE,
    credentials: INITIAL_CREDENTIALS,
    skills: INITIAL_SKILLS,
    evidence: INITIAL_EVIDENCE,
    assessmentResults: INITIAL_ASSESSMENT_RESULTS,
    portfolio: INITIAL_PORTFOLIO,
    references: INITIAL_REFERENCES,
    opportunities: INITIAL_OPPORTUNITIES,
    applications: INITIAL_APPLICATIONS,
    legalChecklist: INITIAL_LEGAL_CHECKLIST,
    paymentProfile: INITIAL_PAYMENT_PROFILE,
    invoices: INITIAL_INVOICES,
    verificationQueue: INITIAL_VERIFICATION_QUEUE,
    notifications: INITIAL_NOTIFICATIONS,
    savedOpportunityIds: ['opp_kazitech_jr_web'],
  };
}

function loadDemoState(): DemoWorkspaceState {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return buildInitialDemoState();
    const parsed = JSON.parse(raw) as Partial<DemoWorkspaceState>;
    const defaults = buildInitialDemoState();
    return { ...defaults, ...parsed };
  } catch {
    return buildInitialDemoState();
  }
}

export type ActiveRoute =
  | 'landing'
  | 'dashboard'
  | 'passport'
  | 'skills'
  | 'portfolio'
  | 'assessments'
  | 'readiness'
  | 'opportunities'
  | 'invoices'
  | 'employer'
  | 'verify'
  | 'admin';

interface AppContextValue {
  route: ActiveRoute;
  setRoute: (r: ActiveRoute) => void;
  verifyPassportId: string;
  openPassportVerifier: (passportId: string) => void;

  // Auth & Role
  firebaseUser: FirebaseUser | null;
  authReady: boolean;
  isDemoMode: boolean;
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  enterDemoMode: (role?: UserRole, targetRoute?: ActiveRoute) => void;
  exitDemoMode: () => void;
  resetDemoData: () => void;
  signInWithGoogle: (preferredRole?: UserRole) => Promise<void>;
  signOutUser: () => Promise<void>;
  authError: string | null;

  // Core Domain State
  profile: WorkPassportProfile;
  credentials: CredentialRecord[];
  skills: SkillRecord[];
  evidence: SkillEvidenceRecord[];
  assessmentCatalog: AssessmentCatalogItem[];
  assessmentResults: AssessmentResultRecord[];
  portfolio: PortfolioProjectRecord[];
  references: ReferenceRecord[];
  opportunities: OpportunityRecord[];
  applications: ApplicationRecord[];
  legalChecklist: LegalChecklistItem[];
  paymentProfile: PaymentProfileRecord;
  invoices: InvoiceRecord[];
  verificationQueue: VerificationRequestRecord[];
  notifications: NotificationRecord[];
  savedOpportunityIds: string[];

  // Computed Metrics
  passportCompletion: number;
  readiness: ReadinessBreakdown;

  // Mutations
  updateProfile: (patch: Partial<WorkPassportProfile>) => Promise<void>;
  addCredential: (cred: Omit<CredentialRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<CredentialRecord>;
  addSkillWithEvidence: (params: {
    skillName: string;
    level: SkillRecord['level'];
    evidenceType: SkillEvidenceRecord['evidenceType'];
    evidenceTitle: string;
    evidenceSummary: string;
    provenance: SkillEvidenceRecord['provenance'];
  }) => Promise<void>;
  addPortfolioProject: (proj: Omit<PortfolioProjectRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  addReference: (ref: Omit<ReferenceRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  completeAssessment: (result: Omit<AssessmentResultRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  toggleLegalChecklistItem: (itemId: string) => Promise<void>;
  updatePaymentProfile: (patch: Partial<PaymentProfileRecord>) => Promise<void>;
  togglePaymentChecklistItem: (itemId: string) => Promise<void>;
  createInvoice: (inv: Omit<InvoiceRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<InvoiceRecord>;
  updateInvoiceStatus: (invoiceId: string, status: InvoiceRecord['status']) => Promise<void>;
  createOpportunity: (opp: Omit<OpportunityRecord, 'id' | 'employerId' | 'createdAt' | 'updatedAt'>) => Promise<OpportunityRecord>;
  toggleSaveOpportunity: (opportunityId: string) => void;
  submitApplication: (opportunityId: string, employerId: string, matchScore: number, coverNote: string) => Promise<void>;
  updateApplicationStatus: (applicationId: string, status: ApplicationRecord['status']) => Promise<void>;
  updateVerificationStatus: (requestId: string, status: VerificationStatus, reviewerNotes: string) => Promise<void>;
  markNotificationRead: (notifId: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<ActiveRoute>('landing');
  const [verifyPassportId, setVerifyPassportId] = useState<string>(DEMO_IDS.aminaPassportId);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [activeRole, setActiveRole] = useState<UserRole>('professional');
  const [authError, setAuthError] = useState<string | null>(null);

  const [state, setState] = useState<DemoWorkspaceState>(() => loadDemoState());

  // Persist demo workspace locally for uninterrupted hackathon demonstration
  useEffect(() => {
    try {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        try {
          const userSnap = await getDocs(query(collection(db, 'users'), where('uid', '==', user.uid)));
          if (!userSnap.empty) {
            const userData = userSnap.docs[0].data();
            if (userData.role === 'professional' || userData.role === 'employer' || userData.role === 'admin') {
              setActiveRole(userData.role);
            }
          }
          // Load persisted user profile if present
          const profSnap = await getDocs(query(collection(db, 'profiles'), where('userId', '==', user.uid)));
          if (!profSnap.empty) {
            const p = profSnap.docs[0].data() as WorkPassportProfile;
            setState((prev) => ({
              ...prev,
              profile: { ...prev.profile, ...p, id: profSnap.docs[0].id },
            }));
          }
        } catch (err) {
          // Non-fatal during initial check if rules/docs don't exist yet
          console.warn('Initial Firestore sync note:', err);
        }
      }
    });
    return () => unsub();
  }, []);

  const currentUid = firebaseUser && !isDemoMode ? firebaseUser.uid : DEMO_IDS.aminaUid;

  const openPassportVerifier = (passportId: string) => {
    setVerifyPassportId(passportId);
    setRoute('verify');
  };

  const enterDemoMode = (role: UserRole = 'professional', targetRoute?: ActiveRoute) => {
    setIsDemoMode(true);
    setActiveRole(role);
    if (targetRoute) {
      setRoute(targetRoute);
    } else {
      setRoute(role === 'employer' ? 'employer' : role === 'admin' ? 'admin' : 'dashboard');
    }
  };

  const exitDemoMode = () => {
    setRoute('landing');
  };

  const resetDemoData = () => {
    const fresh = buildInitialDemoState();
    setState(fresh);
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(fresh));
  };

  const signInWithGoogle = async (preferredRole: UserRole = 'professional') => {
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const user = cred.user;
      const safeRole = preferredRole === 'admin' ? 'professional' : preferredRole;
      try {
        await setDoc(
          doc(db, 'users', user.uid),
          {
            uid: user.uid,
            email: user.email || 'user@example.com',
            displayName: user.displayName || 'KAZI360 Member',
            role: safeRole,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
      }
      setIsDemoMode(false);
      setActiveRole(user.email === 'bhortut115@gmail.com' ? 'admin' : safeRole);
      setRoute(safeRole === 'employer' ? 'employer' : 'dashboard');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      setAuthError(msg);
    }
  };

  const signOutUser = async () => {
    await firebaseSignOut(auth);
    setIsDemoMode(true);
    setActiveRole('professional');
    setRoute('landing');
  };

  // Helper to optionally persist to Firestore when signed in (outside Demo Mode)
  async function persistDocIfLive(collectionName: string, docId: string, payload: Record<string, unknown>, isCreate = true) {
    if (isDemoMode || !firebaseUser) return;
    try {
      await setDoc(
        doc(db, collectionName, docId),
        {
          ...payload,
          ...(isCreate ? { createdAt: serverTimestamp() } : {}),
          updatedAt: serverTimestamp(),
        },
        { merge: !isCreate }
      );
    } catch (err) {
      handleFirestoreError(err, isCreate ? OperationType.CREATE : OperationType.UPDATE, `${collectionName}/${docId}`);
    }
  }

  const updateProfile = async (patch: Partial<WorkPassportProfile>) => {
    const now = new Date().toISOString();
    const updated: WorkPassportProfile = {
      ...state.profile,
      ...patch,
      userId: currentUid,
      updatedAt: now,
    };
    setState((prev) => ({ ...prev, profile: updated }));
    await persistDocIfLive('profiles', updated.id, {
      userId: updated.userId,
      passportId: updated.passportId,
      fullName: updated.fullName,
      headline: updated.headline,
      summary: updated.summary,
      location: updated.location,
      languages: updated.languages,
      education: updated.education,
      experience: updated.experience,
      isShareable: updated.isShareable,
      availability: updated.availability,
      workMode: updated.workMode,
      avatarUrl: updated.avatarUrl || '',
    }, false);
  };

  const addCredential = async (
    credInput: Omit<CredentialRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ): Promise<CredentialRecord> => {
    const now = new Date().toISOString();
    const id = `cred_${Date.now()}`;
    const newCred: CredentialRecord = {
      ...credInput,
      id,
      userId: currentUid,
      createdAt: now,
      updatedAt: now,
    };

    const newVerifReq: VerificationRequestRecord = {
      id: `vr_${Date.now()}`,
      userId: currentUid,
      credentialId: id,
      applicantName: state.profile.fullName,
      credentialTitle: newCred.title,
      institution: newCred.institution,
      status: newCred.verificationStatus,
      reviewerNotes:
        newCred.sourceProvenance === 'AI_EXTRACTED'
          ? 'AI-extracted fields populated from uploaded document; awaiting human verification.'
          : 'Submitted with supporting evidence for review.',
      createdAt: now,
      updatedAt: now,
    };

    // Link extracted skills as evidence if any
    setState((prev) => {
      const nextEvidence = [...prev.evidence];
      const nextSkills = [...prev.skills];

      newCred.relevantSkills.forEach((skillName) => {
        const cleanSkill = skillName.trim();
        if (!cleanSkill) return;
        const evId = `ev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        nextEvidence.push({
          id: evId,
          userId: currentUid,
          skillName: cleanSkill,
          evidenceType: 'certificate',
          title: `${newCred.title} (${newCred.institution})`,
          summary: newCred.plainSummary || `Credential uploaded (${newCred.sourceProvenance}).`,
          provenance: newCred.sourceProvenance,
          referenceId: id,
          isShareable: newCred.isShareableSummary,
          createdAt: now,
          updatedAt: now,
        });

        const existingIdx = nextSkills.findIndex((s) => s.name.toLowerCase() === cleanSkill.toLowerCase());
        const stats = calculateSkillConfidence(cleanSkill, nextEvidence, prev.assessmentResults);
        if (existingIdx >= 0) {
          nextSkills[existingIdx] = {
            ...nextSkills[existingIdx],
            evidenceCount: stats.evidenceCount,
            confidenceScore: stats.confidenceScore,
            evidenceTypes: stats.evidenceTypes,
            lastUpdated: now.slice(0, 10),
            updatedAt: now,
          };
        } else {
          nextSkills.push({
            id: `skill_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            userId: currentUid,
            name: cleanSkill,
            level: 'intermediate',
            evidenceCount: stats.evidenceCount,
            confidenceScore: stats.confidenceScore,
            evidenceTypes: stats.evidenceTypes,
            provenance: newCred.sourceProvenance,
            isShareable: true,
            lastUpdated: now.slice(0, 10),
            createdAt: now,
            updatedAt: now,
          });
        }
      });

      return {
        ...prev,
        credentials: [newCred, ...prev.credentials],
        verificationQueue: [newVerifReq, ...prev.verificationQueue],
        evidence: nextEvidence,
        skills: nextSkills,
      };
    });

    await persistDocIfLive('credentials', id, {
      userId: newCred.userId,
      title: newCred.title,
      documentType: newCred.documentType,
      institution: newCred.institution,
      qualification: newCred.qualification,
      candidateName: newCred.candidateName,
      issueDate: newCred.issueDate,
      graduationYear: newCred.graduationYear,
      relevantSkills: newCred.relevantSkills,
      sourceProvenance: newCred.sourceProvenance,
      verificationStatus: newCred.verificationStatus,
      fileName: newCred.fileName || '',
      plainSummary: newCred.plainSummary || '',
      isShareableSummary: newCred.isShareableSummary,
    }, true);

    return newCred;
  };

  const addSkillWithEvidence: AppContextValue['addSkillWithEvidence'] = async ({
    skillName,
    level,
    evidenceType,
    evidenceTitle,
    evidenceSummary,
    provenance,
  }) => {
    const now = new Date().toISOString();
    const evId = `ev_${Date.now()}`;
    const newEv: SkillEvidenceRecord = {
      id: evId,
      userId: currentUid,
      skillName: skillName.trim(),
      evidenceType,
      title: evidenceTitle.trim(),
      summary: evidenceSummary.trim(),
      provenance,
      isShareable: true,
      createdAt: now,
      updatedAt: now,
    };

    setState((prev) => {
      const nextEvidence = [newEv, ...prev.evidence];
      const stats = calculateSkillConfidence(skillName, nextEvidence, prev.assessmentResults);
      const nextSkills = [...prev.skills];
      const idx = nextSkills.findIndex((s) => s.name.toLowerCase() === skillName.trim().toLowerCase());
      if (idx >= 0) {
        nextSkills[idx] = {
          ...nextSkills[idx],
          level,
          evidenceCount: stats.evidenceCount,
          confidenceScore: stats.confidenceScore,
          evidenceTypes: stats.evidenceTypes,
          provenance:
            nextSkills[idx].provenance === 'ASSESSMENT_VERIFIED' ? 'ASSESSMENT_VERIFIED' : provenance,
          lastUpdated: now.slice(0, 10),
          updatedAt: now,
        };
      } else {
        nextSkills.push({
          id: `skill_${Date.now()}`,
          userId: currentUid,
          name: skillName.trim(),
          level,
          evidenceCount: stats.evidenceCount,
          confidenceScore: stats.confidenceScore,
          evidenceTypes: stats.evidenceTypes,
          provenance,
          isShareable: true,
          lastUpdated: now.slice(0, 10),
          createdAt: now,
          updatedAt: now,
        });
      }
      return { ...prev, evidence: nextEvidence, skills: nextSkills };
    });

    await persistDocIfLive('skillEvidence', evId, {
      userId: newEv.userId,
      skillName: newEv.skillName,
      evidenceType: newEv.evidenceType,
      title: newEv.title,
      summary: newEv.summary,
      provenance: newEv.provenance,
      isShareable: true,
    }, true);
  };

  const addPortfolioProject = async (
    proj: Omit<PortfolioProjectRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ) => {
    const now = new Date().toISOString();
    const id = `proj_${Date.now()}`;
    const newProj: PortfolioProjectRecord = {
      ...proj,
      id,
      userId: currentUid,
      createdAt: now,
      updatedAt: now,
    };

    setState((prev) => {
      const nextEvidence = [...prev.evidence];
      const nextSkills = [...prev.skills];

      proj.technologies.forEach((tech) => {
        const cleanTech = tech.trim();
        if (!cleanTech) return;
        nextEvidence.push({
          id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          userId: currentUid,
          skillName: cleanTech,
          evidenceType: 'portfolio_project',
          title: proj.title,
          summary: proj.outcome || proj.description.slice(0, 140),
          provenance: 'EVIDENCE_PROVIDED',
          referenceId: id,
          isShareable: proj.isShareable,
          createdAt: now,
          updatedAt: now,
        });

        const idx = nextSkills.findIndex((s) => s.name.toLowerCase() === cleanTech.toLowerCase());
        const stats = calculateSkillConfidence(cleanTech, nextEvidence, prev.assessmentResults);
        if (idx >= 0) {
          nextSkills[idx] = {
            ...nextSkills[idx],
            evidenceCount: stats.evidenceCount,
            confidenceScore: stats.confidenceScore,
            evidenceTypes: stats.evidenceTypes,
            lastUpdated: now.slice(0, 10),
            updatedAt: now,
          };
        } else {
          nextSkills.push({
            id: `skill_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            userId: currentUid,
            name: cleanTech,
            level: 'intermediate',
            evidenceCount: stats.evidenceCount,
            confidenceScore: stats.confidenceScore,
            evidenceTypes: stats.evidenceTypes,
            provenance: 'EVIDENCE_PROVIDED',
            isShareable: true,
            lastUpdated: now.slice(0, 10),
            createdAt: now,
            updatedAt: now,
          });
        }
      });

      return {
        ...prev,
        portfolio: [newProj, ...prev.portfolio],
        evidence: nextEvidence,
        skills: nextSkills,
      };
    });

    await persistDocIfLive('portfolioProjects', id, {
      userId: newProj.userId,
      title: newProj.title,
      description: newProj.description,
      technologies: newProj.technologies,
      projectUrl: newProj.projectUrl || '',
      githubUrl: newProj.githubUrl || '',
      screenshotUrl: newProj.screenshotUrl || '',
      role: newProj.role,
      outcome: newProj.outcome,
      isShareable: newProj.isShareable,
    }, true);
  };

  const addReference = async (
    refInput: Omit<ReferenceRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ) => {
    const now = new Date().toISOString();
    const id = `ref_${Date.now()}`;
    const newRef: ReferenceRecord = {
      ...refInput,
      id,
      userId: currentUid,
      createdAt: now,
      updatedAt: now,
    };
    setState((prev) => ({ ...prev, references: [newRef, ...prev.references] }));
    await persistDocIfLive('references', id, { ...newRef }, true);
  };

  const completeAssessment = async (
    resultInput: Omit<AssessmentResultRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ) => {
    const now = new Date().toISOString();
    const id = `res_${Date.now()}`;
    const newResult: AssessmentResultRecord = {
      ...resultInput,
      id,
      userId: currentUid,
      createdAt: now,
      updatedAt: now,
    };

    setState((prev) => {
      const nextResults = [newResult, ...prev.assessmentResults];
      const nextEvidence: SkillEvidenceRecord[] = [
        {
          id: `ev_${Date.now()}`,
          userId: currentUid,
          skillName: newResult.skillName,
          evidenceType: 'practical_assessment',
          title: `${newResult.skillName} Practical Assessment (${newResult.score}%)`,
          summary: newResult.practicalTaskSummary,
          provenance: 'ASSESSMENT_VERIFIED',
          referenceId: id,
          isShareable: true,
          createdAt: now,
          updatedAt: now,
        },
        ...prev.evidence,
      ];

      const stats = calculateSkillConfidence(newResult.skillName, nextEvidence, nextResults);
      const nextSkills = [...prev.skills];
      const idx = nextSkills.findIndex(
        (s) => s.name.toLowerCase() === newResult.skillName.toLowerCase()
      );
      if (idx >= 0) {
        nextSkills[idx] = {
          ...nextSkills[idx],
          level: newResult.competencyLevel,
          evidenceCount: stats.evidenceCount,
          confidenceScore: stats.confidenceScore,
          evidenceTypes: stats.evidenceTypes,
          assessmentResult: `${newResult.score}% · ${newResult.competencyLevel}`,
          provenance: 'ASSESSMENT_VERIFIED',
          lastUpdated: now.slice(0, 10),
          updatedAt: now,
        };
      } else {
        nextSkills.push({
          id: `skill_${Date.now()}`,
          userId: currentUid,
          name: newResult.skillName,
          level: newResult.competencyLevel,
          evidenceCount: stats.evidenceCount,
          confidenceScore: stats.confidenceScore,
          evidenceTypes: stats.evidenceTypes,
          assessmentResult: `${newResult.score}% · ${newResult.competencyLevel}`,
          provenance: 'ASSESSMENT_VERIFIED',
          isShareable: true,
          lastUpdated: now.slice(0, 10),
          createdAt: now,
          updatedAt: now,
        });
      }

      return {
        ...prev,
        assessmentResults: nextResults,
        evidence: nextEvidence,
        skills: nextSkills,
        notifications: [
          {
            id: `notif_${Date.now()}`,
            userId: currentUid,
            title: `${newResult.skillName} Assessment Verified`,
            body: `Scored ${newResult.score}% (${newResult.competencyLevel}). Skill confidence updated to ${stats.confidenceScore}%.`,
            read: false,
            createdAt: now,
            updatedAt: now,
          },
          ...prev.notifications,
        ],
      };
    });

    await persistDocIfLive('assessmentResults', id, {
      userId: newResult.userId,
      assessmentId: newResult.assessmentId,
      skillName: newResult.skillName,
      score: newResult.score,
      competencyLevel: newResult.competencyLevel,
      practicalTaskSummary: newResult.practicalTaskSummary,
      provenance: 'ASSESSMENT_VERIFIED',
      isShareable: newResult.isShareable,
      completedAt: newResult.completedAt,
    }, true);
  };

  const toggleLegalChecklistItem = async (itemId: string) => {
    setState((prev) => ({
      ...prev,
      legalChecklist: prev.legalChecklist.map((item) =>
        item.id === itemId ? { ...item, completed: !item.completed } : item
      ),
    }));
  };

  const updatePaymentProfile = async (patch: Partial<PaymentProfileRecord>) => {
    const now = new Date().toISOString();
    const updated: PaymentProfileRecord = {
      ...state.paymentProfile,
      ...patch,
      userId: currentUid,
      updatedAt: now,
    };
    setState((prev) => ({ ...prev, paymentProfile: updated }));
    await persistDocIfLive('paymentProfiles', updated.id, { ...updated }, false);
  };

  const togglePaymentChecklistItem = async (itemId: string) => {
    const now = new Date().toISOString();
    const nextChecklist = state.paymentProfile.checklist.map((item) =>
      item.id === itemId ? { ...item, completed: !item.completed } : item
    );
    const allDone = nextChecklist.every((c) => c.completed);
    await updatePaymentProfile({
      checklist: nextChecklist,
      status: allDone ? 'ready' : 'incomplete',
      updatedAt: now,
    });
  };

  const createInvoice = async (
    invInput: Omit<InvoiceRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ): Promise<InvoiceRecord> => {
    const now = new Date().toISOString();
    const id = `inv_${Date.now()}`;
    const newInvoice: InvoiceRecord = {
      ...invInput,
      id,
      userId: currentUid,
      createdAt: now,
      updatedAt: now,
    };
    setState((prev) => ({
      ...prev,
      invoices: [newInvoice, ...prev.invoices],
      notifications: [
        {
          id: `notif_${Date.now()}`,
          userId: currentUid,
          title: `Invoice ${newInvoice.invoiceNumber} Created`,
          body: `${newInvoice.currency} ${newInvoice.amount.toLocaleString()} billed to ${newInvoice.clientName}.`,
          read: false,
          createdAt: now,
          updatedAt: now,
        },
        ...prev.notifications,
      ],
    }));
    await persistDocIfLive('invoices', id, { ...newInvoice }, true);
    return newInvoice;
  };

  const updateInvoiceStatus = async (invoiceId: string, status: InvoiceRecord['status']) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      invoices: prev.invoices.map((inv) =>
        inv.id === invoiceId ? { ...inv, status, updatedAt: now } : inv
      ),
    }));
  };

  const createOpportunity = async (
    oppInput: Omit<OpportunityRecord, 'id' | 'employerId' | 'createdAt' | 'updatedAt'>
  ): Promise<OpportunityRecord> => {
    const now = new Date().toISOString();
    const id = `opp_${Date.now()}`;
    const newOpp: OpportunityRecord = {
      ...oppInput,
      id,
      employerId: isDemoMode ? DEMO_IDS.employerUid : currentUid,
      createdAt: now,
      updatedAt: now,
    };
    setState((prev) => ({
      ...prev,
      opportunities: [newOpp, ...prev.opportunities],
      notifications: [
        {
          id: `notif_${Date.now()}`,
          userId: currentUid,
          title: `New Opportunity Posted: ${newOpp.title}`,
          body: `${newOpp.organization} published a ${newOpp.workMode} opening matching your skills.`,
          read: false,
          createdAt: now,
          updatedAt: now,
        },
        ...prev.notifications,
      ],
    }));
    await persistDocIfLive('opportunities', id, { ...newOpp }, true);
    return newOpp;
  };

  const toggleSaveOpportunity = (opportunityId: string) => {
    setState((prev) => {
      const exists = prev.savedOpportunityIds.includes(opportunityId);
      return {
        ...prev,
        savedOpportunityIds: exists
          ? prev.savedOpportunityIds.filter((id) => id !== opportunityId)
          : [...prev.savedOpportunityIds, opportunityId],
      };
    });
  };

  const submitApplication = async (
    opportunityId: string,
    employerId: string,
    matchScore: number,
    coverNote: string
  ) => {
    const now = new Date().toISOString();
    const id = `app_${Date.now()}`;
    const newApp: ApplicationRecord = {
      id,
      opportunityId,
      userId: currentUid,
      employerId,
      passportId: state.profile.passportId,
      matchScore,
      coverNote,
      status: 'submitted',
      createdAt: now,
      updatedAt: now,
    };
    setState((prev) => ({
      ...prev,
      applications: [
        newApp,
        ...prev.applications.filter((a) => !(a.opportunityId === opportunityId && a.userId === currentUid)),
      ],
    }));
    await persistDocIfLive('applications', id, { ...newApp }, true);
  };

  const updateApplicationStatus = async (applicationId: string, status: ApplicationRecord['status']) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === applicationId ? { ...a, status, updatedAt: now } : a
      ),
    }));
  };

  const updateVerificationStatus = async (
    requestId: string,
    status: VerificationStatus,
    reviewerNotes: string
  ) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const targetReq = prev.verificationQueue.find((r) => r.id === requestId);
      const nextQueue = prev.verificationQueue.map((r) =>
        r.id === requestId ? { ...r, status, reviewerNotes, updatedAt: now } : r
      );
      const nextCreds = targetReq
        ? prev.credentials.map((c) =>
            c.id === targetReq.credentialId
              ? {
                  ...c,
                  verificationStatus: status,
                  reviewerNotes,
                  sourceProvenance: status === 'verified' ? ('EXTERNALLY_VERIFIED' as const) : c.sourceProvenance,
                  updatedAt: now,
                }
              : c
          )
        : prev.credentials;
      return {
        ...prev,
        verificationQueue: nextQueue,
        credentials: nextCreds,
      };
    });
  };

  const markNotificationRead = (notifId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === notifId ? { ...n, read: true } : n)),
    }));
  };

  const passportCompletion = useMemo(
    () =>
      calculatePassportCompletion(
        state.profile,
        state.credentials,
        state.skills,
        state.portfolio,
        state.assessmentResults,
        state.references,
        state.paymentProfile
      ),
    [
      state.profile,
      state.credentials,
      state.skills,
      state.portfolio,
      state.assessmentResults,
      state.references,
      state.paymentProfile,
    ]
  );

  const readiness = useMemo(
    () =>
      calculateWorkReadiness({
        profile: state.profile,
        skills: state.skills,
        credentials: state.credentials,
        projects: state.portfolio,
        assessments: state.assessmentResults,
        references: state.references,
        legalChecklist: state.legalChecklist,
        paymentProfile: state.paymentProfile,
      }),
    [
      state.profile,
      state.skills,
      state.credentials,
      state.portfolio,
      state.assessmentResults,
      state.references,
      state.legalChecklist,
      state.paymentProfile,
    ]
  );

  const value: AppContextValue = {
    route,
    setRoute,
    verifyPassportId,
    openPassportVerifier,
    firebaseUser,
    authReady,
    isDemoMode,
    activeRole,
    setActiveRole,
    enterDemoMode,
    exitDemoMode,
    resetDemoData,
    signInWithGoogle,
    signOutUser,
    authError,
    profile: state.profile,
    credentials: state.credentials,
    skills: state.skills,
    evidence: state.evidence,
    assessmentCatalog: INITIAL_ASSESSMENT_CATALOG,
    assessmentResults: state.assessmentResults,
    portfolio: state.portfolio,
    references: state.references,
    opportunities: state.opportunities,
    applications: state.applications,
    legalChecklist: state.legalChecklist,
    paymentProfile: state.paymentProfile,
    invoices: state.invoices,
    verificationQueue: state.verificationQueue,
    notifications: state.notifications,
    savedOpportunityIds: state.savedOpportunityIds,
    passportCompletion,
    readiness,
    updateProfile,
    addCredential,
    addSkillWithEvidence,
    addPortfolioProject,
    addReference,
    completeAssessment,
    toggleLegalChecklistItem,
    updatePaymentProfile,
    togglePaymentChecklistItem,
    createInvoice,
    updateInvoiceStatus,
    createOpportunity,
    toggleSaveOpportunity,
    submitApplication,
    updateApplicationStatus,
    updateVerificationStatus,
    markNotificationRead,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
