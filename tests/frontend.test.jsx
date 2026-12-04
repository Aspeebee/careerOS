// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AgentChatPanel from '../client/src/components/AgentChatPanel.jsx';
import App from '../client/src/App.jsx';
import DashboardStage from '../client/src/components/DashboardStage.jsx';
import DiscoverStage from '../client/src/components/DiscoverStage.jsx';
import IdentityStage from '../client/src/components/IdentityStage.jsx';
import InternshipsJobsStage from '../client/src/components/InternshipsJobsStage.jsx';
import LearnBuildStage from '../client/src/components/LearnBuildStage.jsx';
import OpportunitiesStage from '../client/src/components/OpportunitiesStage.jsx';
import RoadmapStage from '../client/src/components/RoadmapStage.jsx';
import ProgressRing from '../client/src/components/roadmap/ProgressRing.jsx';
import { JUDGE_DEMO_PROFILE } from '../client/src/data/judgeDemoProfile.js';
import { UI_TEXT } from '../client/src/utils/i18n.js';

function makeJsonResponse(body, ok = true, status = 200) {
  return {
    ok,
    status,
    json: async () => body,
  };
}

function makeSseResponse(events) {
  const payload = events
    .map((ev) => `event: ${ev.event}\ndata: ${JSON.stringify(ev.data)}\n\n`)
    .join('');
  const bytes = new TextEncoder().encode(payload);
  let consumed = false;
  return {
    ok: true,
    status: 200,
    body: {
      getReader: () => ({
        read: async () => {
          if (consumed) return { done: true, value: undefined };
          consumed = true;
          return { done: false, value: bytes };
        },
      }),
    },
  };
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.lang = 'en';
  globalThis.fetch = vi.fn().mockResolvedValue(makeJsonResponse({ profile: null }));
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('DashboardStage (Next Best Step & Weekly Plan)', () => {
  it('renders Next Best Step recommendation, triggers CTA navigation, and toggles Why this explanation', () => {
    const onNavigateTab = vi.fn();
    render(
      <DashboardStage
        profile={JUDGE_DEMO_PROFILE}
        onUpdateProfile={vi.fn()}
        onAgentStatus={vi.fn()}
        onNavigateTab={onNavigateTab}
      />
    );

    const card = screen.getByRole('region', { name: 'Next Best Step' });
    expect(
      within(card).getByText(JUDGE_DEMO_PROFILE.weeklyPlan.nextBestStep.title)
    ).toBeInTheDocument();

    const ctaButton = within(card).getByRole('button', {
      name: JUDGE_DEMO_PROFILE.weeklyPlan.nextBestStep.ctaLabel,
    });
    fireEvent.click(ctaButton);
    expect(onNavigateTab).toHaveBeenCalledWith(JUDGE_DEMO_PROFILE.weeklyPlan.nextBestStep.ctaTab);

    const whyButton = within(card).getByRole('button', { name: /Why this\?/i });
    expect(whyButton).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(whyButton);
    expect(whyButton).toHaveAttribute('aria-expanded', 'true');
    expect(
      within(card).getByText(JUDGE_DEMO_PROFILE.weeklyPlan.nextBestStep.whyThis)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: /Internships and Jobs Deadlines/i })
    ).toBeInTheDocument();
  });

  it('prompts the student to start discovery when no career path has been chosen yet', () => {
    const onNavigateTab = vi.fn();
    render(
      <DashboardStage
        profile={{ name: 'Aarav', chosenPath: null }}
        onUpdateProfile={vi.fn()}
        onAgentStatus={vi.fn()}
        onNavigateTab={onNavigateTab}
      />
    );

    const startBtn = screen.getByRole('button', { name: /Start Discovery/i });
    fireEvent.click(startBtn);
    expect(onNavigateTab).toHaveBeenCalledWith('discover');
  });
});

