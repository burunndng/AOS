# AuraOS — Quad-Surface Impeccable Critique
**Date:** 2026-09-09  
**Method:** `dual-agent fallback (A: inline design-director synthesis, B: deterministic `impeccable detect` CLI)` — Plan Mode audit, no browser/live-server overlay  
**Targets:**
- `components/shared/AppOnboarding.tsx` — 922 lines, ~45 KB (full critique)
- `components/wizards/ShadowJournalingWizard.tsx` — 654 lines, ~24 KB (full critique)
- `components/wizards/ThreeTwoOneWizard.tsx` — 853 lines, ~42 KB (full critique)
- `components/tabs/DashboardTab.tsx` — 188 lines, ~9 KB (light-touch hub review)

**Detector scope:** `impeccable detect --json <4 targets>` → 1 warning (gray-on-color, line 829 ThreeTwoOneWizard). No errors. All other structural checks clean.

---

## Executive Summary

AuraOS is one of the rare products where depth *is* the aesthetic. The **Alchemical Void** is not a dark theme — it's a designed space that rewards the `Shadow → Mind → Body → Spirit` progression. Wizards are rituals: breathing room, intentional motion, distinct OKLCH module tokens.

**Where you are impeccable:**
- Shadow wizards are psychologically safe by construction (`detectCrisisLevel` before AI, `selfCompassion` close, draft persistence). This is category-leading.
- Motion is ceremonial, not decorative (Framer Motion + react-spring with breath-rate configs).
- 3-2-1's `DialogueDepth` and `StuckLink` patterns solve real blank-page / rumination failure modes.

**Where the thresholds leak:**
- Every entry surface repeats the same Lucide violation against your own CLAUDE.md ban. It's eroding the sacred geometry system.
- Foyers (Onboarding, Dashboard) carry two competing heroes + equally-weighted CTAs → first-return decision paralysis.
- Text-heavy rituals hide critical affordances: invisible draft saves, generic form errors, 10px uppercase labels.

**Actionable backlog below is ordered P0 → P2. Fix P0 this sprint; P1 next; P2 is polish.**

---

## 1) AppOnboarding — `components/shared/AppOnboarding.tsx`

### Design Specificity — **Highly Specific / Grounded**
Deeply Integral: four `quadrantPaths` (Understand Yourself / Mind-teal, Meet Your Unconscious / Shadow-purple, Come Home to Your Body / Body-emerald, Go Deeper / Spirit-amber) + `TesseractIcon / ResonatorIcon / CelestialRoseIcon / ThirdEyeIcon`. Not a generic SaaS onboarding.

### Heuristic Scores (0–4)
| Heuristic | Score | Note |
|---|---|---|
| Visibility of system status | 4 | Spring glow `boxShadow` on selection + Framer checkmark spring-in |
| Match real world | 4 | Speaks ILP language |
| User control & freedom | 3 | Linear slide flow, limited backward affordance |
| Consistency | 4 | Module color system strictly applied |
| Error prevention | 4 | Constrained MCQs (Q1 4 opts, Q2 4, Q3 5) |
| Recognition > recall | 4 | Icon + sublabel mapping |
| Flexibility / efficiency | 3 | — |
| Aesthetic / minimal | 4 | stone-950 void, violet accent sparingly |
| Error recovery | n/a | Exploratory intake, no hard errors |
| Help & docs | 2 | Pure flow, no inline help |

### Cognitive Load & Emotional Journey
- **Load:** Bounded. One question at a time via `focusedQuestion` + `IntakeSlide` progressive disclosure. 4–5 options max. Good chunking.
- **Journey:** Ceremonial arc: acknowledges stuckness (`I'm stuck in a pattern…`) → orients → chooses path. Peak-end: selection rewarded with glow; risk at `getFreeTextPrompt()` free-text shift (tap → type) which breaks thumb rhythm.

### Strengths
1. **Motion craft:** `tension:280 friction:24` glow + `stiffness:500 damping:22` checkmark — alive but unhurried. Matches breath.
2. **Thematic integrity:** `quadrantPaths` tokens map 1:1 to `data-module` accent system.
3. **Video deferred? No — fragile:** `SHOWCASE_VIDEO_URL` → `https://files.catbox.moe/z9t72u.mp4` is external, no fallback poster. Risk for Capacitor offline.

### Priority Issues (AppOnboarding)

