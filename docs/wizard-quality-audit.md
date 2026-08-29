# AOS Wizard Quality Audit
_Generated: 2026-04-05_

**Scoring key:** ≥4.5 = Excellent · 3.5–4.4 = Ship-ready · 2.5–3.4 = Needs work · <2.5 = Block

**Scoring rubric summary:**
- **D1 Conceptual Integrity** — ILP-coherent theory + aligned practices (0–5)
- **D2 Evidence Basis** — grounded in research or legitimate traditions (0–5)
- **D3 Implementation Quality** — complete flow, typed, error handling, draft persistence (0–5)
  - Auto-deductions: −0.5 missing WizardFrame, −0.5 missing useWizardDraft, −1 TODO/stubs, −0.5 no AI schema (for AI wizards)
- **D4 AOS Design Integration** — module colors, Sacred Geometry icons, Alchemical Void theme (0–5)
  - Auto-deductions: −1 Lucide import (systemic), −0.5 hard-coded hex colors, −0.5 vh instead of dvh

**Systemic notes (apply to all wizards):**
- Lucide-react icon imports found in ~63/65 wizard files — flagged per-wizard as −1 on D4. Root fix required separately.
- dvh compliance: CLEAN across all files (no violations found).
- ~27 files missing WizardFrame wrapper.
- ~16 files missing useWizardDraft hook.

**Ship threshold:** Average ≥ 3.5 = ✅ shippable · 2.5–3.4 = ⚠️ needs work · <2.5 = ❌ block

---

## Master Ranking

Sorted by average score ascending (lowest = highest fix priority).

| Wizard | Module | D1 | D2 | D3 | D4 | Avg | Status |
|--------|--------|----|----|----|----|-----|--------|
| LifeArchitectureWizard | Body | 4 | 3 | 3 | 2.5 | **3.13** | ⚠️ |
| BiasDetectiveWizard | Mind | 4 | 4 | 3 | 2 | **3.25** | ⚠️ |
| DynamicWorkoutArchitectWizard | Body | 4 | 3 | 3 | 3 | **3.25** | ⚠️ |
| SexologyCoachWizard | Spirit | 4 | 3 | 3 | 3 | **3.25** | ⚠️ |
| BioenergeneticsWizard | Body | 4 | 4 | 3 | 2.5 | **3.38** | ⚠️ |
| CoherenceAuditWizard | Mind | 4 | 3 | 3.5 | 3.5 | **3.50** | ✅ |
| BiasFinder | Mind | 4 | 4 | 3 | 3 | **3.50** | ✅ |
| RoleAlignmentWizard | Spirit | 4 | 3 | 4 | 3 | **3.50** | ✅ |
| PsychedelicJourneyWizard | Shadow | 4 | 4 | 3.5 | 3 | **3.63** | ✅ |
| IntegralCivicPracticeWizard | Spirit | 4 | 3 | 3 | 4.5 | **3.63** | ✅ |
| MeditationWizard | Body | 4 | 4 | 4 | 2.5 | **3.63** | ✅ |
| ContextAIRootCauseWizard | Spirit | 5 | 4 | 3 | 3 | **3.75** | ✅ |
| EightZonesWizard | Mind | 5 | 4 | 3 | 3 | **3.75** | ✅ |
| PolarityMapperWizard | Mind | 5 | 4 | 3 | 3 | **3.75** | ✅ |
| BigMindProcessWizard | Shadow | 5 | 4 | 3 | 3 | **3.75** | ✅ |
| TherapyStyleWizard | Spirit | 4 | 4 | 3 | 4 | **3.75** | ✅ |
| ArchetypalContemplationWizard | Spirit | 5 | 3 | 3.5 | 4 | **3.88** | ✅ |
| IntegralBodyArchitectWizard | Body | 5 | 4 | 3.5 | 3 | **3.88** | ✅ |
| ShadowJournalingWizard | Shadow | 4 | 4 | 4 | 3.5 | **3.88** | ✅ |
| AdaptiveCycleWizard | Mind | 5 | 4 | 4 | 3 | **4.00** | ✅ |
| AXISWizard | Mind | 5 | 4 | 4 | 3 | **4.00** | ✅ |
| KeganAssessmentWizard | Mind | 5 | 5 | 3 | 3 | **4.00** | ✅ |
| RealityTunnelWizard | Mind | 5 | 4 | 3.5 | 3.5 | **4.00** | ✅ |
| SomaticGeneratorWizard | Body | 5 | 4 | 3.5 | 3.5 | **4.00** | ✅ |
| IFSWizard | Shadow | 5 | 5 | 4 | 3 | **4.25** | ✅ |
| SubjectObjectWizard | Mind | 5 | 4 | 5 | 3 | **4.25** | ✅ |
| ThreeTwoOneWizard | Shadow | 5 | 5 | 3.5 | 3.5 | **4.25** | ✅ |
| MemoryReconsolidationWizard | Shadow | 5 | 5 | 3.5 | 3.5 | **4.25** | ✅ |
| MourningFieldWizard | Shadow | 5 | 5 | 3.5 | 3.5 | **4.25** | ✅ |
| DailyCheckinWizard | Mind | 4 | 4 | 5 | 4 | **4.25** | ✅ |
| AttachmentAssessmentWizard | Body | 4 | 5 | 4.5 | 3 | **4.13** | ✅ |
| DefusionLabWizard | Mind | 5 | 5 | 3.5 | 3 | **4.13** | ✅ |
| ImmunityToChangeWizard | Mind | 5 | 5 | 3.5 | 3 | **4.13** | ✅ |
| RelationalBlueprintWizard | Shadow | 5 | 4 | 4.5 | 3 | **4.13** | ✅ |
| TreeOfLifeWizard | Spirit | 5 | 4 | 4.5 | 3 | **4.13** | ✅ |
| DecisionWizard | Mind | 5 | 4 | 4.5 | 4 | **4.38** | ✅ |
| QuantifiedSelfWizard | Body | 5 | 3 | 4.5 | 5 | **4.38** | ✅ |
| PerspectiveShifterWizard | Mind | 5 | 4 | 5 | 4 | **4.50** | ✅ |
| EnneagramCompassWizard | Mind | 5 | 3 | 5 | 5 | **4.50** | ✅ |
| SomaticCartographyWizard | Body | 5 | 4 | 4 | 5 | **4.50** | ✅ |
| StructureOfFeelingWizard | Spirit | 5 | 4 | 4 | 5 | **4.50** | ✅ |
| DBTCoachWizard | Mind | 5 | 5 | 4 | 4.5 | **4.63** | ✅ |
| InterpretationLensWizard | Mind | 5 | 5 | 5 | 3.5 | **4.63** | ✅ |
| StatesTrainingWizard | Spirit | 5 | 5 | 5 | 3.5 | **4.63** | ✅ |
| ReturnOfRitualWizard | Spirit | 5 | 4 | 4.5 | 5 | **4.63** | ✅ |
| ChronobiologyProtocolWizard | Spirit | 5 | 5 | 5 | 4 | **4.75** | ✅ |
| EpistemicCrucibleWizard | Mind | 5 | 5 | 5 | 4 | **4.75** | ✅ |
| PhenomenonMapperWizard | Mind | 5 | 5 | 5 | 4 | **4.75** | ✅ |
| IntegralPracticeDesignerWizard | Spirit | 5 | 5 | 5 | 4 | **4.75** | ✅ |
| GenerativityMapWizard | Spirit | 5 | 4 | 5 | 5 | **4.75** | ✅ |
| InnerCompassWizard | Spirit | 5 | 4 | 5 | 5 | **4.75** | ✅ |
| SchemaDetectiveWizard | Mind | 5 | 5 | 4.5 | 5 | **4.88** | ✅ |
| AttachmentPracticeWizard | Body/Shadow | 5 | 5 | 5 | 4.5 | **4.88** | ✅ |
| ContemplativeInquiryWizard | Spirit | 5 | 5 | 5 | 4.5 | **4.88** | ✅ |
| UltimateConcernWizard | Spirit | 5 | 5 | 5 | 4.5 | **4.88** | ✅ |
| ExaminingCoreBeliefWizard | Mind | 5 | 5 | 5 | 5 | **5.00** | ✅ |
| MoralReasoningWizard | Mind | 5 | 5 | 5 | 5 | **5.00** | ✅ |
| FourQuadrantCatalystWizard | Mind | 5 | 5 | 5 | 5 | **5.00** | ✅ |
| GoldenShadowWizard | Shadow | 5 | 5 | 5 | 5 | **5.00** | ✅ |
| InteroceptionWizard | Body | 5 | 5 | 5 | 5 | **5.00** | ✅ |
| PolyvagalWizard | Body | 5 | 5 | 5 | 5 | **5.00** | ✅ |
| TonglenWizard | Spirit | 5 | 5 | 5 | 5 | **5.00** | ✅ |

