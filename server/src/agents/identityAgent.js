import { MAX_RESUME_TEXT_CHARS } from '../config/constants.js';
import { formatProfileContext, runStructuredAgent } from '../config/gemini.js';
import {
  getFallbackInterviewEvaluation,
  getFallbackInterviewQuestions,
  getFallbackResumeAnalysis,
} from '../data/identityFallbacks.js';

const IDENTITY_SYSTEM_INSTRUCTION = `You are the Identity Agent inside CareerOS, a friendly resume, portfolio, and mock-interview coach for students in India.
Rules:
1. Respond ENTIRELY in the student's selected language (English, Hindi, or Telugu).
2. Be encouraging and practical—for a Class 10 student, value school projects, Olympiads, coding exercises, science fairs, and volunteering (never expect corporate work history!). For a college student, evaluate projects, skills, internships, GitHub links, and clarity.
3. Tailor every suggestion specifically to the student's chosenPath and skills.
4. Return ONLY valid JSON matching the requested schema.`;

const RESUME_SCHEMA = {
  type: 'object',
  properties: {
    overallScore: { type: 'integer' },
    headlineSuggestion: { type: 'string' },
    linkedinAboutSuggestion: { type: 'string' },
    strengths: { type: 'array', items: { type: 'string' } },
    gaps: { type: 'array', items: { type: 'string' } },
    tailoredSuggestions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          area: { type: 'string' },
          suggestion: { type: 'string' },
          whyThis: { type: 'string' },
        },
        required: ['area', 'suggestion', 'whyThis'],
      },
    },
    whyThisExplanation: { type: 'string' },
  },
  required: [
    'overallScore',
    'headlineSuggestion',
    'linkedinAboutSuggestion',
    'strengths',
    'gaps',
    'tailoredSuggestions',
    'whyThisExplanation',
  ],
};

const INTERVIEW_QUESTIONS_SCHEMA = {
  type: 'object',
  properties: {
    interviewContext: { type: 'string' },
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          category: { type: 'string' },
          question: { type: 'string' },
          whatGoodLooksLike: { type: 'string' },
        },
        required: ['id', 'category', 'question', 'whatGoodLooksLike'],
      },
    },
  },
  required: ['interviewContext', 'questions'],
};

const INTERVIEW_EVAL_SCHEMA = {
  type: 'object',
  properties: {
    overallScore: { type: 'integer' },
    readinessBadge: { type: 'string' },
    summaryFeedback: { type: 'string' },
    whyThisExplanation: { type: 'string' },
    perQuestionFeedback: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          question: { type: 'string' },
          score: { type: 'integer' },
          whatWorked: { type: 'string' },
          howToImprove: { type: 'string' },
          sampleBetterAnswer: { type: 'string' },
        },
        required: ['id', 'question', 'score', 'whatWorked', 'howToImprove', 'sampleBetterAnswer'],
      },
    },
  },
  required: [
    'overallScore',
    'readinessBadge',
    'summaryFeedback',
    'whyThisExplanation',
    'perQuestionFeedback',
  ],
};

/**
 * Analyzes an uploaded PDF/image/text resume or pasted student bio using Gemini multimodal inputs.
 * @param {object} params Analysis request parameters
 * @param {object} params.profile Student profile
 * @param {Express.Multer.File} [params.file] Uploaded resume file buffer and MIME type
 * @param {string} [params.pastedText] Optional pasted resume or bio text
 * @returns {Promise<{data: object, meta: object}>} Structured resume strengths, gaps, and suggestions
 */
export async function runResumeAnalysis({ profile, file, pastedText }) {
  const textPrompt = `${formatProfileContext(profile)}

Analyze the attached resume/profile (or text below) for this student targeting "${
    profile?.chosenPath?.title || 'STEM & Tech'
  }" in ${profile?.language || 'English'}.
${pastedText ? `\nPASTED RESUME / PROFILE TEXT:\n${pastedText}\n` : ''}
Provide overallScore (0-100), headlineSuggestion (a crisp LinkedIn headline), linkedinAboutSuggestion (a 3-4 sentence first-person LinkedIn "About" bio aligned to their stage and skills), 3 strengths, 3 gaps, 3 tailoredSuggestions with whyThis, and whyThisExplanation.`;

  let inputPayload = textPrompt;

  if (file?.buffer && file?.mimetype) {
    const mime = file.mimetype.toLowerCase();
    if (mime === 'text/plain') {
      const txt = file.buffer.toString('utf8').slice(0, MAX_RESUME_TEXT_CHARS);
      inputPayload = `${textPrompt}\n\nUPLOADED RESUME TEXT (${file.originalname}):\n${txt}`;
    } else if (mime === 'application/pdf') {
      inputPayload = [
        { type: 'text', text: textPrompt },
        {
          type: 'document',
          data: file.buffer.toString('base64'),
          mime_type: 'application/pdf',
        },
      ];
    } else if (mime.startsWith('image/')) {
      inputPayload = [
        { type: 'text', text: textPrompt },
        {
          type: 'image',
          data: file.buffer.toString('base64'),
          mime_type: mime,
        },
      ];
    }
  }

  return runStructuredAgent({
    agentName: 'Identity Agent',
    systemInstruction: IDENTITY_SYSTEM_INSTRUCTION,
    prompt: inputPayload,
    schema: RESUME_SCHEMA,
    useCache: !file?.buffer,
    fallbackFactory: () => getFallbackResumeAnalysis(profile, file?.originalname || '', pastedText),
  });
}

/**
 * Generates 5 mock interview questions tailored to the student's chosen path and stage.
 * @param {object} profile Student profile
 * @returns {Promise<{data: object, meta: object}>} 5 mock interview questions with guidance tips
 */
export async function runMockInterviewStart(profile) {
  const prompt = `${formatProfileContext(profile)}

Generate 5 supportive, realistic mock interview questions in ${
    profile?.language || 'English'
  } for this student aiming at "${profile?.chosenPath?.title || 'their chosen path'}".
Adapt difficulty to ${
    profile?.stage === 'college'
      ? 'college internship/placement'
      : 'Class 10 scholarship/hackathon/club'
  } level.`;

  return runStructuredAgent({
    agentName: 'Identity Agent',
    systemInstruction: IDENTITY_SYSTEM_INSTRUCTION,
    prompt,
    schema: INTERVIEW_QUESTIONS_SCHEMA,
    fallbackFactory: () => getFallbackInterviewQuestions(profile),
  });
}

/**
 * Scores and gives actionable feedback on the student's 5 mock interview answers.
 * @param {object} profile Student profile
 * @param {Array<{id?: string, question: string, answer: string}>} [qaList=[]] Question-answer pairs
 * @returns {Promise<{data: object, meta: object}>} Overall score and per-question coaching feedback
 */
export async function runMockInterviewEvaluate(profile, qaList = []) {
  const prompt = `${formatProfileContext(profile)}

Evaluate these 5 mock interview answers in ${profile?.language || 'English'}:
${JSON.stringify(qaList, null, 2)}

Score each answer 1-10, explain whatWorked, howToImprove, and provide a concise sampleBetterAnswer + overallScore (0-100).`;

  return runStructuredAgent({
    agentName: 'Identity Agent',
    systemInstruction: IDENTITY_SYSTEM_INSTRUCTION,
    prompt,
    schema: INTERVIEW_EVAL_SCHEMA,
    fallbackFactory: () => getFallbackInterviewEvaluation(profile, qaList),
  });
}
