import { BookOpen, CheckCircle2, ChevronDown, ChevronUp, Circle, HelpCircle } from 'lucide-react';

export default function RoadmapMilestoneCard({
  milestone,
  done,
  whyOpen,
  whyLabel,
  onToggleMilestone,
  onToggleWhy,
}) {
  return (
    <div
      className={`rounded-xl border p-3.5 transition ${
        done
          ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/20'
          : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-800/40'
      }`}
    >
      <button
        type="button"
        aria-pressed={done}
        onClick={() => onToggleMilestone(milestone.id)}
        className="flex w-full items-start gap-2.5 text-left"
      >
        {done ? (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
        ) : (
          <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
        )}
        <div className="flex-1">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <span
              className={`text-sm font-semibold ${
                done
                  ? 'text-slate-600 line-through dark:text-slate-300'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {milestone.title}
            </span>
          </div>
          <span className="mt-0.5 inline-block text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
            {milestone.timeframe}
          </span>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{milestone.description}</p>
          <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
            <BookOpen className="h-3 w-3" aria-hidden="true" />
            {milestone.freeResource}
          </p>
        </div>
      </button>

      <div className="mt-2 pl-7">
        <button
          type="button"
          aria-expanded={whyOpen}
          onClick={() => onToggleWhy(milestone.id)}
          className="inline-flex min-h-[44px] items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-indigo-700 dark:text-slate-300"
        >
          <HelpCircle className="h-3 w-3" aria-hidden="true" />
          {whyLabel}
          {whyOpen ? (
            <ChevronUp className="h-3 w-3" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3 w-3" aria-hidden="true" />
          )}
        </button>
        {whyOpen && (
          <p className="mt-1.5 rounded-lg bg-white p-2 text-xs text-slate-700 dark:bg-slate-900 dark:text-slate-200">
            {milestone.whyThis}
          </p>
        )}
      </div>
    </div>
  );
}
