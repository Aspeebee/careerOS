import { GoogleGenAI } from '@google/genai';
import { GEMINI_MAX_ATTEMPTS, GEMINI_MODEL, GEMINI_RETRY_DELAY_MS } from './constants.js';

export { GEMINI_MODEL };

let cachedClient = null;

/**
 * Checks whether a real GEMINI_API_KEY is configured in the environment.
 * @returns {boolean} True when a non-placeholder API key is present
 */
export function hasGeminiKey() {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim() && key !== 'your_gemini_api_key_here');
}

/**
 * Resets the cached GoogleGenAI client instance (primarily for test isolation).
 */
export function resetGeminiClient() {
  cachedClient = null;
}

/**
 * Overrides the cached GoogleGenAI client instance (used in automated tests).
 * @param {object|null} client Mock or custom client implementing interactions.create
 */
export function setGeminiClient(client) {
  cachedClient = client;
}

/**
 * Returns a lazily initialized GoogleGenAI client or null when no API key is configured.
 * @returns {GoogleGenAI|null} Initialized client or null
 */
export function getGeminiClient() {
  if (cachedClient) {
    return cachedClient;
  }
  if (!hasGeminiKey()) {
    return null;
  }
  cachedClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY.trim() });
  return cachedClient;
}

/**
 * Extracts concatenated model text output from a Gemini Interactions response.
 * @param {object} interaction Interaction response object
 * @returns {string} Extracted output text
 */
export function extractOutputText(interaction) {
  if (!interaction) return '';
  if (typeof interaction.output_text === 'string' && interaction.output_text.trim()) {
    return interaction.output_text;
  }
  if (Array.isArray(interaction.steps)) {
    const texts = [];
    for (const step of interaction.steps) {
      if (step.type === 'model_output' && Array.isArray(step.content)) {
        for (const item of step.content) {
          if (item.type === 'text' && item.text) {
            texts.push(item.text);
          }
        }
      }
    }
    return texts.join('');
  }
  return '';
}

/**
 * Formats the student profile into a compact prompt header for every specialist agent.
 * @param {object} [profile={}] Full student profile state
 * @returns {string} Serialized profile context block
 */
export function formatProfileContext(profile = {}) {
  const safeProfile = {
    name: profile.name || 'Student',
    stage: profile.stage || 'class10',
    language: profile.language || 'English',
    interests: profile.interests || [],
    strengths: profile.strengths || [],
    chosenPath: profile.chosenPath || null,
    skills: profile.skills || [],
    quizScores: profile.quizScores || {},
    completedMilestones: profile.completedMilestones || [],
    savedOpportunities: profile.savedOpportunities || [],
    weeklyProgressNotes: profile.weeklyProgressNotes || [],
  };
  return `STUDENT PROFILE (personalize every response to this student, respond in ${safeProfile.language}):\n${JSON.stringify(safeProfile, null, 2)}`;
}

/**
 * Executes a specialist Gemini agent with structured JSON output, automatic retry,
 * and deterministic fallback output if no API key is configured or Gemini fails.
 * @param {object} options Execution configuration
 * @param {string} options.agentName Human-readable specialist agent name
 * @param {string} options.systemInstruction System prompt for the specialist
 * @param {string|Array<object>} options.prompt User prompt or multimodal input parts
 * @param {object} [options.schema] JSON Schema for response_format
 * @param {Array<object>} [options.tools] Optional Gemini tools (e.g., google_search)
 * @param {Function} options.fallbackFactory Function returning schema-valid fallback data
 * @returns {Promise<{data: object, meta: object, interaction?: object}>}
 */
export async function runStructuredAgent({
  agentName,
  systemInstruction,
  prompt,
  schema,
  tools,
  fallbackFactory,
}) {
  const client = getGeminiClient();

  if (!client) {
    const fallbackData = await fallbackFactory();
    return {
      data: fallbackData,
      meta: {
        agent: agentName,
        mode: 'fallback',
        reason: 'GEMINI_API_KEY not configured — showing demo-quality guided output.',
      },
    };
  }

  let lastError = null;
  for (let attempt = 1; attempt <= GEMINI_MAX_ATTEMPTS; attempt++) {
    try {
      const payload = {
        model: GEMINI_MODEL,
        input: prompt,
        system_instruction: systemInstruction,
        store: false,
      };
      if (schema) {
        payload.response_format = {
          type: 'text',
          mime_type: 'application/json',
          schema,
        };
      }
      if (tools && tools.length > 0) {
        payload.tools = tools;
      }

      const interaction = await client.interactions.create(payload);
      const rawText = extractOutputText(interaction).trim();
      const cleaned = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
      const parsed = JSON.parse(cleaned);

      return {
        data: parsed,
        meta: {
          agent: agentName,
          mode: 'live',
          attempt,
          interactionId: interaction.id,
        },
        interaction,
      };
    } catch (err) {
      lastError = err;
      if (attempt < GEMINI_MAX_ATTEMPTS) {
        await new Promise((r) => setTimeout(r, GEMINI_RETRY_DELAY_MS));
      }
    }
  }

  console.warn(
    `[${agentName}] Gemini failed after retry, serving cached fallback:`,
    lastError?.message
  );
  const fallbackData = await fallbackFactory(lastError);
  return {
    data: fallbackData,
    meta: {
      agent: agentName,
      mode: 'fallback',
      reason: 'Live AI temporarily unavailable — recovered cleanly with cached guidance.',
    },
  };
}
