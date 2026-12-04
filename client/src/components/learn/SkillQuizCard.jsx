import { CheckCircle2 } from 'lucide-react';

export default function SkillQuizCard({
  loadingQuiz,
  quizData,
  selectedSkill,
  quizAnswers,
  quizSubmitted,
  onSelectAnswer,
  onSubmitQuiz,
  onRetakeQuiz,
  onCloseQuiz,
}) {
  if (!loadingQuiz && !quizData) return null;

  const quizScoreCount = quizData?.questions
    ? quizData.questions.filter((q) => quizAnswers[q.id] === q.correctIndex).length
    : 0;

  return (
    <section className="rounded-3xl border border-indigo-200 bg-white p-6 shadow-sm dark:border-indigo-900 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            5-Question Skill Quiz: {quizData?.skillName || selectedSkill}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Score 3+ to level up your skill bar automatically!
          </p>
        </div>
        {quizData && (
          <button
            type="button"
            onClick={onCloseQuiz}
            className="min-h-[44px] px-2 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300"
          >
            Close Quiz
          </button>
        )}
      </div>

      {loadingQuiz ? (
        <div
          role="status"
          aria-label="Loading quiz questions"
          className="mt-4 animate-pulse space-y-3"
        >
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
                        aria-pressed={isPicked}
                        onClick={() => onSelectAnswer(q.id, optIdx)}
                        className={`min-h-[44px] rounded-xl border px-3 py-2 text-left text-xs font-medium transition ${style}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizSubmitted && (
                  <p className="mt-2 text-xs text-slate-700 dark:text-slate-300">
                    <span className="font-semibold">Explanation:</span> {q.explanation}
                  </p>
                )}
              </div>
            );
          })}

          {quizSubmitted ? (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
            >
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                You scored {quizScoreCount}/{quizData.questions.length}! Your Skill-Gap Chart has
                been updated.
              </span>
              <button
                type="button"
                onClick={() => onRetakeQuiz(quizData.skillName)}
                className="min-h-[44px] rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs text-white hover:bg-emerald-800"
              >
                Retake Quiz
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={Object.keys(quizAnswers).length < quizData.questions.length}
              onClick={onSubmitQuiz}
              className="min-h-[44px] w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              Submit Quiz & Update Skill Level
            </button>
          )}
        </div>
      ) : null}
    </section>
  );
}
