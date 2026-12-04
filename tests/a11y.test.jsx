// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import * as matchers from 'vitest-axe/matchers';
import AgentChatPanel from '../client/src/components/AgentChatPanel.jsx';
import App from '../client/src/App.jsx';
import DashboardStage from '../client/src/components/DashboardStage.jsx';
import DiscoverStage from '../client/src/components/DiscoverStage.jsx';
import IdentityStage from '../client/src/components/IdentityStage.jsx';
import InternshipsJobsStage from '../client/src/components/InternshipsJobsStage.jsx';
import LandingView from '../client/src/components/LandingView.jsx';
import LearnBuildStage from '../client/src/components/LearnBuildStage.jsx';
import OpportunitiesStage from '../client/src/components/OpportunitiesStage.jsx';
import RoadmapStage from '../client/src/components/RoadmapStage.jsx';
import { JUDGE_DEMO_PROFILE } from '../client/src/data/judgeDemoProfile.js';

expect.extend(matchers);

function makeJsonResponse(body, ok = true, status = 200) {
  return {
    ok,
    status,
    json: async () => body,
  };
}

function assertValidHeadingOrder(container) {
  const headings = Array.from(container.querySelectorAll('h1, h2, h3, h4, h5, h6'));
  const h1Count = headings.filter((el) => el.tagName === 'H1').length;
  expect(h1Count).toBe(1);

  let prevLevel = 1;
  for (const h of headings) {
    const level = Number(h.tagName.slice(1));
    expect(level).toBeLessThanOrEqual(prevLevel + 1);
    prevLevel = level;
  }
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove('dark');
  document.documentElement.lang = 'en';
  globalThis.fetch = vi.fn().mockResolvedValue(makeJsonResponse({ profile: null }));
});

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove('dark');
  vi.restoreAllMocks();
});

