# localStorage Patterns — AOS

> See MEMORY.md for index. This file: draft keys, cache keys, history keys, migration rules.

## Draft Keys (aura-draft-*)

All wizard draft state. Routed via `useWizardDraft → useStorage → StorageManager`. Zero direct localStorage calls in wizard components.

Audited 2026-03-24 — 31 keys, all conforming.

| Key | Wizard |
|-----|--------|
| `aura-draft-tree-of-life` | TreeOfLife |
| `aura-draft-perspective-shifter` | PerspectiveShifter |
| `aura-draft-contemplative-inquiry` | ContemplativeInquiry |
| `aura-draft-decision` | Decision |
| `aura-draft-interpretation-lens` | InterpretationLens |
| `aura-draft-enneagram-compass` | EnneagramCompass |
| `aura-draft-states-training` | StatesTraining |
| `aura-draft-generativity-map` | GenerativityMap |
| `aura-draft-practice-designer` | IntegralPracticeDesigner |
| `aura-draft-polyvagal` | Polyvagal |
| `aura-draft-epistemic-crucible` | EpistemicCrucible |
| `aura-draft-examining-core-belief` | ExaminingCoreBelief |
| `aura-draft-attachment-practice` | AttachmentPractice |
| `aura-draft-shadow-journaling` | ShadowJournaling |
| `aura-draft-relational-pattern-tracker` | RelationalPatternTracker |
| `aura-draft-relational-field-mapper` | RelationalFieldMapper |
| `aura-draft-relational-blueprint` | RelationalBlueprint |
| `aura-draft-daily-checkin` | DailyCheckin |
| `aura-draft-moral-reasoning` | MoralReasoning |
| `aura-draft-4q-catalyst` | FourQuadrantCatalyst |
| `aura-draft-chronobiology` | ChronobiologyProtocol |
| `aura-draft-golden-shadow` | GoldenShadow |
| `aura-draft-role-alignment` | RoleAlignment |
| `aura-draft-subject-object` | SubjectObject |
| `aura-draft-ultimate-concern` | UltimateConcern |
| `aura-draft-interoception` | Interoception |
| `aura-draft-321` | ThreeTwoOne |
| `aura-draft-defusion-lab` | DefusionLab |

**New wizard:** set key as `const DRAFT_KEY = 'aura-draft-<wizard-slug>'` and pass to `useWizardDraft(DRAFT_KEY, INITIAL_STATE)`.

## Cache Keys

| Key | Contents | TTL |
|-----|----------|-----|
| `intelligentGuidanceCache` | `IntelligentGuidance` object | 24hr |
| `integratedInsights` | `IntegratedInsight[]` | offline fallback |

## History Keys

Capped at 75 sessions each by `storageManager`.

| Key pattern | Example |
|-------------|---------|
| `aura-<wizardId>History` | `aura-chronobiologyHistory` |

## AI Coach

Keys: `aura-coach-messages`, `aura-coach-context` (never Supabase — privacy requirement).

## Migration Rules

- `DBTDiaryEntry` shape in localStorage = breaking change. Use optional fields only.
- `KeganAssessmentSession` legacy optional fields must be kept — `KeganPostDialogueProbe` reads them.
- Renaming a draft key = existing user state lost. Add a one-time migration in `StorageManager` if needed.
