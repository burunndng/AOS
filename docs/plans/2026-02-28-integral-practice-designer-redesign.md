# Integral Practice Designer — Full Redesign

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Transform the IPD wizard from a generic scheduler into a personalized practice *designer* — each practice gets a `specificFocus` drawn from the user's insight history, and the plan display is replaced with a Balance Radar SVG + rich module-colored cards.

**Architecture:** Two-pass change — (1) enrich the Zod schema + AI prompt to add `specificFocus` per practice, then (2) replace the wizard's plan display step with the Balance Radar and card layout. No new files needed; all changes are in `wizardSchemas.ts` and `IntegralPracticeDesignerWizard.tsx`.

**Tech Stack:** React, TypeScript, Zod, inline SVG (no D3), Tailwind CSS, existing `practices` constant from `constants.ts`

---

## Task 1: Add `specificFocus` to `dailyPracticeSchema`

**Files:**
- Modify: `services/ai/wizardSchemas.ts` — around line 164

**Context:** `dailyPracticeSchema` is the Zod shape for each practice in a day. We need to add an optional `specificFocus` string. We add it as optional so the fallback static JSON still validates.

**Step 1: Edit the schema**

In `services/ai/wizardSchemas.ts`, change `dailyPracticeSchema` from:

```ts
export const dailyPracticeSchema = z.object({
  wizardType: z.string(),
  duration: z.number().min(1).max(120),
  module: z.enum(['body', 'mind', 'shadow', 'spirit']),
});
```

to:

```ts
export const dailyPracticeSchema = z.object({
  wizardType: z.string(),
  duration: z.number().min(1).max(120),
  module: z.enum(['body', 'mind', 'shadow', 'spirit']),
  specificFocus: z.string().optional(),
});
```

**Step 2: Verify TypeScript compiles**

```bash
npm run type-check 2>&1 | grep -v "forumService\|schemaReflectionService\|supabaseClient" | head -30
```

Expected: no new errors.

**Step 3: Commit**

```bash
git add services/ai/wizardSchemas.ts
git commit -m "feat(practice-designer): add specificFocus to dailyPracticeSchema"
```

---

## Task 2: Update AI prompt to require `specificFocus`

**Files:**
- Modify: `components/wizards/IntegralPracticeDesignerWizard.tsx` — `generatePracticeDesign()` function, lines ~161–221

**Context:** The `generatePracticeDesign` function builds the prompt that asks the LLM to produce a 7-day plan. We need it to:
1. Require `specificFocus` in every practice entry
2. Instruct the model to use the user's own language from insight history (not clinical paraphrase)

**Step 1: Update the JSON template in the prompt**

Find the `CRITICAL: Respond with ONLY valid JSON` block inside `generatePracticeDesign`. Replace the `weeklyPlan` example entries with:

```json
{
  "weeklyPlan": [
    { "day": "monday", "practices": [{ "wizardType": "shadow-journaling", "duration": 30, "module": "shadow", "specificFocus": "Explore the anger you described as 'the cold wall' — what part of you is maintaining it?" }] },
    { "day": "tuesday", "practices": [{ "wizardType": "somatic-awareness", "duration": 20, "module": "body", "specificFocus": "Notice where you hold the 'tightness' you mentioned — chest or jaw. Stay with it for 5 minutes without trying to change it." }] },
    { "day": "wednesday", "practices": [] },
    { "day": "thursday", "practices": [{ "wizardType": "meditation", "duration": 25, "module": "spirit", "specificFocus": "Sit with the 'groundlessness' you described. Let it be the practice rather than something to fix." }] },
    { "day": "friday", "practices": [{ "wizardType": "polarity-mapper", "duration": 20, "module": "mind", "specificFocus": "Map the polarity between your 'need for control' and 'fear of stagnation' you named last week." }] },
    { "day": "saturday", "practices": [] },
    { "day": "sunday", "practices": [{ "wizardType": "shadow-journaling", "duration": 20, "module": "shadow", "specificFocus": "Revisit Monday's journal. What did you notice in your body as you wrote?" }] }
  ],
  "totalWeeklyMinutes": 115,
  "challengeToUser": "You have avoided shadow work for 3 weeks. What are you protecting yourself from seeing?",
  "adherenceStrategy": "Stack your Monday shadow-journaling directly after your morning coffee before checking email — anchor it to an existing habit."
}
```

