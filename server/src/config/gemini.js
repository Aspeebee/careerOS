import { GoogleGenAI } from '@google/genai';

export const GEMINI_MODEL = 'gemini-4-hydrogen';

let cachedClient = null;

export function hasGeminiKey() {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim() && key !== 'your_gemini_api_key_here');
}

export function resetGeminiClient() {
  cachedClient = null;
}

export function setGeminiClient(client) {
  cachedClient = client;
}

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
 * Runs a specialist Gemini agent with structured JSON output, 1 automatic retry,
 * and deterministic fallback output if no API key is configured or Gemini fails.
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
  for (let attempt = 1; attempt <= 2; attempt++) {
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
      if (attempt === 1) {
        await new Promise((r) => setTimeout(r, 400));
      }
    }
  }

  console.warn(`[${agentName}] Gemini failed after retry, serving cached fallback:`, lastError?.message);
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
