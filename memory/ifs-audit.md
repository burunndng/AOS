 # IFS Wizard Full Audit

> Audited: 2026-03-02 | Files reviewed: IFSWizard.tsx, aiService.original.ts, insightGenerator.ts, useWizardHandlers.ts, priorInsightContext.ts, constants.ts, types.ts
    
---

## Architecture Overview

The IFS wizard is a **conversational (chat-based) wizard** — unlike most AOS wizards which use WizardFrame with discrete screens, IFS runs as a free-form dialogue with phase tracking. This architectural choice is appropriate for IFS work (dialogue-driven therapy), but means it bypasses several shared infrastructure benefits (WizardFrame error display, structured data capture per screen).

**File inventory:**
- `components/wizards/IFSWizard.tsx` — 1145 lines, self-contained component
- `services/aiService.original.ts` — `getCoachResponse()`, `extractPartInfo()`, `summarizeIFSSession()`
- Inline system prompt via `getDynamicSystemInstruction()` — no wizardPrompts.ts entry
- No wizardSchemas.ts entry — all parsing via raw JSON
- `hooks/wizards/useWizardHandlers.ts` — `handleSaveIFSSession()` with enriched report
- `types.ts` — `IFSSession`, `IFSPart`, `IFSDialogueEntry`, `WizardPhase`

---

## Screen-by-Screen Audit

### Screen 0: Intro Screen (lines 874–934)

**What it does:** Displays title, "What to Expect" description, 6-phase overview, optional opening textarea ("What's alive in you right now?"), and "Begin Session" CTA.

#### Therapeutic Lens — B+
- **Strengths:** The opening question ("What's alive in you right now?") is well-chosen — it's invitational without being directive, and it's marked optional. The 6-phase overview gives good consent/framing.
- **Issue: Phase names are too clinical for unsupervised use.** "Unburden" and "Integrate" are IFS jargon that may confuse newcomers. The descriptions help, but could be warmer.
- **Issue: No Self-energy check.** Schwartz's protocol begins by assessing whether the person is in Self (curious, calm, compassionate) or blended with a part. The intro doesn't screen for this. The chat greeting mentions it ("are you feeling curious and open right now?") but it's buried in the chat, not in the structured intro.
- **Issue: No containment disclaimer.** This is unsupervised parts work. Should briefly note: "This is not a substitute for therapy. If intense feelings arise, you can pause or close at any time."

#### UX Lens — B
- **Strengths:** Clean layout, responsive. Good use of gradient CTA button. The optional textarea is a nice touch.
- **Issue: The opening input doesn't auto-send.** When user types something and clicks "Begin Session," it sets `userInput` but doesn't immediately call `sendText()`. The user has to manually send after the session starts. This breaks the flow.
- **Issue: No mention of approximate session duration.** Users should know this takes 15-30 minutes.
- **Issue: `font-mono` on the header** (line 965) — inconsistent with the serif heading convention used elsewhere in AOS.

#### Code Lens — B
- **Strengths:** Proper hook ordering (no Rules of Hooks violations). Draft persistence working correctly.
- **Issue: Early return after hooks** (line 145: `if (!isOpen) return null`) — this pattern works but is fragile. If any hooks are added below this line, they'll violate Rules of Hooks.
- **Issue: Intro input doesn't connect to sendText.** The `onClick` handler sets `userInput` to `introOpeningInput.trim()` but doesn't trigger sending. Should call `sendText` directly or queue the message.