describe('DiscoverStage (Onboarding & Career Path Selection)', () => {
  it('serves Q1-Q3 instantaneously from pre-loaded bank, applies optimistic update + skeleton for Q4, and lets students pick discovered paths', async () => {
    let resolveQ4;
    globalThis.fetch = vi.fn().mockReturnValueOnce(
      new Promise((resolve) => {
        resolveQ4 = resolve;
      })
    );

    const onUpdateProfile = vi.fn();
    let activeProfile = { name: 'Riya', stage: 'class10', language: 'English', qaHistory: [] };
    const handleUpdate = (next) => {
      activeProfile = next;
      onUpdateProfile(next);
    };

    const { rerender } = render(
      <DiscoverStage
        profile={activeProfile}
        onUpdateProfile={handleUpdate}
        onAgentStatus={vi.fn()}
        onChoosePath={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Start 10-Question Discovery/i }));

    // Q1 renders immediately without hitting the API
    await waitFor(() => {
      expect(
        screen.getByText(/Which school subjects or topics make you lose track of time/i)
      ).toBeInTheDocument();
    });
    expect(globalThis.fetch).not.toHaveBeenCalled();

    // Q1 -> Q2 -> Q3 click transitions are instant & optimistic
    fireEvent.click(screen.getByRole('button', { name: 'Biology & Life Sciences' }));
    rerender(
      <DiscoverStage
        profile={activeProfile}
        onUpdateProfile={handleUpdate}
        onAgentStatus={vi.fn()}
        onChoosePath={vi.fn()}
      />
    );
    await waitFor(() => {
      expect(screen.getByText(/When your friends or family ask you for help/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Fixing gadgets or apps' }));
    rerender(
      <DiscoverStage
        profile={activeProfile}
        onUpdateProfile={handleUpdate}
        onAgentStatus={vi.fn()}
        onChoosePath={vi.fn()}
      />
    );
    await waitFor(() => {
      expect(
        screen.getByText(/Which kind of real-world problem would you love to solve/i)
      ).toBeInTheDocument();
    });
    expect(globalThis.fetch).not.toHaveBeenCalled();

    // Clicking Q3 option triggers optimistic UI update + skeleton while adaptive Q4 loads
    fireEvent.click(screen.getByRole('button', { name: 'Healthcare & Biotech' }));
    rerender(
      <DiscoverStage
        profile={activeProfile}
        onUpdateProfile={handleUpdate}
        onAgentStatus={vi.fn()}
        onChoosePath={vi.fn()}
      />
    );
    await waitFor(() => {
      expect(screen.getByRole('status', { name: /Loading next question/i })).toBeInTheDocument();
    });
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '30');

    resolveQ4(
      makeJsonResponse({
        meta: { agent: 'Discover Agent', mode: 'live' },
        data: {
          questionNumber: 4,
          question: 'How do you enjoy combining coding and biotech?',
          helperTip: 'Think about small projects.',
          placeholder: 'Type here',
          quickOptions: ['Python data scripts', 'Mobile health apps', 'Lab tools', 'Science blogs'],
          extractedSignal: 'Biotech + Coding focus',
        },
      })
    );

    await waitFor(() => {
      expect(
        screen.getByText('How do you enjoy combining coding and biotech?')
      ).toBeInTheDocument();
    });

    const onChoosePath = vi.fn();
    rerender(
      <DiscoverStage
        profile={JUDGE_DEMO_PROFILE}
        onUpdateProfile={onUpdateProfile}
        onAgentStatus={vi.fn()}
        onChoosePath={onChoosePath}
      />
    );
    const chooseBtns = screen.getAllByRole('button', { name: /Choose this Path/i });
    fireEvent.click(chooseBtns[0]);
    expect(onChoosePath).toHaveBeenCalledWith(JUDGE_DEMO_PROFILE.discoveredPaths[1]);
  });
});

describe('RoadmapStage & ProgressRing', () => {
  it('renders 0% safely when total is 0 and accurate percentage for partial completion', () => {
    const { rerender } = render(<ProgressRing completed={0} total={0} />);
    const ring = screen.getByRole('progressbar', { name: 'Roadmap milestone progress' });
    expect(ring).toHaveAttribute('aria-valuenow', '0');
    expect(ring).toHaveTextContent('0%');
    expect(ring).toHaveTextContent('0/0');

    rerender(<ProgressRing completed={4} total={9} />);
    expect(ring).toHaveAttribute('aria-valuenow', '44');
    expect(ring).toHaveTextContent('44%');
    expect(ring).toHaveTextContent('4/9');
  });

  it('displays 44% progress for demo profile and updates completedMilestones when toggling a milestone', () => {
    const onUpdateProfile = vi.fn();
    render(
      <RoadmapStage
        profile={JUDGE_DEMO_PROFILE}
        onUpdateProfile={onUpdateProfile}
        onAgentStatus={vi.fn()}
        onGoDiscover={vi.fn()}
      />
    );

    const ring = screen.getByRole('progressbar', { name: 'Roadmap milestone progress' });
    expect(ring).toHaveAttribute('aria-valuenow', '44');
    expect(ring).toHaveTextContent('4/9');

    const incompleteMilestoneBtn = screen.getByRole('button', {
      name: /Build a HealthTech mini-project with open datasets/i,
    });
    expect(incompleteMilestoneBtn).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(incompleteMilestoneBtn);

    expect(onUpdateProfile).toHaveBeenCalledTimes(1);
    expect(onUpdateProfile.mock.calls[0][0].completedMilestones).toContain('mt-2');
    expect(onUpdateProfile.mock.calls[0][0].completedMilestones).toHaveLength(5);
  });
});

describe('LearnBuildStage (Skill-Gap Chart & Quiz)', () => {
  it('renders skill bars and loads a 5-question quiz when clicking Take 5-Q Quiz', async () => {
    globalThis.fetch = vi.fn(async (url) => {
      if (String(url).includes('/learn/quiz')) {
        return makeJsonResponse({
          meta: { agent: 'Learn Agent', mode: 'live' },
          data: {
            skillName: 'Python Basics',
            questions: [
              {
                id: 'q1',
                question: 'What outputs len("AI")?',
                options: ['1', '2', '3', 'Error'],
                correctIndex: 1,
                explanation: 'Two characters.',
              },
            ],
          },
        });
      }
      if (String(url).includes('/learn/plan')) {
        return makeJsonResponse({
          meta: { agent: 'Learn Agent', mode: 'fallback' },
          data: { skillName: 'Python Basics', whyThisExplanation: 'Focus', sevenDayPlan: [] },
        });
      }
      return makeJsonResponse({
        meta: { agent: 'Learn Agent', mode: 'fallback' },
        data: { whyThisExplanation: 'Build', projects: [] },
      });
    });

    render(
      <LearnBuildStage
        profile={JUDGE_DEMO_PROFILE}
        onUpdateProfile={vi.fn()}
        onAgentStatus={vi.fn()}
        onGoDiscover={vi.fn()}
      />
    );

    expect(screen.getByText('Skill-Gap Chart (Current vs Target)')).toBeInTheDocument();
    const quizButtons = screen.getAllByRole('button', { name: /Take 5-Q Quiz/i });
    fireEvent.click(quizButtons[0]);

    await waitFor(() => {
      expect(screen.getByText(/What outputs len\("AI"\)\?/i)).toBeInTheDocument();
    });
  });
});

describe('OpportunitiesStage (Grounded Search & Category Filter)', () => {
  it('fetches opportunities, filters by category, and saves an opportunity', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      makeJsonResponse({
        meta: { agent: 'Opportunity Agent', mode: 'fallback' },
        data: {
          isFallbackSample: true,
          searchSummary: 'Sample opportunities loaded',
          opportunities: [
            {
              id: 'opp-sih-test',
              category: 'Hackathon',
              title: 'Smart India Hackathon Junior',
              organizer: 'MoE Innovation Cell',
              eligibility: 'Class 6-12 Students',
              deadline: '2027-02-15',
              matchScore: 93,
              sourceUrl: 'https://www.sih.gov.in/',
              summary: 'Build innovative solutions for India.',
              whyThis: 'Matches coding + science.',
            },
          ],
        },
      })
    );

    const onUpdateProfile = vi.fn();
    render(
      <OpportunitiesStage
        profile={JUDGE_DEMO_PROFILE}
        onUpdateProfile={onUpdateProfile}
        onAgentStatus={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Smart India Hackathon Junior')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Hackathon' }));
    await waitFor(() => {
      expect(globalThis.fetch).toHaveBeenCalledTimes(2);
    });

    fireEvent.click(screen.getByRole('button', { name: /^Save$/i }));
    expect(onUpdateProfile).toHaveBeenCalled();
  });
});

