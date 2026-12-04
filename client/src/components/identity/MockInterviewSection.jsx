import { Award, MessageCircle } from 'lucide-react';
import VoiceInputButton from '../VoiceInputButton';

export default function MockInterviewSection({
  profile,
  interviewData,
  answers,
  evalResult,
  loadingInterview,
  onStartInterview,
  onChangeAnswer,
  onSubmitInterview,
}) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
            <MessageCircle className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            5-Question Mock Interview Practice
          </h2>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
            {interviewData?.interviewContext ||
              `Practice speaking or typing answers tailored to ${
                profile.chosenPath?.title || 'your target path'
              }.`}
          </p>
        </div>
        <button
          type="button"
          disabled={loadingInterview}
          onClick={onStartInterview}
          className="min-h-[44px] rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {interviewData ? 'Restart 5-Q Interview' : 'Start 5-Question Mock Interview'}
        </button>
      </div>

      {loadingInterview && !interviewData && (
        <div
          role="status"
          aria-label="Generating mock interview questions"
          className="mt-4 animate-pulse space-y-3"
        >
          <div className="h-20 rounded-2xl bg-slate-100 dark:bg-slate-800" />
          <div className="h-20 rounded-2xl bg-slate-100 dark:bg-slate-800" />
        </div>
      )}

      {loadingInterview && interviewData && (
        <div
          role="status"
          aria-label="Scoring mock interview answers"
          className="mt-4 animate-pulse space-y-2 rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 dark:border-indigo-900 dark:bg-indigo-950/20"
        >
          <div className="h-4 w-48 rounded bg-slate-200 dark:bg-slate-700" />
          <div className="h-12 w-full rounded-xl bg-slate-200 dark:bg-slate-800" />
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
                <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 font-semibold text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-200">
                  Q{idx + 1} • {q.category}
                </span>
              </div>
              <label
                htmlFor={`interview-q-${q.id}`}
                className="mt-2 block text-sm font-bold text-slate-900 dark:text-white"
              >
                {q.question}
              </label>
              <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                Tip: {q.whatGoodLooksLike}
              </p>
              <textarea
                id={`interview-q-${q.id}`}
                rows={2}
                value={answers[q.id] || ''}
                onChange={(e) => onChangeAnswer(q.id, e.target.value)}
                placeholder="Type or speak your answer..."
                className="mt-2.5 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <div className="mt-2">
                <VoiceInputButton
                  language={profile.language}
                  onTranscript={(spoken) =>
                    onChangeAnswer(q.id, answers[q.id] ? `${answers[q.id]} ${spoken}` : spoken)
                  }
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            disabled={
              loadingInterview || interviewData.questions.some((q) => !(answers[q.id] || '').trim())
            }
            onClick={onSubmitInterview}
            className="min-h-[44px] w-full rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            {loadingInterview
              ? 'Scoring Your Answers...'
              : 'Submit All 5 Answers for Scored Feedback'}
          </button>
        </div>
      )}

      {evalResult && (
        <div className="mt-5 space-y-4 border-t border-slate-100 pt-5 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-indigo-700 to-emerald-700 p-5 text-white">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold">
                <Award className="h-3.5 w-3.5" aria-hidden="true" /> {evalResult.readinessBadge}
              </span>
              <p className="mt-2 text-sm font-medium text-white/95">{evalResult.summaryFeedback}</p>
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
                <p className="mt-2 text-emerald-800 dark:text-emerald-300">
                  <strong>What worked:</strong> {item.whatWorked}
                </p>
                <p className="mt-1 text-amber-900 dark:text-amber-200">
                  <strong>How to level up:</strong> {item.howToImprove}
                </p>
                <p className="mt-1.5 rounded-xl bg-white p-2.5 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
                  <strong>Sample stronger answer:</strong> {item.sampleBetterAnswer}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
