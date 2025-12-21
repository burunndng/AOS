# Intelligence Hub AI Contract Alignment

## Summary

This document details the Intelligence Hub alignment work to ensure the AI synthesis fully matches what the UI expects and renders correctly.

## Problem Statement

The Intelligence Hub was not generating proper synthesis due to:
1. Mixed markdown + JSON format being unreliable for parsing
2. System prompt using confusing format markers (`**## heading**` instead of clean markdown)
3. Parser expecting specific markdown structure that GPT-OSS-120 wasn't consistently producing
4. Missing explicit guidance on output format (JSON with or without code fences)

## Solution Implemented

### 1. Pure JSON Output Contract

**Changed from**: Mixed markdown sections with embedded JSON block
**Changed to**: Pure JSON response with all data in structured format

This makes parsing significantly more reliable because:
- JSON.parse() is more robust than regex-based markdown extraction
- Clear field validation is possible
- Easier to provide fallback values for missing fields
- No ambiguity about format

### 2. Updated System Prompt

**Location**: `services/intelligenceHub.ts` - `buildSystemPrompt()`

**Key changes**:
- Removed confusing `**## heading**` format markers
- Explicitly instructs: "Output ONLY the JSON object shown above - do NOT wrap it in markdown code fences"
- Provides complete JSON schema inline with field descriptions
- Added explicit requirement: all array fields must have at least 1 item
- Clarified sequencing guidance (Week 1-2: foundation, Week 3-4: building, Week 5+: advanced)

**Contract fields** (all required):
```typescript
{
  synthesis: string               // 2-3 sentence narrative
  primaryFocus: string            // 1-2 sentences on growth edge
  recommendations: {
    nextWizard?: {
      type: string                // Wizard type from guide
      name: string                // Human-readable name
      reason: string              // Why now (with evidence)
      focus: string               // What to focus on
      priority: 'high'|'medium'|'low'
      confidence: number          // 0-1 scale
      evidence: string[]          // [Session-ID, Insight-ID]
      timing: string              // this_week|next_week|when_ready
    }
    practiceChanges?: {
      add: Array<{
        practiceName: string
        reason: string
        priority: 'high'|'medium'|'low'
        startTiming: string       // now|week 2|week 3
        timeCommitment: string    // e.g., "15 min/day"
        sequenceWeek: number      // 1-8
        sequenceGuidance: string
        expectedBenefits: string
        integrationTips: string
      }>
      remove: string[]
      modify: Array<adjustment>
    }
    insightWork?: {
      pattern: string
      approachSuggestion: string
    }
    stackBalance?: {
      body: string                // e.g., "25%"
      mind: string
      spirit: string
      shadow: string
    }
  }
  reasoning: {
    whatINoticed: string[]        // 3+ observations
    whyThisMatters: string[]      // 3+ significance notes
    howItConnects: string[]       // 3+ connection insights
  }
  cautions: string[]              // 3-5 brief warnings
}
```

### 3. Improved Parser

**Location**: `services/intelligenceHub.ts` - `parseGuidanceResponse()`

**Features**:
- Handles pure JSON or JSON wrapped in markdown code fences (graceful degradation)
- Validates all required fields are present
- Enriches practice recommendations with full practice objects from library
- Ensures all reasoning arrays are populated
- Generates backward-compatible `rawMarkdown` field for legacy UI support
- Comprehensive fallback handling:
  1. Try extractFallbackGuidance() if main parse fails
  2. Return minimal but valid guidance if all parsing fails
  3. Always logs errors for debugging

**Helper functions added**:
- `generateMarkdownFromJson()` - Converts JSON back to markdown for rawMarkdown field
- `extractFallbackGuidance()` - Attempts to salvage partial JSON from malformed responses

### 4. UI Alignment Verified

**Components checked**:
- `IntelligenceHubDisplay.tsx` - Renders all fields correctly
- `RecommendationsTab.tsx` - Displays Intelligence Hub + other recommendations

**UI expectations** (all met):
✓ synthesis - rendered with ReactMarkdown
✓ primaryFocus - rendered with ReactMarkdown
✓ recommendations.nextWizard - WizardRecommendationCard with all fields
✓ recommendations.practiceChanges.add - PracticeRecommendationsCard with sequencing
✓ recommendations.stackBalance - StackBalanceCard as percentages
✓ reasoning.whatINoticed - bullet list
✓ reasoning.howItConnects - bullet list
✓ reasoning.whyThisMatters - defined in type but NOT rendered (populated anyway for future use)
✓ cautions - amber warning section with bullets

### 5. Test Coverage

**Location**: `services/__tests__/intelligenceHub.test.ts`

**Test cases**:
- Validates pure JSON response structure
- Checks wizard recommendation has all required fields
- Verifies practice recommendations include sequencing info
- Ensures reasoning arrays are non-empty and contain strings
- Validates cautions array structure (3-5 items max)
- Confirms stack balance percentages match format