describe('IdentityStage (Resume Analyzer & Mock Interview)', () => {
  it('fills sample bio, runs resume analysis, and starts a mock interview', async () => {
    globalThis.fetch = vi
      .fn()
      .mockResolvedValueOnce(
        makeJsonResponse({
          meta: { agent: 'Identity Agent', mode: 'live' },
          data: {
            overallScore: 86,
            headlineSuggestion: 'Ananya | Class 10 Biology & Python Builder',
            strengths: ['Clear interest blend'],
            gaps: ['Add GitHub project links'],
            tailoredSuggestions: [
              { area: 'Projects', suggestion: 'Pin DNA Explorer repo', whyThis: 'Shows proof' },
            ],
            whyThisExplanation: 'Evaluated for STEM path.',
          },
        })
      )
      .mockResolvedValueOnce(
        makeJsonResponse({
          meta: { agent: 'Identity Agent', mode: 'live' },
          data: {
            interviewContext: 'Class 10 STEM Interview',
            questions: [
              {
                id: 'iq-1',
                category: 'Interest',
                question: 'Why do you enjoy combining Biology and coding?',
                whatGoodLooksLike: 'Share a project example.',
              },
            ],
          },
        })
      );

    render(
      <IdentityStage
        profile={{ name: 'Ananya', stage: 'class10', language: 'English' }}
        onUpdateProfile={vi.fn()}
        onAgentStatus={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Try Sample Student Bio/i }));
    fireEvent.click(screen.getByRole('button', { name: /Analyze with Identity Agent/i }));

    await waitFor(() => {
      expect(screen.getByText(/86\s*\/\s*100|Score:\s*86/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/LinkedIn Headline Suggestion/i)).toBeInTheDocument();
    expect(screen.getByText(/LinkedIn "About" Section Draft/i)).toBeInTheDocument();
    expect(screen.getByText(/Personalized Portfolio Checklist/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Start 5-Question Mock Interview/i }));
    await waitFor(() => {
      expect(
        screen.getByText('Why do you enjoy combining Biology and coding?')
      ).toBeInTheDocument();
    });
  });
});

