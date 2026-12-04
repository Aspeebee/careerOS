const MS_PER_DAY = 1000 * 60 * 60 * 24;
const REMINDER_WINDOW_DAYS = 30;
const URGENT_DAYS = 14;

/**
 * Returns non-offer applications with deadlines inside the next 30 days, sorted soonest first.
 * @param {Array<object>} [applications=[]] Student's tracked applications
 * @param {number} [nowMs=Date.now()] Current timestamp in ms
 * @param {number} [windowDays=30] Lookahead window in days
 * @returns {Array<object>} Upcoming reminders with daysRemaining and urgent flag
 */
export function getUpcomingReminders(
  applications = [],
  nowMs = Date.now(),
  windowDays = REMINDER_WINDOW_DAYS
) {
  if (!Array.isArray(applications)) return [];

  return applications
    .filter(
      (app) => app && app.status !== 'offer' && typeof app.deadline === 'string' && app.deadline
    )
    .map((app) => {
      const target = new Date(`${app.deadline}T23:59:59`);
      if (Number.isNaN(target.getTime())) return null;
      const daysRemaining = Math.ceil((target.getTime() - nowMs) / MS_PER_DAY);
      if (daysRemaining < 0 || daysRemaining > windowDays) return null;
      return {
        ...app,
        daysRemaining,
        urgent: daysRemaining <= URGENT_DAYS,
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.daysRemaining - b.daysRemaining);
}

/**
 * Builds CareerOS agent suggestions directly from tracked applications.
 * @param {object} [profile={}] Student profile
 * @param {number} [nowMs=Date.now()] Current timestamp in ms
 * @returns {Array<{id: string, title: string, detail: string, ctaTab: string, ctaLabel: string, whyThis: string}>}
 */
export function getTrackerAgentSuggestions(profile = {}, nowMs = Date.now()) {
  const apps = Array.isArray(profile?.applications) ? profile.applications : [];
  const isCollege = profile?.stage === 'college';
  const pathTitle = profile?.chosenPath?.title || 'your target career path';
  const suggestions = [];

  const interviews = apps.filter((a) => a?.status === 'interview');
  if (interviews.length > 0) {
    const first = interviews[0];
    suggestions.push({
      id: 'tracker-interview-prep',
      title: `Practice a 5-Q Mock Interview for ${first.company}`,
      detail: `"${first.role}" is in Interview stage — rehearse how you explain your projects clearly.`,
      ctaTab: 'identity',
      ctaLabel: 'Open Identity Studio',
      whyThis: 'Suggested because you marked this application as Interview.',
    });
  }

  const savedSoon = getUpcomingReminders(
    apps.filter((a) => a?.status === 'saved'),
    nowMs
  );
  if (savedSoon.length > 0) {
    const next = savedSoon[0];
    suggestions.push({
      id: 'tracker-saved-deadline',
      title: `Submit "${next.role}" (${next.company}) — ${next.daysRemaining}d left`,
      detail: `Deadline is ${next.deadline}. Move it to Applied once submitted.`,
      ctaTab: 'applications',
      ctaLabel: 'Open Application Tracker',
      whyThis: `Upcoming Saved deadline within ${REMINDER_WINDOW_DAYS} days.`,
    });
  }

  const applied = apps.filter((a) => a?.status === 'applied');
  if (applied.length > 0) {
    suggestions.push({
      id: 'tracker-applied-proof',
      title: `Strengthen portfolio proof for ${applied[0].company}`,
      detail: `Ship 1 README upgrade or finish a quiz in ${pathTitle} while awaiting shortlisting.`,
      ctaTab: 'learn',
      ctaLabel: 'Open Learn + Build',
      whyThis: `Matches your ${applied.length} active Applied entry(s).`,
    });
  }

  if (suggestions.length === 0) {
    suggestions.push({
      id: 'tracker-starter',
      title: isCollege
        ? `Track 2 internships aligned to ${pathTitle}`
        : `Track 2 fellowships, science grants, or hackathons`,
      detail:
        'Add upcoming programs with deadlines so CareerOS highlights reminders on your Dashboard.',
      ctaTab: 'opportunities',
      ctaLabel: 'Browse Opportunities',
      whyThis: 'No active applications tracked yet.',
    });
  }

  return suggestions;
}

/**
 * Generates profile-derived LinkedIn headline and About draft copy.
 * @param {object} [profile={}] Student profile
 * @returns {{headline: string, about: string}}
 */
export function buildProfileLinkedInSuggestions(profile = {}) {
  const name = profile?.name?.trim() || 'Student Explorer';
  const isCollege = profile?.stage === 'college';
  const pathTitle = profile?.chosenPath?.title || 'STEM & Applied Technology';
  const topSkills = Array.isArray(profile?.skills)
    ? profile.skills
        .slice(0, 3)
        .map((s) => s.name)
        .filter(Boolean)
        .join(', ')
    : 'Python, Problem Solving, Research';

  const headline = isCollege
    ? `${name} | Aspiring ${pathTitle} • Building Projects in ${topSkills}`
    : `${name} | Class 10 Explorer in ${pathTitle} • ${topSkills}`;

  const about = isCollege
    ? `I am an undergraduate learner pursuing ${pathTitle}, focusing on practical skills across ${topSkills}. Through self-driven projects and hackathons, I turn concepts into documented solutions on GitHub while preparing for software and research internships.`
    : `I am ${name}, a Class 10 student passionate about ${pathTitle}. Alongside my school studies, I am developing hands-on skills in ${topSkills} through free learning tracks, small working projects, and Indian student innovation challenges.`;

  return { headline, about };
}

/**
 * Builds a personalized portfolio checklist derived from the student's CareerOS profile.
 * @param {object} [profile={}] Student profile
 * @returns {Array<{id: string, title: string, detail: string, autoDone: boolean}>}
 */
export function buildPortfolioChecklist(profile = {}) {
  const pathTitle = profile?.chosenPath?.title || 'Target Career Path';
  const topSkill = profile?.skills?.[0]?.name || 'Python Basics';
  const isCollege = profile?.stage === 'college';
  const quizDone = Object.keys(profile?.quizScores || {}).length > 0;
  const milestoneDone = (profile?.completedMilestones || []).length > 0;
  const resumeDone = Boolean(profile?.resumeReview);
  const interviewDone = Boolean(profile?.mockInterviewResult);
  const trackedApps = (profile?.applications || []).length > 0;

  return [
    {
      id: 'pf-path-bio',
      title: `Write a crisp LinkedIn headline & bio for ${pathTitle}`,
      detail: `Connect your ${isCollege ? 'degree focus' : 'Class 10/11 subject stream'} and key skills in 3 clear lines.`,
      autoDone: resumeDone,
    },
    {
      id: 'pf-skill-badge',
      title: `Verify "${topSkill}" with a Learn + Build skill quiz`,
      detail: 'Scoring 3/5+ updates your Skill-Gap chart with objective proof.',
      autoDone: quizDone,
    },
    {
      id: 'pf-github-readme',
      title: 'Publish 1 documented mini-project with screenshots & GitHub README',
      detail: `Use the Learn + Build README outline for a clean 60-second showcase.`,
      autoDone: milestoneDone,
    },
    {
      id: 'pf-mock-pitch',
      title: 'Record a 60-second project pitch via the 5-Q Mock Interview',
      detail: 'Practicing Situation → Action → Result sharpens scholarship and internship answers.',
      autoDone: interviewDone,
    },
    {
      id: 'pf-tracker-target',
      title: isCollege
        ? 'Log at least 1 internship/job application with deadline in your tracker'
        : 'Track at least 1 student hackathon, Olympiad, or grant deadline',
      detail: 'Stay ahead of submission dates with Dashboard countdown reminders.',
      autoDone: trackedApps,
    },
  ];
}
