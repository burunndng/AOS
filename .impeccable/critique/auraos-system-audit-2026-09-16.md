# AuraOS — System-Wide UI/UX/Design Audit
**Date:** 2026-09-16
**Scope:** Full component tree (395 .tsx · 74 wizards · 130 files touching `lucide-react`)
**Supersedes:** `auraos-quad-audit-2026-09-09.md` (that audit sampled 4 files; this is the whole surface)

---

## The One Finding That Explains Everything

**AOS built the correct design system, then copy-pasted past it.**

The shared primitives exist and are good:

| Primitive | Exists at | Adopted by |
|---|---|---|
| `WizardFrame` | `components/shared/WizardFrame.tsx` | wide |
| `DraftStatus` | `components/shared/DraftStatus.tsx` | **1 / 74 wizards** |
| `FieldError` | `components/shared/FieldError.tsx` | **2** |
| `WizardLoadingOverlay` | `components/shared/WizardLoadingOverlay.tsx` | **1** |
| `SacredGeometryIcons` | `components/visualizations/SacredGeometryIcons/` (106 icons) | partial |
| `SacredNavIcons` | `components/shared/SacredNavIcons.tsx` (45 exports) | partial |

Meanwhile the same micro-components are **re-declared per wizard**:

```
SectionLabel    8 local definitions     AiCard        5
AiThinking      5                       FieldTextarea 5
```

**29 duplicated primitives.** Every design fix therefore costs 5–8 file edits instead of one. That is why the 09-09 backlog is still open — it was scoped file-by-file against a problem that lives at the primitive layer.

**Consequence:** the 09-09 audit's P0 "fix `SectionLabel` in ThreeTwoOneWizard" would have fixed 1 of 8 copies. Any plan that doesn't start with extraction is re-litigating this forever.

---

## Defect Inventory (measured)

### P0 — System integrity

| ID | Issue | Measured | Fix |
|---|---|---|---|
| **A-P0-1** | **Primitive duplication** — 29 local copies of shared wizard primitives | 8× `SectionLabel`, 5× `AiCard`, 5× `AiThinking`, 5× `FieldTextarea` | Extract to `components/wizards/primitives/`; codemod 74 wizards to import. Highest-leverage change in the codebase. |
| **A-P0-2** | **Lucide ban violated at scale** — CLAUDE.md + pre-push checklist both forbid it | **129 imports / 130 files** (was "20" in 09-09 audit — under-counted 6×) | Sweep against the 106-icon sacred barrel + 45 nav icons. Add ESLint `no-restricted-imports`. **No eslint config exists at all** — that's the real gap. |
| **A-P0-3** | **No lint gate** — no `.eslintrc*` or `eslint.config.*` | 0 config files | Add flat config with `no-restricted-imports: lucide-react`. Without this, P0-2 regresses on the next commit. |

### P1 — Accessibility & readability

| ID | Issue | Measured | Fix |
|---|---|---|---|
| **A-P1-1** | **10px uppercase labels** fail APCA on void backgrounds | **481 instances across 101 files** (worst: PsychedelicJourney 37, InterpretationLens 27, Bioenergenetics 20) | Floor at `11px / text-stone-400`. Fixed at `SectionLabel` primitive → propagates to all 8 copies + consumers. |
| **A-P1-2** | **`disabled:opacity-40`** below contrast floor on `bg-stone-950/80` | **63 instances** | `disabled:opacity-60 disabled:bg-stone-900/60 disabled:text-stone-400`, or render read-only card. |
| **A-P1-3** | **Spinners in a breath-paced product** — `Loader2 animate-spin` contradicts the contemplative motion system | **29 usages, 16 files** | Route through existing `WizardLoadingOverlay` (currently adopted by 1 file). |

### P2 — Infrastructure & trust

