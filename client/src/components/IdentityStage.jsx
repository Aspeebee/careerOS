import { useState } from 'react';
import { postJson } from '../utils/api';
import MockInterviewSection from './identity/MockInterviewSection';
import PortfolioChecklistSection from './identity/PortfolioChecklistSection';
import ResumeAnalyzerSection from './identity/ResumeAnalyzerSection';

const SAMPLE_RESUME_TEXT = `Ananya Rao — Class 10 Student, Hyderabad
Interests: Biology, Python Coding, HealthTech
School Projects:
- Built a Science Exhibition poster on Dengue prevention
- Completed 10 Python exercises on loops and functions
Certifications: School Science Olympiad Merit Certificate
Goal: Combine Biology and Coding to solve healthcare problems.`;

export default function IdentityStage({ profile, onUpdateProfile, onAgentStatus }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [pastedText, setPastedText] = useState('');
  const [resumeResult, setResumeResult] = useState(profile.resumeReview || null);
  const [loadingResume, setLoadingResume] = useState(false);

  const [interviewData, setInterviewData] = useState(null);
  const [answers, setAnswers] = useState({});
  const [evalResult, setEvalResult] = useState(profile.mockInterviewResult || null);
  const [loadingInterview, setLoadingInterview] = useState(false);

  const [error, setError] = useState('');
  const [whyOpen, setWhyOpen] = useState({});

  const handleAnalyzeResume = async (e) => {
    e?.preventDefault();
    if (!selectedFile && !pastedText.trim()) {
      setError('Upload a PDF/image resume or paste your profile text first.');
      return;
    }
    setLoadingResume(true);
    setError('');
    onAgentStatus?.({
      agent: 'Identity Agent',
      state: 'working',
      message: selectedFile
        ? `Identity Agent is reviewing "${selectedFile.name}" with Gemini multimodal...`
        : 'Identity Agent is reviewing your profile text...',
    });

    try {
      const formData = new FormData();
      if (selectedFile) formData.append('resume', selectedFile);
      formData.append('pastedText', pastedText);
      formData.append('profile', JSON.stringify(profile));

      const res = await fetch('/api/agents/identity/resume', {
        method: 'POST',
        body: formData,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Resume analysis failed.');

      setResumeResult(json.data);
      onUpdateProfile({ ...profile, resumeReview: json.data });
      onAgentStatus?.({
        agent: json.meta?.agent || 'Identity Agent',
        state: 'done',
        mode: json.meta?.mode,
        message: `Identity Agent scored your resume ${json.data.overallScore}/100`,
      });
    } catch (err) {
      setError(err.message || 'Could not analyze resume.');
      onAgentStatus?.({ agent: 'Identity Agent', state: 'error', message: err.message });
    } finally {
      setLoadingResume(false);
    }
  };

  const handleStartInterview = async () => {
    setLoadingInterview(true);
    setError('');
    setEvalResult(null);
    setAnswers({});
    onAgentStatus?.({
      agent: 'Identity Agent',
      state: 'working',
      message: 'Identity Agent is preparing 5 tailored mock interview questions...',
    });
    try {
      const res = await postJson('/agents/identity/interview/start', { profile });
      setInterviewData(res.data);
      onAgentStatus?.({
        agent: res.meta?.agent || 'Identity Agent',
        state: 'done',
        mode: res.meta?.mode,
        message: '5-question mock interview ready',
      });
    } catch (err) {
      setError(err.message || 'Could not start mock interview.');
    } finally {
      setLoadingInterview(false);
    }
  };

  const handleSubmitInterview = async () => {
    if (!interviewData?.questions) return;
    setLoadingInterview(true);
    setError('');
    onAgentStatus?.({
      agent: 'Identity Agent',
      state: 'working',
      message: 'Identity Agent is scoring your 5 mock interview answers...',
    });
    try {
      const qaList = interviewData.questions.map((q) => ({
        id: q.id,
        question: q.question,
        answer: answers[q.id] || '',
      }));
      const res = await postJson('/agents/identity/interview/evaluate', {
        profile,
        qaList,
      });
      setEvalResult(res.data);
      onUpdateProfile({ ...profile, mockInterviewResult: res.data });
      onAgentStatus?.({
        agent: res.meta?.agent || 'Identity Agent',
        state: 'done',
        mode: res.meta?.mode,
        message: `Mock interview scored ${res.data.overallScore}/100 (${res.data.readinessBadge})`,
      });
    } catch (err) {
      setError(err.message || 'Could not evaluate mock interview.');
    } finally {
      setLoadingInterview(false);
    }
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

      <ResumeAnalyzerSection
        profile={profile}
        selectedFile={selectedFile}
        pastedText={pastedText}
        resumeResult={resumeResult}
        loadingResume={loadingResume}
        whyOpen={whyOpen}
        onSelectFile={setSelectedFile}
        onChangeText={setPastedText}
        onUseSample={() => setPastedText(SAMPLE_RESUME_TEXT)}
        onSubmit={handleAnalyzeResume}
        onToggleWhy={(key) => setWhyOpen((p) => ({ ...p, [key]: !p[key] }))}
      />

      <PortfolioChecklistSection
        profile={profile}
        resumeResult={resumeResult}
        onToggleChecklistItem={(itemId) => {
          const current = profile.portfolioChecklistChecked || {};
          onUpdateProfile({
            ...profile,
            portfolioChecklistChecked: {
              ...current,
              [itemId]: !current[itemId],
            },
          });
        }}
      />

      <MockInterviewSection
        profile={profile}
        interviewData={interviewData}
        answers={answers}
        evalResult={evalResult}
        loadingInterview={loadingInterview}
        onStartInterview={handleStartInterview}
        onChangeAnswer={(qId, val) => setAnswers((prev) => ({ ...prev, [qId]: val }))}
        onSubmitInterview={handleSubmitInterview}
      />
    </div>
  );
}
