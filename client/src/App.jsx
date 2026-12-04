import { useEffect, useRef, useState } from 'react';
import { Bot, ShieldAlert } from 'lucide-react';
import AgentChatPanel, { MobileAgentFab } from './components/AgentChatPanel';
import DashboardStage from './components/DashboardStage';
import DiscoverStage from './components/DiscoverStage';
import IdentityStage from './components/IdentityStage';
import LandingView from './components/LandingView';
import LearnBuildStage from './components/LearnBuildStage';
import Navbar from './components/Navbar';
import OpportunitiesStage from './components/OpportunitiesStage';
import RoadmapStage from './components/RoadmapStage';
import { JUDGE_DEMO_PROFILE } from './data/judgeDemoProfile';
import { getJson, putJson } from './utils/api';
import { UI_TEXT } from './utils/i18n';

const STORAGE_KEY = 'careeros_student_profile_v1';

const HTML_LANG_MAP = {
  English: 'en',
  Hindi: 'hi',
  Telugu: 'te',
};

function generateProfileId() {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return `student-${Date.now()}`;
}

function createDefaultProfile() {
  return {
    id: generateProfileId(),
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
}

export default function App() {
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...createDefaultProfile(), ...parsed, id: parsed.id || generateProfileId() };
      }
      return createDefaultProfile();
    } catch {
      return createDefaultProfile();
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
  const mainHeadingRef = useRef(null);
  const isFirstTabRender = useRef(true);

  useEffect(() => {
    getJson(`/profile/${profile.id}`)
      .then((res) => {
        if (res?.profile && !profile.chosenPath && res.profile.chosenPath) {
          setProfile((prev) => ({ ...createDefaultProfile(), ...res.profile, ...prev }));
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore storage quota errors
    }
    clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => {
      putJson(`/profile/${profile.id || generateProfileId()}`, { profile }).catch(() => {});
    }, 350);
    return () => clearTimeout(syncTimer.current);
  }, [profile]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.lang = HTML_LANG_MAP[profile.language] || 'en';
  }, [profile.language]);

  useEffect(() => {
    if (isFirstTabRender.current) {
      isFirstTabRender.current = false;
      return;
    }
    mainHeadingRef.current?.focus();
  }, [activeTab]);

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
    setProfile(createDefaultProfile());
    setActiveTab('landing');
    setAgentStatus({
      agent: 'Orchestrator Agent',
      state: 'idle',
      message: 'Started a fresh student session',
    });
  };

  const pageHeadingByTab = {
    landing: 'CareerOS Overview',
    dashboard: 'Your CareerOS Dashboard',
    discover: 'Stage 1: Career Discovery',
    roadmap: 'Stage 2: Career Roadmap',
    learn: 'Stage 3: Learn & Build Lab',
    opportunities: 'Stage 4: Grounded Opportunities',
    identity: 'Stage 5: Professional Identity Studio',
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      <Navbar
        profile={profile}
        activeTab={activeTab}
        darkMode={darkMode}
        brandTagline={t.brandTagline}
        onNavigateTab={setActiveTab}
        onActivateJudgeMode={activateJudgeMode}
        onReset={resetDemo}
        onChangeLanguage={(lang) => setProfile((prev) => ({ ...prev, language: lang }))}
        onChangeStage={(stage) => setProfile((prev) => ({ ...prev, stage }))}
        onToggleTheme={() => setDarkMode((d) => !d)}
      />

      <div className="mx-auto w-full max-w-[1440px] px-4 pt-4">
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`h-2.5 w-2.5 rounded-full ${
                agentStatus.state === 'working'
                  ? 'animate-ping bg-amber-500'
                  : agentStatus.state === 'error'
                    ? 'bg-rose-500'
                    : 'bg-emerald-500'
              }`}
            />
            <Bot className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              {agentStatus.message}
            </span>
          </div>
          {agentStatus.mode && (
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              Mode: {agentStatus.mode === 'live' ? 'Gemini Live' : 'Guided Fallback'}
            </span>
          )}
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 gap-6 px-4 py-6 pb-24 lg:pb-6">
        <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 focus:outline-none">
          <h1 ref={mainHeadingRef} tabIndex={-1} className="sr-only focus:outline-none">
            {pageHeadingByTab[activeTab] || 'CareerOS'}
          </h1>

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

      <footer className="border-t border-slate-200 bg-white py-3 text-center text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <div className="mx-auto flex max-w-4xl items-center justify-center gap-2 px-4">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-500" aria-hidden="true" />
          <span>{t.disclaimer}</span>
        </div>
      </footer>
    </div>
  );
}
