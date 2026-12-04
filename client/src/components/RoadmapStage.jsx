import { useEffect, useState } from 'react';
import {
  Award,
  ChevronDown,
  ChevronUp,
  Compass,
  GitBranch,
  HelpCircle,
  Layers,
  Map,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { postJson } from '../utils/api';
import { UI_TEXT } from '../utils/i18n';
import ProgressRing from './roadmap/ProgressRing';
import RoadmapMilestoneCard from './roadmap/RoadmapMilestoneCard';

export default function RoadmapStage({ profile, onUpdateProfile, onAgentStatus, onGoDiscover }) {
  const t = UI_TEXT[profile.language] || UI_TEXT.English;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [expandedWhy, setExpandedWhy] = useState({});

  const roadmap = profile.roadmap;
  const completedIds = new Set(profile.completedMilestones || []);

  const generateRoadmap = async () => {
    if (!profile.chosenPath) return;
    setLoading(true);
    setError('');
    onAgentStatus?.({
      agent: 'Roadmap Agent',
      state: 'working',
      message: `Roadmap Agent is building your timeline for ${profile.chosenPath.title}...`,
    });
    try {
      const res = await postJson('/agents/roadmap', { profile });
      const rm = res.data;
      const seededSkills = profile.skills?.length > 0 ? profile.skills : rm.coreSkills || [];
      onUpdateProfile({
        ...profile,
        roadmap: rm,
        skills: seededSkills,
      });
      onAgentStatus?.({
        agent: res.meta?.agent || 'Roadmap Agent',
        state: 'done',
        mode: res.meta?.mode,
        message: 'Roadmap Agent created your 1-month, 6-month & 2-3 year roadmap',
      });
    } catch (err) {
      setError(err.message || 'Could not generate roadmap.');
      onAgentStatus?.({ agent: 'Roadmap Agent', state: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile.chosenPath && (!roadmap || roadmap.pathTitle !== profile.chosenPath.title)) {
      void Promise.resolve().then(() => generateRoadmap());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.chosenPath?.id]);

  if (!profile.chosenPath) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <Compass className="mx-auto h-10 w-10 text-indigo-500" aria-hidden="true" />
        <h2 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
          Pick a career path first
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          Finish Stage 1 Discovery and choose one of your 3 career matches so Roadmap Agent can map
          your milestones.
        </p>
        <button
          type="button"
          onClick={onGoDiscover}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Go to Discover
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-32 rounded-3xl bg-slate-200 dark:bg-slate-800" />
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    );
  }

  const toggleMilestone = (id) => {
    const next = new Set(profile.completedMilestones || []);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onUpdateProfile({
      ...profile,
      completedMilestones: Array.from(next),
    });
  };

  const allMilestones = [
    ...(roadmap?.shortTerm || []),
    ...(roadmap?.midTerm || []),
    ...(roadmap?.longTerm || []),
  ];
  const completedCount = allMilestones.filter((m) => completedIds.has(m.id)).length;

  const horizons = [
    {
      key: 'short',
      label: t.shortTermLabel || 'Short-Term (1 Month)',
      badge: 'Start Now',
      color:
        'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200',
      items: roadmap?.shortTerm || [],
    },
    {
      key: 'mid',
      label: t.midTermLabel || 'Mid-Term (6 Months)',
      badge: 'Build Proof',
      color:
        'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/30 dark:text-indigo-200',
      items: roadmap?.midTerm || [],
    },
    {
      key: 'long',
      label: t.longTermLabel || 'Long-Term (2–3 Years)',
      badge: 'Launch Career',
      color:
        'border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-900 dark:bg-violet-950/30 dark:text-violet-200',
      items: roadmap?.longTerm || [],
    },
  ];

  return (
    <div className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200"
        >
          {error}
        </div>
      )}

      {roadmap && (
        <div className="flex flex-col justify-between gap-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200">
              <Map className="h-3.5 w-3.5" aria-hidden="true" />
              Stage 2 • Roadmap Agent
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              {roadmap.pathTitle}
            </h2>
            <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              {roadmap.overview}
            </p>
            <div>
              <button
                type="button"
                aria-expanded={Boolean(expandedWhy.overview)}
                onClick={() => setExpandedWhy((p) => ({ ...p, overview: !p.overview }))}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline dark:text-indigo-300"
              >
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                {t.whyThisBtn}
                {expandedWhy.overview ? (
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
              {expandedWhy.overview && (
                <p className="mt-2 max-w-2xl rounded-xl bg-slate-100 p-3 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {roadmap.whyThisExplanation}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <ProgressRing completed={completedCount} total={allMilestones.length} />
            <button
              type="button"
              onClick={generateRoadmap}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Refresh
            </button>
          </div>
        </div>
      )}

      {roadmap && (
        <div className="grid gap-5 lg:grid-cols-3">
          {horizons.map((h) => (
            <div
              key={h.key}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="mb-4 flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{h.label}</h3>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${h.color}`}
                >
                  {h.badge}
                </span>
              </div>

              <div className="space-y-3">
                {h.items.map((m) => (
                  <RoadmapMilestoneCard
                    key={m.id}
                    milestone={m}
                    done={completedIds.has(m.id)}
                    whyOpen={Boolean(expandedWhy[m.id])}
                    whyLabel={t.whyThisBtn}
                    onToggleMilestone={toggleMilestone}
                    onToggleWhy={(id) => setExpandedWhy((p) => ({ ...p, [id]: !p[id] }))}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {roadmap && (
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Layers className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              Core Skills to Build
            </div>
            <div className="space-y-3">
              {(roadmap.coreSkills || []).map((sk) => (
                <div key={sk.name} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-800 dark:text-slate-200">{sk.name}</span>
                    <span className="text-slate-600 dark:text-slate-300">
                      Lvl {sk.currentLevel} → {sk.targetLevel}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-indigo-500"
                      style={{ width: `${(sk.targetLevel / 5) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Award className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Recommended Certifications
            </div>
            <div className="space-y-3">
              {(roadmap.certifications || []).map((cert) => (
                <div
                  key={cert.name}
                  className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60"
                >
                  <p className="font-semibold text-slate-900 dark:text-white">{cert.name}</p>
                  <p className="mt-0.5 text-indigo-700 dark:text-indigo-300">
                    {cert.provider} • {cert.cost}
                  </p>
                  <p className="mt-1 text-slate-600 dark:text-slate-300">{cert.whyUseful}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <GitBranch className="h-4 w-4 text-amber-600" aria-hidden="true" />2 Alternative
              Pathways
            </div>
            <div className="space-y-3">
              {(roadmap.alternativePathways || []).map((alt, idx) => {
                const key = `alt-${idx}`;
                const open = Boolean(expandedWhy[key]);
                return (
                  <div
                    key={alt.title}
                    className="rounded-xl border border-amber-200/70 bg-amber-50/50 p-3 text-xs dark:border-amber-900/40 dark:bg-amber-950/20"
                  >
                    <p className="font-bold text-slate-900 dark:text-white">{alt.title}</p>
                    <p className="mt-0.5 font-medium text-amber-900 dark:text-amber-200">
                      {alt.streamOrDegree}
                    </p>
                    <p className="mt-1 text-slate-700 dark:text-slate-300">
                      <Sparkles className="mr-1 inline h-3 w-3 text-amber-500" aria-hidden="true" />
                      {alt.whenToConsider}
                    </p>
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setExpandedWhy((p) => ({ ...p, [key]: !p[key] }))}
                      className="mt-1.5 inline-flex items-center gap-1 font-medium text-indigo-700 dark:text-indigo-300"
                    >
                      <HelpCircle className="h-3 w-3" aria-hidden="true" />
                      {t.whyThisBtn}
                    </button>
                    {open && (
                      <p className="mt-1.5 rounded-lg bg-white p-2 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
                        {alt.whyThis}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
