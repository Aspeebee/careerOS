import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  extractOutputText,
  formatProfileContext,
  getGeminiClient,
  hasGeminiKey,
  resetGeminiClient,
  runStructuredAgent,
  setGeminiClient,
} from '../server/src/config/gemini.js';
import { runDiscoverPaths, runDiscoverQuestion } from '../server/src/agents/discoverAgent.js';
import {
  runMockInterviewEvaluate,
  runMockInterviewStart,
  runResumeAnalysis,
} from '../server/src/agents/identityAgent.js';
import { runLearnPlan, runLearnProjects, runLearnQuiz } from '../server/src/agents/learnAgent.js';
import { runOpportunityAgent } from '../server/src/agents/opportunityAgent.js';
import {
  routeToSpecialist,
  runWeeklyPlanAgent,
  streamOrchestratorChat,
} from '../server/src/agents/orchestratorAgent.js';
import { runRoadmapAgent } from '../server/src/agents/roadmapAgent.js';
import { clearAgentCache } from '../server/src/utils/agentCache.js';
import { AppError, errorHandler } from '../server/src/middleware/errorHandler.js';

const mockCreate = vi.fn();

beforeEach(() => {
  mockCreate.mockReset();
  resetGeminiClient();
  clearAgentCache();
  delete process.env.GEMINI_API_KEY;
});

afterEach(() => {
  resetGeminiClient();
  delete process.env.GEMINI_API_KEY;
  vi.restoreAllMocks();
});

describe('Gemini client, structured retry/fallback & output extraction', () => {
  it('checks key presence cleanly and ignores placeholder values', () => {
    expect(hasGeminiKey()).toBe(false);
    expect(getGeminiClient()).toBeNull();

    process.env.GEMINI_API_KEY = 'your_gemini_api_key_here';
    expect(hasGeminiKey()).toBe(false);

    process.env.GEMINI_API_KEY = 'real-api-key-value';
    expect(hasGeminiKey()).toBe(true);
    expect(getGeminiClient()).not.toBeNull();
  });

  it('extracts text from output_text or model_output steps safely', () => {
    expect(extractOutputText(null)).toBe('');
    expect(extractOutputText({ output_text: '{"ok":true}' })).toBe('{"ok":true}');
    expect(
      extractOutputText({
        steps: [
          { type: 'thought', content: [{ type: 'text', text: 'skip' }] },
          {
            type: 'model_output',
            content: [
              { type: 'text', text: '{"hello":' },
              { type: 'text', text: '"world"}' },
            ],
          },
        ],
      })
    ).toBe('{"hello":"world"}');
    expect(extractOutputText({})).toBe('');
  });

  it('formats profile context with sensible defaults', () => {
    const text = formatProfileContext({ name: 'Riya', language: 'Hindi' });
    expect(text).toContain('respond in Hindi');
    expect(text).toContain('"name": "Riya"');
  });

  it('strips markdown code fences on live output and falls back on malformed JSON or timeout', async () => {
    // 1. No key -> immediate fallback
    const noKeyRes = await runStructuredAgent({
      agentName: 'Test Agent',
      systemInstruction: 'sys',
      prompt: 'hi',
      fallbackFactory: () => ({ ok: 'fallback-nokey' }),
    });
    expect(noKeyRes.meta.mode).toBe('fallback');
    expect(noKeyRes.data.ok).toBe('fallback-nokey');

    // 2. Markdown code fence cleanup
    setGeminiClient({ interactions: { create: mockCreate } });
    mockCreate.mockResolvedValueOnce({
      id: 'i-1',
      output_text: '```json\n{"ok": "fenced"}\n```',
    });
    const fencedRes = await runStructuredAgent({
      agentName: 'Test Agent',
      systemInstruction: 'sys',
      prompt: 'hi',
      fallbackFactory: () => ({ ok: 'fallback' }),
    });
    expect(fencedRes.meta.mode).toBe('live');
    expect(fencedRes.data.ok).toBe('fenced');

    // 3. Invalid JSON twice -> retry once then fallback
    mockCreate.mockResolvedValue({ id: 'i-bad', output_text: '{not valid json' });
    const malformedRes = await runStructuredAgent({
      agentName: 'Test Agent',
      systemInstruction: 'sys',
      prompt: 'hi-malformed',
      fallbackFactory: (err) => ({ ok: 'malformed-fallback', err: err.message }),
    });
    expect(malformedRes.meta.mode).toBe('fallback');
    expect(malformedRes.data.ok).toBe('malformed-fallback');
    expect(mockCreate).toHaveBeenCalledTimes(3);

    // 4. Timeout -> NEVER retry timeouts, immediate fallback after 1 attempt
    mockCreate.mockReset();
    mockCreate.mockRejectedValue(new Error('Gemini request timed out'));
    const timeoutRes = await runStructuredAgent({
      agentName: 'Test Agent',
      systemInstruction: 'sys',
      prompt: 'hi-timeout',
      fallbackFactory: () => ({ ok: 'timeout-fallback' }),
    });
    expect(timeoutRes.meta.mode).toBe('fallback');
    expect(timeoutRes.data.ok).toBe('timeout-fallback');
    expect(mockCreate).toHaveBeenCalledTimes(1);

    // 5. AbortController 12s timeout guard rejects hung promises without retrying
    mockCreate.mockReset();
    process.env.GEMINI_TIMEOUT_MS = '25';
    mockCreate.mockImplementationOnce(() => new Promise(() => {}));
    const hungRes = await runStructuredAgent({
      agentName: 'Test Agent',
      systemInstruction: 'sys',
      prompt: 'hi-hung-abort',
      fallbackFactory: (err) => ({ ok: 'abort-fallback', msg: err.message }),
    });
    delete process.env.GEMINI_TIMEOUT_MS;
    expect(hungRes.meta.mode).toBe('fallback');
    expect(hungRes.data.ok).toBe('abort-fallback');
    expect(hungRes.data.msg).toContain('timed out');
    expect(mockCreate).toHaveBeenCalledTimes(1);

    // 6. In-memory cache serves repeated identical agent requests without extra Gemini calls
    mockCreate.mockReset();
    mockCreate.mockResolvedValueOnce({ id: 'i-cache', output_text: '{"ok":"cached-val"}' });
    const firstCall = await runStructuredAgent({
      agentName: 'Cache Agent',
      systemInstruction: 'sys',
      prompt: 'repeat-prompt',
      fallbackFactory: () => ({ ok: 'fallback' }),
    });
    const secondCall = await runStructuredAgent({
      agentName: 'Cache Agent',
      systemInstruction: 'sys',
      prompt: 'repeat-prompt',
      fallbackFactory: () => ({ ok: 'fallback' }),
    });
    expect(firstCall.data.ok).toBe('cached-val');
    expect(firstCall.meta.cached).toBeUndefined();
    expect(secondCall.data.ok).toBe('cached-val');
    expect(secondCall.meta.cached).toBe(true);
    expect(mockCreate).toHaveBeenCalledTimes(1);
  });
});

