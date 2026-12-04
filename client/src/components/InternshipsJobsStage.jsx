import { useState } from 'react';
import { Briefcase, CalendarClock, Sparkles, Trash2 } from 'lucide-react';
import { getTrackerAgentSuggestions, getUpcomingReminders } from '../utils/trackerLogic';
import ApplicationForm from './applications/ApplicationForm';

const STATUS_OPTIONS = [
  { value: 'saved', label: 'Saved' },
  { value: 'applied', label: 'Applied' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
];

const STATUS_BADGE = {
  saved: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
  applied: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200',
  interview: 'bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200',
  offer: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200',
};

export default function InternshipsJobsStage({ profile, onUpdateProfile, onNavigateTab }) {
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('saved');
  const [deadline, setDeadline] = useState('');
  const [notes, setNotes] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [formError, setFormError] = useState('');

  const applications = Array.isArray(profile.applications) ? profile.applications : [];
  const upcomingReminders = getUpcomingReminders(applications);
  const reminderById = new Map(upcomingReminders.map((r) => [r.id, r]));
  const suggestions = getTrackerAgentSuggestions(profile);

  const counts = {
    saved: applications.filter((a) => a.status === 'saved').length,
    applied: applications.filter((a) => a.status === 'applied').length,
    interview: applications.filter((a) => a.status === 'interview').length,
    offer: applications.filter((a) => a.status === 'offer').length,
  };

  const filteredApps =
    filterStatus === 'all'
      ? applications
      : applications.filter((app) => app.status === filterStatus);

  const handleAddApplication = (e) => {
    e.preventDefault();
    if (!company.trim() || !role.trim() || !deadline.trim()) {
      setFormError('Please enter organization/company, role/program, and deadline.');
      return;
    }
    setFormError('');
    const newEntry = {
      id: `app-${Date.now()}`,
      company: company.trim(),
      role: role.trim(),
      status,
      deadline,
      notes: notes.trim(),
    };
    onUpdateProfile({
      ...profile,
      applications: [newEntry, ...applications],
    });
    setCompany('');
    setRole('');
    setStatus('saved');
    setDeadline('');
    setNotes('');
  };

  const updateStatus = (id, nextStatus) => {
    const updated = applications.map((app) =>
      app.id === id ? { ...app, status: nextStatus } : app
    );
    onUpdateProfile({ ...profile, applications: updated });
  };

  const deleteApplication = (id) => {
    const updated = applications.filter((app) => app.id !== id);
    onUpdateProfile({ ...profile, applications: updated });
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200">
          <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
          Internships, Fellowships & Jobs Tracker
        </span>
        <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
          Track Applications & Upcoming Deadlines
        </h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
          {profile.stage === 'college'
            ? 'Organize your college internships, trainee openings, and placement applications in one place.'
            : 'Class 10–12 friendly: track student fellowships, science grants, Olympiads, and early internships cleanly.'}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {STATUS_OPTIONS.map((opt) => (
            <div
              key={opt.value}
              className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                {opt.label}
              </p>
              <p className="mt-0.5 text-xl font-extrabold text-slate-900 dark:text-white">
                {counts[opt.value]}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-indigo-200 bg-indigo-50/50 p-5 dark:border-indigo-900/60 dark:bg-indigo-950/20">
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          AI Agent Suggestions Based on Your Tracker
        </h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {suggestions.map((sug) => (
            <div
              key={sug.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{sug.title}</h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{sug.detail}</p>
                <p className="mt-1.5 text-[11px] text-indigo-700 dark:text-indigo-300">
                  Why this: {sug.whyThis}
                </p>
              </div>
              {onNavigateTab && sug.ctaTab !== 'applications' && (
                <button
                  type="button"
                  onClick={() => onNavigateTab(sug.ctaTab)}
                  className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  {sug.ctaLabel}
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      <ApplicationForm
        company={company}
        role={role}
        status={status}
        deadline={deadline}
        notes={notes}
        statusOptions={STATUS_OPTIONS}
        formError={formError}
        onChangeCompany={setCompany}
        onChangeRole={setRole}
        onChangeStatus={setStatus}
        onChangeDeadline={setDeadline}
        onChangeNotes={setNotes}
        onSubmit={handleAddApplication}
      />

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Your Tracked Applications ({applications.length})
          </h2>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by status">
            {[{ value: 'all', label: 'All' }, ...STATUS_OPTIONS].map((opt) => (
              <button
                key={opt.value}
                type="button"
                aria-pressed={filterStatus === opt.value}
                onClick={() => setFilterStatus(opt.value)}
                className={`min-h-[44px] rounded-full px-3 py-1 text-xs font-semibold transition ${
                  filterStatus === opt.value
                    ? 'bg-indigo-600 text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {filteredApps.length === 0 ? (
          <p className="mt-4 text-xs text-slate-600 dark:text-slate-300">
            No applications match this filter yet. Add an entry above to track deadlines.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {filteredApps.map((app) => {
              const reminder = reminderById.get(app.id);
              return (
                <div
                  key={app.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {app.role}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          STATUS_BADGE[app.status] || STATUS_BADGE.saved
                        }`}
                      >
                        {app.status}
                      </span>
                      {reminder && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            reminder.urgent
                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200'
                              : 'bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200'
                          }`}
                        >
                          <CalendarClock className="h-3 w-3" aria-hidden="true" />
                          {reminder.daysRemaining === 0
                            ? 'Due Today'
                            : `${reminder.daysRemaining}d left`}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
                      {app.company} • Deadline: {app.deadline}
                    </p>
                    {app.notes && (
                      <p className="text-xs text-slate-600 dark:text-slate-300">{app.notes}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <label htmlFor={`status-row-${app.id}`} className="sr-only">
                      Status for {app.role} at {app.company}
                    </label>
                    <select
                      id={`status-row-${app.id}`}
                      value={app.status}
                      onChange={(e) => updateStatus(app.id, e.target.value)}
                      className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      aria-label={`Remove ${app.role} at ${app.company}`}
                      onClick={() => deleteApplication(app.id)}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
