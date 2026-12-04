import {
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Download,
  FileCode2,
  HelpCircle,
  Sparkles,
} from 'lucide-react';

export default function ProjectsSection({
  projectsData,
  loadingProjects,
  whyOpen,
  readmeOpen,
  copiedId,
  onToggleWhy,
  onToggleReadme,
  onCopyReadme,
  onDownloadReadme,
  onRefreshProjects,
}) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            3 Build Projects Matched to Your Level
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {projectsData?.whyThisExplanation ||
              'Hands-on builds with step plans and ready-to-use GitHub README outlines.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onRefreshProjects}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <Sparkles className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
          Refresh Projects
        </button>
      </div>

      {loadingProjects ? (
        <div
          role="status"
          aria-label="Loading matched build projects"
          className="grid animate-pulse gap-5 lg:grid-cols-3"
        >
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-80 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-3">
          {(projectsData?.projects || []).map((proj) => {
            const isReadmeOpen = Boolean(readmeOpen[proj.id]);
            const isWhyOpen = Boolean(whyOpen[proj.id]);

            return (
              <div
                key={proj.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200">
                      <Code2 className="h-3 w-3" aria-hidden="true" />
                      {proj.difficulty}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {proj.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{proj.summary}</p>

                  <div className="flex flex-wrap gap-1.5">
                    {(proj.techStack || []).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                      Step-by-Step Build Plan
                    </p>
                    <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
                      {(proj.steps || []).map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </div>
                </div>

                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    aria-expanded={isWhyOpen}
                    onClick={() => onToggleWhy(proj.id)}
                    className="inline-flex min-h-[44px] items-center gap-1 text-xs font-medium text-indigo-700 dark:text-indigo-300"
                  >
                    <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Why this?
                  </button>
                  {isWhyOpen && (
                    <p className="rounded-xl bg-slate-100 p-2.5 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      {proj.whyThis}
                    </p>
                  )}

                  <button
                    type="button"
                    aria-expanded={isReadmeOpen}
                    onClick={() => onToggleReadme(proj.id)}
                    className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <FileCode2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      GitHub README.md Outline
                    </span>
                    {isReadmeOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>

                  {isReadmeOpen && (
                    <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-950 p-3 text-slate-100 dark:border-slate-700">
                      <pre className="max-h-48 overflow-auto whitespace-pre-wrap font-mono text-[11px]">
                        {proj.readmeOutline}
                      </pre>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => onCopyReadme(proj)}
                          className="inline-flex min-h-[44px] items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white"
                        >
                          {copiedId === proj.id ? (
                            <>
                              <Check className="h-3 w-3" aria-hidden="true" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" /> Copy README
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDownloadReadme(proj)}
                          className="inline-flex min-h-[44px] items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-white"
                        >
                          <Download className="h-3 w-3" aria-hidden="true" /> Download .md
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
