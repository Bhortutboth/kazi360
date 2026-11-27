import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Compass,
  FileBadge2,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { calculateOpportunityMatch } from '../../lib/scoring';
import { getProfileSuggestionsWithAi } from '../../lib/aiClient';
import { ProvenanceLabel } from '../ProvenanceLabel';

export function ProfessionalDashboard() {
  const {
    profile,
    skills,
    credentials,
    portfolio,
    assessmentResults,
    opportunities,
    notifications,
    passportCompletion,
    readiness,
    setRoute,
    openPassportVerifier,
  } = useApp();

  const [aiStatus, setAiStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [aiError, setAiError] = useState('');
  const [suggestions, setSuggestions] = useState<{
    headlineSuggestion: string;
    suggestions: string[];
  } | null>(null);

  const recommendedOpps = opportunities
    .map((opp) => ({
      opp,
      match: calculateOpportunityMatch({
        opportunity: opp,
        profile,
        skills,
        projects: portfolio,
        assessments: assessmentResults,
      }),
    }))
    .sort((a, b) => b.match.overallScore - a.match.overallScore);

  const handleGenerateProfileSuggestions = async () => {
    setAiStatus('loading');
    setAiError('');
    try {
      const result = await getProfileSuggestionsWithAi({
        profile: {
          headline: profile.headline,
          summary: profile.summary,
          location: profile.location,
          educationCount: profile.education.length,
          experienceCount: profile.experience.length,
        },
        skills: skills.map((s) => ({
          name: s.name,
          level: s.level,
          evidenceCount: s.evidenceCount,
          confidenceScore: s.confidenceScore,
        })),
        projects: portfolio.map((p) => ({ title: p.title, technologies: p.technologies, outcome: p.outcome })),
      });
      setSuggestions(result);
      setAiStatus('success');
    } catch (err) {
      setAiStatus('error');
      setAiError(err instanceof Error ? err.message : 'Unable to reach Gemini AI service.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          {profile.avatarUrl && (
            <img
              src={profile.avatarUrl}
              alt={profile.fullName}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
            />
          )}
          <div>
            <p className="text-xs font-mono text-slate-500">
              PASSPORT ID: {profile.passportId} · {profile.location}
            </p>
            <h1 className="font-display text-2xl font-bold text-slate-950 mt-0.5">
              Welcome back, {profile.fullName}
            </h1>
            <p className="text-sm text-slate-600">{profile.headline}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => openPassportVerifier(profile.passportId)}
            className="px-4 py-2 border border-slate-300 text-slate-900 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            Preview Employer View
          </button>
          <button
            type="button"
            onClick={() => setRoute('skills')}
            className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            Add Credential / Evidence
          </button>
        </div>
      </div>

      {/* 4 KPI Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Work Passport Completion</p>
          <p className="font-mono text-3xl font-bold text-slate-950 tabular-nums mt-2">
            {passportCompletion}%
          </p>
          <div className="h-1.5 bg-slate-100 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-slate-900 rounded-full" style={{ width: `${passportCompletion}%` }} />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Work-Readiness Score</p>
          <p className="font-mono text-3xl font-bold text-emerald-700 tabular-nums mt-2">
            {readiness.overallScore}%
          </p>
          <button
            type="button"
            onClick={() => setRoute('readiness')}
            className="text-xs text-slate-600 hover:text-slate-950 mt-2 inline-flex items-center gap-1"
          >
            <span>View 6-dimension rubric</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Verified & Evidenced Skills</p>
          <p className="font-mono text-3xl font-bold text-slate-950 tabular-nums mt-2">
            {skills.filter((s) => s.evidenceCount > 0).length} / {skills.length}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            {assessmentResults.length} practical assessment(s) scored
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Credentials Documented</p>
          <p className="font-mono text-3xl font-bold text-slate-950 tabular-nums mt-2">
            {credentials.length}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            {portfolio.length} portfolio project(s) attached
          </p>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Recommended Opportunities + Skills */}
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-950">
                  Recommended Opportunities
                </h2>
                <p className="text-xs text-slate-500">
                  Ranked by transparent weighted match against your Work Passport
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRoute('opportunities')}
                className="text-xs font-medium text-slate-800 hover:text-slate-950 inline-flex items-center gap-1"
              >
                <span>Explore All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-slate-200">
              {recommendedOpps.slice(0, 3).map(({ opp, match }) => (
                <div key={opp.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-950">{opp.title}</h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {opp.organization} · {opp.location} ·{' '}
                        <span className="capitalize">{opp.workMode}</span>
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-lg font-bold text-emerald-700 tabular-nums">
                        {match.overallScore}% Match
                      </p>
                      <p className="text-[11px] font-mono text-slate-500 tabular-nums">
                        Skills {match.skillsScore}/40 · Port {match.portfolioScore}/20
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 mt-2">{match.explanation}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Top Skills Snapshot */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-semibold text-slate-950">
                Evidenced Skills Snapshot
              </h2>
              <button
                type="button"
                onClick={() => setRoute('skills')}
                className="text-xs font-medium text-slate-800 hover:text-slate-950 inline-flex items-center gap-1"
              >
                <span>Manage Skills</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-slate-200">
              {skills.slice(0, 5).map((skill) => (
                <div key={skill.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">{skill.name}</p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      Evidence: {skill.evidenceCount} · Confidence: {skill.confidenceScore}%
                    </p>
                  </div>
                  <ProvenanceLabel provenance={skill.provenance} />
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Missing Evidence + AI Profile Suggestions + Recent Activity */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-4 h-4 text-amber-700" />
              <h2 className="font-display text-base font-semibold text-slate-950">
                Missing Evidence & Next Actions
              </h2>
            </div>
            {readiness.missingEvidence.length === 0 ? (
              <div className="flex items-center gap-2 text-sm text-emerald-700 py-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>All core Work Passport evidence tracks are populated.</span>
              </div>
            ) : (
              <ul className="space-y-2.5 text-sm text-slate-700">
                {readiness.missingEvidence.map((item, idx) => (
                  <li key={idx} className="pb-2.5 border-b border-slate-100 last:border-b-0 last:pb-0">
                    {item}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setRoute('assessments')}
                className="px-3 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 transition-colors"
              >
                Take Skill Assessment
              </button>
              <button
                type="button"
                onClick={() => setRoute('readiness')}
                className="px-3 py-1.5 border border-slate-300 text-slate-800 text-xs font-medium rounded-lg hover:bg-slate-50 transition-colors"
              >
                Review Checklists
              </button>
            </div>
          </section>

          {/* Gemini AI Profile Improvement Suggestions */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-700" />
                <h2 className="font-display text-base font-semibold text-slate-950">
                  AI Profile Improvement Advisor
                </h2>
              </div>
              <button
                type="button"
                disabled={aiStatus === 'loading'}
                onClick={handleGenerateProfileSuggestions}
                className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap"
              >
                {aiStatus === 'loading' ? 'Analyzing...' : 'Analyze Passport'}
              </button>
            </div>
            <p className="text-xs text-slate-600 mb-3">
              Uses Gemini to suggest concrete improvements grounded in your documented skills and
              portfolio.
            </p>

            {aiStatus === 'error' && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-900">
                <p className="font-medium">AI Advisor Unavailable</p>
                <p className="mt-1 text-amber-800">{aiError}</p>
                <p className="mt-2 text-slate-700">
                  Manual tip: Link a practical assessment to React or TypeScript to raise your
                  technical confidence above 75%.
                </p>
              </div>
            )}

            {aiStatus === 'success' && suggestions && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div>
                  <p className="text-[11px] font-mono text-slate-500">SUGGESTED HEADLINE</p>
                  <p className="text-sm font-medium text-slate-900 mt-0.5">
                    {suggestions.headlineSuggestion}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-mono text-slate-500 mb-1">PRIORITY IMPROVEMENTS</p>
                  <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                    {suggestions.suggestions.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </section>

          {/* Recent Activity */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-base font-semibold text-slate-950 mb-3">
              Recent Activity
            </h2>
            <div className="space-y-3">
              {notifications.slice(0, 4).map((n) => (
                <div key={n.id} className="pb-3 border-b border-slate-100 last:border-b-0 last:pb-0">
                  <p className="text-xs font-semibold text-slate-900">{n.title}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{n.body}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Quick Nav Footer Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => setRoute('opportunities')}
          className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-5 text-left flex items-center justify-between transition-colors"
        >
          <div className="flex items-center gap-3">
            <Compass className="w-5 h-5 text-slate-900" />
            <div>
              <p className="text-sm font-semibold text-slate-950">Discover Matched Opportunities</p>
              <p className="text-xs text-slate-500">View score breakdowns and prepare applications</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-500" />
        </button>
        <button
          type="button"
          onClick={() => setRoute('invoices')}
          className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-5 text-left flex items-center justify-between transition-colors"
        >
          <div className="flex items-center gap-3">
            <FileBadge2 className="w-5 h-5 text-slate-900" />
            <div>
              <p className="text-sm font-semibold text-slate-950">Payment Readiness & Invoices</p>
              <p className="text-xs text-slate-500">Configure payout setup and generate printable invoices</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-500" />
        </button>
      </div>
    </div>
  );
}
