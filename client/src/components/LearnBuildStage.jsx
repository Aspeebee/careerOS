import { useEffect, useState } from 'react';
import { Compass } from 'lucide-react';
import { postJson } from '../utils/api';
import ProjectsSection from './learn/ProjectsSection';
import SevenDayPlanSection from './learn/SevenDayPlanSection';
import SkillGapSection from './learn/SkillGapSection';
import SkillQuizCard from './learn/SkillQuizCard';

const DEFAULT_SKILLS = [
  { name: 'Python Basics', currentLevel: 2, targetLevel: 4, category: 'Technical' },
  { name: 'Core Domain Foundations', currentLevel: 2, targetLevel: 4, category: 'Domain' },
  { name: 'Data Analysis', currentLevel: 1, targetLevel: 4, category: 'Technical' },
  { name: 'Git & GitHub', currentLevel: 1, targetLevel: 3, category: 'Portfolio' },
];

export default function LearnBuildStage({ profile, onUpdateProfile, onAgentStatus, onGoDiscover }) {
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
      void Promise.resolve().then(() => loadSevenDayPlan(selectedSkill));
    }
    if (profile.chosenPath && !projectsData) {
      void Promise.resolve().then(() => loadProjects());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.chosenPath?.id]);

  if (!profile.chosenPath) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <Compass className="mx-auto h-10 w-10 text-indigo-500" aria-hidden="true" />
        <h2 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
          Choose a career path first
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          Finish Stage 1 Discovery so Learn Agent knows which skills and projects match your path.
        </p>
        <button
          type="button"
          onClick={onGoDiscover}
          className="mt-5 min-h-[44px] rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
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
      // clipboard unavailable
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

      <SkillGapSection
        skills={skills}
        selectedSkill={selectedSkill}
        quizScores={profile.quizScores}
        onSelectPlan={loadSevenDayPlan}
        onStartQuiz={startQuiz}
      />

      <SkillQuizCard
        loadingQuiz={loadingQuiz}
        quizData={quizData}
        selectedSkill={selectedSkill}
        quizAnswers={quizAnswers}
        quizSubmitted={quizSubmitted}
        onSelectAnswer={(qId, optIdx) => setQuizAnswers((prev) => ({ ...prev, [qId]: optIdx }))}
        onSubmitQuiz={submitQuiz}
        onRetakeQuiz={startQuiz}
        onCloseQuiz={() => setQuizData(null)}
      />

      <SevenDayPlanSection
        planData={planData}
        selectedSkill={selectedSkill}
        loadingPlan={loadingPlan}
        whyOpen={whyOpen}
        onToggleWhy={(key) => setWhyOpen((p) => ({ ...p, [key]: !p[key] }))}
        onRefreshPlan={() => loadSevenDayPlan(selectedSkill)}
      />

      <ProjectsSection
        projectsData={projectsData}
        loadingProjects={loadingProjects}
        whyOpen={whyOpen}
        readmeOpen={readmeOpen}
        copiedId={copiedId}
        onToggleWhy={(id) => setWhyOpen((p) => ({ ...p, [id]: !p[id] }))}
        onToggleReadme={(id) => setReadmeOpen((p) => ({ ...p, [id]: !p[id] }))}
        onCopyReadme={copyReadme}
        onDownloadReadme={downloadReadme}
        onRefreshProjects={loadProjects}
      />
    </div>
  );
}