describe('All specialist agents fallback & live coverage across stages and languages', () => {
  it('Discover Agent serves adaptive fallback questions & career paths for Class 10, College, Hindi, and Telugu', async () => {
    for (const language of ['English', 'Hindi', 'Telugu']) {
      for (const stage of ['class10', 'college']) {
        const q1 = await runDiscoverQuestion({ stage, language }, []);
        expect(q1.meta.mode).toBe('fallback');
        expect(q1.data.questionNumber).toBe(1);
        expect(q1.data.quickOptions.length).toBeGreaterThan(0);

        const q3 = await runDiscoverQuestion({ stage, language }, [
          { questionNumber: 1, question: 'Q1', answer: 'Biology' },
          { questionNumber: 2, question: 'Q2', answer: 'Helping people' },
        ]);
        expect(q3.data.questionNumber).toBe(3);

        const paths = await runDiscoverPaths({ name: 'Student', stage, language }, [
          { questionNumber: 1, question: 'Q1', answer: 'Biology coding health' },
          { questionNumber: 2, question: 'Q2', answer: 'Design business art finance' },
        ]);
        expect(paths.data.paths).toHaveLength(3);
      }
    }
  });

  it('Roadmap Agent serves fallback roadmaps for Class 10 and College', async () => {
    const rm10 = await runRoadmapAgent({
      stage: 'class10',
      language: 'English',
      chosenPath: { title: 'Software & AI Engineer' },
    });
    expect(rm10.meta.mode).toBe('fallback');
    expect(rm10.data.shortTerm.length).toBeGreaterThan(0);

    const rmCol = await runRoadmapAgent({
      stage: 'college',
      language: 'Hindi',
      chosenPath: { title: 'Data Analyst' },
    });
    expect(rmCol.data.certifications.length).toBeGreaterThan(0);
    expect(rmCol.data.alternativePathways).toHaveLength(2);
  });

  it('Learn Agent serves fallback 7-day plan, quizzes across domains, and Class 10/College projects', async () => {
    for (const skillName of [
      'Python Basics',
      'Biology Foundations',
      'Business Finance',
      'UI Design',
    ]) {
      const plan = await runLearnPlan({ stage: 'class10', language: 'English' }, skillName);
      expect(plan.meta.mode).toBe('fallback');
      expect(plan.data.sevenDayPlan).toHaveLength(7);

      const quiz = await runLearnQuiz({ stage: 'class10', language: 'English' }, skillName);
      expect(quiz.data.questions).toHaveLength(5);
    }

    const proj10 = await runLearnProjects({
      stage: 'class10',
      chosenPath: { title: 'Bioinformatics & HealthTech AI Engineer' },
    });
    expect(proj10.data.projects).toHaveLength(3);

    const projCol = await runLearnProjects({
      stage: 'college',
      chosenPath: { title: 'Product Designer' },
    });
    expect(projCol.data.projects).toHaveLength(3);
  });

  it('Opportunity Agent filters fallback sample dataset by stage and category', async () => {
    const allRes = await runOpportunityAgent({ stage: 'class10' }, 'All');
    expect(allRes.data.isFallbackSample).toBe(true);
    expect(allRes.data.opportunities.length).toBeGreaterThan(0);

    const hackRes = await runOpportunityAgent({ stage: 'college' }, 'Hackathon');
    expect(hackRes.data.opportunities.length).toBeGreaterThan(0);

    const unmatchedRes = await runOpportunityAgent({ stage: 'class10' }, 'NonExistentCategory');
    expect(unmatchedRes.data.opportunities.length).toBeGreaterThan(0);
  });

  it('Identity Agent handles txt/pdf/image resume inputs, fallback analysis, and mock interviews', async () => {
    setGeminiClient({ interactions: { create: mockCreate } });
    mockCreate.mockResolvedValue({
      id: 'int-id',
      output_text: JSON.stringify({
        overallScore: 90,
        headlineSuggestion: 'Student Builder',
        strengths: ['Python'],
        gaps: ['Tests'],
        tailoredSuggestions: [{ area: 'Projects', suggestion: 'Add demo', whyThis: 'Clarity' }],
        whyThisExplanation: 'Matched',
      }),
    });

    await runResumeAnalysis({
      profile: { name: 'Ananya', stage: 'class10' },
      file: { mimetype: 'text/plain', originalname: 'cv.txt', buffer: Buffer.from('Python CV') },
    });
    await runResumeAnalysis({
      profile: { name: 'Ananya', stage: 'class10' },
      file: { mimetype: 'application/pdf', originalname: 'cv.pdf', buffer: Buffer.from('%PDF') },
    });
    await runResumeAnalysis({
      profile: { name: 'Ananya', stage: 'college' },
      file: { mimetype: 'image/png', originalname: 'cv.png', buffer: Buffer.from('png') },
    });
    expect(mockCreate).toHaveBeenCalledTimes(3);

    // Trigger fallbacks without Gemini
    resetGeminiClient();
    const resFallback = await runResumeAnalysis({
      profile: { name: 'Ananya', stage: 'college', skills: [{ name: 'Python' }] },
      pastedText: 'Built 2 apps',
    });
    expect(resFallback.meta.mode).toBe('fallback');
    expect(resFallback.data.tailoredSuggestions).toHaveLength(3);

    const qStart = await runMockInterviewStart({ stage: 'class10', chosenPath: { title: 'AI' } });
    expect(qStart.data.questions).toHaveLength(5);

    const qStartCol = await runMockInterviewStart({ stage: 'college' });
    expect(qStartCol.data.questions).toHaveLength(5);

    const qEval = await runMockInterviewEvaluate({ stage: 'class10' }, [
      { id: 'iq-1', question: 'Intro?', answer: 'I built a Python project for health metrics.' },
      { id: 'iq-2', question: 'Goal?', answer: 'Learn' },
    ]);
    expect(qEval.data.perQuestionFeedback).toHaveLength(2);
    expect(qEval.data.overallScore).toBeGreaterThan(0);
  });

  it('Orchestrator routes messages, builds fallback weekly plans, and streams fallback chats', async () => {
    expect(routeToSpecialist('Any upcoming hackathon deadlines?')).toBe('Opportunity Agent');
    expect(routeToSpecialist('Check my resume and interview prep')).toBe('Identity Agent');
    expect(routeToSpecialist('Give me a Python quiz and project')).toBe('Learn Agent');
    expect(routeToSpecialist('Should I pick MPC stream or JEE roadmap?')).toBe('Roadmap Agent');
    expect(routeToSpecialist('I am confused what should i become?')).toBe('Discover Agent');
    expect(routeToSpecialist('Hello!')).toBe('Roadmap Agent');

    const weekly = await runWeeklyPlanAgent({ stage: 'class10', language: 'Hindi' }, 'Done');
    expect(weekly.meta.mode).toBe('fallback');
    expect(weekly.data.tasks).toHaveLength(3);

    // Fallback chat across specialists & languages when stream errors or returns empty
    setGeminiClient({ interactions: { create: mockCreate } });
    mockCreate.mockRejectedValueOnce(new Error('Stream dropped'));

    for (const [language, msg] of [
      ['English', 'Find hackathons'],
      ['English', 'Python quiz help'],
      ['English', 'Review my resume'],
      ['English', 'How is my roadmap?'],
      ['Hindi', 'Help me learn'],
      ['Telugu', 'Help me learn'],
    ]) {
      const events = [];
      await streamOrchestratorChat({
        message: msg,
        history: [{ role: 'user', content: 'hi' }],
        profile: { name: 'Ananya', stage: 'class10', language },
        onEvent: (event, data) => events.push({ event, data }),
      });
      expect(events.some((e) => e.event === 'routing')).toBe(true);
      expect(events.some((e) => e.event === 'chunk')).toBe(true);
      expect(events.find((e) => e.event === 'done')?.data?.mode).toBe('fallback');
    }
  });
});

