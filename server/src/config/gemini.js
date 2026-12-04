import { GoogleGenAI } from '@google/genai';
import {
  GEMINI_FLASH_MODEL,
  GEMINI_MAX_ATTEMPTS,
  GEMINI_MODEL,
  GEMINI_RETRY_DELAY_MS,
  GEMINI_TIMEOUT_MS,
} from './constants.js';
import {
  buildAgentCacheKey,
  getCachedAgentResult,
  setCachedAgentResult,
} from '../utils/agentCache.js';

export { GEMINI_MODEL, GEMINI_FLASH_MODEL };

let cachedClient = null;

/**
 * Returns the primary Gemini model name from GEMINI_MODEL env var or safe default.
 * @returns {string} Active primary model identifier
 */
export function getGeminiModel() {
  return process.env.GEMINI_MODEL?.trim() || GEMINI_MODEL;
}

/**
 * Returns the fast Flash-class Gemini model for low-latency tasks (quiz, weekly plan, chat).
 * @returns {string} Active Flash model identifier
 */
export function getGeminiFlashModel() {
  return process.env.GEMINI_FLASH_MODEL?.trim() || GEMINI_FLASH_MODEL;
}

/**
 * Returns the Gemini request timeout duration in milliseconds (default 12s).
 * @returns {number} Timeout in milliseconds
 */
export function getGeminiTimeoutMs() {
  const configured = Number(process.env.GEMINI_TIMEOUT_MS);
  return Number.isFinite(configured) && configured > 0 ? configured : GEMINI_TIMEOUT_MS;
}

/**
 * Determines whether an error was caused by a request timeout or AbortController abort.
 * @param {unknown} err Error thrown during a Gemini call
 * @returns {boolean} True when the failure is a timeout/abort (should not be retried)
 */
export function isTimeoutError(err) {
  if (!err) return false;
  if (err.name === 'AbortError' || err.isTimeout === true) return true;
  return /timed out|timeout|aborted/i.test(String(err.message || ''));
}

/**
 * Executes `client.interactions.create` guarded by an AbortController timeout.
 * Ensures the promise settles cleanly on timeout even if the underlying transport ignores `signal`.
 * @param {object} client GoogleGenAI (or mocked) client
 * @param {object} payload Interactions API payload
 * @param {number} [timeoutMs] Timeout in milliseconds (defaults to getGeminiTimeoutMs())
 * @returns {Promise<object>} Interaction or stream response
 */
export async function createInteractionWithTimeout(
  client,
  payload,
  timeoutMs = getGeminiTimeoutMs()
) {
  const controller = new AbortController();
  const timeoutErr = new Error(`Gemini request timed out after ${timeoutMs}ms`);
  timeoutErr.name = 'AbortError';
  timeoutErr.isTimeout = true;

  let timer;
  const timeoutPromise = new Promise((_resolve, reject) => {
    timer = setTimeout(() => {
      controller.abort(timeoutErr);
      reject(timeoutErr);
    }, timeoutMs);
  });

  try {
    return await Promise.race([
      client.interactions.create(payload, { signal: controller.signal }),
      timeoutPromise,
    ]);
  } finally {
    clearTimeout(timer);
  }
}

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
    applications: profile.applications || [],
    weeklyProgressNotes: profile.weeklyProgressNotes || [],
  };
  return `STUDENT PROFILE (personalize every response to this student, respond in ${safeProfile.language}):\n${JSON.stringify(safeProfile, null, 2)}`;
}

/**
 * Executes a specialist Gemini agent with structured JSON output, in-memory TTL caching,
 * a 12-second AbortController timeout, single retry for non-timeout transient errors,
 * and deterministic schema-valid fallback output.
 * @param {object} options Execution configuration
 * @param {string} options.agentName Human-readable specialist agent name
 * @param {string} options.systemInstruction System prompt for the specialist
 * @param {string|Array<object>} options.prompt User prompt or multimodal input parts
 * @param {object} [options.schema] JSON Schema for response_format
 * @param {Array<object>} [options.tools] Optional Gemini tools (used only by Opportunity Agent)
 * @param {string} [options.model] Optional model override (e.g. Flash model)
 * @param {boolean} [options.useCache=true] Whether identical live responses may be served from memory cache
 * @param {Function} options.fallbackFactory Function returning schema-valid fallback data
 * @returns {Promise<{data: object, meta: object, interaction?: object}>}
 */
export async function runStructuredAgent({
  agentName,
  systemInstruction,
  prompt,
  schema,
  tools,
  model,
  useCache = true,
  fallbackFactory,
}) {
  const activeModel = model || getGeminiModel();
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

  const cacheKey =
    useCache && typeof prompt === 'string'
      ? buildAgentCacheKey({
          agentName,
          model: activeModel,
          prompt,
          hasTools: Boolean(tools?.length),
        })
      : null;

  if (cacheKey) {
    const cached = getCachedAgentResult(cacheKey);
    if (cached) {
      return {
        ...cached,
        meta: { ...cached.meta, cached: true },
      };
    }
  }

  let lastError = null;
  for (let attempt = 1; attempt <= GEMINI_MAX_ATTEMPTS; attempt++) {
    try {
      const payload = {
        model: activeModel,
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

      const interaction = await createInteractionWithTimeout(client, payload);
      const rawText = extractOutputText(interaction).trim();
      const cleaned = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
      const parsed = JSON.parse(cleaned);

      const response = {
        data: parsed,
        meta: {
          agent: agentName,
          mode: 'live',
          model: activeModel,
          attempt,
          interactionId: interaction.id,
        },
        interaction,
      };

      if (cacheKey) {
        setCachedAgentResult(cacheKey, { data: parsed, meta: response.meta });
      }
      return response;
    } catch (err) {
      lastError = err;
      if (isTimeoutError(err) || attempt >= GEMINI_MAX_ATTEMPTS) {
        break;
      }
      await new Promise((r) => setTimeout(r, GEMINI_RETRY_DELAY_MS));
    }
  }

  console.warn(`[${agentName}] Gemini failed, serving cached fallback:`, lastError?.message);
  const fallbackData = await fallbackFactory(lastError);
  return {
    data: fallbackData,
    meta: {
      agent: agentName,
      mode: 'fallback',
      reason: isTimeoutError(lastError)
        ? 'Live AI timed out after 12s — recovered cleanly with cached guidance.'
        : 'Live AI temporarily unavailable — recovered cleanly with cached guidance.',
    },
  };
}
