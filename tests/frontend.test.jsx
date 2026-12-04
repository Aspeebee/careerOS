// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../client/src/App.jsx';
import DashboardStage from '../client/src/components/DashboardStage.jsx';
import RoadmapStage from '../client/src/components/RoadmapStage.jsx';
import ProgressRing from '../client/src/components/roadmap/ProgressRing.jsx';
import { JUDGE_DEMO_PROFILE } from '../client/src/data/judgeDemoProfile.js';
import { UI_TEXT } from '../client/src/utils/i18n.js';

beforeEach(() => {
  localStorage.clear();
  document.documentElement.lang = 'en';
  globalThis.fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ profile: null }),
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Next Best Step card (DashboardStage)', () => {
  it('renders the Next Best Step recommendation, triggers CTA navigation, and toggles Why this explanation', () => {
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

describe('Roadmap progress ring (ProgressRing & RoadmapStage)', () => {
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
    const updatedProfile = onUpdateProfile.mock.calls[0][0];
    expect(updatedProfile.completedMilestones).toContain('mt-2');
    expect(updatedProfile.completedMilestones).toHaveLength(5);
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
