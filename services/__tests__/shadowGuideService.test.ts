import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import {
  getShadowReflection,
  SHADOW_JOURNALING_MODEL,
  SHADOW_JOURNALING_TEMPERATURE,
} from '../shadowGuideService.ts';
import * as openRouterService from '../openRouterService.ts';

const MOCK_REFLECTION = `---

**Acknowledge**
You shared something meaningful.

**Mirror**
I hear the tension you're naming.

**Inquire**
- What sits underneath this?
- Where else does it show up?

**Return Agency**
Trust what you notice as you stay with this.
`;

test('Shadow journaling pins Grok 4.1 @ temperature 0.5', async () => {
  const generateSpy = mock.method(
    openRouterService,
    'generateOpenRouterResponse',
    async () => ({
      success: true,
      text: MOCK_REFLECTION,
    })
  );

  const response = await getShadowReflection({
    exerciseId: 'projection-inventory',
    exerciseName: 'Projection Inventory',
    exercisePhase: 'discovery',
    instructions: 'Test instructions',
    userEntry: 'Test entry',
  });

  assert.equal(response.success, true);
  assert.equal(generateSpy.mock.calls.length, 1);

  const [, , options] = generateSpy.mock.calls[0].arguments;
  assert.ok(options, 'Expected OpenRouter options to be provided');
  assert.equal(options?.model, SHADOW_JOURNALING_MODEL);
  assert.equal(options?.temperature, SHADOW_JOURNALING_TEMPERATURE);

  generateSpy.mock.restore();
});
