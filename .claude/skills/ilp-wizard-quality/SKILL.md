

## `.claude/skills/ilp-wizard-quality.md`

```markdown
---
name: ilp-wizard-quality
description: Quality checklist for AOS Integral Life Practice wizards — ensuring every wizard has genuine purpose, evidence-based methodology, developmental rigor, and real impact on the practitioner.
---

# ILP Wizard Quality Standards

## When to Use

- Designing a new wizard from scratch
- Auditing an existing wizard for quality
- Reviewing wizard prompts and AI output schemas
- Deciding whether a wizard idea is worth building
- Evaluating if a wizard should be retired or merged

## The Bar

Every wizard in AOS represents a commitment to the user: "This practice will meaningfully advance your development." If it doesn't clear that bar, it shouldn't exist. 36 excellent wizards beat 60 mediocre ones.

A wizard that wastes a practitioner's time during a moment of genuine self-examination is worse than no wizard at all.

---

## 1. PURPOSE — Does This Wizard Need to Exist?

### Gate Questions (all must be YES)

- [ ] **Distinct developmental function.** Can you name the specific capacity this builds that no other wizard builds? If two wizards serve the same function, merge or differentiate.
- [ ] **Clear practitioner need.** Who uses this, in what situation, and what do they walk away with? "Someone interested in X" is too vague. "A practitioner who notices they keep avoiding shadow material and wants to understand why" is specific.
- [ ] **Maps to ILP quadrant.** Which module does this belong to (Body/Mind/Shadow/Spirit) and WHY? A wizard should develop capacities in its module, not be arbitrarily categorized.
- [ ] **Not a feature masquerading as a practice.** Export tools, settings, forum threads are utilities — not developmental practices. Don't dress up a feature as a wizard.
- [ ] **Passes the "what changes?" test.** After completing this wizard, what is concretely different about the practitioner's understanding, capacity, or behavior? If you can't answer specifically, the wizard lacks purpose.

### Differentiation Check

For every existing wizard in the same module, answer:
- How is this wizard different from `[existing wizard]`?
- Could this be a mode/option within an existing wizard instead?
- If a user did both, would they feel they did the same thing twice?

```
Example — justified:
  ShadowJournaling vs ThreeTwoOne
  ✅ Different: Journaling = open exploration of shadow material
     ThreeTwoOne = structured 3-2-1 face-talk-be process
  ✅ Different capacity: reflective writing vs perspectival embodiment
  ✅ User doing both gets genuinely different development

Example — unjustified:
  BiasDetective vs BiasFinder
  ⚠️ Overlapping: Both identify cognitive biases
  ⚠️ Question: Should these be one wizard with two modes?
