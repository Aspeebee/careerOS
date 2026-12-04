import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { getStarterDiscoverQuestion, PRELOADED_STARTER_COUNT } from '../data/discoverStarterBank';
import { postJson } from '../utils/api';
import { UI_TEXT } from '../utils/i18n';
import DiscoverPathsView from './discover/DiscoverPathsView';
import DiscoverWelcomeForm from './discover/DiscoverWelcomeForm';
import VoiceInputButton from './VoiceInputButton';

const TOTAL_QUESTIONS = 10;

export default function DiscoverStage({ profile, onUpdateProfile, onAgentStatus, onChoosePath }) {
  const t = UI_TEXT[profile.language] || UI_TEXT.English;

  const [started, setStarted] = useState(
    Boolean(profile.qaHistory?.length > 0 || profile.discoveredPaths?.length > 0)
  );
  const [currentQuestion, setCurrentQuestion] = useState(() =>
    profile.qaHistory?.length > 0 && !profile.discoveredPaths?.length
      ? getStarterDiscoverQuestion(profile, profile.qaHistory)
      : null
  );
  const [answerText, setAnswerText] = useState('');
  const [pendingChoice, setPendingChoice] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [expandedWhy, setExpandedWhy] = useState({});

  const qaHistory = profile.qaHistory || [];
  const discoveredPaths = profile.discoveredPaths || [];

  const loadAdaptiveQuestion = async (historyToSend, currentProfile = profile) => {
    const starter = getStarterDiscoverQuestion(currentProfile, historyToSend);
    if (starter) {
      setCurrentQuestion(starter);
      setPendingChoice('');
      setError('');
      onAgentStatus?.({
        agent: 'Discover Agent',
        state: 'done',
        message: `Pre-loaded Question ${starter.questionNumber} of ${TOTAL_QUESTIONS} ready`,
      });
      return;
    }

    setLoading(true);
    setError('');
    onAgentStatus?.({
      agent: 'Discover Agent',
      state: 'working',
      message: 'Discover Agent (Flash) is adapting your next question in the background...',
    });
    try {
      const res = await postJson('/agents/discover/question', {
        profile: currentProfile,
        qaHistory: historyToSend,
      });
      setCurrentQuestion(res.data);
      onAgentStatus?.({
        agent: res.meta?.agent || 'Discover Agent',
        state: 'done',
        mode: res.meta?.mode,
        message: `Discover Agent prepared Question ${res.data.questionNumber} of ${TOTAL_QUESTIONS}`,
      });
    } catch (err) {
      setError(err.message || 'Something went wrong loading the question.');
      onAgentStatus?.({ agent: 'Discover Agent', state: 'error', message: err.message });
    } finally {
      setLoading(false);
      setPendingChoice('');
    }
  };

  useEffect(() => {
    if (started && !currentQuestion && !loading && !error && discoveredPaths.length === 0) {
      void Promise.resolve().then(() => loadAdaptiveQuestion(qaHistory, profile));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started]);

  const handleStart = (e) => {
    e?.preventDefault();
    setStarted(true);
    void loadAdaptiveQuestion(qaHistory, profile);
  };

  const handleSubmitAnswer = async (explicitAnswer) => {
    const finalAnswer = (explicitAnswer ?? answerText).trim();
    if (!finalAnswer || !currentQuestion) return;

    const updatedHistory = [
      ...qaHistory,
      {
        questionNumber: currentQuestion.questionNumber,
        question: currentQuestion.question,
        answer: finalAnswer,
      },
    ];

    // Optimistic UI update: increment history & progress immediately before async calls
    const updatedProfile = { ...profile, qaHistory: updatedHistory };
    setPendingChoice(finalAnswer);
    onUpdateProfile(updatedProfile);
    setAnswerText('');

    if (updatedHistory.length >= TOTAL_QUESTIONS) {
      setLoading(true);
      setError('');
      onAgentStatus?.({
        agent: 'Discover Agent',
        state: 'working',
        message: 'Discover Agent is matching your 10 answers to Indian career paths...',
      });
      try {
        const res = await postJson('/agents/discover/paths', {
          profile: updatedProfile,
          qaHistory: updatedHistory,
        });
        onUpdateProfile({
          ...updatedProfile,
          interests: res.data.detectedInterests || [],
          strengths: res.data.detectedStrengths || [],
          studentSummary: res.data.studentSummary || '',
          discoveredPaths: res.data.paths || [],
        });
        onAgentStatus?.({
          agent: res.meta?.agent || 'Discover Agent',
          state: 'done',
          mode: res.meta?.mode,
          message: 'Discover Agent found 3 personalized career paths for you',
        });
      } catch (err) {
        setError(err.message || 'Could not generate career paths. Please retry.');
        onAgentStatus?.({ agent: 'Discover Agent', state: 'error', message: err.message });
      } finally {
        setLoading(false);
        setPendingChoice('');
      }
    } else {
      await loadAdaptiveQuestion(updatedHistory, updatedProfile);
    }
  };

  const handleBackQuestion = async () => {
    if (qaHistory.length === 0) {
      setStarted(false);
      setCurrentQuestion(null);
      return;
    }
    const popped = qaHistory[qaHistory.length - 1];
    const trimmed = qaHistory.slice(0, -1);
    onUpdateProfile({ ...profile, qaHistory: trimmed });
    setAnswerText(popped.answer || '');
    await loadAdaptiveQuestion(trimmed, { ...profile, qaHistory: trimmed });
  };

  const handleRestart = () => {
    onUpdateProfile({
      ...profile,
      qaHistory: [],
      discoveredPaths: [],
      chosenPath: null,
      interests: [],
      strengths: [],
    });
    setCurrentQuestion(null);
    setAnswerText('');
    setStarted(false);
  };

  if (discoveredPaths.length > 0) {
    return (
      <DiscoverPathsView
        profile={profile}
        t={t}
        discoveredPaths={discoveredPaths}
        expandedWhy={expandedWhy}
        onToggleWhy={(id) => setExpandedWhy((prev) => ({ ...prev, [id]: !prev[id] }))}
        onChoosePath={onChoosePath}
        onRestart={handleRestart}
      />
    );
  }

  if (!started) {
    return (
      <DiscoverWelcomeForm
        profile={profile}
        t={t}
        onUpdateProfile={onUpdateProfile}
        onSubmit={handleStart}
      />
    );
  }

  const questionIndex = loading
    ? Math.min(TOTAL_QUESTIONS, qaHistory.length + 1)
    : currentQuestion?.questionNumber || Math.min(TOTAL_QUESTIONS, qaHistory.length + 1);
  const progressPct = Math.round((qaHistory.length / TOTAL_QUESTIONS) * 100);
  const isPreloadedStarter = questionIndex <= PRELOADED_STARTER_COUNT;

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
          <span>{t.questionOf(questionIndex, TOTAL_QUESTIONS)}</span>
          <span>{progressPct}%</span>
        </div>
        <div
          className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
          role="progressbar"
          aria-label="Discovery progress"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div
          role="status"
          aria-label="Loading next question"
          className="mt-8 animate-pulse space-y-4"
        >
          {pendingChoice && (
            <p className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Saved “{pendingChoice}” — adapting Question {questionIndex} with AI...
            </p>
          )}
          <div className="h-6 w-3/4 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-1/2 rounded-lg bg-slate-100 dark:bg-slate-800/70" />
          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <div className="h-11 rounded-xl bg-slate-100 dark:bg-slate-800" />
            <div className="h-11 rounded-xl bg-slate-100 dark:bg-slate-800" />
            <div className="h-11 rounded-xl bg-slate-100 dark:bg-slate-800" />
            <div className="h-11 rounded-xl bg-slate-100 dark:bg-slate-800" />
          </div>
          <div className="h-24 rounded-xl bg-slate-100 dark:bg-slate-800" />
        </div>
      ) : currentQuestion ? (
        <div className="mt-6 space-y-5">
          {currentQuestion.extractedSignal && (
            <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {currentQuestion.extractedSignal}
            </div>
          )}
          {!currentQuestion.extractedSignal && isPreloadedStarter && (
            <div className="inline-flex items-center gap-2 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-200">
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Instant starter question {questionIndex} of {PRELOADED_STARTER_COUNT} • AI adapts from
              Q4
            </div>
          )}

          <div>
            <h2 className="text-xl font-bold leading-snug text-slate-900 dark:text-white">
              {currentQuestion.question}
            </h2>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
              {currentQuestion.helperTip}
            </p>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {(currentQuestion.quickOptions || []).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleSubmitAnswer(opt)}
                className="min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-sm font-medium text-slate-800 transition hover:border-indigo-400 hover:bg-indigo-50/70 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:border-indigo-500"
              >
                {opt}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <label htmlFor="discover-answer-textarea" className="sr-only">
              Your answer
            </label>
            <textarea
              id="discover-answer-textarea"
              rows={3}
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              placeholder={currentQuestion.placeholder}
              className="w-full rounded-2xl border border-slate-300 bg-white p-3.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <VoiceInputButton
                language={profile.language}
                onTranscript={(spoken) =>
                  setAnswerText((prev) => (prev ? `${prev} ${spoken}` : spoken))
                }
              />

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleBackQuestion}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  {t.backBtn}
                </button>
                <button
                  type="button"
                  disabled={!answerText.trim()}
                  onClick={() => handleSubmitAnswer()}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {questionIndex >= TOTAL_QUESTIONS ? t.discoverBtn : t.nextBtn}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