**Step 2: Add instruction before the JSON block**

Insert this paragraph before `CRITICAL: Respond with ONLY valid JSON`:

```
For specificFocus: use the user's OWN language and phrases from their insight history — never translate to clinical or spiritual vocabulary. Each specificFocus must be 1-2 sentences that reference something concrete from their history. If there is no insight history, write a general but evocative focus prompt appropriate to the practice type.
```

**Step 3: Verify build**

```bash
npm run build 2>&1 | tail -20
```

Expected: successful build, no errors.

**Step 4: Commit**

```bash
git add components/wizards/IntegralPracticeDesignerWizard.tsx
git commit -m "feat(practice-designer): enrich AI prompt with specificFocus guidance"
```

---

## Task 3: Build the Balance Radar SVG component (inline, no D3)

**Files:**
- Modify: `components/wizards/IntegralPracticeDesignerWizard.tsx` — add a `BalanceRadar` component near the top (before the main component)

**Context:** This is a pure SVG radar chart. Four axes: Body (bottom-left, emerald), Mind (top-left, amber), Shadow (bottom-right, purple), Spirit (top-right, teal). The score for each axis (0–1) determines how far along the axis the point is. We connect the 4 points into a filled quadrilateral.

**Step 1: Add the `BalanceRadar` component**

Insert this component above the `IntegralPracticeDesignerWizard` function declaration (around line 260):

```tsx
// ============================================================================
// Balance Radar (inline SVG, no D3)
// ============================================================================
interface BalanceRadarProps {
  bodyScore: number;
  mindScore: number;
  shadowScore: number;
  spiritScore: number;
  size?: number;
}

function BalanceRadar({ bodyScore, mindScore, shadowScore, spiritScore, size = 180 }: BalanceRadarProps) {
  const cx = size / 2;
  const cy = size / 2;
  const r = (size / 2) * 0.8; // max radius

  // Axes: top=Spirit, right=Body, bottom=Shadow, left=Mind
  // Using 4 diagonal axes at 45° offsets for quadrant look
  const axes = [
    { label: 'Spirit', score: spiritScore, angle: -90, color: '#2dd4bf' },   // top
    { label: 'Mind',   score: mindScore,   angle: 0,   color: '#f59e0b' },   // right
    { label: 'Body',   score: bodyScore,   angle: 90,  color: '#10b981' },   // bottom
    { label: 'Shadow', score: shadowScore, angle: 180, color: '#a855f7' },   // left
  ];

  // Convert polar to cartesian
  function toXY(angle: number, dist: number) {
    const rad = (angle * Math.PI) / 180;
    return {
      x: cx + dist * Math.cos(rad),
      y: cy + dist * Math.sin(rad),
    };
  }

  // Grid rings (25%, 50%, 75%, 100%)
  const rings = [0.25, 0.5, 0.75, 1.0];

  // Build grid polygon for each ring
  function ringPoints(ratio: number) {
    return axes
      .map(a => {
        const pt = toXY(a.angle, r * ratio);
        return `${pt.x},${pt.y}`;
      })
      .join(' ');
  }

  // Score polygon
  const scorePoints = axes
    .map(a => {
      const pt = toXY(a.angle, r * Math.max(0.05, a.score));
      return `${pt.x},${pt.y}`;
    })
    .join(' ');

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="mx-auto">
      {/* Grid rings */}
      {rings.map(ratio => (
        <polygon
          key={ratio}
          points={ringPoints(ratio)}
          fill="none"
          stroke="rgb(71 85 105 / 0.5)"
          strokeWidth={0.5}
        />
      ))}

      {/* Axis lines */}
      {axes.map(a => {
        const end = toXY(a.angle, r);
        return (
          <line
            key={a.label}
            x1={cx} y1={cy}
            x2={end.x} y2={end.y}
            stroke="rgb(71 85 105 / 0.7)"
            strokeWidth={0.5}
          />
        );
      })}

      {/* Score fill */}
      <polygon
        points={scorePoints}
        fill="rgb(45 212 191 / 0.15)"
        stroke="rgb(45 212 191 / 0.6)"
        strokeWidth={1.5}
      />

      {/* Score dots + labels */}
      {axes.map(a => {
        const dot = toXY(a.angle, r * Math.max(0.05, a.score));
        const labelPt = toXY(a.angle, r * 1.22);
        return (
          <g key={a.label}>
            <circle cx={dot.x} cy={dot.y} r={3} fill={a.color} />
            <text
              x={labelPt.x}
              y={labelPt.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={9}
              fill={a.color}
              fontFamily="sans-serif"
            >
              {a.label}
            </text>
            <text
              x={labelPt.x}
              y={labelPt.y + 11}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={8}
              fill="rgb(148 163 184)"
              fontFamily="sans-serif"
            >
              {Math.round(a.score * 100)}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}
```

