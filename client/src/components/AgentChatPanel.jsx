import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Check,
  Edit3,
  HelpCircle,
  MessageSquare,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { streamAgentChat } from '../utils/api';
import VoiceInputButton from './VoiceInputButton';

const STARTER_PROMPTS = [
  'Which stream or subjects fit me best?',
  'What should I learn this week?',
  'Suggest a beginner project for me',
  'Which hackathons or scholarships can I try?',
];

function renderFormattedText(text = '') {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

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
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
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
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, specialist } : m))
          );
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
              m.id === assistantId
                ? { ...m, specialist, proposal: proposal || null }
                : m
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

  const panelBody = (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              AI Career Agent
            </h3>
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
              {activeSpecialist || `Memory active • ${profile.language}`}
            </p>
          </div>
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Context memory strip */}
      <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-2 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300">
        <span className="font-semibold">Context:</span>{' '}
        {profile.name || 'Student'} • {profile.stage === 'college' ? 'College' : 'Class 10'}
        {profile.chosenPath ? ` • ${profile.chosenPath.title}` : ''}
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            {m.role === 'assistant' && m.specialist && (
              <span className="mb-1 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                <Sparkles className="h-3 w-3" />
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
              {m.content ? renderFormattedText(m.content) : streaming ? '...' : ''}
            </div>

            {/* Human-in-Control Proposal inside Chat */}
            {m.proposal && (
              <div className="mt-2 w-[92%] rounded-xl border border-indigo-200 bg-indigo-50/60 p-3 text-xs dark:border-indigo-900/60 dark:bg-indigo-950/30">
                <p className="font-bold text-slate-900 dark:text-white">
                  Suggested Action: {m.proposal.title}
                </p>
                <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                  {m.proposal.detail}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    setOpenWhyIds((p) => ({ ...p, [m.id]: !p[m.id] }))
                  }
                  className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-400"
                >
                  <HelpCircle className="h-3 w-3" />
                  Why this?
                </button>
                {openWhyIds[m.id] && (
                  <p className="mt-1 rounded-lg bg-white p-2 text-[11px] text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                    {m.proposal.whyThis}
                  </p>
                )}

                {m.proposalStatus ? (
                  <p className="mt-2 font-semibold text-emerald-700 dark:text-emerald-400">
                    ✓ {m.proposalStatus}
                  </p>
                ) : editingProposalId === m.id ? (
                  <div className="mt-2 space-y-2">
                    <input
                      type="text"
                      value={editedText}
                      onChange={(e) => setEditedText(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                    />
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          handleProposalAction(m.id, m.proposal, 'saveEdit', editedText)
                        }
                        className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        Save & Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingProposalId(null)}
                        className="rounded-lg border border-slate-300 px-2.5 py-1 text-[11px]"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleProposalAction(m.id, m.proposal, 'approve')}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                    >
                      <Check className="h-3 w-3" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProposalId(m.id);
                        setEditedText(m.proposal.title);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <Edit3 className="h-3 w-3" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleProposalAction(m.id, m.proposal, 'skip')}
                      className="rounded-lg px-2.5 py-1 text-[11px] font-medium text-slate-500 hover:bg-slate-200/60 dark:text-slate-400"
                    >
                      Skip
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Quick Prompts */}
      <div className="flex gap-1.5 overflow-x-auto border-t border-slate-100 px-3 py-2 dark:border-slate-800">
        {STARTER_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={streaming}
            onClick={() => handleSend(q)}
            className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="border-t border-slate-100 p-3 dark:border-slate-800"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your AI Career Agent..."
            className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <button
            type="submit"
            disabled={streaming || !input.trim()}
            aria-label="Send message"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-2">
          <VoiceInputButton
            language={profile.language}
            onTranscript={(spoken) =>
              setInput((prev) => (prev ? `${prev} ${spoken}` : spoken))
            }
          />
        </div>
      </form>
    </div>
  );

  return (
    <>
      {/* Desktop persistent side panel */}
      <aside className="hidden lg:block lg:w-96 lg:shrink-0">
        <div className="sticky top-20 h-[calc(100vh-7rem)]">{panelBody}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 p-3 lg:hidden">
          <div className="h-full w-full max-w-md">{panelBody}</div>
        </div>
      )}
    </>
  );
}

export function MobileAgentFab({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-3 text-xs font-bold text-white shadow-lg hover:bg-indigo-700 lg:hidden"
    >
      <MessageSquare className="h-4 w-4" />
      AI Career Agent
    </button>
  );
}
