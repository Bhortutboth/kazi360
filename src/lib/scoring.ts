import type {
  AssessmentResultRecord,
  CredentialRecord,
  LegalChecklistItem,
  MatchBreakdown,
  OpportunityRecord,
  PaymentProfileRecord,
  PortfolioProjectRecord,
  ReferenceRecord,
  ReadinessBreakdown,
  SkillEvidenceRecord,
  SkillRecord,
  WorkPassportProfile,
} from '../types/kazi';

/**
 * Computes transparent skill confidence score (0-100) from supporting evidence and assessments.
 */
export function calculateSkillConfidence(
  skillName: string,
  evidence: SkillEvidenceRecord[],
  assessments: AssessmentResultRecord[]
): { evidenceCount: number; confidenceScore: number; evidenceTypes: SkillEvidenceRecord['evidenceType'][] } {
  const normalized = skillName.trim().toLowerCase();
  const related = evidence.filter((e) => e.skillName.trim().toLowerCase() === normalized);
  const matchingAssessment = assessments.find((a) => a.skillName.trim().toLowerCase() === normalized);

  const uniqueTypes = Array.from(new Set(related.map((r) => r.evidenceType)));
  const count = related.length;

  // Transparent rubric:
  // Base documented skill: 25 pts
  // Up to 3 evidence items: +12 pts each (max 36)
  // Evidence diversity (distinct types): +6 pts each (max 18)
  // Verified assessment bonus: up to +21 pts scaled by assessment score
  let score = 25;
  score += Math.min(count, 3) * 12;
  score += Math.min(uniqueTypes.length, 3) * 6;
  if (matchingAssessment) {
    score += Math.round((matchingAssessment.score / 100) * 21);
  }
  const bounded = Math.max(15, Math.min(100, score));
  return {
    evidenceCount: count,
    confidenceScore: bounded,
    evidenceTypes: uniqueTypes,
  };
}

/**
 * Calculates Work Passport completion percentage (0-100).
 */
export function calculatePassportCompletion(
  profile: WorkPassportProfile | null,
  credentials: CredentialRecord[],
  skills: SkillRecord[],
  projects: PortfolioProjectRecord[],
  assessments: AssessmentResultRecord[],
  references: ReferenceRecord[],
  paymentProfile: PaymentProfileRecord | null
): number {
  if (!profile) return 0;
  let score = 0;
  if (profile.fullName && profile.headline && profile.location) score += 15;
  if (profile.summary && profile.languages.length > 0) score += 10;
  if (profile.education.length > 0) score += 15;
  if (profile.experience.length > 0) score += 15;
  if (credentials.length > 0) score += 10;
  if (skills.length >= 3) score += 10;
  if (projects.length > 0) score += 10;
  if (assessments.length > 0) score += 10;
  if (references.length > 0 || paymentProfile?.status === 'ready' || paymentProfile?.status === 'verified') score += 5;
  return Math.min(100, score);
}

/**
 * Transparent 6-Dimension Work-Readiness Scoring Model:
 * Overall = 0.25*Technical + 0.20*Credential + 0.20*Portfolio + 0.15*Professional + 0.10*Legal + 0.10*Payment
 */
