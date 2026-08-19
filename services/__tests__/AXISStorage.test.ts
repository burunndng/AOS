import { beforeEach, describe, expect, it, vi } from 'vitest';

const store = vi.hoisted(() => ({
  getItem: vi.fn(),
  setItem: vi.fn(),
}));

vi.mock('localforage', () => ({
  default: {
    createInstance: () => store,
  },
}));

import { readLatestSynthesis, writeLatestSynthesis } from '../AXISStorage';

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
  generatedAt: '2026-08-12T00:00:00.000Z',
};

describe('AXISStorage latest synthesis', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('restores the synthesis written for an anonymous session', async () => {
    store.setItem.mockResolvedValue(brief);
    store.getItem.mockResolvedValue(brief);

    await writeLatestSynthesis(brief as never);

    expect(store.setItem).toHaveBeenCalledWith('axis-synthesis-latest', brief);
    await expect(readLatestSynthesis()).resolves.toEqual(brief);
  });

  it('rejects when IndexedDB cannot persist the synthesis', async () => {
    const error = new Error('IndexedDB unavailable');
    store.setItem.mockRejectedValue(error);
    vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(writeLatestSynthesis(brief as never)).rejects.toBe(error);
  });
});
