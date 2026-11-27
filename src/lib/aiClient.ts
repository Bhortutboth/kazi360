export interface ExtractedCredentialResult {
  documentType: string;
  institution: string;
  qualification: string;
  candidateName: string;
  issueDate: string;
  graduationYear: string;
  relevantSkills: string[];
  plainSummary: string;
}

export class AiUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AiUnavailableError';
  }
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new AiUnavailableError(data?.error || `Request failed with status ${res.status}`);
  }
  return data as T;
}

export async function extractCredentialWithAi(params: {
  documentText?: string;
  fileName?: string;
  mimeType?: string;
  base64Data?: string;
}): Promise<{ extracted: ExtractedCredentialResult; sourceProvenance: 'AI_EXTRACTED' }> {
  return postJson('/api/ai/extract-credential', params);
}

export async function summarizeSkillEvidenceWithAi(params: {
  skillName: string;
  evidenceItems: Array<{ evidenceType: string; title: string; summary: string; provenance: string }>;
}): Promise<{ summary: string }> {
  return postJson('/api/ai/summarize-evidence', params);
}

export async function getReadinessRecommendationsWithAi(params: {
  scores: Record<string, number>;
  missingEvidence: string[];
}): Promise<{
  summary: string;
  recommendations: Array<{ category: string; action: string; impact: string }>;
}> {
  return postJson('/api/ai/readiness-recommendations', params);
}

export async function getMatchExplanationWithAi(params: {
  candidateSummary: Record<string, unknown>;
  opportunity: Record<string, unknown>;
  scoreBreakdown: Record<string, unknown>;
}): Promise<{ explanation: string; strengths: string[]; gaps: string[] }> {
  return postJson('/api/ai/match-explanation', params);
}

export async function getProfileSuggestionsWithAi(params: {
  profile: Record<string, unknown>;
  skills: Array<Record<string, unknown>>;
  projects: Array<Record<string, unknown>>;
}): Promise<{ headlineSuggestion: string; suggestions: string[] }> {
  return postJson('/api/ai/profile-suggestions', params);
}

export async function getApplicationPrepWithAi(params: {
  candidateSummary: Record<string, unknown>;
  opportunity: Record<string, unknown>;
}): Promise<{ coverNote: string; talkingPoints: string[] }> {
  return postJson('/api/ai/application-prep', params);
}

export async function getDocumentSummaryWithAi(params: {
  title: string;
  content: string;
}): Promise<{ summary: string }> {
  return postJson('/api/ai/document-summary', params);
}
