import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  FileCheck2,
  Globe2,
  Lock,
  Search,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSETS, DEMO_IDS, DEMO_IMPACT_METRICS } from '../data/seedData';
import { ProvenanceLabel } from './ProvenanceLabel';

export function LandingPage() {
  const {
    enterDemoMode,
    openPassportVerifier,
    signInWithGoogle,
    firebaseUser,
    authError,
    profile,
    skills,
    readiness,
  } = useApp();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
          >
            KAZI360
          </a>

          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <a href="#problem" className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0">
              How It Works
            </a>
            <a href="#passport-preview" className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0">
              Work Passport
            </a>
            <a href="#for-employers" className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0">
              For Employers
            </a>
            <a href="#impact" className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0">
              Impact
            </a>
            <button
              type="button"
              onClick={() => openPassportVerifier(DEMO_IDS.aminaPassportId)}
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 text-left"
            >
              Verify Passport
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => enterDemoMode('professional', 'dashboard')}
              className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              Create My Work Passport
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero Section */}
        <section className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-mono font-medium text-emerald-700 tracking-wide mb-4">
                KAZI360 VERIFIED WORK PASSPORT · VERIFIED TALENT. TRUSTED WORK.
              </p>
              <h1
                className="font-display font-bold tracking-tight text-slate-950 leading-[1.08] mb-6"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)', textWrap: 'balance' }}
              >
                Your skills deserve to be trusted.
              </h1>
              <p className="text-base lg:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
                KAZI360 turns credentials, practical skills and professional evidence into a portable
                work passport that helps displaced professionals become visible, verifiable and
                work-ready.
              </p>

              <div className="flex flex-wrap items-center gap-4 mb-8">
                <button
                  type="button"
                  onClick={() => enterDemoMode('professional', 'dashboard')}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-slate-900 text-white text-sm font-semibold rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Create My Work Passport</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => enterDemoMode('employer', 'employer')}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-white border border-slate-300 text-slate-900 text-sm font-semibold rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore Talent</span>
                </button>
                <button
                  type="button"
                  onClick={() => openPassportVerifier(DEMO_IDS.aminaPassportId)}
                  className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-medium text-emerald-800 hover:text-emerald-950 underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Inspect Live Passport ({DEMO_IDS.aminaPassportId})</span>
                </button>
              </div>

              {/* Role & Auth Quick Access Strip */}
              <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  <span className="font-medium text-slate-900">Hackathon Demo Roles:</span>
                  <button
                    type="button"
                    onClick={() => enterDemoMode('professional', 'dashboard')}
                    className="px-2.5 py-1.5 border border-slate-200 rounded-md hover:bg-slate-50 text-slate-800 font-medium transition-colors whitespace-nowrap"
                  >
                    Amina Deng (Professional)
                  </button>
                  <button
                    type="button"
                    onClick={() => enterDemoMode('employer', 'employer')}
                    className="px-2.5 py-1.5 border border-slate-200 rounded-md hover:bg-slate-50 text-slate-800 font-medium transition-colors whitespace-nowrap"
                  >
                    KaziTech Solutions (Employer)
                  </button>
                  <button
                    type="button"
                    onClick={() => enterDemoMode('admin', 'admin')}
                    className="px-2.5 py-1.5 border border-slate-200 rounded-md hover:bg-slate-50 text-slate-800 font-medium transition-colors whitespace-nowrap"
                  >
                    KAZI360 Admin
                  </button>
                </div>

                {!firebaseUser ? (
                  <button
                    type="button"
                    onClick={() => signInWithGoogle('professional')}
                    className="text-xs font-medium text-slate-700 hover:text-slate-950 underline underline-offset-4 whitespace-nowrap"
                  >
                    Sign in with Google
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => enterDemoMode('professional', 'dashboard')}
                    className="text-xs font-medium text-emerald-700 hover:text-emerald-900 underline underline-offset-4 whitespace-nowrap"
                  >
                    Signed in as {firebaseUser.email}
                  </button>
                )}
              </div>
              {authError && (
                <p className="mt-2 text-xs text-red-700" role="alert">
                  {authError}
                </p>
              )}
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <img
                  src={ASSETS.heroPassport}
                  alt="Software engineer working with verified portable digital credentials"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Full-width 4-column Proof Strip */}
          <div className="border-t border-slate-200 bg-slate-50">
            <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-2 lg:grid-cols-4 gap-8">
              <div>
                <p className="text-xs font-medium text-slate-500 mb-1">Evidence-Backed Skills</p>
                <p className="font-mono text-2xl font-semibold text-slate-950 tabular-nums">5 Evidence Types</p>
                <p className="text-xs text-slate-600 mt-1">Certificates · Code · Assessments · Work · Refs</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 mb-1">Transparent Provenance</p>
                <p className="font-mono text-2xl font-semibold text-slate-950 tabular-nums">5 Trust Tiers</p>
                <p className="text-xs text-slate-600 mt-1">Clear separation of AI-extracted vs verified</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 mb-1">Work-Readiness Rubric</p>
                <p className="font-mono text-2xl font-semibold text-slate-950 tabular-nums">6 Dimensions</p>
                <p className="text-xs text-slate-600 mt-1">Technical · Credential · Portfolio · Legal · Pay</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 mb-1">Cross-Border Readiness</p>
                <p className="font-mono text-2xl font-semibold text-slate-950 tabular-nums">1-Click Invoices</p>
                <p className="text-xs text-slate-600 mt-1">Multi-currency payout profiles & printable billing</p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 1 & 2: The Problem + How KAZI360 Works */}
        <section id="problem" className="max-w-7xl mx-auto px-6 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16 border-b border-slate-200">
            <div className="lg:col-span-5">
              <p className="text-xs font-mono font-medium text-slate-500 mb-2">THE PROBLEM</p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-950 mb-4">
                Skilled professionals are excluded when borders interrupt paper records.
              </h2>
              <p className="text-slate-600 leading-relaxed">
                Millions of displaced engineers, analysts, and specialists already possess university
                training and applied work experience—yet employers cannot evaluate unfamiliar
                institutions, fragmented transcripts, or legal and payment readiness. Generic job
                boards bury their applications without proving capability.
              </p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h3 className="font-display font-semibold text-slate-950 mb-2">01. Fragmented Credentials</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Degrees from home institutions, bridging diplomas, and online certificates sit in
                  incompatible formats without plain-language context for hiring managers.
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h3 className="font-display font-semibold text-slate-950 mb-2">02. Unproven Skill Claims</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  A bullet point on a resume carries low trust. Employers need to inspect the actual
                  code, practical assessment score, and work outcomes behind every skill.
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h3 className="font-display font-semibold text-slate-950 mb-2">03. Contracting Friction</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Even qualified candidates lose offers when remote contracting readiness, cross-border
                  invoicing, and payout corridors remain unclear.
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h3 className="font-display font-semibold text-slate-950 mb-2">04. Opaque Match Scoring</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Employers need deterministic, inspectable match breakdowns—showing exactly why a
                  candidate fits and which evidence supports each requirement.
                </p>
              </div>
            </div>
          </div>

          {/* How KAZI360 Works */}
          <div className="pt-16">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-mono font-medium text-slate-500 mb-2">HOW KAZI360 WORKS</p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-950">
                Four structured steps from scattered records to a trusted Work Passport.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  num: '01',
                  title: 'Document & Extract',
                  desc: 'Upload transcripts or certificates. Gemini AI extracts structured fields and plain-language summaries, explicitly tagged AI-EXTRACTED until reviewed.',
                },
                {
                  num: '02',
                  title: 'Validate Skills with Evidence',
                  desc: 'Link portfolio projects, references, and scored practical assessments directly to each technical skill to compute a transparent confidence score.',
                },
                {
                  num: '03',
                  title: 'Measure Work Readiness',
                  desc: 'Track readiness across technical, credential, portfolio, professional, legal checklist, and payment dimensions—pinpointing missing evidence.',
                },
                {
                  num: '04',
                  title: 'Match, Verify & Invoice',
                  desc: 'Employers inspect shareable passports with evidence trails, review weighted match breakdowns, and hire with ready-to-use cross-border invoicing.',
                },
              ].map((step) => (
                <div key={step.num} className="bg-white border border-slate-200 rounded-xl p-6">
                  <span className="font-mono text-xs font-semibold text-emerald-700">{step.num}</span>
                  <h3 className="font-display text-lg font-semibold text-slate-950 mt-2 mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 3 & 4: Verified Work Passport + Skills Evidence */}
        <section id="passport-preview" className="bg-white border-y border-slate-200 py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-mono font-medium text-emerald-700 mb-2">VERIFIED WORK PASSPORT</p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-slate-950 mb-4">
                  Every skill backed by inspectable evidence.
                </h2>
                <p className="text-slate-600 leading-relaxed mb-6">
                  Unlike a static CV, a KAZI360 Work Passport connects each claimed capability to
                  concrete proof—and never overstates verification status. Employers immediately see
                  what is self-reported, AI-extracted, evidence-backed, assessment-verified, or
                  externally verified.
                </p>

                <div className="space-y-4 border-t border-slate-200 pt-6">
                  <div className="flex items-start gap-3">
                    <FileCheck2 className="w-5 h-5 text-slate-900 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-slate-950">Skills Evidence Ledger</p>
                      <p className="text-sm text-slate-600">
                        Each skill tracks evidence count, confidence score, evidence types, and last
                        assessment date.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Award className="w-5 h-5 text-slate-900 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-slate-950">6-Dimension Work Readiness</p>
                      <p className="text-sm text-slate-600">
                        Transparent weighted readiness across Technical, Credential, Portfolio,
                        Professional, Legal Checklist, and Payment setup.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => openPassportVerifier(profile.passportId)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors"
                  >
                    <span>Open Full Passport Verification View</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Passport Card Preview */}
              <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-6 lg:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
                  <div className="flex items-center gap-4">
                    <img
                      src={ASSETS.aminaAvatar}
                      alt={profile.fullName}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-lg object-cover border border-slate-200"
                    />
                    <div>
                      <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                        <span>PASSPORT ID: {profile.passportId}</span>
                        <span aria-hidden="true">·</span>
                        <span>{profile.location}</span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-slate-950">{profile.fullName}</h3>
                      <p className="text-sm text-slate-700">{profile.headline}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Work Readiness</p>
                    <p className="font-mono text-2xl font-bold text-emerald-700 tabular-nums">
                      {readiness.overallScore}%
                    </p>
                  </div>
                </div>

                {/* Skills Evidence Preview */}
                <div className="py-6 border-b border-slate-200">
                  <p className="text-xs font-mono font-medium text-slate-500 mb-3">
                    SKILLS & SUPPORTING EVIDENCE
                  </p>
                  <div className="divide-y divide-slate-200 bg-white border border-slate-200 rounded-lg">
                    {skills.slice(0, 4).map((skill) => (
                      <div
                        key={skill.id}
                        className="px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-950">{skill.name}</p>
                          <p className="text-xs text-slate-500">
                            Evidence: <span className="font-mono text-slate-800">{skill.evidenceCount}</span>
                            {' · '}
                            Confidence:{' '}
                            <span className="font-mono font-semibold text-slate-900">
                              {skill.confidenceScore}%
                            </span>
                            {' · '}
                            <span className="capitalize">{skill.level}</span>
                          </p>
                        </div>
                        <ProvenanceLabel provenance={skill.provenance} />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Work Readiness Breakdown Preview */}
                <div className="pt-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[
                    { label: 'Technical', value: readiness.technicalScore },
                    { label: 'Credential', value: readiness.credentialScore },
                    { label: 'Portfolio', value: readiness.portfolioScore },
                    { label: 'Professional', value: readiness.professionalScore },
                    { label: 'Legal Checklist', value: readiness.legalScore },
                    { label: 'Payment Setup', value: readiness.paymentScore },
                  ].map((dim) => (
                    <div key={dim.label} className="bg-white border border-slate-200 rounded-lg p-3">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-slate-600">{dim.label}</span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {dim.value}%
                        </span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-slate-900 rounded-full"
                          style={{ width: `${dim.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: For Employers */}
        <section id="for-employers" className="max-w-7xl mx-auto px-6 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6">
              <div className="h-full min-h-[300px] rounded-xl overflow-hidden border border-slate-200">
                <img
                  src={ASSETS.kazitechOffice}
                  alt="KaziTech Solutions engineering team reviewing verified remote candidates"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-mono font-medium text-slate-500 mb-2">FOR EMPLOYERS</p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-950 mb-4">
                Hire vetted talent with transparent, weighted match intelligence.
              </h2>
              <p className="text-slate-600 leading-relaxed mb-6">
                Post remote, hybrid, or local opportunities and inspect ranked candidates with exact
                score breakdowns across skills, experience, portfolio projects, and role requirements.
                Every candidate match explains both strengths and gaps—grounded in real evidence.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <div className="bg-white border border-slate-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-950 mb-1">
                    <Search className="w-4 h-4 text-emerald-700" />
                    <span>Explainable 100-Pt Scoring</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Skills (40) · Experience (25) · Portfolio (20) · Requirements (15). Never
                    fabricated totals.
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-950 mb-1">
                    <Briefcase className="w-4 h-4 text-emerald-700" />
                    <span>Zero-Guesswork Verification</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Inspect shareable portfolios, scored coding tasks, and credential provenance in one
                    view.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => enterDemoMode('employer', 'employer')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white text-sm font-semibold rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <span>Open Employer Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Section 6: Impact Dashboard (Explicitly Labeled Demonstration Data) */}
        <section id="impact" className="bg-slate-900 text-white py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-12">
              <div>
                <p className="text-xs font-mono text-emerald-400 mb-2">
                  PLATFORM IMPACT · DEMONSTRATION DATA
                </p>
                <h2 className="font-display text-3xl font-bold tracking-tight">
                  Measurable readiness and verified pathways to work.
                </h2>
              </div>
              <p className="text-xs font-mono text-slate-400">
                Note: Figures below represent seeded demonstration data for hackathon evaluation.
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { label: 'Professionals Registered', value: DEMO_IMPACT_METRICS.professionalsRegistered.toLocaleString() },
                { label: 'Skills Documented', value: DEMO_IMPACT_METRICS.skillsDocumented.toLocaleString() },
                { label: 'Credentials Processed', value: DEMO_IMPACT_METRICS.credentialsProcessed.toLocaleString() },
                { label: 'Opportunities Created', value: DEMO_IMPACT_METRICS.opportunitiesCreated.toLocaleString() },
                { label: 'Talent Matches', value: DEMO_IMPACT_METRICS.talentMatches.toLocaleString() },
                { label: 'Potential Work Connections', value: DEMO_IMPACT_METRICS.potentialWorkConnections.toLocaleString() },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="border border-slate-800 bg-slate-950/50 rounded-xl p-6"
                >
                  <p className="text-sm text-slate-400 mb-2">{stat.label}</p>
                  <p className="font-mono text-3xl lg:text-4xl font-bold text-white tabular-nums">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 7: Security & Trust */}
        <section className="bg-white border-b border-slate-200 py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-mono font-medium text-slate-500 mb-2">SECURITY & TRUST</p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-950 mb-3">
                Honest provenance and strict privacy boundaries.
              </h2>
              <p className="text-slate-600">
                KAZI360 never fabricates external verification or exposes private refugee documents.
                Every field carries explicit provenance and role-scoped access control.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="border border-slate-200 rounded-xl p-6">
                <Lock className="w-5 h-5 text-slate-900 mb-3" />
                <h3 className="font-display font-semibold text-slate-950 mb-2">
                  Private Documents Stay Private
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Uploaded transcripts, contact details, and legal checklists are locked to the
                  owner and verified administrators via Firestore Security Rules.
                </p>
              </div>
              <div className="border border-slate-200 rounded-xl p-6">
                <Globe2 className="w-5 h-5 text-slate-900 mb-3" />
                <h3 className="font-display font-semibold text-slate-950 mb-2">
                  Provenance Transparency
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-3">
                  Employers always see the exact verification tier behind every skill and credential:
                </p>
                <div className="space-y-1.5">
                  <ProvenanceLabel provenance="AI_EXTRACTED" />
                  <br />
                  <ProvenanceLabel provenance="ASSESSMENT_VERIFIED" />
                  <br />
                  <ProvenanceLabel provenance="EXTERNALLY_VERIFIED" />
                </div>
              </div>
              <div className="border border-slate-200 rounded-xl p-6">
                <Wallet className="w-5 h-5 text-slate-900 mb-3" />
                <h3 className="font-display font-semibold text-slate-950 mb-2">
                  Informational Legal Clarity
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Legal readiness checklists provide structured preparation only—never definitive
                  legal advice—clearly directing users to qualified authorities when needed.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 8: Final Call to Action */}
        <section className="max-w-7xl mx-auto px-6 py-20">
          <div className="bg-slate-900 text-white rounded-2xl p-8 lg:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-bold tracking-tight mb-3">
                Ready to experience the complete KAZI360 demonstration?
              </h2>
              <p className="text-slate-300 leading-relaxed">
                Step into Amina Deng’s Work Passport, run live Gemini credential extraction, complete
                a practical JavaScript assessment, inspect employer matching, or review the admin
                verification queue.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => enterDemoMode('professional', 'dashboard')}
                className="inline-flex items-center gap-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Launch Interactive Workspace</span>
              </button>
              <button
                type="button"
                onClick={() => enterDemoMode('admin', 'admin')}
                className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
              >
                Open Admin Console
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-slate-900">KAZI360</span>
            <span>Verified talent. Trusted work.</span>
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => openPassportVerifier(DEMO_IDS.aminaPassportId)}
              className="hover:text-slate-900"
            >
              Passport Verification
            </button>
            <button
              type="button"
              onClick={() => enterDemoMode('employer', 'employer')}
              className="hover:text-slate-900"
            >
              Employer Portal
            </button>
            <button
              type="button"
              onClick={() => enterDemoMode('admin', 'admin')}
              className="hover:text-slate-900"
            >
              Admin Queue
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
