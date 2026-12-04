import { Award, GitBranch, HelpCircle, Layers, Sparkles } from 'lucide-react';

export default function RoadmapDetailsGrid({ roadmap, expandedWhy, whyLabel, onToggleWhy }) {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <Layers className="h-4 w-4 text-indigo-600" aria-hidden="true" />
          Core Skills to Build
        </h3>
        <div className="space-y-3">
          {(roadmap.coreSkills || []).map((sk) => (
            <div key={sk.name} className="space-y-1">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-800 dark:text-slate-200">{sk.name}</span>
                <span className="text-slate-600 dark:text-slate-300">
                  Lvl {sk.currentLevel} → {sk.targetLevel}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-indigo-500"
                  style={{ width: `${(sk.targetLevel / 5) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <Award className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          Recommended Certifications
        </h3>
        <div className="space-y-3">
          {(roadmap.certifications || []).map((cert) => (
            <div
              key={cert.name}
              className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60"
            >
              <p className="font-semibold text-slate-900 dark:text-white">{cert.name}</p>
              <p className="mt-0.5 text-indigo-700 dark:text-indigo-300">
                {cert.provider} • {cert.cost}
              </p>
              <p className="mt-1 text-slate-600 dark:text-slate-300">{cert.whyUseful}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <GitBranch className="h-4 w-4 text-amber-600" aria-hidden="true" />2 Alternative Pathways
        </h3>
        <div className="space-y-3">
          {(roadmap.alternativePathways || []).map((alt, idx) => {
            const key = `alt-${idx}`;
            const open = Boolean(expandedWhy[key]);
            return (
              <div
                key={alt.title}
                className="rounded-xl border border-amber-200/70 bg-amber-50/50 p-3 text-xs dark:border-amber-900/40 dark:bg-amber-950/20"
              >
                <p className="font-bold text-slate-900 dark:text-white">{alt.title}</p>
                <p className="mt-0.5 font-medium text-amber-900 dark:text-amber-200">
                  {alt.streamOrDegree}
                </p>
                <p className="mt-1 text-slate-700 dark:text-slate-300">
                  <Sparkles className="mr-1 inline h-3 w-3 text-amber-500" aria-hidden="true" />
                  {alt.whenToConsider}
                </p>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => onToggleWhy(key)}
                  className="mt-1 inline-flex min-h-[44px] items-center gap-1 font-medium text-indigo-700 dark:text-indigo-300"
                >
                  <HelpCircle className="h-3 w-3" aria-hidden="true" />
                  {whyLabel}
                </button>
                {open && (
                  <p className="mt-1.5 rounded-lg bg-white p-2 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
                    {alt.whyThis}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
