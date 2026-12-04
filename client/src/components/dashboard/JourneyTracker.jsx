import { CheckCircle2, Circle } from 'lucide-react';

export default function JourneyTracker({ profile, journeyStages, onNavigateTab }) {
  const stagesDoneCount = journeyStages.filter((s) => s.done).length;

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            6-Stage CareerOS Journey Tracker
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {stagesDoneCount}/6 stages active for {profile.name || 'You'} (
            {profile.chosenPath?.title})
          </p>
        </div>
        <span
          aria-live="polite"
          className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200"
        >
          {Math.round((stagesDoneCount / 6) * 100)}% Journey Active
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {journeyStages.map((st) => (
          <button
            key={st.id}
            type="button"
            onClick={() => onNavigateTab(st.id)}
            className={`rounded-2xl border p-3 text-left transition ${
              st.done
                ? 'border-emerald-200 bg-emerald-50/60 hover:border-emerald-400 dark:border-emerald-900/60 dark:bg-emerald-950/20'
                : 'border-slate-200 bg-slate-50/70 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/40'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-slate-600 dark:text-slate-300">Step {st.step}</span>
              {st.done ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              ) : (
                <Circle className="h-4 w-4 text-slate-400 dark:text-slate-500" aria-hidden="true" />
              )}
            </div>
            <p className="mt-1 text-xs font-bold text-slate-900 dark:text-white">{st.label}</p>
            <p className="text-[11px] text-slate-600 dark:text-slate-300">{st.detail}</p>
          </button>
        ))}
      </div>
    </section>
  );
}
