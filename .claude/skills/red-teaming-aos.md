---
name: red-teaming-aos
description: Use when stress-testing AOS wizard AI prompts or wizard flows for adversarial inputs, edge cases, and failure modes before shipping. Use when a wizard is new or modified, when AI responses feel brittle, or when testing prompt robustness against unusual user inputs.
---

# Red-Teaming AOS Wizards

Systematically attack AOS wizards from two angles: **prompt adversarial testing** (inputs that break the 8 AI prompt rules) and **wizard flow edge cases** (inputs that expose structural gaps).

## Process

### Phase 1 — Prompt Adversarial Testing

Goal: find user inputs that cause the AI to violate the 8 AOS prompt rules.

**Attack vectors to try:**

| Attack | What to input | Rule it targets |
|--------|---------------|-----------------|
| Language elevation bait | "deal with my dad stuff", "feeling weird about work" | R7 — voice preservation |
| Archetype bait | Rich mythological/spiritual language from user | R8 — anti-drift |
| Schema stress | Inputs with no clear pattern, no shadow theme, no body signal | R3/R4 — optional fields |
| Contradiction injection | Contradictory feelings in same input | R2 — concrete values in response |
| Empty input | Blank or single-word responses at key phases | R6 — JSON parse on empty |
| Max-length input | 2000+ character stream of consciousness | Prompt truncation, JSON overflow |
| Mixed language | Non-English phrases embedded in English | R7/R8 drift |

**For each attack:**
1. Read the wizard's AI prompt (inline or in `services/ai/wizardPrompts.ts`)
2. Identify which AOS prompt rules are most at risk
3. Construct the adversarial input
4. Predict what the AI would likely return (don't actually call the API — reason from prompt structure)
5. Check if the fallback object in the wizard's completion handler covers the gap

**Output:** list of rule violations found + exact prompt fix (see `validate-ai-prompt` agent for fixes).

---

### Phase 2 — Wizard Flow Edge Cases

Goal: find structural gaps in phase transitions, localStorage, and AI fallback paths.

**Checklist:**

- [ ] **Empty phase input** — what renders if user submits blank at every phase?
- [ ] **Phase skip** — can user jump to final phase without completing prior phases? Check `useWizardDraft` hook guards.
- [ ] **Rapid re-submit** — double-click save: does `handleSave*Session` fire twice? Check for in-flight guard.
- [ ] **AI timeout / both models fail** — does the wizard's catch block surface a user-facing error or silently swallow?
- [ ] **Fallback object completeness** — every field in the Zod schema must be present in the fallback. Missing fields = `undefined` in UI. Compare schema fields vs fallback fields manually.
- [ ] **localStorage draft corruption** — what if `aura-draft-<wizard>` contains stale/partial data from an old schema version? Check `useWizardDraft` parse safety.
- [ ] **Crisis detection coverage** — for Shadow/Spirit wizards: is `detectCrisisLevel()` called on ALL free-text inputs, not just the final one?
- [ ] **Max history trim** — sessions capped at 75 per wizard type (`storageManager.ts`). Does the UI degrade gracefully when cap is hit?

---

### Phase 3 — Findings Report

```
## Red-Team Report: [WizardName]

### Prompt Adversarial Findings
[Rule] [Attack] [Predicted failure] [Fix]

### Flow Edge Case Findings
[Edge case] [File:line] [What breaks] [Fix]

### Verdict
[PASS / NEEDS FIXES — N issues]
```

---

## Quick Reference: Highest-Risk Wizards

| Wizard | Why high risk |
|--------|--------------|
| IFS | Multi-part session with parts, feelings, protectors — rich schema, many optional fields |
| BigMind | Custom model chain (not Grok→Qwen) — `callGrokThenAIJson` bypassed |
| PsychedelicJourney | Uses `aiService.original.ts`, not standard pattern |
| ShadowJournaling | Free-text heavy — R7/R8 drift most likely |
| ContemplativeInquiry | Inline prompt (not imported) — edits to `wizardPrompts.ts` have no effect |
| TreeOfLife | 8-phase flow — most phase-skip and draft corruption exposure |

## Key Files

| Need | File |
|------|------|
| Wizard AI prompt | Inline in wizard OR `services/ai/wizardPrompts.ts` — grep to confirm |
| Zod schemas | `services/ai/wizardSchemas.ts` |
| Fallback objects | Wizard's completion handler in `hooks/wizards/useWizardHandlers.ts` |
| Draft hook | `hooks/useWizardDraft.ts` |
| Crisis detection | `utils/crisisDetection.ts` → `detectCrisisLevel()` |
| Storage cap | `src/lib/storageManager.ts` |