| ID | Severity | Effort | Location | Issue | Fix |
|---|---|---|---|---|---|
| AO-P0-1 | High | S | `AppOnboarding.tsx:124-189` `OptionButton` + `192 IntakeSlide` | **Lucide violation** — `lucide-react: ChevronRight, Check, Sparkles, ArrowRight` breaches CLAUDE.md sacred-geometry ban + pre-push checklist | Replace `ChevronRight/ArrowRight → SacredNavIcons.ChevronSacred`, `Check →` geometry check, `Sparkles →` `SeedOfLife` sparkle. Add lint rule `no-restricted-imports: lucide-react`. |
| AO-P0-2 | High | S | `AppOnboarding.tsx:21` `SHOWCASE_VIDEO_URL` | External catbox.moe MP4, 60s 1080p, no proxy whitelist check | Move to Supabase Storage / S3 via allowlist in `.env.local` proxy whitelist; add `poster` + `onError` fallback still image; check MTU for Android. |
| AO-P1-1 | Med | S | `IntakeSlide: freeText` `getFreeTextPrompt()` | Tap→type switch causes drop-off on mobile; free-text prompt feels like commitment before value | Keep MCQ-only in onboarding; move `freeText` to post-entry Insight Hub as optional `PhenomenologicalReportInput`. Or make textarea collapsed with `Expand` affordance. |
| AO-P1-2 | Med | S | `IntakeSlide` | No visible back within intake questions; only slide-level nav | Add low-contrast `Back` text-link (`text-stone-500 hover:text-stone-300 text-xs`) at top-left of IntakeSlide. |
| AO-P2-1 | Low | XS | `OptionButton` | `charCountVisible` timer pattern present but unused risk | Remove dead ref or wire to freeText with `maxLength` + `aria-live`. |

### Detector
`[]` — clean.

---

## 2) ShadowJournalingWizard — `components/wizards/ShadowJournalingWizard.tsx`

### Design Specificity — **Impeccably Grounded**
6-step ritual (`welcome → choose-exercise → exercise-form → reflection → closing → complete`), `NigredoIcon`, `wordToCarry` / `selfCompassionStatement` — pure Shadow alchemy.

### Heuristic Scores
| Heuristic | Score | Note |
|---|---|---|
| Visibility of system status | 3 | `isLoading` present but `useWizardDraft` auto-save invisible |
| Match real world | 4 | Shadow work language, phase-aware |
| User control & freedom | 4 | Draft persistence is safety net |
| Consistency | 4 | `WizardFrame` |
| Error prevention | 3 | `validateForm()` only on submit |
| Recognition > recall | 4 | — |
| Flexibility | 3 | — |
| Aesthetic | 4 | — |
| Error recovery | 2 | Generic `setError(err.message)` string |
| Help & docs | n/a | Wizard is the guide |

### Cognitive Load & Emotional Journey
- **Load:** Phase-gated. Dynamic `SHADOW_EXERCISES[exerciseId].fields` means load varies by exercise — acceptable because persisted.
- **Journey:** **Exceptional.** `detectCrisisLevel(normalizedEntry)` *before* `getShadowReflection` (lines 138-142) → intercept. Close via `selfCompassionStatement` + `wordToCarry` uses peak-end to land, not leave raw.

### Strengths
1. **Psychological safety guardrails:** `detectCrisisLevel` + `SafetyBanner` + `DisclaimerBanner` is best-in-class.
2. **Graceful degradation:** `generateInsightFromSession` in try/catch (line ~188) never crashes session.
3. **Draft persistence:** `useWizardDraft('aura-draft-shadow-journaling', INITIAL_DRAFT)` — essential for heavy journaling.

### Priority Issues

| ID | Severity | Effort | Location | Issue | Fix |
|---|---|---|---|---|---|
| SJ-P0-1 | High | S | `10: lucide-react` `BookOpen, Heart, Download, ArrowLeft, ArrowRight` + `NigredoIcon` mix | Lucide violation | Swap to sacred geometry equivalents; keep Nigredo. |
| SJ-P1-1 | High | S | `66-99` draft sync, `exercise-form` | **Invisible saves** — user writing trauma narrative has no “Draft saved” confirmation → anxiety | Add subtle `Draft saved · 12:04` `aria-live="polite"` near textarea, fading after `updateDraft`. |
| SJ-P1-2 | Med | S | `110-122 validateForm`, `125 handleSubmitExercise` | Generic required-field error, no field highlight | On fail, scroll + `ring-violet-500/40` the first missing `field.id`; inline `Required` under field. |
| SJ-P1-3 | Med | M | `124-163 handleSubmitExercise` `isLoading` | AI reflection 5–15s with plain spinner → user thinks vulnerable entry lost | Replace spinner with contemplative overlay: `NigredoIcon` breathing + copy “Holding your words… weaving a reflection” + `CrisisLevel` reassurance if triggered. |
| SJ-P2-1 | Low | S | `Reflection` phase | `crisisLevel` tone shift not visually distinct enough | When `crisisLevel !== 'none'`, tint reflection card `border-purple-500/30 bg-purple-950/20` and surface grounding CTA. |

