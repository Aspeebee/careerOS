export default function WeeklyCheckInCard({ checkInNote, loading, onChangeNote, onSubmit }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <h2 className="text-base font-bold text-slate-900 dark:text-white">Weekly Check-in</h2>
      <label
        htmlFor="weekly-checkin-note"
        className="mt-1 block text-xs text-slate-600 dark:text-slate-300"
      >
        Tell the AI Career Agent what you finished or found tricky this week. It will adapt next
        week’s plan!
      </label>
      <textarea
        id="weekly-checkin-note"
        rows={3}
        value={checkInNote}
        onChange={(e) => onChangeNote(e.target.value)}
        placeholder="e.g., Finished Python loops, got stuck on Git, want an easier project next week..."
        className="mt-3 w-full rounded-2xl border border-slate-300 bg-white p-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
      />
      <button
        type="button"
        disabled={loading || !checkInNote.trim()}
        onClick={onSubmit}
        className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {loading ? 'Adapting Next Week...' : 'Submit Check-in & Adapt Next Week'}
      </button>
    </div>
  );
}
