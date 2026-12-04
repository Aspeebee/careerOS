import { ArrowRight, BookOpen, Briefcase, Sparkles } from 'lucide-react';

export default function DiscoverWelcomeForm({ profile, t, onUpdateProfile, onSubmit }) {
  return (
    <form
      onSubmit={onSubmit}
      className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200">
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
        Stage 1 • Discover Agent
      </div>
      <h2 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">{t.welcomeTitle}</h2>
      <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{t.welcomeSub}</p>

      <div className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="discover-name-input"
            className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
          >
            {t.namePrompt}
          </label>
          <input
            id="discover-name-input"
            type="text"
            value={profile.name}
            onChange={(e) => onUpdateProfile({ ...profile, name: e.target.value })}
            placeholder={t.namePlaceholder}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <span className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
            {t.whereAreYou}
          </span>
          <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              aria-pressed={profile.stage === 'class10'}
              onClick={() => onUpdateProfile({ ...profile, stage: 'class10' })}
              className={`flex min-h-[44px] items-center gap-3 rounded-2xl border p-4 text-left transition ${
                profile.stage === 'class10'
                  ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-950/40'
                  : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
              }`}
            >
              <BookOpen
                className="h-5 w-5 text-indigo-600 dark:text-indigo-400"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{t.class10Label}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">{t.class10Sub}</p>
              </div>
            </button>

            <button
              type="button"
              aria-pressed={profile.stage === 'college'}
              onClick={() => onUpdateProfile({ ...profile, stage: 'college' })}
              className={`flex min-h-[44px] items-center gap-3 rounded-2xl border p-4 text-left transition ${
                profile.stage === 'college'
                  ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-950/40'
                  : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
              }`}
            >
              <Briefcase
                className="h-5 w-5 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{t.collegeLabel}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">{t.collegeSub}</p>
              </div>
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          {t.startJourney}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
