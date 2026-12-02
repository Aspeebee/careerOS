import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Bookmark,
  CalendarPlus,
  Check,
  Clock,
  ExternalLink,
  HelpCircle,
  RefreshCw,
  Search,
  Sparkles,
  Webhook,
} from 'lucide-react';
import { postJson } from '../utils/api';

const CATEGORIES = ['All', 'Hackathon', 'Internship', 'Scholarship', 'Workshop'];

function getCountdownText(deadlineStr) {
  if (!deadlineStr) return { label: 'Check site', urgent: false };
  const target = new Date(`${deadlineStr}T23:59:59`);
  if (Number.isNaN(target.getTime())) return { label: deadlineStr, urgent: false };
  const diffDays = Math.ceil((target.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { label: 'Closed — check next cycle', urgent: false };
  if (diffDays === 0) return { label: 'Due Today!', urgent: true };
  if (diffDays <= 14) return { label: `${diffDays} days left`, urgent: true };
  return { label: `${diffDays} days left`, urgent: false };
}

function buildGoogleCalendarUrl(opp) {
  const cleanDate = (opp.deadline || '2027-01-15').replace(/-/g, '');
  const title = encodeURIComponent(`Deadline: ${opp.title}`);
  const details = encodeURIComponent(
    `${opp.summary || ''}\n\nEligibility: ${opp.eligibility || ''}\nOfficial Link: ${opp.sourceUrl || ''}\n\nAdded via CareerOS`
  );
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${cleanDate}/${cleanDate}&details=${details}`;
}

export default function OpportunitiesStage({ profile, onUpdateProfile, onAgentStatus }) {
  const [category, setCategory] = useState('All');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [whyOpen, setWhyOpen] = useState({});
  const [n8nWebhookUrl, setN8nWebhookUrl] = useState('');
  const [notifyResult, setNotifyResult] = useState(null);
  const [notifyingId, setNotifyingId] = useState('');

  const savedIds = new Set((profile.savedOpportunities || []).map((o) => o.id));

  const fetchOpportunities = async (cat = category) => {
    setLoading(true);
    setError('');
    onAgentStatus?.({
      agent: 'Opportunity Agent',
      state: 'working',
      message: `Opportunity Agent is searching ${cat === 'All' ? 'upcoming opportunities' : cat + 's'} with Google Search...`,
    });
    try {
      const res = await postJson('/agents/opportunities', { profile, category: cat });
      setData(res.data);
      onAgentStatus?.({
        agent: res.meta?.agent || 'Opportunity Agent',
        state: 'done',
        mode: res.meta?.mode,
        message: res.data?.isFallbackSample
          ? 'Opportunity Agent loaded labelled sample dataset (Search fallback)'
          : 'Opportunity Agent found grounded opportunities via Google Search',
      });
    } catch (err) {
      setError(err.message || 'Could not fetch opportunities.');
      onAgentStatus?.({ agent: 'Opportunity Agent', state: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOpportunities(category);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, profile.stage]);

  const toggleSave = (opp) => {
    const existing = profile.savedOpportunities || [];
    const exists = existing.some((item) => item.id === opp.id);
    const updated = exists
      ? existing.filter((item) => item.id !== opp.id)
      : [...existing, opp];
    onUpdateProfile({ ...profile, savedOpportunities: updated });
  };

  const triggerNotifyWebhook = async (opp) => {
    setNotifyingId(opp.id);
    try {
      const res = await postJson('/notify', {
        studentName: profile.name || 'Student',
        channel: 'n8n-whatsapp',
        opportunityId: opp.id,
        opportunityTitle: opp.title,
        deadline: opp.deadline,
        sourceUrl: opp.sourceUrl,
        webhookUrl: n8nWebhookUrl.trim() || undefined,
      });
      setNotifyResult(res);
      onAgentStatus?.({
        agent: 'Opportunity Agent',
        state: 'done',
        message: `Reminder payload prepared via /api/notify for "${opp.title}"`,
      });
    } catch (err) {
      setError(err.message || 'Webhook notification failed.');
    } finally {
      setNotifyingId('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
              <Search className="h-3.5 w-3.5" />
              Stage 5 • Opportunity Agent (Google Search Grounding)
            </span>
            <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
              Real Hackathons, Internships, Scholarships & Workshops
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Tailored for {profile.stage === 'college' ? 'College students' : 'Class 10 students'} in India • Saved: {savedIds.size}
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchOpportunities(category)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Search
          </button>
        </div>

        {/* Category Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grounding vs Labelled Sample Banner */}
        {data && (
          <div
            className={`mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-2.5 text-xs ${
              data.isFallbackSample
                ? 'border-amber-200 bg-amber-50/70 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200'
                : 'border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200'
            }`}
          >
            <span className="inline-flex items-center gap-2 font-medium">
              {data.isFallbackSample ? (
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              ) : (
                <Sparkles className="h-4 w-4 shrink-0 text-emerald-600" />
              )}
              {data.searchSummary}
            </span>
            {data.isFallbackSample && (
              <span className="rounded-full bg-amber-200/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-900">
                Sample JSON Dataset
              </span>
            )}
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Opportunities Grid */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 animate-pulse">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-60 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {(data?.opportunities || []).map((opp) => {
            const countdown = getCountdownText(opp.deadline);
            const isSaved = savedIds.has(opp.id);
            const openWhy = Boolean(whyOpen[opp.id]);

            return (
              <div
                key={opp.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                      {opp.category}
                    </span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          countdown.urgent
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        <Clock className="h-3 w-3" />
                        {countdown.label}
                      </span>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                        {opp.matchScore}% Match
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {opp.title}
                    </h3>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {opp.organizer} • Deadline: <span className="font-semibold">{opp.deadline}</span>
                    </p>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {opp.summary}
                  </p>

                  <div className="rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-slate-800/50">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      Eligibility:
                    </span>{' '}
                    <span className="text-slate-600 dark:text-slate-300">{opp.eligibility}</span>
                  </div>
                </div>

                <div className="mt-4 space-y-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <div>
                    <button
                      type="button"
                      onClick={() => setWhyOpen((p) => ({ ...p, [opp.id]: !p[opp.id] }))}
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400"
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      Why this?
                    </button>
                    {openWhy && (
                      <p className="mt-1.5 rounded-xl bg-slate-100 p-2.5 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {opp.whyThis}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={opp.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      Official Source
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>

                    <a
                      href={buildGoogleCalendarUrl(opp)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <CalendarPlus className="h-3.5 w-3.5 text-emerald-600" />
                      Add to Google Calendar
                    </a>

                    <button
                      type="button"
                      onClick={() => toggleSave(opp)}
                      className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                        isSaved
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {isSaved ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
                      {isSaved ? 'Saved' : 'Save'}
                    </button>

                    <button
                      type="button"
                      disabled={notifyingId === opp.id}
                      onClick={() => triggerNotifyWebhook(opp)}
                      className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300"
                    >
                      <Bell className="h-3.5 w-3.5" />
                      {notifyingId === opp.id ? 'Sending...' : 'Remind via /api/notify'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* n8n Webhook Integration Card */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <Webhook className="h-4 w-4 text-indigo-600" />
          n8n Reminder Webhook Integration (<code className="text-xs">POST /api/notify</code>)
        </div>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
          Connect an n8n workflow (WhatsApp / Email / Telegram reminders) by pasting your optional n8n webhook URL below, then click <strong>Remind via /api/notify</strong> on any opportunity above.
        </p>

        <input
          type="url"
          value={n8nWebhookUrl}
          onChange={(e) => setN8nWebhookUrl(e.target.value)}
          placeholder="Optional: https://your-n8n-instance/webhook/careeros-reminder"
          className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />

        {notifyResult && (
          <div className="mt-3 rounded-2xl bg-slate-950 p-4 text-slate-100">
            <p className="text-xs font-semibold text-emerald-400">
              ✓ /api/notify response ({notifyResult.status})
            </p>
            <pre className="mt-2 overflow-auto text-[11px] font-mono">
              {JSON.stringify(notifyResult.payload, null, 2)}
            </pre>
          </div>
        )}
      </section>
    </div>
  );
}
