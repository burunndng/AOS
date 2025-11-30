/**
 * Intelligence Hub Parser Tests
 */

import { describe, it, expect } from '@jest/globals';
import { __intelligenceHubTestUtils } from '../intelligenceHub';

const { parseGuidanceResponse } = __intelligenceHubTestUtils;

describe('parseGuidanceResponse', () => {
  const baseResponse = {
    synthesis: 'You have completed 3 wizard sessions focused on inner critic work. Your practice stack emphasizes self-compassion and body awareness.',
    primaryFocus: 'Integrate your critical parts through IFS dialogue and embodiment practices.',
    recommendations: {
      nextWizard: {
        type: 'IFS',
        name: 'Internal Family Systems',
        reason: 'Your recent work shows strong inner critic patterns that are ready for dialogue.',
        focus: 'Dialogue with the critical part to understand its protective function.',
        priority: 'high',
        confidence: 0.87,
        evidence: ['Session-001', 'Insight-002'],
        timing: 'this_week',
      },
      practiceChanges: {
        add: [
          {
            practiceId: 'test-practice',
            practiceName: 'Test Practice',
            reason: 'Builds self-compassion to soften critical parts.',
            priority: 'high',
            startTiming: 'now',
            timeCommitment: '15 min/day',
            sequenceWeek: 1,
            sequenceGuidance: 'Start immediately to build foundation.',
            expectedBenefits: 'Increased self-compassion and reduced self-criticism.',
            integrationTips: 'Practice after IFS sessions when vulnerable parts are activated.',
          },
        ],
        remove: [],
        modify: [],
      },
      insightWork: {
        pattern: 'Harsh inner critic driving perfectionism.',
        approachSuggestion: 'Use IFS to dialogue with the critic and understand its origins.',
      },
      stackBalance: {
        body: '25%',
        mind: '35%',
        spirit: '20%',
        shadow: '20%',
      },
    },
    reasoning: {
      whatINoticed: [
        'You completed 3 wizard sessions in the past week.',
        'Your practice stack emphasizes self-compassion work.',
        'Recent completions show commitment to emotional work.',
      ],
      whyThisMatters: [
        'High activity level indicates readiness for deeper work.',
        'Self-compassion practices are aligned with your growth edge.',
        'Consistency builds the foundation for breakthrough.',
      ],
      howItConnects: [
        'IFS work directly addresses the critical voice.',
        'Loving-kindness meditation prepares you for vulnerable parts work.',
        'All practices converge on the same developmental edge.',
      ],
    },
    cautions: [
      'Inner critic work can be activating; pace yourself.',
      'Ensure you have support if strong emotions arise.',
      'Take breaks if you feel overwhelmed.',
    ],
  };

  it('parses a well-formed JSON response into IntelligentGuidance', () => {
    const result = parseGuidanceResponse(JSON.stringify(baseResponse, null, 2));

    expect(result.synthesis).toBe(baseResponse.synthesis);
    expect(result.primaryFocus).toBe(baseResponse.primaryFocus);
    expect(result.recommendations.nextWizard?.type).toBe('IFS');
    expect(result.recommendations.practiceChanges?.add?.length).toBe(1);
    expect(result.recommendations.practiceChanges?.add?.[0].practice.name).toBe('Test Practice');
    expect(result.reasoning.whyThisMatters).toEqual(baseResponse.reasoning.whyThisMatters);
    expect(result.cautions).toEqual(baseResponse.cautions);
    expect(typeof result.rawMarkdown).toBe('string');
  });

  it('parses JSON even when wrapped in ```json code fences', () => {
    const fenced = `\`\`\`json\n${JSON.stringify(baseResponse, null, 2)}\n\`\`\``;
    const result = parseGuidanceResponse(fenced);
    expect(result.recommendations.nextWizard?.name).toBe('Internal Family Systems');
    expect(result.reasoning.whatINoticed.length).toBe(3);
  });

  it('gracefully degrades when reasoning block is missing', () => {
    const partialResponse = {
      synthesis: 'Partial snapshot of your journey.',
      primaryFocus: 'Focus on foundational consistency.',
      recommendations: {
        practiceChanges: { add: [], remove: [], modify: [] },
        stackBalance: { body: '25%', mind: '25%', spirit: '25%', shadow: '25%' },
      },
      cautions: ['Stay consistent with basics while we gather more data.'],
    };

    const result = parseGuidanceResponse(JSON.stringify(partialResponse));

    expect(result.synthesis).toBe('Partial snapshot of your journey.');
    expect(result.reasoning.whatINoticed[0]).toBe('Data extracted from partial response');
    expect(result.cautions.length).toBe(1);
  });

  it('returns minimal fallback guidance when no JSON is present', () => {
    const result = parseGuidanceResponse('This response is not valid JSON');
    expect(result.synthesis).toMatch(/Unable to generate comprehensive guidance/);
    expect(result.reasoning.whatINoticed[0]).toBe('Insufficient data to generate detailed analysis');
    expect(result.recommendations.practiceChanges?.add?.length).toBe(0);
  });
});
