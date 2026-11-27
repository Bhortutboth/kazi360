import React, { useState } from 'react';
import { ExternalLink, FolderGit2, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ASSETS } from '../../data/seedData';

export function PortfolioView() {
  const { portfolio, addPortfolioProject } = useApp();

  const [title, setTitle] = useState('');
  const [role, setRole] = useState('');
  const [description, setDescription] = useState('');
  const [techInput, setTechInput] = useState('');
  const [projectUrl, setProjectUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [outcome, setOutcome] = useState('');
  const [addedBanner, setAddedBanner] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    const technologies = techInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    await addPortfolioProject({
      title: title.trim(),
      role: role.trim() || 'Developer',
      description: description.trim(),
      technologies,
      projectUrl: projectUrl.trim() || undefined,
      githubUrl: githubUrl.trim() || undefined,
      screenshotUrl: ASSETS.portfolioClinic,
      outcome: outcome.trim(),
      isShareable: true,
    });

    setTitle('');
    setRole('');
    setDescription('');
    setTechInput('');
    setProjectUrl('');
    setGithubUrl('');
    setOutcome('');
    setAddedBanner(true);
    setTimeout(() => setAddedBanner(false), 3000);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-950">Portfolio Projects</h1>
        <p className="text-sm text-slate-600 mt-1">
          Every project added automatically links as <span className="font-mono">portfolio_project</span>{' '}
          evidence on matching skills.
        </p>
      </div>

      {/* Existing Projects Grid */}
      {portfolio.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <FolderGit2 className="w-8 h-8 text-slate-400 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-900">No portfolio projects yet</p>
          <p className="text-xs text-slate-500 mt-1">Add your first project below to strengthen your Work Passport.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {portfolio.map((proj) => (
            <article
              key={proj.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
            >
              {proj.screenshotUrl ? (
                <div className="aspect-[16/9] bg-slate-100 border-b border-slate-200 overflow-hidden">
                  <img
                    src={proj.screenshotUrl}
                    alt={`${proj.title} preview`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="aspect-[16/9] bg-slate-100 border-b border-slate-200 flex items-center justify-center">
                  <FolderGit2 className="w-8 h-8 text-slate-400" />
                </div>
              )}

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <p className="text-xs font-mono text-slate-500 mb-1">
                    {proj.role} · {proj.isShareable ? 'Shareable on Passport' : 'Private'}
                  </p>
                  <h2 className="font-display text-lg font-bold text-slate-950">{proj.title}</h2>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{proj.description}</p>
                  {proj.outcome && (
                    <p className="text-xs font-medium text-emerald-800 mt-3">
                      Outcome: {proj.outcome}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-mono text-slate-600">
                    {proj.technologies.join(' · ')}
                  </p>
                  <div className="flex items-center gap-4 text-xs font-medium">
                    {proj.projectUrl && (
                      <a
                        href={proj.projectUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-slate-900 hover:underline"
                      >
                        <span>Live Demo</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {proj.githubUrl && (
                      <a
                        href={proj.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-slate-700 hover:underline"
                      >
                        <span>GitHub</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add Project Form */}
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-slate-950">Add Portfolio Evidence</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Project Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            required
          />
          <input
            type="text"
            placeholder="Your Role (e.g. Full-Stack Developer)"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Technologies (comma-separated, e.g. React, TypeScript, Node.js)"
            value={techInput}
            onChange={(e) => setTechInput(e.target.value)}
            className="md:col-span-2 px-3 py-2 border border-slate-300 rounded-lg text-sm"
            required
          />
          <input
            type="url"
            placeholder="Project URL (https://...)"
            value={projectUrl}
            onChange={(e) => setProjectUrl(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="url"
            placeholder="GitHub Repository URL (https://github.com/...)"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <textarea
            rows={3}
            placeholder="Project description and architecture..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="md:col-span-2 px-3 py-2 border border-slate-300 rounded-lg text-sm"
            required
          />
          <input
            type="text"
            placeholder="Measurable outcome (e.g. Reduced manual reconciliation time by 40%)"
            value={outcome}
            onChange={(e) => setOutcome(e.target.value)}
            className="md:col-span-2 px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <div className="flex items-center justify-between pt-2">
          {addedBanner ? (
            <span className="text-xs font-medium text-emerald-700">
              Project added and linked to matching skills.
            </span>
          ) : (
            <span className="text-xs text-slate-500">Marked shareable on your employer passport view.</span>
          )}
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800"
          >
            <Plus className="w-4 h-4" />
            <span>Add Project</span>
          </button>
        </div>
      </form>
    </div>
  );
}
