import { Bell, Bookmark, CalendarPlus, Check, Clock, ExternalLink, HelpCircle } from 'lucide-react';

function getCountdownText(deadlineStr) {
  if (!deadlineStr) return { label: 'Check site', urgent: false };
  const target = new Date(`${deadlineStr}T23:59:59`);
  if (Number.isNaN(target.getTime())) return { label: deadlineStr, urgent: false };
  const diffDays = Math.ceil((target.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { label: 'Closed — check next cycle', urgent: false };
  if (diffDays === 0) return { label: 'Due Today!', urgent: true };
  if (diffDays <= 14) return { label: `${diffDays} days left`, urgent: true };
  return { label: `${diffDays} days left`, urgent: false };
}

function buildGoogleCalendarUrl(opp) {
  const cleanDate = (opp.deadline || '2027-01-15').replace(/-/g, '');
  const title = encodeURIComponent(`Deadline: ${opp.title}`);
  const details = encodeURIComponent(
    `${opp.summary || ''}\n\nEligibility: ${opp.eligibility || ''}\nOfficial Link: ${opp.sourceUrl || ''}\n\nAdded via CareerOS`
  );
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${cleanDate}/${cleanDate}&details=${details}`;
}

export default function OpportunityCard({
  opp,
  isSaved,
  openWhy,
  notifying,
  onToggleWhy,
  onToggleSave,
  onNotify,
}) {
  const countdown = getCountdownText(opp.deadline);

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200">
            {opp.category}
          </span>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                countdown.urgent
                  ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <Clock className="h-3 w-3" aria-hidden="true" />
              {countdown.label}
            </span>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200">
              {opp.matchScore}% Match
            </span>
          </div>
        </div>

        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">{opp.title}</h3>
          <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
            {opp.organizer} • Deadline: <span className="font-semibold">{opp.deadline}</span>
          </p>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300">{opp.summary}</p>

        <div className="rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-slate-800/50">
          <span className="font-semibold text-slate-700 dark:text-slate-200">Eligibility:</span>{' '}
          <span className="text-slate-600 dark:text-slate-300">{opp.eligibility}</span>
        </div>
      </div>

      <div className="mt-4 space-y-3 border-t border-slate-100 pt-3 dark:border-slate-800">
        <div>
          <button
            type="button"
            aria-expanded={openWhy}
            onClick={() => onToggleWhy(opp.id)}
            className="inline-flex min-h-[44px] items-center gap-1 text-xs font-medium text-indigo-700 dark:text-indigo-300"
          >
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Why this?
          </button>
          {openWhy && (
            <p className="mt-1.5 rounded-xl bg-slate-100 p-2.5 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              {opp.whyThis}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={opp.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Official Source
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <a
            href={buildGoogleCalendarUrl(opp)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <CalendarPlus className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            Add to Google Calendar
          </a>

          <button
            type="button"
            aria-pressed={isSaved}
            onClick={() => onToggleSave(opp)}
            className={`inline-flex min-h-[44px] items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              isSaved
                ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200'
            }`}
          >
            {isSaved ? (
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {isSaved ? 'Saved' : 'Save'}
          </button>

          <button
            type="button"
            disabled={notifying}
            onClick={() => onNotify(opp)}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200"
          >
            <Bell className="h-3.5 w-3.5" aria-hidden="true" />
            {notifying ? 'Sending...' : 'Remind via /api/notify'}
          </button>
        </div>
      </div>
    </div>
  );
}
