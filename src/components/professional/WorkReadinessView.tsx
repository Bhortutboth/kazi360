import { useState } from 'react';
import { AlertTriangle, CheckSquare, Sparkles, Square } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getReadinessRecommendationsWithAi } from '../../lib/aiClient';

export function WorkReadinessView() {
  const { readiness, legalChecklist, toggleLegalChecklistItem, setRoute } = useApp();

  const [aiStatus, setAiStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [aiError, setAiError] = useState('');
  const [aiPlan, setAiPlan] = useState<{
    summary: string;
    recommendations: Array<{ category: string; action: string; impact: string }>;
  } | null>(null);

  const dimensions = [
    { key: 'technical', label: 'Technical Readiness', weight: '25%', score: readiness.technicalScore },
    { key: 'credential', label: 'Credential Readiness', weight: '20%', score: readiness.credentialScore },
    { key: 'portfolio', label: 'Portfolio Readiness', weight: '20%', score: readiness.portfolioScore },
    { key: 'professional', label: 'Professional Readiness', weight: '15%', score: readiness.professionalScore },
    { key: 'legal', label: 'Legal Readiness (Checklist)', weight: '10%', score: readiness.legalScore },
    { key: 'payment', label: 'Payment Readiness', weight: '10%', score: readiness.paymentScore },
  ];

  const handleFetchRecommendations = async () => {
    setAiStatus('loading');
    setAiError('');
    try {
      const result = await getReadinessRecommendationsWithAi({
        scores: {
          overall: readiness.overallScore,
          technical: readiness.technicalScore,
          credential: readiness.credentialScore,
          portfolio: readiness.portfolioScore,
          professional: readiness.professionalScore,
          legal: readiness.legalScore,
          payment: readiness.paymentScore,
        },
        missingEvidence: readiness.missingEvidence,
      });
      setAiPlan(result);
      setAiStatus('success');
    } catch (err) {
      setAiStatus('error');
      setAiError(err instanceof Error ? err.message : 'Unable to fetch Gemini recommendations.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-950">Work-Readiness Dashboard</h1>
          <p className="text-sm text-slate-600 mt-1">
            Transparent 6-dimension calculation showing exactly how your overall readiness score is derived.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl px-5 py-3 text-right">
          <p className="text-xs text-slate-500">Overall Work-Readiness Score</p>
          <p className="font-mono text-3xl font-bold text-emerald-700 tabular-nums">
            {readiness.overallScore}%
          </p>
        </div>
      </div>

      {/* Transparent Formula Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <p className="text-xs font-mono font-medium text-slate-500 mb-1">TRANSPARENT SCORING FORMULA</p>
        <p className="text-sm text-slate-800">{readiness.formulaNotes.overall}</p>
      </div>

      {/* 6 Dimensions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {dimensions.map((dim) => (
          <div key={dim.key} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span>Weight: {dim.weight}</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">{dim.score}/100</span>
              </div>
              <h2 className="font-display text-base font-semibold text-slate-950">{dim.label}</h2>
              <div className="h-2 bg-slate-100 rounded-full mt-3 overflow-hidden">
                <div
                  className={`h-full rounded-full ${dim.score >= 75 ? 'bg-emerald-600' : 'bg-slate-900'}`}
                  style={{ width: `${dim.score}%` }}
                />
              </div>
            </div>
            <p className="text-xs text-slate-600 mt-3 leading-relaxed">
              {readiness.formulaNotes[dim.key]}
            </p>
          </div>
        ))}
      </div>

      {/* Legal Readiness Checklist (With Non-Legal-Advice Disclaimer) */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-950">
            Legal-Readiness Preparation Checklist
          </h2>
          <div className="mt-2 bg-amber-50 border border-amber-200 rounded-lg p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p>
              <strong>Informational Notice:</strong> This checklist is an informational preparation
              tool only and does not constitute definitive legal or immigration advice. Always confirm
              right-to-work, tax registration, and contract eligibility with appropriate government
              authorities or qualified legal professionals.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
          {legalChecklist.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleLegalChecklistItem(item.id)}
              className="w-full p-4 flex items-start gap-3 text-left hover:bg-slate-50 transition-colors"
            >
              {item.completed ? (
                <CheckSquare className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
              ) : (
                <Square className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              )}
              <div>
                <p className={`text-sm font-medium ${item.completed ? 'text-slate-900' : 'text-slate-800'}`}>
                  {item.label}
                </p>
                <p className="text-xs text-slate-600 mt-1">{item.guidance}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Missing Evidence + AI Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-lg font-semibold text-slate-950 mb-3">
            Missing Evidence Gaps
          </h2>
          {readiness.missingEvidence.length === 0 ? (
            <p className="text-sm text-emerald-700">No critical gaps detected.</p>
          ) : (
            <ul className="space-y-2.5 text-sm text-slate-700">
              {readiness.missingEvidence.map((gap, i) => (
                <li key={i} className="pb-2.5 border-b border-slate-100 last:border-b-0">
                  {gap}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setRoute('assessments')}
              className="px-3 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800"
            >
              Complete Assessment
            </button>
            <button
              type="button"
              onClick={() => setRoute('invoices')}
              className="px-3 py-1.5 border border-slate-300 text-slate-800 text-xs font-medium rounded-lg hover:bg-slate-50"
            >
              Update Payment Setup
            </button>
          </div>
        </section>

        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-700" />
              <h2 className="font-display text-lg font-semibold text-slate-950">
                AI Work-Readiness Action Plan
              </h2>
            </div>
            <button
              type="button"
              disabled={aiStatus === 'loading'}
              onClick={handleFetchRecommendations}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-medium rounded-lg transition-colors"
            >
              {aiStatus === 'loading' ? 'Generating Plan...' : 'Generate Recommendations'}
            </button>
          </div>

          {aiStatus === 'idle' && (
            <p className="text-sm text-slate-600">
              Click “Generate Recommendations” to analyze your 6 readiness dimensions and prioritize
              high-impact steps for employer confidence.
            </p>
          )}

          {aiStatus === 'error' && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-900">
              <p className="font-medium">AI Service Unavailable: {aiError}</p>
              <p className="mt-1">
                Prioritized manual focus: Complete a second practical assessment and confirm your tax
                documentation checklist item.
              </p>
            </div>
          )}

          {aiStatus === 'success' && aiPlan && (
            <div className="space-y-4">
              <p className="text-sm text-slate-700">{aiPlan.summary}</p>
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                {aiPlan.recommendations.map((rec, idx) => (
                  <div key={idx} className="p-3.5">
                    <div className="flex items-center justify-between text-xs font-mono text-slate-500 mb-1">
                      <span>{rec.category}</span>
                      <span className="text-emerald-700">{rec.impact}</span>
                    </div>
                    <p className="text-sm text-slate-900">{rec.action}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