#### Insight Lens — C+
- The intro screen captures zero structured data beyond the opening message (which isn't even auto-sent). No structured pre-session intention, no Self-energy baseline rating, no reason-for-session capture. This means the insight generator has to rely entirely on transcript mining.

---

### Screen 1: Main Chat View (lines 804–872)

**What it does:** Full chat interface with user/bot bubbles, typing indicator, phase guide / unburdening ritual overlays, and text input area.

#### Therapeutic Lens — A-
- **Strengths:** The inline system prompt (`getDynamicSystemInstruction`) is excellent:
  - Properly sequences the 5-phase IFS flow (IDENTIFY → EXPLORE → DEEPEN → UNBURDEN → INTEGRATE)
  - Explicit "Self-energy is the foundation" rule
  - Soma tracking instruction ("Where is that living in your body?")
  - Honors fear before pushing for solutions
  - "One question at a time" — appropriate pacing
  - "Mirror the frequency" — affect-matching
  - Firefighter/shadow energy detection with DAM_PROTOCOL — bold and therapeutically sound for high-intensity content
- **Issue: No explicit protector work before exile access.** The system prompt lists IDENTIFY → EXPLORE → DEEPEN → UNBURDEN → INTEGRATE but doesn't emphasize the critical IFS gate: *you must have permission from the protector before accessing the exile.* The "Honor the fear" rule partially covers this, but it's not explicit enough for an AI guide.
- **Issue: UNBURDEN phase has no explicit readiness check.** In Schwartz's model, unburdening only happens when: (a) protector has given permission, (b) exile has been fully witnessed, (c) client confirms readiness. The system prompt says "only when contact is high" but the AI may not reliably assess this.
- **Issue: Insight context integration is smart** — the dynamic system instruction adapts the opening based on whether there's prior insight context, and the firefighter detection changes the entire therapeutic posture. This is well-designed.
- **Issue: Chat greeting** (lines 809-813) is hardcoded, not AI-generated. This is actually fine for consistency, but the greeting text could be slightly warmer.

#### UX Lens — B+
- **Strengths:** Clean chat bubbles, typing indicator with staggered animation, responsive layout. Enter=send / Shift+Enter=line is documented.
- **Issue: Chat text style uses `text-xs sm:text-sm`** — may be too small for sustained reading on mobile.
- **Issue: No markdown rendering in bot messages.** The AI frequently uses `**bold**` and has structured formatting, but `msg.text` is rendered as plain text. Bot responses with markdown formatting appear raw.
- **Issue: No "stop generating" button** during AI responses. If the AI is generating a long response, user has no way to cancel.
- **Issue: `focus:ring-cyan-500` on textarea** (line 856) — should be purple to match IFS theme color, not cyan.
- **Issue: No character/line limit on user input.** Users could paste extremely long text that bloats the transcript and may exceed AI context limits.

#### Code Lens — B-
- **Strengths:** Clean separation of `sendText` and `sendMessage`. Error handling with try/catch.
- **Issue: Duplicate user message bug.** In `sendText()` (line 422-430), the user message is added to the transcript. Then in the state updater at line 457-479, the bot response is added. But `detectAndProgressPhase` is called both in `updateTranscript` AND in the state updater — phase detection runs twice on the same bot message, which could cause inconsistent phase state.
- **Issue: `getCoachResponse` passes `'CONNECT'` as fallback phase** (line 444) — `'CONNECT'` is not a valid `WizardPhase`. Should default to `'IDENTIFY'`.
- **Issue: Crisis detection blocks AI response for high-crisis** (lines 408-415) but doesn't add a bot message explaining the pause. The user sees their message appear with no response. Should at minimum add a system-generated message.
- **Issue: Conversation history reconstruction** (lines 434-439) maps the full transcript every time, which is O(n). For long sessions, this grows significantly. Should consider windowing.
- **Issue: `isPartProfileAnalyzed` and `isAnalyzingPartProfile` are not React state booleans persisted in draft.** When resuming a draft, `isPartProfileAnalyzed` is inferred from whether part fields exist, but `isAnalyzingPartProfile` is always false. If the user closed during analysis, the state might be inconsistent.

#### Insight Lens — B
- The chat transcript is the primary data source. It's captured with phase tags, which is good. But the main weakness is that *all data is in unstructured free text*. Compare to TreeOfLife which captures structured `groundingResponses`, `qliphothReflection`, `pathworkingReport` as separate fields — IFS relies on the AI to extract meaning from raw conversation.

---

### Screen 1a: Phase Guide Overlay (lines 567–627)

**What it does:** Contextual guidance panel above the input area, showing phase-specific instructions. Dismissible per phase.

#### Therapeutic Lens — B+
- **Strengths:** IDENTIFY phase prompts somatic awareness ("Scan your body — where do you notice this?"). EXPLORE phase prompts the three classic questions. DEEPEN phase includes the 5 F's chips (Find, Focus, Flesh Out, Feel Toward, Befriend) — appropriate for the classic Schwartz protocol.
- **Issue: Missing the 6th F.** The 5 F's shown are Find, Focus, Flesh Out, Feel Toward, Befriend — but **Fear** is missing. Schwartz's updated model uses 6 F's: the 5 shown + "Fear" (asking the part about its fears). This is important because fear-of-change is a major therapeutic gate. This could also be an intentional decision to use the classic 5-F model, but it reads as an omission.
- **Issue: IDENTIFY phase has a textarea** ("Where in your body do you feel it?") but this textarea is **not connected to any state**. The input is discarded — it's purely decorative, which is confusing.
- **Issue: INTEGRATE phase guide** says "Welcome this part back. What role does it want going forward?" — this is good, but somewhat generic. Could add: "Check if the part is ready for a new, unburdened role."

#### UX Lens — B
- **Strengths:** Clean design, dismissible, resets on phase change.
- **Issue: The disconnected IDENTIFY textarea** will confuse users who type in it and then find their input was lost.
- **Issue: No guidance for UNBURDEN or CLOSING phases** (`text: ''` means they return null). Users in these critical phases get no structured support.

#### Code Lens — C+
- **Issue: The IDENTIFY textarea has no state binding.** No `value`, no `onChange`. It's a read-only-looking input that's actually editable but can't persist data. This is a code smell.
- Otherwise, the phase guide logic is clean — proper use of Record<WizardPhase, ...>, proper dismissal state, proper reset on phase change.

#### Insight Lens — D
- The disconnected textarea means potential structured data (somatic location) is lost. If the phase guide captured this data and attached it to the session, it would significantly enrich insights.

---

### Screen 1b: Unburdening Ritual (lines 629–700)

**What it does:** Structured ritual form with three fields: what to release, elemental destination (light/water/fire/earth/wind), and what Self offers in return. "Perform the Unburdening" button sends it as chat message.

#### Therapeutic Lens — A-
- **Strengths:** This is therapeutically excellent and faithful to Schwartz's unburdening protocol. The three-part structure (burden identification → elemental release → Self's offering) mirrors the classical IFS ritual precisely. The elemental options (light, water, fire, earth, wind) are the canonical five from Schwartz. "What does Self offer in return?" is the key reintegration question.
- **Issue: No readiness gate.** The unburdening ritual appears automatically when `currentPhase === 'UNBURDEN'`, with no check that the part has been adequately witnessed, that protectors have given permission, or that the user has established Self-to-part connection. In live therapy, this is a significant safety concern — premature unburdening can be destabilizing. Adding a simple "Has this part given you permission to release this?" confirmation would be a meaningful guardrail.
- **Issue: The ritual text is sent as a single chat message** (`[Unburdening Ritual]\nReleasing: ...\nSending it: ...\nSelf offers: ...`), which the AI then responds to. This is clever — it maintains the conversational flow while using structured data. Well-designed.

