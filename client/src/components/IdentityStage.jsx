import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  FileUp,
  HelpCircle,
  MessageCircle,
  Sparkles,
  UserCheck,
  AlertCircle,
} from 'lucide-react';
import { postJson } from '../utils/api';
import VoiceInputButton from './VoiceInputButton';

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
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Section 1: Multimodal Resume / Profile Analyzer */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
              <UserCheck className="h-3.5 w-3.5" />
              Stage 6 • Identity Agent (Multimodal)
            </span>
            <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
              Resume & Student Profile Analyzer
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Upload a PDF or screenshot/image of your resume—or paste your bio—for path-tailored strengths, gaps & upgrades.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPastedText(SAMPLE_RESUME_TEXT)}
            className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300"
          >
            Try Sample Student Bio
          </button>
        </div>

        <form onSubmit={handleAnalyzeResume} className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-6 text-center transition hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800/40">
            <FileUp className="h-8 w-8 text-indigo-500" />
            <span className="mt-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
              {selectedFile ? `Selected: ${selectedFile.name}` : 'Upload Resume (PDF, PNG, JPG, TXT)'}
            </span>
            <span className="mt-1 text-[11px] text-slate-500">Max 5 MB • Processed securely</span>
            <input
              type="file"
              accept=".pdf,image/*,.txt"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>

          <div className="flex flex-col justify-between space-y-3">
            <textarea
              rows={4}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder="Or paste your resume / school achievements / GitHub bio here..."
              className="w-full rounded-2xl border border-slate-300 bg-white p-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <button
              type="submit"
              disabled={loadingResume}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              {loadingResume ? 'Analyzing Resume...' : 'Analyze with Identity Agent'}
            </button>
          </div>
        </form>

        {resumeResult && (
          <div className="mt-6 space-y-4 border-t border-slate-100 pt-5 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  Suggested Profile Headline
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                  {resumeResult.headlineSuggestion}
                </p>
              </div>
              <span className="rounded-full bg-indigo-600 px-3.5 py-1.5 text-xs font-extrabold text-white">
                Score: {resumeResult.overallScore}/100
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" /> Strengths
                </h4>
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-700 dark:text-slate-200">
                  {(resumeResult.strengths || []).map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                  <AlertCircle className="h-4 w-4" /> Gaps to Fix
                </h4>
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-700 dark:text-slate-200">
                  {(resumeResult.gaps || []).map((g, i) => (
                    <li key={i}>{g}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Tailored Upgrades for {profile.chosenPath?.title || 'Your Path'}
              </h4>
              <div className="grid gap-3 md:grid-cols-3">
                {(resumeResult.tailoredSuggestions || []).map((sug, i) => {
                  const key = `res-sug-${i}`;
                  return (
                    <div
                      key={i}
                      className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-800/40"
                    >
                      <p className="font-bold text-indigo-700 dark:text-indigo-400">{sug.area}</p>
                      <p className="mt-1 text-slate-700 dark:text-slate-200">{sug.suggestion}</p>
                      <button
                        type="button"
                        onClick={() => setWhyOpen((p) => ({ ...p, [key]: !p[key] }))}
                        className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-400"
                      >
                        <HelpCircle className="h-3 w-3" /> Why this?
                      </button>
                      {whyOpen[key] && (
                        <p className="mt-1 rounded-lg bg-white p-2 text-[11px] text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                          {sug.whyThis}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Section 2: 5-Question Mock Interview */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <MessageCircle className="h-5 w-5 text-indigo-600" />
              5-Question Mock Interview Practice
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {interviewData?.interviewContext ||
                `Practice speaking or typing answers tailored to ${
                  profile.chosenPath?.title || 'your target path'
                }.`}
            </p>
          </div>
          <button
            type="button"
            disabled={loadingInterview}
            onClick={handleStartInterview}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {interviewData ? 'Restart 5-Q Interview' : 'Start 5-Question Mock Interview'}
          </button>
        </div>

        {loadingInterview && !interviewData && (
          <div className="mt-4 space-y-3 animate-pulse">
            <div className="h-20 rounded-2xl bg-slate-100 dark:bg-slate-800" />
            <div className="h-20 rounded-2xl bg-slate-100 dark:bg-slate-800" />
          </div>
        )}

        {interviewData && !evalResult && (
          <div className="mt-5 space-y-4">
            {interviewData.questions.map((q, idx) => (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 font-semibold text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300">
                    Q{idx + 1} • {q.category}
                  </span>
                </div>
                <p className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                  {q.question}
                </p>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Tip: {q.whatGoodLooksLike}
                </p>
                <textarea
                  rows={2}
                  value={answers[q.id] || ''}
                  onChange={(e) =>
                    setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                  }
                  placeholder="Type or speak your answer..."
                  className="mt-2.5 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <div className="mt-2">
                  <VoiceInputButton
                    language={profile.language}
                    onTranscript={(spoken) =>
                      setAnswers((prev) => ({
                        ...prev,
                        [q.id]: prev[q.id] ? `${prev[q.id]} ${spoken}` : spoken,
                      }))
                    }
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              disabled={
                loadingInterview ||
                interviewData.questions.some((q) => !(answers[q.id] || '').trim())
              }
              onClick={handleSubmitInterview}
              className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {loadingInterview ? 'Scoring Your Answers...' : 'Submit All 5 Answers for Scored Feedback'}
            </button>
          </div>
        )}

        {evalResult && (
          <div className="mt-5 space-y-4 border-t border-slate-100 pt-5 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-emerald-600 p-5 text-white">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold">
                  <Award className="h-3.5 w-3.5" /> {evalResult.readinessBadge}
                </span>
                <p className="mt-2 text-sm font-medium text-white/95">
                  {evalResult.summaryFeedback}
                </p>
              </div>
              <div className="rounded-2xl bg-white/15 px-4 py-2 text-center">
                <div className="text-2xl font-extrabold">{evalResult.overallScore}/100</div>
                <div className="text-[11px]">Mock Score</div>
              </div>
            </div>

            <div className="space-y-3">
              {(evalResult.perQuestionFeedback || []).map((item, i) => (
                <div
                  key={item.id || i}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-xs dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-slate-900 dark:text-white">
                      {i + 1}. {item.question}
                    </p>
                    <span className="shrink-0 rounded-full bg-indigo-100 px-2.5 py-0.5 font-bold text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200">
                      {item.score}/10
                    </span>
                  </div>
                  <p className="mt-2 text-emerald-700 dark:text-emerald-400">
                    <strong>What worked:</strong> {item.whatWorked}
                  </p>
                  <p className="mt-1 text-amber-800 dark:text-amber-300">
                    <strong>How to level up:</strong> {item.howToImprove}
                  </p>
                  <p className="mt-1.5 rounded-xl bg-white p-2.5 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                    <strong>Sample stronger answer:</strong> {item.sampleBetterAnswer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
