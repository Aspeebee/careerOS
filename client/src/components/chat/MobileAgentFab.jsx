import { MessageSquare } from 'lucide-react';

export default function MobileAgentFab({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed bottom-5 right-5 z-40 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-indigo-600 px-4 py-3 text-xs font-bold text-white shadow-lg hover:bg-indigo-700 lg:hidden"
    >
      <MessageSquare className="h-4 w-4" aria-hidden="true" />
      AI Career Agent
    </button>
  );
}
