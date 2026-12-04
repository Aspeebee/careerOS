import { Check, Edit3, HelpCircle } from 'lucide-react';

export default function ChatProposalCard({
  msg,
  whyOpen,
  isEditing,
  editedText,
  onToggleWhy,
  onStartEdit,
  onChangeEdit,
  onCancelEdit,
  onAction,
}) {
  if (!msg.proposal) return null;

  return (
    <div className="mt-2 w-[92%] rounded-xl border border-indigo-200 bg-indigo-50/60 p-3 text-xs dark:border-indigo-900/60 dark:bg-indigo-950/30">
      <p className="font-bold text-slate-900 dark:text-white">
        Suggested Action: {msg.proposal.title}
      </p>
      <p className="mt-0.5 text-slate-700 dark:text-slate-200">{msg.proposal.detail}</p>

      <button
        type="button"
        aria-expanded={whyOpen}
        onClick={onToggleWhy}
        className="mt-1 inline-flex min-h-[44px] items-center gap-1 text-[11px] font-medium text-indigo-700 dark:text-indigo-300"
      >
        <HelpCircle className="h-3 w-3" aria-hidden="true" />
        Why this?
      </button>
      {whyOpen && (
        <p className="mt-1 rounded-lg bg-white p-2 text-[11px] text-slate-700 dark:bg-slate-900 dark:text-slate-200">
          {msg.proposal.whyThis}
        </p>
      )}

      {msg.proposalStatus ? (
        <p className="mt-2 font-semibold text-emerald-700 dark:text-emerald-300">
          ✓ {msg.proposalStatus}
        </p>
      ) : isEditing ? (
        <div className="mt-2 space-y-2">
          <label htmlFor={`chat-edit-${msg.id}`} className="sr-only">
            Edit suggested action
          </label>
          <input
            id={`chat-edit-${msg.id}`}
            type="text"
            value={editedText}
            onChange={(e) => onChangeEdit(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => onAction(msg.id, msg.proposal, 'saveEdit', editedText)}
              className="min-h-[44px] rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-800"
            >
              Save & Approve
            </button>
            <button
              type="button"
              onClick={onCancelEdit}
              className="min-h-[44px] rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => onAction(msg.id, msg.proposal, 'approve')}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-800"
          >
            <Check className="h-3 w-3" aria-hidden="true" />
            Approve
          </button>
          <button
            type="button"
            onClick={() => onStartEdit(msg.id, msg.proposal.title)}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Edit3 className="h-3 w-3" aria-hidden="true" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => onAction(msg.id, msg.proposal, 'skip')}
            className="min-h-[44px] rounded-lg px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-200/60 dark:text-slate-300"
          >
            Skip
          </button>
        </div>
      )}
    </div>
  );
}
