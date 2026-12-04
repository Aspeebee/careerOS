import { formatProfileContext, getGeminiFlashModel, runStructuredAgent } from '../config/gemini.js';
import { getFallbackSevenDayPlan } from '../data/learnPlanFallbacks.js';
import { getFallbackQuiz } from '../data/learnQuizFallbacks.js';
import { getFallbackProjects } from '../data/learnProjectFallbacks.js';

const LEARN_SYSTEM_INSTRUCTION = `You are the Learn Agent inside CareerOS, a practical skill mentor for students in India.
Rules:
1. Respond ENTIRELY in the student's selected language (English, Hindi, or Telugu).
2. Recommend ONLY free, accessible Indian & global learning resources (NPTEL, SWAYAM, NCERT, Diksha, Khan Academy, freeCodeCamp, CS50, Google Colab, Kaggle, Figma Free).
3. Keep instructions clear and encouraging for a 15-year-old or college beginner.
4. Return ONLY valid JSON matching the requested schema.`;

const SEVEN_DAY_SCHEMA = {
  type: 'object',
  properties: {
    skillName: { type: 'string' },
    whyThisExplanation: { type: 'string' },
    sevenDayPlan: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          day: { type: 'integer' },
          topic: { type: 'string' },
          activity: { type: 'string' },
          duration: { type: 'string' },
          freeResource: { type: 'string' },
          whyThis: { type: 'string' },
        },
        required: ['day', 'topic', 'activity', 'duration', 'freeResource', 'whyThis'],
      },
    },
  },
  required: ['skillName', 'whyThisExplanation', 'sevenDayPlan'],
};

const QUIZ_SCHEMA = {
  type: 'object',
  properties: {
    skillName: { type: 'string' },
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          question: { type: 'string' },
          options: { type: 'array', items: { type: 'string' } },
          correctIndex: { type: 'integer' },
          explanation: { type: 'string' },
        },
        required: ['id', 'question', 'options', 'correctIndex', 'explanation'],
      },
    },
  },
  required: ['skillName', 'questions'],
};

const PROJECTS_SCHEMA = {
  type: 'object',
  properties: {
    whyThisExplanation: { type: 'string' },
    projects: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          difficulty: { type: 'string' },
          summary: { type: 'string' },
          techStack: { type: 'array', items: { type: 'string' } },
          steps: { type: 'array', items: { type: 'string' } },
          readmeOutline: { type: 'string' },
          whyThis: { type: 'string' },
        },
        required: [
          'id',
          'title',
          'difficulty',
          'summary',
          'techStack',
          'steps',
          'readmeOutline',
          'whyThis',
        ],
      },
    },
  },
  required: ['whyThisExplanation', 'projects'],
};

/**
 * Generates a 7-day learning plan with free Indian/global resources for a target skill.
 * @param {object} profile Student profile
 * @param {string} [skillName] Skill to build the 7-day schedule around
 * @returns {Promise<{data: object, meta: object}>} Structured 7-day learning plan
 */
export async function runLearnPlan(profile, skillName) {
  const prompt = `${formatProfileContext(profile)}

Create a practical 7-day learning plan in ${profile?.language || 'English'} for skill: "${
    skillName || profile?.skills?.[0]?.name || 'Python Basics'
  }".
Every day must include topic, activity, duration (20-45 mins), a FREE India-accessible resource, and whyThis.`;

  return runStructuredAgent({
    agentName: 'Learn Agent',
    systemInstruction: LEARN_SYSTEM_INSTRUCTION,
    prompt,
    schema: SEVEN_DAY_SCHEMA,
    fallbackFactory: () => getFallbackSevenDayPlan(profile, skillName),
  });
}

/**
 * Generates a 5-question multiple-choice quiz to benchmark and level up a student's skill.
 * @param {object} profile Student profile
 * @param {string} [skillName] Skill being assessed
 * @returns {Promise<{data: object, meta: object}>} Structured 5-question quiz
 */
export async function runLearnQuiz(profile, skillName) {
  const prompt = `${formatProfileContext(profile)}

Create a 5-question multiple-choice quiz in ${profile?.language || 'English'} to test the student's practical understanding of "${
    skillName || profile?.skills?.[0]?.name || 'Python Basics'
  }" at a ${profile?.stage === 'college' ? 'college beginner/intermediate' : 'Class 10–11'} level.
Each question must have 4 options, correctIndex (0-3), and a friendly explanation.`;

  return runStructuredAgent({
    agentName: 'Learn Agent',
    systemInstruction: LEARN_SYSTEM_INSTRUCTION,
    prompt,
    schema: QUIZ_SCHEMA,
    model: getGeminiFlashModel(),
    fallbackFactory: () => getFallbackQuiz(profile, skillName),
  });
}

/**
 * Recommends 3 level-matched portfolio projects with step plans, tech stacks, and README outlines.
 * @param {object} profile Student profile including skills, chosenPath, and stage
 * @returns {Promise<{data: object, meta: object}>} Structured project ideas payload
 */
export async function runLearnProjects(profile) {
  const prompt = `${formatProfileContext(profile)}

Recommend 3 hands-on portfolio projects matched to this student's chosen path, skills, and level in ${
    profile?.language || 'English'
  }.
Each project must have difficulty, summary, techStack, 5 step-by-step build instructions, a complete GitHub README.md markdown outline, and whyThis.`;

  return runStructuredAgent({
    agentName: 'Learn Agent',
    systemInstruction: LEARN_SYSTEM_INSTRUCTION,
    prompt,
    schema: PROJECTS_SCHEMA,
    fallbackFactory: () => getFallbackProjects(profile),
  });
}