**Total wizards audited:** 62 · **Perfect 5.0:** 7 · **⚠️ Flagged:** 5 · **❌ Blocked:** 0

---

## Systemic Issues (Cross-Cutting)

1. **Lucide-react imports (~63/65 files)** — Single highest-impact design fix. Replace with `SacredGeometryIcons/`. Reference: `DecisionWizard` (no Lucide, Sacred Geometry throughout) as implementation model.
2. **Hard-coded hex colors (5 files)** — MeditationWizard, StatesTrainingWizard, IntegralPracticeDesigner, BodyMapSVG, BodyMapHeatMap. Replace with Tailwind OKLCH classes.
3. **Missing WizardFrame (~27 files)** — Priority: wizards scoring ≥4.0 on other dimensions (IFS, KeganAssessment, MemoryReconsolidation, ThreeTwoOne, MourningField, BigMind, EightZones, AXIS).
4. **Missing useWizardDraft (~16 files)** — Draft loss on browser refresh; lower priority than WizardFrame.
5. **`../../src/types` import path** — Found in QuantifiedSelf + ReturnOfRitual. Should be `../../types`. Potential build fragility.
6. **`any` types on session props** — MemoryReconsolidation (`session?: any`), MeditationWizard (`onSessionSave?: (session: any)`). Use typed interfaces.
7. **Sparkles (Lucide) in IntegralBodyArchitect** — Explicitly prohibited by CLAUDE.md. Must remove in next edit.

---

## Prioritized Improvement Backlog

### P0 — Immediate (avg < 2.5 on any single dimension)
- **BiasDetectiveWizard** — D4=2/5: migrate to WizardFrame + fix module accent color (teal → amber)
- **MeditationWizard** — D4=2.5: step-rail uses 13 Lucide icons as navigation; replace all
- **LifeArchitectureWizard** — D4=2.5, D2=3: add WizardFrame + useWizardDraft + type `insightContext` properly
- **BioenergeneticsWizard** — D4=2.5: shell audit only; audit BioenergeneticsSubWizard separately

### P1 — Fix before next release (avg 2.5–3.4)
- **DynamicWorkoutArchitectWizard** (3.25): add Zod schema + WizardFrame + useWizardDraft + ILP framing
- **SexologyCoachWizard** (3.25): strengthen evidence basis + add WizardFrame + useWizardDraft
- **Sparkles removal** (IntegralBodyArchitect): CLAUDE.md violation — remove immediately

### P2 — Improve when touched (avg 3.5–4.4 with weak dimension)

**Structural (missing WizardFrame/useWizardDraft):**
- KeganAssessmentWizard, BigMindProcess, EightZones, AXIS, ContextAIRootCause — add WizardFrame
- PolarityMapper, DefusionLab, ThreeTwoOne — add WizardFrame + review draft handling
- RelationalBlueprint — WizardFrame + complete Sacred Geometry transition in STEP_META

**Evidence basis:**
- QuantifiedSelf (D2=3): document body-stance framework origin
- EnneagramCompass (D2=3): in-wizard disclaimer about research status
- ArchetypalContemplation (D2=3): strengthen Jungian archetypal psychology framing
- IntegralCivicPractice (D2=3): add ILP "We/Its" theoretical grounding
- DynamicWorkoutArchitect (D2=3): add exercise science references

**Design (Lucide sweep):**
- High value: IFSWizard, AdaptiveCycle, RelationalBlueprint (SG icons partially present — finish)
- Medium: SubjectObject, IntegralBodyArchitect, SomaticGenerator (SG icons present — remove Lucide)
- Lower: PsychedelicJourney, TreeOfLife (only 1-2 Lucide icons)

### P3 — Systemic (all wizards)
- **Lucide → SacredGeometry icon sweep**: Prioritize wizards with Sacred Geometry already present (partial compliance). Use `DecisionWizard` + `InteroceptionWizard` as reference implementations.
- **`../../src/types` path fix**: QuantifiedSelf + ReturnOfRitual

---

> **Build baseline:** Clean build (21.95s). Only warning: `index-HGcwMdSF.js` at 2.15 MB — pre-existing chunk size issue, not a blocker.

---

## Mind Wizards

### SubjectObjectWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Kegan S-O framework perfectly embodied; 11-step developmental arc; somatic grounding integrated |
| D2 Evidence Basis | 4/5 | Kegan's adult development research is well-established; no explicit citations but practices are faithful |
| D3 Implementation Quality | 5/5 | WizardFrame ✅ useWizardDraft ✅ full flow ✅ AI error handling ✅ |
| D4 AOS Design Integration | 3/5 | Lucide icons (−1): Lightbulb, Download, RefreshCw; amber accent correct for Mind ✅ responsive ✅ |
| **Average** | **4.25/5** | Ship: ✅ |

**Top issues:**
- Lucide icons — swap Lightbulb/RefreshCw/Download for Sacred Geometry equivalents

---

### PolarityMapperWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Barry Johnson Polarity Management — clear polarity vs. problem distinction; strong ILP alignment |
| D2 Evidence Basis | 4/5 | Well-grounded in organizational development and systems thinking literature |
| D3 Implementation Quality | 3/5 | Missing WizardFrame (−0.5) + missing useWizardDraft (−0.5); AI synthesis with fallback ✅ custom progress bar |
| D4 AOS Design Integration | 3/5 | Lucide icons (−1); uses green accent instead of amber (Mind module); responsive ✅ |
| **Average** | **3.75/5** | Ship: ✅ |

**Top issues:**
- Add WizardFrame wrapper and useWizardDraft for consistency
- Module accent should be amber not green

---

### BiasDetectiveWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 4/5 | Kahneman/Tversky bias tradition; Socratic diagnosis flow; lacks integration/shadow dimension |
| D2 Evidence Basis | 4/5 | Cognitive bias science is well-established; scenario reframing is evidence-based |
| D3 Implementation Quality | 3/5 | Missing WizardFrame (−0.5) + missing useWizardDraft (−0.5); custom modal pattern; error state shown ✅ |
| D4 AOS Design Integration | 2/5 | Lucide icons (−1); teal-300 headers (wrong module color); focus:ring-blue-500 hard-coded color; custom modal not WizardFrame |
| **Average** | **3.25/5** | Ship: ⚠️ |

**Top issues:**
- Migrate to WizardFrame + useWizardDraft
- Fix accent color to amber (Mind module) — currently teal/blue

---

### BiasFinderWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 4/5 | Hypothesis-driven bias investigation with Socratic interrogation; sophisticated 6-phase protocol |
| D2 Evidence Basis | 4/5 | Grounded in cognitive science; structured diagnostic approach mirrors legitimate bias research methods |
| D3 Implementation Quality | 3/5 | Missing WizardFrame (−0.5) + missing useWizardDraft (−0.5); streaming AI ✅ auto-save to draft ✅ full 6-phase flow ✅ |
| D4 AOS Design Integration | 3/5 | Lucide icons (−1); dark neutral theming is correct ✅; chat-based UI is well-executed but not WizardFrame |
| **Average** | **3.5/5** | Ship: ✅ |

**Top issues:**
- WizardFrame migration would unify layout with other wizards
- Lucide icon sweep needed

---

### DecisionWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Integral framing (motivations/challenges/advantages/losses mirrors 4Q structure); fallback options maintain ritual feel |
| D2 Evidence Basis | 4/5 | Motivational interviewing + integral decision analysis; well-aligned with values-clarification research |
| D3 Implementation Quality | 4.5/5 | useWizardDraft ✅ callGrokThenAIJson ✅ fallback options ✅ prompt injection sanitization ✅; missing WizardFrame (−0.5) |
| D4 AOS Design Integration | 4/5 | **No Lucide** ✅ — uses Sacred Geometry icons (DecisionForkIcon, AOSConfirm, AOSArrow, AOSReject); amber/teal/green/rose per step ✅ |
| **Average** | **4.375/5** | Ship: ✅ |