#### UX Lens — A-
- **Strengths:** Beautiful rose-themed color scheme for the ritual. The three-field structure is clear and invitational. The elemental select dropdown is appropriate (limited choices, all valid).
- **Issue: "Perform the Unburdening" button text is slightly dramatic** for an app. Consider "Complete the Release" or "Release and Offer" — something that acknowledges the ritual nature without overselling it.

#### Code Lens — B+
- **Strengths:** Clean state management with `unburdenRelease`, `unburdenElement`, `unburdenOffer`. Proper reset after sending. Good disabled-state management.
- **Issue: State is component-level (not draft-persisted).** If the user closes the wizard mid-unburdening, these three fields are lost. They should be part of the IFSSession or at least persisted in the draft.

#### Insight Lens — A-
- **Strengths:** The ritual text is sent into the transcript, so it's captured for insight generation. The structured format (`Releasing: X / Sending it: Y / Self offers: Z`) is parseable. This is some of the only structured data the wizard produces.
- **Issue: These three fields should also be saved directly to the IFSSession type** (not just embedded in transcript text). This would make insight generation more reliable.

---

### Screen 2: Desktop Sidebar (lines 986–1076)

**What it does:** Shows current phase with gradient border, "Session Tools" section with a "move on" button, Part Profile card (name/role/fears/intent), session summary (in CLOSING), and insight context panel.

#### Therapeutic Lens — B
- **Strengths:** Part Profile display helps the user see what the AI has extracted — creates a "co-discovery" experience. Insight context panel shows what prior insight prompted this session.
- **Issue: Manual phase advancement** via "I'm ready to move on →" button lets users skip phases without therapeutic readiness. In IFS, premature movement from EXPLORE to DEEPEN (or worse, to UNBURDEN) can be harmful. Should at minimum show a confirmation: "The part has more to share. Are you sure you want to advance?"
- **Issue: Part Profile shows "N/A" for unextracted fields**, which is appropriate. But it doesn't indicate *when* extraction will happen. Users may wonder why the profile is empty.

#### UX Lens — B+
- **Strengths:** Gradient phase indicator is visually appealing. The mobile panel toggle is clean.
- **Issue: "Session Tools" heading uses `text-lg`** while sidebar is only 224px wide — the heading is oversized for the space.
- **Issue: Summary display shows AI indications as a bullet list** but doesn't differentiate urgency or type. All indications look the same.

