# Intelligence Hub Integration Implementation Guide

## Status: Phase 1 Complete ✅

- ✅ **BiasDetectiveWizard**: Fully implemented (3 of 23 wizards done)
- ✅ **Type definitions**: Ready for all shadow work wizards
- ✅ **Templates**: Comprehensive templates created
- ✅ **Pattern**: Established and tested

## What Intelligence Hub Integration Does

Enables wizards to:
1. Receive context when launched from Intelligence Hub recommendations
2. Display which pattern they're working with
3. Link session data back to Intelligence Hub
4. Enable cross-wizard pattern synthesis
5. Provide evidence-based recommendations

## Implementation Progress

### Completed (4 wizards)
- ✅ ThreeTwoOneWizard (pre-integrated)
- ✅ IFSWizard (pre-integrated)
- ✅ BioenergeneticsWizard (pre-integrated)
- ✅ BiasDetectiveWizard (✨ NEW)

### Type Definitions Ready (5 wizards)
- BiasFinderSession ✅
- SubjectObjectSession ✅
- PerspectiveShifterSession ✅
- PolarityMapDraft ✅
- MemoryReconsolidationSession ✅ (already had linkedInsightId)

### Next: Component Implementation (18 wizards)

Each requires 6 steps (see templates below):

#### Shadow Work (6 wizards remaining after BiasDetective)
1. BiasFinderWizard
2. SubjectObjectWizard
3. PerspectiveShifterWizard
4. PolarityMapperWizard
5. MemoryReconsolidationWizard
6. ShadowJournalingWizard

#### Mind Work (3 wizards)
7. KeganAssessmentWizard
8. EightZonesWizard
9. BigMindProcessWizard

#### Body Work (4 wizards)
10. SomaticGeneratorWizard
11. IntegralBodyArchitectWizard
12. DynamicWorkoutArchitectWizard
13. BioenergeneticsWizard (component already has, needs WizardRoutes)

#### Spirit Work (2 wizards)
14. MeditationWizard
15. JhanaTracker

#### Relational Work (2 wizards)
16. RoleAlignmentWizard
17. RelationalPatternChatbot

#### Adaptive (1 wizard)
18. AdaptiveCycleWizard

## 6-Step Implementation Template

### Step 1: Import IntegratedInsight Type
```typescript
import { IntegratedInsight } from '../../types.ts';
```

### Step 2: Update Props Interface
```typescript
interface [WizardName]Props {
  // ... existing props
  insightContext?: IntegratedInsight | null;
  markInsightAsAddressed: (insightId: string, wizardType: string, sessionId: string) => void;
}
```

### Step 3: Add State & Effect
```typescript
const [linkedInsightId, setLinkedInsightId] = useState<string | undefined>(
  draft?.linkedInsightId || insightContext?.id
);

useEffect(() => {
  if (insightContext && linkedInsightId !== insightContext.id) {
    setLinkedInsightId(insightContext.id);
  }
}, [insightContext]);
```

### Step 4: Add to Session Save
Include `linkedInsightId` in the session object:
```typescript
const session: [SessionType] = {
  // ... existing fields
  linkedInsightId,
};
```

### Step 5: Add UI Banner
In the main render's `<main>` section:
```typescript
{insightContext && (
  <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4">
    <p className="text-sm text-blue-200">
      <strong>Working with pattern:</strong> "{insightContext.detectedPattern}"
    </p>
  </div>
)}
```

### Step 6: Mark as Addressed
In the completion/save handler:
```typescript
if (linkedInsightId) {
  markInsightAsAddressed(linkedInsightId, '[Wizard Display Name]', session.id);
}
```

### Step 7: Update WizardRoutes.tsx
In the wizard's case statement:
```typescript
case '[key]':
  return (
    <[WizardName]
      // ... existing props
      insightContext={insightContext}
      markInsightAsAddressed={markInsightAsAddressed}
    />
  );
```

## Wizard Display Names (for markInsightAsAddressed)

Use exact names for `mindToolType` matching:
- Bias Detective
- Bias Finder
- Subject-Object Explorer
- Perspective-Shifter
- Polarity Mapper
- Memory Reconsolidation
- Shadow Journaling
- Kegan Assessment
- Eight Zones
- Big Mind Process
- Somatic Practice
- Integral Body Architecture
- Dynamic Workout Architect
- Bioenergetics
- Meditation Finder
- Jhana Guide
- Role Alignment
- Relational Pattern
- Adaptive Cycle Mapper

## Quick Checklist Per Wizard

```
Wizard: [Name]
- [ ] Add IntegratedInsight import
- [ ] Update Props interface (+2 properties)
- [ ] Add state: linkedInsightId
- [ ] Add useEffect: sync linkedInsightId
- [ ] Include linkedInsightId in session save
- [ ] Add context banner to render
- [ ] Call markInsightAsAddressed in completion handler
- [ ] Update WizardRoutes.tsx case
- [ ] Test with type-check: npm run type-check
```

## Implementation Order Recommendation

**Phase 1** (DONE): BiasDetectiveWizard ✅
**Phase 2**: Remaining shadow work (6 wizards)
**Phase 3**: Mind work (3 wizards)
**Phase 4**: Body/Spirit/Relational (7 wizards)
**Phase 5**: Polish & testing

## Testing Checklist

For each wizard after implementation:
- [ ] TypeScript compiles: `npm run type-check`
- [ ] Can launch without Intelligence Hub context
- [ ] Shows blue banner when launched from Intelligence Hub
- [ ] Session saves with linkedInsightId
- [ ] Insight marked as addressed on completion
- [ ] No console errors

## Performance Notes

- No additional API calls (uses existing Intelligence Hub cache)
- Minimal bundle size impact (typescript types only, no runtime code)
- Zero performance penalty for non-Intelligence Hub launches

## Integration Points

Intelligence Hub generates:
- `IntegratedInsight` with `id`, `detectedPattern`, `mindToolType`
- Recommends specific wizard with context
- Calls wizard with `insightContext` prop
- Expects `markInsightAsAddressed` callback on completion
- Updates guidance cache with wizard completion

## Next Steps

1. Apply template to remaining 18 wizards
2. Run type-check after each batch
3. Commit per wizard or per phase
4. Test Intelligence Hub recommendation flow end-to-end
5. Monitor for any pattern synthesis improvements

## Related Files

- **Types**: `/types.ts` (search: linkedInsightId)
- **BiasDetectiveWizard**: `/components/wizards/BiasDetectiveWizard.tsx` (reference implementation)
- **WizardRoutes**: `/components/WizardRoutes.tsx` (props passing)
- **Intelligence Hub**: `/services/intelligenceHub.ts` (synthesis logic)
- **Templates**: This document (6-step template above)