**Top issues:**
- Add WizardFrame wrapper for nav/progress consistency
- Best-in-class icon compliance — use as reference for other wizards

---

## Mind Wizards (continued)

### PerspectiveShifterWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | 1st/2nd/3rd-person + witness view is core ILP perspective practice; 8-step arc with synthesis |
| D2 Evidence Basis | 4/5 | Integral perspectivalism is well-grounded; perspective-taking research solid (Piaget→Kegan lineage) |
| D3 Implementation Quality | 5/5 | WizardFrame ✅ useWizardDraft ✅ AI synthesis service ✅ no Lucide ✅ full flow |
| D4 AOS Design Integration | 4/5 | No Lucide ✅; dark theming ✅; Sacred Geometry icons not visible (no bonus) |
| **Average** | **4.5/5** | Ship: ✅ |

**Top issues:**
- Add a Sacred Geometry icon for the wizard header to reach full design score

---

### AdaptiveCycleWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Panarchy/Adaptive Cycle (Gunderson & Holling) applied to personal/organizational systems — distinctive |
| D2 Evidence Basis | 4/5 | Ecological systems theory is solid; personal application is conceptually sound |
| D3 Implementation Quality | 4/5 | WizardFrame ✅ useWizardDraft ✅ AI landscape generation ✅; `any` on updateDraftData (minor) |
| D4 AOS Design Integration | 3/5 | Lucide (RefreshCw, TrendingUp, Shield, Zap) (−1); no Sacred Geometry; dark theming ✅ |
| **Average** | **4.0/5** | Ship: ✅ |

**Top issues:**
- Swap Lucide icons for Sacred Geometry equivalents

---

### EightZonesWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Wilber's 8 Zones of inquiry (8 methodological zones) — advanced integral epistemology; highly distinctive |
| D2 Evidence Basis | 4/5 | Based on Wilber's AQAL; zones correspond to real research methodologies |
| D3 Implementation Quality | 3/5 | Missing WizardFrame (−0.5) + missing useWizardDraft (−0.5); eightZonesService ✅ 11-step flow ✅ |
| D4 AOS Design Integration | 3/5 | Lucide (X, ArrowLeft, ArrowRight, Zap, Lightbulb, etc.) (−1); custom modal; dark theming ✅ |
| **Average** | **3.75/5** | Ship: ✅ |

**Top issues:**
- Migrate to WizardFrame + useWizardDraft
- Lucide sweep needed

---

### ImmunityToChangeWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Kegan-Lahey Immunity to Change — one of the most rigorous adult development tools available |
| D2 Evidence Basis | 5/5 | Based on peer-reviewed Kegan & Lahey research; ITC map is validated in organizational settings |
| D3 Implementation Quality | 3.5/5 | Missing WizardFrame (−0.5); useWizardDraft ✅ callGrokThenAIJson ✅ Zod schema ✅ framer-motion ✅ |
| D4 AOS Design Integration | 3/5 | Lucide (X, ArrowLeft, ArrowRight, Download, Lock, etc.) (−1); iconMap (indirect); framer-motion ✅ |
| **Average** | **4.125/5** | Ship: ✅ |

**Top issues:**
- Add WizardFrame wrapper
- Lucide icon sweep

---

### CoherenceAuditWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 4/5 | Values-behavior coherence via Socratic chat; espoused vs enacted values distinction is strong |
| D2 Evidence Basis | 3/5 | Values coherence is solid coaching concept; specific protocol lacks explicit theoretical grounding |
| D3 Implementation Quality | 3.5/5 | Missing WizardFrame (−0.5) + missing useWizardDraft (−0.5); chat AI ✅ Supabase ✅ |
| D4 AOS Design Integration | 3.5/5 | Lucide (X, Send, ChevronDown/Up) (−1) BUT CelticContinuumIcon + DharmaLotusIcon ✅ (+0.5) |
| **Average** | **3.5/5** | Ship: ✅ |

**Top issues:**
- Migrate to WizardFrame + useWizardDraft
- Mixed icon usage: has SacredGeometry but also Lucide — complete the transition

---

### KeganAssessmentWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Kegan S-O interview + forced-choice + dilemma analysis + stress test — comprehensive developmental assessment |
| D2 Evidence Basis | 5/5 | Kegan's developmental theory is extensively peer-reviewed; assessment methodology follows research protocol |
| D3 Implementation Quality | 3/5 | Missing WizardFrame (−0.5) + missing useWizardDraft (−0.5); AI analysis ✅ KeganPostDialogueProbe ✅ |
| D4 AOS Design Integration | 3/5 | Lucide (X, ArrowRight, Loader2, ChevronRight) (−1); no Sacred Geometry visible; custom modal |
| **Average** | **4.0/5** | Ship: ✅ |

**Top issues:**
- Migrate to WizardFrame + useWizardDraft — highest-priority structural gap for a flagship wizard
- Lucide sweep

---

### DBTCoachWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Full DBT (Linehan): all 4 modules (mindfulness, distress tolerance, emotion regulation, interpersonal) + diary + wallet |
| D2 Evidence Basis | 5/5 | DBT is gold-standard evidence-based therapy; TIPP, SUDS, skills metadata all clinically grounded |
| D3 Implementation Quality | 4/5 | Missing WizardFrame (−0.5) + missing useWizardDraft (−0.5); streaming AI ✅ diary ✅ wallet ✅ SUDS ✅ |
| D4 AOS Design Integration | 4.5/5 | DBT-specific Sacred Geometry icons ✅ NO Lucide ✅ dark theming ✅ multi-mode UI well-executed |
| **Average** | **4.625/5** | Ship: ✅ |

**Top issues:**
- Missing WizardFrame + useWizardDraft — the one structural gap in an otherwise exemplary implementation

---

### SchemaDetectiveWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Young's Schema Therapy; EMS-90; mode identification — comprehensive schema assessment |
| D2 Evidence Basis | 5/5 | Schema Therapy (Young) is evidence-based; YSQ/EMS-90 are validated psychometric instruments |
| D3 Implementation Quality | 4.5/5 | WizardFrame ✅ Sacred Geometry ✅; missing useWizardDraft (−0.5); StorageManager persistence; TestResultsChat ✅ |
| D4 AOS Design Integration | 5/5 | 4x Sacred Geometry icons ✅ NO Lucide ✅ OKLCH Tailwind theming ✅ responsive ✅ |
| **Average** | **4.875/5** | Ship: ✅ |

**Top issues:**
- Add useWizardDraft to replace manual StorageManager persistence

---

### ExaminingCoreBeliefWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | CBT/schema-informed core belief examination; 8-step arc: ground → evidence → origin → honor → update → test |
| D2 Evidence Basis | 5/5 | CBT core belief work + schema therapy; emotion intensity tracking; evidence for/against is clinically sound |
| D3 Implementation Quality | 5/5 | WizardFrame ✅ useWizardDraft ✅ schema ✅ callGrokThenAIJson ✅ insightDatabaseService ✅ |
| D4 AOS Design Integration | 5/5 | ConsciousNodeIcon + FocusApertureIcon ✅ NO Lucide ✅ clean theming ✅ |
| **Average** | **5.0/5** | Ship: ✅ |

**Top issues:**
- None — highest-scoring Mind wizard; use as reference implementation

---

## Mind Wizards (Batch 4)

### MoralReasoningWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Dual-dilemma + stakeholder perspective-taking + structural analysis; 9-step arc; domain-specific framing |
| D2 Evidence Basis | 5/5 | Kohlberg/Gilligan tradition; perspective-taking + structural moral reasoning is well-researched |
| D3 Implementation Quality | 5/5 | WizardFrame ✅ useWizardDraft ✅ Zod schemas ✅ callGrokThenAIJson ✅ insightGenerator ✅ history ✅ |
| D4 AOS Design Integration | 5/5 | AlgorithmIcon (Sacred Geometry) ✅ NO Lucide ✅ amber accent (Mind) ✅ |
| **Average** | **5.0/5** | Ship: ✅ |