#### Code Lens — B
- **Strengths:** Phase suggestion handling is duplicated in three places (sidebar, footer, mobile panel). This is necessary for responsive design but creates maintenance burden.
- **Issue: Phase advancement logic is duplicated** across sidebar button (lines 1002-1022), phase suggestion accept (lines 771-784, 1095-1109), and footer. All three contain the same `getPartInfo` / `summarizeSession` trigger logic. Should be extracted to a shared `advancePhase()` handler.

#### Insight Lens — B-
- Part Profile data is displayed but only saved to session via raw state mutation (`setSession(prev => ({...prev!, partRole: ...}))`). This does persist to the draft, which is good. But the data flows through to insight generation via the handler report, which constructs it manually.

---

### Screen 3: Footer / Completion (lines 1079–1139)

**What it does:** Footer with "Save Draft & Exit", "Generate Summary" (in CLOSING), and "FINISH" button. Shows save/sync notification banner.

#### Therapeutic Lens — B-
- **Issue: FINISH is only available in CLOSING phase with summary generated.** This is a correct gate. But there's no option to generate a summary from earlier phases if the user wants to end the session early. Sometimes therapeutic sessions need to close before reaching CLOSING phase — the user should be able to save and generate insights from any phase.
- **Issue: No debrief or grounding exercise.** After intense parts work, the session ends with a click. Should offer a brief grounding prompt before the wizard closes (e.g., "Take three breaths. Feel your feet on the floor. You are you, not any part.").

#### UX Lens — B
- **Strengths:** Save notification with sync status is clean. FINISH button has clear disabled states.
- **Issue: "Save Draft & Exit" vs "FINISH" distinction isn't clear** to users. What's the difference? Draft = can resume later, FINISH = permanent save. This should be labeled more clearly.
- **Issue: `btn-luminous` class on Generate Summary** — does this class exist? Not a standard Tailwind class. Could be a custom utility or could be missing styles.

#### Code Lens — B
- **Strengths:** `handleFinish` properly chains `setIsClosing(true)` → `handleSaveAndClose` with proper async flow.
- **Issue: Auto-close timeout** (lines 307-321) — if RAG sync takes > 10 seconds, the wizard force-closes (`onClose(null)`) regardless of whether the sync completed. Data could be lost silently. Should show an error or retry option instead.
- **Issue: `handleSaveAndClose` calls `onSaveSession(finalSession)` synchronously** (line 150) and then awaits `handleCompleteWithRAG` (line 157). If `onSaveSession` throws, the RAG sync never runs. Should catch errors separately.

#### Insight Lens — B-
- Summary generation (`summarizeIFSSession`) uses prior context from `buildPriorContext`, which is good. But the summary is only triggered when reaching CLOSING phase. If the user exits from DEEPEN phase, no summary is generated and the insight quality drops significantly.

---

## Insight Pipeline Deep Dive

### Dual Insight Generation (Bug: Insights Generated Twice)

**Critical finding:** The IFS wizard generates insights in **two places**, which causes duplicate insight creation:

1. **Inside IFSWizard.tsx** (lines 220-244): `handleCompleteWithRAG()` calls `generateInsightFromSession()` directly with a hand-crafted `sessionReport` that includes part name, role, fears, positive intent, and transcript excerpt.

2. **Inside useWizardHandlers.ts** (lines 513-578): `handleSaveIFSSession()` ALSO calls `generateInsightAndRefreshGuidance()` with a different, richer report that includes `## Part Profile`, `## Recent Dialogue`, `## AI Session Summary`, `## Key Indications`, and `## Integration Note`.

The handler report (source 2) is **significantly richer** than the wizard's inline report (source 1). The wizard's inline report truncates the transcript to "last 10 messages" and concatenates part info as a flat string. The handler builds a proper markdown document.

**This is a bug.** Both will fire on session completion, generating two separate IntegratedInsight objects from the same session. The handler version is superior and should be the only one.

### Data Flowing Into Insight Generation

| Data field | Captured? | How? | Quality |
|------------|-----------|------|---------|
| Part name | ✅ | `session.partName` (user sets via transcript) | Medium — relies on AI extraction or user naming in chat |
| Part role | ✅ | `extractPartInfo()` auto-triggered at DEEPEN/UNBURDEN | Good — structured extraction |
| Part fears | ✅ | `extractPartInfo()` | Good |
| Part positive intent | ✅ | `extractPartInfo()` | Good |
| Transcript | ✅ | Full `IFSDialogueEntry[]` with phase tags | Good — but unstructured |
| Session summary | ⚠️ | `summarizeIFSSession()` — only if CLOSING reached | Conditional |
| AI indications | ⚠️ | `summarizeIFSSession()` — same condition | Conditional |
| Unburdening ritual | ⚠️ | Only via transcript text, not structured | Lossy |
| Somatic sensations | ❌ | Phase guide textarea is disconnected | Missing |
| Self-energy baseline | ❌ | Not captured | Missing |
| Integration commitment | ❌ | `integrationNote` exists in type but never set | Missing |
| Phase progression path | ❌ | Not included in report | Missing |

