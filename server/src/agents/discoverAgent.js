import { MAX_ONBOARDING_QUESTIONS } from '../config/constants.js';
import { formatProfileContext, getGeminiFlashModel, runStructuredAgent } from '../config/gemini.js';
import { getFallbackPaths, getFallbackQuestion } from '../data/discoverFallbacks.js';

const DISCOVER_SYSTEM_INSTRUCTION = `You are the Discover Agent inside CareerOS, a warm, encouraging career counsellor for students in India.
Your job is to understand a student's curiosity, strengths, constraints, and learning style, and help them discover realistic, exciting career paths.
Rules:
1. Keep language simple, friendly, and clear enough for a 15-year-old student.
2. Always respond ENTIRELY in the student's selected language (English, Hindi, or Telugu). Use natural, everyday words.
3. Ground advice in the Indian education system:
   - For Class 10 students: explain Class 11-12 streams (MPC, BiPC, MEC, CEC, Humanities, Diploma/ITI), entrance exams (JEE, NEET, CUET, TS/AP EAMCET, CLAT, NATA/UCEED, NDA), and affordable/free resources (NCERT, NPTEL, Khan Academy, Diksha, SWAYAM).
   - For College students: explain degree specialization, internships, open-source/hackathons (SIH, GSoC), competitive exams (GATE, CAT, UPSC, GRE), and entry-level roles in India.
4. Never promise guaranteed jobs, ranks, or salaries. Give realistic Indian salary ranges in INR (LPA).
5. Return ONLY valid JSON matching the requested schema.`;

const QUESTION_SCHEMA = {
  type: 'object',
  properties: {
    questionNumber: { type: 'integer' },
    question: { type: 'string' },
    helperTip: { type: 'string' },
    placeholder: { type: 'string' },
    quickOptions: {
      type: 'array',
      items: { type: 'string' },
    },
    extractedSignal: {
      type: 'string',
      description: 'Short insight learned from the previous answer, or empty string on Q1',
    },
  },
  required: ['questionNumber', 'question', 'helperTip', 'placeholder', 'quickOptions'],
};

const CAREER_PATHS_SCHEMA = {
  type: 'object',
  properties: {
    studentSummary: { type: 'string' },
    detectedInterests: { type: 'array', items: { type: 'string' } },
    detectedStrengths: { type: 'array', items: { type: 'string' } },
    paths: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          tagline: { type: 'string' },
          matchPercent: { type: 'integer' },
          whyFitsYou: { type: 'string' },
          futureScope: { type: 'string' },
          salaryRangeIndia: { type: 'string' },
          emergingAlternative: { type: 'string' },
          streamGuidance: {
            type: 'object',
            properties: {
              recommendedStream: { type: 'string' },
              subjectsToFocus: { type: 'array', items: { type: 'string' } },
              entranceExams: { type: 'array', items: { type: 'string' } },
              studyNotes: { type: 'string' },
            },
            required: ['recommendedStream', 'subjectsToFocus', 'entranceExams', 'studyNotes'],
          },
          starterSkills: { type: 'array', items: { type: 'string' } },
          whyThisExplanation: { type: 'string' },
        },
        required: [
          'id',
          'title',
          'tagline',
          'matchPercent',
          'whyFitsYou',
          'futureScope',
          'salaryRangeIndia',
          'emergingAlternative',
          'streamGuidance',
          'starterSkills',
          'whyThisExplanation',
        ],
      },
    },
  },
  required: ['studentSummary', 'detectedInterests', 'detectedStrengths', 'paths'],
};

/**
 * Generates the next adaptive discovery question (1 through 10) personalized to prior answers.
 * @param {object} profile Student profile containing stage and language
 * @param {Array<object>} [qaHistory=[]] Previously answered discovery questions
 * @returns {Promise<{data: object, meta: object}>} Structured question payload and agent metadata
 */
export async function runDiscoverQuestion(profile, qaHistory = []) {
  const qNum = Math.min(MAX_ONBOARDING_QUESTIONS, qaHistory.length + 1);
  const prompt = `${formatProfileContext(profile)}

PREVIOUS Q&A HISTORY (${qaHistory.length} answered so far):
${JSON.stringify(qaHistory, null, 2)}

Generate adaptive Question #${qNum} of ${MAX_ONBOARDING_QUESTIONS} in ${profile?.language || 'English'}.
Make it build naturally on their previous answers and appropriate for a ${profile?.stage === 'college' ? 'college student' : 'Class 10 student in India'}.
Include 4 short, clickable quickOptions so answering is super easy on mobile.`;

  return runStructuredAgent({
    agentName: 'Discover Agent',
    systemInstruction: DISCOVER_SYSTEM_INSTRUCTION,
    prompt,
    schema: QUESTION_SCHEMA,
    model: getGeminiFlashModel(),
    fallbackFactory: () => getFallbackQuestion(profile, qaHistory),
  });
}

/**
 * Synthesizes 3 India-relevant career path recommendations from the completed discovery Q&A.
 * @param {object} profile Student profile containing stage and language
 * @param {Array<object>} [qaHistory=[]] Completed 10-question discovery answers
 * @returns {Promise<{data: object, meta: object}>} Career path recommendations and agent metadata
 */
export async function runDiscoverPaths(profile, qaHistory = []) {
  const prompt = `${formatProfileContext(profile)}

COMPLETE ${MAX_ONBOARDING_QUESTIONS}-QUESTION DISCOVERY ANSWERS:
${JSON.stringify(qaHistory, null, 2)}

Recommend exactly 3 distinct, realistic career paths in India tailored to this student in ${profile?.language || 'English'}.
For Class 10 students, include clear Class 11-12 stream guidance (MPC / BiPC / MEC / CEC / Diploma) and entrance exams (JEE, NEET, CUET, EAMCET, IISER IAT, UCEED, etc.).
For College students, include specialization, upskilling, and exam/placement guidance.
Make matchPercent realistic (e.g., 94, 88, 82) and include a creative emergingAlternative and clear whyThisExplanation for each path.`;

  return runStructuredAgent({
    agentName: 'Discover Agent',
    systemInstruction: DISCOVER_SYSTEM_INSTRUCTION,
    prompt,
    schema: CAREER_PATHS_SCHEMA,
    fallbackFactory: () => getFallbackPaths(profile, qaHistory),
  });
}