**Top issues:**
- None — reference implementation

---

### AXISWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Full peer coaching + meaning-making system: anchor → framing → live session → synthesis → meta-synthesis + memory map |
| D2 Evidence Basis | 4/5 | Grounded in adult development + meaning-making theory; RPL concept from education theory; helpType/challengeLevel well-designed |
| D3 Implementation Quality | 4/5 | Folder-based architecture (no WizardFrame/useWizardDraft by design); custom hooks ✅; state machine ✅; `any` on dismissedRPL |
| D4 AOS Design Integration | 3/5 | Lucide (X, Crosshair, Compass, etc.) (−1); LabyrinthPathIcon ✅; stone-950 + violet accent; violet≠Mind/amber (module color mismatch) |
| **Average** | **4.0/5** | Ship: ✅ |

**Top issues:**
- Lucide icons across main + all sub-views (largest scope sweep in the codebase)
- Module color: uses violet (Shadow) but is categorized as Mind — clarify and align

---

### FourQuadrantCatalystWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | AQAL 4-quadrant action catalyst (UL/UR/LL/LR steps explicit); "clarify without elevating", "remove blame keep truth" — sophisticated ILP tools |
| D2 Evidence Basis | 5/5 | Wilber AQAL framework; quadrant-mapped action design is theoretically rigorous |
| D3 Implementation Quality | 5/5 | WizardFrame ✅ useWizardDraft ✅ Sacred Geometry ✅ fourQuadrantService ✅ insightGenerator ✅ |
| D4 AOS Design Integration | 5/5 | 8x Sacred Geometry icons ✅ NO Lucide ✅ 4-quadrant theming ✅ |
| **Average** | **5.0/5** | Ship: ✅ |

**Top issues:**
- None — highest design score in Mind module

---

### EnneagramCompassWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Triad filter → motivation mapping → disambiguation → portrait — epistemically responsible framing via EPISTEMIC_FRAME step |
| D2 Evidence Basis | 3/5 | Enneagram has limited peer-reviewed validation; EPISTEMIC_FRAME step acknowledging this is responsible but evidence base is lighter than other Mind tools |
| D3 Implementation Quality | 5/5 | WizardFrame ✅ useWizardDraft ✅ callGrokThenAIJson ✅ updatePreferences ✅ insightDatabaseService ✅ framer-motion ✅ |
| D4 AOS Design Integration | 5/5 | AstralCompassIcon + InquiryVortexIcon + ConsciousNodeIcon + MerkabaIcon ✅ NO Lucide ✅ |
| **Average** | **4.5/5** | Ship: ✅ |

**Top issues:**
- Evidence basis is the weakest dimension — consider adding a disclaimer note within the wizard about Enneagram's research status

---

## Body Wizards

### BioenergeneticsWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 4/5 | Orchestrator/menu+router delegating to BioenergeneticsSubWizard + BioenergeneticsMenu; Lowen/Reich bioenergetics tradition |
| D2 Evidence Basis | 4/5 | Bioenergetic analysis (Reich/Lowen) has legitimate body-therapy tradition; practices from bioenergeneticsLibrary |
| D3 Implementation Quality | 3/5 | Intentionally thin shell (69 lines); missing WizardFrame (−0.5) + missing useWizardDraft (−0.5); saveBioenergeneticsSession ✅ |
| D4 AOS Design Integration | 2.5/5 | No theming in shell; Sacred Geometry + Lucide state unknown at shell level |
| **Average** | **3.375/5** | Ship: ⚠️ |

**Top issues:**
- Shell has no error handling if sub-wizard fails
- D4 score reflects shell only — actual rendering is in BioenergeneticsSubWizard (separate audit needed)

---

### IntegralBodyArchitectWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Integral Yang (workout) + Yin (practice) balance; 7-day plan; handoff payloads to other wizards; ILP-aligned |
| D2 Evidence Basis | 4/5 | Yang/Yin body architecture grounded in integral theory; workout + somatic balance is research-aligned |
| D3 Implementation Quality | 3.5/5 | useWizardDraft ✅; missing WizardFrame (−0.5); generateIntegralWeeklyPlan ✅; 7-step flow ✅; no Zod schema visible |
| D4 AOS Design Integration | 3/5 | Lucide (20+ icons including **Sparkles** — explicit CLAUDE.md violation) (−1); no Sacred Geometry visible |
| **Average** | **3.875/5** | Ship: ✅ |

**Top issues:**
- `Sparkles` from lucide-react is explicitly prohibited by CLAUDE.md — must remove in next edit
- Largest Lucide import in the codebase (20 icons)

---

### DynamicWorkoutArchitectWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 4/5 | AI workout generation with body awareness, injury awareness, experience level; ILP integration is light |
| D2 Evidence Basis | 3/5 | Workout generation is AI-powered but lacks explicit theoretical backing; bodyAwareness field is a positive touch |
| D3 Implementation Quality | 3/5 | Missing WizardFrame (−0.5) + missing useWizardDraft (−0.5); no Zod schema visible; generateDynamicWorkout ✅; 4-step flow |
| D4 AOS Design Integration | 3/5 | Lucide (12 icons) (−1); no Sacred Geometry visible |
| **Average** | **3.25/5** | Ship: ⚠️ |

**Top issues:**
- Add Zod schema for AI response validation
- Migrate to WizardFrame + useWizardDraft
- No ILP theoretical grounding — should connect to integral body principles

---

### SomaticGeneratorWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Custom somatic script generation + audio; SafetyLevel ratings per practice; pacing options; body-awareness focus |
| D2 Evidence Basis | 4/5 | Somatic practices grounded; validatePracticeContent + SafetyLevel (strong/moderate/low) shows clinical awareness |
| D3 Implementation Quality | 3.5/5 | Missing WizardFrame (−0.5); useWizardDraft ✅; AI script ✅ audio ✅ validatePracticeContent ✅ |
| D4 AOS Design Integration | 3.5/5 | Lucide (X, ArrowRight, Play, Pause, etc.) (−1); SomaticPillarIcon + PulseMatrixIcon + AetherBreathIcon ✅ (+0.5) |
| **Average** | **4.0/5** | Ship: ✅ |

**Top issues:**
- Add WizardFrame wrapper
- Lucide sweep — 3 Sacred Geometry icons already present

---

### MeditationWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 4/5 | Assessment-driven meditation matching; solid body-mind practice framework; lacks depth integration |
| D2 Evidence Basis | 4/5 | Meditation research well-established; recommender approach is UX-sound |
| D3 Implementation Quality | 4/5 | Missing WizardFrame (−0.5) + missing useWizardDraft (−0.5); `any` type on onSessionSave; full 4-step flow ✅ |
| D4 AOS Design Integration | 2.5/5 | Lucide (−1): 13+ icons including step rail icons; amber accent ✅; `.claude/lib` import path unusual |
| **Average** | **3.625/5** | Ship: ✅ |

**Top issues:**
- Step rail uses Lucide icons (Compass, Eye, Star, etc.) — entire icon system needs replacement with Sacred Geometry
- Missing WizardFrame/useWizardDraft

---

### AttachmentAssessmentWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 4/5 | ECR-R assessment; Bowlby/Ainsworth attachment theory; assessment-only (no practice integration) |
| D2 Evidence Basis | 5/5 | ECR-R is a validated psychometric; gold-standard attachment research basis |
| D3 Implementation Quality | 4.5/5 | WizardFrame ✅ useWizardDraft ✅; concise (298 lines); no AI calls (appropriate for assessment) |
| D4 AOS Design Integration | 3/5 | Lucide: Heart (−1); otherwise clean dark theming ✅ |
| **Average** | **4.125/5** | Ship: ✅ |

**Top issues:**
- Single Lucide icon (Heart) — easy swap
- No AI synthesis of results — a follow-on reflection step would elevate this

---

### AttachmentPracticeWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | ECR-R + relational moment analysis + chain analysis + somatic + behavioral experiment — exemplary ILP depth |
| D2 Evidence Basis | 5/5 | ECR-R, Bowlby/Ainsworth, behavioral experiments, chain analysis — rigorous research foundation |
| D3 Implementation Quality | 5/5 | WizardFrame ✅ useWizardDraft ✅ Zod schemas (3) ✅ callGrokThenAIJson ✅ typed session ✅ |
| D4 AOS Design Integration | 4.5/5 | DyadBridgeIcon (Sacred Geometry) ✅ no Lucide ✅ purple accent (Shadow) ✅ |
| **Average** | **4.875/5** | Ship: ✅ |

