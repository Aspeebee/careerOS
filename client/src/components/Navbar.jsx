import {
  Briefcase,
  Code2,
  Compass,
  Globe,
  LayoutDashboard,
  Map,
  Moon,
  Rocket,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  UserCheck,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'discover', label: '1. Discover', icon: Compass },
  { id: 'roadmap', label: '2. Roadmap', icon: Map },
  { id: 'learn', label: '3. Learn + Build', icon: Code2 },
  { id: 'opportunities', label: '4. Opportunities', icon: Search },
  { id: 'identity', label: '5. Identity', icon: UserCheck },
  { id: 'applications', label: '6. Internships & Jobs', icon: Briefcase },
];

export default function Navbar({
  profile,
  activeTab,
  darkMode,
  brandTagline,
  onNavigateTab,
  onActivateJudgeMode,
  onReset,
  onChangeLanguage,
  onChangeStage,
  onToggleTheme,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2.5 px-4 py-3">
        <button
          type="button"
          onClick={() => onNavigateTab('landing')}
          className="flex min-h-[44px] items-center gap-2.5 text-left"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <span className="block text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
              CareerOS
            </span>
            <p className="text-[11px] text-slate-600 dark:text-slate-300">{brandTagline}</p>
          </div>
        </button>

        <nav
          aria-label="CareerOS stages"
          className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 text-xs dark:bg-slate-800"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onNavigateTab(item.id)}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-semibold transition ${
                  active
                    ? 'bg-white text-indigo-700 shadow-xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onActivateJudgeMode}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-extrabold text-slate-950 shadow-xs transition hover:bg-amber-300"
          >
            <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
            JUDGE MODE
          </button>

          <button
            type="button"
            onClick={onReset}
            title="Reset profile"
            aria-label="Reset profile"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <div className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800">
            <Globe
              className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400"
              aria-hidden="true"
            />
            <label htmlFor="careeros-lang-select" className="sr-only">
              Select language
            </label>
            <select
              id="careeros-lang-select"
              aria-label="Language"
              value={profile.language}
              onChange={(e) => onChangeLanguage(e.target.value)}
              className="bg-transparent font-medium text-slate-800 focus:outline-none dark:text-slate-100"
            >
              <option value="English" className="dark:bg-slate-900">
                English
              </option>
              <option value="Hindi" className="dark:bg-slate-900">
                हिन्दी (Hindi)
              </option>
              <option value="Telugu" className="dark:bg-slate-900">
                తెలుగు (Telugu)
              </option>
            </select>
          </div>

          <div
            role="group"
            aria-label="Student stage"
            className="hidden rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-xs sm:inline-flex dark:border-slate-700 dark:bg-slate-800"
          >
            <button
              type="button"
              aria-pressed={profile.stage === 'class10'}
              onClick={() => onChangeStage('class10')}
              className={`min-h-[44px] rounded-lg px-2.5 py-1 font-medium transition ${
                profile.stage === 'class10'
                  ? 'bg-white text-indigo-700 shadow-xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-700 dark:text-slate-200'
              }`}
            >
              Class 10
            </button>
            <button
              type="button"
              aria-pressed={profile.stage === 'college'}
              onClick={() => onChangeStage('college')}
              className={`min-h-[44px] rounded-lg px-2.5 py-1 font-medium transition ${
                profile.stage === 'college'
                  ? 'bg-white text-indigo-700 shadow-xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-700 dark:text-slate-200'
              }`}
            >
              College
            </button>
          </div>

          <button
            type="button"
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={darkMode}
            onClick={onToggleTheme}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {darkMode ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
