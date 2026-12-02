import { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Compass,
  Copy,
  Download,
  FileCode2,
  HelpCircle,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { postJson } from '../utils/api';

const DEFAULT_SKILLS = [
  { name: 'Python Basics', currentLevel: 2, targetLevel: 4, category: 'Technical' },
  { name: 'Core Domain Foundations', currentLevel: 2, targetLevel: 4, category: 'Domain' },
  { name: 'Data Analysis', currentLevel: 1, targetLevel: 4, category: 'Technical' },
  { name: 'Git & GitHub', currentLevel: 1, targetLevel: 3, category: 'Portfolio' },
];

export default function LearnBuildStage({
  profile,
  onUpdateProfile,
  onAgentStatus,
  onGoDiscover,
}) {
  const skills = profile.skills?.length > 0 ? profile.skills : DEFAULT_SKILLS;
  const [selectedSkill, setSelectedSkill] = useState(skills[0]?.name || 'Python Basics');
  const [planData, setPlanData] = useState(profile.learnPlan || null);
  const [projectsData, setProjectsData] = useState(profile.projectsData || null);
  const [quizData, setQuizData] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [error, setError] = useState('');
  const [whyOpen, setWhyOpen] = useState({});
  const [readmeOpen, setReadmeOpen] = useState({});
  const [copiedId, setCopiedId] = useState('');

  const loadSevenDayPlan = async (skillName) => {
    const target = skillName || selectedSkill;
    setSelectedSkill(target);
    setLoadingPlan(true);
    setError('');
    onAgentStatus?.({
      agent: 'Learn Agent',
      state: 'working',
      message: `Learn Agent is building a 7-day free plan for ${target}...`,
    });
    try {
      const res = await postJson('/agents/learn/plan', { profile, skillName: target });
      setPlanData(res.data);
      onUpdateProfile({ ...profile, skills, learnPlan: res.data });
      onAgentStatus?.({
        agent: res.meta?.agent || 'Learn Agent',
        state: 'done',
        mode: res.meta?.mode,
        message: `Learn Agent created your 7-day plan for ${target}`,
      });
    } catch (err) {
      setError(err.message || 'Could not load 7-day learning plan.');
    } finally {
      setLoadingPlan(false);
    }
  };

  const loadProjects = async () => {
    setLoadingProjects(true);
    setError('');
    onAgentStatus?.({
      agent: 'Learn Agent',
      state: 'working',
      message: 'Learn Agent is designing 3 matched portfolio projects...',
    });
    try {
      const res = await postJson('/agents/learn/projects', { profile });
      setProjectsData(res.data);
      onUpdateProfile({ ...profile, skills, projectsData: res.data });
      onAgentStatus?.({
        agent: res.meta?.agent || 'Learn Agent',
        state: 'done',
        mode: res.meta?.mode,
        message: 'Learn Agent matched 3 projects + GitHub README outlines',
      });
    } catch (err) {
      setError(err.message || 'Could not load projects.');
    } finally {
      setLoadingProjects(false);
    }
  };

  const startQuiz = async (skillName) => {
    setSelectedSkill(skillName);
    setLoadingQuiz(true);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setError('');
    onAgentStatus?.({
      agent: 'Learn Agent',
      state: 'working',
      message: `Learn Agent is preparing a 5-question quiz on ${skillName}...`,
    });
    try {
      const res = await postJson('/agents/learn/quiz', { profile, skillName });
      setQuizData(res.data);
      onAgentStatus?.({
        agent: res.meta?.agent || 'Learn Agent',
        state: 'done',
        mode: res.meta?.mode,
        message: `5-question quiz ready for ${skillName}`,
      });
    } catch (err) {
      setError(err.message || 'Could not load quiz.');
    } finally {
      setLoadingQuiz(false);
    }
  };

  useEffect(() => {
    if (profile.chosenPath && !planData) {
      loadSevenDayPlan(selectedSkill);
    }
    if (profile.chosenPath && !projectsData) {
      loadProjects();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.chosenPath?.id]);

  if (!profile.chosenPath) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <Compass className="mx-auto h-10 w-10 text-indigo-500" />
        <h2 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
          Choose a career path first
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          Finish Stage 1 Discovery so Learn Agent knows which skills and projects match your path.
        </p>
        <button
          type="button"
          onClick={onGoDiscover}
          className="mt-5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Go to Discover
        </button>
      </div>
    );
  }

  const submitQuiz = () => {
    if (!quizData?.questions) return;
    let correct = 0;
    quizData.questions.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) correct += 1;
    });
    const total = quizData.questions.length || 5;

    // Update skill level based on score
    const updatedSkills = skills.map((sk) => {
      if (sk.name !== quizData.skillName) return sk;
      let nextLevel = sk.currentLevel;
      if (correct >= 4) nextLevel = Math.min(5, Math.max(sk.currentLevel + 1, 4));
      else if (correct === 3) nextLevel = Math.min(5, Math.max(sk.currentLevel + 1, 3));
      else nextLevel = Math.max(sk.currentLevel, 2);
      return { ...sk, currentLevel: nextLevel };
    });

    onUpdateProfile({
      ...profile,
      skills: updatedSkills,
      quizScores: {
        ...(profile.quizScores || {}),
        [quizData.skillName]: { score: correct, total, date: new Date().toISOString() },
      },
    });
    setQuizSubmitted(true);
    onAgentStatus?.({
      agent: 'Learn Agent',
      state: 'done',
      message: `Quiz scored ${correct}/${total} — updated your ${quizData.skillName} skill level!`,
    });
  };

  const copyReadme = async (proj) => {
    try {
      await navigator.clipboard.writeText(proj.readmeOutline);
      setCopiedId(proj.id);
      setTimeout(() => setCopiedId(''), 2000);
    } catch {
      // ignore
    }
  };

  const downloadReadme = (proj) => {
    const blob = new Blob([proj.readmeOutline], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${proj.id}-README.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const quizScoreCount = quizData?.questions
    ? quizData.questions.filter((q) => quizAnswers[q.id] === q.correctIndex).length
    : 0;

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Skill-Gap Chart */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
              <BarChart3 className="h-3.5 w-3.5" />
              Stage 4 • Learn Agent
            </span>
            <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
              Skill-Gap Chart (Current vs Target)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Take a 5-question AI quiz to level up your bars, or generate a 7-day plan for any skill.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
              <span className="h-3 w-3 rounded-sm bg-indigo-600" /> Current
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
              <span className="h-3 w-3 rounded-sm bg-emerald-400/50 border border-emerald-500" /> Target
            </span>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {skills.map((sk) => {
            const scoreEntry = profile.quizScores?.[sk.name];
            const currentPct = Math.round((sk.currentLevel / 5) * 100);
            const targetPct = Math.round((sk.targetLevel / 5) * 100);
            const isSelected = selectedSkill === sk.name;

            return (
              <div
                key={sk.name}
                className={`rounded-2xl border p-4 transition ${
                  isSelected
                    ? 'border-indigo-300 bg-indigo-50/30 dark:border-indigo-800 dark:bg-indigo-950/20'
                    : 'border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/40'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {sk.name}
                    </span>
                    <span className="rounded-full bg-slate-200/70 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                      Lvl {sk.currentLevel}/5 → Goal {sk.targetLevel}/5
                    </span>
                    {scoreEntry && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                        <Trophy className="h-3 w-3" />
                        Quiz: {scoreEntry.score}/{scoreEntry.total}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => loadSevenDayPlan(sk.name)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      7-Day Plan
                    </button>
                    <button
                      type="button"
                      onClick={() => startQuiz(sk.name)}
                      className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      Take 5-Q Quiz
                    </button>
                  </div>
                </div>

                {/* Dual layered bar */}
                <div className="relative mt-3 h-4 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full bg-emerald-400/40 border-r-2 border-emerald-600 transition-all duration-500"
                    style={{ width: `${targetPct}%` }}
                  />
                  <div
                    className="absolute inset-y-0 left-0 rounded-full bg-indigo-600 transition-all duration-500"
                    style={{ width: `${currentPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive 5-Question AI Quiz */}
      {(loadingQuiz || quizData) && (
        <section className="rounded-3xl border border-indigo-200 bg-white p-6 shadow-sm dark:border-indigo-900 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                5-Question Skill Quiz: {quizData?.skillName || selectedSkill}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Score 3+ to level up your skill bar automatically!
              </p>
            </div>
            {quizData && (
              <button
                type="button"
                onClick={() => setQuizData(null)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400"
              >
                Close Quiz
              </button>
            )}
          </div>

          {loadingQuiz ? (
            <div className="mt-4 space-y-3 animate-pulse">
              <div className="h-16 rounded-xl bg-slate-100 dark:bg-slate-800" />
              <div className="h-16 rounded-xl bg-slate-100 dark:bg-slate-800" />
            </div>
          ) : quizData ? (
            <div className="mt-4 space-y-4">
              {quizData.questions.map((q, idx) => {
                const chosen = quizAnswers[q.id];
                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {idx + 1}. {q.question}
                    </p>
                    <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                      {q.options.map((opt, optIdx) => {
                        const isPicked = chosen === optIdx;
                        const isRight = q.correctIndex === optIdx;
                        let style =
                          'border-slate-200 bg-white text-slate-800 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200';
                        if (quizSubmitted) {
                          if (isRight) {
                            style =
                              'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200';
                          } else if (isPicked && !isRight) {
                            style =
                              'border-rose-400 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200';
                          }
                        } else if (isPicked) {
                          style =
                            'border-indigo-600 bg-indigo-50 text-indigo-900 ring-2 ring-indigo-500/20 dark:bg-indigo-950/50 dark:text-indigo-200';
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={quizSubmitted}
                            onClick={() =>
                              setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                            }
                            className={`rounded-xl border px-3 py-2 text-left text-xs font-medium transition ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {quizSubmitted && (
                      <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                        <span className="font-semibold">Explanation:</span> {q.explanation}
                      </p>
                    )}
                  </div>
                );
              })}

              {quizSubmitted ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    You scored {quizScoreCount}/{quizData.questions.length}! Your Skill-Gap Chart has been updated.
                  </span>
                  <button
                    type="button"
                    onClick={() => startQuiz(quizData.skillName)}
                    className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs text-white"
                  >
                    Retake Quiz
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={Object.keys(quizAnswers).length < quizData.questions.length}
                  onClick={submitQuiz}
                  className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  Submit Quiz & Update Skill Level
                </button>
              )}
            </div>
          ) : null}
        </section>
      )}

      {/* 7-Day Learning Plan */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              7-Day Free Learning Plan: {planData?.skillName || selectedSkill}
            </h3>
            {planData?.whyThisExplanation && (
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {planData.whyThisExplanation}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => loadSevenDayPlan(selectedSkill)}
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Refresh Plan
          </button>
        </div>

        {loadingPlan ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 animate-pulse">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-36 rounded-2xl bg-slate-100 dark:bg-slate-800" />
            ))}
          </div>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(planData?.sevenDayPlan || []).map((dayItem) => {
              const key = `day-${dayItem.day}`;
              return (
                <div
                  key={dayItem.day}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300">
                        Day {dayItem.day}
                      </span>
                      <span className="text-slate-500">{dayItem.duration}</span>
                    </div>
                    <h4 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                      {dayItem.topic}
                    </h4>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      {dayItem.activity}
                    </p>
                    <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                      <BookOpen className="h-3 w-3" />
                      {dayItem.freeResource}
                    </p>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-200/70 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setWhyOpen((p) => ({ ...p, [key]: !p[key] }))}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-400"
                    >
                      <HelpCircle className="h-3 w-3" />
                      Why this?
                    </button>
                    {whyOpen[key] && (
                      <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                        {dayItem.whyThis}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3 Matched Portfolio Projects */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              3 Build Projects Matched to Your Level
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {projectsData?.whyThisExplanation ||
                'Hands-on builds with step plans and ready-to-use GitHub README outlines.'}
            </p>
          </div>
          <button
            type="button"
            onClick={loadProjects}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
            Refresh Projects
          </button>
        </div>

        {loadingProjects ? (
          <div className="grid gap-5 lg:grid-cols-3 animate-pulse">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 rounded-2xl bg-slate-200 dark:bg-slate-800" />
            ))}
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-3">
            {(projectsData?.projects || []).map((proj) => {
              const isReadmeOpen = Boolean(readmeOpen[proj.id]);
              const isWhyOpen = Boolean(whyOpen[proj.id]);

              return (
                <div
                  key={proj.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                        <Code2 className="h-3 w-3" />
                        {proj.difficulty}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-slate-900 dark:text-white">
                      {proj.title}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {proj.summary}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {(proj.techStack || []).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                        Step-by-Step Build Plan
                      </p>
                      <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
                        {(proj.steps || []).map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() =>
                        setWhyOpen((p) => ({ ...p, [proj.id]: !p[proj.id] }))
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400"
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      Why this?
                    </button>
                    {isWhyOpen && (
                      <p className="rounded-xl bg-slate-100 p-2.5 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {proj.whyThis}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        setReadmeOpen((p) => ({ ...p, [proj.id]: !p[proj.id] }))
                      }
                      className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <FileCode2 className="h-3.5 w-3.5 text-emerald-600" />
                        GitHub README.md Outline
                      </span>
                      {isReadmeOpen ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>

                    {isReadmeOpen && (
                      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-950 p-3 text-slate-100 dark:border-slate-700">
                        <pre className="max-h-48 overflow-auto whitespace-pre-wrap text-[11px] font-mono">
                          {proj.readmeOutline}
                        </pre>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => copyReadme(proj)}
                            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white"
                          >
                            {copiedId === proj.id ? (
                              <>
                                <Check className="h-3 w-3" /> Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" /> Copy README
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => downloadReadme(proj)}
                            className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-white"
                          >
                            <Download className="h-3 w-3" /> Download .md
                          </button>
                        </div>
                      </div>
                    )}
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