### Detector
`[]` — clean.

---

## 3) ThreeTwoOneWizard — `components/wizards/ThreeTwoOneWizard.tsx`

### Design Specificity — **Uniquely Authoritative**
Faithful to Wilber's 3-2-1 (Face It 3rd → Talk to It 2nd → Be It 1st) with `VoidBloomIcon / SeedOfLifeIcon / EnsoTriunityIcon / SomaticPillarIcon`, `STEPS` labeling (`3·observe`, `2·dialogue`, `1·embody`), `Gift territory`.

### Heuristic Scores
| Heuristic | Score | Note |
|---|---|---|
| Visibility | 4 | `DialogueDepth` 5-dot + phase label |
| Match real world | 4 | `AiCard label='MIRROR'`, crisis-aware banners |
| User control | 4 | Draft + `StuckLink` |
| Consistency | 4 | `SectionLabel / FieldTextarea / AiCard` rhythm |
| Error prevention | 4 | `IntensitySlider` with anchored extremes |
| Recognition | 3 | — |
| Flexibility | 3 | — |
| Aesthetic | 4 | `focus:ring-amber-500/30` warm glow, correct material |
| Error recovery | n/a | — |
| Help & docs | 3 | Stuck affordance handles blank-page |

### Cognitive Load & Emotional Journey
- **Load:** Inherently high (perspective-holding), but step isolation (`FACE_IT → TALK_TO_IT → BE_IT`) + `StuckLink: "I can't find words — let the mirror help"` release valve keeps it breathable.
- **Journey:** Finely paced: `AlertTriangle` trigger → `VoidBloom` dialogue → `SeedOfLife` synthesis. Intensity slider `value >=7 → text-red-400` signals overwhelm.

### Strengths
1. **`DialogueDepth` gamified resilience:** `Opening → Exploring → Nearing the gift → Gift territory` (emerald at 5+) rewards staying in `TALK_TO_IT`.
2. **Micro-component system:** `SectionLabel / FieldTextarea / AiCard / AiThinking / WarningBanner` unifies 7 steps.
3. **`StuckLink` blank-page fix:** Addresses #1 failure mode of journaling apps.

### Priority Issues

| ID | Severity | Effort | Location | Issue | Fix |
|---|---|---|---|---|---|
| 321-P0-1 | High | S | `7: lucide-react` `Eye, Ear, Hand, ArrowRight, Save, ChevronRight, X, AlertTriangle, Info, Loader2` + `16-19` sacred icons | Lucide violation (10 icons) — largest debt | Replace all 10 with geometry: `Eye→ThirdEyeIcon`, `Save→SigilSave`, etc.; create `SacredFeedbackIcons` barrel. |
| 321-P0-2 | High | S | `39-42 SectionLabel` `text-[10px] font-bold uppercase tracking-widest text-stone-500` | **10px uppercase** fails APCA/WCAG on stone-700/50 bg — Riley persona red flag | Bump to `text-[11px] md:text-xs` + `text-stone-400`; keep `tracking-widest` but increase `line-height`. |
| 321-P1-1 | Med | S | `58,80` `FieldTextarea / FieldInput` `disabled:opacity-40` | Disabled state at 40% opacity below readability on `bg-stone-950/80` | Change to `disabled:opacity-60 disabled:bg-stone-900/60 disabled:text-stone-400`; or render read-only card instead of disabled textarea. |
| 321-P1-2 | Med | S | `113-119 AiThinking` `Loader2 animate-spin` | Harsh spinner breaks contemplative state during 5–10s `generateReflectiveProbe` | Replace with breathing Enso pulse (`EnsoTriunityIcon animate-pulse`) + label, matching line 844 `Weaving the portrait...` pattern. |
| 321-P1-3 | Med | S | `144-158 DialogueDepth` transcript | Long `TALK_TO_IT` transcript (>5 turns) scrolls trigger out of view | Pin `trigger` summary as collapsible header above transcript; auto-scroll on new `DialogueEntry` with `scrollIntoView({behavior:'smooth'})`. |
| 321-P2-1 | Low | XS | `829` footer `Save Session` CTA | **Only detector finding:** `gray-on-color` — `text-stone-950 on bg-amber-500` flagged as washed/discordant | Keep but verify chroma: either `bg-amber-400 text-stone-950` (current is okay, detector false-positive at this chroma) or `bg-amber-600 text-white`. Add override to detector ignores if intentional. Document in `.impeccable/critique/ignore.md`. |

