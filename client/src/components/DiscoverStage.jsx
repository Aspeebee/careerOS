import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  GraduationCap,
  HelpCircle,
  IndianRupee,
  RefreshCw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import VoiceInputButton from './VoiceInputButton';
import { postJson } from '../utils/api';
import { UI_TEXT } from '../utils/i18n';

const TOTAL_QUESTIONS = 10;

export default function DiscoverStage({
  profile,
  onUpdateProfile,
  onAgentStatus,
  onChoosePath,
}) {
  const t = UI_TEXT[profile.language] || UI_TEXT.English;

  const [started, setStarted] = useState(
    Boolean(profile.qaHistory?.length > 0 || profile.discoveredPaths?.length > 0)
  );
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [answerText, setAnswerText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [expandedWhy, setExpandedWhy] = useState({});

  const qaHistory = profile.qaHistory || [];
  const discoveredPaths = profile.discoveredPaths || [];

  const fetchNextQuestion = async (historyToSend, currentProfile = profile) => {
    setLoading(true);
    setError('');
    onAgentStatus?.({ agent: 'Discover Agent', state: 'working', message: 'Discover Agent is crafting your next question...' });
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
    }
  };

  const handleStart = async (e) => {
    e?.preventDefault();
    setStarted(true);
    await fetchNextQuestion(qaHistory, profile);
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

    const updatedProfile = { ...profile, qaHistory: updatedHistory };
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
      }
    } else {
      await fetchNextQuestion(updatedHistory, updatedProfile);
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
    await fetchNextQuestion(trimmed, { ...profile, qaHistory: trimmed });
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

  // RESULTS VIEW: 3 Career Paths
  if (discoveredPaths.length > 0) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50 via-white to-emerald-50 p-5 dark:border-indigo-900/60 dark:from-indigo-950/50 dark:via-slate-900 dark:to-emerald-950/30">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300">
              <Compass className="h-3.5 w-3.5" />
              Discover Agent • Top 3 Matches for {profile.name || 'You'}
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Your Personalized Career Paths
            </h2>
            {profile.studentSummary && (
              <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                {profile.studentSummary}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {t.retake}
          </button>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {discoveredPaths.map((pathItem) => {
            const isSelected = profile.chosenPath?.id === pathItem.id;
            const isWhyOpen = Boolean(expandedWhy[pathItem.id]);

            return (
              <div
                key={pathItem.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 shadow-sm transition ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-500/30 dark:border-indigo-400 dark:bg-indigo-950/30'
                    : 'border-slate-200 bg-white hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      {pathItem.matchPercent}% Match
                    </span>
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {t.chosenBadge}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {pathItem.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {pathItem.tagline}
                    </p>
                  </div>

                  <div className="space-y-2.5 text-sm">
                    <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        {t.whyFits}
                      </p>
                      <p className="mt-1 text-slate-700 dark:text-slate-200">
                        {pathItem.whyFitsYou}
                      </p>
                    </div>

                    <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
                      <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                      <div>
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          {t.futureScope}
                        </p>
                        <p className="text-slate-700 dark:text-slate-200">{pathItem.futureScope}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2 rounded-xl bg-emerald-50/70 p-3 dark:bg-emerald-950/30">
                      <IndianRupee className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                      <div>
                        <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                          {t.salaryRange}
                        </p>
                        <p className="font-medium text-emerald-950 dark:text-emerald-100">
                          {pathItem.salaryRangeIndia}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2 rounded-xl border border-amber-200/70 bg-amber-50/60 p-3 dark:border-amber-900/50 dark:bg-amber-950/20">
                      <Award className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                      <div>
                        <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                          {t.emergingAlt}
                        </p>
                        <p className="text-amber-950 dark:text-amber-100">
                          {pathItem.emergingAlternative}
                        </p>
                      </div>
                    </div>

                    {pathItem.streamGuidance && (
                      <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 dark:border-indigo-900/40 dark:bg-indigo-950/20">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-800 dark:text-indigo-300">
                          <GraduationCap className="h-4 w-4" />
                          {t.streamGuidance}
                        </div>
                        <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                          {pathItem.streamGuidance.recommendedStream}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {(pathItem.streamGuidance.entranceExams || []).map((exam) => (
                            <span
                              key={exam}
                              className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-indigo-700 shadow-xs dark:bg-slate-800 dark:text-indigo-300"
                            >
                              {exam}
                            </span>
                          ))}
                        </div>
                        <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                          {pathItem.streamGuidance.studyNotes}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-4 space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedWhy((prev) => ({ ...prev, [pathItem.id]: !prev[pathItem.id] }))
                    }
                    className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <HelpCircle className="h-3.5 w-3.5 text-indigo-500" />
                      {t.whyThisBtn}
                    </span>
                    {isWhyOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                  {isWhyOpen && (
                    <p className="rounded-xl bg-slate-100 p-3 text-xs leading-relaxed text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {pathItem.whyThisExplanation}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => onChoosePath(pathItem)}
                    className={`w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                      isSelected
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    }`}
                  >
                    {isSelected ? 'Selected — Ready for Roadmap' : t.choosePath}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // WELCOME / PROFILE SETUP BEFORE Q1
  if (!started) {
    return (
      <form
        onSubmit={handleStart}
        className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" />
          Stage 1 • Discover Agent
        </div>
        <h2 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
          {t.welcomeTitle}
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          {t.welcomeSub}
        </p>

        <div className="mt-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
              {t.namePrompt}
            </label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => onUpdateProfile({ ...profile, name: e.target.value })}
              placeholder={t.namePlaceholder}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
              {t.whereAreYou}
            </label>
            <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => onUpdateProfile({ ...profile, stage: 'class10' })}
                className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                  profile.stage === 'class10'
                    ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-950/40'
                    : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
                }`}
              >
                <BookOpen className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {t.class10Label}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.class10Sub}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onUpdateProfile({ ...profile, stage: 'college' })}
                className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                  profile.stage === 'college'
                    ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-950/40'
                    : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
                }`}
              >
                <Briefcase className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {t.collegeLabel}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.collegeSub}
                  </p>
                </div>
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            {t.startJourney}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    );
  }

  // Ensure question loads if user refreshed mid-onboarding
  if (started && !currentQuestion && !loading && !error) {
    fetchNextQuestion(qaHistory, profile);
  }

  const questionIndex = currentQuestion?.questionNumber || Math.min(10, qaHistory.length + 1);
  const progressPct = Math.round((qaHistory.length / TOTAL_QUESTIONS) * 100);

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
          <span>{t.questionOf(questionIndex, TOTAL_QUESTIONS)}</span>
          <span>{progressPct}%</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-8 space-y-4 animate-pulse">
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
            <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              {currentQuestion.extractedSignal}
            </div>
          )}

          <div>
            <h3 className="text-xl font-bold leading-snug text-slate-900 dark:text-white">
              {currentQuestion.question}
            </h3>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              {currentQuestion.helperTip}
            </p>
          </div>

          {/* Quick option chips */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            {(currentQuestion.quickOptions || []).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleSubmitAnswer(opt)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-sm font-medium text-slate-800 transition hover:border-indigo-400 hover:bg-indigo-50/70 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:border-indigo-500"
              >
                {opt}
              </button>
            ))}
          </div>

          {/* Free text + Voice answer */}
          <div className="space-y-3">
            <textarea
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
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {t.backBtn}
                </button>
                <button
                  type="button"
                  disabled={!answerText.trim()}
                  onClick={() => handleSubmitAnswer()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {questionIndex >= TOTAL_QUESTIONS ? t.discoverBtn : t.nextBtn}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
