import { AlertCircle, CheckCircle2, FileUp, HelpCircle, Sparkles, UserCheck } from 'lucide-react';

export default function ResumeAnalyzerSection({
  profile,
  selectedFile,
  pastedText,
  resumeResult,
  loadingResume,
  whyOpen,
  onSelectFile,
  onChangeText,
  onUseSample,
  onSubmit,
  onToggleWhy,
}) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200">
            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Stage 6 • Identity Agent (Multimodal)
          </span>
          <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
            Resume & Student Profile Analyzer
          </h2>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
            Upload a PDF or screenshot/image of your resume—or paste your bio—for path-tailored
            strengths, gaps & upgrades.
          </p>
        </div>
        <button
          type="button"
          onClick={onUseSample}
          className="min-h-[44px] rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200"
        >
          Try Sample Student Bio
        </button>
      </div>

      <form onSubmit={onSubmit} className="mt-5 grid gap-4 md:grid-cols-2">
        <label
          htmlFor="resume-file-input"
          className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-6 text-center transition hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800/40"
        >
          <FileUp className="h-8 w-8 text-indigo-500" aria-hidden="true" />
          <span className="mt-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
            {selectedFile ? `Selected: ${selectedFile.name}` : 'Upload Resume (PDF, PNG, JPG, TXT)'}
          </span>
          <span className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
            Max 5 MB • Processed securely
          </span>
          <input
            id="resume-file-input"
            type="file"
            accept=".pdf,image/*,.txt"
            onChange={(e) => onSelectFile(e.target.files?.[0] || null)}
            className="sr-only"
          />
        </label>

        <div className="flex flex-col justify-between space-y-3">
          <label htmlFor="resume-paste-textarea" className="sr-only">
            Paste your resume or student achievements
          </label>
          <textarea
            id="resume-paste-textarea"
            rows={4}
            value={pastedText}
            onChange={(e) => onChangeText(e.target.value)}
            placeholder="Or paste your resume / school achievements / GitHub bio here..."
            className="w-full rounded-2xl border border-slate-300 bg-white p-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <button
            type="submit"
            disabled={loadingResume}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {loadingResume ? 'Analyzing Resume...' : 'Analyze with Identity Agent'}
          </button>
        </div>
      </form>

      {loadingResume && (
        <div
          role="status"
          aria-label="Analyzing resume"
          className="mt-6 animate-pulse space-y-3 border-t border-slate-100 pt-5 dark:border-slate-800"
        >
          <div className="h-14 rounded-2xl bg-slate-100 dark:bg-slate-800" />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="h-24 rounded-2xl bg-slate-100 dark:bg-slate-800" />
            <div className="h-24 rounded-2xl bg-slate-100 dark:bg-slate-800" />
          </div>
        </div>
      )}

      {!loadingResume && resumeResult && (
        <div className="mt-6 space-y-4 border-t border-slate-100 pt-5 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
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
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-200">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Strengths
              </h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-700 dark:text-slate-200">
                {(resumeResult.strengths || []).map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-900 dark:text-amber-200">
                <AlertCircle className="h-4 w-4" aria-hidden="true" /> Gaps to Fix
              </h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-700 dark:text-slate-200">
                {(resumeResult.gaps || []).map((g, i) => (
                  <li key={i}>{g}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Tailored Upgrades for {profile.chosenPath?.title || 'Your Path'}
            </h3>
            <div className="grid gap-3 md:grid-cols-3">
              {(resumeResult.tailoredSuggestions || []).map((sug, i) => {
                const key = `res-sug-${i}`;
                return (
                  <div
                    key={i}
                    className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <p className="font-bold text-indigo-700 dark:text-indigo-300">{sug.area}</p>
                    <p className="mt-1 text-slate-700 dark:text-slate-200">{sug.suggestion}</p>
                    <button
                      type="button"
                      aria-expanded={Boolean(whyOpen[key])}
                      onClick={() => onToggleWhy(key)}
                      className="mt-1 inline-flex min-h-[44px] items-center gap-1 text-[11px] font-medium text-indigo-700 dark:text-indigo-300"
                    >
                      <HelpCircle className="h-3 w-3" aria-hidden="true" /> Why this?
                    </button>
                    {whyOpen[key] && (
                      <p className="mt-1 rounded-lg bg-white p-2 text-[11px] text-slate-700 dark:bg-slate-900 dark:text-slate-200">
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
  );
}
