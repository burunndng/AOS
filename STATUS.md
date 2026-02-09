# Psychedelic Journey Wizard - Implementation Complete ✓

## Overview
Successfully refactored psychedelic therapy wizards with unified entry point and AI chatbot conversation as the final step.

## Architecture

### 1. PsychedelicJourneyHub (Entry Point)
**Location:** `components/wizards/PsychedelicJourneyHub.tsx`
- Unified selector view with side-by-side Preparation and Integration cards
- Equal visual weight — neither path is privileged
- Resume draft support via localStorage
- Visual indicator when prep is complete and ready for integration
- Back button returns to selector (not parent tab)
- Theme: stone-950 backgrounds, purple/indigo accents, serif headings

### 2. PsychedelicJourneyWizard (5-Step Flow)
**Location:** `components/wizards/PsychedelicJourneyWizard.tsx`

#### Prep Path (Steps 1-5)
1. **Substance & Context** — Substance, dosage, experience level
2. **Set** — Current emotional state, mental readiness
3. **Setting & Intentions** — Environment, support person, refined intention
4. **Readiness Confirmation** — Final safety checklist
5. **Chat** — AI-guided conversation with preparation guidance

#### Integration Path (Steps 1-5)
1. **Welcome Back** — Time since journey, overall emotional state
2. **Journey Narrative** — Story of the experience, key moments, emotions
3. **Meaning Making** — Insights, themes, quadrant mapping
4. **Integration Plans** — Concrete practices, follow-up steps
5. **Chat** — AI-guided conversation for meaning synthesis

### 3. PsychedelicChatStep (AI Conversation)
**Location:** `components/wizards/PsychedelicChatStep.tsx`

**Features:**
- OpenRouter API with Grok 4.1 Fast (primary) → Qwen 3 30B (fallback)
- Mode-aware system prompts (prep vs integration)
- Skippable with secondary "Skip Chat" button
- Dynamic opening message based on session context
- One message at a time interaction pattern
- Proper error handling and loading states
- Message persistence in session history
- Full-screen immersive interface with smooth scrolling
- Finish button available after first exchange

**Props:**
```typescript
interface PsychedelicChatStepProps {
  session: Partial<PsychedelicJourneySession>;
  mode: 'prep' | 'integration';
  onFinish: (messages: PsychedelicChatMessage[], skipped: boolean) => void;
  onBack?: () => void;
}
```

### 4. System Prompts
**Location:** `constants/psychedelicPrompts.ts`

#### PREP_CHAT_SYSTEM_PROMPT
- **Role:** Grounded, warm guide for psychedelic preparation
- **Focus Areas:**
  - Intention clarity and deepening
  - Fear and resistance normalization
  - Set, setting, and surrender wisdom
  - Safety awareness (no trip-sitter, dangerous combos, crisis detection)
- **Style:** One question at a time, reflective, validation-focused
- **Safety Gating:** Gentle concern without judgment for high-risk scenarios

#### INTEGRATION_CHAT_SYSTEM_PROMPT
- **Role:** Skilled companion for post-journey integration
- **Focus Areas:**
  - Experience articulation without imposed interpretation
  - Somatic awareness (body sensations, integration through embodiment)
  - Difficult material processing (terror, ego dissolution, death encounters)
  - Bridge from insight to daily practice
  - Normalizing that integration unfolds over weeks/months
- **Style:** Curious, paradox-holding, no spiritual bypassing
- **Principles:**
  - Ask what body is feeling NOW (present somatic state)
  - Ask what part feels "sticky" or unfinished
  - Ask how insights might change one concrete thing tomorrow
  - Validate difficult experiences as potentially most important

#### Helper Functions
- **buildSystemPrompt()** — Replaces template variables with session data
- **generateOpeningMessage()** — Context-aware opening based on mode and intention

## Data Flow

### Session State
```typescript
interface PsychedelicJourneySession {
  // ... existing fields ...
  chatMessages?: PsychedelicChatMessage[];  // Conversation history
  chatSkipped?: boolean;                    // User chose to skip
}

interface PsychedelicChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;  // ISO string
}
```