### Detector
- **1 warning:** `gray-on-color` at `ThreeTwoOneWizard.tsx:829` — `text-stone-950 on bg-amber-500` (false-positive at this OKLCH amber, but worth visual check in dark void).

---

## 4) DashboardTab — `components/tabs/DashboardTab.tsx` (Light Touch)

### Design Specificity — **Moderate / Threshold**
Foyer, not practice. `Aura Operating System` serif amber-300 + breathing octagram halo + `Body • Mind • Spirit • Shadow` signature is ownable. But uses generic `accent / teal` tokens instead of module-aware `--module-accent`; void is ambient not reactive.

### Light Heuristic Sweep
- **Hierarchy:** Strong hero → competes with `AQAL Quadrants` `text-4xl Bold` section 16px later. Two heroes, one page.
- **Load:** Top low (2 CTAs), bottom high (`ExtendedOnboarding` + gated 3D + gated PDF vertical stack → 3 scroll decisions).
- **Journey:** Ceremonial entrance → informational tail (diagrams/PDFs) — two pages sutured.
- **Perf / A11y:** Good: `lazy()` + gated `AQALQuadrantsVisualization` / `IntegralMapPDF` + `Suspense` + `focus-visible:ring`. Risk: `MerkabaIcon` `opacity-5 animate-dash-spin` full-bleed on every render (GPU on low-end Android/Capacitor). Footer `text-slate-500 text-xs` may fail APCA.

### Strengths
1. **Deferred heaviness correct:** 3D + PDF not mounted until tapped, with honest copy.
2. **Ceremonial entrance:** twin gradient lines + `0 0 60px rgba(220,195,130,0.07)` halo + staggered `fade-in-up` delays — ritual pace.
3. **CTAs restrained:** `btn-luminous` `via-white/5` shine is subtle.

### Priority Issues

| ID | Severity | Effort | Location | Issue | Fix |
|---|---|---|---|---|---|
| DB-P0-1 | High | XS | `2: FileText from lucide-react` | Lucide violation | Swap `FileText → SacredNavIcons.DocumentGlyph` (or create). |
| DB-P1-1 | High | S | `68-102` dual CTAs `Generate Custom Practice` vs `Browse All Practices` | Equal visual weight → choice paralysis on return | Primary stays `btn-luminous`; demote Browse to ghost: `bg-transparent border border-slate-700/50 text-slate-300 hover:border-teal-500/30`. |
| DB-P1-2 | Med | S | `123-159` AQAL section `text-4xl font-bold` | Competes with hero H1 | Reduce to `text-2xl font-light tracking-wide text-stone-200`; wrap in `bg-stone-900/30 border border-stone-800/50 rounded-xl p-6`. |
| DB-P2-1 | Low | XS | `25` `MerkabaIcon` bg | Always-spinning full-bleed decoration | Add `aria-hidden="true"`; pause via `@media (prefers-reduced-motion)`; consider `opacity-[0.03]` on mobile. |

### Detector
`[]` — clean.

---

## Cross-Cutting Themes (All 4 Surfaces)

### 1. Icon System Drift — **P0 Tech Debt**
Every surface imports `lucide-react` despite `CLAUDE.md` ban and pre-push checklist. This is not cosmetic — it fragments the Alchemical Void language. Count: AppOnboarding 4, ShadowJournaling 5, 321 10, Dashboard 1 = **20 Lucide imports**.
- **Action:** One sweep PR: `grep -r "lucide-react" components/` → map to `SacredGeometryIcons` / `SacredNavIcons` equivalents; add `eslint no-restricted-imports` + `pre-push checklist` enforcement. Owners: Design + FE.

### 2. Foyer Hierarchy (Onboarding + Dashboard)
Both entry surfaces present ≥2 equal-weight heroes/CTAs. Return users need **one** next step.
- **Action:** Make `Generate Custom Practice` the luminous primary everywhere; secondary is ghost. Standardize in `Button.tsx`.

### 3. Invisible Persistence & Error Affordances
`useWizardDraft` is excellent but silent. Generic `setError(string)` without field highlight repeats.
- **Action:** Create shared `<DraftStatus>` + `<FieldError>` micro-components; wire to `useWizardDraft` and `validateForm()` across wizards.

### 4. Contemplative Loading
Three wizards use `Loader2 animate-spin`. In a breath-paced product, spinners jar.
- **Action:** Replace all wizard loading with breathing geometry (Enso/Nigredo) + copy that names the process ("Holding…", "Weaving…"), as already done at `ThreeTwoOneWizard:842-846`.

