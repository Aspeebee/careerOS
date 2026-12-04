import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

export function getStoredProfile(id = 'local-student') {
  const all = readAllProfiles();
  return all[id] || null;
}

export function saveStoredProfile(id = 'local-student', profileData = {}) {
  const all = readAllProfiles();
  const updated = {
    ...profileData,
    id,
    updatedAt: new Date().toISOString(),
  };
  all[id] = updated;
  ensureStore();
  fs.writeFileSync(getProfilesFile(), JSON.stringify(all, null, 2), 'utf8');
  return updated;
}
