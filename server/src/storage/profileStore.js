import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { AppError } from '../middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Resolves the profile storage directory, honoring test and serverless overrides.
 * @returns {string} Absolute directory path for profile storage
 */
export function getDataDir() {
  if (process.env.CAREEROS_DATA_DIR) {
    return process.env.CAREEROS_DATA_DIR;
  }
  if (process.env.VERCEL) {
    return path.join(os.tmpdir(), 'careeros-data');
  }
  return path.resolve(__dirname, '../../data');
}

function getProfilesFile() {
  return path.join(getDataDir(), 'profiles.json');
}

function ensureStore() {
  const dir = getDataDir();
  const file = getProfilesFile();
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify({}, null, 2), 'utf8');
  }
}

function readAllProfiles() {
  ensureStore();
  try {
    const raw = fs.readFileSync(getProfilesFile(), 'utf8');
    return JSON.parse(raw || '{}');
  } catch {
    return {};
  }
}

function writeAllProfiles(all) {
  ensureStore();
  fs.writeFileSync(getProfilesFile(), JSON.stringify(all, null, 2), 'utf8');
}

function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest();
}

function assertValidToken(expectedHashHex, providedToken) {
  if (!expectedHashHex) return;
  if (!providedToken || typeof providedToken !== 'string') {
    throw new AppError(
      'Missing X-Profile-Token header for protected profile.',
      401,
      'UNAUTHORIZED'
    );
  }
  const expected = Buffer.from(expectedHashHex, 'hex');
  const actual = hashToken(providedToken);
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
    throw new AppError('Invalid X-Profile-Token header.', 403, 'FORBIDDEN');
  }
}

function sanitizePublicProfile(record) {
  if (!record || typeof record !== 'object') return null;
  const { editTokenHash: _hidden, ...publicData } = record;
  return publicData;
}

/**
 * Retrieves a stored student profile by ID after validating its secret edit token.
 * @param {string} id Student profile identifier
 * @param {string} [providedToken] Secret edit token from X-Profile-Token header
 * @returns {object|null} Stored public profile or null if not found
 */
export function getStoredProfile(id, providedToken) {
  if (!id) return null;
  const all = readAllProfiles();
  const record = all[id];
  if (!record) return null;
  assertValidToken(record.editTokenHash, providedToken);
  return sanitizePublicProfile(record);
}

/**
 * Persists a student profile under the given ID. On initial creation, generates and returns
 * a secret random edit token once; subsequent updates require that token.
 * @param {string} [id] Student profile identifier
 * @param {object} [profileData={}] Profile fields to store
 * @param {string} [providedToken] Secret edit token for updating an existing profile
 * @returns {{profile: object, editToken?: string}} Persisted public profile and one-time editToken
 */
export function saveStoredProfile(id, profileData = {}, providedToken) {
  const safeId = id || crypto.randomUUID();
  const all = readAllProfiles();
  const existing = all[safeId];
  const { editTokenHash: _ignoredHash, ...cleanInput } = profileData || {};

  let issuedToken;
  let nextHash = existing?.editTokenHash;

  if (existing) {
    assertValidToken(existing.editTokenHash, providedToken);
    if (!nextHash) {
      issuedToken = crypto.randomBytes(32).toString('hex');
      nextHash = hashToken(issuedToken).toString('hex');
    }
  } else {
    issuedToken = crypto.randomBytes(32).toString('hex');
    nextHash = hashToken(issuedToken).toString('hex');
  }

  const updated = {
    ...cleanInput,
    id: safeId,
    updatedAt: new Date().toISOString(),
    editTokenHash: nextHash,
  };
  all[safeId] = updated;
  writeAllProfiles(all);

  return issuedToken
    ? { profile: sanitizePublicProfile(updated), editToken: issuedToken }
    : { profile: sanitizePublicProfile(updated) };
}

/**
 * Deletes a stored student profile by ID after verifying its secret edit token.
 * @param {string} id Student profile identifier
 * @param {string} [providedToken] Secret edit token from X-Profile-Token header
 * @returns {boolean} True if a stored profile was deleted, false if none existed
 */
export function deleteStoredProfile(id, providedToken) {
  if (!id) return false;
  const all = readAllProfiles();
  const existing = all[id];
  if (!existing) return false;
  assertValidToken(existing.editTokenHash, providedToken);
  delete all[id];
  writeAllProfiles(all);
  return true;
}
