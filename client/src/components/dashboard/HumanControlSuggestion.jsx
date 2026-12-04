import { Check, Edit3, HelpCircle } from 'lucide-react';

export default function HumanControlSuggestion({
  suggestion,
  suggestionStatus,
  whyOpen,
  editingSuggestion,
  editedTitle,
  onToggleWhy,
  onStartEdit,
  onChangeEdit,
  onCancelEdit,
  onAction,
}) {
  if (!suggestion) return null;

  return (
    <div className="rounded-3xl border border-amber-200 bg-amber-50/40 p-5 dark:border-amber-900/50 dark:bg-amber-950/20">
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900 dark:bg-amber-900/60 dark:text-amber-200">
        Human-in-Control Suggestion
      </span>
      <h2 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
        {suggestion.title}
      </h2>
      <p className="mt-1 text-xs text-slate-700 dark:text-slate-200">{suggestion.detail}</p>

      <button
        type="button"
        aria-expanded={whyOpen}
        onClick={onToggleWhy}
        className="mt-1 inline-flex min-h-[44px] items-center gap-1 text-xs font-medium text-indigo-700 dark:text-indigo-300"
      >
        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
        Why this?
      </button>
      {whyOpen && (
        <p className="mt-1.5 rounded-xl bg-white p-2.5 text-xs text-slate-700 dark:bg-slate-900 dark:text-slate-200">
          {suggestion.whyThis}
        </p>
      )}

      {suggestionStatus ? (
        <p className="mt-3 text-xs font-bold text-emerald-700 dark:text-emerald-300">
          {suggestionStatus === 'approved'
            ? '✓ Approved & added to your Weekly Plan'
            : 'Skipped for this week'}
        </p>
      ) : editingSuggestion ? (
        <div className="mt-3 space-y-2">
          <label htmlFor="edit-suggestion-input" className="sr-only">
            Edit suggested action
          </label>
          <input
            id="edit-suggestion-input"
            type="text"
            value={editedTitle}
            onChange={(e) => onChangeEdit(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onAction('saveEdit', editedTitle)}
              className="min-h-[44px] rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              Save & Approve
            </button>
            <button
              type="button"
              onClick={onCancelEdit}
              className="min-h-[44px] rounded-xl border border-slate-300 px-3 py-1.5 text-xs text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onAction('approve')}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            Approve
          </button>
          <button
            type="button"
            onClick={() => onStartEdit(suggestion.title)}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => onAction('skip')}
            className="min-h-[44px] rounded-xl px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200/70 dark:text-slate-300"
          >
            Skip
          </button>
        </div>
      )}
    </div>
  );
}
