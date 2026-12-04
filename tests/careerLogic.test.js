import { describe, expect, it } from 'vitest';
import {
  adaptWeeklyPlan,
  computeNextBestStep,
  computeRoadmapProgress,
  validateChatRequest,
  validateInterviewEvalRequest,
  validateNotifyPayload,
  validateProfileId,
} from '../server/src/utils/careerLogic.js';

describe('computeNextBestStep rules', () => {
  it('routes to discover when no career path has been chosen yet', () => {
    const step = computeNextBestStep({ name: 'Ananya', stage: 'class10' });
    expect(step.ctaTab).toBe('discover');
    expect(step.title).toContain('Discovery');
  });

  it('routes to roadmap when chosenPath exists but 0 milestones are completed', () => {
    const step = computeNextBestStep({
      chosenPath: { id: 'bio', title: 'Bioinformatics & HealthTech AI Engineer' },
      completedMilestones: [],
    });
    expect(step.ctaTab).toBe('roadmap');
    expect(step.description).toContain('Bioinformatics & HealthTech AI Engineer');
  });

  it('routes to learn when milestones exist but 0 skill quizzes are completed', () => {
    const step = computeNextBestStep({
      chosenPath: { id: 'bio', title: 'Bioinformatics' },
      completedMilestones: ['st-1', 'st-2'],
      quizScores: {},
    });
    expect(step.ctaTab).toBe('learn');
    expect(step.whyThis).toContain('2 milestone(s)');
  });

  it('routes to opportunities when quizzes exist but no opportunities are saved', () => {
    const step = computeNextBestStep({
      chosenPath: { id: 'bio', title: 'Bioinformatics' },
      completedMilestones: ['st-1'],
      quizScores: { 'Python Basics': { score: 5, total: 5 } },
      savedOpportunities: [],
    });
    expect(step.ctaTab).toBe('opportunities');
  });

  it('routes to identity when opportunities are saved but resume/interview is missing', () => {
    const step = computeNextBestStep({
      chosenPath: { id: 'bio', title: 'Bioinformatics' },
      completedMilestones: ['st-1'],
      quizScores: { 'Python Basics': { score: 5, total: 5 } },
      savedOpportunities: [{ id: 'opp-sih', title: 'SIH' }],
    });
    expect(step.ctaTab).toBe('identity');
  });

  it('routes to dashboard weekly check-in once all 6 stages are active', () => {
    const step = computeNextBestStep({
      chosenPath: { id: 'bio', title: 'Bioinformatics' },
      completedMilestones: ['st-1'],
      quizScores: { 'Python Basics': { score: 5, total: 5 } },
      savedOpportunities: [{ id: 'opp-sih', title: 'SIH' }],
      resumeReview: { overallScore: 78 },
    });
    expect(step.ctaTab).toBe('dashboard');
  });
});

describe('computeRoadmapProgress calculation', () => {
  const sampleRoadmap = {
    shortTerm: [{ id: 'st-1' }, { id: 'st-2' }, { id: 'st-3' }],
    midTerm: [{ id: 'mt-1' }, { id: 'mt-2' }, { id: 'mt-3' }],
    longTerm: [{ id: 'lt-1' }, { id: 'lt-2' }, { id: 'lt-3' }],
  };

  it('returns zero progress for null or empty roadmap', () => {
    expect(computeRoadmapProgress(null, ['st-1'])).toEqual({
      completed: 0,
      total: 0,
      percent: 0,
    });
  });

  it('calculates rounded percentage across all 3 horizons (4/9 -> 44%)', () => {
    expect(computeRoadmapProgress(sampleRoadmap, ['st-1', 'st-2', 'st-3', 'mt-1'])).toEqual({
      completed: 4,
      total: 9,
      percent: 44,
    });
  });

  it('ignores unknown milestone IDs and deduplicates repeated IDs', () => {
    expect(
      computeRoadmapProgress(sampleRoadmap, ['st-1', 'st-1', 'deleted-milestone'])
    ).toEqual({
      completed: 1,
      total: 9,
      percent: 11,
    });
  });

  it('returns 100% when every milestone is completed', () => {
    expect(
      computeRoadmapProgress(sampleRoadmap, [
        'st-1',
        'st-2',
        'st-3',
        'mt-1',
        'mt-2',
        'mt-3',
        'lt-1',
        'lt-2',
        'lt-3',
      ])
    ).toEqual({
      completed: 9,
      total: 9,
      percent: 100,
    });
  });
});