### Registration Points

| Check | Status | Location |
|-------|--------|----------|
| `WIZARD_INSIGHT_POLICY` | ✅ Registered | `constants.ts` line 19: `'IFS Session'` |
| `InsightGenerationInput.wizardType` union | ✅ Registered | `insightGenerator.ts` line 25: `| 'IFS Session'` |
| `IntegratedInsight.mindToolType` union | ✅ Registered | `types.ts` line 559: `| 'IFS Session'` |
| `priorInsightContext.ts` shadow keywords | ✅ Covered | line 125: `'IFS'` |
| `useWizardHandlers` enriched report | ✅ Has it | lines 541-559: rich markdown report |
| `dataContext` passed to insight generator | ❌ Missing | Handler does NOT pass `dataContext` (no session count or insight count). Compare to 3-2-1, Jhana, MemoryRecon which all pass this. |

### Handler Report vs Wizard Inline Report

| Aspect | Handler (`useWizardHandlers.ts`) | Wizard inline (`IFSWizard.tsx`) |
|--------|----------------------------------|--------------------------------|
| Part details | Full markdown section with role/fears/intent | Flat string interpolation |
| Transcript | Last 10 messages, truncated to 200 chars each | Last 10 messages, full text |
| AI summary | Included if available | Not included |
| AI indications | Included as bullet list | Not included |
| Integration note | Included | Not included |
| Phase reached | Yes | Not explicitly |
| Practices list | Full list from constants | Sliced to 20 |
| User profile | Yes | No |

**Verdict:** Handler report is strictly superior. Wizard inline insight generation should be removed.

---

## Cross-Wizard Comparisons

### vs TreeOfLife
TreeOfLife captures **8 structured data fields** across 8 screens (challengeText, groundingResponses, qliphothReflection, pathworkingReport, emergenceExchanges, integrationCommitment, generatedQuestions, pathworkingVisualization). Each produces specific, extractable insight data. IFS captures essentially one field: the transcript. **Adopt:** Structured data capture for key therapeutic moments (somatic awareness, unburdening ritual data, integration commitment).

### vs PsychedelicJourney
PsychedelicJourney injects `serializeSessionContext()` + `getSubstanceGuidance(substance)` into AI prompts, giving the AI deep context. IFS does this similarly via `getDynamicSystemInstruction(context)` with insight pattern integration. **Comparable** — IFS's context injection is actually quite good.

### vs MemoryReconsolidation
MemoryRecon captures `implicitBeliefs` as structured arrays with `emotionalCharge` ratings, `contradictionInsights` with `anchors`, and `completionSummary`. This gives insight generation very specific, typed data. **Adopt:** Structured part profile data (not just extracted from transcript but confirmed by user).

### vs 3-2-1 Reflection
3-2-1 passes `dataContext` with `totalSessions`, `sessionsInLastWeek`, and `existingInsights` to the insight generator. This lets the generator calibrate confidence and tone. **IFS does not pass `dataContext`.** This means IFS insights always use default 0.65 confidence, regardless of whether it's the user's 1st or 50th session.

---

## Overall Grades

| Lens | Grade | Rationale |
|------|-------|-----------|
| **Therapeutic** | **B+** | System prompt is excellent. 6-phase structure is sound. Unburdening ritual is faithful. Missing: readiness gates for unburdening, protector permission checks, Self-energy assessment, post-session grounding. |
| **UX** | **B** | Clean chat interface, responsive design, good mobile adaptation. Missing: markdown rendering in bot messages, disconnected phase guide textarea, no stop-generating button, unclear draft vs. finish distinction. |
| **Code** | **B-** | Working but fragile. Duplicate insight generation bug. Phase advancement logic duplicated 3x. `'CONNECT'` invalid phase fallback. Disconnected textarea. Auto-close timeout could lose data. No WizardFrame use means missing shared error handling. |
| **Insight** | **C+** | Registered correctly. Handler report is rich. But: duplicate insight generation, no `dataContext`, unstructured data capture, phase guide data lost, integrationNote never set, no early-exit insight path. |

---