**Step 2: Verify build**

```bash
npm run build 2>&1 | tail -20
```

Expected: no errors.

**Step 3: Commit**

```bash
git add components/wizards/IntegralPracticeDesignerWizard.tsx
git commit -m "feat(practice-designer): add BalanceRadar SVG component"
```

---

## Task 4: Update Step 1 (Assessment) to show live mini-radar preview

**Files:**
- Modify: `components/wizards/IntegralPracticeDesignerWizard.tsx` — `renderAssessment()` function, lines ~420–506

**Context:** When in `prescription` mode, the sliders control the scores. We want a live mini radar (size=120) that updates as the user drags. In collaborative/self-directed mode, show the radar after balance has been assessed (from `draft.moduleBalance`).

**Step 1: Update `renderAssessment`**

Replace the existing `renderAssessment` function with:

```tsx
const renderAssessment = () => {
  const hasBalance = !!draft.moduleBalance;
  const liveBody = draft.mode === 'prescription' ? (draft.bodyScore || 3) / 5 : draft.moduleBalance?.bodyScore ?? 0.5;
  const liveMind = draft.mode === 'prescription' ? (draft.mindScore || 3) / 5 : draft.moduleBalance?.mindScore ?? 0.5;
  const liveShadow = draft.mode === 'prescription' ? (draft.shadowScore || 3) / 5 : draft.moduleBalance?.shadowScore ?? 0.5;
  const liveSpirit = draft.mode === 'prescription' ? (draft.spiritScore || 3) / 5 : draft.moduleBalance?.spiritScore ?? 0.5;

  return (
    <div className="space-y-6">
      <div className="flex justify-center mb-2">
        <BalanceRadar
          bodyScore={liveBody}
          mindScore={liveMind}
          shadowScore={liveShadow}
          spiritScore={liveSpirit}
          size={160}
        />
      </div>

      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3">
        <h3 className="font-bold text-slate-200 mb-1 text-sm">Design Mode: <span className="capitalize text-teal-400">{draft.mode}</span></h3>
        <p className="text-xs text-slate-400">
          {draft.mode === 'prescription' && 'Adjust sliders to reflect where you want to focus. The radar updates live.'}
          {draft.mode === 'collaborative' && 'AI will analyze your insight history to map your current balance.'}
          {draft.mode === 'self-directed' && 'You have rich insight history. Design your own balance; AI will challenge it.'}
        </p>
      </div>

      {draft.mode === 'prescription' && (
        <div className="space-y-3">
          {(
            [
              { key: 'bodyScore', label: 'Body', color: 'text-emerald-400' },
              { key: 'mindScore', label: 'Mind', color: 'text-amber-400' },
              { key: 'shadowScore', label: 'Shadow', color: 'text-purple-400' },
              { key: 'spiritScore', label: 'Spirit', color: 'text-teal-400' },
            ] as const
          ).map(({ key, label, color }) => (
            <div key={key}>
              <label className={`block text-xs font-medium mb-1 ${color}`}>
                {label}: {draft[key] || 3}/5
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={draft[key] || 3}
                onChange={e => updateDraft({ [key]: parseInt(e.target.value) } as Partial<PracticeDesignerSession>)}
                className="w-full accent-teal-400"
              />
            </div>
          ))}
        </div>
      )}

      <div>
        <label className="block text-xs text-slate-300 mb-1 font-medium">Weekly Time Commitment</label>
        <select
          value={draft.weeklyMinutes}
          onChange={e => updateDraft({ weeklyMinutes: parseInt(e.target.value) })}
          className="w-full px-3 py-2 bg-slate-700 text-slate-100 rounded-lg border border-slate-600 text-sm"
        >
          <option value="15">15 minutes</option>
          <option value="30">30 minutes</option>
          <option value="60">60 minutes (1 hour)</option>
          <option value="120">120 minutes (2 hours)</option>
          <option value="180">180+ minutes (3+ hours)</option>
        </select>
      </div>
    </div>
  );
};
```

