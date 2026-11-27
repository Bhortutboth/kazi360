import { useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  Lock,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEMO_IDS, DEMO_OTHER_CANDIDATES } from '../../data/seedData';
import { ProvenanceLabel, VerificationStatusLabel } from '../ProvenanceLabel';

export function PublicPassportVerifier() {
  const {
    verifyPassportId,
    openPassportVerifier,
    profile,
    skills,
    evidence,
    portfolio,
    assessmentResults,
    credentials,
    readiness,
    setRoute,
  } = useApp();

  const [lookupInput, setLookupInput] = useState(verifyPassportId);

  const isAmina =
    verifyPassportId.trim().toUpperCase() === profile.passportId.toUpperCase() ||
    verifyPassportId.trim().toUpperCase() === DEMO_IDS.aminaPassportId;

  const otherCandidate = !isAmina
    ? DEMO_OTHER_CANDIDATES.find(
        (c) => c.passportId.toUpperCase() === verifyPassportId.trim().toUpperCase()
      )
    : undefined;

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupInput.trim()) return;
    openPassportVerifier(lookupInput.trim());
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Verifier Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setRoute('landing')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-950"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <form onSubmit={handleLookup} className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="Enter Passport ID (e.g. KAZI-2026-AD84)"
              className="w-full pl-8 pr-3 py-1.5 border border-slate-300 rounded-lg text-xs font-mono"
            />
          </div>
          <button
            type="submit"
            className="px-3 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800"
          >
            Inspect
          </button>
        </form>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500">Demo IDs:</span>
          {[DEMO_IDS.aminaPassportId, 'KAZI-2026-NK19', 'KAZI-2026-TM42'].map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setLookupInput(id);
                openPassportVerifier(id);
              }}
              className={`font-mono px-2 py-1 rounded border text-[11px] ${
                verifyPassportId.toUpperCase() === id
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {id}
            </button>
          ))}
        </div>
      </div>

      {/* Privacy Boundary Banner */}
      <div className="bg-slate-900 text-white rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <p className="text-xs font-mono text-emerald-400">
              KAZI360 EMPLOYER PASSPORT VERIFICATION VIEW
            </p>
            <p className="text-xs text-slate-300 mt-0.5">
              Displays shareable skills, portfolio code, assessment scores, and credential provenance
              status. Private identity files & referee contact emails remain hidden.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-300">
          <Lock className="w-3.5 h-3.5" />
          <span>PII Protected</span>
        </span>
      </div>

      {isAmina ? (
        !profile.isShareable ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <p className="text-sm font-semibold text-slate-900">
              This Work Passport is currently set to private by the owner.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Identity Header */}
            <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                {profile.avatarUrl && (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.fullName}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-xl object-cover border border-slate-200"
                  />
                )}
                <div>
                  <p className="text-xs font-mono text-slate-500">
                    PASSPORT ID: {profile.passportId} · {profile.location} ·{' '}
                    <span className="capitalize">{profile.workMode}</span>
                  </p>
                  <h1 className="font-display text-2xl font-bold text-slate-950">
                    {profile.fullName}
                  </h1>
                  <p className="text-sm text-slate-700">{profile.headline}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Languages: {profile.languages.map((l) => `${l.language} (${l.proficiency})`).join(' · ')}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs text-slate-500">Work-Readiness Indicator</p>
                <p className="font-mono text-3xl font-bold text-emerald-700 tabular-nums">
                  {readiness.overallScore}%
                </p>
                <p className="text-[11px] font-mono text-slate-500 mt-0.5">
                  Tech {readiness.technicalScore}% · Port {readiness.portfolioScore}% · Cred{' '}
                  {readiness.credentialScore}%
                </p>
              </div>
            </section>

            {/* Provenance Legend */}
            <section className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-mono text-slate-500 mb-2">
                PROVENANCE TIERS (NO FABRICATED VERIFICATION)
              </p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <ProvenanceLabel provenance="SELF_REPORTED" />
                <ProvenanceLabel provenance="AI_EXTRACTED" />
                <ProvenanceLabel provenance="EVIDENCE_PROVIDED" />
                <ProvenanceLabel provenance="ASSESSMENT_VERIFIED" />
                <ProvenanceLabel provenance="EXTERNALLY_VERIFIED" />
              </div>
            </section>

            {/* Skills & Supporting Evidence */}
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold text-slate-950">
                Skills & Underlying Evidence
              </h2>
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                {skills
                  .filter((s) => s.isShareable)
                  .map((skill) => {
                    const evList = evidence.filter(
                      (e) =>
                        e.isShareable &&
                        e.skillName.toLowerCase() === skill.name.toLowerCase()
                    );
                    return (
                      <div key={skill.id} className="p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-slate-950">{skill.name}</p>
                            <p className="text-xs text-slate-600 tabular-nums">
                              Evidence: {skill.evidenceCount} · Confidence: {skill.confidenceScore}% ·{' '}
                              <span className="capitalize">{skill.level}</span>
                            </p>
                          </div>
                          <ProvenanceLabel provenance={skill.provenance} />
                        </div>

                        {evList.length > 0 && (
                          <div className="pl-4 border-l border-slate-200 space-y-1.5">
                            {evList.map((ev) => (
                              <div
                                key={ev.id}
                                className="flex flex-wrap items-center justify-between gap-2 text-xs"
                              >
                                <span className="text-slate-700">
                                  <span className="font-medium text-slate-900">{ev.title}</span> —{' '}
                                  {ev.summary}
                                </span>
                                <ProvenanceLabel provenance={ev.provenance} />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </section>

            {/* Assessment Results & Portfolio */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="font-display text-lg font-semibold text-slate-950">
                  Practical Assessment Results
                </h2>
                <div className="space-y-3">
                  {assessmentResults
                    .filter((r) => r.isShareable)
                    .map((res) => (
                      <div key={res.id} className="border border-slate-200 rounded-lg p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-slate-950">
                            {res.skillName}
                          </span>
                          <span className="font-mono text-sm font-bold text-emerald-700 tabular-nums">
                            {res.score}% · {res.competencyLevel}
                          </span>
                        </div>
                        <ProvenanceLabel provenance={res.provenance} />
                        <p className="text-xs text-slate-600">{res.practicalTaskSummary}</p>
                      </div>
                    ))}
                </div>
              </section>

              <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="font-display text-lg font-semibold text-slate-950">
                  Verified Portfolio Projects
                </h2>
                <div className="space-y-4">
                  {portfolio
                    .filter((p) => p.isShareable)
                    .map((proj) => (
                      <div key={proj.id} className="border border-slate-200 rounded-lg p-4 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-semibold text-slate-950">{proj.title}</h3>
                            <p className="text-xs text-slate-500">{proj.role}</p>
                          </div>
                          <div className="flex items-center gap-3 text-xs">
                            {proj.githubUrl && (
                              <a
                                href={proj.githubUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-slate-800 hover:underline"
                              >
                                <span>GitHub</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                            {proj.projectUrl && (
                              <a
                                href={proj.projectUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-slate-800 hover:underline"
                              >
                                <span>Live</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                        <p className="text-xs text-slate-700">{proj.description}</p>
                        {proj.outcome && (
                          <p className="text-xs font-medium text-emerald-800">
                            Outcome: {proj.outcome}
                          </p>
                        )}
                        <p className="text-[11px] font-mono text-slate-500">
                          {proj.technologies.join(' · ')}
                        </p>
                      </div>
                    ))}
                </div>
              </section>
            </div>

            {/* Credential Verification Status (Summary Only — Private files hidden) */}
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-950">
                  Credential & Education Status
                </h2>
                <p className="text-xs text-slate-500">
                  Raw uploaded identity files and transcript scans remain private; only shareable
                  status summaries are shown here.
                </p>
              </div>
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                {credentials
                  .filter((c) => c.isShareableSummary)
                  .map((cred) => (
                    <div key={cred.id} className="p-4 flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-950">{cred.title}</p>
                        <p className="text-xs text-slate-600">
                          {cred.documentType} · {cred.institution} · {cred.graduationYear || cred.issueDate}
                        </p>
                        {cred.plainSummary && (
                          <p className="text-xs text-slate-600 mt-1.5 max-w-2xl">{cred.plainSummary}</p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <ProvenanceLabel provenance={cred.sourceProvenance} />
                        <VerificationStatusLabel status={cred.verificationStatus} />
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          </div>
        )
      ) : otherCandidate ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <p className="text-xs font-mono text-slate-500">
                PASSPORT ID: {otherCandidate.passportId} · {otherCandidate.location}
              </p>
              <h1 className="font-display text-2xl font-bold text-slate-950">
                {otherCandidate.fullName}
              </h1>
              <p className="text-sm text-slate-700">{otherCandidate.headline}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Work-Readiness Score</p>
              <p className="font-mono text-3xl font-bold text-emerald-700 tabular-nums">
                {otherCandidate.readinessScore}%
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
            {otherCandidate.skills.map((s) => (
              <div key={s.name} className="p-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-950">{s.name}</p>
                  <p className="text-xs text-slate-600 tabular-nums">
                    Evidence: {s.evidenceCount} · Confidence: {s.confidence}%
                  </p>
                </div>
                <ProvenanceLabel provenance={s.provenance} />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-semibold text-slate-900">
            Passport ID “{verifyPassportId}” not found
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Try inspecting demo passport <span className="font-mono">{DEMO_IDS.aminaPassportId}</span>.
          </p>
        </div>
      )}
    </div>
  );
}