## Prioritized Changes

### P0 — Critical Bugs
1. **Remove duplicate insight generation inside `IFSWizard.tsx`** (`handleCompleteWithRAG` lines 220-244). The handler in `useWizardHandlers.ts` already produces a richer insight. The wizard should only do RAG sync (lines 199-217), not call `generateInsightFromSession()` separately.
2. **Fix invalid phase fallback** `'CONNECT'` → `'IDENTIFY'` (line 444).

### P1 — Code Quality
3. **Extract `advancePhase()` handler** — deduplicate the phase advancement + part extraction + summary trigger logic from sidebar, mobile panel, and footer.
4. **Connect phase guide IDENTIFY textarea** to session state, or remove it.
5. **Pass `dataContext` to insight generator** in `useWizardHandlers.ts` — add session count, weekly count, and insight count like other wizards do.
6. **Fix auto-close timeout** (lines 307-321) — don't force-close on RAG timeout; show error state instead.

### P2 — UX Polish
7. **Add markdown rendering to bot messages** (use a simple markdown parser — the bot regularly uses bold and structured text).
8. **Fix `focus:ring-cyan-500`** → `focus:ring-purple-500` on chat textarea.
9. **Fix `font-mono`** → `font-serif` on session header.
10. **Auto-send opening message** when user types in intro and clicks "Begin Session."
11. **Add session duration estimate** ("~15-30 minutes") to intro screen.

### P3 — Therapeutic Enhancements (Ask First)
12. Add **Self-energy baseline check** to intro screen (simple 1-5 scale: "How curious and open do you feel right now?").
13. Add **readiness confirmation** before unburdening ritual ("Has this part given permission?").
14. Add **post-session grounding** prompt before wizard closes.
15. Save **unburdening ritual data** as structured fields on IFSSession (not just transcript text).
16. Set **integrationNote** field — currently in the type but never populated.
17. Include **phase progression path** in insight report (which phases were visited and for how long).

### P4 — Stretch
18. Add **DisclaimerBanner** import is present but never rendered — add therapeutic disclaimer to intro.
19. Remove `ragService` dependency (lines 6, 199-217) — appears to be legacy infrastructure. Verify if this service is still functional.

---

## Addendum: UI/Design/Style Evaluation

> Evaluated using: `aos-design-system.md`, `aos-wizard-evaluation-comprehensive`, `frontend-ui-ux`

### Alchemical Void Theme Compliance

| Check | Status | Detail |
|-------|--------|--------|
| Dark backgrounds (`stone-950`/`slate-950`) | ⚠️ Partial | Uses `bg-neutral-800`, `bg-neutral-900`, `bg-neutral-700` — neutral palette, not the canonical stone/slate. Functional but doesn't match spec. |
| Serif headings (`font-serif` = Cormorant Garamond) | ❌ Fail | Header uses `font-mono tracking-tight` (line 965). Should be `font-serif`. Intro title (line 879) uses no font class at all (inherits sans). |
| Module accent color (Shadow = purple) | ✅ Pass | Purple is used correctly throughout — `text-purple-300`, `bg-purple-600`, gradient `from-purple-600`. Phase gradients mix in blue/pink/amber which is fine for phase differentiation. |
| Sacred Geometry icons | ✅ Pass | Uses `MerkabaIcon` from `shared/MerkabaIcon.tsx` — proper Sacred Geometry. No Lucide Sparkles. |
| Touch targets ≥ 44px | ✅ Pass | Close button: `min-h-[44px] min-w-[44px]`. CTA buttons: `py-3`. Send button: `py-1.5 sm:py-3` — mobile is 24px, **borderline on small screens**. |
| `dvh` viewport units | ✅ Pass | Uses `h-[100dvh]` and `max-h-[100dvh]` (line 962). Correct. |
| Responsive text scaling | ✅ Pass | Consistent `text-xs sm:text-sm`, `text-[11px] sm:text-sm` pattern. |
| No Lucide Sparkles | ✅ Pass | Only Lucide icons: `X`, `Save`, `Lightbulb`, `ChevronDown`, `ChevronUp` — all appropriate utility icons. |

### Design Anti-Patterns Found

