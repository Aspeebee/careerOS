export {
  validateAgentBody,
  validateChatRequest,
  validateInterviewEvalRequest,
  validateNotifyPayload,
  validateProfileId,
} from './validators.js';

/**
 * Allowed MIME types for uploaded student resume files.
 * @type {Set<string>}
 */
export const ALLOWED_RESUME_MIMES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'text/plain',
]);

/**
 * Computes roadmap completion counts and rounded percentage across all 3 horizons.
 * @param {object|null} roadmap Generated roadmap object containing shortTerm, midTerm, longTerm arrays
 * @param {Array<string>} [completedMilestones=[]] IDs of completed milestones
 * @returns {{completed: number, total: number, percent: number}} Completion summary
 */
export function computeRoadmapProgress(roadmap, completedMilestones = []) {
  if (!roadmap || typeof roadmap !== 'object') {
    return { completed: 0, total: 0, percent: 0 };
  }

  const allMilestones = [
    ...(Array.isArray(roadmap.shortTerm) ? roadmap.shortTerm : []),
    ...(Array.isArray(roadmap.midTerm) ? roadmap.midTerm : []),
    ...(Array.isArray(roadmap.longTerm) ? roadmap.longTerm : []),
  ];

  const validIds = new Set(allMilestones.map((m) => m?.id).filter(Boolean));
  const completedSet = new Set(
    (Array.isArray(completedMilestones) ? completedMilestones : []).filter((id) => validIds.has(id))
  );

  const total = validIds.size;
  const completed = completedSet.size;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return { completed, total, percent };
}

/**
 * Determines the student's single highest-impact Next Best Step from their current profile progress.
 * @param {object} [profile={}] Full student profile state
 * @returns {{title: string, description: string, ctaTab: string, ctaLabel: string, whyThis: string}}
 */
export function computeNextBestStep(profile = {}) {
  const chosenPath = profile?.chosenPath;
  const completedMilestones = Array.isArray(profile?.completedMilestones)
    ? profile.completedMilestones
    : [];
  const quizScores =
    profile?.quizScores && typeof profile.quizScores === 'object' ? profile.quizScores : {};
  const savedOpportunities = Array.isArray(profile?.savedOpportunities)
    ? profile.savedOpportunities
    : [];
  const hasIdentity = Boolean(profile?.resumeReview || profile?.mockInterviewResult);

  if (!chosenPath?.title) {
    return {
      title: 'Complete your 10-question Career Discovery',
      description:
        'Answer 10 quick questions (by typing or voice) to unlock 3 tailored Indian career paths.',
      ctaTab: 'discover',
      ctaLabel: 'Start Discovery',
      whyThis:
        'CareerOS personalizes every roadmap, skill plan, and opportunity once you pick a path.',
    };
  }

  if (completedMilestones.length === 0) {
    return {
      title: 'Tick your first Roadmap milestone today',
      description: `Start with a 20-minute Week 1 task for ${chosenPath.title} and mark it complete.`,
      ctaTab: 'roadmap',
      ctaLabel: 'Open Roadmap',
      whyThis:
        'Completing 1 small milestone builds immediate confidence and updates your CareerOS tracker.',
    };
  }

  if (Object.keys(quizScores).length === 0) {
    return {
      title: 'Sharpen your #1 skill gap with a quick AI quiz',
      description: 'Test your current level and get a 7-day free-resource study plan.',
      ctaTab: 'learn',
      ctaLabel: 'Open Learn + Build',
      whyThis: `You already completed ${completedMilestones.length} milestone(s)—measuring skills now unlocks targeted projects.`,
    };
  }

  if (savedOpportunities.length === 0) {
    return {
      title: 'Save 1 upcoming hackathon, scholarship, or workshop',
      description: 'Explore live deadlines tailored to your stage and add one to Google Calendar.',
      ctaTab: 'opportunities',
      ctaLabel: 'Find Opportunities',
      whyThis:
        'Your skills are growing—bookmarking a real deadline turns learning into real-world proof.',
    };
  }

  if (!hasIdentity) {
    return {
      title: 'Review your resume or try a 5-question Mock Interview',
      description: 'Get instant Identity Agent feedback tailored to your chosen career path.',
      ctaTab: 'identity',
      ctaLabel: 'Open Identity Studio',
      whyThis:
        'Practicing how you explain your projects prepares you for scholarships and internships.',
    };
  }

  return {
    title: 'Log your Weekly Check-in & level up next week',
    description: `All 6 CareerOS stages are active for ${chosenPath.title}. Share what you shipped this week to adapt your plan.`,
    ctaTab: 'dashboard',
    ctaLabel: 'Update Weekly Plan',
    whyThis: 'Consistent weekly reflection keeps your momentum steady without burnout.',
  };
}