## AI Model Configuration

- **Model**: `x-ai/grok-4.1-fast` via OpenRouter
- **Temperature**: 0.7 (balanced creativity and accuracy)
- **Max tokens**: 3000
- **Fallback**: Automatic fallback to Gemini via `generateOpenRouterResponse`

**Change History**:
- 2024-11-30: Initial implementation with DeepSeek V3.2 Special
- 2024-12-21: Switched to Grok 4.1 Fast to resolve "Failed to generate guidance" errors

## Type Definition

**Location**: `types.ts` - `IntelligentGuidance` interface (line ~1496)

All fields in the type are now populated by the AI response:
- `synthesis`: string ✓
- `primaryFocus`: string ✓
- `recommendations`: object ✓
- `reasoning.whatINoticed`: string[] ✓
- `reasoning.whyThisMatters`: string[] ✓ (new: now populated)
- `reasoning.howItConnects`: string[] ✓
- `cautions`: string[] ✓
- `generatedAt`: string ✓ (added by caller)
- `rawMarkdown`: string ✓ (generated from JSON)

## Benefits of This Approach

1. **Reliability**: Pure JSON parsing is more robust than mixed format
2. **Validation**: Can validate all required fields before returning
3. **Fallback**: Multiple fallback strategies ensure UI never breaks
4. **Debugging**: Clear error logging when parsing fails
5. **Testing**: Easier to write comprehensive tests for JSON structure
6. **Future-proof**: Can extend contract without breaking existing code
7. **Consistency**: All fields explicitly defined and validated

## Backward Compatibility

- `rawMarkdown` field still generated for any legacy UI components
- Parser handles both pure JSON and markdown-fenced JSON responses
- All existing UI components work without modification
- Cache structure unchanged (still uses `CachedGuidance` type)

## Error Handling

**Three-tier fallback**:
1. Primary: Parse JSON response and validate all fields
2. Secondary: `extractFallbackGuidance()` attempts partial extraction
3. Tertiary: Return minimal but valid guidance encouraging more data

**User-facing messages** (when fallback triggered):
- "Unable to generate comprehensive guidance at this time. This may be due to limited data or a technical issue."
- "Continue with your current practices and consider completing more wizard sessions to build your developmental profile."
- Reasoning includes actionable guidance: "Complete 2-3 wizard sessions for better recommendations"

## Deployment Checklist

- [x] System prompt updated with clear JSON contract
- [x] Parser rewritten for pure JSON
- [x] Fallback handling implemented
- [x] Test coverage added
- [x] UI compatibility verified
- [x] Type definitions aligned
- [x] Error logging improved
- [x] Documentation updated

## Testing Recommendations

### Manual Testing
1. Generate guidance with 0 wizard sessions (should handle gracefully)
2. Generate guidance with 1-2 wizard sessions (should provide basic guidance)
3. Generate guidance with 5+ wizard sessions (should provide rich synthesis)
4. Clear cache and regenerate (should fetch fresh data)
5. Check all UI sections render without errors

### Edge Cases to Verify
- User with no practice stack
- User with no integrated insights
- User with no developmental profile data
- Malformed AI response (parser should fallback)
- Very long practice stack (should not overwhelm UI)

## Future Improvements

1. **Schema Validation**: Add JSON schema validation library (e.g., zod, ajv)
2. **Streaming Support**: Consider streaming JSON tokens for real-time updates
3. **A/B Testing**: Test pure JSON vs hybrid approach with metrics
4. **Practice Library Integration**: Auto-suggest practices based on user context
5. **Wizard Routing**: Direct launch of recommended wizard from UI
6. **Confidence Calibration**: Track AI confidence vs user satisfaction

## Related Files

- `services/intelligenceHub.ts` - Main service (updated)
- `types.ts` - Type definitions (verified)
- `components/IntelligenceHubDisplay.tsx` - UI component (verified)
- `components/RecommendationsTab.tsx` - Tab component (verified)
- `services/__tests__/intelligenceHub.test.ts` - Tests (new)
- `INTELLIGENCE_HUB_ALIGNMENT.md` - This document (new)

## Questions & Answers

**Q: Why pure JSON instead of mixed markdown?**
A: JSON parsing is more reliable, easier to validate, and less prone to regex edge cases.

**Q: What if the AI still wraps JSON in code fences?**
A: Parser automatically detects and strips ```json fences as fallback.

**Q: Why keep rawMarkdown if we're using JSON?**
A: Backward compatibility and for any UI that wants to render full markdown.

**Q: Does this change affect other AI features?**
A: No, this is isolated to Intelligence Hub. Shadow Journaling, Insight Generator, etc. are unchanged.

**Q: How do I test the new parser?**
A: Run `npm test services/__tests__/intelligenceHub.test.ts` (when Jest is configured).

---

**Implementation Date**: 2024-11-30
**Author**: AI Dev Agent
**Status**: Complete ✓
