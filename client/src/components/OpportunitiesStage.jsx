import { useEffect, useState } from 'react';
import { AlertTriangle, RefreshCw, Search, Sparkles, Webhook } from 'lucide-react';
import { postJson } from '../utils/api';
import OpportunityCard from './opportunities/OpportunityCard';

const CATEGORIES = ['All', 'Hackathon', 'Internship', 'Scholarship', 'Workshop'];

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
    void Promise.resolve().then(() => fetchOpportunities(category));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, profile.stage]);

  const toggleSave = (opp) => {
    const existing = profile.savedOpportunities || [];
    const exists = existing.some((item) => item.id === opp.id);
    const updated = exists ? existing.filter((item) => item.id !== opp.id) : [...existing, opp];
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
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200">
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              Stage 5 • Opportunity Agent (Google Search Grounding)
            </span>
            <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
              Real Hackathons, Internships, Scholarships & Workshops
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              Tailored for {profile.stage === 'college' ? 'College students' : 'Class 10 students'}{' '}
              in India • Saved: {savedIds.size}
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchOpportunities(category)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Refresh Search
          </button>
        </div>

        <div
          className="mt-4 flex flex-wrap gap-2"
          role="group"
          aria-label="Filter opportunities by category"
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={category === cat}
              onClick={() => setCategory(cat)}
              className={`min-h-[44px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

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
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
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
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div
          role="status"
          aria-label="Searching opportunities"
          className="grid animate-pulse gap-4 md:grid-cols-2"
        >
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-60 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {(data?.opportunities || []).map((opp) => (
            <OpportunityCard
              key={opp.id}
              opp={opp}
              isSaved={savedIds.has(opp.id)}
              openWhy={Boolean(whyOpen[opp.id])}
              notifying={notifyingId === opp.id}
              onToggleWhy={(id) => setWhyOpen((p) => ({ ...p, [id]: !p[id] }))}
              onToggleSave={toggleSave}
              onNotify={triggerNotifyWebhook}
            />
          ))}
        </div>
      )}

      <section className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <Webhook className="h-4 w-4 text-indigo-600" aria-hidden="true" />
          n8n Reminder Webhook Integration (<code className="text-xs">POST /api/notify</code>)
        </h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
          <strong>What it does:</strong> Formats a structured{' '}
          <code className="text-[11px]">careeros.opportunity.reminder</code> JSON payload and POSTs
          it to an external n8n webhook URL if you supply one below.{' '}
          <strong>What it does not do:</strong> Without your own running n8n instance, it only
          returns a local JSON preview (<code className="text-[11px]">queued_locally</code>) and
          does not send WhatsApp, SMS, or email messages by itself.
        </p>

        <label htmlFor="n8n-webhook-input" className="sr-only">
          Optional n8n webhook URL
        </label>
        <input
          id="n8n-webhook-input"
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
            <pre className="mt-2 overflow-auto font-mono text-[11px]">
              {JSON.stringify(notifyResult.payload, null, 2)}
            </pre>
          </div>
        )}
      </section>
    </div>
  );
}
