import {
  ArrowRight,
  Bot,
  Compass,
  Map,
  Rocket,
  Search,
  Sparkles,
  UserCheck,
  Code2,
} from 'lucide-react';

const AGENTS_SHOWCASE = [
  {
    name: 'Discover Agent',
    role: '10 adaptive Qs (Voice + Text) -> 3 India-ready career paths & Class 11–12 streams',
    icon: Compass,
    color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 dark:text-indigo-300',
  },
  {
    name: 'Roadmap Agent',
    role: '1-month, 6-month & 2–3 year tickable milestones + JEE/NEET/CUET/EAMCET tips',
    icon: Map,
    color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  {
    name: 'Learn Agent',
    role: 'Skill-gap chart, 7-day free plans, 5-Q quizzes & 3 projects with README outlines',
    icon: Code2,
    color: 'text-violet-600 bg-violet-50 dark:bg-violet-950/60 dark:text-violet-300',
  },
  {
    name: 'Opportunity Agent',
    role: 'Google Search grounded hackathons, scholarships, internships + Google Calendar',
    icon: Search,
    color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-300',
  },
  {
    name: 'Identity Agent',
    role: 'Multimodal PDF/image resume feedback + 5-question scored mock interview',
    icon: UserCheck,
    color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/60 dark:text-rose-300',
  },
];

export default function LandingView({ onStartOnboarding, onActivateJudgeMode }) {
  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-indigo-200/80 bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 p-7 text-white shadow-lg sm:p-10">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Multi-Agent AI Career Companion • No Login Required
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            From “I have no idea what to choose after Class 10” to a clear, weekly action plan.
          </h2>
          <p className="text-sm leading-relaxed text-indigo-100 sm:text-base">
            CareerOS remembers your interests, language (English / Hindi / Telugu), stage (Class 10
            or College), skills, and milestones—routing every question to 5 specialized Gemini
            agents so you always know your <strong>Next Best Step</strong>.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onStartOnboarding}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
            >
              Start Guided Discovery
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onActivateJudgeMode}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-amber-300/70 bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-amber-300"
            >
              <Rocket className="h-4 w-4" aria-hidden="true" />
              JUDGE MODE (2-Min Ananya Demo)
            </button>
          </div>
        </div>
      </section>

      {/* 5 Specialist Agents Showcase */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
          <Bot className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />1
          Orchestrator Agent + 5 Specialist Gemini Agents
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {AGENTS_SHOWCASE.map((ag) => {
            const Icon = ag.icon;
            return (
              <div
                key={ag.name}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className={`inline-flex rounded-xl p-2 ${ag.color}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">{ag.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {ag.role}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
