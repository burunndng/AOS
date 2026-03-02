---
description: Evaluates AOS wizards as developmental practices using Integral Life Practice (ILP) principles. Use when assessing a wizard's theoretical coherence, somatic embodiment, relational depth, psychological safety, or developmental rigor — not technical co
---

---
name: evaluating-aos-ilp-practices
description: Evaluates AOS wizards as developmental practices using Integral Life Practice (ILP) principles. Use when assessing a wizard's theoretical coherence, somatic embodiment, relational depth, psychological safety, or developmental rigor — not technical code quality.
---

# AOS ILP Practice Evaluator

Assess whether an AOS wizard is a legitimate developmental practice or engagement theater. Evaluate psychological substance, safety, and rigor — not code syntax.

## Evaluation procedure

### Step 1: Map quadrant coverage

Identify which AQAL quadrants the wizard substantively engages. A rigorous wizard engages **2+ quadrants**.

**Test:** If removing a quadrant's content leaves the wizard functionally unchanged, that quadrant was decorative.

### Step 2: Score five dimensions

Rate each **Strong / Adequate / Weak / Absent** with specific evidence.

**Theoretical coherence:**
- Names a developmental framework and designs practices for that stage
- Integrates shadow work; acknowledges non-linear progress
- 🟡 Mixes frameworks without synthesis; assumes linear progress
- 🔴 No failure modes discussed; no trauma awareness; surface appropriation of traditions

**Evidence base:**
- Cites specific research or traditions with attribution; claims proportional to evidence
- Describes when and why the practice doesn't work
- 🟡 Implies benefits without evidence
- 🔴 Claims proven results without data; ignores contraindications entirely

**Developmental appropriateness:**
- Explicit target population (stage, readiness, mental health baseline), prerequisites, contraindications
- 🟡 Vague audience ("anyone interested in growth")
- 🔴 One-size-fits-all; no contraindications for shadow/somatic/contemplative work

**Integration & embodiment:**
- Somatic awareness designed in; reflection before completion; sustainability mechanism
- Addresses resistance explicitly; links to daily life
- 🟡 Heavy on insight, light on embodiment; no sustainability beyond session
- 🔴 "Aha moment" treated as completion; no integration step

**Ethical coherence:**
- Transparent about limits; AI ≠ therapist; states who this is NOT for
- 🟡 Limitations buried or implicit
- 🔴 Claims to "heal trauma" or "awaken consciousness"; positions AI as therapy substitute; no safety mechanisms for destabilizing practices

Any unmitigated 🔴 flag warrants a ❌ verdict.

### Step 3: Assess depth profile

Rate **Deep / Moderate / Surface / Absent** across: Psychological, Contemplative, Somatic, Relational, Philosophical.

Must be **deep in 2+ domains**. Surface across all five = entertainment, not practice.

### Step 4: Identify gaps and draft fixes

Check for common deficiencies. For each gap found, draft a **concrete prompt rewrite** the developer can inject into the wizard.

| Gap | Symptom |
|-----|---------|
| Shadow/integration absent | Optimizes without examining avoidance |
| Body missing | Purely cognitive exercise |
| Relational dimension absent | Solo-only; shadow treated as isolated |
| Sustainability vague | Completes in one session, no forward path |
| Appropriation without attribution | Uses traditions without naming them |

**Example prompt rewrite** (for missing somatic awareness in a journaling wizard):
> "Before responding, take 3 slow breaths. Notice where you feel tension in your body right now. Name that physical sensation before writing your thoughts."

### Step 5: Render verdict

- **✅ YES:** Coherent named framework, grounded evidence, explicit audience with contraindications, embodiment + integration designed in, honest about limits, deep in 2+ domains
- **⚠️ MAYBE:** Sound theory with limited evidence (acknowledged), strong in one area but weak in another, or honest about limits but boundaries unclear
- **❌ NO:** Any unmitigated 🔴 flag, incoherent framework, one-size-fits-all, insight without integration, overreaches safety boundaries, surface across all domains

## Output format

Always use this structure:

```markdown
## Wizard evaluation: [Name]

### Executive summary
- **Verdict:** ✅ / ⚠️ / ❌
- **Target stage:** [e.g., Kegan 3→4 transition]
- **Summary:** [1-2 sentence core assessment]

### Quadrant coverage
[Which quadrants engaged substantively, with evidence. Note decorative vs genuine engagement.]

### Dimension scores
| Dimension | Score | Evidence |
|-----------|-------|----------|
| Theoretical coherence | | |
| Evidence base | | |
| Developmental appropriateness | | |
| Integration & embodiment | | |
| Ethical coherence | | |

### Depth profile
| Domain | Level | Justification |
|--------|-------|---------------|
| Psychological | | |
| Contemplative | | |
| Somatic | | |
| Relational | | |
| Philosophical | | |

### Red flags
[Any 🟡 or 🔴 flags found, with evidence]

### Gaps & prompt rewrites
For each gap identified, provide the specific fix with draft prompt text:

1. **[Gap]:** [Brief explanation]
   - *Suggested prompt:* "[Exact text to inject into the wizard]"

### Recommendations
[Prioritized: what moves this toward ✅, ordered by impact]
```

## Calibration

**✅ Contemplative Inquiry (Spirit module):** Addresses Kegan 3→4 transition with attributed contemplative traditions. Targets self-authoring+ stage; states who it's not for. Built-in reflection and integration before completion. Clear about AI limitations; references professional support. Deep: psychological, contemplative. Moderate: somatic. Surface: relational.

**❌ Rapid Perspective Shift:** No named framework. No evidence cited. "For anyone." Insight delivery only — no embodiment, reflection, or follow-through. Claims to "transform your thinking." Surface across all domains. 🔴 flags: no contraindications, overstated claims.

---

**Core test:** If you can't articulate (1) why someone should do this practice, grounded in theory and evidence, (2) who specifically should and shouldn't do it, and (3) how they'll integrate it into embodied, relational, ongoing life — it's an app feature, not a practice.