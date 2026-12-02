import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Code2,
  Compass,
  Globe,
  LayoutDashboard,
  Map,
  Moon,
  Rocket,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Sun,
  UserCheck,
} from 'lucide-react';
import LandingView from './components/LandingView';
import DiscoverStage from './components/DiscoverStage';
import RoadmapStage from './components/RoadmapStage';
import DashboardStage from './components/DashboardStage';
import LearnBuildStage from './components/LearnBuildStage';
import OpportunitiesStage from './components/OpportunitiesStage';
import IdentityStage from './components/IdentityStage';
import AgentChatPanel, { MobileAgentFab } from './components/AgentChatPanel';
import { JUDGE_DEMO_PROFILE } from './data/judgeDemoProfile';
import { getJson, putJson } from './utils/api';
import { UI_TEXT } from './utils/i18n';

const STORAGE_KEY = 'careeros_student_profile_v1';

const DEFAULT_PROFILE = {
  id: 'local-student',
  name: '',
  stage: 'class10',
  language: 'English',
  qaHistory: [],
  interests: [],
  strengths: [],
  studentSummary: '',
  discoveredPaths: [],
  chosenPath: null,
  roadmap: null,
  weeklyPlan: null,
  weeklyProgressNotes: [],
  skills: [],
  quizScores: {},
  completedMilestones: [],
  savedOpportunities: [],
};