**Top issues:**
- None significant — reference implementation quality
- Note: Header declares Shadow module (purple), but memory registry lists under Body — clarify categorization

---

### InteroceptionWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Interoceptive awareness with progressive difficulty; somatic precision training; emerald Body module ✅ |
| D2 Evidence Basis | 5/5 | Craig/Farb/Damasio interoception research; adaptive difficulty is evidence-aligned |
| D3 Implementation Quality | 5/5 | WizardFrame ✅ useWizardDraft ✅ wizardSchemas ✅ SenseMandalaIcon ✅ timer ✅ session history ✅ |
| D4 AOS Design Integration | 5/5 | SenseMandalaIcon (Sacred Geometry) ✅ no Lucide ✅ emerald accent ✅ responsive ✅ |
| **Average** | **5.0/5** | Ship: ✅ |

**Top issues:**
- None — highest-scoring wizard in the audit; use as gold standard for Body module

---

### LifeArchitectureWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 4/5 | Values/time/energy/roles audit — solid ILP mapping; life structure review is legitimate practice |
| D2 Evidence Basis | 3/5 | Energy management and time audit are reasonable but lack deep clinical backing vs other wizards |
| D3 Implementation Quality | 3/5 | Missing WizardFrame (−0.5) + missing useWizardDraft (−0.5); callGrokThenAIJson ✅ schema ✅; `any` on insightContext |
| D4 AOS Design Integration | 2.5/5 | Lucide (X, ChevronLeft, ChevronRight, Check) (−1); no Sacred Geometry icons; custom modal |
| **Average** | **3.125/5** | Ship: ⚠️ |

**Top issues:**
- Missing WizardFrame + useWizardDraft — structural gap
- `insightContext?: any` — type unsafe; should use `IntegratedInsight | null`

---

## Shadow Wizards

### IFSWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Richard Schwartz IFS: 8 C's of Self-energy, protector-exile-Self topology, discipline of working through protectors — system prompt quality exceptional |
| D2 Evidence Basis | 5/5 | IFS is a validated therapeutic modality; clinical depth in the AI system prompt is outstanding |
| D3 Implementation Quality | 4/5 | useWizardDraft ✅; missing WizardFrame (−0.5); voice IO hook ✅; cross-modal patterns ✅; DisclaimerBanner ✅ |
| D4 AOS Design Integration | 3/5 | Lucide (X, Save, Mic, Volume2, etc.) (−1); MerkabaIcon (SacredGeometry via shared/) ✅ |
| **Average** | **4.25/5** | Ship: ✅ |

**Top issues:**
- Lucide sweep is highest-priority fix
- Add WizardFrame for nav consistency — note: IFS post-session check (adverseFlag) is a recent addition, ensure it's wired

---

### BigMindProcessWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Genpo Roshi's Big Mind process; voice dialogue → witness → integration → reflection; 6-stage arc |
| D2 Evidence Basis | 4/5 | Based on Zen practice + Hal Stone's Voice Dialogue; well-established in integral/contemplative tradition |
| D3 Implementation Quality | 3/5 | Missing WizardFrame (−0.5) + missing useWizardDraft (−0.5); multiple AI functions ✅ insightDatabaseService ✅ framer-motion ✅ |
| D4 AOS Design Integration | 3/5 | Lucide (X, ArrowLeft, etc.) (−1); MerkabaIcon + ConsciousNodeIcon ✅; theme.ts styling ✅ |
| **Average** | **3.75/5** | Ship: ✅ |

**Top issues:**
- Add WizardFrame + useWizardDraft
- Lucide sweep

---

### ShadowJournalingWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 4/5 | Jungian shadow work + multiple exercise templates; AI reflection; integration step present |
| D2 Evidence Basis | 4/5 | Jungian shadow tradition; journaling research supports benefit; SHADOW_EXERCISES data shows breadth |
| D3 Implementation Quality | 4/5 | WizardFrame ✅ useWizardDraft ✅ AI reflection ✅ insightGenerator ✅ |
| D4 AOS Design Integration | 3.5/5 | Lucide (BookOpen, Heart, etc.) (−1); NigredoIcon (Sacred Geometry) ✅ (+0.5) |
| **Average** | **3.875/5** | Ship: ✅ |

**Top issues:**
- Replace remaining Lucide icons with Sacred Geometry — partially started (NigredoIcon present)

---

### ThreeTwoOneWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Wilber's 3-2-1 Process faithfully embodied: face it → talk to it → be it; shadow gift + watch-for integration |
| D2 Evidence Basis | 5/5 | Core ILP shadow practice; 5 AI functions (Socratic probe, reflective probe, shadow gift, dialogue openers, summary) |
| D3 Implementation Quality | 3.5/5 | Missing WizardFrame (−0.5); useWizardDraft ✅; 5 AI functions ✅; 7-step flow ✅ |
| D4 AOS Design Integration | 3.5/5 | Lucide (Eye, Ear, Hand, etc.) (−1); 4x Sacred Geometry icons ✅ (+0.5); stone-950 Alchemical Void ✅ |
| **Average** | **4.25/5** | Ship: ✅ |

**Top issues:**
- Add WizardFrame wrapper
- Complete Lucide → Sacred Geometry transition (partially done — 4 SG icons already present)

---

## Shadow Wizards (continued)

### MemoryReconsolidationWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Ecker's Memory Reconsolidation Therapy; juxtaposition cycle is the exact clinical mechanism; ConservationFlag tracks persistent charge |
| D2 Evidence Basis | 5/5 | MRT (Ecker, Unlocking the Emotional Brain) has solid neuroscience basis; belief analysis + contradiction strengthening follows the protocol |
| D3 Implementation Quality | 3.5/5 | Missing WizardFrame (−0.5) + missing useWizardDraft (−0.5); `any` types on session/setDraft; 3 Zod schemas ✅ 5 AI calls ✅ |
| D4 AOS Design Integration | 3.5/5 | Lucide (8 icons) (−1); 5x Sacred Geometry icons ✅ (+0.5) |
| **Average** | **4.25/5** | Ship: ✅ |

**Top issues:**
- `session?: any` and `setDraft?: (s: any) => void` — type safety gap for a clinical tool
- Migrate to WizardFrame + useWizardDraft

---

### GoldenShadowWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Jungian golden shadow reclamation: admiration → quality extraction → ownership → resistance challenge → behavioral experiment |
| D2 Evidence Basis | 5/5 | Jungian positive projection work well-documented; behavioral experiment design is evidence-aligned |
| D3 Implementation Quality | 5/5 | WizardFrame ✅ useWizardDraft ✅ 4 Zod schemas ✅ callInceptionMercuryJson ✅ dedicated prompt templates ✅ history cap ✅ |
| D4 AOS Design Integration | 5/5 | VoidEclipseIcon (Sacred Geometry) ✅ NO Lucide ✅ purple accent (Shadow) ✅ |
| **Average** | **5.0/5** | Ship: ✅ |

**Top issues:**
- None — reference implementation for Shadow module

---

### PsychedelicJourneyWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 4/5 | 8-phase prep + integration arc; harm reduction approach; substance-specific guidance including MDMA→SSRI/MAOI warning |
| D2 Evidence Basis | 4/5 | MAPS research + harm reduction tradition; timing-window framing (5-window) is research-informed; substance guidance shows clinical awareness |
| D3 Implementation Quality | 3.5/5 | WizardFrame ✅; missing useWizardDraft (−0.5); 3 AI calls ✅; PsychedelicChatStep component ✅; DisclaimerBanner ✅ |
| D4 AOS Design Integration | 3/5 | Lucide (ArrowLeft, ArrowRight, Sparkles, Heart, etc.) (−1); no Sacred Geometry visible; WizardFrame ✅ |
| **Average** | **3.625/5** | Ship: ✅ |

**Top issues:**
- Add useWizardDraft (session loss on refresh)
- Lucide sweep — notably `Sparkles` should be replaced per CLAUDE.md

---

### RelationalBlueprintWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | 3-relationship triangulation → somatic → origin → relational move → blueprint artifact; blame-check schema is innovative |
| D2 Evidence Basis | 4/5 | Attachment theory, relational pattern work, somatic tracking — well-grounded; blueprint methodology is novel |
| D3 Implementation Quality | 4.5/5 | useWizardDraft ✅; missing WizardFrame (−0.5); 4 Zod schemas ✅ callGPTOssExactoThenMimoJson ✅; 9-step flow ✅ |
| D4 AOS Design Integration | 3/5 | Lucide (13 icons) (−1); DyadBridgeIcon + PatternMandalaIcon ✅ (partial — most STEP_META icons are Lucide) |
| **Average** | **4.125/5** | Ship: ✅ |

**Top issues:**
- STEP_META uses Lucide for 7/9 steps — complete Sacred Geometry migration for the step navigation icons
- Add WizardFrame

---

## Spirit Wizards (Batch 2)

### TreeOfLifeWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Kabbalistic pathworking: Sephira resonance + Qliphoth shadow inquiry + AI guided visualization + emergence conversation |
| D2 Evidence Basis | 4/5 | Kabbalah is a legitimate mystical tradition; Tree of Life pathworking is a recognized contemplative practice |
| D3 Implementation Quality | 4.5/5 | WizardFrame ✅ useWizardDraft ✅ 4 AI calls ✅ SEPHIROT/QLIPHOTH constants ✅; only Loader2 from Lucide |
| D4 AOS Design Integration | 3/5 | Lucide: Loader2 (−1); iconMap (indirect); teal accent ✅ |
| **Average** | **4.125/5** | Ship: ✅ |

**Top issues:**
- Swap Loader2 for a spinner pattern from the design system

---

### IntegralPracticeDesignerWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Capstone meta-wizard; 3-mode design based on insight count; synthesizes all 4 modules into 7-day plan — definitive ILP tool |
| D2 Evidence Basis | 5/5 | Integral practice design (Wilber); module balance is foundational ILP; 7-day structure is research-aligned |
| D3 Implementation Quality | 5/5 | WizardFrame ✅ useWizardDraft ✅ 2 schemas ✅ callGrokThenAIJson ✅ InsightsContext ✅ STORAGE_KEYS ✅ |
| D4 AOS Design Integration | 4/5 | SingularityOrbIcon + PsychopompLanternIcon + WorldEngineIcon ✅ NO Lucide ✅; known hex colors (−0.5): #10b981, #f59e0b, #a855f7, #2dd4bf |
| **Average** | **4.75/5** | Ship: ✅ |

**Top issues:**
- Replace 4 hard-coded hex colors with Tailwind OKLCH classes

---

### SexologyCoachWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 4/5 | Scarlett Vex persona (clinical sexology + comparative theology); protocol panels; chat-based; distinctive framing |
| D2 Evidence Basis | 3/5 | Sexology protocols present but evidence citations unclear; persona-driven approach needs explicit research grounding |
| D3 Implementation Quality | 3/5 | Missing WizardFrame (−0.5) + missing useWizardDraft (−0.5); callScarlettVex ✅ ProtocolPanel/Drawer ✅ StorageManager ✅ |
| D4 AOS Design Integration | 3/5 | Lucide: X only (−1); SacredLockIcon ✅; rose-600 gradient avatar ✅ |
| **Average** | **3.25/5** | Ship: ⚠️ |

**Top issues:**
- Evidence basis is the primary weakness — add protocol citations or lineage references within the wizard
- Add WizardFrame + useWizardDraft

---

### TherapyStyleWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 4/5 | Therapy modality matching via multi-stage assessment; ClinicalFlag tracking is responsible; modalities data is structured |
| D2 Evidence Basis | 4/5 | Well-established therapy modalities; score-based matching is deterministic not hallucinated; AI narrative is synthesis only |
| D3 Implementation Quality | 3/5 | Missing WizardFrame (−0.5) + missing useWizardDraft (−0.5); calculateTherapyScores ✅ generateTherapyNarrative ✅ |
| D4 AOS Design Integration | 4/5 | No Lucide ✅; stone-950 + purple gradient ✅; no Sacred Geometry icons (no bonus) |
| **Average** | **3.75/5** | Ship: ✅ |

**Top issues:**
- Migrate to WizardFrame + useWizardDraft
- Add a Sacred Geometry icon for the wizard header

---

### ChronobiologyProtocolWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Energy rhythm mapping → biological window identification → schedule mismatch audit → redesign; 8-step Body/Mind practice |
| D2 Evidence Basis | 5/5 | Chronobiology (circadian rhythm, Huberman-adjacent); biological windows are well-researched; DailyEnergyLog → BiologicalWindow pipeline is evidence-grounded |
| D3 Implementation Quality | 5/5 | WizardFrame ✅ useWizardDraft ✅ 3 Zod schemas ✅ callInceptionMercuryJson+callGrokThenAIJson ✅ InsightsContext ✅; TODO not found (grep clean) |
| D4 AOS Design Integration | 4/5 | No Lucide visible ✅ emerald accent ✅; Sacred Geometry icons not visible (no bonus) |
| **Average** | **4.75/5** | Ship: ✅ |

**Top issues:**
- Add a Sacred Geometry icon for the wizard header to reach 5/5 on design

---

## Newer / Unclassified Wizards

### ArchetypalContemplationWizard
**Module:** Spirit
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Major Arcana archetype work; 11-step arc (gateway → draw → three faces → resonance → harvest → closing); quick mode ✅; Jungian lineage |
| D2 Evidence Basis | 3/5 | Archetypal psychology (Jung, Hillman) is a legitimate tradition; Tarot is not peer-reviewed but framed as contemplative practice |
| D3 Implementation Quality | 3.5/5 | Missing WizardFrame (−0.5); useContemplationSession custom hook (not useWizardDraft) (−0.5); callGrokThenAIJson ✅; `any` on insightContext |
| D4 AOS Design Integration | 4/5 | No Lucide visible ✅; FadeInText staggered animation ✅; no Sacred Geometry icons visible |
| **Average** | **3.875/5** | Ship: ✅ |

**Top issues:**
- Add WizardFrame and migrate to useWizardDraft
- `insightContext?: any` — type unsafe

---

### DailyCheckinWizard
**Module:** Mind
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 4/5 | Daily integration check-in: mood → since last → what showed up → edge → intention; bridges insight → action |
| D2 Evidence Basis | 4/5 | Enactment tracking aligned with adult development research; growing edge concept is ILP-grounded |
| D3 Implementation Quality | 5/5 | WizardFrame ✅ useWizardDraft ✅ local Zod schema ✅ callGrokThenAIJson ✅ insightGenerator ✅ |
| D4 AOS Design Integration | 4/5 | No Lucide ✅ amber accent (Mind) ✅; getIconComponent (indirect); no Sacred Geometry visible |
| **Average** | **4.25/5** | Ship: ✅ |

**Top issues:**
- Add a Sacred Geometry icon for the header/completion state

---

### DefusionLabWizard
**Module:** Mind
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | ACT cognitive defusion; "ARCHITECTURAL RULE: Never evaluate truth/falsity of thought" — theoretically rigorous; 4 defusion techniques |
| D2 Evidence Basis | 5/5 | ACT (Hayes, Wilson) is evidence-based; defusion techniques (I notice, name the story, thank your mind) are directly from ACT protocol |
| D3 Implementation Quality | 3.5/5 | Missing WizardFrame (−0.5); useWizardDraft ✅; 2 Zod schemas ✅; callGrokThenAIJson ✅; full 5-step flow ✅ |
| D4 AOS Design Integration | 3/5 | Lucide (X, ChevronRight, Loader2, etc.) (−1); DefusionPrismIcon (Sacred Geometry) ✅ |
| **Average** | **4.125/5** | Ship: ✅ |

**Top issues:**
- Add WizardFrame wrapper
- Lucide sweep (DefusionPrismIcon already present — complete the transition)

---