| ID | Issue | Measured | Fix |
|---|---|---|---|
| **A-P2-1** | **External `catbox.moe` assets** — no CDN, no fallback, breaks Capacitor offline | 13 files: video (ModalRoutes, MeditationIntroductionScreens ×3), audio (GateScreen, Meditation ×3), PDF (IntegralMapPDF), images (BodyToolsTab, MindToolsTab) | Migrate to Supabase Storage / S3 allowlist; add `poster` + `onError` fallbacks. |
| **A-P2-2** | **Invisible persistence** — `useWizardDraft` saves silently in trauma-narrative contexts | `DraftStatus` built, adopted by **1/74** | Wire `DraftStatus` into `WizardFrame` so every wizard inherits it. |
| **A-P2-3** | **Foyer hierarchy** — ≥2 equal-weight CTAs on entry surfaces | DashboardTab:68-102, AppOnboarding | One luminous primary + ghost secondary, standardized in `Button.tsx`. |

---

## Design System Health

**Genuinely strong — protect these:**
- Module accent system (Shadow purple / Mind blue / Body emerald / Spirit bronze) applied with real discipline via `data-module` + `--module-accent`
- `WizardFrame` gives 74 wizards a coherent ritual container — this is why the product feels unified despite the duplication underneath
- 106 sacred geometry icons + 45 nav icons = a real, ownable visual language. The asset work is done; only adoption lags.
- Psychological safety is architectural, not decorative: `detectCrisisLevel` gates AI reflection *before* the call in Shadow work. Category-leading.
- Contemplative loading copy already exists and is excellent ("Weaving the portrait…") — just under-adopted

**Weak:** no `PRODUCT.md`, no `DESIGN.md`, no lint gate, no visual-regression goldens. The design system is enforced by CLAUDE.md prose alone, which is why 129 Lucide imports survived a documented ban.

---

## Action Plan

### Phase 1 — Stop the bleeding (1 session)
1. Add `eslint.config.js` with `no-restricted-imports: lucide-react` — **do this first**, it makes every later win permanent
2. Run `npm run build` + `type-check` green as baseline

### Phase 2 — Extract primitives (the leverage move) (2–3 sessions)
3. Create `components/wizards/primitives/` exporting `SectionLabel`, `AiCard`, `AiThinking`, `FieldTextarea`, `FieldError`, `DraftStatus`
4. Promote `WizardLoadingOverlay` + `DraftStatus` into `WizardFrame` defaults → **all 74 wizards inherit fixes for free**
5. Codemod the 29 local definitions → imports
6. Apply A-P1-1 (11px floor) and A-P1-2 (opacity-60) **at the primitive**, so they fan out

### Phase 3 — Icon sweep (1–2 sessions)
7. Map 129 Lucide imports → sacred equivalents (106-icon barrel covers most)
8. Generate missing icons with `.claude/skills/sacred-geometry-icon-generator.md` for gaps
9. ESLint must pass with zero Lucide

### Phase 4 — Infrastructure polish
10. Migrate 13 catbox.moe dependencies to allowlisted storage + fallbacks
11. Foyer CTA hierarchy (Dashboard, Onboarding)
12. `/impeccable init` → write `PRODUCT.md` + `DESIGN.md` so the system is documented, not just remembered

---

## Verification Gates
- `npm run build` clean after every phase
- ESLint: 0 Lucide imports
- `impeccable detect --json` on changed surfaces → 0 new findings
- Existing 15 green i18n tests still pass; 6 admin files / 15 tests fail on pristine HEAD (pre-existing debt, not from this work)

---

## Recommendation

**Do Phase 1 + Phase 2 and stop.** That is ~4 sessions and it fixes P0-1, P1-1, P1-2, P1-3, P2-2 simultaneously by changing ~10 files instead of 130. Phase 3 (icon sweep) is the loudest violation in CLAUDE.md but the *lowest* leverage — it's 129 mechanical edits that the lint gate will prevent from growing either way.

Ship the gate, ship the primitives, then sweep icons in the background.
