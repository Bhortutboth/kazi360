export type UserRole = 'professional' | 'employer' | 'admin';

export type ProvenanceType =
  | 'SELF_REPORTED'
  | 'AI_EXTRACTED'
  | 'EVIDENCE_PROVIDED'
  | 'ASSESSMENT_VERIFIED'
  | 'EXTERNALLY_VERIFIED';

export type VerificationStatus =
  | 'pending'
  | 'evidence_provided'
  | 'needs_review'
  | 'verified'
  | 'rejected';

export interface EducationEntry {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startYear: string;
  endYear: string;
  location: string;
  provenance: ProvenanceType;
}

export interface ExperienceEntry {
  id: string;
  role: string;
  organization: string;
  location: string;
  startDate: string;
  endDate: string;
  summary: string;
  provenance: ProvenanceType;
}

export interface LanguageEntry {
  language: string;
  proficiency: 'Basic' | 'Conversational' | 'Professional' | 'Fluent / Native';
}

export interface WorkPassportProfile {
  id: string;
  userId: string;
  passportId: string;
  fullName: string;
  headline: string;
  summary: string;
  location: string;
  languages: LanguageEntry[];
  education: EducationEntry[];
  experience: ExperienceEntry[];
  isShareable: boolean;
  availability: 'immediate' | 'two_weeks' | 'one_month' | 'unavailable';
  workMode: 'remote' | 'hybrid' | 'onsite' | 'flexible';
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CredentialRecord {
  id: string;
  userId: string;
  title: string;
  documentType: string;
  institution: string;
  qualification: string;
  candidateName: string;
  issueDate: string;
  graduationYear: string;
  relevantSkills: string[];
  sourceProvenance: ProvenanceType;
  verificationStatus: VerificationStatus;
  fileName?: string;
  storageUrl?: string;
  plainSummary?: string;
  reviewerNotes?: string;
  isShareableSummary: boolean;
  createdAt: string;
  updatedAt: string;
}

export type SkillLevel = 'foundational' | 'intermediate' | 'advanced' | 'expert';
export type EvidenceType =
  | 'certificate'
  | 'portfolio_project'
  | 'practical_assessment'
  | 'work_experience'
  | 'reference';

export interface SkillRecord {
  id: string;
  userId: string;
  name: string;
  level: SkillLevel;
  evidenceCount: number;
  confidenceScore: number;
  evidenceTypes: EvidenceType[];
  assessmentResult?: string;
  provenance: ProvenanceType;
  isShareable: boolean;
  lastUpdated: string;
  createdAt: string;
  updatedAt: string;
}

export interface SkillEvidenceRecord {
  id: string;
  userId: string;
  skillName: string;
  evidenceType: EvidenceType;
  title: string;
  summary: string;
  provenance: ProvenanceType;
  referenceId?: string;
  isShareable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AssessmentQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AssessmentCatalogItem {
  id: string;
  title: string;
  skillName: string;
  durationMinutes: number;
  difficulty: 'foundational' | 'intermediate' | 'advanced';
  questionCount: number;
  description: string;
  questions: AssessmentQuestion[];
  practicalPrompt: string;
  practicalChecklist: string[];
}

export interface AssessmentResultRecord {
  id: string;
  userId: string;
  assessmentId: string;
  skillName: string;
  score: number;
  competencyLevel: SkillLevel;
  practicalTaskSummary: string;
  provenance: 'ASSESSMENT_VERIFIED';
  isShareable: boolean;
  completedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioProjectRecord {
  id: string;
  userId: string;
  title: string;
  description: string;
  technologies: string[];
  projectUrl?: string;
  githubUrl?: string;
  screenshotUrl?: string;
  role: string;
  outcome: string;
  isShareable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ReferenceRecord {
  id: string;
  userId: string;
  refereeName: string;
  role: string;
  organization: string;
  contactEmail: string;
  relationship: string;
  endorsementSummary: string;
  status: 'self_reported' | 'evidence_provided' | 'verified';
  createdAt: string;
  updatedAt: string;
}

export interface OpportunityRecord {
  id: string;
  employerId: string;
  title: string;
  organization: string;
  location: string;
  workMode: 'remote' | 'hybrid' | 'onsite';
  contractType: 'full_time' | 'part_time' | 'contract' | 'internship';
  compensation: string;
  requiredSkills: string[];
  preferredSkills: string[];
  experienceLevel: string;
  educationRequirement: string;
  languageRequirement: string;
  applicationDeadline: string;
  description: string;
  status: 'open' | 'closed' | 'paused';
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationRecord {
  id: string;
  opportunityId: string;
  userId: string;
  employerId: string;
  passportId: string;
  matchScore: number;
  coverNote: string;
  status: 'submitted' | 'shortlisted' | 'interviewing' | 'accepted' | 'declined';
  createdAt: string;
  updatedAt: string;
}

export interface MatchBreakdown {
  overallScore: number;
  skillsScore: number;
  experienceScore: number;
  portfolioScore: number;
  requirementsScore: number;
  matchingSkills: string[];
  missingSkills: string[];
  explanation: string;
}

export interface LegalChecklistItem {
  id: string;
  label: string;
  guidance: string;
  completed: boolean;
}

export interface ReadinessBreakdown {
  overallScore: number;
  technicalScore: number;
  credentialScore: number;
  portfolioScore: number;
  professionalScore: number;
  legalScore: number;
  paymentScore: number;
  missingEvidence: string[];
  formulaNotes: Record<string, string>;
}

export interface PaymentChecklistItem {
  id: string;
  label: string;
  completed: boolean;
}

export interface PaymentProfileRecord {
  id: string;
  userId: string;
  preferredMethod: string;
  currency: string;
  billingName: string;
  payoutReference: string;
  taxNote: string;
  status: 'incomplete' | 'ready' | 'verified';
  checklist: PaymentChecklistItem[];
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceRecord {
  id: string;
  userId: string;
  invoiceNumber: string;
  clientName: string;
  serviceDescription: string;
  amount: number;
  currency: string;
  issueDate: string;
  dueDate: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  createdAt: string;
  updatedAt: string;
}

export interface VerificationRequestRecord {
  id: string;
  userId: string;
  credentialId: string;
  applicantName: string;
  credentialTitle: string;
  institution: string;
  status: VerificationStatus;
  reviewerNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationRecord {
  id: string;
  userId: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserAccount {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  organizationName?: string;
}
