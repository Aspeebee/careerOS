export const STORAGE_KEY = 'careeros_student_profile_v1';
export const SYNC_DEBOUNCE_MS = 350;

export const HTML_LANG_MAP = {
  English: 'en',
  Hindi: 'hi',
  Telugu: 'te',
};

export const PAGE_HEADING_BY_TAB = {
  landing: 'CareerOS Overview',
  dashboard: 'Your CareerOS Dashboard',
  discover: 'Stage 1: Career Discovery',
  roadmap: 'Stage 2: Career Roadmap',
  learn: 'Stage 3: Learn & Build Lab',
  opportunities: 'Stage 4: Grounded Opportunities',
  identity: 'Stage 5: Professional Identity Studio',
  applications: 'Stage 6: Internships & Jobs Tracker',
};

/**
 * Generates a browser-safe random student profile identifier.
 * @returns {string} UUID or timestamp fallback ID
 */
export function generateProfileId() {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return `student-${Date.now()}`;
}

/**
 * Returns a clean empty student profile state object.
 * @returns {object} Initial student profile
 */
export function createDefaultProfile() {
  return {
    id: generateProfileId(),
    name: '',
    stage: 'class10',
    language: 'English',
    qaHistory: [],
    interests: [],
    strengths: [],
    studentSummary: '',
    discoveredPaths: [],
    chosenPath: null,
    roadmap: null,
    weeklyPlan: null,
    weeklyProgressNotes: [],
    skills: [],
    quizScores: {},
    completedMilestones: [],
    savedOpportunities: [],
    applications: [],
    portfolioChecklistChecked: {},
  };
}