export function calculateWorkReadiness(params: {
  profile: WorkPassportProfile | null;
  skills: SkillRecord[];
  credentials: CredentialRecord[];
  projects: PortfolioProjectRecord[];
  assessments: AssessmentResultRecord[];
  references: ReferenceRecord[];
  legalChecklist: LegalChecklistItem[];
  paymentProfile: PaymentProfileRecord | null;
}): ReadinessBreakdown {
  const { profile, skills, credentials, projects, assessments, references, legalChecklist, paymentProfile } = params;

  // 1. Technical readiness (0-100): skills documented + practical assessments completed
  const avgConfidence =
    skills.length > 0 ? skills.reduce((acc, s) => acc + s.confidenceScore, 0) / skills.length : 0;
  const assessmentCoverage = Math.min(100, assessments.length * 40);
  const technicalScore = Math.round(Math.min(100, avgConfidence * 0.65 + assessmentCoverage * 0.35));

  // 2. Credential readiness (0-100): education entries + uploaded credentials + verified status bonus
  const eduScore = profile && profile.education.length > 0 ? 35 : 0;
  const credUploadScore = Math.min(45, credentials.length * 25);
  const verifiedCredBonus = credentials.some((c) => c.verificationStatus === 'verified')
    ? 20
    : credentials.some((c) => c.verificationStatus === 'evidence_provided')
      ? 10
      : 0;
  const credentialScore = Math.min(100, eduScore + credUploadScore + verifiedCredBonus);

  // 3. Portfolio readiness (0-100): project count + live/repo URLs + documented outcomes
  let portfolioScore = 0;
  if (projects.length > 0) {
    const projectPoints = Math.min(60, projects.length * 30);
    const linksBonus = projects.some((p) => Boolean(p.githubUrl || p.projectUrl)) ? 25 : 0;
    const outcomeBonus = projects.some((p) => Boolean(p.outcome && p.outcome.length > 10)) ? 15 : 0;
    portfolioScore = Math.min(100, projectPoints + linksBonus + outcomeBonus);
  }

  // 4. Professional readiness (0-100): headline/summary, experience, languages, references
  let professionalScore = 0;
  if (profile) {
    if (profile.headline && profile.summary.length >= 40) professionalScore += 30;
    if (profile.experience.length > 0) professionalScore += 30;
    if (profile.languages.length > 0) professionalScore += 15;
    if (references.length > 0) professionalScore += 25;
  }
  professionalScore = Math.min(100, professionalScore);

  // 5. Legal readiness (0-100): informational checklist completion
  const completedLegal = legalChecklist.filter((item) => item.completed).length;
  const legalScore =
    legalChecklist.length > 0 ? Math.round((completedLegal / legalChecklist.length) * 100) : 0;

  // 6. Payment readiness (0-100): payment profile checklist & billing details
  let paymentScore = 0;
  if (paymentProfile) {
    const doneCount = paymentProfile.checklist.filter((c) => c.completed).length;
    const totalCount = Math.max(1, paymentProfile.checklist.length);
    paymentScore = Math.round((doneCount / totalCount) * 80);
    if (paymentProfile.preferredMethod && paymentProfile.currency && paymentProfile.billingName) {
      paymentScore += 20;
    }
    paymentScore = Math.min(100, paymentScore);
  }

  const overallScore = Math.round(
    technicalScore * 0.25 +
      credentialScore * 0.2 +
      portfolioScore * 0.2 +
      professionalScore * 0.15 +
      legalScore * 0.1 +
      paymentScore * 0.1
  );

  // Identify missing evidence honestly
  const missingEvidence: string[] = [];
  if (assessments.length < 2) {
    missingEvidence.push('Complete a second practical skill assessment to broaden verified coverage.');
  }
  if (!credentials.some((c) => c.verificationStatus === 'verified')) {
    missingEvidence.push('One or more uploaded credentials are awaiting external or admin review.');
  }
  if (projects.length < 2) {
    missingEvidence.push('Add at least two documented portfolio projects with live or repository links.');
  }
  if (references.length === 0) {
    missingEvidence.push('Add a professional or academic reference to strengthen employer trust.');
  }
  const unassessedSkills = skills.filter(
    (s) => !assessments.some((a) => a.skillName.toLowerCase() === s.name.toLowerCase())
  );
  if (unassessedSkills.length > 0) {
    missingEvidence.push(
      `Skill "${unassessedSkills[0].name}" has no practical assessment result yet.`
    );
  }
  if (legalScore < 100) {
    missingEvidence.push('Confirm remaining items in your informational legal-readiness checklist.');
  }
  if (paymentScore < 100) {
    missingEvidence.push('Complete payout and tax documentation details in Payment Readiness.');
  }

  return {
    overallScore,
    technicalScore,
    credentialScore,
    portfolioScore,
    professionalScore,
    legalScore,
    paymentScore,
    missingEvidence,
    formulaNotes: {
      overall: 'Weighted sum: 25% Technical + 20% Credential + 20% Portfolio + 15% Professional + 10% Legal + 10% Payment',
      technical: '65% average skill confidence + 35% completed practical assessments (max at 3 assessments)',
      credential: '35 pts education history + up to 45 pts uploaded documents + up to 20 pts verification progress',
      portfolio: 'Up to 60 pts documented projects + 25 pts live/GitHub links + 15 pts measurable outcome notes',
      professional: '30 pts headline & bio + 30 pts work experience + 15 pts languages + 25 pts professional references',
      legal: 'Percentage of informational work-authorization and contracting checklist items confirmed by you',
      payment: '80% payment checklist completion + 20% valid billing & currency setup',
    },
  };
}