| Anti-Pattern | Location | Issue |
|-------------|----------|-------|
| **`font-mono` on heading** | Line 965 | Violates "Cormorant Garamond for headings" rule. `font-mono` creates a cold, technical feel — wrong for shadow work's "sacred containment." |
| **Cyan focus ring** | Line 856: `focus:ring-cyan-500` | Cyan is not a module color. Shadow = purple. Should be `focus:ring-purple-500/50`. |
| **`from-blue-600 to-purple-500`** on IDENTIFY phase | Line 101 | Blue is not a module color. Phase gradients mix module colors arbitrarily. Mind = amber, Shadow = purple. Consider using the shadow purple gradient family consistently. |
| **Gradient CTA uses blue** | Line 928: `from-purple-600 to-blue-600` | Same issue — blue leaks in. Should be `from-purple-600 to-purple-400` or `from-purple-600 to-teal-600` (shadow→spirit). |
| **`bg-neutral-*` instead of `bg-stone-*`/`bg-slate-*`** | Throughout | Neutral grays read as generic/corporate. Stone/slate have warmth that supports the Alchemical Void theme. |
| **Missing atmosphere** | Overall | No gradient meshes, noise textures, or layered transparencies. The chat view is functional but flat. Compare to TreeOfLife's pathworking visualization screens which use subtle atmospheric gradients. |

### Spatial & Visual Composition

**Current feel:** Clinical chat app with a purple accent. Functional but underwhelming.

**What's missing for "Sacred, Rigorous, Mysterious, Empowering, and Clear":**
- **Sacred:** No visual ritual framing. The unburdening ritual has rose colors (good) but no transition animation or visual shift when entering UNBURDEN phase. A phase transition should feel like *crossing a threshold*.
- **Mysterious:** The sidebar phase indicator has gradient borders which hint at depth, but the chat area is visually flat. No sense of descending into depth as phases progress.
- **Empowering:** The "FINISH" button is a plain green button. The moment of completing parts work deserves a visual reward — even a subtle animation or icon change.

### Typography Deep-Dive

| Element | Current | Should Be |
|---------|---------|-----------|
| Main header "IFS" | `font-mono tracking-tight text-purple-300` | `font-serif text-purple-300` |
| Intro title "Internal Family Systems" | `text-xl sm:text-3xl font-bold text-purple-300` (no font class) | Add `font-serif` |
| Phase labels | Default sans | Acceptable for UI labels |
| Chat messages | Default sans `text-xs sm:text-sm` | Acceptable for chat body; consider `text-sm sm:text-base` for readability |
| Phase guide heading "Phase Guide" | `text-xs sm:text-sm font-semibold text-purple-300` | Acceptable |

### AOS Wizard Evaluation Score (0-5 per dimension)

| Dimension | Score | Detail |
|-----------|-------|--------|
| **Conceptual Integrity** | **4** | Strong IFS framework, clear phase structure, shadow integration via firefighter detection. Minus one for missing explicit protector-permission gate. |
| **Evidence Basis** | **4** | Grounded in Schwartz's Self-Leadership model. 6 F's (5 shown), canonical unburdening elements. No pseudoscience overreach. Minus one for no explicit citation or "learn more" link. |
| **Implementation Quality** | **3** | Core flow works. Draft persistence present. But: duplicate insight gen bug, disconnected textarea, `'CONNECT'` invalid phase, no WizardFrame. No Zod schemas. |
| **AOS Design Integration** | **2.5** | Purple accents ✅, Sacred Geometry icon ✅, `dvh` ✅, responsive ✅. But: `font-mono` heading, cyan focus ring, blue gradients, neutral grays instead of stone/slate, no atmospheric visual depth. |
| **Average** | **3.4** | Functional, significant gaps remain. Design integration is the weakest dimension. |

> Per the skill rubric: wizards scoring <3.5 on any single dimension often frustrate users — fix lowest dimension first. **Priority: raise AOS Design Integration from 2.5 to 4+.**

---

## Addendum: ILP Practice Evaluation

> Evaluated using: `evaluating-aos-ilp-practices` skill

### Executive Summary

- **Verdict:** ⚠️ MAYBE
- **Target stage:** Kegan 3→4 (self-authoring — moving from being *fused* with internal voices to *observing* them as parts)
- **Summary:** Therapeutically substantial IFS implementation with strong conceptual integrity and a genuinely embodied unburdening ritual. Falls short on explicit safety containment, somatic integration depth, and design gravitas. The system prompt is the wizard's best asset; the UI doesn't match its depth.

### Quadrant Coverage

| Quadrant | Engaged? | Evidence |
|----------|----------|----------|
| **I (Interior-Individual)** | ✅ Substantive | Core function — dialogue with internal parts, affect tracking, somatic awareness prompts |
| **It (Exterior-Individual)** | ⚠️ Decorative | Phase guide mentions body scan but textarea is disconnected; no actual somatic data capture |
| **We (Interior-Collective)** | ❌ Absent | No relational dimension — parts work is solo. No "how does this part show up in relationships?" prompt |
| **Its (Exterior-Collective)** | ❌ Absent | No systemic lens. Expected for IFS (primarily interior practice) |