### Phase Transitions
```
Prep Path:
substance-context → set → setting-intentions → ready → chat → (save)

Integration Path:
welcome-back → narrative → meaning-insights → integration → chat → (save)

Chat Back Navigation:
- Prep: returns to 'ready' phase
- Integration: returns to 'integration' phase
```

### Save Logic
**Prep Mode:**
- Creates `PsychedelicJourneySession` with `prepCompletedAt` timestamp
- Saves chat messages and skipped status
- Stores draft to localStorage for future integration resumption

**Integration Mode:**
1. Runs `synthesizeIntegration()` AI analysis
2. Builds complete session with all fields
3. Saves `chatMessages` and `chatSkipped`
4. Marks insight as addressed if in insight context
5. Stores `completedAt` timestamp

## UI/Theme

### Colors
- **Background:** stone-950 (warmer dark tone)
- **Prep:** purple/cyan accents
- **Integration:** indigo/teal accents
- **Text:** slate-100/slate-200 for readability
- **Accents:** Match mode (purple for prep, indigo for integration)

### Typography
- **Headings:** `font-serif` (Cormorant Garamond)
- **Body:** System sans-serif
- **Responsive:** `text-xs sm:text-sm`, `text-base sm:text-lg` patterns

### Components
- **Icons:** Sacred geometry (Merkaba for prep, SeedOfLife for integration)
- **Buttons:** Color-matched to mode with hover effects
- **Chat Bubbles:** User (mode color), Assistant (slate with borders)
- **Loading:** Animated dot cascade

## File Changes Summary

| File | Changes |
|------|---------|
| `components/wizards/PsychedelicJourneyHub.tsx` | NEW - Entry point with selector |
| `components/wizards/PsychedelicJourneyWizard.tsx` | Added chat phase, refactored flow |
| `components/wizards/PsychedelicChatStep.tsx` | NEW - Chat interface component |
| `constants/psychedelicPrompts.ts` | NEW - System prompts and helpers |
| `types.ts` | Added PsychedelicChatMessage interface |
| `components/tabs/ShadowToolsTab.tsx` | Updated theme to Alchemical Void aesthetic |

## Validation

### Build Status
✓ `npm run build` passes (21.69s)
✓ No TypeScript errors (pre-existing errors in unrelated files ignored)
✓ All imports resolve correctly
✓ Lazy loading works

### Testing Checklist
- [ ] Navigate from hub to prep wizard
- [ ] Complete prep phases (substance → set → settings → ready → chat)
- [ ] Chat step skippable with "Skip Chat" button
- [ ] Chat step finishable after first exchange with "Finish" button
- [ ] Prep draft saved to localStorage
- [ ] Navigate from hub to integration wizard
- [ ] Complete integration phases (welcome → narrative → meaning → integration → chat)
- [ ] Chat in integration mode shows different opening message
- [ ] Back navigation returns to previous phase
- [ ] Session saved with chat messages and skipped status
- [ ] Insight marked as addressed if in insight context
- [ ] Mobile responsive on small screens

## Git Status

### Commits Pushed
1. `feat: Add AI chat step as final phase of both prep and integration paths`
2. `fix: use correct openRouterService API in PsychedelicChatStep`
3. `fix: handle ChatResponse object correctly in PsychedelicChatStep`
4. `chore: Improve Shadow Tools & Psychedelic wizard UI/theme to Alchemical Void aesthetic`
5. `chore: Verify psychedelic chat system prompts are correctly configured`

### Branch
- **Feature:** `feat/mind-tools-wizard-improvements`
- **Main:** `claude/audit-prisma-with-ilp-images-01AAnWp3yV65Nc5JrnuEXbak`

## Next Steps
1. Test full flows in both prep and integration modes
2. Gather user feedback on chat quality and prompts
3. Iterate on system prompt refinements if needed
4. Create PR for merge to main branch
5. Deploy to production

---

**Last Updated:** 2026-02-09
**Status:** Ready for QA and testing
**Token Budget:** Using ecomode for efficient completion