/**
 * Coherent Weighted Opportunity Match Model (strictly capped at 100):
 * - Skills: 0..40
 * - Experience: 0..25
 * - Portfolio: 0..20
 * - Requirements (education/language/availability): 0..15
 */
export function calculateOpportunityMatch(params: {
  opportunity: OpportunityRecord;
  profile: WorkPassportProfile | null;
  skills: SkillRecord[];
  projects: PortfolioProjectRecord[];
  assessments: AssessmentResultRecord[];
}): MatchBreakdown {
  const { opportunity, profile, skills, projects, assessments } = params;

  const userSkillMap = new Map<string, SkillRecord>();
  skills.forEach((s) => userSkillMap.set(s.name.trim().toLowerCase(), s));

  const reqSkills = opportunity.requiredSkills;
  const prefSkills = opportunity.preferredSkills;

  const matchingSkills: string[] = [];
  const missingSkills: string[] = [];

  let matchedWeight = 0;
  reqSkills.forEach((req) => {
    const found = userSkillMap.get(req.trim().toLowerCase());
    if (found) {
      matchingSkills.push(req);
      // Scale by confidence score (minimum 0.7 credit for having the skill)
      matchedWeight += 0.7 + 0.3 * (found.confidenceScore / 100);
    } else {
      missingSkills.push(req);
    }
  });

  let prefMatched = 0;
  prefSkills.forEach((pref) => {
    if (userSkillMap.has(pref.trim().toLowerCase())) {
      prefMatched += 1;
      if (!matchingSkills.includes(pref)) matchingSkills.push(pref);
    }
  });

  const reqRatio = reqSkills.length > 0 ? matchedWeight / reqSkills.length : 1;
  const prefRatio = prefSkills.length > 0 ? prefMatched / prefSkills.length : 1;
  const skillsScore = Math.round(Math.min(40, reqRatio * 34 + prefRatio * 6));

  // Experience (0..25)
  const expCount = profile?.experience.length ?? 0;
  const assessmentBonus = assessments.length > 0 ? 5 : 0;
  const experienceScore = Math.min(25, expCount * 10 + assessmentBonus);

  // Portfolio (0..20)
  const matchingProjectTech = projects.filter((p) =>
    p.technologies.some((t) =>
      reqSkills.concat(prefSkills).some((r) => r.toLowerCase() === t.toLowerCase())
    )
  ).length;
  const portfolioScore = Math.min(20, projects.length * 6 + matchingProjectTech * 4);

  // Requirements (0..15): education + languages + work mode alignment
  let requirementsScore = 0;
  if (profile) {
    if (profile.education.length > 0) requirementsScore += 6;
    if (profile.languages.length > 0) requirementsScore += 5;
    if (
      profile.workMode === 'flexible' ||
      profile.workMode === opportunity.workMode
    ) {
      requirementsScore += 4;
    } else {
      requirementsScore += 2;
    }
  }
  requirementsScore = Math.min(15, requirementsScore);

  const overallScore = Math.min(100, skillsScore + experienceScore + portfolioScore + requirementsScore);

  const explanation =
    matchingSkills.length > 0
      ? `Matches ${matchingSkills.length} key skills (${matchingSkills.slice(0, 4).join(', ')})${
          missingSkills.length > 0 ? ` with ${missingSkills.length} gap(s) in ${missingSkills.join(', ')}` : ''
        }. Supported by ${projects.length} portfolio project(s) and ${assessments.length} verified assessment(s).`
      : 'Limited direct skill overlap currently documented on passport.';

  return {
    overallScore,
    skillsScore,
    experienceScore,
    portfolioScore,
    requirementsScore,
    matchingSkills,
    missingSkills,
    explanation,
  };
}
