import React, { useState } from 'react';
import { Check, Copy, Plus, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProvenanceLabel } from '../ProvenanceLabel';
import type { EducationEntry, ExperienceEntry, LanguageEntry } from '../../types/kazi';

export function WorkPassportView() {
  const {
    profile,
    references,
    updateProfile,
    addReference,
    openPassportVerifier,
  } = useApp();

  const [fullName, setFullName] = useState(profile.fullName);
  const [headline, setHeadline] = useState(profile.headline);
  const [location, setLocation] = useState(profile.location);
  const [summary, setSummary] = useState(profile.summary);
  const [availability, setAvailability] = useState(profile.availability);
  const [workMode, setWorkMode] = useState(profile.workMode);
  const [isShareable, setIsShareable] = useState(profile.isShareable);
  const [savedBanner, setSavedBanner] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  // Add Education State
  const [eduInst, setEduInst] = useState('');
  const [eduDegree, setEduDegree] = useState('');
  const [eduField, setEduField] = useState('');
  const [eduStart, setEduStart] = useState('');
  const [eduEnd, setEduEnd] = useState('');
  const [eduLoc, setEduLoc] = useState('');

  // Add Experience State
  const [expRole, setExpRole] = useState('');
  const [expOrg, setExpOrg] = useState('');
  const [expLoc, setExpLoc] = useState('');
  const [expStart, setExpStart] = useState('');
  const [expEnd, setExpEnd] = useState('');
  const [expSummary, setExpSummary] = useState('');

  // Add Language State
  const [langName, setLangName] = useState('');
  const [langProf, setLangProf] = useState<LanguageEntry['proficiency']>('Professional');

  // Add Reference State
  const [refName, setRefName] = useState('');
  const [refRole, setRefRole] = useState('');
  const [refOrg, setRefOrg] = useState('');
  const [refEmail, setRefEmail] = useState('');
  const [refRel, setRefRel] = useState('');
  const [refNotes, setRefNotes] = useState('');

  const handleSaveIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      fullName: fullName.trim() || profile.fullName,
      headline: headline.trim() || profile.headline,
      location: location.trim() || profile.location,
      summary: summary.trim(),
      availability,
      workMode,
      isShareable,
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  const handleAddEducation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eduInst.trim() || !eduDegree.trim()) return;
    const entry: EducationEntry = {
      id: `edu_${Date.now()}`,
      institution: eduInst.trim(),
      degree: eduDegree.trim(),
      fieldOfStudy: eduField.trim() || 'General Studies',
      startYear: eduStart.trim() || '2022',
      endYear: eduEnd.trim() || '2025',
      location: eduLoc.trim() || location,
      provenance: 'SELF_REPORTED',
    };
    await updateProfile({ education: [...profile.education, entry] });
    setEduInst('');
    setEduDegree('');
    setEduField('');
    setEduStart('');
    setEduEnd('');
    setEduLoc('');
  };

  const handleAddExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expRole.trim() || !expOrg.trim()) return;
    const entry: ExperienceEntry = {
      id: `exp_${Date.now()}`,
      role: expRole.trim(),
      organization: expOrg.trim(),
      location: expLoc.trim() || 'Remote',
      startDate: expStart.trim() || 'Jan 2025',
      endDate: expEnd.trim() || 'Present',
      summary: expSummary.trim(),
      provenance: 'SELF_REPORTED',
    };
    await updateProfile({ experience: [entry, ...profile.experience] });
    setExpRole('');
    setExpOrg('');
    setExpLoc('');
    setExpStart('');
    setExpEnd('');
    setExpSummary('');
  };

  const handleAddLanguage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!langName.trim()) return;
    await updateProfile({
      languages: [...profile.languages, { language: langName.trim(), proficiency: langProf }],
    });
    setLangName('');
  };

  const handleAddReference = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refName.trim() || !refOrg.trim()) return;
    await addReference({
      refereeName: refName.trim(),
      role: refRole.trim(),
      organization: refOrg.trim(),
      contactEmail: refEmail.trim(),
      relationship: refRel.trim(),
      endorsementSummary: refNotes.trim(),
      status: 'self_reported',
    });
    setRefName('');
    setRefRole('');
    setRefOrg('');
    setRefEmail('');
    setRefRel('');
    setRefNotes('');
  };

  const copyPassportId = () => {
    navigator.clipboard?.writeText(profile.passportId).catch(() => {});
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-950">KAZI360 Work Passport</h1>
          <p className="text-sm text-slate-600 mt-1">
            Organize your identity profile, education, work experience, languages, and references.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={copyPassportId}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-300 bg-white text-xs font-mono text-slate-800 rounded-lg hover:bg-slate-50"
          >
            {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{profile.passportId}</span>
          </button>
          <button
            type="button"
            onClick={() => openPassportVerifier(profile.passportId)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Open Public Verification</span>
          </button>
        </div>
      </div>

      {/* Identity Profile Form */}
      <form onSubmit={handleSaveIdentity} className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200">
          <h2 className="font-display text-lg font-semibold text-slate-950">Identity & Availability</h2>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isShareable}
              onChange={(e) => setIsShareable(e.target.checked)}
              className="rounded border-slate-300 text-slate-900 focus:ring-slate-900"
            />
            <span>Make shareable passport visible to employers (excludes private files & contacts)</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="wp-fullname" className="block text-xs font-medium text-slate-700 mb-1">
              Full Name
            </label>
            <input
              id="wp-fullname"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
              required
            />
          </div>
          <div>
            <label htmlFor="wp-location" className="block text-xs font-medium text-slate-700 mb-1">
              Location & Timezone
            </label>
            <input
              id="wp-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
              required
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="wp-headline" className="block text-xs font-medium text-slate-700 mb-1">
              Professional Headline
            </label>
            <input
              id="wp-headline"
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
              required
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="wp-summary" className="block text-xs font-medium text-slate-700 mb-1">
              Professional Summary
            </label>
            <textarea
              id="wp-summary"
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
          <div>
            <label htmlFor="wp-avail" className="block text-xs font-medium text-slate-700 mb-1">
              Availability
            </label>
            <select
              id="wp-avail"
              value={availability}
              onChange={(e) => setAvailability(e.target.value as typeof availability)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="immediate">Immediate</option>
              <option value="two_weeks">Within 2 weeks</option>
              <option value="one_month">Within 1 month</option>
              <option value="unavailable">Currently unavailable</option>
            </select>
          </div>
          <div>
            <label htmlFor="wp-mode" className="block text-xs font-medium text-slate-700 mb-1">
              Preferred Work Mode
            </label>
            <select
              id="wp-mode"
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value as typeof workMode)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">On-site</option>
              <option value="flexible">Flexible</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          {savedBanner ? (
            <span className="text-xs font-medium text-emerald-700">Passport identity saved.</span>
          ) : (
            <span className="text-xs text-slate-500">Changes sync immediately to your Work Passport.</span>
          )}
          <button
            type="submit"
            className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors"
          >
            Save Identity Profile
          </button>
        </div>
      </form>

      {/* Languages & Education Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Languages */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-lg font-semibold text-slate-950 mb-4">Languages</h2>
          <div className="divide-y divide-slate-200 mb-5">
            {profile.languages.map((lang, idx) => (
              <div key={idx} className="py-2.5 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-900">{lang.language}</span>
                <span className="text-xs text-slate-600">{lang.proficiency}</span>
              </div>
            ))}
          </div>
          <form onSubmit={handleAddLanguage} className="flex flex-wrap gap-2">
            <input
              type="text"
              placeholder="Language (e.g. French)"
              value={langName}
              onChange={(e) => setLangName(e.target.value)}
              className="flex-1 min-w-[140px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <select
              value={langProf}
              onChange={(e) => setLangProf(e.target.value as LanguageEntry['proficiency'])}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="Basic">Basic</option>
              <option value="Conversational">Conversational</option>
              <option value="Professional">Professional</option>
              <option value="Fluent / Native">Fluent / Native</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </form>
        </section>

        {/* Education */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-lg font-semibold text-slate-950 mb-4">Education</h2>
          <div className="divide-y divide-slate-200 mb-6">
            {profile.education.map((edu) => (
              <div key={edu.id} className="py-3 first:pt-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">{edu.degree}</p>
                    <p className="text-xs text-slate-600">
                      {edu.institution} · {edu.location} · {edu.startYear}–{edu.endYear}
                    </p>
                  </div>
                  <ProvenanceLabel provenance={edu.provenance} />
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddEducation} className="pt-4 border-t border-slate-200 space-y-3">
            <p className="text-xs font-semibold text-slate-800">Add Education Entry</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Institution name"
                value={eduInst}
                onChange={(e) => setEduInst(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
              <input
                type="text"
                placeholder="Degree / Diploma"
                value={eduDegree}
                onChange={(e) => setEduDegree(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
              <input
                type="text"
                placeholder="Field of study"
                value={eduField}
                onChange={(e) => setEduField(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Start yr"
                  value={eduStart}
                  onChange={(e) => setEduStart(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
                <input
                  type="text"
                  placeholder="End yr"
                  value={eduEnd}
                  onChange={(e) => setEduEnd(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Education</span>
            </button>
          </form>
        </section>
      </div>

      {/* Professional Experience */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="font-display text-lg font-semibold text-slate-950 mb-4">
          Professional Experience
        </h2>
        <div className="divide-y divide-slate-200 mb-6">
          {profile.experience.map((exp) => (
            <div key={exp.id} className="py-4 first:pt-0">
              <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
                <div>
                  <p className="text-sm font-semibold text-slate-950">{exp.role}</p>
                  <p className="text-xs text-slate-600">
                    {exp.organization} · {exp.location} · {exp.startDate} – {exp.endDate}
                  </p>
                </div>
                <ProvenanceLabel provenance={exp.provenance} />
              </div>
              <p className="text-sm text-slate-700 mt-1.5">{exp.summary}</p>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddExperience} className="pt-4 border-t border-slate-200 space-y-3">
          <p className="text-xs font-semibold text-slate-800">Add Experience Record</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Role / Title"
              value={expRole}
              onChange={(e) => setExpRole(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              required
            />
            <input
              type="text"
              placeholder="Organization"
              value={expOrg}
              onChange={(e) => setExpOrg(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              required
            />
            <input
              type="text"
              placeholder="Location (e.g. Remote)"
              value={expLoc}
              onChange={(e) => setExpLoc(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <input
              type="text"
              placeholder="Start Date (e.g. Mar 2024)"
              value={expStart}
              onChange={(e) => setExpStart(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <input
              type="text"
              placeholder="End Date (or Present)"
              value={expEnd}
              onChange={(e) => setExpEnd(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Describe measurable responsibilities and outcomes..."
            value={expSummary}
            onChange={(e) => setExpSummary(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Experience</span>
          </button>
        </form>
      </section>

      {/* References (Private Contact PII Protected) */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-950">References</h2>
            <p className="text-xs text-slate-500">
              Referee contact emails are kept private and never exposed on public passport links.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-200 mb-6">
          {references.map((ref) => (
            <div key={ref.id} className="py-4 first:pt-0">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-950">
                    {ref.refereeName} · <span className="font-normal text-slate-700">{ref.role}</span>
                  </p>
                  <p className="text-xs text-slate-600">
                    {ref.organization} · {ref.relationship} ·{' '}
                    <span className="font-mono">{ref.contactEmail}</span>
                  </p>
                </div>
                <ProvenanceLabel
                  provenance={ref.status === 'verified' ? 'EXTERNALLY_VERIFIED' : ref.status === 'evidence_provided' ? 'EVIDENCE_PROVIDED' : 'SELF_REPORTED'}
                />
              </div>
              {ref.endorsementSummary && (
                <p className="text-sm text-slate-700 mt-2">{ref.endorsementSummary}</p>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleAddReference} className="pt-4 border-t border-slate-200 space-y-3">
          <p className="text-xs font-semibold text-slate-800">Add Professional Reference</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Referee Full Name"
              value={refName}
              onChange={(e) => setRefName(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              required
            />
            <input
              type="text"
              placeholder="Role / Title"
              value={refRole}
              onChange={(e) => setRefRole(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <input
              type="text"
              placeholder="Organization"
              value={refOrg}
              onChange={(e) => setRefOrg(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              required
            />
            <input
              type="email"
              placeholder="Referee Email (Private)"
              value={refEmail}
              onChange={(e) => setRefEmail(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <input
              type="text"
              placeholder="Relationship (e.g. Tech Lead)"
              value={refRel}
              onChange={(e) => setRefRel(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Endorsement note or context..."
            value={refNotes}
            onChange={(e) => setRefNotes(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Reference</span>
          </button>
        </form>
      </section>
    </div>
  );
}
