import fs from 'fs';
import os from 'os';
import path from 'path';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const mockInteractionsCreate = vi.fn();

let app;
let setGeminiClient;
let clearAgentCache;
let tempDataDir;

beforeAll(async () => {
  tempDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'careeros-security-test-'));
  process.env.VERCEL = '1';
  process.env.CAREEROS_DATA_DIR = tempDataDir;
  process.env.GEMINI_API_KEY = 'mock-test-key';
  const geminiMod = await import('../server/src/config/gemini.js');
  setGeminiClient = geminiMod.setGeminiClient;
  const cacheMod = await import('../server/src/utils/agentCache.js');
  clearAgentCache = cacheMod.clearAgentCache;
  const appMod = await import('../server/src/index.js');
  app = appMod.default;
});

afterAll(() => {
  delete process.env.CAREEROS_DATA_DIR;
  if (tempDataDir && fs.existsSync(tempDataDir)) {
    fs.rmSync(tempDataDir, { recursive: true, force: true });
  }
});

beforeEach(() => {
  mockInteractionsCreate.mockReset();
  clearAgentCache?.();
  process.env.GEMINI_API_KEY = 'mock-test-key';
  setGeminiClient({
    interactions: {
      create: mockInteractionsCreate,
    },
  });
});

describe('CareerOS API validation, upload, profile & rate-limit security tests', () => {
  it('sets helmet security headers and restricts CORS to allowed app origins', async () => {
    const allowedRes = await request(app).get('/api/health').set('Origin', 'http://localhost:5173');
    expect(allowedRes.status).toBe(200);
    expect(allowedRes.headers['x-content-type-options']).toBe('nosniff');
    expect(allowedRes.headers['access-control-allow-origin']).toBe('http://localhost:5173');

    const blockedRes = await request(app)
      .get('/api/health')
      .set('Origin', 'https://evil-attacker.example.com');
    expect(blockedRes.status).toBe(403);
    expect(blockedRes.body.code).toBe('CORS_FORBIDDEN');
  });

  it('POST /api/notify validates input and returns n8n payload', async () => {
    const invalidRes = await request(app)
      .post('/api/notify')
      .send({ opportunityTitle: 'SIH', deadline: 'invalid-date' });
    expect(invalidRes.status).toBe(400);
    expect(invalidRes.body.code).toBe('VALIDATION_ERROR');

    const validRes = await request(app).post('/api/notify').send({
      studentName: 'Ananya',
      opportunityId: 'opp-sih',
      opportunityTitle: 'Smart India Hackathon',
      deadline: '2027-01-20',
      sourceUrl: 'https://www.sih.gov.in/',
    });

    expect(validRes.status).toBe(200);
    expect(validRes.body.ok).toBe(true);
    expect(validRes.body.status).toBe('queued_locally');
    expect(validRes.body.payload.event).toBe('careeros.opportunity.reminder');
    expect(validRes.body.payload.opportunity.title).toBe('Smart India Hackathon');
  });

  it('PUT, GET & DELETE /api/profile/:id protect stored profiles with edit tokens and reject traversal', async () => {
    const badRes = await request(app).put('/api/profile/bad$id!').send({ profile: {} });
    expect(badRes.status).toBe(400);

    const traversalEncoded = await request(app).get('/api/profile/..%2F..%2Fetc%2Fpasswd');
    expect(traversalEncoded.status).toBe(400);

    const traversalDots = await request(app).get('/api/profile/..');
    expect(traversalDots.status).toBe(400);

    const saveRes = await request(app)
      .put('/api/profile/test-ananya')
      .send({ profile: { name: 'Ananya', stage: 'class10' } });
    expect(saveRes.status).toBe(200);
    expect(saveRes.body.ok).toBe(true);
    expect(typeof saveRes.body.editToken).toBe('string');
    const token = saveRes.body.editToken;

    // Missing token rejected (401)
    const missingGet = await request(app).get('/api/profile/test-ananya');
    expect(missingGet.status).toBe(401);
    const missingPut = await request(app)
      .put('/api/profile/test-ananya')
      .send({ profile: { name: 'Hacker' } });
    expect(missingPut.status).toBe(401);

    // Wrong token rejected (403)
    const wrongGet = await request(app)
      .get('/api/profile/test-ananya')
      .set('X-Profile-Token', 'wrong-secret-token');
    expect(wrongGet.status).toBe(403);
    const wrongDelete = await request(app)
      .delete('/api/profile/test-ananya')
      .set('X-Profile-Token', 'wrong-secret-token');
    expect(wrongDelete.status).toBe(403);

    // Valid token reads, updates (without re-issuing token), and deletes cleanly
    const getRes = await request(app).get('/api/profile/test-ananya').set('X-Profile-Token', token);
    expect(getRes.status).toBe(200);
    expect(getRes.body.profile.name).toBe('Ananya');
    expect(getRes.body.profile.editTokenHash).toBeUndefined();

    const updateRes = await request(app)
      .put('/api/profile/test-ananya')
      .set('X-Profile-Token', token)
      .send({ profile: { name: 'Ananya Updated', stage: 'class10' } });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.editToken).toBeUndefined();
    expect(updateRes.body.profile.name).toBe('Ananya Updated');

    const delRes = await request(app)
      .delete('/api/profile/test-ananya')
      .set('X-Profile-Token', token);
    expect(delRes.status).toBe(200);
    expect(delRes.body.deleted).toBe(true);

    const afterDelete = await request(app).get('/api/profile/test-ananya');
    expect(afterDelete.status).toBe(200);
    expect(afterDelete.body.profile).toBeNull();
    expect(fs.existsSync(path.join(tempDataDir, 'profiles.json'))).toBe(true);
  });

  it('GET /api/notify returns docs schema and POST /api/notify handles webhook forwarding outcomes', async () => {
    const docsRes = await request(app).get('/api/notify');
    expect(docsRes.status).toBe(200);
    expect(docsRes.body.endpoint).toBe('POST /api/notify');

    const payload = {
      studentName: 'Ananya',
      opportunityId: 'opp-sih',
      opportunityTitle: 'Smart India Hackathon',
      deadline: '2027-01-20',
      sourceUrl: 'https://www.sih.gov.in/',
      webhookUrl: 'https://n8n.example.com/webhook/careeros',
    };

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({ ok: true, status: 200 })
      .mockResolvedValueOnce({ ok: false, status: 502 })
      .mockRejectedValueOnce(new Error('network timeout'));

    try {
      const okRes = await request(app).post('/api/notify').send(payload);
      expect(okRes.status).toBe(200);
      expect(okRes.body.forwarded).toBe(true);
      expect(okRes.body.status).toBe('forwarded_to_n8n');

      const badHookRes = await request(app).post('/api/notify').send(payload);
      expect(badHookRes.status).toBe(200);
      expect(badHookRes.body.forwarded).toBe(false);
      expect(badHookRes.body.status).toBe('webhook_http_502');

      const errHookRes = await request(app).post('/api/notify').send(payload);
      expect(errHookRes.status).toBe(200);
      expect(errHookRes.body.forwarded).toBe(false);
      expect(errHookRes.body.status).toBe('webhook_unreachable_logged_locally');
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it('returns consistent 400 JSON errors for missing or malformed payloads across EVERY route', async () => {
    const cases = [
      ['/api/agents/discover/question', {}],
      ['/api/agents/discover/question', { profile: null }],
      ['/api/agents/discover/paths', { profile: { name: 'Ananya' } }],
      ['/api/agents/roadmap', { profile: 'not-an-object' }],
      ['/api/agents/weekly-plan', { profile: 'bad' }],
      ['/api/agents/chat/stream', { message: '' }],
      ['/api/agents/learn/plan', {}],
      ['/api/agents/learn/quiz', { profile: { name: 'Ananya' } }],
      ['/api/agents/learn/projects', {}],
      ['/api/agents/opportunities', { profile: [] }],
      ['/api/agents/identity/resume', {}],
      ['/api/agents/identity/interview/start', {}],
      ['/api/agents/identity/interview/evaluate', { qaList: [] }],
      ['/api/notify', { opportunityTitle: 'Missing date', deadline: 'nope' }],
    ];

    for (const [route, payload] of cases) {
      const res = await request(app).post(route).send(payload);
      expect(res.status).toBe(400);
      expect(typeof res.body.error).toBe('string');
      expect(res.body.code).toBe('VALIDATION_ERROR');
    }

    const rawJsonRes = await request(app)
      .post('/api/agents/roadmap')
      .set('Content-Type', 'application/json')
      .send('{"profile":');
    expect(rawJsonRes.status).toBe(400);
    expect(rawJsonRes.body.code).toBe('INVALID_JSON');
  });

  it('resume upload rejects unsupported file types (400) and files over 5 MB (413)', async () => {
    const badTypeRes = await request(app)
      .post('/api/agents/identity/resume')
      .attach('resume', Buffer.from('MZ-binary-content'), {
        filename: 'malware.exe',
        contentType: 'application/x-msdownload',
      });
    expect(badTypeRes.status).toBe(400);
    expect(badTypeRes.body.code).toBe('UNSUPPORTED_FILE_TYPE');

    const oversizedBuffer = Buffer.alloc(5 * 1024 * 1024 + 1024, 'a');
    const tooLargeRes = await request(app)
      .post('/api/agents/identity/resume')
      .attach('resume', oversizedBuffer, {
        filename: 'huge.pdf',
        contentType: 'application/pdf',
      });
    expect(tooLargeRes.status).toBe(413);
    expect(tooLargeRes.body.code).toBe('FILE_TOO_LARGE');
  });

  it('returns 429 when AI rate limit (35 req/min) is exceeded', async () => {
    mockInteractionsCreate.mockResolvedValue({
      id: 'int-rl',
      output_text: JSON.stringify({
        questionNumber: 1,
        question: 'Q?',
        helperTip: 'Tip',
        placeholder: 'Type...',
        quickOptions: ['A', 'B', 'C', 'D'],
        extractedSignal: '',
      }),
    });

    const testIp = '198.51.100.77';
    for (let i = 0; i < 35; i++) {
      const okRes = await request(app)
        .post('/api/agents/discover/question')
        .set('X-Forwarded-For', testIp)
        .send({ profile: { name: 'Ananya' }, qaHistory: [] });
      expect(okRes.status).toBe(200);
    }

    const limitedRes = await request(app)
      .post('/api/agents/discover/question')
      .set('X-Forwarded-For', testIp)
      .send({ profile: { name: 'Ananya' }, qaHistory: [] });
    expect(limitedRes.status).toBe(429);
    expect(limitedRes.body.error).toContain('Too many AI requests');
  });

  it('compresses large JSON API responses with gzip when Accept-Encoding allows it', async () => {
    const bigRes = await request(app).get('/api/notify').set('Accept-Encoding', 'gzip');
    expect(bigRes.status).toBe(200);

    // Fallback roadmap JSON is large (> 2 KB) so compression middleware compresses it with gzip
    const roadmapRes = await request(app)
      .post('/api/agents/roadmap')
      .set('Accept-Encoding', 'gzip')
      .send({ profile: { name: 'Ananya', stage: 'class10', chosenPath: { title: 'Software' } } });
    expect(roadmapRes.status).toBe(200);
    expect(roadmapRes.headers['content-encoding']).toBe('gzip');
  });
});
