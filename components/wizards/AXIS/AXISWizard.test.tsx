import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AXISWizard from './AXISWizard';
import { generateAXISInsight } from '../../../services/AXISService';

const mocks = vi.hoisted(() => ({
  linkInsight: vi.fn(),
  setIntegratedInsights: vi.fn(),
  updateSessionData: vi.fn(),
  updateSessionStatus: vi.fn(),
}));

const session = {
  id: 'axis-session-1',
  title: 'Test session',
  intention: 'See the pattern clearly',
  activityType: 'ai-conversation',
  status: 'active',
  createdAt: '2026-08-12T00:00:00.000Z',
};

const anchor = {
  id: 'axis-anchor-1',
  content: 'Stay present',
  mode: 'identity',
  createdAt: '2026-08-12T00:00:00.000Z',
  updatedAt: '2026-08-12T00:00:00.000Z',
};

const brief = {
  userPatterns: { coreDynamic: 'Pattern', typicalDefenses: '', blindSpots: '', triggers: '' },
  sessionFindings: {
    presentingToRoot: 'Root',
    keyInsight: 'Insight',
    shift: 'Yes',
    successCriteriaMet: 'Met',
  },
  analystNotes: { effective: '', avoid: '' },
  openThreads: [],
  nextSession: { entryPoint: '', hypothesisToTest: '' },
  cumulativeContext: '',
  generatedAt: '2026-08-12T01:00:00.000Z',
};

const generatedInsight = {
  id: 'axis-insight-1',
  source: 'AXIS',
  mindToolReport: 'Enriched report',
};

vi.mock('./hooks/useAXISAnchor', () => ({
  useAXISAnchor: () => ({
    anchor,
    hasAnchor: true,
    saveAnchor: vi.fn(),
    createAnchor: vi.fn(),
  }),
}));

vi.mock('./hooks/useAXISSessions', () => ({
  useAXISSessions: () => ({
    sessions: [],
    saveError: null,
    clearSaveError: vi.fn(),
    createSession: vi.fn(() => session),
    updateSessionStatus: mocks.updateSessionStatus,
    updateRefinedIntention: vi.fn(),
    updateSessionData: mocks.updateSessionData,
    linkInsight: mocks.linkInsight,
  }),
}));

vi.mock('./hooks/useAXISRPL', () => ({ useAXISRPL: () => null }));

vi.mock('../../../contexts/InsightsContext', () => ({
  useInsightsContext: () => ({ setIntegratedInsights: mocks.setIntegratedInsights }),
}));

vi.mock('../../../services/AXISService', () => ({
  generateAXISInsight: vi.fn(),
  loadPreviousSynthesis: vi.fn().mockResolvedValue(null),
}));

vi.mock('./views/AXISDashboard', () => ({
  default: ({ onStartFraming }: { onStartFraming: () => void }) => (
    <button onClick={onStartFraming}>Start framing</button>
  ),
}));

vi.mock('./views/AXISFraming', () => ({
  default: ({ onComplete }: { onComplete: (...args: unknown[]) => void }) => (
    <button onClick={() => onComplete(session.title, session.intention, undefined, 'ai-conversation')}>
      Complete framing
    </button>
  ),
}));

vi.mock('./views/AXISModePicker', () => ({
  default: ({ onStartNative }: { onStartNative: () => void }) => (
    <button onClick={onStartNative}>Start native session</button>
  ),
}));

vi.mock('./views/AXISLiveSession', () => ({
  default: ({ onSessionEnd }: { onSessionEnd: (history: unknown[]) => void }) => (
    <button onClick={() => onSessionEnd([])}>End session</button>
  ),
}));

vi.mock('./views/AXISSynthesis', () => ({
  default: ({ onComplete }: { onComplete: (value: unknown) => void }) => (
    <button onClick={() => onComplete(brief)}>Complete synthesis</button>
  ),
}));

vi.mock('./views/AXISBridge', () => ({ default: () => null }));
vi.mock('./views/AXISWaiting', () => ({ default: () => null }));
vi.mock('./views/AXISReflection', () => ({ default: () => null }));
vi.mock('./views/AXISClosure', () => ({ default: () => null }));
vi.mock('./views/AXISHistory', () => ({ default: () => null }));
vi.mock('./views/AXISMetaSynthesis', () => ({ default: () => null }));
vi.mock('./views/AXISMemoryMap', () => ({ default: () => null }));
vi.mock('./components/AXISRPLBanner', () => ({ default: () => null }));

describe('AXISWizard insight persistence', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    let insights = [{ ...generatedInsight, mindToolReport: 'Initial report' }];
    mocks.setIntegratedInsights.mockImplementation(updater => {
      insights = updater(insights);
      return insights;
    });
    vi.mocked(generateAXISInsight).mockResolvedValue(generatedInsight as never);
  });

  it('stores the final synthesis and upserts its generated insight by ID', async () => {
    render(<AXISWizard userId="local-user" authUserId="auth-user" onClose={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Start framing' }));
    fireEvent.click(screen.getByRole('button', { name: 'Complete framing' }));
    fireEvent.click(screen.getByRole('button', { name: 'Start native session' }));
    fireEvent.click(screen.getByRole('button', { name: 'End session' }));
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Complete synthesis' }));
    });

    expect(mocks.updateSessionData).toHaveBeenCalledWith(session.id, { synthesisBrief: brief });
    expect(generateAXISInsight).toHaveBeenCalledWith(
      brief,
      expect.objectContaining({ ...session, refinedIntention: session.intention }),
      'local-user',
      'auth-user',
    );
    await waitFor(() => expect(mocks.linkInsight).toHaveBeenCalledWith(session.id, generatedInsight.id));

    const updater = mocks.setIntegratedInsights.mock.calls.at(-1)?.[0];
    const updated = updater([{ ...generatedInsight, mindToolReport: 'Initial report' }]);
    expect(updated).toEqual([generatedInsight]);
  });
});
