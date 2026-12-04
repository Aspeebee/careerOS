import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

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

/**
 * Retrieves a stored student profile by ID.
 * @param {string} id Student profile identifier
 * @returns {object|null} Stored profile or null if not found
 */
export function getStoredProfile(id) {
  if (!id) return null;
  const all = readAllProfiles();
  return all[id] || null;
}

/**
 * Persists a student profile under the given ID (generating a UUID if omitted).
 * @param {string} [id] Student profile identifier
 * @param {object} [profileData={}] Profile fields to store
 * @returns {object} Persisted profile with id and updatedAt timestamp
 */
export function saveStoredProfile(id, profileData = {}) {
  const safeId = id || crypto.randomUUID();
  const all = readAllProfiles();
  const updated = {
    ...profileData,
    id: safeId,
    updatedAt: new Date().toISOString(),
  };
  all[safeId] = updated;
  ensureStore();
  fs.writeFileSync(getProfilesFile(), JSON.stringify(all, null, 2), 'utf8');
  return updated;
}