/**
 * Generates or adapts a weekly action plan (learning, project, opportunity) from check-in progress.
 * @param {object} [profile={}] Full student profile state
 * @param {string} [checkInNote=''] Student reflection triggering adaptation to next week
 * @returns {object} Weekly action plan payload
 */
export function adaptWeeklyPlan(profile = {}, checkInNote = '') {
  const trimmedNote = String(checkInNote || '').trim();
  const prevPlan = profile?.weeklyPlan || null;
  const prevWeek = Number(prevPlan?.weekNumber) || 0;
  const weekNumber = trimmedNote ? prevWeek + 1 : Math.max(1, prevWeek || 1);

  const prevTasks = Array.isArray(prevPlan?.tasks) ? prevPlan.tasks : [];
  const completedTaskCount = prevTasks.filter((t) => Boolean(t?.completed)).length;

  const pathTitle = profile?.chosenPath?.title || 'Your Chosen Career Path';
  const isCollege = profile?.stage === 'college';
  const completedCount = (profile?.completedMilestones || []).length;
  const lang = profile?.language || 'English';

  const adapted = trimmedNote
    ? `Adapted for Week ${weekNumber} after your check-in ("${trimmedNote.slice(0, 80)}") with ${completedTaskCount}/${prevTasks.length || 0} tasks done last week.`
    : `Week ${weekNumber} Starter Plan tuned for ${pathTitle} (${completedCount} roadmap milestones completed).`;

  const themeByLang = {
    English: trimmedNote
      ? `Week ${weekNumber}: Steady Progress & Hands-On Proof`
      : `Week ${weekNumber}: Build Foundation & First Small Win`,
    Hindi: `सप्ताह ${weekNumber}: मज़बूत नींव और पहला प्रैक्टिकल प्रोजेक्ट`,
    Telugu: `వారం ${weekNumber}: బలమైన పునాది & మొదటి ప్రాక్టికల్ విజయం`,
  };

  const upcomingReminders = getUpcomingApplicationReminders(profile?.applications);
  const nextTracked = upcomingReminders[0];

  return {
    weekNumber,
    focusTheme: themeByLang[lang] || themeByLang.English,
    adaptationNote: adapted,
    nextBestStep: computeNextBestStep(profile),
    tasks: [
      {
        id: `wk${weekNumber}-learn-1`,
        category: 'learning',
        title: isCollege
          ? `Complete 3 practice exercises in ${profile?.skills?.[0]?.name || 'Python & Core Concepts'}`
          : `Watch 2 free NCERT / Khan Academy / CS50P lessons on ${profile?.skills?.[0]?.name || 'Core Foundations'}`,
        duration: '2 hrs total',
        resource: 'Khan Academy / CS50P / NCERT (Free)',
        whyThis: 'Short, focused study sessions prevent burnout alongside school/college classes.',
      },
      {
        id: `wk${weekNumber}-proj-1`,
        category: 'project',
        title: trimmedNote
          ? 'Add 1 working feature or README improvement to your mini-project'
          : `Create a tiny starter script or case-study note for ${pathTitle}`,
        duration: '1.5 hrs',
        resource: 'Google Colab / GitHub (Free)',
        whyThis: 'Hands-on building turns theory into real portfolio evidence.',
      },
      {
        id: `wk${weekNumber}-opp-1`,
        category: 'opportunity',
        title: nextTracked
          ? `Submit or prepare "${nextTracked.role}" at ${nextTracked.company} (${nextTracked.daysRemaining}d left)`
          : isCollege
            ? 'Bookmark 2 student hackathons or startup internships closing this month'
            : 'Explore 1 beginner science/coding challenge (ATL / INSPIRE / Unstop)',
        duration: '30 mins',
        resource: nextTracked
          ? 'CareerOS Internships & Jobs Tracker'
          : 'CareerOS Opportunities Tab',
        whyThis: nextTracked
          ? `Upcoming ${nextTracked.status} deadline on ${nextTracked.deadline} in your tracker.`
          : 'Seeing real deadlines early helps you plan without last-minute panic.',
      },
    ],
    suggestionForApproval: {
      id: `prop-wk${weekNumber}`,
      title: isCollege
        ? 'Add "GitHub Portfolio README" as a weekly focus block'
        : 'Dedicate 45 mins every Sunday to exploring entrance exam sample questions',
      detail: isCollege
        ? 'Spending 45 mins polishing one project README improves internship shortlisting.'
        : 'Light, stress-free exposure to CUET / EAMCET / IAT style questions builds early familiarity.',
      impactArea: 'Weekly Schedule',
      whyThis: `Suggested based on your ${isCollege ? 'college' : 'Class 10'} stage and current progress (${completedCount} milestones done).`,
    },
  };
}