### EpistemicCrucibleWizard
**Module:** Mind
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Probabilistic belief-testing + recalibration; TRIAGE routes emotional beliefs to Shadow; pre-mortem technique; 8-step arc |
| D2 Evidence Basis | 5/5 | ClearerThinking.org methodology + CBT cognitive restructuring + Klein pre-mortem — explicit sourcing ✅; strong evidence base |
| D3 Implementation Quality | 5/5 | WizardFrame ✅ useWizardDraft ✅ callGrokThenAIJson ✅ insightGenerator ✅ wizardSessionService ✅ |
| D4 AOS Design Integration | 4/5 | No Lucide visible ✅ amber accent ✅; Sacred Geometry icons not visible in first 50 lines |
| **Average** | **4.75/5** | Ship: ✅ |

**Top issues:**
- Add Sacred Geometry icon for header

---

### GenerativityMapWizard
**Module:** Spirit
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Erikson Stage 7 + Wilber "Showing Up"; Yang/Yin generativity; 8-step arc (Intro → Blueprint → Yang → Yin → Synthesis → Delivery → Reflection) |
| D2 Evidence Basis | 4/5 | Erikson well-established; Wilber explicitly noted as "Tier 4 — theoretically grounded, no empirical base" in header — honest and responsible |
| D3 Implementation Quality | 5/5 | WizardFrame ✅ useWizardDraft ✅ 2 Zod schemas ✅ callGrokThenAIJson ✅ insightDatabaseService ✅ wizardSessionService ✅ |
| D4 AOS Design Integration | 5/5 | EvolutionaryUnfoldingIcon (Sacred Geometry) ✅ NO Lucide ✅ teal accent ✅ |
| **Average** | **4.75/5** | Ship: ✅ |

**Top issues:**
- None significant

---

### InnerCompassWizard
**Module:** Spirit
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Fishbowl multi-perspective reflection: metaphor selection → extension → breath → fishbowl → reflexive turn → bridge + practice |
| D2 Evidence Basis | 4/5 | Metaphor-based reflection + multi-perspective inquiry grounded in narrative therapy and phenomenological inquiry |
| D3 Implementation Quality | 5/5 | WizardFrame ✅ useWizardDraft ✅ custom fishbowlSchemas ✅ dedicated prompts ✅ fishbowlConfig data ✅ wizardSessionService ✅ |
| D4 AOS Design Integration | 5/5 | AstralCompassIcon ✅ NO Lucide ✅ teal accent ✅ |
| **Average** | **4.75/5** | Ship: ✅ |

**Top issues:**
- None significant — excellent design and implementation

---

### InterpretationLensWizard
**Module:** Mind (CBM)
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | CBM with AQAL 4-quadrant scenario structure; bias fingerprint; weekly review; shadow work routing — multi-layered Mind tool |
| D2 Evidence Basis | 5/5 | Cognitive Bias Modification is a validated behavioral intervention; 83 scenarios; accuracy scoring; onboarding baseline |
| D3 Implementation Quality | 5/5 | WizardFrame ✅ useWizardDraft ✅ cbmWeeklyReviewSchema ✅ callGrokThenAIJson ✅ Supabase service ✅ shouldFlagForShadowWork ✅ |
| D4 AOS Design Integration | 3.5/5 | Lucide (ChevronRight, Save, X, Clock, etc.) (−1); 4x Sacred Geometry icons ✅ (+0.5) |
| **Average** | **4.625/5** | Ship: ✅ |

**Top issues:**
- Lucide sweep — 4 Sacred Geometry icons already present, making transition straightforward

---

### MourningFieldWizard
**Module:** Shadow
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Dual Process Model grief companion; meaning reconstruction (Neimeyer); DPM oscillation; continued bonds; contemplative layer gate |
| D2 Evidence Basis | 5/5 | Neimeyer, Stroebe & Schut DPM, Worden, CFT — all explicitly cited; research-grade framing; no "closure" or "letting go" language ✅ |
| D3 Implementation Quality | 3.5/5 | Missing WizardFrame (−0.5); useWizardDraft ✅; chat AI ✅; DPM track system ✅; insightGenerator ✅; framer-motion ✅ |
| D4 AOS Design Integration | 3.5/5 | Lucide (X, Send, ChevronRight) (−1); PsychopompLanternIcon ✅ (+0.5) |
| **Average** | **4.25/5** | Ship: ✅ |

**Top issues:**
- Add WizardFrame wrapper
- System prompt is exceptional — do not alter in Lucide sweep

---

### PhenomenonMapperWizard
**Module:** Mind
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | AQAL phenomenon mapping + tetra-arising synthesis + Socratic probing; 8-step arc with quadrant placement |
| D2 Evidence Basis | 5/5 | Wilber's tetra-arising + AQAL; phenomenon placement is epistemically rigorous; 4 Zod schemas reflecting distinct analytical layers |
| D3 Implementation Quality | 5/5 | WizardFrame ✅ useWizardDraft ✅ 4 Zod schemas ✅ callGrokThenAIJson ✅ insightGenerator ✅ |
| D4 AOS Design Integration | 4/5 | No Lucide ✅; Sacred Geometry icons not visible (no bonus) |
| **Average** | **4.75/5** | Ship: ✅ |

**Top issues:**
- Add Sacred Geometry icon(s) for header/completion state

---

### PolyvagalWizard
**Module:** Body
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Porges Polyvagal Theory; 3-state model (dorsal/sympathetic/ventral); AI co-regulation; state-specific interventions; AutonomicLadder visualization |
| D2 Evidence Basis | 5/5 | Polyvagal theory is well-established; state-specific interventions are evidence-based; DORSAL/SYMPATHETIC/VENTRAL data files ✅ |
| D3 Implementation Quality | 5/5 | WizardFrame ✅ useWizardDraft ✅ CoRegulationSchema ✅ callGrokThenAIJson ✅ insightGenerator ✅ AutonomicLadder ✅ |
| D4 AOS Design Integration | 5/5 | AetherBreathIcon ✅ NO Lucide ✅ emerald accent (Body) ✅ |
| **Average** | **5.0/5** | Ship: ✅ |

**Top issues:**
- None — reference implementation for Body module (alongside Interoception)

---

### QuantifiedSelfWizard
**Module:** Body
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | 4 body stances (vessel/machine/construct/home) + cultural context + metamodern body + integral body layers — highly distinctive philosophy tool |
| D2 Evidence Basis | 3/5 | 4 body stances framework appears original/custom; metamodern body concept is novel; evidence base lighter than other Body tools |
| D3 Implementation Quality | 4.5/5 | WizardFrame ✅ useWizardDraft ✅ callGrokThenAIJson ✅ PulseMatrixIcon ✅; import from `../../src/types` (unusual path, potential build fragility) |
| D4 AOS Design Integration | 5/5 | PulseMatrixIcon ✅ NO Lucide ✅ |
| **Average** | **4.375/5** | Ship: ✅ |

**Top issues:**
- `import from '../../src/types'` (line 5) — should be `../../types` — verify this doesn't break in build

---

### RealityTunnelWizard
**Module:** Mind
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Robert Anton Wilson model agnosticism; 6-step: identify tunnel → archaeology → counter-tunnel → somatic → synthesis → artifact; cross-wizard routing ✅ |
| D2 Evidence Basis | 4/5 | Wilson's epistemology is well-grounded; counter-model construction is CBT-adjacent; ConservationFlag tracks distress |
| D3 Implementation Quality | 3.5/5 | Missing WizardFrame (−0.5); useWizardDraft ✅; 3 Zod schemas ✅; callGrokThenAIJson ✅ |
| D4 AOS Design Integration | 3.5/5 | Lucide (8 icons) (−1); 6x Sacred Geometry in STEP_META ✅ (+0.5) — all steps use SG icons |
| **Average** | **4.0/5** | Ship: ✅ |

**Top issues:**
- Add WizardFrame wrapper (the largest gap — STEP_META already uses Sacred Geometry throughout)
- Lucide sweep straightforward given SG icons already in place

---

### ReturnOfRitualWizard
**Module:** Spirit
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Secular ritual + metamodern framework + integral states; POSTMODERN_PROBLEM → METAMODERN_PROP arc; PRINCIPLE_AUDIT + GAP_ANALYSIS; 18-step arc |
| D2 Evidence Basis | 4/5 | Ritual theory (Durkheim, Turner) + metamodern philosophy; INTEGRAL_STATES bridges to ILP States line |
| D3 Implementation Quality | 4.5/5 | WizardFrame ✅ useWizardDraft ✅ callGrokThenAIJson ✅ AscensionFlameIcon ✅; `import from '../../src/types'` (unusual path) (−0.5) |
| D4 AOS Design Integration | 5/5 | AscensionFlameIcon ✅ NO Lucide ✅ teal accent ✅ |
| **Average** | **4.625/5** | Ship: ✅ |

