import { BookOpen, HelpCircle } from 'lucide-react';

export default function SevenDayPlanSection({
  planData,
  selectedSkill,
  loadingPlan,
  whyOpen,
  onToggleWhy,
  onRefreshPlan,
}) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            7-Day Free Learning Plan: {planData?.skillName || selectedSkill}
          </h2>
          {planData?.whyThisExplanation && (
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              {planData.whyThisExplanation}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onRefreshPlan}
          className="min-h-[44px] rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Refresh Plan
        </button>
      </div>

      {loadingPlan ? (
        <div
          role="status"
          aria-label="Loading 7-day learning plan"
          className="mt-4 grid animate-pulse gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-36 rounded-2xl bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(planData?.sevenDayPlan || []).map((dayItem) => {
            const key = `day-${dayItem.day}`;
            return (
              <div
                key={dayItem.day}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-200">
                      Day {dayItem.day}
                    </span>
                    <span className="text-slate-600 dark:text-slate-300">{dayItem.duration}</span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                    {dayItem.topic}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {dayItem.activity}
                  </p>
                  <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    <BookOpen className="h-3 w-3" aria-hidden="true" />
                    {dayItem.freeResource}
                  </p>
                </div>
                <div className="mt-2 border-t border-slate-200/70 pt-2 dark:border-slate-700">
                  <button
                    type="button"
                    aria-expanded={Boolean(whyOpen[key])}
                    onClick={() => onToggleWhy(key)}
                    className="inline-flex min-h-[44px] items-center gap-1 text-[11px] font-medium text-indigo-700 dark:text-indigo-300"
                  >
                    <HelpCircle className="h-3 w-3" aria-hidden="true" />
                    Why this?
                  </button>
                  {whyOpen[key] && (
                    <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                      {dayItem.whyThis}
                    </p>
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
