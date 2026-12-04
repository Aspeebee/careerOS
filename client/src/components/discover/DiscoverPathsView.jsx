import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  GraduationCap,
  HelpCircle,
  IndianRupee,
  RefreshCw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

export default function DiscoverPathsView({
  profile,
  t,
  discoveredPaths,
  expandedWhy,
  onToggleWhy,
  onChoosePath,
  onRestart,
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50 via-white to-emerald-50 p-5 dark:border-indigo-900/60 dark:from-indigo-950/50 dark:via-slate-900 dark:to-emerald-950/30">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-200">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            Discover Agent • Top 3 Matches for {profile.name || 'You'}
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Your Personalized Career Paths
          </h2>
          {profile.studentSummary && (
            <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              {profile.studentSummary}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onRestart}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          {t.retake}
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {discoveredPaths.map((pathItem) => {
          const isSelected = profile.chosenPath?.id === pathItem.id;
          const isWhyOpen = Boolean(expandedWhy[pathItem.id]);

          return (
            <div
              key={pathItem.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 shadow-sm transition ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-500/30 dark:border-indigo-400 dark:bg-indigo-950/30'
                  : 'border-slate-200 bg-white hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    {pathItem.matchPercent}% Match
                  </span>
                  {isSelected && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.chosenBadge}
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {pathItem.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {pathItem.tagline}
                  </p>
                </div>

                <div className="space-y-2.5 text-sm">
                  <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                      {t.whyFits}
                    </p>
                    <p className="mt-1 text-slate-700 dark:text-slate-200">{pathItem.whyFitsYou}</p>
                  </div>

                  <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
                    <TrendingUp
                      className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t.futureScope}
                      </p>
                      <p className="text-slate-700 dark:text-slate-200">{pathItem.futureScope}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 rounded-xl bg-emerald-50/70 p-3 dark:bg-emerald-950/30">
                    <IndianRupee
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-300"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                        {t.salaryRange}
                      </p>
                      <p className="font-medium text-emerald-950 dark:text-emerald-100">
                        {pathItem.salaryRangeIndia}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 rounded-xl border border-amber-200/70 bg-amber-50/60 p-3 dark:border-amber-900/50 dark:bg-amber-950/20">
                    <Award
                      className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                        {t.emergingAlt}
                      </p>
                      <p className="text-amber-950 dark:text-amber-100">
                        {pathItem.emergingAlternative}
                      </p>
                    </div>
                  </div>

                  {pathItem.streamGuidance && (
                    <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 dark:border-indigo-900/40 dark:bg-indigo-950/20">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-800 dark:text-indigo-200">
                        <GraduationCap className="h-4 w-4" aria-hidden="true" />
                        {t.streamGuidance}
                      </div>
                      <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                        {pathItem.streamGuidance.recommendedStream}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {(pathItem.streamGuidance.entranceExams || []).map((exam) => (
                          <span
                            key={exam}
                            className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-indigo-700 shadow-xs dark:bg-slate-800 dark:text-indigo-200"
                          >
                            {exam}
                          </span>
                        ))}
                      </div>
                      <p className="mt-2 text-xs text-slate-700 dark:text-slate-300">
                        {pathItem.streamGuidance.studyNotes}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  aria-expanded={isWhyOpen}
                  onClick={() => onToggleWhy(pathItem.id)}
                  className="flex min-h-[44px] w-full items-center justify-between rounded-lg px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <HelpCircle className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
                    {t.whyThisBtn}
                  </span>
                  {isWhyOpen ? (
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
                {isWhyOpen && (
                  <p className="rounded-xl bg-slate-100 p-3 text-xs leading-relaxed text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {pathItem.whyThisExplanation}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => onChoosePath(pathItem)}
                  className={`min-h-[44px] w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    isSelected
                      ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
                >
                  {isSelected ? 'Selected — Ready for Roadmap' : t.choosePath}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
