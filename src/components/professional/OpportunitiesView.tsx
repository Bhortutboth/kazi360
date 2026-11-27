import { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Search,
  Send,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { calculateOpportunityMatch } from '../../lib/scoring';
import { getApplicationPrepWithAi, getMatchExplanationWithAi } from '../../lib/aiClient';

export function OpportunitiesView() {
  const {
    opportunities,
    profile,
    skills,
    portfolio,
    assessmentResults,
    savedOpportunityIds,
    applications,
    toggleSaveOpportunity,
    submitApplication,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [workModeFilter, setWorkModeFilter] = useState<'all' | 'remote' | 'hybrid' | 'onsite'>('all');
  const [savedOnly, setSavedOnly] = useState(false);

  const [aiMatchExplanations, setAiMatchExplanations] = useState<
    Record<string, { explanation: string; strengths: string[]; gaps: string[] }>
  >({});
  const [matchLoadingId, setMatchLoadingId] = useState<string | null>(null);
  const [matchErrorId, setMatchErrorId] = useState<string | null>(null);

  const [prepTargetId, setPrepTargetId] = useState<string | null>(null);
  const [prepLoading, setPrepLoading] = useState(false);
  const [prepData, setPrepData] = useState<{ coverNote: string; talkingPoints: string[] } | null>(null);
  const [coverNoteDraft, setCoverNoteDraft] = useState('');

  const ranked = useMemo(() => {
    return opportunities
      .filter((opp) => {
        if (workModeFilter !== 'all' && opp.workMode !== workModeFilter) return false;
        if (savedOnly && !savedOpportunityIds.includes(opp.id)) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const hay = `${opp.title} ${opp.organization} ${opp.location} ${opp.requiredSkills.join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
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
  }, [opportunities, workModeFilter, savedOnly, savedOpportunityIds, searchQuery, profile, skills, portfolio, assessmentResults]);

  const handleAiMatchExplain = async (oppId: string) => {
    const item = ranked.find((r) => r.opp.id === oppId);
    if (!item) return;
    setMatchLoadingId(oppId);
    setMatchErrorId(null);
    try {
      const res = await getMatchExplanationWithAi({
        candidateSummary: {
          name: profile.fullName,
          headline: profile.headline,
          skills: skills.map((s) => ({
            name: s.name,
            confidenceScore: s.confidenceScore,
            evidenceCount: s.evidenceCount,
            provenance: s.provenance,
          })),
          projects: portfolio.map((p) => p.title),
          assessments: assessmentResults.map((a) => `${a.skillName}: ${a.score}%`),
        },
        opportunity: {
          title: item.opp.title,
          organization: item.opp.organization,
          requiredSkills: item.opp.requiredSkills,
          preferredSkills: item.opp.preferredSkills,
          workMode: item.opp.workMode,
        },
        scoreBreakdown: {
          overallScore: item.match.overallScore,
          skills: `${item.match.skillsScore}/40`,
          experience: `${item.match.experienceScore}/25`,
          portfolio: `${item.match.portfolioScore}/20`,
          requirements: `${item.match.requirementsScore}/15`,
          matchingSkills: item.match.matchingSkills,
          missingSkills: item.match.missingSkills,
        },
      });
      setAiMatchExplanations((prev) => ({ ...prev, [oppId]: res }));
    } catch {
      setMatchErrorId(oppId);
    } finally {
      setMatchLoadingId(null);
    }
  };

  const handleOpenPrep = async (oppId: string) => {
    const item = ranked.find((r) => r.opp.id === oppId);
    if (!item) return;
    setPrepTargetId(oppId);
    setPrepLoading(true);
    setPrepData(null);
    setCoverNoteDraft(
      `Sharing my KAZI360 Work Passport (${profile.passportId}) for ${item.opp.title}. Matching skills: ${item.match.matchingSkills.join(', ')}.`
    );

    try {
      const res = await getApplicationPrepWithAi({
        candidateSummary: {
          name: profile.fullName,
          passportId: profile.passportId,
          headline: profile.headline,
          skills: skills.map((s) => `${s.name} (${s.confidenceScore}% confidence)`),
          projects: portfolio.map((p) => `${p.title}: ${p.outcome}`),
        },
        opportunity: {
          title: item.opp.title,
          organization: item.opp.organization,
          requiredSkills: item.opp.requiredSkills,
        },
      });
      setPrepData(res);
      setCoverNoteDraft(res.coverNote);
    } catch {
      setPrepData({
        coverNote: `Sharing my KAZI360 Work Passport (${profile.passportId}) for ${item.opp.title}. My evidence covers ${item.match.matchingSkills.join(', ')} with ${portfolio.length} documented projects.`,
        talkingPoints: [
          `Highlight documented evidence behind ${item.match.matchingSkills[0] || 'core skills'}.`,
          `Walk through measurable outcomes from ${portfolio[0]?.title || 'your recent project'}.`,
          'Confirm remote timezone availability and payment readiness.',
        ],
      });
    } finally {
      setPrepLoading(false);
    }
  };

  const handleApply = async (oppId: string, employerId: string, matchScore: number) => {
    await submitApplication(oppId, employerId, matchScore, coverNoteDraft);
    setPrepTargetId(null);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-950">Opportunity Matching</h1>
        <p className="text-sm text-slate-600 mt-1">
          Every match shows a transparent weighted score out of 100 (Skills 40 · Experience 25 ·
          Portfolio 20 · Requirements 15).
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search roles, skills, or organizations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            {(['all', 'remote', 'hybrid', 'onsite'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setWorkModeFilter(mode)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                  workModeFilter === mode
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setSavedOnly((s) => !s)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${
              savedOnly
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved ({savedOpportunityIds.length})</span>
          </button>
        </div>
      </div>

      {/* Opportunity List */}
      {ranked.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-semibold text-slate-900">No matching opportunities found</p>
          <p className="text-xs text-slate-500 mt-1">Adjust your search or work-mode filter.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {ranked.map(({ opp, match }) => {
            const isSaved = savedOpportunityIds.includes(opp.id);
            const existingApp = applications.find((a) => a.opportunityId === opp.id);
            const aiDetail = aiMatchExplanations[opp.id];

            return (
              <article key={opp.id} className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                      <span className="font-medium text-slate-800">{opp.organization}</span>
                      <span aria-hidden="true">·</span>
                      <span>{opp.location}</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{opp.workMode}</span>
                      <span aria-hidden="true">·</span>
                      <span>{opp.compensation}</span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-slate-950">{opp.title}</h2>
                  </div>

                  <div className="text-right">
                    <p className="font-mono text-2xl font-bold text-emerald-700 tabular-nums">
                      {match.overallScore}% Match
                    </p>
                    <p className="text-xs font-mono text-slate-600 tabular-nums mt-0.5">
                      Skills: {match.skillsScore}/40 · Exp: {match.experienceScore}/25 · Port:{' '}
                      {match.portfolioScore}/20 · Req: {match.requirementsScore}/15
                    </p>
                  </div>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">{opp.description}</p>

                {/* Why You Match Breakdown */}
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-mono font-semibold text-slate-700">WHY YOU MATCH</p>
                    <button
                      type="button"
                      disabled={matchLoadingId === opp.id}
                      onClick={() => handleAiMatchExplain(opp.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800 hover:text-emerald-950"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>
                        {matchLoadingId === opp.id ? 'Explaining...' : 'Generate AI Match Analysis'}
                      </span>
                    </button>
                  </div>

                  <p className="text-xs text-slate-700">{aiDetail?.explanation || match.explanation}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                    <div>
                      <span className="font-medium text-emerald-800">Matching Skills: </span>
                      <span className="text-slate-700">
                        {match.matchingSkills.length > 0 ? match.matchingSkills.join(' · ') : 'None yet'}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-amber-800">Missing / Unverified Skills: </span>
                      <span className="text-slate-700">
                        {match.missingSkills.length > 0 ? match.missingSkills.join(' · ') : 'All required skills covered'}
                      </span>
                    </div>
                  </div>

                  {aiDetail && (
                    <div className="pt-2 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <p className="font-semibold text-slate-900 mb-1">Key Strengths</p>
                        <ul className="list-disc pl-4 space-y-1 text-slate-700">
                          {aiDetail.strengths.map((s, i) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 mb-1">Focus Gaps</p>
                        <ul className="list-disc pl-4 space-y-1 text-slate-700">
                          {aiDetail.gaps.map((g, i) => (
                            <li key={i}>{g}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                  {matchErrorId === opp.id && (
                    <p className="text-xs text-amber-800">
                      Live AI analysis unavailable; deterministic weighted breakdown shown above.
                    </p>
                  )}
                </div>

                {/* Application Prep & Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
                  <p className="text-xs text-slate-500">
                    Deadline: <span className="font-mono">{opp.applicationDeadline}</span> ·{' '}
                    {opp.languageRequirement}
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleSaveOpportunity(opp.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-300 text-xs font-medium text-slate-800 rounded-lg hover:bg-slate-50"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>{isSaved ? 'Saved' : 'Save'}</span>
                    </button>

                    {existingApp ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium rounded-lg">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span className="capitalize">Applied ({existingApp.status})</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleOpenPrep(opp.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Prepare & Apply with Passport</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Inline Application Prep Drawer */}
                {prepTargetId === opp.id && (
                  <div className="border-t border-slate-200 pt-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-slate-900">
                        Application Preparation ({profile.passportId})
                      </p>
                      <button
                        type="button"
                        onClick={() => setPrepTargetId(null)}
                        className="text-xs text-slate-500 hover:text-slate-900"
                      >
                        Cancel
                      </button>
                    </div>
                    {prepLoading ? (
                      <p className="text-xs text-slate-600">Preparing tailored application note...</p>
                    ) : (
                      <>
                        {prepData && prepData.talkingPoints.length > 0 && (
                          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-700">
                            <p className="font-semibold text-slate-900 mb-1">Interview Talking Points</p>
                            <ul className="list-disc pl-4 space-y-1">
                              {prepData.talkingPoints.map((tp, idx) => (
                                <li key={idx}>{tp}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        <textarea
                          rows={3}
                          value={coverNoteDraft}
                          onChange={(e) => setCoverNoteDraft(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleApply(opp.id, opp.employerId, match.overallScore)}
                            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg"
                          >
                            Submit Application & Share Work Passport
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