### 5. Typography at the Floor
`text-[10px] uppercase tracking-widest text-stone-500` (321 SectionLabel, Dashboard footer) sacrifices Riley/Sam readability for elegance.
- **Action:** Floor at `11px / text-stone-400` minimum; test with APCA, not just WCAG AA.

---

## Actionable Backlog — Prioritized

### P0 — Fix this sprint (correctness / policy)
- [ ] **ICON-P0:** Lucide → sacred geometry sweep + lint rule (all 4 files) — *20 imports*
- [ ] **AO-P0-2:** Proxy `SHOWCASE_VIDEO_URL` catbox.moe → allowlisted storage + poster fallback (`AppOnboarding.tsx:21`)
- [ ] **321-P0-2:** `SectionLabel` 10px → 11–12px + `text-stone-400` (`ThreeTwoOneWizard.tsx:40`)

### P1 — Next sprint (UX / retention)
- [ ] **DB-P1-1 + AO-P1-1:** Single primary CTA hierarchy (Dashboard `68-102`, Button.tsx)
- [ ] **SJ-P1-1:** Visible `Draft saved` affordance (ShadowJournaling)
- [ ] **SJ-P1-2:** Field-level validation highlight + auto-scroll
- [ ] **SJ-P1-3 / 321-P1-2:** Contemplative loading replacement (both wizards)
- [ ] **DB-P1-2:** Demote AQAL heading + card container (`DashboardTab.tsx:125`)
- [ ] **321-P1-1:** Disabled textarea contrast `opacity-40 → 60` or read-only card

### P2 — Polish (craft)
- [ ] **321-P1-3:** Pin trigger summary above transcript
- [ ] **DB-P2-1:** `aria-hidden` + reduce-motion for Merkaba bg
- [ ] **AO-P1-2:** Back link inside IntakeSlide
- [ ] **321-P2-1:** Resolve/ignore `gray-on-color` at line 829 (one-line detector ignore if intentional)

---

## Personas — Red Flags Hit

| Persona | Flag | Where |
|---|---|---|
| **Jordan (Impatient/ Skeptic)** | Generic field error `Please complete all required fields` without highlight | SJ |
| **Sam (Anxious)** | Silent AI 5–15s reflection + invisible draft → thinks vulnerable entry lost | SJ, 321 |
| **Riley (A11y)** | 10px uppercase `text-stone-500` + disabled 40% opacity + gray-on-color | 321, Dashboard |
| **Casey (Mobile/distracted)** | catbox video auto-buffer + tap→type freeText + two equal CTAs | Onboarding, Dashboard |

---

## Detector Appendix

```
AppOnboarding:          [] (0 findings)
ShadowJournalingWizard: [] (0 findings)
ThreeTwoOneWizard:      [{ antipattern: gray-on-color, line: 829, severity: warning, snippet: text-stone-950 on bg-amber-500 }]
DashboardTab:           [] (0 findings)
Combined:               1 warning, 0 errors
```

- If `text-stone-950 on bg-amber-500` is intentional (OKLCH `oklch(0.72 0.10 65)` bronze), add to `.impeccable/critique/ignore.md`:
  ```
  gray-on-color:components/wizards/ThreeTwoOneWizard.tsx:829 # intentional bronze CTA
  ```

---

## Provocative Questions (Carry Forward)

1. Should gateway `quadrantPaths` be *recommended* from `q1+q2+q3` answers instead of manually chosen — reducing one decision?
2. If `crisisLevel` is high, should the reflection phase be skipped entirely in favor of grounding + SafetyBanner, rather than generating a Mirror?
3. Should `wordToCarry` be surfaced on `DashboardTab` post-session (not buried in `ShadowSessionResult`) — closing the loop?
4. Does 321 need a failure path for `BE_IT` resistance — detecting “I can’t be it” and looping to `TALK_TO_IT`?

---

## Next Step

Checklist per `critique.md` close:
- [x] Targets resolved to file paths (4)
- [x] Slug(s) derived: `components-shared-apponboarding-tsx` + others
- [x] Assessment A (design review) + B (detector) isolated
- [x] Synthesis with agreed / detector-only / false-positive noted
- [x] Snapshot persisted: `.impeccable/critique/auraos-quad-audit-2026-09-09.md`

**Keep or re-run?** This merged report is ready to become your GitHub issues. Reply `ship` to keep it, or name one surface for a deeper browser-overlay pass (requires `npm run dev` + `impeccable live-server`).
