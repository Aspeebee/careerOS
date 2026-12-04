import { formatProfileContext, runStructuredAgent } from '../config/gemini.js';
import { getFallbackRoadmap } from '../data/roadmapFallbacks.js';

const ROADMAP_SYSTEM_INSTRUCTION = `You are the Roadmap Agent inside CareerOS, an academic and career planner for students in India.
Given the student's chosen career path and full profile, create a clear, encouraging, step-by-step roadmap.
Rules:
1. Respond ENTIRELY in the student's selected language (English, Hindi, or Telugu).
2. Break milestones into three horizons:
   - shortTerm: 1 Month (3–4 actionable starter steps doable immediately with free resources)
   - midTerm: 6 Months (3–4 skill + mini-project + exam/portfolio steps)
   - longTerm: 2–3 Years (3–4 degree/stream, entrance exam, internship, or career-launch milestones)
3. Keep advice realistic for India (NCERT, NPTEL, SWAYAM, freeCodeCamp, Khan Academy, JEE/NEET/CUET/EAMCET/IAT/GATE/SIH as relevant to Class 10 vs College).
4. Include free/low-cost certifications, 4-5 core skills (with currentLevel 1-5 and targetLevel 1-5), and exactly 2 alternative pathways in case interests shift.
5. Every milestone and alternative pathway must explain "whyThis" clearly for a 15-year-old.
6. Return ONLY valid JSON matching the schema.`;

const MILESTONE_ITEM_SCHEMA = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    title: { type: 'string' },
    description: { type: 'string' },
    timeframe: { type: 'string' },
    freeResource: { type: 'string' },
    whyThis: { type: 'string' },
  },
  required: ['id', 'title', 'description', 'timeframe', 'freeResource', 'whyThis'],
};

const ROADMAP_SCHEMA = {
  type: 'object',
  properties: {
    pathTitle: { type: 'string' },
    overview: { type: 'string' },
    whyThisExplanation: { type: 'string' },
    shortTerm: { type: 'array', items: MILESTONE_ITEM_SCHEMA },
    midTerm: { type: 'array', items: MILESTONE_ITEM_SCHEMA },
    longTerm: { type: 'array', items: MILESTONE_ITEM_SCHEMA },
    certifications: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          provider: { type: 'string' },
          cost: { type: 'string' },
          whyUseful: { type: 'string' },
        },
        required: ['name', 'provider', 'cost', 'whyUseful'],
      },
    },
    coreSkills: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          currentLevel: { type: 'integer' },
          targetLevel: { type: 'integer' },
          category: { type: 'string' },
        },
        required: ['name', 'currentLevel', 'targetLevel', 'category'],
      },
    },
    alternativePathways: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          streamOrDegree: { type: 'string' },
          whenToConsider: { type: 'string' },
          whyThis: { type: 'string' },
        },
        required: ['title', 'streamOrDegree', 'whenToConsider', 'whyThis'],
      },
    },
  },
  required: [
    'pathTitle',
    'overview',
    'whyThisExplanation',
    'shortTerm',
    'midTerm',
    'longTerm',
    'certifications',
    'coreSkills',
    'alternativePathways',
  ],
};

/**
 * Generates a 3-horizon (1-month, 6-month, 2-3 year) career roadmap with certifications,
 * core skills, and 2 alternative pathways for the student's chosen path.
 * @param {object} profile Full student profile including chosenPath, stage, and language
 * @returns {Promise<{data: object, meta: object}>} Structured roadmap payload and agent metadata
 */
export async function runRoadmapAgent(profile) {
  const prompt = `${formatProfileContext(profile)}

Create a complete, encouraging career roadmap in ${profile?.language || 'English'} for the student's chosen path:
"${profile?.chosenPath?.title || 'Technology & Science Explorer'}"
Include shortTerm (1 month), midTerm (6 months), longTerm (2-3 years) milestones with unique ids (e.g. st-1, mt-1, lt-1), free India-friendly certifications, 4-5 coreSkills with currentLevel and targetLevel (1-5), and 2 alternativePathways.`;

  return runStructuredAgent({
    agentName: 'Roadmap Agent',
    systemInstruction: ROADMAP_SYSTEM_INSTRUCTION,
    prompt,
    schema: ROADMAP_SCHEMA,
    fallbackFactory: () => getFallbackRoadmap(profile),
  });
}
