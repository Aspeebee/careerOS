import { useEffect, useRef, useState } from 'react';
import { Bot, Send, Sparkles, X } from 'lucide-react';
import { streamAgentChat } from '../utils/api';
import VoiceInputButton from './VoiceInputButton';
import ChatProposalCard from './chat/ChatProposalCard';
import FormattedChatText from './chat/FormattedChatText';
import MobileAgentFab from './chat/MobileAgentFab';

const STARTER_PROMPTS = [
  'Which stream or subjects fit me best?',
  'What should I learn this week?',
  'Suggest a beginner project for me',
  'Which hackathons or scholarships can I try?',
];

export { MobileAgentFab };

export default function AgentChatPanel({
  profile,
  onUpdateProfile,
  onAgentStatus,
  mobileOpen,
  onCloseMobile,
}) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome-msg',
      role: 'assistant',
      specialist: 'Orchestrator Agent',
      content: `Hi ${
        profile.name || 'there'
      }! I’m your AI Career Agent. I remember your profile, chosen path, skills, and progress—ask me anything and I’ll route it to the right specialist.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [activeSpecialist, setActiveSpecialist] = useState('');
  const [editingProposalId, setEditingProposalId] = useState(null);
  const [editedText, setEditedText] = useState('');
  const [openWhyIds, setOpenWhyIds] = useState({});
  const bottomRef = useRef(null);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome-msg') {
        return [
          {
            ...prev[0],
            content: `Hi ${
              profile.name || 'there'
            }! I’m your AI Career Agent. I remember your profile, chosen path, skills, and progress—ask me anything and I’ll route it to the right specialist.`,
          },
        ];
      }
      return prev;
    });
  }, [profile.id, profile.name]);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    bottomRef.current?.scrollIntoView?.({ behavior: prefersReduced ? 'auto' : 'smooth' });
  }, [messages, streaming]);

  const handleSend = async (explicitText) => {
    const text = (explicitText ?? input).trim();
    if (!text || streaming) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', content: text };
    const assistantId = `a-${Date.now() + 1}`;
    const nextHistory = [...messages, userMsg];

    setMessages([
      ...nextHistory,
      { id: assistantId, role: 'assistant', specialist: 'Routing...', content: '' },
    ]);
    setInput('');
    setStreaming(true);

    try {
      await streamAgentChat({
        message: text,
        history: nextHistory.map((m) => ({ role: m.role, content: m.content })),
        profile,
        onRouting: ({ specialist, statusText }) => {
          setActiveSpecialist(statusText || `${specialist} is working...`);
          setMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...m, specialist } : m)));
          onAgentStatus?.({ agent: specialist, state: 'working', message: statusText });
        },
        onChunk: ({ text: chunk }) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: (m.content || '') + chunk } : m
            )
          );
        },
        onDone: ({ specialist, mode, statusText, proposal }) => {
          setActiveSpecialist('');
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, specialist, proposal: proposal || null } : m
            )
          );
          onAgentStatus?.({
            agent: specialist,
            state: 'done',
            mode,
            message: statusText || `${specialist} handled this`,
          });
        },
        onError: ({ error }) => {
          setActiveSpecialist('');
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: error || 'Could not reach the agent right now.' }
                : m
            )
          );
        },
      });
    } catch (err) {
      setActiveSpecialist('');
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, content: err.message || 'Chat interrupted. Please try again.' }
            : m
        )
      );
    } finally {
      setStreaming(false);
    }
  };

  const handleProposalAction = (msgId, proposal, action, customTitle) => {
    if (action === 'approve' || action === 'saveEdit') {
      const taskTitle = customTitle || proposal.title;
      const existingPlan = profile.weeklyPlan || {
        weekNumber: 1,
        focusTheme: 'Week 1 Focus',
        tasks: [],
      };
      const newTask = {
        id: `agent-${Date.now()}`,
        category: 'learning',
        title: taskTitle,
        duration: '30 mins/day',
        resource: 'Recommended by AI Career Agent',
        whyThis: proposal.whyThis || 'Approved from AI Career Agent chat',
        completed: false,
      };
      onUpdateProfile({
        ...profile,
        weeklyPlan: {
          ...existingPlan,
          tasks: [newTask, ...(existingPlan.tasks || [])],
        },
      });
    }

    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId
          ? {
              ...m,
              proposalStatus: action === 'skip' ? 'Skipped' : 'Added to Weekly Plan',
            }
          : m
      )
    );
    setEditingProposalId(null);
  };

  const renderPanelBody = (variant) => (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Bot className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">AI Career Agent</h2>
            <p className="text-[11px] text-emerald-700 dark:text-emerald-300" aria-live="polite">
              {activeSpecialist || `Memory active • ${profile.language}`}
            </p>
          </div>
        </div>
        {onCloseMobile && (
          <button
            type="button"
            aria-label="Close AI Career Agent panel"
            onClick={onCloseMobile}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-2 text-[11px] text-slate-700 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-200">
        <span className="font-semibold">Context:</span> {profile.name || 'Student'} •{' '}
        {profile.stage === 'college' ? 'College' : 'Class 10'}
        {profile.chosenPath ? ` • ${profile.chosenPath.title}` : ''}
      </div>

      <div
        role="log"
        aria-live="polite"
        aria-label="AI Career Agent conversation"
        className="flex-1 space-y-3 overflow-y-auto p-4"
      >
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            {m.role === 'assistant' && m.specialist && (
              <span className="mb-1 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {m.specialist}
              </span>
            )}
            <div
              className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                m.role === 'user'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100'
              }`}
            >
              {m.content ? (
                <FormattedChatText text={m.content} />
              ) : streaming ? (
                <span className="flex w-44 flex-col gap-1.5 py-0.5" aria-label="AI is typing">
                  <span className="h-2.5 w-full animate-pulse rounded bg-slate-300 dark:bg-slate-600" />
                  <span className="h-2.5 w-3/4 animate-pulse rounded bg-slate-300 dark:bg-slate-600" />
                </span>
              ) : (
                ''
              )}
            </div>

            <ChatProposalCard
              msg={m}
              whyOpen={Boolean(openWhyIds[m.id])}
              isEditing={editingProposalId === m.id}
              editedText={editedText}
              onToggleWhy={() => setOpenWhyIds((p) => ({ ...p, [m.id]: !p[m.id] }))}
              onStartEdit={(id, title) => {
                setEditingProposalId(id);
                setEditedText(title);
              }}
              onChangeEdit={setEditedText}
              onCancelEdit={() => setEditingProposalId(null)}
              onAction={handleProposalAction}
            />
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="flex gap-1.5 overflow-x-auto border-t border-slate-100 px-3 py-2 dark:border-slate-800">
        {STARTER_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={streaming}
            onClick={() => handleSend(q)}
            className="min-h-[44px] shrink-0 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-medium text-slate-700 hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {q}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="border-t border-slate-100 p-3 dark:border-slate-800"
      >
        <div className="flex items-center gap-2">
          <label htmlFor={`agent-chat-input-${variant}`} className="sr-only">
            Ask your AI Career Agent
          </label>
          <input
            id={`agent-chat-input-${variant}`}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your AI Career Agent..."
            className="min-h-[44px] flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <button
            type="submit"
            disabled={streaming || !input.trim()}
            aria-label="Send message"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-2">
          <VoiceInputButton
            language={profile.language}
            onTranscript={(spoken) => setInput((prev) => (prev ? `${prev} ${spoken}` : spoken))}
          />
        </div>
      </form>
    </div>
  );

  return (
    <>
      <aside aria-label="AI Career Agent" className="hidden lg:block lg:w-96 lg:shrink-0">
        <div className="sticky top-20 h-[calc(100vh-7rem)]">{renderPanelBody('desktop')}</div>
      </aside>

      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="AI Career Agent chat"
          onKeyDown={(e) => {
            if (e.key === 'Escape') onCloseMobile?.();
          }}
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 p-3 lg:hidden"
        >
          <div className="h-full w-full max-w-md">{renderPanelBody('mobile')}</div>
        </div>
      )}
    </>
  );
}