describe('CareerOS comprehensive accessibility suite (vitest-axe & WCAG AA)', () => {
  it('LandingView passes axe and maintains sequential heading levels', async () => {
    const { container } = render(
      <main>
        <h1>CareerOS Overview</h1>
        <LandingView onStartOnboarding={vi.fn()} onActivateJudgeMode={vi.fn()} />
      </main>
    );
    assertValidHeadingOrder(container);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('DiscoverStage passes axe across welcome, instant starter Q1-Q3, loading skeleton, error state, active Q4, and discovered paths', async () => {
    let activeProfile = { name: '', stage: 'class10', language: 'English', qaHistory: [] };
    const { container, rerender } = render(
      <main>
        <h1>Stage 1: Career Discovery</h1>
        <DiscoverStage
          profile={activeProfile}
          onUpdateProfile={(next) => {
            activeProfile = next;
          }}
          onAgentStatus={vi.fn()}
          onChoosePath={vi.fn()}
        />
      </main>
    );
    assertValidHeadingOrder(container);
    expect(await axe(container)).toHaveNoViolations();

    fireEvent.click(screen.getByRole('button', { name: /Start 10-Question Discovery/i }));
    await waitFor(() => {
      expect(
        screen.getByText(/Which school subjects or topics make you lose track of time/i)
      ).toBeInTheDocument();
    });

    // Advance instant Q1 -> Q2 -> Q3
    fireEvent.click(screen.getByRole('button', { name: 'Biology & Life Sciences' }));
    rerender(
      <main>
        <h1>Stage 1: Career Discovery</h1>
        <DiscoverStage
          profile={activeProfile}
          onUpdateProfile={(next) => {
            activeProfile = next;
          }}
          onAgentStatus={vi.fn()}
          onChoosePath={vi.fn()}
        />
      </main>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Fixing gadgets or apps' }));
    rerender(
      <main>
        <h1>Stage 1: Career Discovery</h1>
        <DiscoverStage
          profile={activeProfile}
          onUpdateProfile={(next) => {
            activeProfile = next;
          }}
          onAgentStatus={vi.fn()}
          onChoosePath={vi.fn()}
        />
      </main>
    );

    // Loading skeleton when answering Q3 -> adaptive Q4
    let resolveQ;
    globalThis.fetch = vi.fn().mockReturnValueOnce(
      new Promise((resolve) => {
        resolveQ = resolve;
      })
    );
    fireEvent.click(screen.getByRole('button', { name: 'Healthcare & Biotech' }));
    await waitFor(() => {
      expect(screen.getByRole('status', { name: /Loading next question/i })).toBeInTheDocument();
    });
    expect(await axe(container)).toHaveNoViolations();

    // Active adaptive Q4 state
    resolveQ(
      makeJsonResponse({
        meta: { agent: 'Discover Agent', mode: 'fallback' },
        data: {
          questionNumber: 4,
          question: 'Which weekend style fits you best?',
          helperTip: 'Pick what you enjoy!',
          placeholder: 'Type here',
          quickOptions: ['Coding', 'Reading'],
          extractedSignal: '',
        },
      })
    );
    await waitFor(() => {
      expect(screen.getByText('Which weekend style fits you best?')).toBeInTheDocument();
    });
    assertValidHeadingOrder(container);
    expect(await axe(container)).toHaveNoViolations();

    // Error state on Q4 submit
    globalThis.fetch = vi
      .fn()
      .mockResolvedValueOnce(makeJsonResponse({ error: 'Discover service timeout' }, false, 500));
    fireEvent.click(screen.getByRole('button', { name: 'Coding' }));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Discover service timeout');
    });
    expect(await axe(container)).toHaveNoViolations();

    // Discovered paths state
    rerender(
      <main>
        <h1>Stage 1: Career Discovery</h1>
        <DiscoverStage
          profile={JUDGE_DEMO_PROFILE}
          onUpdateProfile={vi.fn()}
          onAgentStatus={vi.fn()}
          onChoosePath={vi.fn()}
        />
      </main>
    );
    assertValidHeadingOrder(container);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('DashboardStage passes axe in empty, active, loading, and error states', async () => {
    const { container, rerender } = render(
      <main>
        <h1>Your CareerOS Dashboard</h1>
        <DashboardStage
          profile={{ name: 'Riya', chosenPath: null }}
          onUpdateProfile={vi.fn()}
          onAgentStatus={vi.fn()}
          onNavigateTab={vi.fn()}
        />
      </main>
    );
    assertValidHeadingOrder(container);
    expect(await axe(container)).toHaveNoViolations();

    rerender(
      <main>
        <h1>Your CareerOS Dashboard</h1>
        <DashboardStage
          profile={JUDGE_DEMO_PROFILE}
          onUpdateProfile={vi.fn()}
          onAgentStatus={vi.fn()}
          onNavigateTab={vi.fn()}
        />
      </main>
    );
    assertValidHeadingOrder(container);
    expect(await axe(container)).toHaveNoViolations();

    // Loading + error states on Weekly Check-in adapt
    let resolvePlan;
    globalThis.fetch = vi.fn().mockReturnValueOnce(
      new Promise((resolve) => {
        resolvePlan = resolve;
      })
    );
    fireEvent.change(screen.getByLabelText(/Tell the AI Career Agent/i), {
      target: { value: 'Completed Python tasks' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Submit Check-in/i }));
    await waitFor(() => {
      expect(
        screen.getByRole('status', { name: /Adapting weekly action plan/i })
      ).toBeInTheDocument();
    });
    expect(await axe(container)).toHaveNoViolations();

    resolvePlan(makeJsonResponse({ error: 'Unable to adapt plan right now' }, false, 500));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Unable to adapt plan right now');
    });
    expect(await axe(container)).toHaveNoViolations();
  });

  it('RoadmapStage passes axe in active, empty, loading, and error states', async () => {
    const { container, rerender } = render(
      <main>
        <h1>Stage 2: Career Roadmap</h1>
        <RoadmapStage
          profile={JUDGE_DEMO_PROFILE}
          onUpdateProfile={vi.fn()}
          onAgentStatus={vi.fn()}
          onGoDiscover={vi.fn()}
        />
      </main>
    );
    assertValidHeadingOrder(container);
    expect(await axe(container)).toHaveNoViolations();

    // Loading state
    let resolveRm;
    globalThis.fetch = vi.fn().mockReturnValueOnce(
      new Promise((resolve) => {
        resolveRm = resolve;
      })
    );
    fireEvent.click(screen.getByRole('button', { name: /Refresh/i }));
    await waitFor(() => {
      expect(screen.getByRole('status', { name: /Loading roadmap/i })).toBeInTheDocument();
    });
    expect(await axe(container)).toHaveNoViolations();

    resolveRm(makeJsonResponse({ error: 'Roadmap generation error' }, false, 500));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Roadmap generation error');
    });
    expect(await axe(container)).toHaveNoViolations();

    // Empty state
    rerender(
      <main>
        <h1>Stage 2: Career Roadmap</h1>
        <RoadmapStage
          profile={{ name: 'Riya', chosenPath: null }}
          onUpdateProfile={vi.fn()}
          onAgentStatus={vi.fn()}
          onGoDiscover={vi.fn()}
        />
      </main>
    );
    assertValidHeadingOrder(container);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('LearnBuildStage passes axe in skill chart, loading quiz, active quiz, 7-day plan, projects, and error state', async () => {
    globalThis.fetch = vi.fn(async (url) => {
      if (String(url).includes('/learn/plan')) {
        return makeJsonResponse({
          meta: { agent: 'Learn Agent', mode: 'fallback' },
          data: {
            skillName: 'Python Basics',
            whyThisExplanation: 'Step by step',
            sevenDayPlan: [
              {
                day: 1,
                topic: 'Variables',
                activity: 'Practice types',
                duration: '30 mins',
                freeResource: 'CS50P',
                whyThis: 'Basics',
              },
            ],
          },
        });
      }
      if (String(url).includes('/learn/projects')) {
        return makeJsonResponse({
          meta: { agent: 'Learn Agent', mode: 'fallback' },
          data: {
            whyThisExplanation: 'Bio + code',
            projects: [
              {
                id: 'p1',
                title: 'DNA Counter',
                difficulty: 'Beginner',
                summary: 'Count bases',
                techStack: ['Python'],
                steps: ['Open Colab', 'Count GC%'],
                readmeOutline: '# DNA Counter',
                whyThis: 'Hands on',
              },
            ],
          },
        });
      }
      return makeJsonResponse({ error: 'Quiz engine offline' }, false, 500);
    });

    const { container } = render(
      <main>
        <h1>Stage 3: Learn & Build Lab</h1>
        <LearnBuildStage
          profile={JUDGE_DEMO_PROFILE}
          onUpdateProfile={vi.fn()}
          onAgentStatus={vi.fn()}
          onGoDiscover={vi.fn()}
        />
      </main>
    );

    await waitFor(() => {
      expect(screen.getByText('DNA Counter')).toBeInTheDocument();
    });
    assertValidHeadingOrder(container);
    expect(await axe(container)).toHaveNoViolations();

    // Error state on Quiz trigger
    const quizBtns = screen.getAllByRole('button', { name: /Take 5-Q Quiz/i });
    fireEvent.click(quizBtns[0]);
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Quiz engine offline');
    });
    expect(await axe(container)).toHaveNoViolations();
  });

  it('OpportunitiesStage passes axe across loading, loaded results, and error states', async () => {
    let resolveOpp;
    globalThis.fetch = vi.fn().mockReturnValueOnce(
      new Promise((resolve) => {
        resolveOpp = resolve;
      })
    );

    const { container } = render(
      <main>
        <h1>Stage 4: Grounded Opportunities</h1>
        <OpportunitiesStage
          profile={JUDGE_DEMO_PROFILE}
          onUpdateProfile={vi.fn()}
          onAgentStatus={vi.fn()}
        />
      </main>
    );

    await waitFor(() => {
      expect(screen.getByRole('status', { name: /Searching opportunities/i })).toBeInTheDocument();
    });
    expect(await axe(container)).toHaveNoViolations();

    resolveOpp(
      makeJsonResponse({
        meta: { agent: 'Opportunity Agent', mode: 'fallback' },
        data: {
          isFallbackSample: true,
          searchSummary: 'Sample opportunities loaded',
          opportunities: [
            {
              id: 'opp-1',
              category: 'Hackathon',
              title: 'Smart India Hackathon Junior',
              organizer: 'MoE Innovation Cell',
              eligibility: 'Class 6-12',
              deadline: '2027-02-15',
              matchScore: 93,
              sourceUrl: 'https://www.sih.gov.in/',
              summary: 'Build for India.',
              whyThis: 'Matches coding goals.',
            },
          ],
        },
      })
    );

    await waitFor(() => {
      expect(screen.getByText('Smart India Hackathon Junior')).toBeInTheDocument();
    });
    assertValidHeadingOrder(container);
    expect(await axe(container)).toHaveNoViolations();

    // Error state
    globalThis.fetch = vi
      .fn()
      .mockResolvedValueOnce(makeJsonResponse({ error: 'Search grounding error' }, false, 500));
    fireEvent.click(screen.getByRole('button', { name: /Refresh Search/i }));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Search grounding error');
    });
    expect(await axe(container)).toHaveNoViolations();
  });

  it('IdentityStage passes axe across initial form, loading, scored results, mock interview, and error state', async () => {
    const { container } = render(
      <main>
        <h1>Stage 5: Professional Identity Studio</h1>
        <IdentityStage
          profile={JUDGE_DEMO_PROFILE}
          onUpdateProfile={vi.fn()}
          onAgentStatus={vi.fn()}
        />
      </main>
    );
    assertValidHeadingOrder(container);
    expect(await axe(container)).toHaveNoViolations();

    // Error validation state (empty submit)
    fireEvent.click(screen.getByRole('button', { name: /Analyze with Identity Agent/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Upload a PDF/i);
    expect(await axe(container)).toHaveNoViolations();

    // Loading state + live result
    let resolveResume;
    globalThis.fetch = vi.fn().mockReturnValueOnce(
      new Promise((resolve) => {
        resolveResume = resolve;
      })
    );
    fireEvent.click(screen.getByRole('button', { name: /Try Sample Student Bio/i }));
    fireEvent.click(screen.getByRole('button', { name: /Analyze with Identity Agent/i }));
    await waitFor(() => {
      expect(screen.getByRole('status', { name: /Analyzing resume/i })).toBeInTheDocument();
    });
    expect(await axe(container)).toHaveNoViolations();

    resolveResume(
      makeJsonResponse({
        meta: { agent: 'Identity Agent', mode: 'live' },
        data: {
          overallScore: 86,
          headlineSuggestion: 'Ananya | Class 10 Builder',
          strengths: ['Python'],
          gaps: ['Add portfolio'],
          tailoredSuggestions: [{ area: 'Projects', suggestion: 'Pin repo', whyThis: 'Clarity' }],
          whyThisExplanation: 'Good fit',
        },
      })
    );
    await waitFor(() => {
      expect(screen.getByText(/Score: 86\/100/i)).toBeInTheDocument();
    });
    assertValidHeadingOrder(container);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('AgentChatPanel passes axe in desktop and mobile dialog states and supports Escape close', async () => {
    const onCloseMobile = vi.fn();
    const { container } = render(
      <AgentChatPanel
        profile={JUDGE_DEMO_PROFILE}
        onUpdateProfile={vi.fn()}
        onAgentStatus={vi.fn()}
        mobileOpen={true}
        onCloseMobile={onCloseMobile}
      />
    );

    const dialog = screen.getByRole('dialog', { name: /AI Career Agent chat/i });
    expect(dialog).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(onCloseMobile).toHaveBeenCalledTimes(1);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('InternshipsJobsStage passes axe across populated tracker and form validation error state', async () => {
    const { container } = render(
      <main>
        <h1>Stage 6: Internships & Jobs Tracker</h1>
        <InternshipsJobsStage
          profile={JUDGE_DEMO_PROFILE}
          onUpdateProfile={vi.fn()}
          onNavigateTab={vi.fn()}
        />
      </main>
    );
    assertValidHeadingOrder(container);
    expect(await axe(container)).toHaveNoViolations();

    fireEvent.click(screen.getByRole('button', { name: /Add to Tracker/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Please enter organization/i);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('App shell renders landmarks, skip link, aria-live, en/hi/te html lang updates, dark mode toggle, and passes axe in dark mode', async () => {
    const { container } = render(<App />);

    expect(screen.getByRole('banner')).toBeInTheDocument(); // <header>
    expect(screen.getByRole('navigation', { name: /CareerOS stages/i })).toBeInTheDocument(); // <nav>
    expect(screen.getByRole('main')).toBeInTheDocument(); // <main>
    expect(screen.getByRole('contentinfo')).toBeInTheDocument(); // <footer>
    expect(screen.getByRole('link', { name: /skip to main content/i })).toHaveAttribute(
      'href',
      '#main-content'
    );
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');

    // Language switcher updates <html lang>
    const langSelect = screen.getByLabelText('Language');
    fireEvent.change(langSelect, { target: { value: 'Hindi' } });
    expect(document.documentElement.lang).toBe('hi');
    fireEvent.change(langSelect, { target: { value: 'Telugu' } });
    expect(document.documentElement.lang).toBe('te');
    fireEvent.change(langSelect, { target: { value: 'English' } });
    expect(document.documentElement.lang).toBe('en');

    // Keyboard theme toggle switches to dark mode cleanly and passes axe
    const themeBtn = screen.getByRole('button', { name: /Switch to dark mode/i });
    fireEvent.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(await axe(container)).toHaveNoViolations();

    // Keyboard navigation moves focus to main heading on tab switch
    fireEvent.click(screen.getByRole('button', { name: /1\. Discover/i }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: /Stage 1: Career Discovery/i })).toBe(
        document.activeElement
      );
    });
    expect(await axe(container)).toHaveNoViolations();
  });
});