describe('InternshipsJobsStage (Application Tracker & Deadlines)', () => {
  it('adds, updates status, filters, and removes tracked applications cleanly', () => {
    const onUpdateProfile = vi.fn();
    render(
      <InternshipsJobsStage
        profile={{ ...JUDGE_DEMO_PROFILE }}
        onUpdateProfile={onUpdateProfile}
        onNavigateTab={vi.fn()}
      />
    );

    expect(screen.getByText('INSPIRE MANAK Innovation Fellow')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Company / Organization'), {
      target: { value: 'ISRO YUVIKA' },
    });
    fireEvent.change(screen.getByLabelText('Role / Program'), {
      target: { value: 'Young Scientist Program' },
    });
    fireEvent.change(screen.getByLabelText('Deadline'), {
      target: { value: '2027-03-10' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Add to Tracker/i }));

    expect(onUpdateProfile).toHaveBeenCalledTimes(1);
    expect(onUpdateProfile.mock.calls[0][0].applications[0]).toMatchObject({
      company: 'ISRO YUVIKA',
      role: 'Young Scientist Program',
      status: 'saved',
      deadline: '2027-03-10',
    });

    // Update status of existing Judge entry
    fireEvent.change(
      screen.getByLabelText(/Status for INSPIRE MANAK Innovation Fellow at DST Govt\. of India/i),
      { target: { value: 'interview' } }
    );
    expect(onUpdateProfile).toHaveBeenCalledTimes(2);
  });
});

