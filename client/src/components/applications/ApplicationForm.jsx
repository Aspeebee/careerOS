import { Plus } from 'lucide-react';

export default function ApplicationForm({
  company,
  role,
  status,
  deadline,
  notes,
  statusOptions,
  formError,
  onChangeCompany,
  onChangeRole,
  onChangeStatus,
  onChangeDeadline,
  onChangeNotes,
  onSubmit,
}) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <h2 className="text-base font-bold text-slate-900 dark:text-white">
        Add Application or Target Program
      </h2>
      {formError && (
        <div
          role="alert"
          className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200"
        >
          {formError}
        </div>
      )}
      <form onSubmit={onSubmit} className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="app-company-input"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Company / Organization
          </label>
          <input
            id="app-company-input"
            type="text"
            value={company}
            onChange={(e) => onChangeCompany(e.target.value)}
            placeholder="e.g., ISRO YUVIKA / Zoho / Google STEP"
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label
            htmlFor="app-role-input"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Role / Program
          </label>
          <input
            id="app-role-input"
            type="text"
            value={role}
            onChange={(e) => onChangeRole(e.target.value)}
            placeholder="e.g., Summer Intern / Student Fellow"
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label
            htmlFor="app-status-select"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Status
          </label>
          <select
            id="app-status-select"
            value={status}
            onChange={(e) => onChangeStatus(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="app-deadline-input"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Deadline
          </label>
          <input
            id="app-deadline-input"
            type="date"
            value={deadline}
            onChange={(e) => onChangeDeadline(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="app-notes-input"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Notes (Optional)
          </label>
          <input
            id="app-notes-input"
            type="text"
            value={notes}
            onChange={(e) => onChangeNotes(e.target.value)}
            placeholder="e.g., Submitted GitHub link, awaiting round 1 email"
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add to Tracker
          </button>
        </div>
      </form>
    </section>
  );
}