```

---

## 2. EVIDENCE BASE — Is This Grounded?

### Methodology Source

- [ ] **Named methodology or research tradition.** Every wizard must trace to at least one of:
  - Peer-reviewed psychological research (cite it)
  - Established therapeutic modality (IFS, DBT, ACT, CBT, somatic experiencing, etc.)
  - Recognized developmental framework (Kegan, Cook-Greuter, Loevinger, Gebser, Wilber)
  - Contemplative tradition with documented practice lineage (Theravada jhana, Ignatian discernment, Zen koan, etc.)
  - Validated psychometric instrument (if assessment-based)

- [ ] **Not pop psychology.** "Manifestation," "raise your vibration," "toxic positivity" frameworks fail this gate. The methodology must withstand scrutiny from a skeptical psychologist.

- [ ] **Honest about evidence strength.** The wizard (and its AI prompts) should reflect the actual evidence level:
  - Strong: "Research consistently shows..." (meta-analyses, RCTs)
  - Moderate: "Clinical evidence suggests..." (case studies, established therapeutic use)
  - Theoretical: "Drawing on [framework]'s model of..." (developmental theory, contemplative reports)
  - Exploratory: "This practice explores..." (novel synthesis, emerging research)

  Never overclaim. A contemplative practice doesn't need RCT backing — but don't present it as if it has RCT backing.

### Source Documentation

For each wizard, you should be able to complete:

```
Wizard: [Name]
Primary source: [Book/paper/tradition]
Methodology: [What specific method does this implement?]
Evidence level: [Strong/Moderate/Theoretical/Exploratory]
Key citation: [Author, year, or tradition lineage]
Known limitations: [What this method does NOT do well]
```

---

## 3. RIGOR — Does It Implement the Method Correctly?

### Methodological Fidelity

- [ ] **Implements the actual practice, not a summary of it.** A Kegan assessment wizard must walk through actual subject-object distinctions — not just ask "what stage do you think you're at?" An IFS wizard must facilitate parts work — not just explain what parts are.

- [ ] **Correct sequence.** If the method has a specific order (e.g., ThreeTwoOne: face it → talk to it → be it), the wizard must enforce that sequence. Don't let users skip steps that are methodologically required.

- [ ] **Appropriate depth per step.** Each wizard step should demand genuine engagement:
  - ❌ "Describe your shadow" (too shallow — user writes a sentence and moves on)
  - ✅ "Describe a person who recently triggered a strong negative reaction in you. What specific quality bothered you most? How did your body respond?" (forces actual shadow contact)

- [ ] **Doesn't dilute for comfort.** Shadow work should be uncomfortable. Body practices should involve actual somatic attention. Contemplative practices should create genuine stillness/inquiry. If the wizard avoids the hard part of the practice, it fails.

- [ ] **Handles developmental range.** The wizard should work for:
  - Beginners (clear guidance, no jargon, safe framing)
  - Experienced practitioners (depth, nuance, doesn't patronize)
  - This is primarily an AI prompt design challenge — the prompt should adapt based on user input sophistication

### AI Prompt Rigor

- [ ] **AI acts as skilled facilitator, not encyclopedia.** Prompts should produce responses that guide the next step of practice — not lecture about the methodology.

- [ ] **AI output matches methodological vocabulary.** If the practice uses specific terms (e.g., "protector" and "exile" in IFS, "subject" and "object" in Kegan), the AI must use those terms correctly.

- [ ] **AI doesn't make clinical claims.** Output should never diagnose, prescribe, or claim therapeutic outcomes. Frame as exploration and practice, not treatment.

- [ ] **AI handles distress appropriately.** Crisis detection (`utils/crisisDetection.ts`) must be active. AI should recognize when a user's input suggests they need human support, not a wizard.

---

## 4. COMPREHENSIVENESS — Does It Cover Enough?

### Practice Coverage

- [ ] **Complete practice arc.** The wizard should take the user through a full cycle of the practice — not stop halfway. A meditation wizard that only sets up posture but never guides the actual sit is incomplete.

  Minimum arc:
  1. **Grounding/context** — Why this practice, what to expect
  2. **Core practice** — The actual developmental exercise (this is 60-80% of the wizard)
  3. **Integration** — What did you notice? How does this connect to your life?
  4. **Next steps** — Suggested follow-up practices, connections to other modules

- [ ] **Doesn't over-scope.** A single wizard should do ONE practice well. If you're combining two distinct methodologies (e.g., IFS + somatic experiencing), consider whether that's one wizard or two linked wizards.

- [ ] **Addresses all relevant quadrants.** Even if the wizard lives in one module, consider:
  - Interior-Individual (UL): What is the subjective experience?
  - Interior-Collective (LL): How does this show up in relationships/culture?
  - Exterior-Individual (UR): What are the behavioral/physiological markers?
  - Exterior-Collective (LR): What systems/structures support or hinder this?

  Not every wizard needs all four, but the omission should be intentional.

### Input Depth

- [ ] **Enough prompts to generate meaningful AI analysis.** If the wizard asks 2 shallow questions and then calls the AI, the output will be generic. Minimum: 3-5 substantive inputs that give the AI real material to work with.

- [ ] **Varied input types.** Mix of:
  - Open reflection (free text)
  - Structured choice (scales, selections)
  - Somatic/experiential ("What do you notice in your body right now?")
  - Relational ("How would someone close to you describe this pattern?")

### Insight Generation

- [ ] **Generates IntegratedInsight if pattern detection adds value.** Not all wizards should — utility wizards and simple generators skip this. But any wizard doing shadow work, developmental assessment, or pattern recognition should feed the Intelligence Hub.

- [ ] **Insight quality check.** The generated `detectedPattern` should be specific to THIS user's input, not a generic restatement of the methodology. Test with real (or realistic) inputs.

---

## 5. EFFICIENCY — Does It Respect the Practitioner's Time?

### Step Economy

- [ ] **Every step earns its place.** For each step, ask: "If I removed this, would the practice be meaningfully worse?" If no → remove it.

- [ ] **No redundant data collection.** Don't ask for information the system already has (previous sessions, profile data, recent insights). Pull from context.

- [ ] **Appropriate length for the practice.** Rough guidelines:
  - Quick check-in / micro-practice: 3-5 steps, 2-5 minutes
  - Standard guided practice: 5-8 steps, 10-20 minutes
  - Deep exploration / assessment: 8-12 steps, 20-40 minutes
  - Never exceed 12 steps unless methodologically required (and explain why)

- [ ] **No "intro step" that's just text.** If step 1 is a wall of text explaining the practice with no user input, it's a loading screen cosplaying as a wizard step. Either make it interactive or fold it into the WizardFrame description.

### Cognitive Load

- [ ] **One question per step.** Don't stack 3 reflection prompts on one screen. Split them. A user in genuine self-examination needs space.

- [ ] **Progressive disclosure.** Start simple, deepen. Don't front-load jargon or complex instructions. Let the practice build.

- [ ] **Text inputs isolated.** Per architecture rules: text inputs in isolated sub-components (prevents INP lag). But also — don't present a giant empty textarea with "Reflect on your experience." Give specific, bounded prompts.

### Graceful Paths

- [ ] **Users can complete without AI.** If OpenRouter is down, the wizard should still function — even if the AI synthesis step shows a fallback. The practice itself should be valuable independent of AI analysis.

- [ ] **Draft persistence works.** `useWizardDraft` saves progress. If a user is deep in shadow work and their browser crashes, they shouldn't lose everything.

---

## 6. IMPACT — Does It Actually Move the Needle?

### Developmental Outcome

- [ ] **Specific capacity development.** After completing this wizard, the practitioner should have measurably developed one or more of:
  - **Awareness** — Seeing something they couldn't see before (new perspective, pattern recognition, shadow contact)
  - **Skill** — Ability to do something they couldn't do before (emotional regulation, perspective-taking, somatic awareness)
  - **Integration** — Connecting something previously fragmented (cross-module insight, resolving contradiction, embodying what was merely intellectual)
  - **Motivation** — Clarity about what to practice next and why

- [ ] **Not just insight porn.** A wizard that produces a beautiful AI-generated analysis but doesn't change the user's relationship to their experience has failed. The practice component (what the user DOES, not what the AI SAYS) is what creates impact.

### Cross-Practice Connection

- [ ] **Connects to the larger ILP.** The wizard should help users see how this practice relates to their other practices. Intelligence Hub lineage should link insights across modules.

- [ ] **Suggests meaningful next steps.** Not generic ("Try meditation!") but specific based on what emerged ("Your shadow work revealed an avoidance pattern around vulnerability — consider the Attachment Assessment wizard to explore the developmental roots").

### Longitudinal Value

- [ ] **Worth repeating.** A wizard done once that loses all value on repetition is a quiz, not a practice. The best wizards deepen with repeated use:
  - ThreeTwoOne on different shadow figures over weeks
  - JhanaTracker across deepening concentration stages
  - ShadowJournaling on evolving material

- [ ] **Session history adds value.** Previous sessions should inform current ones. AI prompts should reference prior patterns when available, showing growth or recurring themes.

- [ ] **Intelligence Hub integration.** Insights from this wizard should combine meaningfully with insights from other wizards in cross-practice synthesis. Test: does this wizard's output make the Intelligence Hub smarter?

---

## Full Quality Scorecard

Use this for auditing existing wizards or approving new ones.

| Criterion | Weight | Score (1-5) | Notes |
|-----------|--------|-------------|-------|
| **Purpose** | | | |
| Distinct developmental function | HIGH | | |
| Clear practitioner need | HIGH | | |
| Passes "what changes?" test | HIGH | | |
| **Evidence** | | | |
| Named methodology/tradition | HIGH | | |
| Appropriate evidence claims | MED | | |
| Not pop psychology | HIGH | | |
| **Rigor** | | | |
| Implements actual practice | HIGH | | |
| Correct sequence | MED | | |
| Appropriate depth per step | HIGH | | |
| Doesn't dilute for comfort | HIGH | | |
| AI uses correct methodology vocab | MED | | |
| Crisis detection active | HIGH | | |
| **Comprehensiveness** | | | |
| Complete practice arc | HIGH | | |
| Enough inputs for meaningful AI | MED | | |
| Generates insight if applicable | MED | | |
| **Efficiency** | | | |
| Every step earns its place | HIGH | | |
| Appropriate total length | MED | | |
| Works without AI (graceful fallback) | MED | | |
| Draft persistence | LOW | | |
| **Impact** | | | |
| Specific capacity developed | HIGH | | |
| Not just insight porn | HIGH | | |
| Worth repeating | MED | | |
| Cross-practice connections | MED | | |

**Scoring:**
- 5: Exceptional — exemplar for other wizards
- 4: Strong — meets all standards
- 3: Adequate — functional but could improve
- 2: Weak — missing important elements
- 1: Failing — needs redesign

**Minimum to ship:** No criterion scored 1. No more than two scored 2. All HIGH-weight criteria scored 3+.

---

## Red Flags — Kill or Redesign

Stop and reconsider the wizard if:

- 🚩 You can't name the specific methodology it implements
- 🚩 It's primarily an AI showcase rather than a practice tool
- 🚩 The user spends more time reading AI output than doing the practice
- 🚩 It substantially overlaps with another wizard in the same module
- 🚩 The "integration" step is tacked on ("How did that feel?") rather than designed
- 🚩 It only works once — no longitudinal value
- 🚩 You wouldn't recommend it to a friend in a genuine developmental moment
- 🚩 It makes claims the evidence doesn't support
- 🚩 It avoids the uncomfortable core of the practice to keep users "comfortable"
- 🚩 Removing the AI would leave nothing meaningful

---

## Decision: Build, Merge, or Kill?

```
Does it have a distinct developmental function?
  NO  → Kill or merge into existing wizard
  YES ↓

Can you name the methodology and evidence level?
  NO  → Research first, then revisit
  YES ↓

Does an existing wizard already develop this capacity?
  YES → Can they be meaningfully differentiated?
    NO  → Merge
    YES → Proceed (document the differentiation)
  NO  ↓

Does it pass the "what changes?" test?
  NO  → Redesign until it does
  YES → Build it
```
```