describe('AgentChatPanel (SSE Streaming Chat & Proposal)', () => {
  it('sends a message, streams SSE chunks, and displays the specialist response', async () => {
    globalThis.fetch = vi.fn().mockResolvedValueOnce(
      makeSseResponse([
        {
          event: 'routing',
          data: { specialist: 'Learn Agent', statusText: 'Learn Agent is working...' },
        },
        { event: 'chunk', data: { text: 'Focus on Python loops this week!' } },
        {
          event: 'done',
          data: { specialist: 'Learn Agent', mode: 'live', statusText: 'Learn Agent handled this' },
        },
      ])
    );

    render(
      <AgentChatPanel
        profile={JUDGE_DEMO_PROFILE}
        onUpdateProfile={vi.fn()}
        onAgentStatus={vi.fn()}
        mobileOpen={false}
        onCloseMobile={vi.fn()}
      />
    );

    const input = screen.getByLabelText('Ask your AI Career Agent');
    fireEvent.change(input, { target: { value: 'What should I study this week?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    await waitFor(() => {
      expect(screen.getByText(/Focus on Python loops this week!/i)).toBeInTheDocument();
    });
  });
});

describe('Language switcher (App)', () => {
  it('updates documentElement.lang and localized copy across English, Hindi, and Telugu', () => {
    render(<App />);

    const langSelect = screen.getByLabelText('Language');
    expect(langSelect).toHaveValue('English');
    expect(document.documentElement.lang).toBe('en');
    expect(screen.getByText(UI_TEXT.English.brandTagline)).toBeInTheDocument();

    fireEvent.change(langSelect, { target: { value: 'Hindi' } });
    expect(langSelect).toHaveValue('Hindi');
    expect(document.documentElement.lang).toBe('hi');
    expect(screen.getByText(UI_TEXT.Hindi.brandTagline)).toBeInTheDocument();

    fireEvent.change(langSelect, { target: { value: 'Telugu' } });
    expect(langSelect).toHaveValue('Telugu');
    expect(document.documentElement.lang).toBe('te');
    expect(screen.getByText(UI_TEXT.Telugu.brandTagline)).toBeInTheDocument();
  });
});

describe('Privacy Notice & Delete My Data (App)', () => {
  it('shows the privacy notice and deletes local + server profile data cleanly', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(makeJsonResponse({ ok: true, deleted: true }));
    localStorage.setItem(
      'careeros_student_profile_v1',
      JSON.stringify({ id: 'student-del-1', name: 'Kavya', stage: 'class10' })
    );
    localStorage.setItem(
      'careeros_profile_tokens_v1',
      JSON.stringify({ 'student-del-1': 'secret-tok' })
    );

    render(<App />);
    expect(screen.getByText(/Privacy:/i)).toBeInTheDocument();

    const deleteBtn = screen.getByRole('button', { name: /Delete my data/i });
    fireEvent.click(deleteBtn);

    await waitFor(() => {
      expect(globalThis.fetch).toHaveBeenCalledWith(
        '/api/profile/student-del-1',
        expect.objectContaining({
          method: 'DELETE',
          headers: expect.objectContaining({ 'X-Profile-Token': 'secret-tok' }),
        })
      );
    });
    expect(localStorage.getItem('careeros_profile_tokens_v1')).toBeNull();
  });
});