const MS_PER_DAY = 1000 * 60 * 60 * 24;
const DEFAULT_REMINDER_WINDOW_DAYS = 30;
const URGENT_REMINDER_DAYS = 14;

/**
 * Computes upcoming internship/job/fellowship application deadline reminders from the student's tracker.
 * @param {Array<object>} [applications=[]] Tracked applications array
 * @param {number} [nowMs=Date.now()] Current epoch milliseconds (injectable for deterministic tests)
 * @param {number} [windowDays=DEFAULT_REMINDER_WINDOW_DAYS] Lookahead window in days
 * @returns {Array<object>} Non-offer applications due within windowDays, sorted soonest first
 */
export function getUpcomingApplicationReminders(
  applications = [],
  nowMs = Date.now(),
  windowDays = DEFAULT_REMINDER_WINDOW_DAYS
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
        urgent: daysRemaining <= URGENT_REMINDER_DAYS,
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.daysRemaining - b.daysRemaining);
}

/**
 * Generates contextual agent recommendations based on the student's tracked applications.
 * @param {object} [profile={}] Full student profile state
 * @param {number} [nowMs=Date.now()] Current epoch milliseconds
 * @returns {Array<{id: string, title: string, detail: string, ctaTab: string, ctaLabel: string, whyThis: string}>}
 */
export function buildTrackerSuggestions(profile = {}, nowMs = Date.now()) {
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
      detail: `You have "${first.role}" in Interview stage — rehearse 1-minute project stories before talking to mentors or panels.`,
      ctaTab: 'identity',
      ctaLabel: 'Open Identity Studio',
      whyThis: 'Generated directly from your active Interview-status entry in Internships & Jobs.',
    });
  }

  const savedUpcoming = getUpcomingApplicationReminders(
    apps.filter((a) => a?.status === 'saved'),
    nowMs
  );
  if (savedUpcoming.length > 0) {
    const urgentItem = savedUpcoming[0];
    suggestions.push({
      id: 'tracker-saved-deadline',
      title: `Move "${urgentItem.role}" (${urgentItem.company}) from Saved → Applied`,
      detail: `Deadline is ${urgentItem.deadline} (${urgentItem.daysRemaining} day(s) left). Review your checklist and submit early.`,
      ctaTab: 'applications',
      ctaLabel: 'Review Application',
      whyThis: `Tracked deadline on ${urgentItem.deadline} is approaching soon.`,
    });
  }

  const appliedItems = apps.filter((a) => a?.status === 'applied');
  if (appliedItems.length > 0) {
    const latest = appliedItems[0];
    suggestions.push({
      id: 'tracker-applied-proof',
      title: `Polish portfolio proof while awaiting ${latest.company}`,
      detail: `Strengthen 1 README or skill quiz for ${pathTitle} so your GitHub/profile stands out during shortlisting.`,
      ctaTab: 'learn',
      ctaLabel: 'Open Learn + Build',
      whyThis: `You currently have ${appliedItems.length} submitted application(s) under review.`,
    });
  }

  if (suggestions.length === 0) {
    suggestions.push({
      id: 'tracker-starter',
      title: isCollege
        ? `Track 2 internships or trainee roles aligned to ${pathTitle}`
        : `Track 2 student fellowships, Olympiads, or youth innovation programs`,
      detail:
        'Start saving target programs with deadlines here so CareerOS can nudge you before submission windows close.',
      ctaTab: 'opportunities',
      ctaLabel: 'Browse Opportunities',
      whyThis:
        'Your Internships & Jobs tracker is empty—adding targets unlocks deadline reminders.',
    });
  }

  return suggestions;
}