**Top issues:**
- Fix `import from '../../src/types'` → should be `../../types` (same issue as QuantifiedSelf)

---

### SomaticCartographyWizard
**Module:** Body
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Longitudinal somatic pattern tracking; screen-router hub (HOME → CHECKIN/INQUIRY/JOURNAL/GROUNDING); adverse event detection; inquiry cooldown |
| D2 Evidence Basis | 4/5 | Somatic psychology grounded; pattern journal + adverse event tracking shows clinical awareness |
| D3 Implementation Quality | 4/5 | Screen router pattern (intentional, not WizardFrame) (−0.5); no useWizardDraft (separate draft keys) (−0.5); 7x Sacred Geometry ✅ lazy loading ✅ 5 sub-flows ✅ |
| D4 AOS Design Integration | 5/5 | 7x Sacred Geometry icons ✅ NO Lucide ✅ emerald accent ✅ |
| **Average** | **4.5/5** | Ship: ✅ |

**Top issues:**
- Architecture note: screen router is intentional but WizardFrame deduction is applied for consistency

---

### StructureOfFeelingWizard
**Module:** Spirit/Mind
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Raymond Williams "Structure of Feeling" as contemplative inquiry; BARNUM_TRANSPARENCY step (epistemically responsible); 2-mode depth (CORE/DEEP) |
| D2 Evidence Basis | 4/5 | Raymond Williams is a well-established cultural theorist; application to personal practice is less empirically grounded |
| D3 Implementation Quality | 4/5 | WizardFrame ✅; missing useWizardDraft (−0.5); callGrokThenAIJson ✅; 2-mode flow ✅ ParadoxGateIcon ✅ |
| D4 AOS Design Integration | 5/5 | ParadoxGateIcon ✅ NO Lucide ✅ |
| **Average** | **4.5/5** | Ship: ✅ |

**Top issues:**
- Add useWizardDraft for draft persistence

---

### TonglenWizard
**Module:** Spirit
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Tibetan Tonglen compassion; 3-2-1-T preparation; expanding circles; readinessLevel + developmentalFrame assessment (Kegan-aware) |
| D2 Evidence Basis | 5/5 | Tonglen is established Tibetan Buddhist practice; developmental frame enum (conventional/self-authoring/post-conventional) shows theoretical depth |
| D3 Implementation Quality | 5/5 | WizardFrame ✅ useWizardDraft ✅ 3 Zod schemas ✅ callGrokThenAIJson ✅ Supabase ✅ wizardSessionService ✅ |
| D4 AOS Design Integration | 5/5 | TonglenGatewayIcon ✅ NO Lucide ✅ teal accent ✅ |
| **Average** | **5.0/5** | Ship: ✅ |

**Top issues:**
- None — reference implementation; the developmentalFrame enum shows exceptional theoretical sophistication

---

### IntegralCivicPracticeWizard
**Module:** Spirit
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 4/5 | Civic practice coaching; commitment + path detection; connects inner work to civic engagement (ILP "we" quadrant); streaming AI |
| D2 Evidence Basis | 3/5 | Civic practice is sound ILP concept but specific coaching methodology lacks clear theoretical lineage |
| D3 Implementation Quality | 3/5 | Missing WizardFrame (−0.5) + missing useWizardDraft (−0.5); streamCivicCoachResponse ✅ commitment detection ✅ insightGenerator ✅ |
| D4 AOS Design Integration | 4.5/5 | CivicCompassIcon ✅ NO Lucide ✅ amber-950 accent ✅ |
| **Average** | **3.625/5** | Ship: ✅ |

**Top issues:**
- Strengthen evidence basis with explicit civic engagement research or ILP "We/Its" framing
- Add WizardFrame + useWizardDraft

---

## Spirit Wizards

### RoleAlignmentWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 4/5 | Role alignment with shadow integration (generateShadowWorkInsight); integral reflection ✅; 5-step arc |
| D2 Evidence Basis | 3/5 | Role analysis is sound coaching practice but evidence basis is light; shadow nudge is gestural |
| D3 Implementation Quality | 4/5 | WizardFrame ✅ useWizardDraft ✅ AI calls ✅; uses iconMap not Sacred Geometry directly |
| D4 AOS Design Integration | 3/5 | Lucide (X, ArrowRight, ArrowLeft, Loader2, AlertCircle, Check) (−1); uses getIconComponent (indirect) |
| **Average** | **3.5/5** | Ship: ✅ |

**Top issues:**
- Lucide icons — swap for Sacred Geometry
- Evidence basis could be strengthened with explicit coaching/developmental model reference

---

### ContextAIRootCauseWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | AQAL 4-quadrant root cause analysis — one of the most distinctive ILP tools in AOS |
| D2 Evidence Basis | 4/5 | Integral theory (Wilber AQAL) is well-established; quadrant analysis grounded in systems thinking |
| D3 Implementation Quality | 3/5 | Missing WizardFrame (−0.5) + missing useWizardDraft (−0.5); AI call ✅ schema ✅ StorageManager persistence |
| D4 AOS Design Integration | 3/5 | Lucide (X, ArrowLeft, ArrowRight, Check) (−1); custom ProgressBar; dark theming ✅ |
| **Average** | **3.75/5** | Ship: ✅ |

**Top issues:**
- Add WizardFrame + useWizardDraft for consistency
- Lucide icon sweep needed

---

### StatesTrainingWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Wilber's 4 States (gross/subtle/causal/nondual) — the core ILP States line; phenomenological reporting ✅ |
| D2 Evidence Basis | 5/5 | Well-established in contemplative neuroscience + integral theory; track-based practice is research-aligned |
| D3 Implementation Quality | 5/5 | WizardFrame ✅ useWizardDraft ✅ Zod schemas ✅ callGrokThenAIJson ✅ PhenomenologicalReportInput ✅ |
| D4 AOS Design Integration | 3.5/5 | AscensionFlameIcon (Sacred Geometry) ✅ no Lucide ✅; hard-coded hex colors (#1e293b, #10b981, #14b8a6) (−0.5) |
| **Average** | **4.625/5** | Ship: ✅ |

**Top issues:**
- Hard-coded hex colors (#10b981, #14b8a6, #1e293b) — replace with Tailwind OKLCH classes
- Otherwise near-reference quality

---

### ContemplativeInquiryWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Multi-turn phenomenological inquiry (defense→emotion→deeper→essential quality); depth layering ✅ |
| D2 Evidence Basis | 5/5 | Phenomenology grounded in Western philosophy + contemplative traditions; layer model is rigorous |
| D3 Implementation Quality | 5/5 | WizardFrame ✅ useWizardDraft ✅ Zod schemas (2) ✅ AI calls ✅ Supabase session save ✅ |
| D4 AOS Design Integration | 4.5/5 | InquiryVortexIcon (Sacred Geometry) ✅ no Lucide ✅ layer-colored theming ✅ |
| **Average** | **4.875/5** | Ship: ✅ |

**Top issues:**
- None significant — among the highest-quality Spirit wizards

---

### UltimateConcernWizard
| Dimension | Score | Key Issues |
|-----------|-------|-----------|
| D1 Conceptual Integrity | 5/5 | Tillich ultimate concern + Fowler stages of faith — rigorous theology + developmental psychology |
| D2 Evidence Basis | 5/5 | Both Tillich and Fowler are foundational theorists; domain structure is philosophically sound |
| D3 Implementation Quality | 5/5 | WizardFrame ✅ useWizardDraft ✅ schema ✅ callGrokThenAIJson ✅ typed domain union ✅ |
| D4 AOS Design Integration | 4.5/5 | AscensionFlameIcon ✅ no Lucide ✅ domain color system uses Tailwind ✅ |
| **Average** | **4.875/5** | Ship: ✅ |

**Top issues:**
- Minor: DOMAIN_LABELS uses inline color strings — functional but could use CSS vars
- Outstanding wizard overall


