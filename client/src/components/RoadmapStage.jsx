import { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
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

function ProgressRing({ completed, total }) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
      <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="9"
          className="text-slate-200 dark:text-slate-800"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="url(#roadmapGradient)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-500"
        />
        <defs>
          <linearGradient id="roadmapGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4f46e5" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute text-center">
        <div className="text-xl font-extrabold text-slate-900 dark:text-white">{pct}%</div>
        <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {completed}/{total}
        </div>
      </div>
    </div>
  );
}

export default function RoadmapStage({
  profile,
  onUpdateProfile,
  onAgentStatus,
  onGoDiscover,
}) {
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
      const seededSkills =
        profile.skills?.length > 0 ? profile.skills : rm.coreSkills || [];
      onUpdateProfile({
        ...profile,
        roadmap: rm,
        skills: seededSkills,
      });
      onAgentStatus?.({
        agent: res.meta?.agent || 'Roadmap Agent',
        state: 'done',
        mode: res.meta?.mode,
        message: `Roadmap Agent created your 1-month, 6-month & 2-3 year roadmap`,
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
      generateRoadmap();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.chosenPath?.id]);

  if (!profile.chosenPath) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <Compass className="mx-auto h-10 w-10 text-indigo-500" />
        <h2 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
          Pick a career path first
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          Finish Stage 1 Discovery and choose one of your 3 career matches so Roadmap Agent can map your milestones.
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
      <div className="space-y-4 animate-pulse">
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
      color: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-900',
      items: roadmap?.shortTerm || [],
    },
    {
      key: 'mid',
      label: t.midTermLabel || 'Mid-Term (6 Months)',
      badge: 'Build Proof',
      color: 'text-indigo-700 bg-indigo-50 border-indigo-200 dark:bg-indigo-950/30 dark:text-indigo-300 dark:border-indigo-900',
      items: roadmap?.midTerm || [],
    },
    {
      key: 'long',
      label: t.longTermLabel || 'Long-Term (2–3 Years)',
      badge: 'Launch Career',
      color: 'text-violet-700 bg-violet-50 border-violet-200 dark:bg-violet-950/30 dark:text-violet-300 dark:border-violet-900',
      items: roadmap?.longTerm || [],
    },
  ];

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Header + Progress Ring */}
      {roadmap && (
        <div className="flex flex-col justify-between gap-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
              <Map className="h-3.5 w-3.5" />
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
                onClick={() =>
                  setExpandedWhy((p) => ({ ...p, overview: !p.overview }))
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                {t.whyThisBtn}
                {expandedWhy.overview ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
              {expandedWhy.overview && (
                <p className="mt-2 max-w-2xl rounded-xl bg-slate-100 p-3 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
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
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
          </div>
        </div>
      )}

      {/* 3-Horizon Tickable Milestones */}
      {roadmap && (
        <div className="grid gap-5 lg:grid-cols-3">
          {horizons.map((h) => (
            <div
              key={h.key}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="mb-4 flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {h.label}
                </h3>
                <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${h.color}`}>
                  {h.badge}
                </span>
              </div>

              <div className="space-y-3">
                {h.items.map((m) => {
                  const done = completedIds.has(m.id);
                  const whyOpen = Boolean(expandedWhy[m.id]);

                  return (
                    <div
                      key={m.id}
                      className={`rounded-xl border p-3.5 transition ${
                        done
                          ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/20'
                          : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-800/40'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleMilestone(m.id)}
                        className="flex w-full items-start gap-2.5 text-left"
                      >
                        {done ? (
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                        ) : (
                          <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
                        )}
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span
                              className={`text-sm font-semibold ${
                                done
                                  ? 'line-through text-slate-500 dark:text-slate-400'
                                  : 'text-slate-900 dark:text-white'
                              }`}
                            >
                              {m.title}
                            </span>
                          </div>
                          <span className="mt-0.5 inline-block text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                            {m.timeframe}
                          </span>
                          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                            {m.description}
                          </p>
                          <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                            <BookOpen className="h-3 w-3" />
                            {m.freeResource}
                          </p>
                        </div>
                      </button>

                      <div className="mt-2 pl-7">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedWhy((p) => ({ ...p, [m.id]: !p[m.id] }))
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400"
                        >
                          <HelpCircle className="h-3 w-3" />
                          {t.whyThisBtn}
                          {whyOpen ? (
                            <ChevronUp className="h-3 w-3" />
                          ) : (
                            <ChevronDown className="h-3 w-3" />
                          )}
                        </button>
                        {whyOpen && (
                          <p className="mt-1.5 rounded-lg bg-white p-2 text-xs text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                            {m.whyThis}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Skills + Certifications + 2 Alternative Pathways */}
      {roadmap && (
        <div className="grid gap-5 lg:grid-cols-3">
          {/* Core Skills */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Layers className="h-4 w-4 text-indigo-600" />
              Core Skills to Build
            </div>
            <div className="space-y-3">
              {(roadmap.coreSkills || []).map((sk) => (
                <div key={sk.name} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-800 dark:text-slate-200">{sk.name}</span>
                    <span className="text-slate-500">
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

          {/* Certifications */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Award className="h-4 w-4 text-emerald-600" />
              Recommended Certifications
            </div>
            <div className="space-y-3">
              {(roadmap.certifications || []).map((cert) => (
                <div
                  key={cert.name}
                  className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60"
                >
                  <p className="font-semibold text-slate-900 dark:text-white">{cert.name}</p>
                  <p className="mt-0.5 text-indigo-600 dark:text-indigo-400">
                    {cert.provider} • {cert.cost}
                  </p>
                  <p className="mt-1 text-slate-600 dark:text-slate-300">{cert.whyUseful}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 2 Alternative Pathways */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <GitBranch className="h-4 w-4 text-amber-600" />
              2 Alternative Pathways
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
                    <p className="mt-0.5 font-medium text-amber-800 dark:text-amber-300">
                      {alt.streamOrDegree}
                    </p>
                    <p className="mt-1 text-slate-600 dark:text-slate-300">
                      <Sparkles className="mr-1 inline h-3 w-3 text-amber-500" />
                      {alt.whenToConsider}
                    </p>
                    <button
                      type="button"
                      onClick={() => setExpandedWhy((p) => ({ ...p, [key]: !p[key] }))}
                      className="mt-1.5 inline-flex items-center gap-1 font-medium text-indigo-600 dark:text-indigo-400"
                    >
                      <HelpCircle className="h-3 w-3" />
                      {t.whyThisBtn}
                    </button>
                    {open && (
                      <p className="mt-1.5 rounded-lg bg-white p-2 text-slate-700 dark:bg-slate-900 dark:text-slate-300">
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
