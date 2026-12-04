import { MAX_CHAT_MESSAGE_CHARS, MAX_PROFILE_ID_LENGTH } from '../config/constants.js';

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
        title: isCollege
          ? 'Bookmark 2 student hackathons or startup internships closing this month'
          : 'Explore 1 beginner science/coding challenge (ATL / INSPIRE / Unstop)',
        duration: '30 mins',
        resource: 'CareerOS Opportunities Tab',
        whyThis: 'Seeing real deadlines early helps you plan without last-minute panic.',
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

/**
 * Validates that a profile ID is safe for storage lookups and free of path traversal characters.
 * @param {unknown} id Candidate profile identifier
 * @returns {{valid: boolean, value?: string, error?: string}} Validation outcome
 */
export function validateProfileId(id) {
  if (typeof id !== 'string') {
    return { valid: false, error: 'Profile id must be a string.' };
  }
  const trimmed = id.trim();
  if (!trimmed || trimmed.length > MAX_PROFILE_ID_LENGTH || !/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
    return {
      valid: false,
      error: `Profile id must be 1–${MAX_PROFILE_ID_LENGTH} alphanumeric, hyphen, or underscore characters.`,
    };
  }
  return { valid: true, value: trimmed };
}

/**
 * Validates incoming AI Career Agent chat stream payloads.
 * @param {object} [body={}] Request payload
 * @returns {{valid: boolean, message?: string, error?: string}} Validation outcome
 */
export function validateChatRequest(body = {}) {
  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  if (!message) {
    return { valid: false, error: 'Please type a message.' };
  }
  if (message.length > MAX_CHAT_MESSAGE_CHARS) {
    return {
      valid: false,
      error: `Message must be ${MAX_CHAT_MESSAGE_CHARS} characters or fewer.`,
    };
  }
  if (body?.history !== undefined && !Array.isArray(body.history)) {
    return { valid: false, error: 'history must be an array.' };
  }
  return { valid: true, message };
}

/**
 * Validates webhook notification payloads sent to POST /api/notify.
 * @param {object} [body={}] Request payload
 * @returns {{valid: boolean, value?: object, error?: string}} Validation outcome
 */
export function validateNotifyPayload(body = {}) {
  const opportunityTitle =
    typeof body?.opportunityTitle === 'string' ? body.opportunityTitle.trim() : '';
  const deadline = typeof body?.deadline === 'string' ? body.deadline.trim() : '';
  const webhookUrl = typeof body?.webhookUrl === 'string' ? body.webhookUrl.trim() : '';

  if (!opportunityTitle || !deadline) {
    return { valid: false, error: 'opportunityTitle and deadline are required.' };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
    return { valid: false, error: 'deadline must use YYYY-MM-DD format.' };
  }
  if (webhookUrl && !/^https?:\/\/.+/i.test(webhookUrl)) {
    return { valid: false, error: 'webhookUrl must start with http:// or https://.' };
  }
  return {
    valid: true,
    value: {
      studentName:
        typeof body?.studentName === 'string' && body.studentName.trim()
          ? body.studentName.trim()
          : 'Student',
      channel:
        typeof body?.channel === 'string' && body.channel.trim()
          ? body.channel.trim()
          : 'n8n-whatsapp',
      opportunityId: typeof body?.opportunityId === 'string' ? body.opportunityId.trim() : '',
      opportunityTitle,
      deadline,
      sourceUrl: typeof body?.sourceUrl === 'string' ? body.sourceUrl.trim() : '',
      reminderNote: typeof body?.reminderNote === 'string' ? body.reminderNote.trim() : '',
      webhookUrl,
    },
  };
}

/**
 * Validates generic specialist agent request bodies containing a student profile object.
 * @param {unknown} body Raw Express req.body
 * @param {object} [options={}] Optional field requirements
 * @param {boolean} [options.requireQaHistory=false] Require non-empty qaHistory array
 * @param {boolean} [options.requireSkillName=false] Require non-empty skillName string
 * @returns {{valid: boolean, profile?: object, error?: string}} Validation outcome
 */
export function validateAgentBody(
  body,
  { requireQaHistory = false, requireSkillName = false } = {}
) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, error: 'Request body must be a JSON object.' };
  }
  const { profile, qaHistory, skillName } = body;
  if (!profile || typeof profile !== 'object' || Array.isArray(profile)) {
    return { valid: false, error: 'profile object is required.' };
  }
  if (qaHistory !== undefined && !Array.isArray(qaHistory)) {
    return { valid: false, error: 'qaHistory must be an array.' };
  }
  if (requireQaHistory && (!Array.isArray(qaHistory) || qaHistory.length === 0)) {
    return { valid: false, error: 'qaHistory must be a non-empty array.' };
  }
  if (requireSkillName && (typeof skillName !== 'string' || !skillName.trim())) {
    return { valid: false, error: 'skillName must be a non-empty string.' };
  }
  return { valid: true, profile };
}

/**
 * Validates mock interview evaluation requests containing a non-empty qaList array.
 * @param {object} [body={}] Request payload
 * @returns {{valid: boolean, qaList?: Array<object>, error?: string}} Validation outcome
 */
export function validateInterviewEvalRequest(body = {}) {
  const qaList = body?.qaList;
  if (!Array.isArray(qaList) || qaList.length === 0) {
    return { valid: false, error: 'qaList must be a non-empty array of answers.' };
  }
  const invalidItem = qaList.find(
    (item) => !item || typeof item.question !== 'string' || !item.question.trim()
  );
  if (invalidItem) {
    return { valid: false, error: 'Each item in qaList must include a question.' };
  }
  return { valid: true, qaList };
}