**Step 2: Fix the TypeScript cast** — the `[key]` dynamic update will need casting. If `npm run type-check` complains, wrap the onChange handler's update as:
```tsx
onChange={e => updateDraft({ [key]: parseInt(e.target.value) } as Partial<PracticeDesignerSession>)}
```
(already included above).

**Step 3: Verify build**

```bash
npm run build 2>&1 | tail -20
```

**Step 4: Commit**

```bash
git add components/wizards/IntegralPracticeDesignerWizard.tsx
git commit -m "feat(practice-designer): live radar preview on assessment sliders"
```

---

## Task 5: Replace plan display (Step 2) with rich cards + radar summary

**Files:**
- Modify: `components/wizards/IntegralPracticeDesignerWizard.tsx` — `renderPlanGeneration()` function, lines ~509–546
- Reference: `constants.ts` — `practices` object to look up human-readable names from wizard IDs

**Context:** Step 2 shows after the plan is generated. We replace the drab list with:
1. A small Balance Radar showing the computed balance
2. Module-colored cards per day, each with the practice name (not raw ID), duration, and `specificFocus`
3. The challenge banner styled as an invitation

**Step 1: Add a helper to look up practice display names**

Add this helper function just above `renderPlanGeneration` (after `handleCommitment`):

```tsx
function getPracticeName(wizardType: string): string {
  const all = [
    ...(practices.body ?? []),
    ...(practices.mind ?? []),
    ...(practices.shadow ?? []),
    ...(practices.spirit ?? []),
  ];
  return all.find(p => p.id === wizardType)?.name ?? wizardType;
}
```

**Step 2: Replace `renderPlanGeneration`**

