import { describe, expect, it } from 'vitest';
import { DEFAULT_MODELS, FREE_MODEL_FALLBACK_CHAIN, OPENROUTER_FREE, PRIMARY_MODELS } from '../config/modelConfig';

describe('chat model defaults', () => {
  it('uses the free router for every default and primary alias', () => {
    expect(OPENROUTER_FREE).toBe('openrouter/free');
    expect(Object.values(DEFAULT_MODELS)).toEqual([OPENROUTER_FREE, OPENROUTER_FREE]);
    expect(Object.values(PRIMARY_MODELS).every(model => model === OPENROUTER_FREE)).toBe(true);
    expect(FREE_MODEL_FALLBACK_CHAIN.every(model => model === OPENROUTER_FREE || model.endsWith(':free'))).toBe(true);
  });
});