describe('adaptWeeklyPlan adaptation logic', () => {
  const baseProfile = {
    stage: 'class10',
    language: 'English',
    chosenPath: { id: 'bio', title: 'Bioinformatics & HealthTech AI Engineer' },
    completedMilestones: ['st-1'],
    skills: [{ name: 'Python Basics', currentLevel: 2, targetLevel: 4 }],
  };

  it('creates Week 1 starter plan with learning, project, and opportunity tasks', () => {
    const plan = adaptWeeklyPlan(baseProfile, '');
    expect(plan.weekNumber).toBe(1);
    expect(plan.tasks).toHaveLength(3);
    expect(plan.tasks.map((t) => t.category)).toEqual(['learning', 'project', 'opportunity']);
    expect(plan.nextBestStep.ctaTab).toBe('learn');
  });

  it('increments weekNumber and summarizes completed tasks after a check-in note', () => {
    const profileWithWeek1 = {
      ...baseProfile,
      weeklyPlan: {
        weekNumber: 1,
        tasks: [
          { id: 't1', completed: true },
          { id: 't2', completed: true },
          { id: 't3', completed: false },
        ],
      },
    };
    const nextPlan = adaptWeeklyPlan(
      profileWithWeek1,
      'Finished Python loops and started DNA script'
    );
    expect(nextPlan.weekNumber).toBe(2);
    expect(nextPlan.adaptationNote).toContain('Week 2');
    expect(nextPlan.adaptationNote).toContain('2/3 tasks done');
    expect(nextPlan.adaptationNote).toContain('Finished Python loops');
  });

  it('localizes focusTheme for Hindi and Telugu students', () => {
    const hiPlan = adaptWeeklyPlan({ ...baseProfile, language: 'Hindi' }, '');
    const tePlan = adaptWeeklyPlan({ ...baseProfile, language: 'Telugu' }, '');
    expect(hiPlan.focusTheme).toContain('सप्ताह 1');
    expect(tePlan.focusTheme).toContain('వారం 1');
  });
});

describe('input validation helpers', () => {
  it('validates profile IDs safely', () => {
    expect(validateProfileId('local-student').valid).toBe(true);
    expect(validateProfileId('ananya_10').valid).toBe(true);
    expect(validateProfileId('../etc/passwd').valid).toBe(false);
    expect(validateProfileId('').valid).toBe(false);
    expect(validateProfileId('a'.repeat(65)).valid).toBe(false);
  });

  it('validates chat request message length and history type', () => {
    expect(validateChatRequest({ message: '   ' }).valid).toBe(false);
    expect(validateChatRequest({ message: 'x'.repeat(2001) }).valid).toBe(false);
    expect(validateChatRequest({ message: 'Hi', history: 'bad' }).valid).toBe(false);
    expect(validateChatRequest({ message: 'Which stream after 10th?', history: [] }).valid).toBe(
      true
    );
  });

  it('validates /api/notify payloads and webhook URLs', () => {
    expect(validateNotifyPayload({}).valid).toBe(false);
    expect(
      validateNotifyPayload({ opportunityTitle: 'SIH', deadline: '20-01-2027' }).valid
    ).toBe(false);
    expect(
      validateNotifyPayload({
        opportunityTitle: 'SIH',
        deadline: '2027-01-20',
        webhookUrl: 'ftp://bad.example.com',
      }).valid
    ).toBe(false);

    const ok = validateNotifyPayload({
      studentName: 'Ananya',
      opportunityTitle: 'SIH',
      deadline: '2027-01-20',
      webhookUrl: 'https://n8n.example.com/webhook/test',
    });
    expect(ok.valid).toBe(true);
    expect(ok.value.studentName).toBe('Ananya');
  });

  it('validates mock interview evaluation qaList', () => {
    expect(validateInterviewEvalRequest({ qaList: [] }).valid).toBe(false);
    expect(validateInterviewEvalRequest({ qaList: [{ answer: 'hello' }] }).valid).toBe(false);
    expect(
      validateInterviewEvalRequest({
        qaList: [{ id: 'iq-1', question: 'Tell me about yourself', answer: 'I like bio' }],
      }).valid
    ).toBe(true);
  });
});
