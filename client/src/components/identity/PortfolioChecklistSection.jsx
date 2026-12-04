import { useState } from 'react';
import { Check, CheckCircle2, Circle, ClipboardList, Copy, Linkedin } from 'lucide-react';
import { buildPortfolioChecklist, buildProfileLinkedInSuggestions } from '../../utils/trackerLogic';

export default function PortfolioChecklistSection({
  profile,
  resumeResult,
  onToggleChecklistItem,
}) {
  const [copiedKey, setCopiedKey] = useState('');
  const defaults = buildProfileLinkedInSuggestions(profile);
  const headline = resumeResult?.headlineSuggestion || defaults.headline;
  const aboutText = resumeResult?.linkedinAboutSuggestion || defaults.about;

  const checklist = buildPortfolioChecklist(profile);
  const userChecked = profile?.portfolioChecklistChecked || {};
  const completedCount = checklist.filter((item) => item.autoDone || userChecked[item.id]).length;

  const copyText = async (key, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
            <Linkedin className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            LinkedIn Profile Draft & Portfolio Checklist
          </h2>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
            Generated from your {profile.stage === 'college' ? 'College' : 'Class 10'} profile,
            chosen career path, and completed work.
          </p>
        </div>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200">
          {completedCount}/{checklist.length} Portfolio Ready
        </span>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
              LinkedIn Headline Suggestion
            </h3>
            <button
              type="button"
              onClick={() => copyText('headline', headline)}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 dark:text-indigo-300"
            >
              {copiedKey === 'headline' ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy
                </>
              )}
            </button>
          </div>
          <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">{headline}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
              LinkedIn &quot;About&quot; Section Draft
            </h3>
            <button
              type="button"
              onClick={() => copyText('about', aboutText)}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 dark:text-indigo-300"
            >
              {copiedKey === 'about' ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy
                </>
              )}
            </button>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
            {aboutText}
          </p>
        </div>
      </div>

      <div className="mt-5">
        <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
          <ClipboardList className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          Personalized Portfolio Checklist
        </h3>
        <div className="mt-2.5 space-y-2">
          {checklist.map((item) => {
            const done = Boolean(item.autoDone || userChecked[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={done}
                onClick={() => onToggleChecklistItem(item.id)}
                className={`flex min-h-[44px] w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                  done
                    ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/20'
                    : 'border-slate-200 bg-slate-50/60 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/40'
                }`}
              >
                {done ? (
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                    aria-hidden="true"
                  />
                ) : (
                  <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
                )}
                <div className="flex-1">
                  <p
                    className={`text-xs font-bold ${
                      done
                        ? 'text-slate-600 line-through dark:text-slate-300'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                    {item.detail}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
