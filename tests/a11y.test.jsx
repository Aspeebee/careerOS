// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import * as matchers from 'vitest-axe/matchers';
import App from '../client/src/App.jsx';
import DashboardStage from '../client/src/components/DashboardStage.jsx';
import DiscoverStage from '../client/src/components/DiscoverStage.jsx';
import LandingView from '../client/src/components/LandingView.jsx';
import RoadmapStage from '../client/src/components/RoadmapStage.jsx';
import { JUDGE_DEMO_PROFILE } from '../client/src/data/judgeDemoProfile.js';

expect.extend(matchers);

beforeEach(() => {
  localStorage.clear();
  globalThis.fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ profile: null }),
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('CareerOS automated accessibility (vitest-axe)', () => {
  it('LandingView has zero axe accessibility violations', async () => {
    const { container } = render(
      <main>
        <h1>CareerOS Overview</h1>
        <LandingView onStartOnboarding={vi.fn()} onActivateJudgeMode={vi.fn()} />
      </main>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('DiscoverStage welcome onboarding has zero axe accessibility violations', async () => {
    const { container } = render(
      <main>
        <h1>Stage 1: Career Discovery</h1>
        <DiscoverStage
          profile={{ name: '', stage: 'class10', language: 'English', qaHistory: [] }}
          onUpdateProfile={vi.fn()}
          onAgentStatus={vi.fn()}
          onChoosePath={vi.fn()}
        />
      </main>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('DashboardStage (with Next Best Step & Journey Tracker) has zero axe accessibility violations', async () => {
    const { container } = render(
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
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('RoadmapStage (with ProgressRing & milestones) has zero axe accessibility violations', async () => {
    const { container } = render(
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
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('App shell renders skip-to-content link, live status region, and passes axe', async () => {
    const { container } = render(<App />);
    const skipLink = screen.getByRole('link', { name: /skip to main content/i });
    expect(skipLink).toHaveAttribute('href', '#main-content');
    expect(document.documentElement.lang).toBe('en');

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