**Result:** Substantive in 1 quadrant (I), decorative in 1 (It). Needs genuine somatic engagement to claim 2 quadrants.

### Dimension Scores

| Dimension | Score | Evidence |
|-----------|-------|----------|
| Theoretical coherence | **Strong** | Named framework (Schwartz IFS). 6-phase structure matches model. Firefighter detection demonstrates deep understanding. Doesn't assume linear progress (AI adapts via `[SUGGEST_PHASE]`). |
| Evidence base | **Adequate** | IFS is an evidence-based modality (APA recognition, growing RCT base). Practice descriptions reference real constructs. No unsubstantiated claims. But: no explicit evidence citations in UI. |
| Developmental appropriateness | **Adequate** | Implicitly targets self-authoring adults. Crisis detection implemented. 🟡 No explicit audience statement ("who this is NOT for"), no contraindications for dissociative presentations or active trauma. |
| Integration & embodiment | **Adequate** | Unburdening ritual is genuine embodiment. Phase guide prompts somatic awareness. 🟡 But: somatic data not captured, no sustainability mechanism beyond session, no daily practice suggestion, no post-session grounding. |
| Ethical coherence | **Adequate** | DisclaimerBanner imported but never rendered. 🟡 Doesn't explicitly state AI ≠ therapist. Doesn't state who this is NOT for (active psychosis, severe dissociation, unresolved trauma without clinical support). |

### Depth Profile

| Domain | Level | Justification |
|--------|-------|---------------|
| Psychological | **Deep** | Genuine IFS protocol with protector/exile dynamics, unburdening ritual, phase-tracked progression |
| Contemplative | **Moderate** | Self-energy check in chat greeting; "pause and meet that protector" instruction. Not a primary focus. |
| Somatic | **Moderate** | Phase guide prompts body awareness; system prompt tracks soma ("Where is that living in your body?"). But data discarded. |
| Relational | **Surface** | No relational framing. Parts work is inherently relational (Self-to-part), but no external relational dimension. |
| Philosophical | **Surface** | No meaning-making frame beyond IFS model itself. |

**Result:** Deep in 1 domain (Psychological), Moderate in 2 (Contemplative, Somatic). Needs depth in at least one more domain for ✅.

### Red Flags

- 🟡 **DisclaimerBanner imported but never rendered.** The component exists and is imported (line 13) but never appears in the JSX. This is a safety gap.
- 🟡 **No explicit contraindications.** Who should NOT use this? People with active psychosis, severe dissociative disorders, or unresolved complex trauma without clinical support should be warned.
- 🟡 **Unburdening without readiness gate.** Premature unburdening can be destabilizing. The UI shows the ritual automatically at UNBURDEN phase with no user-confirmed readiness.
- 🟡 **No sustainability beyond session.** Session ends → no follow-up prompt, no daily practice, no "check in with this part tomorrow" suggestion.

### Gaps & Prompt Rewrites

1. **Somatic capture missing:** Body awareness is prompted but not captured.
   - *Suggested UI:* Connect the IDENTIFY phase guide textarea to `session.somaticLocation` field. Label: "Where in your body do you feel this part? (chest, throat, stomach, etc.)"

2. **Relational dimension absent:** Parts work stays internal.
   - *Suggested system prompt addition:* `"When integration feels natural, ask: 'This part protects you in relationships too. With whom does this part show up most? What would change between you and them if this part relaxed?'"`

3. **Post-session sustainability:** No forward path or micro-practice.
   - *Suggested closing prompt:* `"Before we close: this part you've just met needs continued attention. Tomorrow, take 30 seconds to check in — close your eyes, breathe, and ask: 'How are you today, [part name]?' That's all."`

4. **Containment disclaimer not rendered:**
   - *Fix:* Render `<DisclaimerBanner />` on the intro screen. It's already imported.

### Recommendations (Impact-Ordered)

1. **Render DisclaimerBanner** on intro screen — already imported, zero code cost, immediate safety improvement
2. **Add readiness gate** before unburdening — single confirmation question, significant safety improvement
3. **Capture somatic data** from phase guide — connect textarea to session state, enriches both practice AND insight
4. **Add post-session micro-practice** suggestion — 30-second self-guided check-in prompt at CLOSING
5. **Deepen toward ✅ verdict:** Add relational inquiry to system prompt (the one prompt rewrite above would move Relational from Surface to Moderate)
