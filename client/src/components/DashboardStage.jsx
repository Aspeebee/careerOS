import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Compass,
  Edit3,
  FolderGit2,
  HelpCircle,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { postJson } from '../utils/api';

const CATEGORY_META = {
  learning: {
    label: 'Learning',
    icon: BookOpen,
    badge: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
  },
  project: {
    label: 'Project',
    icon: FolderGit2,
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  opportunity: {
    label: 'Opportunity',
    icon: Trophy,
    badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  },
};

export default function DashboardStage({
  profile,
  onUpdateProfile,
  onAgentStatus,
  onNavigateTab,
}) {
  const [loading, setLoading] = useState(false);
  const [checkInNote, setCheckInNote] = useState('');
  const [error, setError] = useState('');
  const [whyOpen, setWhyOpen] = useState({});
  const [editingSuggestion, setEditingSuggestion] = useState(false);
  const [editedSuggestionTitle, setEditedSuggestionTitle] = useState('');

  const weeklyPlan = profile.weeklyPlan;

  const generateOrAdaptPlan = async (note = '') => {
    setLoading(true);
    setError('');
    onAgentStatus?.({
      agent: 'Orchestrator Agent',
      state: 'working',
      message: note
        ? 'Orchestrator is adapting next week’s plan from your check-in...'
        : 'Orchestrator is preparing your Next Best Step & Weekly Plan...',
    });

    try {
      const res = await postJson('/agents/weekly-plan', {
        profile,
        checkInNote: note,
      });
      const plan = res.data;
      const updatedNotes = note
        ? [
            ...(profile.weeklyProgressNotes || []),
            { week: plan.weekNumber - 1, note, date: new Date().toISOString() },
          ]
        : profile.weeklyProgressNotes || [];

      onUpdateProfile({
        ...profile,
        weeklyPlan: {
          ...plan,
          suggestionStatus: null,
          tasks: (plan.tasks || []).map((t) => ({ ...t, completed: false })),
        },
        weeklyProgressNotes: updatedNotes,
      });
      setCheckInNote('');
      onAgentStatus?.({
        agent: res.meta?.agent || 'Orchestrator Agent',
        state: 'done',
        mode: res.meta?.mode,
        message: note
          ? `Week ${plan.weekNumber} plan adapted from your check-in`
          : `Week ${plan.weekNumber} action plan ready`,
      });
    } catch (err) {
      setError(err.message || 'Could not update weekly plan.');
      onAgentStatus?.({ agent: 'Orchestrator Agent', state: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile.chosenPath && !weeklyPlan) {
      generateOrAdaptPlan('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.chosenPath?.id]);

  if (!profile.chosenPath) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <Compass className="mx-auto h-10 w-10 text-indigo-600" />
        <h2 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
          Welcome to CareerOS, {profile.name || 'Explorer'}!
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
          Start with your 10-question Discovery so the AI Career Agent understands your strengths and builds your personalized Weekly Action Plan.
        </p>
        <button
          type="button"
          onClick={() => onNavigateTab('discover')}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Start Discovery
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  const toggleTask = (taskId) => {
    const updatedTasks = (weeklyPlan?.tasks || []).map((t) =>
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    onUpdateProfile({
      ...profile,
      weeklyPlan: { ...weeklyPlan, tasks: updatedTasks },
    });
  };

  const handleSuggestionAction = (action, customTitle) => {
    const sug = weeklyPlan?.suggestionForApproval;
    if (!sug) return;

    let updatedTasks = weeklyPlan.tasks || [];
    if (action === 'approve' || action === 'saveEdit') {
      updatedTasks = [
        ...updatedTasks,
        {
          id: `approved-${Date.now()}`,
          category: 'learning',
          title: customTitle || sug.title,
          duration: '45 mins/week',
          resource: sug.impactArea || 'Personal Goal',
          whyThis: sug.whyThis,
          completed: false,
        },
      ];
    }

    onUpdateProfile({
      ...profile,
      weeklyPlan: {
        ...weeklyPlan,
        tasks: updatedTasks,
        suggestionStatus: action === 'skip' ? 'skipped' : 'approved',
      },
    });
    setEditingSuggestion(false);
  };

  if (loading && !weeklyPlan) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-36 rounded-3xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-64 rounded-3xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  const nextBest = weeklyPlan?.nextBestStep;
  const tasks = weeklyPlan?.tasks || [];
  const completedTasks = tasks.filter((t) => t.completed).length;
  const suggestion = weeklyPlan?.suggestionForApproval;

  // 6-Stage Journey Tracker computation
  const journeyStages = [
    {
      id: 'discover',
      step: 1,
      label: 'Discover',
      done: Boolean(profile.chosenPath),
      detail: profile.chosenPath ? 'Path chosen' : '10 Qs',
    },
    {
      id: 'roadmap',
      step: 2,
      label: 'Roadmap',
      done: (profile.completedMilestones || []).length > 0,
      detail: `${(profile.completedMilestones || []).length} milestones`,
    },
    {
      id: 'dashboard',
      step: 3,
      label: 'Weekly Plan',
      done: completedTasks > 0 || (profile.weeklyProgressNotes || []).length > 0,
      detail: `Week ${weeklyPlan?.weekNumber || 1}`,
    },
    {
      id: 'learn',
      step: 4,
      label: 'Learn + Build',
      done: Object.keys(profile.quizScores || {}).length > 0,
      detail: `${Object.keys(profile.quizScores || {}).length} quiz(zes)`,
    },
    {
      id: 'opportunities',
      step: 5,
      label: 'Opportunities',
      done: (profile.savedOpportunities || []).length > 0,
      detail: `${(profile.savedOpportunities || []).length} saved`,
    },
    {
      id: 'identity',
      step: 6,
      label: 'Identity',
      done: Boolean(profile.resumeReview || profile.mockInterviewResult),
      detail: profile.resumeReview ? `Score ${profile.resumeReview.overallScore}` : 'Resume & Mock',
    },
  ];
  const stagesDoneCount = journeyStages.filter((s) => s.done).length;

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* 6-Stage Journey Tracker */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              6-Stage CareerOS Journey Tracker
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {stagesDoneCount}/6 stages active for {profile.name || 'You'} ({profile.chosenPath?.title})
            </p>
          </div>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
            {Math.round((stagesDoneCount / 6) * 100)}% Journey Active
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {journeyStages.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => onNavigateTab(st.id)}
              className={`rounded-2xl border p-3 text-left transition ${
                st.done
                  ? 'border-emerald-200 bg-emerald-50/60 hover:border-emerald-400 dark:border-emerald-900/60 dark:bg-emerald-950/20'
                  : 'border-slate-200 bg-slate-50/70 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-bold">
                <span className="text-slate-500 dark:text-slate-400">Step {st.step}</span>
                {st.done ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Circle className="h-4 w-4 text-slate-300 dark:text-slate-600" />
                )}
              </div>
              <p className="mt-1 text-xs font-bold text-slate-900 dark:text-white">
                {st.label}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{st.detail}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Next Best Step Hero Card */}
      {nextBest && (
        <div className="rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-600 to-violet-700 p-6 text-white shadow-md">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2 max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
                <Sparkles className="h-3.5 w-3.5" />
                Next Best Step • Chosen from your progress
              </span>
              <h2 className="text-xl font-extrabold sm:text-2xl">{nextBest.title}</h2>
              <p className="text-sm text-indigo-100">{nextBest.description}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab(nextBest.ctaTab || 'roadmap')}
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-bold text-indigo-700 shadow-xs hover:bg-indigo-50"
            >
              {nextBest.ctaLabel || 'Take Action'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4">
            <button
              type="button"
              onClick={() => setWhyOpen((p) => ({ ...p, nextBest: !p.nextBest }))}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-100 hover:text-white"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              Why this?
              {whyOpen.nextBest ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
            {whyOpen.nextBest && (
              <p className="mt-2 rounded-xl bg-white/15 p-3 text-xs text-white">
                {nextBest.whyThis}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Weekly Action Plan */}
      {weeklyPlan && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <CalendarCheck className="h-4 w-4" />
                {weeklyPlan.focusTheme}
              </div>
              <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                Weekly Action Plan ({completedTasks}/{tasks.length} done)
              </h3>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              Week {weeklyPlan.weekNumber}
            </span>
          </div>

          {weeklyPlan.adaptationNote && (
            <p className="mt-2 rounded-xl bg-emerald-50/70 px-3.5 py-2 text-xs text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300">
              {weeklyPlan.adaptationNote}
            </p>
          )}

          <div className="mt-4 space-y-3">
            {tasks.map((task) => {
              const meta = CATEGORY_META[task.category] || CATEGORY_META.learning;
              const Icon = meta.icon;
              const open = Boolean(whyOpen[task.id]);

              return (
                <div
                  key={task.id}
                  className={`rounded-2xl border p-4 transition ${
                    task.completed
                      ? 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/60 dark:bg-emerald-950/20'
                      : 'border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    className="flex w-full items-start gap-3 text-left"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    ) : (
                      <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
                    )}
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${meta.badge}`}
                        >
                          <Icon className="h-3 w-3" />
                          {meta.label}
                        </span>
                        <span className="text-[11px] font-medium text-slate-500">
                          {task.duration}
                        </span>
                      </div>
                      <p
                        className={`mt-1.5 text-sm font-semibold ${
                          task.completed
                            ? 'line-through text-slate-500 dark:text-slate-400'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Resource: {task.resource}
                      </p>
                    </div>
                  </button>

                  <div className="mt-2 pl-8">
                    <button
                      type="button"
                      onClick={() => setWhyOpen((p) => ({ ...p, [task.id]: !p[task.id] }))}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-400"
                    >
                      <HelpCircle className="h-3 w-3" />
                      Why this?
                    </button>
                    {open && (
                      <p className="mt-1 rounded-lg bg-white p-2 text-xs text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                        {task.whyThis}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Human-in-control suggestion card + Weekly Check-in */}
      <div className="grid gap-5 md:grid-cols-2">
        {suggestion && (
          <div className="rounded-3xl border border-amber-200 bg-amber-50/40 p-5 dark:border-amber-900/50 dark:bg-amber-950/20">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-900/60 dark:text-amber-300">
              Human-in-Control Suggestion
            </span>
            <h4 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
              {suggestion.title}
            </h4>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              {suggestion.detail}
            </p>

            <button
              type="button"
              onClick={() => setWhyOpen((p) => ({ ...p, sug: !p.sug }))}
              className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              Why this?
            </button>
            {whyOpen.sug && (
              <p className="mt-1.5 rounded-xl bg-white p-2.5 text-xs text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                {suggestion.whyThis}
              </p>
            )}

            {weeklyPlan?.suggestionStatus ? (
              <p className="mt-3 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                {weeklyPlan.suggestionStatus === 'approved'
                  ? '✓ Approved & added to your Weekly Plan'
                  : 'Skipped for this week'}
              </p>
            ) : editingSuggestion ? (
              <div className="mt-3 space-y-2">
                <input
                  type="text"
                  value={editedSuggestionTitle}
                  onChange={(e) => setEditedSuggestionTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleSuggestionAction('saveEdit', editedSuggestionTitle)}
                    className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Save & Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingSuggestion(false)}
                    className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleSuggestionAction('approve')}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Check className="h-3.5 w-3.5" />
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingSuggestion(true);
                    setEditedSuggestionTitle(suggestion.title);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleSuggestionAction('skip')}
                  className="rounded-xl px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200/70 dark:text-slate-400"
                >
                  Skip
                </button>
              </div>
            )}
          </div>
        )}

        {/* Weekly Check-in */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            Weekly Check-in
          </h4>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            Tell the AI Career Agent what you finished or found tricky this week. It will adapt next week’s plan!
          </p>
          <textarea
            rows={3}
            value={checkInNote}
            onChange={(e) => setCheckInNote(e.target.value)}
            placeholder="e.g., Finished Python loops, got stuck on Git, want an easier project next week..."
            className="mt-3 w-full rounded-2xl border border-slate-300 bg-white p-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <button
            type="button"
            disabled={loading || !checkInNote.trim()}
            onClick={() => generateOrAdaptPlan(checkInNote)}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? 'Adapting Next Week...' : 'Submit Check-in & Adapt Next Week'}
          </button>
        </div>
      </div>
    </div>
  );
}
