import { BarChart3, Trophy } from 'lucide-react';

export default function SkillGapSection({
  skills,
  selectedSkill,
  quizScores,
  onSelectPlan,
  onStartQuiz,
}) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
            <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
            Stage 4 • Learn Agent
          </span>
          <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
            Skill-Gap Chart (Current vs Target)
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Take a 5-question AI quiz to level up your bars, or generate a 7-day plan for any skill.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
            <span className="h-3 w-3 rounded-sm bg-indigo-600" aria-hidden="true" /> Current
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
            <span
              className="h-3 w-3 rounded-sm border border-emerald-500 bg-emerald-400/50"
              aria-hidden="true"
            />{' '}
            Target
          </span>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {skills.map((sk) => {
          const scoreEntry = quizScores?.[sk.name];
          const currentPct = Math.round((sk.currentLevel / 5) * 100);
          const targetPct = Math.round((sk.targetLevel / 5) * 100);
          const isSelected = selectedSkill === sk.name;

          return (
            <div
              key={sk.name}
              className={`rounded-2xl border p-4 transition ${
                isSelected
                  ? 'border-indigo-300 bg-indigo-50/30 dark:border-indigo-800 dark:bg-indigo-950/20'
                  : 'border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/40'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {sk.name}
                  </span>
                  <span className="rounded-full bg-slate-200/70 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                    Lvl {sk.currentLevel}/5 → Goal {sk.targetLevel}/5
                  </span>
                  {scoreEntry && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200">
                      <Trophy className="h-3 w-3" aria-hidden="true" />
                      Quiz: {scoreEntry.score}/{scoreEntry.total}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectPlan(sk.name)}
                    className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    7-Day Plan
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartQuiz(sk.name)}
                    className="min-h-[44px] rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    Take 5-Q Quiz
                  </button>
                </div>
              </div>

              <div
                className="relative mt-3 h-4 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
                role="progressbar"
                aria-label={`${sk.name} level ${sk.currentLevel} of ${sk.targetLevel}`}
                aria-valuenow={sk.currentLevel}
                aria-valuemin={0}
                aria-valuemax={5}
              >
                <div
                  className="absolute inset-y-0 left-0 rounded-full border-r-2 border-emerald-600 bg-emerald-400/40 transition-all duration-500"
                  style={{ width: `${targetPct}%` }}
                />
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-indigo-600 transition-all duration-500"
                  style={{ width: `${currentPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
