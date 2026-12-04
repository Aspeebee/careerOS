import { ArrowRight, Briefcase, CalendarClock } from 'lucide-react';
import { getTrackerAgentSuggestions, getUpcomingReminders } from '../../utils/trackerLogic';

export default function ApplicationRemindersCard({ profile, onNavigateTab }) {
  const applications = Array.isArray(profile?.applications) ? profile.applications : [];
  const reminders = getUpcomingReminders(applications);
  const trackerSug = getTrackerAgentSuggestions(profile)[0];

  return (
    <section
      aria-label="Internships and Jobs Deadlines"
      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <Briefcase
              className="h-4 w-4 text-indigo-600 dark:text-indigo-400"
              aria-hidden="true"
            />
            Internships & Jobs Deadlines ({applications.length} tracked)
          </h2>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
            {reminders.length > 0
              ? `${reminders.length} upcoming deadline(s) inside the next 30 days.`
              : 'Track fellowships, internships, or jobs to see deadline reminders here.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab('applications')}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200"
        >
          Open Tracker
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {reminders.length > 0 && (
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {reminders.slice(0, 4).map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-2xl border border-amber-200/80 bg-amber-50/50 px-3.5 py-2.5 text-xs dark:border-amber-900/50 dark:bg-amber-950/20"
            >
              <div>
                <p className="font-bold text-slate-900 dark:text-white">{item.role}</p>
                <p className="text-slate-700 dark:text-slate-300">
                  {item.company} • <span className="capitalize">{item.status}</span>
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-200/80 px-2.5 py-0.5 text-[11px] font-bold text-slate-950">
                <CalendarClock className="h-3 w-3" aria-hidden="true" />
                {item.daysRemaining === 0 ? 'Due Today' : `${item.daysRemaining}d left`}
              </span>
            </div>
          ))}
        </div>
      )}

      {trackerSug && (
        <p className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2 text-xs text-slate-700 dark:bg-slate-800/60 dark:text-slate-200">
          <strong>Tracker Agent Tip:</strong> {trackerSug.title} — {trackerSug.detail}
        </p>
      )}
    </section>
  );
}
