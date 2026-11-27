import React, { useMemo, useState } from 'react';
import { Briefcase, Plus, ShieldCheck, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEMO_OTHER_CANDIDATES } from '../../data/seedData';
import { calculateOpportunityMatch } from '../../lib/scoring';
import { ProvenanceLabel } from '../ProvenanceLabel';
import type { ApplicationRecord, OpportunityRecord } from '../../types/kazi';

export function EmployerPortal() {
  const {
    opportunities,
    applications,
    profile,
    skills,
    portfolio,
    assessmentResults,
    readiness,
    createOpportunity,
    updateApplicationStatus,
    openPassportVerifier,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'post' | 'matching'>('overview');
  const [selectedOppId, setSelectedOppId] = useState<string>(opportunities[0]?.id ?? '');

  // Post Opportunity 12-field form
  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('KaziTech Solutions');
  const [location, setLocation] = useState('London / Remote');
  const [workMode, setWorkMode] = useState<OpportunityRecord['workMode']>('remote');
  const [contractType, setContractType] = useState<OpportunityRecord['contractType']>('full_time');
  const [compensation, setCompensation] = useState('$1,800 – $2,400 / month');
  const [requiredSkillsText, setRequiredSkillsText] = useState('JavaScript, React, TypeScript');
  const [preferredSkillsText, setPreferredSkillsText] = useState('Node.js, PostgreSQL / SQL');
  const [experienceLevel, setExperienceLevel] = useState('1–2 years project or contract experience');
  const [educationRequirement, setEducationRequirement] = useState(
    'Diploma, degree coursework, or verified portfolio evidence'
  );
  const [languageRequirement, setLanguageRequirement] = useState('English (Professional)');
  const [applicationDeadline, setApplicationDeadline] = useState('2026-12-31');
  const [description, setDescription] = useState('');
  const [postedBanner, setPostedBanner] = useState(false);

  const activeOpp = opportunities.find((o) => o.id === selectedOppId) || opportunities[0];

  const rankedCandidates = useMemo(() => {
    if (!activeOpp) return [];

    // Compute real match for Amina Deng (live profile state)
    const aminaMatch = calculateOpportunityMatch({
      opportunity: activeOpp,
      profile,
      skills,
      projects: portfolio,
      assessments: assessmentResults,
    });

    const aminaEntry = {
      userId: profile.userId,
      passportId: profile.passportId,
      fullName: profile.fullName,
      headline: profile.headline,
      location: profile.location,
      readinessScore: readiness.overallScore,
      match: aminaMatch,
      skills: skills.map((s) => ({
        name: s.name,
        confidence: s.confidenceScore,
        evidenceCount: s.evidenceCount,
        provenance: s.provenance,
      })),
      evidenceSummary: `${skills.reduce((a, b) => a + b.evidenceCount, 0)} evidence items · ${portfolio.length} projects · ${assessmentResults.length} assessment(s)`,
    };

    const others = DEMO_OTHER_CANDIDATES.map((cand) => {
      const req = activeOpp.requiredSkills;
      const pref = activeOpp.preferredSkills;
      const candSkillMap = new Map(cand.skills.map((s) => [s.name.toLowerCase(), s]));
      const matchingSkills: string[] = [];
      const missingSkills: string[] = [];
      let matchedWeight = 0;

      req.forEach((r) => {
        const found = candSkillMap.get(r.toLowerCase());
        if (found) {
          matchingSkills.push(r);
          matchedWeight += 0.7 + 0.3 * (found.confidence / 100);
        } else {
          missingSkills.push(r);
        }
      });

      const skillsScore = Math.round(
        Math.min(40, (req.length > 0 ? matchedWeight / req.length : 1) * 34 + (pref.length > 0 ? 3 : 6))
      );
      const experienceScore = Math.min(25, cand.experienceCount * 8 + cand.assessmentCount * 4);
      const portfolioScore = Math.min(20, cand.projectCount * 6);
      const requirementsScore = Math.min(15, 6 + 5 + (cand.workMode === activeOpp.workMode ? 4 : 2));
      const overallScore = Math.min(100, skillsScore + experienceScore + portfolioScore + requirementsScore);

      return {
        userId: cand.userId,
        passportId: cand.passportId,
        fullName: cand.fullName,
        headline: cand.headline,
        location: cand.location,
        readinessScore: cand.readinessScore,
        match: {
          overallScore,
          skillsScore,
          experienceScore,
          portfolioScore,
          requirementsScore,
          matchingSkills,
          missingSkills,
          explanation: `Covers ${matchingSkills.length} of ${req.length} required skills with ${cand.projectCount} documented projects and ${cand.assessmentCount} verified assessment(s).`,
        },
        skills: cand.skills,
        evidenceSummary: `${cand.skills.reduce((a, b) => a + b.evidenceCount, 0)} evidence items · ${cand.projectCount} projects · ${cand.assessmentCount} assessment(s)`,
      };
    });

    return [aminaEntry, ...others].sort((a, b) => b.match.overallScore - a.match.overallScore);
  }, [activeOpp, profile, skills, portfolio, assessmentResults, readiness.overallScore]);

  const handlePostOpportunity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !organization.trim()) return;
    const created = await createOpportunity({
      title: title.trim(),
      organization: organization.trim(),
      location: location.trim(),
      workMode,
      contractType,
      compensation: compensation.trim(),
      requiredSkills: requiredSkillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      preferredSkills: preferredSkillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      experienceLevel: experienceLevel.trim(),
      educationRequirement: educationRequirement.trim(),
      languageRequirement: languageRequirement.trim(),
      applicationDeadline,
      description:
        description.trim() ||
        'Remote engineering role evaluating candidates on verified portfolio evidence and practical skill assessments.',
      status: 'open',
    });

    setSelectedOppId(created.id);
    setTitle('');
    setDescription('');
    setPostedBanner(true);
    setTimeout(() => setPostedBanner(false), 3500);
    setActiveTab('matching');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-950">
            Employer Talent Portal · KaziTech Solutions
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Post opportunities, inspect transparent candidate match breakdowns, and verify KAZI360 Work Passports.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
          {[
            { id: 'overview', label: 'Dashboard' },
            { id: 'matching', label: 'Candidate Matching' },
            { id: 'post', label: 'Post Opportunity' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Employer KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Active Opportunities</p>
          <p className="font-mono text-3xl font-bold text-slate-950 tabular-nums mt-2">
            {opportunities.filter((o) => o.status === 'open').length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Applicants Received</p>
          <p className="font-mono text-3xl font-bold text-slate-950 tabular-nums mt-2">
            {applications.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Recommended Candidates</p>
          <p className="font-mono text-3xl font-bold text-emerald-700 tabular-nums mt-2">
            {rankedCandidates.filter((c) => c.match.overallScore >= 70).length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Verified Passports Available</p>
          <p className="font-mono text-3xl font-bold text-slate-950 tabular-nums mt-2">
            {rankedCandidates.length}
          </p>
        </div>
      </div>

      {postedBanner && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-sm text-emerald-900">
          Opportunity published and candidate match scores updated below.
        </div>
      )}

      {/* TAB 1: Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-slate-950">
                Active Opportunities
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('post')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Role</span>
              </button>
            </div>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
              {opportunities.map((opp) => (
                <div key={opp.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">{opp.title}</p>
                    <p className="text-xs text-slate-600">
                      {opp.organization} · {opp.location} · <span className="capitalize">{opp.workMode}</span>
                    </p>
                    <p className="text-xs font-mono text-slate-500 mt-1">
                      Required: {opp.requiredSkills.join(', ')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOppId(opp.id);
                      setActiveTab('matching');
                    }}
                    className="px-3 py-1.5 border border-slate-300 text-xs font-medium text-slate-800 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                  >
                    Inspect Matches
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-slate-900" />
              <h2 className="font-display text-lg font-semibold text-slate-950">
                Recent Applicants
              </h2>
            </div>

            {applications.length === 0 ? (
              <p className="text-sm text-slate-500">No applications submitted yet.</p>
            ) : (
              <div className="space-y-3">
                {applications.map((app) => {
                  const opp = opportunities.find((o) => o.id === app.opportunityId);
                  return (
                    <div key={app.id} className="border border-slate-200 rounded-lg p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-slate-950">
                            {app.passportId === profile.passportId ? profile.fullName : app.passportId}
                          </p>
                          <p className="text-xs text-slate-600">
                            Applied for: {opp?.title || app.opportunityId}
                          </p>
                        </div>
                        <span className="font-mono text-sm font-bold text-emerald-700 tabular-nums">
                          {app.matchScore}% Match
                        </span>
                      </div>
                      <p className="text-xs text-slate-700">{app.coverNote}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                        <select
                          aria-label="Application status"
                          value={app.status}
                          onChange={(e) =>
                            updateApplicationStatus(app.id, e.target.value as ApplicationRecord['status'])
                          }
                          className="px-2.5 py-1 border border-slate-300 rounded-md text-xs bg-white"
                        >
                          <option value="submitted">Submitted</option>
                          <option value="shortlisted">Shortlisted</option>
                          <option value="interviewing">Interviewing</option>
                          <option value="accepted">Accepted</option>
                          <option value="declined">Declined</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => openPassportVerifier(app.passportId)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800 hover:underline"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Verify Work Passport</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: Candidate Matching */}
      {activeTab === 'matching' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Briefcase className="w-4 h-4 text-slate-700" />
              <label htmlFor="match-opp-select" className="text-sm font-medium text-slate-800">
                Matching Candidates For:
              </label>
              <select
                id="match-opp-select"
                value={activeOpp?.id || ''}
                onChange={(e) => setSelectedOppId(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                {opportunities.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.title} ({o.organization})
                  </option>
                ))}
              </select>
            </div>
            {activeOpp && (
              <p className="text-xs font-mono text-slate-500">
                Required: {activeOpp.requiredSkills.join(' · ')}
              </p>
            )}
          </div>

          <div className="space-y-4">
            {rankedCandidates.map((cand) => (
              <div key={cand.passportId} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-mono text-slate-500">
                      PASSPORT: {cand.passportId} · {cand.location} · Work Readiness:{' '}
                      <span className="text-slate-900 font-semibold">{cand.readinessScore}%</span>
                    </p>
                    <h3 className="font-display text-lg font-bold text-slate-950 mt-0.5">
                      {cand.fullName}
                    </h3>
                    <p className="text-sm text-slate-600">{cand.headline}</p>
                  </div>

                  <div className="text-right">
                    <p className="font-mono text-2xl font-bold text-emerald-700 tabular-nums">
                      {cand.match.overallScore}% Match
                    </p>
                    <p className="text-xs font-mono text-slate-600 tabular-nums">
                      Skills {cand.match.skillsScore}/40 · Exp {cand.match.experienceScore}/25 ·
                      Port {cand.match.portfolioScore}/20 · Req {cand.match.requirementsScore}/15
                    </p>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 text-xs">
                  <p className="text-slate-700">{cand.match.explanation}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                    <p>
                      <span className="font-semibold text-emerald-800">Matching Skills: </span>
                      <span className="text-slate-700">
                        {cand.match.matchingSkills.join(' · ') || 'None'}
                      </span>
                    </p>
                    <p>
                      <span className="font-semibold text-amber-800">Missing Skills: </span>
                      <span className="text-slate-700">
                        {cand.match.missingSkills.join(' · ') || 'None'}
                      </span>
                    </p>
                  </div>
                  <p className="font-mono text-slate-600 pt-1">Evidence: {cand.evidenceSummary}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-200">
                  <div className="flex flex-wrap items-center gap-4">
                    {cand.skills.slice(0, 3).map((s) => (
                      <div key={s.name} className="text-xs">
                        <span className="font-semibold text-slate-900">{s.name}</span>{' '}
                        <span className="font-mono text-slate-600">({s.confidence}%)</span>{' '}
                        <ProvenanceLabel provenance={s.provenance} />
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => openPassportVerifier(cand.passportId)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 whitespace-nowrap"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Open KAZI360 Passport</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Post Opportunity */}
      {activeTab === 'post' && (
        <form
          onSubmit={handlePostOpportunity}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <h2 className="font-display text-lg font-semibold text-slate-950 pb-3 border-b border-slate-200">
            Post New Opportunity
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Role Title</label>
              <input
                type="text"
                placeholder="e.g. Junior Web Developer"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Organization</label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Work Mode</label>
              <select
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value as OpportunityRecord['workMode'])}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
                <option value="onsite">On-site</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Contract Type</label>
              <select
                value={contractType}
                onChange={(e) => setContractType(e.target.value as OpportunityRecord['contractType'])}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                <option value="full_time">Full-Time</option>
                <option value="part_time">Part-Time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Compensation</label>
              <input
                type="text"
                value={compensation}
                onChange={(e) => setCompensation(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Required Skills (comma-separated)
              </label>
              <input
                type="text"
                value={requiredSkillsText}
                onChange={(e) => setRequiredSkillsText(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Preferred Skills (comma-separated)
              </label>
              <input
                type="text"
                value={preferredSkillsText}
                onChange={(e) => setPreferredSkillsText(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Experience</label>
              <input
                type="text"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Education</label>
              <input
                type="text"
                value={educationRequirement}
                onChange={(e) => setEducationRequirement(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Language</label>
              <input
                type="text"
                value={languageRequirement}
                onChange={(e) => setLanguageRequirement(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Application Deadline
              </label>
              <input
                type="date"
                value={applicationDeadline}
                onChange={(e) => setApplicationDeadline(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Role Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe responsibilities, engineering stack, and team collaboration..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800"
            >
              Publish Opportunity & Rank Candidates
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
