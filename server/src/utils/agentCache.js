import crypto from 'crypto';
import { AGENT_CACHE_MAX_ENTRIES, AGENT_CACHE_TTL_MS } from '../config/constants.js';

const responseCache = new Map();

/**
 * Computes a deterministic SHA-256 cache key for an agent request payload.
 * @param {object} parts Key components (agentName, model, prompt)
 * @returns {string} Hexadecimal digest key
 */
export function buildAgentCacheKey(parts) {
  return crypto.createHash('sha256').update(JSON.stringify(parts)).digest('hex');
}

/**
 * Retrieves an unexpired cached agent response from memory, or null on miss/expiry.
 * @param {string} key Cache key from buildAgentCacheKey
 * @returns {object|null} Deep-cloned cached { data, meta } or null
 */
export function getCachedAgentResult(key) {
  const entry = responseCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    responseCache.delete(key);
    return null;
  }
  return structuredClone(entry.value);
}

/**
 * Stores a structured live agent response in the bounded in-memory TTL cache.
 * @param {string} key Cache key
 * @param {{data: object, meta: object}} value Result payload to cache
 * @param {number} [ttlMs=AGENT_CACHE_TTL_MS] Expiration window in milliseconds
 */
export function setCachedAgentResult(key, value, ttlMs = AGENT_CACHE_TTL_MS) {
  if (responseCache.size >= AGENT_CACHE_MAX_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey) responseCache.delete(oldestKey);
  }
  responseCache.set(key, {
    value: structuredClone(value),
    expiresAt: Date.now() + ttlMs,
  });
}

/**
 * Clears all cached agent responses (useful in automated tests).
 */
export function clearAgentCache() {
  responseCache.clear();
}

/**
 * Returns the number of currently stored entries in the agent response cache.
 * @returns {number} Active cache entry count
 */
export function getAgentCacheSize() {
  return responseCache.size;
}
