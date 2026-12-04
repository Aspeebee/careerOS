import fs from 'fs';
import os from 'os';
import path from 'path';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const mockInteractionsCreate = vi.fn();

let app;
let setGeminiClient;
let tempDataDir;

beforeAll(async () => {
  tempDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'careeros-security-test-'));
  process.env.VERCEL = '1';
  process.env.CAREEROS_DATA_DIR = tempDataDir;
  process.env.GEMINI_API_KEY = 'mock-test-key';
  const geminiMod = await import('../server/src/config/gemini.js');
  setGeminiClient = geminiMod.setGeminiClient;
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

  it('PUT & GET /api/profile/:id validates id, rejects path traversal, and uses temp dir', async () => {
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

    const getRes = await request(app).get('/api/profile/test-ananya');
    expect(getRes.status).toBe(200);
    expect(getRes.body.profile.name).toBe('Ananya');
    expect(fs.existsSync(path.join(tempDataDir, 'profiles.json'))).toBe(true);
  });

  it('returns consistent 400 JSON errors for missing or malformed profile/body across agent routes', async () => {
    const cases = [
      ['/api/agents/discover/question', {}],
      ['/api/agents/discover/question', { profile: null }],
      ['/api/agents/discover/paths', { profile: { name: 'Ananya' } }],
      ['/api/agents/roadmap', { profile: 'not-an-object' }],
      ['/api/agents/learn/quiz', { profile: { name: 'Ananya' } }],
      ['/api/agents/opportunities', { profile: [] }],
      ['/api/agents/identity/resume', {}],
      ['/api/agents/identity/interview/evaluate', { qaList: [] }],
    ];

    for (const [route, payload] of cases) {
      const res = await request(app).post(route).send(payload);
      expect(res.status).toBe(400);
      expect(typeof res.body.error).toBe('string');
      expect(res.body.code).toBe('VALIDATION_ERROR');
    }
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
});