describe('Error handler middleware', () => {
  it('formats 413, entity.parse.failed, AppError details, and production 500s consistently', () => {
    const makeRes = () => {
      const res = { statusCode: 200, body: null };
      res.status = (code) => {
        res.statusCode = code;
        return res;
      };
      res.json = (payload) => {
        res.body = payload;
        return res;
      };
      return res;
    };

    const resParse = makeRes();
    errorHandler({ type: 'entity.parse.failed' }, {}, resParse, () => {});
    expect(resParse.statusCode).toBe(400);
    expect(resParse.body.code).toBe('INVALID_JSON');

    const res413 = makeRes();
    errorHandler({ code: 'LIMIT_FILE_SIZE' }, {}, res413, () => {});
    expect(res413.statusCode).toBe(413);
    expect(res413.body.code).toBe('FILE_TOO_LARGE');

    const resApp = makeRes();
    errorHandler(
      new AppError('Bad field', 422, 'UNPROCESSABLE', [{ path: 'x' }]),
      {},
      resApp,
      () => {}
    );
    expect(resApp.statusCode).toBe(422);
    expect(resApp.body).toEqual({
      error: 'Bad field',
      code: 'UNPROCESSABLE',
      details: [{ path: 'x' }],
    });

    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const resProd = makeRes();
    errorHandler(new Error('DB connection string leak'), {}, resProd, () => {});
    expect(resProd.statusCode).toBe(500);
    expect(resProd.body.error).not.toContain('DB connection string leak');
    expect(consoleSpy).toHaveBeenCalled();
    process.env.NODE_ENV = prevEnv;
  });
});

describe('temp profile store fallback safety check', () => {
  it('saves, verifies edit token, retrieves, and deletes profile cleanly under CAREEROS_DATA_DIR', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'careeros-store-unit-'));
    process.env.CAREEROS_DATA_DIR = dir;
    try {
      const { saveStoredProfile, getStoredProfile, deleteStoredProfile } =
        await import('../server/src/storage/profileStore.js');
      expect(getStoredProfile('')).toBeNull();
      const { profile: saved, editToken } = saveStoredProfile(undefined, { name: 'UUID Student' });
      expect(saved.id).toBeTruthy();
      expect(editToken).toBeTruthy();
      expect(getStoredProfile(saved.id, editToken)?.name).toBe('UUID Student');
      expect(deleteStoredProfile(saved.id, editToken)).toBe(true);
      expect(deleteStoredProfile(saved.id, editToken)).toBe(false);
    } finally {
      delete process.env.CAREEROS_DATA_DIR;
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
