const API_BASE = '/api';
const TOKEN_STORAGE_KEY = 'careeros_profile_tokens_v1';

function readTokenMap() {
  try {
    return JSON.parse(localStorage.getItem(TOKEN_STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

export function getStoredProfileToken(id) {
  if (!id) return '';
  return readTokenMap()[id] || '';
}

export function setStoredProfileToken(id, token) {
  if (!id || !token) return;
  try {
    const map = readTokenMap();
    map[id] = token;
    localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function clearProfileTokenStorage() {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export async function postJson(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.error || `Request failed (${res.status})`);
  }
  return json;
}

export async function putJson(path, body, extraHeaders = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...extraHeaders },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.error || `Request failed (${res.status})`);
  }
  return json;
}

export async function getJson(path, extraHeaders = {}) {
  const res = await fetch(`${API_BASE}${path}`, { headers: { ...extraHeaders } });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.error || `Request failed (${res.status})`);
  }
  return json;
}

export async function deleteJson(path, extraHeaders = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'DELETE',
    headers: { ...extraHeaders },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.error || `Request failed (${res.status})`);
  }
  return json;
}

export async function syncProfileGet(id) {
  const token = getStoredProfileToken(id);
  const headers = token ? { 'X-Profile-Token': token } : {};
  return getJson(`/profile/${id}`, headers);
}

export async function syncProfilePut(id, profile) {
  const token = getStoredProfileToken(id);
  const headers = token ? { 'X-Profile-Token': token } : {};
  const res = await putJson(`/profile/${id}`, { profile }, headers);
  if (res?.editToken) {
    setStoredProfileToken(id, res.editToken);
  }
  return res;
}

export async function syncProfileDelete(id) {
  const token = getStoredProfileToken(id);
  const headers = token ? { 'X-Profile-Token': token } : {};
  return deleteJson(`/profile/${id}`, headers);
}

export async function streamAgentChat({
  message,
  history,
  profile,
  onRouting,
  onChunk,
  onDone,
  onError,
}) {
  const res = await fetch(`${API_BASE}/agents/chat/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history, profile }),
  });

  if (!res.ok || !res.body) {
    const errJson = await res.json().catch(() => ({}));
    throw new Error(errJson.error || `Chat failed (${res.status})`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const parts = buffer.split('\n\n');
    buffer = parts.pop() || '';

    for (const part of parts) {
      const lines = part.split('\n');
      let eventType = 'message';
      let dataStr = '';
      for (const line of lines) {
        if (line.startsWith('event:')) eventType = line.slice(6).trim();
        if (line.startsWith('data:')) dataStr += line.slice(5).trim();
      }
      if (!dataStr) continue;
      try {
        const parsed = JSON.parse(dataStr);
        if (eventType === 'routing') onRouting?.(parsed);
        else if (eventType === 'chunk') onChunk?.(parsed);
        else if (eventType === 'done') onDone?.(parsed);
        else if (eventType === 'error') onError?.(parsed);
      } catch {
        // ignore malformed partial frame
      }
    }
  }
}
