import request from 'supertest';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const mockInteractionsCreate = vi.fn();

let app;
let setGeminiClient;

beforeAll(async () => {
  process.env.VERCEL = '1';
  process.env.GEMINI_API_KEY = 'mock-test-key';
  const geminiMod = await import('../server/src/config/gemini.js');
  setGeminiClient = geminiMod.setGeminiClient;
  const appMod = await import('../server/src/index.js');
  app = appMod.default;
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

describe('CareerOS API route tests (Gemini mocked)', () => {
  it('GET /api/health returns service status and model name', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.model).toBe('gemini-4-hydrogen');
    expect(res.body.geminiConfigured).toBe(true);
  });

  it('POST /api/agents/discover/question returns mocked Gemini adaptive question', async () => {
    mockInteractionsCreate.mockResolvedValueOnce({
      id: 'int-q1',
      output_text: JSON.stringify({
        questionNumber: 1,
        question: 'Which subjects excite you most?',
        helperTip: 'Pick what feels fun!',
        placeholder: 'e.g., Biology and Python',
        quickOptions: ['Biology', 'Coding', 'Commerce', 'Design'],
        extractedSignal: '',
      }),
    });

    const res = await request(app)
      .post('/api/agents/discover/question')
      .send({ profile: { name: 'Ananya', stage: 'class10', language: 'English' }, qaHistory: [] });

    expect(res.status).toBe(200);
    expect(mockInteractionsCreate).toHaveBeenCalledTimes(1);
    expect(res.body.meta.mode).toBe('live');
    expect(res.body.meta.agent).toBe('Discover Agent');
    expect(res.body.data.questionNumber).toBe(1);
    expect(res.body.data.quickOptions).toHaveLength(4);
  });

  it('retries once when Gemini fails transiently and succeeds on retry', async () => {
    mockInteractionsCreate
      .mockRejectedValueOnce(new Error('Transient 503'))
      .mockResolvedValueOnce({
        id: 'int-paths',
        output_text: JSON.stringify({
          studentSummary: 'Loves Biology and Coding',
          detectedInterests: ['Biology', 'Coding'],
          detectedStrengths: ['Curiosity'],
          paths: [
            {
              id: 'bio-ai',
              title: 'Bioinformatics Engineer',
              tagline: 'Bio + Code',
              matchPercent: 95,
              whyFitsYou: 'Combines bio and coding',
              futureScope: 'Growing in India',
              salaryRangeIndia: '₹6-14 LPA',
              emergingAlternative: 'AI Drug Discovery',
              streamGuidance: {
                recommendedStream: 'PCMB',
                subjectsToFocus: ['Biology', 'Maths'],
                entranceExams: ['IISER IAT', 'CUET'],
                studyNotes: 'Focus on NCERT',
              },
              starterSkills: ['Python Basics'],
              whyThisExplanation: 'Strong match',
            },
          ],
        }),
      });

    const res = await request(app)
      .post('/api/agents/discover/paths')
      .send({
        profile: { name: 'Ananya', stage: 'class10', language: 'English' },
        qaHistory: [{ questionNumber: 1, question: 'Fav?', answer: 'Biology and coding' }],
      });

    expect(res.status).toBe(200);
    expect(mockInteractionsCreate).toHaveBeenCalledTimes(2);
    expect(res.body.meta.mode).toBe('live');
    expect(res.body.meta.attempt).toBe(2);
    expect(res.body.data.paths[0].title).toBe('Bioinformatics Engineer');
  });

  it('falls back cleanly when Gemini fails twice so UI never breaks', async () => {
    mockInteractionsCreate.mockRejectedValue(new Error('Gemini down'));

    const res = await request(app)
      .post('/api/agents/roadmap')
      .send({
        profile: {
          name: 'Ananya',
          stage: 'class10',
          chosenPath: { id: 'bio', title: 'Bioinformatics & HealthTech AI Engineer' },
        },
      });

    expect(res.status).toBe(200);
    expect(mockInteractionsCreate).toHaveBeenCalledTimes(2);
    expect(res.body.meta.mode).toBe('fallback');
    expect(res.body.data.shortTerm.length).toBeGreaterThan(0);
    expect(res.body.data.alternativePathways).toHaveLength(2);
  });

  it('POST /api/agents/weekly-plan returns adapted plan from mocked Gemini', async () => {
    mockInteractionsCreate.mockResolvedValueOnce({
      id: 'int-wk2',
      output_text: JSON.stringify({
        weekNumber: 2,
        focusTheme: 'Week 2: Ship DNA Script',
        adaptationNote: 'Adapted after finishing Python loops',
        nextBestStep: {
          title: 'Take Python quiz',
          description: 'Verify basics',
          ctaTab: 'learn',
          ctaLabel: 'Open Learn',
          whyThis: 'Ready to level up',
        },
        tasks: [
          {
            id: 't1',
            category: 'learning',
            title: 'Practice functions',
            duration: '30 mins',
            resource: 'CS50P',
            whyThis: 'Core Python skill',
          },
        ],
        suggestionForApproval: {
          id: 'sug-1',
          title: 'Add Sunday revision block',
          detail: '45 mins review',
          impactArea: 'Schedule',
          whyThis: 'Keeps retention high',
        },
      }),
    });

    const res = await request(app)
      .post('/api/agents/weekly-plan')
      .send({
        profile: { name: 'Ananya', stage: 'class10' },
        checkInNote: 'Finished Python loops',
      });

    expect(res.status).toBe(200);
    expect(res.body.meta.mode).toBe('live');
    expect(res.body.data.weekNumber).toBe(2);
  });

  it('POST /api/agents/chat/stream validates empty input and streams SSE chunks', async () => {
    const badRes = await request(app)
      .post('/api/agents/chat/stream')
      .send({ message: '   ' });
    expect(badRes.status).toBe(400);
    expect(badRes.body.error).toContain('Please type a message');

    mockInteractionsCreate.mockResolvedValueOnce(
      (async function* () {
        yield { event_type: 'step.delta', delta: { type: 'text', text: 'Try ' } };
        yield { event_type: 'step.delta', delta: { type: 'text', text: 'Smart India Hackathon!' } };
      })()
    );

    const okRes = await request(app)
      .post('/api/agents/chat/stream')
      .send({
        message: 'Which hackathons should I join?',
        profile: { name: 'Ananya', stage: 'class10', language: 'English' },
      });

    expect(okRes.status).toBe(200);
    expect(okRes.headers['content-type']).toContain('text/event-stream');
    expect(okRes.text).toContain('event: routing');
    expect(okRes.text).toContain('Opportunity Agent');
    expect(okRes.text).toContain('Smart India Hackathon!');
    expect(okRes.text).toContain('event: done');
  });

  it('POST /api/agents/learn/quiz returns mocked 5-question quiz', async () => {
    mockInteractionsCreate.mockResolvedValueOnce({
      id: 'int-quiz',
      output_text: JSON.stringify({
        skillName: 'Python Basics',
        questions: [
          {
            id: 'q1',
            question: 'What is len("AI")?',
            options: ['1', '2', '3', '0'],
            correctIndex: 1,
            explanation: '2 chars',
          },
        ],
      }),
    });

    const res = await request(app)
      .post('/api/agents/learn/quiz')
      .send({ profile: { name: 'Ananya' }, skillName: 'Python Basics' });

    expect(res.status).toBe(200);
    expect(res.body.meta.mode).toBe('live');
    expect(res.body.data.skillName).toBe('Python Basics');
  });

  it('POST /api/agents/opportunities passes google_search tool and returns grounding URLs', async () => {
    mockInteractionsCreate.mockResolvedValueOnce({
      id: 'int-opp',
      steps: [
        {
          type: 'google_search_result',
          results: [{ title: 'SIH Official', url: 'https://www.sih.gov.in/' }],
        },
      ],
      output_text: JSON.stringify({
        searchSummary: 'Found 1 upcoming hackathon',
        opportunities: [
          {
            id: 'sih-1',
            category: 'Hackathon',
            title: 'Smart India Hackathon',
            organizer: 'MoE',
            eligibility: 'Students',
            deadline: '2027-01-20',
            matchScore: 95,
            sourceUrl: 'https://www.sih.gov.in/',
            summary: 'National hackathon',
            whyThis: 'Fits your coding goal',
          },
        ],
      }),
    });

    const res = await request(app)
      .post('/api/agents/opportunities')
      .send({ profile: { name: 'Ananya', stage: 'class10' }, category: 'Hackathon' });

    expect(res.status).toBe(200);
    expect(mockInteractionsCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        tools: [{ type: 'google_search' }],
      })
    );
    expect(res.body.data.isFallbackSample).toBe(false);
    expect(res.body.data.groundingSources).toEqual([
      { title: 'SIH Official', url: 'https://www.sih.gov.in/' },
    ]);
  });

  it('POST /api/notify validates input and returns n8n payload', async () => {
    const invalidRes = await request(app)
      .post('/api/notify')
      .send({ opportunityTitle: 'SIH', deadline: 'invalid-date' });
    expect(invalidRes.status).toBe(400);

    const validRes = await request(app)
      .post('/api/notify')
      .send({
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

  it('POST /api/agents/identity/resume validates empty input and analyzes text resume', async () => {
    const emptyRes = await request(app).post('/api/agents/identity/resume').send({});
    expect(emptyRes.status).toBe(400);

    mockInteractionsCreate.mockResolvedValueOnce({
      id: 'int-res',
      output_text: JSON.stringify({
        overallScore: 82,
        headlineSuggestion: 'Ananya | Biology + Python Explorer',
        strengths: ['Early Python projects'],
        gaps: ['Add GitHub screenshots'],
        tailoredSuggestions: [
          { area: 'Projects', suggestion: 'Pin DNA repo', whyThis: 'Shows proof of work' },
        ],
        whyThisExplanation: 'Evaluated for Class 10 STEM explorer',
      }),
    });

    const okRes = await request(app)
      .post('/api/agents/identity/resume')
      .field('pastedText', 'Ananya Rao — Class 10 student building Python & Biology projects')
      .field('profile', JSON.stringify({ name: 'Ananya', stage: 'class10' }));

    expect(okRes.status).toBe(200);
    expect(okRes.body.meta.mode).toBe('live');
    expect(okRes.body.data.overallScore).toBe(82);
  });

  it('POST /api/agents/identity/interview/evaluate validates qaList and scores answers', async () => {
    const badRes = await request(app)
      .post('/api/agents/identity/interview/evaluate')
      .send({ qaList: [] });
    expect(badRes.status).toBe(400);

    mockInteractionsCreate.mockResolvedValueOnce({
      id: 'int-eval',
      output_text: JSON.stringify({
        overallScore: 88,
        readinessBadge: 'Interview Ready',
        summaryFeedback: 'Great clarity!',
        whyThisExplanation: 'Clear answers',
        perQuestionFeedback: [
          {
            id: 'iq-1',
            question: 'Tell me about yourself',
            score: 9,
            whatWorked: 'Specific example',
            howToImprove: 'Mention impact metric',
            sampleBetterAnswer: 'I built a DNA GC analyzer in Python...',
          },
        ],
      }),
    });

    const okRes = await request(app)
      .post('/api/agents/identity/interview/evaluate')
      .send({
        profile: { name: 'Ananya' },
        qaList: [{ id: 'iq-1', question: 'Tell me about yourself', answer: 'I like bio & code' }],
      });

    expect(okRes.status).toBe(200);
    expect(okRes.body.data.overallScore).toBe(88);
    expect(okRes.body.data.readinessBadge).toBe('Interview Ready');
  });

  it('PUT & GET /api/profile/:id validates id and persists profile round-trip', async () => {
    const badRes = await request(app).put('/api/profile/bad$id!').send({ profile: {} });
    expect(badRes.status).toBe(400);

    const saveRes = await request(app)
      .put('/api/profile/test-ananya')
      .send({ profile: { name: 'Ananya', stage: 'class10' } });
    expect(saveRes.status).toBe(200);
    expect(saveRes.body.ok).toBe(true);

    const getRes = await request(app).get('/api/profile/test-ananya');
    expect(getRes.status).toBe(200);
    expect(getRes.body.profile.name).toBe('Ananya');
  });
});
