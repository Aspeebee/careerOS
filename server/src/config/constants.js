/**
 * Centralized operational constants and limits for the CareerOS backend.
 */

export const DEFAULT_PORT = 5001;
export const JSON_BODY_LIMIT = '1mb';

export const ALLOWED_DEV_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5001',
  'http://localhost:8080',
];

export const GLOBAL_RATE_LIMIT_WINDOW_MS = 60 * 1000;
export const GLOBAL_RATE_LIMIT_MAX = 120;

export const AI_RATE_LIMIT_WINDOW_MS = 60 * 1000;
export const AI_RATE_LIMIT_MAX = 35;

export const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-4-hydrogen';
export const GEMINI_FLASH_MODEL = process.env.GEMINI_FLASH_MODEL?.trim() || 'gemini-3.6-flash';
export const GEMINI_TIMEOUT_MS = Number(process.env.GEMINI_TIMEOUT_MS) || 12000;
export const GEMINI_MAX_ATTEMPTS = 2;
export const GEMINI_RETRY_DELAY_MS = 400;

export const AGENT_CACHE_TTL_MS = 5 * 60 * 1000;
export const AGENT_CACHE_MAX_ENTRIES = 100;

export const PROFILE_TOKEN_HEADER = 'x-profile-token';

export const MAX_RESUME_FILE_BYTES = 5 * 1024 * 1024;
export const MAX_RESUME_TEXT_CHARS = 15000;
export const MAX_CHAT_MESSAGE_CHARS = 2000;
export const MAX_CHAT_HISTORY_CONTEXT = 6;
export const MAX_PROFILE_ID_LENGTH = 64;
export const MAX_ONBOARDING_QUESTIONS = 10;

export const FALLBACK_STREAM_CHUNK_WORDS = 3;
export const FALLBACK_STREAM_DELAY_MS = 18;