```tsx
const renderPlanGeneration = () => {
  const moduleColors: Record<string, { bg: string; border: string; badge: string; text: string }> = {
    body:   { bg: 'bg-emerald-900/20', border: 'border-emerald-800/50', badge: 'bg-emerald-700 text-emerald-100', text: 'text-emerald-300' },
    mind:   { bg: 'bg-amber-900/20',   border: 'border-amber-800/50',   badge: 'bg-amber-700 text-amber-100',   text: 'text-amber-300'   },
    shadow: { bg: 'bg-purple-900/20',  border: 'border-purple-800/50',  badge: 'bg-purple-700 text-purple-100', text: 'text-purple-300'  },
    spirit: { bg: 'bg-teal-900/20',    border: 'border-teal-800/50',    badge: 'bg-teal-700 text-teal-100',     text: 'text-teal-300'    },
  };

  if (!draft.generatedPlan) {
    return <p className="text-slate-400 text-sm text-center py-8">Generating your plan...</p>;
  }

  const { weeklyPlan, challengeToUser, adherenceStrategy } = draft.generatedPlan;
  const balance = draft.moduleBalance;

  return (
    <div className="space-y-4">
      {/* Balance radar summary */}
      {balance && (
        <div className="flex flex-col items-center gap-1">
          <BalanceRadar
            bodyScore={balance.bodyScore}
            mindScore={balance.mindScore}
            shadowScore={balance.shadowScore}
            spiritScore={balance.spiritScore}
            size={140}
          />
          {balance.avoidancePattern && (
            <p className="text-xs text-slate-500 italic text-center max-w-xs">{balance.avoidancePattern}</p>
          )}
        </div>
      )}

      {/* Challenge banner */}
      {challengeToUser && (
        <div className="bg-rose-900/20 border border-rose-700/50 rounded-lg p-3">
          <p className="text-xs font-semibold text-rose-400 uppercase tracking-wide mb-1">Challenge</p>
          <p className="text-sm text-rose-200 leading-relaxed">{challengeToUser}</p>
        </div>
      )}

      {/* Day cards */}
      <div className="space-y-2">
        {weeklyPlan.map((day, idx) => (
          <div key={idx} className="border border-slate-700/50 rounded-lg overflow-hidden">
            <div className="bg-slate-800/60 px-3 py-2">
              <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-widest capitalize">{day.day}</h4>
            </div>
            {day.practices.length === 0 ? (
              <p className="px-3 py-2 text-xs text-slate-600 italic">Rest day</p>
            ) : (
              <div className="divide-y divide-slate-800/50">
                {day.practices.map((p, pidx) => {
                  const colors = moduleColors[p.module] ?? moduleColors.spirit;
                  return (
                    <div key={pidx} className={`px-3 py-2 ${colors.bg}`}>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs px-2 py-0.5 rounded font-semibold ${colors.badge}`}>
                          {p.module}
                        </span>
                        <span className="text-sm font-medium text-slate-200">{getPracticeName(p.wizardType)}</span>
                        <span className="ml-auto text-xs text-slate-500">{p.duration}m</span>
                      </div>
                      {p.specificFocus && (
                        <p className={`text-xs italic leading-relaxed ${colors.text}`}>{p.specificFocus}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Adherence strategy */}
      {adherenceStrategy && (
        <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-3">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Adherence Strategy</p>
          <p className="text-xs text-slate-400 leading-relaxed">{adherenceStrategy}</p>
        </div>
      )}
    </div>
  );
};
```

**Step 3: Verify build**

```bash
npm run build 2>&1 | tail -20
```

Expected: no errors.

**Step 4: Commit**

```bash
git add components/wizards/IntegralPracticeDesignerWizard.tsx
git commit -m "feat(practice-designer): rich plan cards with specificFocus and BalanceRadar"
```

---

## Task 6: Polish activation step (Step 4)

**Files:**
- Modify: `components/wizards/IntegralPracticeDesignerWizard.tsx` — `renderCompletion()`, lines ~573–585

**Context:** Step 4 is the activation confirmation before generating the insight. Replace the plain text with a summary table showing day count, total minutes, and balance scores.

**Step 1: Replace `renderCompletion`**

```tsx
const renderCompletion = () => {
  const plan = draft.generatedPlan;
  const balance = draft.moduleBalance;
  const activeDays = plan?.weeklyPlan.filter(d => d.practices.length > 0).length ?? 0;

  return (
    <div className="space-y-5 text-center">
      <WorldEngineIcon className="w-14 h-14 mx-auto text-teal-400" />
      <h3 className="text-lg font-serif font-bold text-slate-200">Activate Your Plan</h3>

      {plan && (
        <div className="grid grid-cols-2 gap-2 text-left">
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3">
            <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Active Days</p>
            <p className="text-xl font-bold text-slate-200">{activeDays}<span className="text-sm font-normal text-slate-400"> / 7</span></p>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3">
            <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Weekly Minutes</p>
            <p className="text-xl font-bold text-slate-200">{plan.totalWeeklyMinutes}</p>
          </div>
          {balance && (
            <>
              <div className="bg-purple-900/20 border border-purple-800/40 rounded-lg p-3">
                <p className="text-xs text-purple-400 uppercase tracking-wide mb-1">Shadow</p>
                <p className="text-lg font-bold text-slate-200">{Math.round(balance.shadowScore * 100)}%</p>
              </div>
              <div className="bg-emerald-900/20 border border-emerald-800/40 rounded-lg p-3">
                <p className="text-xs text-emerald-400 uppercase tracking-wide mb-1">Body</p>
                <p className="text-lg font-bold text-slate-200">{Math.round(balance.bodyScore * 100)}%</p>
              </div>
            </>
          )}
        </div>
      )}

      <p className="text-xs text-slate-500 leading-relaxed">
        Activating saves this plan to your Intelligence Hub and starts your 7-day cycle.
      </p>
    </div>
  );
};
```

**Step 2: Verify build**

```bash
npm run build 2>&1 | tail -20
```

**Step 3: Commit**

```bash
git add components/wizards/IntegralPracticeDesignerWizard.tsx
git commit -m "feat(practice-designer): activation step summary grid"
```

---

## Final Verification

```bash
npm run build && npm run type-check 2>&1 | grep -v "forumService\|schemaReflectionService\|supabaseClient" | tail -30
```

Expected: clean build, no new type errors.

Manual smoke test checklist:
- [ ] Open IPD wizard in prescription mode — radar appears and updates as sliders move
- [ ] Generate plan — day cards show colored module badges + italic specificFocus text
- [ ] Activation step shows 2×2 summary grid
- [ ] `npm run build` passes
