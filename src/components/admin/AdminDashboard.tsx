import { useState } from 'react';
import { CheckCircle2, ShieldCheck, XCircle, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEMO_ADMIN_MONTHLY_SERIES, DEMO_IMPACT_METRICS } from '../../data/seedData';
import { VerificationStatusLabel } from '../ProvenanceLabel';
import type { VerificationStatus } from '../../types/kazi';

export function AdminDashboard() {
  const { verificationQueue, updateVerificationStatus, opportunities, credentials, assessmentResults, readiness } =
    useApp();

  const [statusFilter, setStatusFilter] = useState<'all' | VerificationStatus>('all');
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});

  const filteredQueue = verificationQueue.filter(
    (item) => statusFilter === 'all' || item.status === statusFilter
  );

  const maxMatches = Math.max(...DEMO_ADMIN_MONTHLY_SERIES.map((m) => m.matches), 1);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-950">
            KAZI360 Administrator Console
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Platform impact analytics and credential verification review queue.
          </p>
        </div>
        <span className="text-xs font-mono text-slate-500">
          Analytics combine live workspace items + seeded Demonstration Data
        </span>
      </div>

      {/* 8 Requested Admin Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Registered Professionals', value: DEMO_IMPACT_METRICS.professionalsRegistered },
          { label: 'Active Employers', value: DEMO_IMPACT_METRICS.employersActive },
          {
            label: 'Credentials Submitted',
            value: DEMO_IMPACT_METRICS.credentialsProcessed + credentials.length - 2,
          },
          {
            label: 'Assessments Completed',
            value: DEMO_IMPACT_METRICS.assessmentsCompleted + assessmentResults.length - 1,
          },
          {
            label: 'Opportunities Posted',
            value: DEMO_IMPACT_METRICS.opportunitiesCreated + opportunities.length - 3,
          },
          { label: 'Talent Matches', value: DEMO_IMPACT_METRICS.talentMatches },
          { label: 'Successful Connections', value: DEMO_IMPACT_METRICS.potentialWorkConnections },
          {
            label: 'Avg. Work-Readiness Score',
            value: `${Math.round((DEMO_IMPACT_METRICS.averageWorkReadiness + readiness.overallScore) / 2)}%`,
          },
        ].map((metric) => (
          <div key={metric.label} className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">{metric.label}</p>
            <p className="font-mono text-2xl font-bold text-slate-950 tabular-nums mt-2">
              {typeof metric.value === 'number' ? metric.value.toLocaleString() : metric.value}
            </p>
            <p className="text-[11px] font-mono text-slate-400 mt-1">Demonstration Data</p>
          </div>
        ))}
      </div>

      {/* Charts Row (Clean SVG Charts) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-950">
                Monthly Verification & Matching Growth
              </h2>
              <p className="text-xs text-slate-500">
                Passports created, assessments verified, and talent matches (Demonstration Data)
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span>Matches</span>
              <span className="text-emerald-700 font-medium">Assessments</span>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-4 items-end h-48 pt-4 border-b border-slate-200 pb-2">
            {DEMO_ADMIN_MONTHLY_SERIES.map((row) => {
              const matchHeight = Math.round((row.matches / maxMatches) * 140);
              const assessHeight = Math.round((row.assessments / maxMatches) * 140);
              return (
                <div key={row.month} className="flex flex-col items-center gap-2 h-full justify-end">
                  <div className="flex items-end gap-1.5 h-36">
                    <div
                      title={`Matches: ${row.matches}`}
                      className="w-5 bg-slate-900 rounded-t"
                      style={{ height: `${matchHeight}px` }}
                    />
                    <div
                      title={`Assessments: ${row.assessments}`}
                      className="w-5 bg-emerald-600 rounded-t"
                      style={{ height: `${assessHeight}px` }}
                    />
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-mono text-slate-700">{row.month}</p>
                    <p className="text-[10px] font-mono text-slate-400 tabular-nums">{row.matches}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-950">
              Verification Queue Breakdown
            </h2>
            <p className="text-xs text-slate-500">Live status distribution across submitted credentials</p>
          </div>

          <div className="space-y-3 pt-2">
            {(
              [
                { key: 'pending', label: 'Pending', color: 'bg-slate-400' },
                { key: 'evidence_provided', label: 'Evidence Provided', color: 'bg-slate-800' },
                { key: 'needs_review', label: 'Needs Review', color: 'bg-amber-600' },
                { key: 'verified', label: 'Verified', color: 'bg-emerald-600' },
                { key: 'rejected', label: 'Rejected', color: 'bg-red-600' },
              ] as const
            ).map((bucket) => {
              const count = verificationQueue.filter((q) => q.status === bucket.key).length;
              const pct = Math.round((count / Math.max(1, verificationQueue.length)) * 100);
              return (
                <div key={bucket.key}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-700 font-medium">{bucket.label}</span>
                    <span className="font-mono text-slate-900 tabular-nums">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${bucket.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Verification Queue Table */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-slate-900" />
            <h2 className="font-display text-lg font-semibold text-slate-950">
              Credential Verification Queue
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg">
            {(['all', 'pending', 'evidence_provided', 'needs_review', 'verified', 'rejected'] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                    statusFilter === st
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {st.replace('_', ' ')}
                </button>
              )
            )}
          </div>
        </div>

        {filteredQueue.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            No verification requests in this status filter.
          </p>
        ) : (
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
            {filteredQueue.map((item) => {
              const noteVal = notesDraft[item.id] ?? item.reviewerNotes ?? '';
              return (
                <div key={item.id} className="p-4 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-950">
                        {item.credentialTitle}
                      </p>
                      <p className="text-xs text-slate-600">
                        Applicant: <span className="font-medium text-slate-900">{item.applicantName}</span> ·{' '}
                        Institution: {item.institution} · Submitted {item.createdAt.slice(0, 10)}
                      </p>
                    </div>
                    <VerificationStatusLabel status={item.status} />
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="text"
                      aria-label={`Reviewer note for ${item.credentialTitle}`}
                      value={noteVal}
                      onChange={(e) =>
                        setNotesDraft((prev) => ({ ...prev, [item.id]: e.target.value }))
                      }
                      placeholder="Add verification reviewer note..."
                      className="flex-1 min-w-[240px] px-3 py-1.5 border border-slate-300 rounded-lg text-xs"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateVerificationStatus(
                            item.id,
                            'verified',
                            noteVal || 'Verified by KAZI360 Admin review.'
                          )
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium rounded-lg"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Verify</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateVerificationStatus(
                            item.id,
                            'needs_review',
                            noteVal || 'Flagged for secondary document review.'
                          )
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-medium rounded-lg"
                      >
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Needs Review</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateVerificationStatus(
                            item.id,
                            'rejected',
                            noteVal || 'Document unclear or unverifiable; requested re-upload.'
                          )
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 border border-red-200 bg-red-50 hover:bg-red-100 text-red-800 text-xs font-medium rounded-lg"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
