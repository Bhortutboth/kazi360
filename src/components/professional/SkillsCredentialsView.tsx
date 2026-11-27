import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Cpu,
  FileText,
  Plus,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SAMPLE_RAW_CREDENTIAL_TEXT } from '../../data/seedData';
import {
  extractCredentialWithAi,
  getDocumentSummaryWithAi,
  summarizeSkillEvidenceWithAi,
} from '../../lib/aiClient';
import { ProvenanceLabel, VerificationStatusLabel } from '../ProvenanceLabel';
import type { EvidenceType, ProvenanceType, SkillLevel } from '../../types/kazi';

export function SkillsCredentialsView() {
  const {
    skills,
    evidence,
    credentials,
    addSkillWithEvidence,
    addCredential,
    profile,
  } = useApp();

  // Skill expansion & AI evidence summary
  const [expandedSkill, setExpandedSkill] = useState<string | null>(skills[0]?.name ?? null);
  const [skillSummaries, setSkillSummaries] = useState<Record<string, string>>({});
  const [skillSummaryLoading, setSkillSummaryLoading] = useState<string | null>(null);
  const [skillSummaryError, setSkillSummaryError] = useState<string | null>(null);

  // Add Skill / Evidence form
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState<SkillLevel>('intermediate');
  const [newEvType, setNewEvType] = useState<EvidenceType>('portfolio_project');
  const [newEvTitle, setNewEvTitle] = useState('');
  const [newEvSummary, setNewEvSummary] = useState('');

  // Credential Upload & AI Extraction state
  const [docText, setDocText] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileMime, setFileMime] = useState('');
  const [fileBase64, setFileBase64] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);

  // Credential form fields (populated either manually or via AI extraction)
  const [credTitle, setCredTitle] = useState('');
  const [credDocType, setCredDocType] = useState('Certificate');
  const [credInstitution, setCredInstitution] = useState('');
  const [credQualification, setCredQualification] = useState('');
  const [credCandidateName, setCredCandidateName] = useState(profile.fullName);
  const [credIssueDate, setCredIssueDate] = useState('');
  const [credGradYear, setCredGradYear] = useState('');
  const [credSkillsText, setCredSkillsText] = useState('');
  const [credPlainSummary, setCredPlainSummary] = useState('');
  const [credProvenance, setCredProvenance] = useState<ProvenanceType>('EVIDENCE_PROVIDED');
  const [credSavedNotice, setCredSavedNotice] = useState(false);

  // Plain-language summary helper for existing credentials
  const [docSummaryLoadingId, setDocSummaryLoadingId] = useState<string | null>(null);
  const [docSummaries, setDocSummaries] = useState<Record<string, string>>({});

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setFileMime(file.type || 'text/plain');
    setExtractError(null);

    if (file.type.startsWith('text/') || file.name.endsWith('.txt') || file.name.endsWith('.md')) {
      const reader = new FileReader();
      reader.onload = () => {
        setDocText(typeof reader.result === 'string' ? reader.result : '');
        setFileBase64('');
      };
      reader.readAsText(file);
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        const res = typeof reader.result === 'string' ? reader.result : '';
        const base64 = res.includes(',') ? res.split(',')[1] : res;
        setFileBase64(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLoadSampleCredential = () => {
    setFileName('kampala_higher_diploma_transcript.txt');
    setFileMime('text/plain');
    setFileBase64('');
    setDocText(SAMPLE_RAW_CREDENTIAL_TEXT);
    setExtractError(null);
  };

  const handleRunAiExtraction = async () => {
    if (!docText.trim() && !fileBase64) {
      setExtractError('Upload a credential file or paste/load sample document text first.');
      return;
    }
    setExtracting(true);
    setExtractError(null);
    try {
      const { extracted } = await extractCredentialWithAi({
        documentText: docText,
        fileName,
        mimeType: fileMime,
        base64Data: fileBase64 || undefined,
      });
      setCredDocType(extracted.documentType || 'Certificate');
      setCredInstitution(extracted.institution || '');
      setCredQualification(extracted.qualification || '');
      setCredTitle(extracted.qualification || extracted.documentType || 'Uploaded Credential');
      setCredCandidateName(extracted.candidateName || profile.fullName);
      setCredIssueDate(extracted.issueDate || '');
      setCredGradYear(extracted.graduationYear || '');
      setCredSkillsText((extracted.relevantSkills || []).join(', '));
      setCredPlainSummary(extracted.plainSummary || '');
      setCredProvenance('AI_EXTRACTED');
    } catch (err) {
      setExtractError(
        err instanceof Error ? err.message : 'Gemini extraction unavailable. Use structured manual entry below.'
      );
    } finally {
      setExtracting(false);
    }
  };

  const applyLocalExtractionTemplate = () => {
    // Explicit user-triggered local structured parser fallback if API is unreachable
    const text = docText || '';
    const instMatch = text.match(/Institution:\s*(.+)/i);
    const progMatch = text.match(/Program:\s*(.+)/i);
    const dateMatch = text.match(/Issue Date:\s*(.+)/i);
    const yearMatch = text.match(/Graduation Year:\s*(.+)/i);
    setCredDocType('Academic Certificate');
    setCredInstitution(instMatch?.[1]?.trim() || 'Issuing Institution');
    setCredQualification(progMatch?.[1]?.trim() || 'Diploma / Certificate');
    setCredTitle(progMatch?.[1]?.trim() || fileName || 'Uploaded Credential');
    setCredIssueDate(dateMatch?.[1]?.trim() || '2025-11-18');
    setCredGradYear(yearMatch?.[1]?.trim() || '2025');
    setCredSkillsText('JavaScript, TypeScript, React, Node.js');
    setCredPlainSummary('Structured manually from uploaded document text; awaiting review.');
    setCredProvenance('EVIDENCE_PROVIDED');
    setExtractError(null);
  };

  const handleSaveCredential = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!credTitle.trim() || !credInstitution.trim()) return;
    const parsedSkills = credSkillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    await addCredential({
      title: credTitle.trim(),
      documentType: credDocType.trim() || 'Certificate',
      institution: credInstitution.trim(),
      qualification: credQualification.trim() || credTitle.trim(),
      candidateName: credCandidateName.trim() || profile.fullName,
      issueDate: credIssueDate.trim(),
      graduationYear: credGradYear.trim(),
      relevantSkills: parsedSkills,
      sourceProvenance: credProvenance,
      verificationStatus: credProvenance === 'AI_EXTRACTED' ? 'needs_review' : 'evidence_provided',
      fileName: fileName || undefined,
      plainSummary: credPlainSummary.trim() || undefined,
      isShareableSummary: true,
    });

    setCredSavedNotice(true);
    setTimeout(() => setCredSavedNotice(false), 3500);
    setCredTitle('');
    setCredInstitution('');
    setCredQualification('');
    setCredIssueDate('');
    setCredGradYear('');
    setCredSkillsText('');
    setCredPlainSummary('');
    setDocText('');
    setFileName('');
    setFileBase64('');
  };

  const handleSummarizeSkill = async (skillName: string) => {
    const items = evidence.filter((e) => e.skillName.toLowerCase() === skillName.toLowerCase());
    if (items.length === 0) return;
    setSkillSummaryLoading(skillName);
    setSkillSummaryError(null);
    try {
      const { summary } = await summarizeSkillEvidenceWithAi({
        skillName,
        evidenceItems: items.map((i) => ({
          evidenceType: i.evidenceType,
          title: i.title,
          summary: i.summary,
          provenance: i.provenance,
        })),
      });
      setSkillSummaries((prev) => ({ ...prev, [skillName]: summary }));
    } catch (err) {
      setSkillSummaryError(err instanceof Error ? err.message : 'Unable to summarize evidence.');
    } finally {
      setSkillSummaryLoading(null);
    }
  };

  const handleAddSkillEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim() || !newEvTitle.trim()) return;
    await addSkillWithEvidence({
      skillName: newSkillName,
      level: newSkillLevel,
      evidenceType: newEvType,
      evidenceTitle: newEvTitle,
      evidenceSummary: newEvSummary,
      provenance: 'EVIDENCE_PROVIDED',
    });
    setExpandedSkill(newSkillName.trim());
    setNewSkillName('');
    setNewEvTitle('');
    setNewEvSummary('');
  };

  const handlePlainDocSummary = async (credId: string, title: string, content: string) => {
    setDocSummaryLoadingId(credId);
    try {
      const { summary } = await getDocumentSummaryWithAi({ title, content });
      setDocSummaries((prev) => ({ ...prev, [credId]: summary }));
    } catch {
      setDocSummaries((prev) => ({
        ...prev,
        [credId]: 'Live Gemini summary temporarily unavailable. Refer to extracted qualification fields above.',
      }));
    } finally {
      setDocSummaryLoadingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-950">Skills & Credentials</h1>
        <p className="text-sm text-slate-600 mt-1">
          Every skill links directly to supporting evidence. AI-extracted fields are explicitly tagged
          AI-EXTRACTED until verified.
        </p>
      </div>

      {/* Skills Evidence Matrix */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-950">
              Evidence-Backed Skills
            </h2>
            <p className="text-xs text-slate-500">
              Confidence score reflects evidence count, diversity across 5 evidence types, and scored
              assessments.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
          {skills.map((skill) => {
            const isOpen = expandedSkill === skill.name;
            const skillEv = evidence.filter(
              (e) => e.skillName.toLowerCase() === skill.name.toLowerCase()
            );
            return (
              <div key={skill.id} className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setExpandedSkill(isOpen ? null : skill.name)}
                    className="flex items-center gap-3 text-left flex-1 min-w-[200px]"
                  >
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                    )}
                    <div>
                      <p className="text-sm font-semibold text-slate-950">{skill.name}</p>
                      <p className="text-xs text-slate-600 tabular-nums">
                        Level: <span className="capitalize">{skill.level}</span> · Evidence:{' '}
                        <span className="font-mono font-semibold text-slate-900">
                          {skill.evidenceCount}
                        </span>{' '}
                        · Confidence:{' '}
                        <span className="font-mono font-semibold text-emerald-700">
                          {skill.confidenceScore}%
                        </span>{' '}
                        · Updated {skill.lastUpdated}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-4">
                    <ProvenanceLabel provenance={skill.provenance} />
                    <button
                      type="button"
                      disabled={skillSummaryLoading === skill.name || skillEv.length === 0}
                      onClick={() => handleSummarizeSkill(skill.name)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-800 rounded-lg disabled:opacity-50 whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                      <span>
                        {skillSummaryLoading === skill.name ? 'Summarizing...' : 'AI Evidence Brief'}
                      </span>
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="mt-4 pl-7 space-y-3">
                    {skill.assessmentResult && (
                      <p className="text-xs font-mono text-emerald-800">
                        Assessment Result: {skill.assessmentResult}
                      </p>
                    )}

                    {skillSummaries[skill.name] && (
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-700">
                        <p className="font-mono text-[11px] text-emerald-800 mb-1">
                          AI-GENERATED EVIDENCE BRIEF (FROM YOUR RECORDS)
                        </p>
                        <p>{skillSummaries[skill.name]}</p>
                      </div>
                    )}

                    {skillSummaryError && skillSummaryLoading === null && (
                      <p className="text-xs text-amber-800">{skillSummaryError}</p>
                    )}

                    <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg bg-slate-50">
                      {skillEv.map((ev) => (
                        <div key={ev.id} className="p-3 flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-slate-900">{ev.title}</p>
                            <p className="text-xs text-slate-600 mt-0.5">
                              Type: <span className="capitalize">{ev.evidenceType.replace('_', ' ')}</span>
                              {ev.summary ? ` · ${ev.summary}` : ''}
                            </p>
                          </div>
                          <ProvenanceLabel provenance={ev.provenance} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Add Skill Evidence Form */}
        <form onSubmit={handleAddSkillEvidence} className="mt-6 pt-5 border-t border-slate-200 space-y-3">
          <p className="text-xs font-semibold text-slate-900">Document Skill & Supporting Evidence</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="Skill name (e.g. TypeScript)"
              value={newSkillName}
              onChange={(e) => setNewSkillName(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              required
            />
            <select
              value={newSkillLevel}
              onChange={(e) => setNewSkillLevel(e.target.value as SkillLevel)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="foundational">Foundational</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
              <option value="expert">Expert</option>
            </select>
            <select
              value={newEvType}
              onChange={(e) => setNewEvType(e.target.value as EvidenceType)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="certificate">Certificate</option>
              <option value="portfolio_project">Portfolio Project</option>
              <option value="work_experience">Work Experience</option>
              <option value="reference">Reference</option>
            </select>
            <input
              type="text"
              placeholder="Evidence title"
              value={newEvTitle}
              onChange={(e) => setNewEvTitle(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              required
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              placeholder="Evidence summary (what does this prove?)"
              value={newEvSummary}
              onChange={(e) => setNewEvSummary(e.target.value)}
              className="flex-1 min-w-[240px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Skill Evidence</span>
            </button>
          </div>
        </form>
      </section>

      {/* Credential Upload & AI Extraction */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-950">
              Upload Credential & AI Document Extraction
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Upload a certificate/transcript (PDF, image, or text) or test with a sample transcript.
              Extracted fields remain tagged <span className="font-mono">AI-EXTRACTED</span> until
              reviewed.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLoadSampleCredential}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-xs font-medium text-slate-800 rounded-lg hover:bg-slate-50"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Load Sample Credential Text</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-3">
            <label className="block border border-dashed border-slate-300 rounded-xl p-5 text-center cursor-pointer hover:bg-slate-50 transition-colors">
              <Upload className="w-5 h-5 text-slate-600 mx-auto mb-2" />
              <span className="text-xs font-medium text-slate-900 block">
                {fileName ? `Selected: ${fileName}` : 'Upload Certificate / Transcript (PDF, PNG, JPG, TXT)'}
              </span>
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.txt,.md"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            <div>
              <label htmlFor="cred-raw-text" className="block text-xs font-medium text-slate-700 mb-1">
                Or Paste Credential Text
              </label>
              <textarea
                id="cred-raw-text"
                rows={6}
                value={docText}
                onChange={(e) => setDocText(e.target.value)}
                placeholder="Paste transcript, diploma, or certificate text for Gemini extraction..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono"
              />
            </div>

            <button
              type="button"
              disabled={extracting}
              onClick={handleRunAiExtraction}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors"
            >
              <Cpu className="w-4 h-4" />
              <span>{extracting ? 'Extracting with Gemini AI...' : 'Extract Structured Fields with AI'}</span>
            </button>

            {extractError && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-900 space-y-2">
                <p>{extractError}</p>
                <button
                  type="button"
                  onClick={applyLocalExtractionTemplate}
                  className="underline font-medium text-slate-900"
                >
                  Populate fields using local template instead
                </button>
              </div>
            )}
          </div>

          <form onSubmit={handleSaveCredential} className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-900">Structured Credential Fields</p>
              <ProvenanceLabel provenance={credProvenance} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-600 mb-1">Credential Title</label>
                <input
                  type="text"
                  value={credTitle}
                  onChange={(e) => setCredTitle(e.target.value)}
                  placeholder="e.g. Higher Diploma in Software Engineering"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Document Type</label>
                <input
                  type="text"
                  value={credDocType}
                  onChange={(e) => setCredDocType(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Institution</label>
                <input
                  type="text"
                  value={credInstitution}
                  onChange={(e) => setCredInstitution(e.target.value)}
                  placeholder="Issuing university or institute"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Qualification</label>
                <input
                  type="text"
                  value={credQualification}
                  onChange={(e) => setCredQualification(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Candidate Name on Document</label>
                <input
                  type="text"
                  value={credCandidateName}
                  onChange={(e) => setCredCandidateName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Issue Date</label>
                <input
                  type="text"
                  value={credIssueDate}
                  onChange={(e) => setCredIssueDate(e.target.value)}
                  placeholder="YYYY-MM-DD"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Graduation Year</label>
                <input
                  type="text"
                  value={credGradYear}
                  onChange={(e) => setCredGradYear(e.target.value)}
                  placeholder="2025"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-600 mb-1">
                  Relevant Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={credSkillsText}
                  onChange={(e) => setCredSkillsText(e.target.value)}
                  placeholder="JavaScript, React, TypeScript, Node.js"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-600 mb-1">Plain-Language Summary</label>
                <textarea
                  rows={2}
                  value={credPlainSummary}
                  onChange={(e) => setCredPlainSummary(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              {credSavedNotice ? (
                <span className="text-xs font-medium text-emerald-700">
                  Credential saved & queued for verification review.
                </span>
              ) : (
                <span className="text-xs text-slate-500">
                  Private document file stays restricted to you and authorized reviewers.
                </span>
              )}
              <button
                type="submit"
                className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors"
              >
                Save Credential to Passport
              </button>
            </div>
          </form>
        </div>

        {/* Existing Credentials List */}
        <div className="pt-6 border-t border-slate-200">
          <h3 className="text-sm font-semibold text-slate-950 mb-3">
            Uploaded Credentials ({credentials.length})
          </h3>
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
            {credentials.map((cred) => (
              <div key={cred.id} className="p-4 space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">{cred.title}</p>
                    <p className="text-xs text-slate-600">
                      {cred.documentType} · {cred.institution} · Issued {cred.issueDate || cred.graduationYear}
                      {cred.fileName ? ` · File: ${cred.fileName}` : ''}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <ProvenanceLabel provenance={cred.sourceProvenance} />
                    <VerificationStatusLabel status={cred.verificationStatus} />
                  </div>
                </div>
                {(docSummaries[cred.id] || cred.plainSummary) && (
                  <p className="text-xs text-slate-700 bg-slate-50 border border-slate-100 rounded-lg p-3">
                    {docSummaries[cred.id] || cred.plainSummary}
                  </p>
                )}
                {cred.reviewerNotes && (
                  <p className="text-xs font-mono text-slate-500">
                    Reviewer Note: {cred.reviewerNotes}
                  </p>
                )}
                <div className="flex items-center justify-between pt-1">
                  <p className="text-xs text-slate-500">
                    Skills: {cred.relevantSkills.join(' · ') || 'None tagged'}
                  </p>
                  <button
                    type="button"
                    disabled={docSummaryLoadingId === cred.id}
                    onClick={() =>
                      handlePlainDocSummary(
                        cred.id,
                        cred.title,
                        `${cred.documentType} from ${cred.institution}. Qualification: ${cred.qualification}. Skills: ${cred.relevantSkills.join(', ')}.`
                      )
                    }
                    className="text-xs font-medium text-slate-700 hover:text-slate-950 underline underline-offset-4"
                  >
                    {docSummaryLoadingId === cred.id ? 'Generating...' : 'Refresh Plain-Language Summary'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
