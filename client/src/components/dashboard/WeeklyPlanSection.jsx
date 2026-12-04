import {
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Circle,
  FolderGit2,
  HelpCircle,
  Trophy,
} from 'lucide-react';

const CATEGORY_META = {
  learning: {
    label: 'Learning',
    icon: BookOpen,
    badge: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200',
  },
  project: {
    label: 'Project',
    icon: FolderGit2,
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200',
  },
  opportunity: {
    label: 'Opportunity',
    icon: Trophy,
    badge: 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200',
  },
};

export default function WeeklyPlanSection({ weeklyPlan, whyOpen, onToggleWhy, onToggleTask }) {
  if (!weeklyPlan) return null;

  const tasks = weeklyPlan.tasks || [];
  const completedTasks = tasks.filter((t) => t.completed).length;

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
            <CalendarCheck className="h-4 w-4" aria-hidden="true" />
            {weeklyPlan.focusTheme}
          </div>
          <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
            Weekly Action Plan ({completedTasks}/{tasks.length} done)
          </h2>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
          Week {weeklyPlan.weekNumber}
        </span>
      </div>

      {weeklyPlan.adaptationNote && (
        <p
          role="status"
          aria-live="polite"
          className="mt-2 rounded-xl bg-emerald-50/70 px-3.5 py-2 text-xs text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200"
        >
          {weeklyPlan.adaptationNote}
        </p>
      )}

      <div className="mt-4 space-y-3">
        {tasks.map((task) => {
          const meta = CATEGORY_META[task.category] || CATEGORY_META.learning;
          const Icon = meta.icon;
          const open = Boolean(whyOpen[task.id]);

          return (
            <div
              key={task.id}
              className={`rounded-2xl border p-4 transition ${
                task.completed
                  ? 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/60 dark:bg-emerald-950/20'
                  : 'border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/40'
              }`}
            >
              <button
                type="button"
                aria-pressed={Boolean(task.completed)}
                onClick={() => onToggleTask(task.id)}
                className="flex w-full items-start gap-3 text-left"
              >
                {task.completed ? (
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                    aria-hidden="true"
                  />
                ) : (
                  <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                )}
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${meta.badge}`}
                    >
                      <Icon className="h-3 w-3" aria-hidden="true" />
                      {meta.label}
                    </span>
                    <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                      {task.duration}
                    </span>
                  </div>
                  <p
                    className={`mt-1.5 text-sm font-semibold ${
                      task.completed
                        ? 'text-slate-600 line-through dark:text-slate-300'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {task.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                    Resource: {task.resource}
                  </p>
                </div>
              </button>

              <div className="mt-2 pl-8">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => onToggleWhy(task.id)}
                  className="inline-flex min-h-[44px] items-center gap-1 text-[11px] font-medium text-indigo-700 dark:text-indigo-300"
                >
                  <HelpCircle className="h-3 w-3" aria-hidden="true" />
                  Why this?
                </button>
                {open && (
                  <p className="mt-1 rounded-lg bg-white p-2 text-xs text-slate-700 dark:bg-slate-900 dark:text-slate-200">
                    {task.whyThis}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
