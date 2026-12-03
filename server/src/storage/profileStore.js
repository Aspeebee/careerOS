import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = process.env.VERCEL
  ? '/tmp/careeros-data'
  : path.resolve(__dirname, '../../data');
const PROFILES_FILE = path.join(DATA_DIR, 'profiles.json');

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(PROFILES_FILE)) {
    fs.writeFileSync(PROFILES_FILE, JSON.stringify({}, null, 2), 'utf8');
  }
}

function readAllProfiles() {
  ensureStore();
  try {
    const raw = fs.readFileSync(PROFILES_FILE, 'utf8');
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
  fs.writeFileSync(PROFILES_FILE, JSON.stringify(all, null, 2), 'utf8');
  return updated;
}