export default function App() {
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? { ...DEFAULT_PROFILE, ...JSON.parse(saved) } : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });
  const [activeTab, setActiveTab] = useState(() => {
    if (profile.chosenPath) return 'dashboard';
    if (profile.qaHistory?.length > 0) return 'discover';
    return 'landing';
  });
  const [darkMode, setDarkMode] = useState(false);
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [agentStatus, setAgentStatus] = useState({
    agent: 'Orchestrator Agent',
    state: 'idle',
    message: 'AI Career Agent ready — remembers your profile & progress',
  });
  const syncTimer = useRef(null);

  useEffect(() => {
    getJson(`/profile/${profile.id}`)
      .then((res) => {
        if (res?.profile && !profile.chosenPath && res.profile.chosenPath) {
          setProfile((prev) => ({ ...DEFAULT_PROFILE, ...res.profile, ...prev }));
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore
    }
    clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => {
      putJson(`/profile/${profile.id || 'local-student'}`, { profile }).catch(() => {});
    }, 350);
    return () => clearTimeout(syncTimer.current);
  }, [profile]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const t = UI_TEXT[profile.language] || UI_TEXT.English;

  const handleChoosePath = (pathItem) => {
    setProfile((prev) => ({
      ...prev,
      chosenPath: pathItem,
      roadmap: prev.chosenPath?.id === pathItem.id ? prev.roadmap : null,
      weeklyPlan: prev.chosenPath?.id === pathItem.id ? prev.weeklyPlan : null,
    }));
    setActiveTab('roadmap');
  };

  const activateJudgeMode = () => {
    setProfile({ ...JUDGE_DEMO_PROFILE });
    setActiveTab('dashboard');
    setAgentStatus({
      agent: 'Orchestrator Agent',
      state: 'done',
      message: 'Judge Mode loaded: Ananya (Class 10 • Biology + Coding • 44% Roadmap)',
    });
  };

  const resetDemo = () => {
    setProfile({ ...DEFAULT_PROFILE });
    setActiveTab('landing');
    setAgentStatus({
      agent: 'Orchestrator Agent',
      state: 'idle',
      message: 'Started a fresh student session',
    });
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'discover', label: '1. Discover', icon: Compass },
    { id: 'roadmap', label: '2. Roadmap', icon: Map },
    { id: 'learn', label: '3. Learn + Build', icon: Code2 },
    { id: 'opportunities', label: '4. Opportunities', icon: Search },
    { id: 'identity', label: '5. Identity', icon: UserCheck },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2.5 px-4 py-3">
          <button
            type="button"
            onClick={() => setActiveTab('landing')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                CareerOS
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t.brandTagline}
              </p>
            </div>
          </button>

          <nav className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 text-xs dark:bg-slate-800">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-semibold transition ${
                    activeTab === item.id
                      ? 'bg-white text-indigo-700 shadow-xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            {/* JUDGE MODE BUTTON */}
            <button
              type="button"
              onClick={activateJudgeMode}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-extrabold text-slate-950 shadow-xs transition hover:bg-amber-300"
            >
              <Rocket className="h-3.5 w-3.5" />
              JUDGE MODE
            </button>

            <button
              type="button"
              onClick={resetDemo}
              title="Reset profile"
              aria-label="Reset profile"
              className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            {/* Language Switcher */}
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800">
              <Globe className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              <select
                aria-label="Language"
                value={profile.language}
                onChange={(e) =>
                  setProfile((prev) => ({ ...prev, language: e.target.value }))
                }
                className="bg-transparent font-medium text-slate-800 focus:outline-none dark:text-slate-100"
              >
                <option value="English" className="dark:bg-slate-900">English</option>
                <option value="Hindi" className="dark:bg-slate-900">हिन्दी (Hindi)</option>
                <option value="Telugu" className="dark:bg-slate-900">తెలుగు (Telugu)</option>
              </select>
            </div>

            {/* Stage Switcher */}
            <div className="hidden sm:inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setProfile((p) => ({ ...p, stage: 'class10' }))}
                className={`rounded-lg px-2.5 py-1 font-medium transition ${
                  profile.stage === 'class10'
                    ? 'bg-white text-indigo-700 shadow-xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Class 10
              </button>
              <button
                type="button"
                onClick={() => setProfile((p) => ({ ...p, stage: 'college' }))}
                className={`rounded-lg px-2.5 py-1 font-medium transition ${
                  profile.stage === 'college'
                    ? 'bg-white text-indigo-700 shadow-xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                College
              </button>
            </div>

            <button
              type="button"
              aria-label="Toggle theme"
              onClick={() => setDarkMode((d) => !d)}
              className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Multi-agent live activity pill */}
      <div className="mx-auto w-full max-w-[1440px] px-4 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                agentStatus.state === 'working'
                  ? 'animate-ping bg-amber-500'
                  : agentStatus.state === 'error'
                  ? 'bg-rose-500'
                  : 'bg-emerald-500'
              }`}
            />
            <Bot className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              {agentStatus.message}
            </span>
          </div>
          {agentStatus.mode && (
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              Mode: {agentStatus.mode === 'live' ? 'Gemini Live' : 'Guided Fallback'}
            </span>
          )}
        </div>
      </div>

      {/* Main Content + Always-Visible Side Chat Panel */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 gap-6 px-4 py-6 pb-24 lg:pb-6">
        <main className="min-w-0 flex-1">
          {activeTab === 'landing' && (
            <LandingView
              onStartOnboarding={() => setActiveTab('discover')}
              onActivateJudgeMode={activateJudgeMode}
            />
          )}
          {activeTab === 'dashboard' && (
            <DashboardStage
              profile={profile}
              onUpdateProfile={setProfile}
              onAgentStatus={setAgentStatus}
              onNavigateTab={setActiveTab}
            />
          )}
          {activeTab === 'discover' && (
            <DiscoverStage
              profile={profile}
              onUpdateProfile={setProfile}
              onAgentStatus={setAgentStatus}
              onChoosePath={handleChoosePath}
            />
          )}
          {activeTab === 'roadmap' && (
            <RoadmapStage
              profile={profile}
              onUpdateProfile={setProfile}
              onAgentStatus={setAgentStatus}
              onGoDiscover={() => setActiveTab('discover')}
            />
          )}
          {activeTab === 'learn' && (
            <LearnBuildStage
              profile={profile}
              onUpdateProfile={setProfile}
              onAgentStatus={setAgentStatus}
              onGoDiscover={() => setActiveTab('discover')}
            />
          )}
          {activeTab === 'opportunities' && (
            <OpportunitiesStage
              profile={profile}
              onUpdateProfile={setProfile}
              onAgentStatus={setAgentStatus}
            />
          )}
          {activeTab === 'identity' && (
            <IdentityStage
              profile={profile}
              onUpdateProfile={setProfile}
              onAgentStatus={setAgentStatus}
            />
          )}
        </main>

        <AgentChatPanel
          profile={profile}
          onUpdateProfile={setProfile}
          onAgentStatus={setAgentStatus}
          mobileOpen={mobileChatOpen}
          onCloseMobile={() => setMobileChatOpen(false)}
        />
      </div>

      <MobileAgentFab onClick={() => setMobileChatOpen(true)} />

      {/* Disclaimer Footer */}
      <footer className="border-t border-slate-200 bg-white py-3 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <div className="mx-auto flex max-w-4xl items-center justify-center gap-2 px-4">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-500" />
          <span>{t.disclaimer}</span>
        </div>
      </footer>
    </div>
  );
}
