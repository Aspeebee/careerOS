import { useEffect, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Compass, HelpCircle, Sparkles } from 'lucide-react';
import { postJson } from '../utils/api';
import HumanControlSuggestion from './dashboard/HumanControlSuggestion';
import JourneyTracker from './dashboard/JourneyTracker';
import WeeklyPlanSection from './dashboard/WeeklyPlanSection';

export default function DashboardStage({ profile, onUpdateProfile, onAgentStatus, onNavigateTab }) {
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
      void Promise.resolve().then(() => generateOrAdaptPlan(''));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.chosenPath?.id]);

  if (!profile.chosenPath) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <Compass className="mx-auto h-10 w-10 text-indigo-600" aria-hidden="true" />
        <h2 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
          Welcome to CareerOS, {profile.name || 'Explorer'}!
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
          Start with your 10-question Discovery so the AI Career Agent understands your strengths
          and builds your personalized Weekly Action Plan.
        </p>
        <button
          type="button"
          onClick={() => onNavigateTab('discover')}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Start Discovery
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
      <div className="animate-pulse space-y-4">
        <div className="h-36 rounded-3xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-64 rounded-3xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  const nextBest = weeklyPlan?.nextBestStep;
  const tasks = weeklyPlan?.tasks || [];
  const completedTasks = tasks.filter((t) => t.completed).length;
  const suggestion = weeklyPlan?.suggestionForApproval;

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

  return (
    <div className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200"
        >
          {error}
        </div>
      )}

      <JourneyTracker
        profile={profile}
        journeyStages={journeyStages}
        onNavigateTab={onNavigateTab}
      />

      {nextBest && (
        <section
          aria-label="Next Best Step"
          className="rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-600 to-violet-700 p-6 text-white shadow-md"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-xl space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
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
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4">
            <button
              type="button"
              aria-expanded={Boolean(whyOpen.nextBest)}
              onClick={() => setWhyOpen((p) => ({ ...p, nextBest: !p.nextBest }))}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-100 hover:text-white"
            >
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Why this?
              {whyOpen.nextBest ? (
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
            {whyOpen.nextBest && (
              <p className="mt-2 rounded-xl bg-white/15 p-3 text-xs text-white">
                {nextBest.whyThis}
              </p>
            )}
          </div>
        </section>
      )}

      <WeeklyPlanSection
        weeklyPlan={weeklyPlan}
        whyOpen={whyOpen}
        onToggleWhy={(id) => setWhyOpen((p) => ({ ...p, [id]: !p[id] }))}
        onToggleTask={toggleTask}
      />

      <div className="grid gap-5 md:grid-cols-2">
        <HumanControlSuggestion
          suggestion={suggestion}
          suggestionStatus={weeklyPlan?.suggestionStatus}
          whyOpen={Boolean(whyOpen.sug)}
          editingSuggestion={editingSuggestion}
          editedTitle={editedSuggestionTitle}
          onToggleWhy={() => setWhyOpen((p) => ({ ...p, sug: !p.sug }))}
          onStartEdit={(title) => {
            setEditingSuggestion(true);
            setEditedSuggestionTitle(title);
          }}
          onChangeEdit={setEditedSuggestionTitle}
          onCancelEdit={() => setEditingSuggestion(false)}
          onAction={handleSuggestionAction}
        />

        <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <label
            htmlFor="weekly-checkin-note"
            className="block text-base font-bold text-slate-900 dark:text-white"
          >
            Weekly Check-in
          </label>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            Tell the AI Career Agent what you finished or found tricky this week. It will adapt next
            week’s plan!
          </p>
          <textarea
            id="weekly-checkin-note"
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
