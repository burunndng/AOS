# Evidence-Based Feature Opportunities — AuraOS
_Generated: 2026-03-17_

---

## Rephrased Context

**Product**: AuraOS (AOS) — a mobile-first, self-guided Integral Life Practice (ILP) platform at auraos.space. Users move through 36 guided practice wizards spanning four modules: Body, Mind, Shadow, and Spirit. AI coaching (Merkaba Coach, AXIS synthesis) generates cross-modal insights. No human therapist, no clinical diagnosis, privacy-first (Supabase + localStorage fallback).

**Current KPIs**: Practice session completion, AXIS insight quality, Intelligence Hub cross-session connections, streak continuity, premium conversion, forum engagement.

**Known gaps** (from STATUS.md, LEARNINGS.md, EVIDENCE docs):
- No telemetry/analytics — outcome data does not exist yet.
- No push notification or adaptive reminder system.
- Insight-to-action bridge is absent: users receive synthesis but have no structured path to apply it.
- Shadow work has safety gates but no distress-titration protocol.
- Somatic signals (Body module) are not fed into cross-modal synthesis.
- No longitudinal developmental arc view.

---

## Step 1 — User Problems / Jobs to Be Done

### P1 — "I keep falling off the practice"
**Who**: Any AOS user post-onboarding.
**When/where**: Between sessions, especially after >3-day gap, when life gets busy.
**Measurable outcome**: Reduce median days-between-sessions from (unknown, no telemetry) → 3–4 days; increase 30-day retention.

### P2 — "I had a big insight — now what?"
**Who**: Users who complete AXIS synthesis or a Shadow wizard and receive a strong insight.
**When/where**: Immediately after wizard completion, and again 7–14 days later.
**Measurable outcome**: % of sessions resulting in a user-defined "committed action" (logged); action follow-through at next check-in.

### P3 — "Shadow work got too intense and I shut down"
**Who**: Users entering the Shadow module, especially those with elevated trauma history or who self-report emotional activation.
**When/where**: Mid-wizard, at ORIGIN or deep projection steps.
**Measurable outcome**: Reduce Shadow wizard abandonment rate; reduce escalation to crisis tool triggers.

### P4 — "My body and mind are saying different things — the AI doesn't see it"
**Who**: Users who regularly use both Body tools (Polyvagal, Bioenergetics, Somatic Toning) and Mind/Shadow wizards.
**When/where**: During AXIS synthesis when somatic cues are present but only textual/cognitive content is fed to the AI.
**Measurable outcome**: Intelligence Hub cross-modal connection rate; user-rated insight relevance.

### P5 — "I don't know what to work on next"
**Who**: Users with 3+ completed sessions, especially those who've finished a full module.
**When/where**: Dashboard/home screen, post-completion of a wizard arc.
**Measurable outcome**: Click-through on next-practice recommendation; breadth of module engagement (Body/Mind/Shadow/Spirit coverage).

### P6 — "I can't see how I've changed"
**Who**: Long-term users (2+ months of sessions).
**When/where**: Profile tab, journaling, during AXIS reflection.
**Measurable outcome**: % of returning users who view their own insight history; qualitative richness of self-report on growth.

### P7 — "I identified my relational pattern — but nothing changed"
**Who**: Users who completed RFM or RBW (Relational Blueprint Wizard).
**When/where**: Days/weeks after the relational move step; no structured follow-through exists.
**Measurable outcome**: % of RBW completers who log a follow-through outcome; rated quality of relational shift.

---

## Step 2 — Evidence Scan for Intervention Patterns

### E1 — Ecological Momentary Intervention (EMI) / Just-in-Time Adaptive Intervention (JITAI)
**Mechanism**: Context-sensitive prompts delivered at behaviorally-detected inflection points (e.g., day 3 of no practice) rather than fixed schedules. System adapts timing and message based on behavioral signal.
**Target population**: Adults in self-guided digital behavior change programs (mental health, fitness, mindfulness).
**Evidence**: Linardon et al. (2020) meta-analysis (k=66) found push notification–supported digital interventions significantly outperform no-notification controls on adherence (d=0.3–0.6). Nahum-Shani et al. (2018) JITAI framework is the gold standard for adaptive just-in-time delivery. Strongest signal for mindfulness and mood apps.

### E2 — Implementation Intentions (If-Then Planning)
**Mechanism**: User specifies *when*, *where*, and *how* they will act on an insight or initiate a practice (Gollwitzer, 1999). Closes the intention-action gap by pre-committing to a situational trigger.
**Target population**: Healthy adults and clinical samples across health behavior change.
**Evidence**: Meta-analysis of 94 studies (Gollwitzer & Sheeran, 2006) found large effect (d=0.65) on goal completion vs. goal intention alone. Effective for exercise, diet, and self-regulatory goals. Works in digital self-help contexts (Hendriksen et al., 2016).

### E3 — Window of Tolerance Titration (Trauma-Informed Pacing)
**Mechanism**: Pendulation between activation and resourcing — deliberately cycling between difficult material and stabilizing anchors (breath, body sensation, safe-place imagery) to prevent flood/freeze. From Somatic Experiencing (Levine) and Ogden's Sensorimotor Psychotherapy.
**Target population**: Adults processing emotionally difficult material without clinical oversight.
**Evidence**: Ogden et al. (2006) provide theoretical grounding; Briere & Scott (2014) trauma treatment guidelines recommend titration as standard practice. Digital adaptation evaluated in THIS WAY UP platform (Titov et al., 2011) — built-in pacing reduces dropout vs. unsupported self-help.

### E4 — Bottom-Up Somatic Processing in Insight Generation
**Mechanism**: Using body-state data (interoceptive cues, activation level, HRV proxy, somatic sensation reports) as *primary* input to meaning-making, rather than as secondary annotation on cognitive content. Grounds in Embodied Cognition (Shapiro, 2011) and Polyvagal Theory (Porges, 2011).
**Target population**: Adults in mind-body integrative practices.
**Evidence**: Moderate evidence from somatic experiencing studies (Payne et al., 2015); polyvagal-informed interventions show promise for anxiety and trauma (Dana, 2018). Direct integration into AI synthesis is novel — closest analog is biofeedback-augmented CBT (Schoenberg & David, 2014, Frontiers in Human Neuroscience).

### E5 — Narrative Re-Authoring (Longitudinal Meaning-Making)
**Mechanism**: User constructs a "preferred story" of their development by reviewing past experiences, externalizing problems, and identifying moments of strength/change. From White & Epston's Narrative Therapy (1990).
**Target population**: Adults seeking identity and developmental coherence.
**Evidence**: Systematic review (Lopes et al., 2014) found narrative therapy significantly reduces depression and anxiety vs. control. In digital format, life-review interventions show moderate effect for well-being (Pot et al., 2010). Key mechanism: disrupting dominant deficit narratives by surfacing "unique outcomes."

### E6 — Behavioral Experiments (Relational Pattern Testing)
**Mechanism**: User designs a low-stakes test of a relational assumption, executes it, and debriefs outcome against prediction. Core CBT/Schema Therapy technique (Young et al., 2003). Converts insight into behavioral evidence.
**Target population**: Adults with schema-driven relational patterns (caretaking, avoidance, etc.).
**Evidence**: Behavioral experiments are one of the most robust CBT components (McManus et al., 2012). Schema therapy RCT (Giesen-Bloo et al., 2006) showed strong outcomes for personality-level relational patterns. Digital adaptation in MoodGYM (Griffiths et al., 2004) is well-validated.

---

## Step 3 — Opportunity Statements

Ranked by **Impact × Feasibility** (I×F), where:
- Impact = breadth (how many users affected) × depth (how much it moves a KPI)
- Feasibility = existing infrastructure leverage × implementation complexity (lower complexity = higher feasibility)

---

### OPP-1 — Insight → Action Bridge ⭐ Priority 1
**Rank**: Impact HIGH × Feasibility HIGH = **Top priority**

> *How might we close the insight-to-action gap for users who complete AXIS and Shadow wizards — by adapting implementation intention scaffolding (if-then micro-planning) — within the self-guided, no-diagnosis constraint?*

**Evidence base**: E2 (Implementation Intentions, d=0.65, k=94 studies)
**Mechanism**: After synthesis is delivered, a single follow-on screen asks: "What is one thing you want to do differently? When will you do it? What might get in the way?" Stores the commitment alongside the insight in the Intelligence Hub. Optional 7-day check-in prompt surfaces the commitment again.
**Why ranked #1**: Addresses P2 (post-insight void) which affects *every* wizard completion. No new AI calls required. Leverages existing AXIS/Intelligence Hub storage. High leverage on retention. Low infra cost.
**Critical uncertainties**:
- Do users actually return and complete check-ins without push notifications?
- Does the added step reduce completion rate of the wizard itself (friction tax)?
- Validate: A/B test with vs. without action planning screen on 1 wizard first.

---

### OPP-2 — Shadow Work Safety Layer ⭐ Priority 2
**Rank**: Impact HIGH × Feasibility HIGH = **Tied for second**

> *How might we reduce mid-wizard dropout and distress escalation for emotionally activated Shadow module users — by adapting window-of-tolerance titration (pendulation, pacing gates) — within the self-guided constraint?*

**Evidence base**: E3 (Titration/Pacing; THIS WAY UP digital implementation)
**Mechanism**: Pre-ORIGIN check-in: "On a scale 0–10, how activated do you feel right now?" If ≥7, offer a Resourcing Pause (3-min somatic anchor from Body module) before continuing. During the ORIGIN step, insert a mid-step pendulation prompt ("Notice one sensation in your body right now — place a hand there"). Post-wizard, 5-minute integration step is mandatory, not optional.
**Why ranked #2**: Shadow module is the highest-risk, highest-dropout surface. Safety gates already partially exist (trauma disclaimers) — this extends them with evidence-based technique. Mostly prompt/gate engineering; no new services.
**Critical uncertainties**:
- Does distress rating interrupt immersive flow for users who aren't activated?
- What threshold triggers "Resourcing Pause" vs. crisis tool escalation?
- Validate: Shadow wizard abandonment rate before/after; crisis tool trigger rate.

---

### OPP-3 — Adaptive Practice Cadence ⭐ Priority 3
**Rank**: Impact HIGH × Feasibility MEDIUM

> *How might we maintain consistent practice cadence for self-guided ILP practitioners — by adapting ecological momentary intervention (behavior-triggered adaptive prompts) — within mobile-first, no-telemetry, privacy-first constraints?*

**Evidence base**: E1 (EMI/JITAI meta-analysis, d=0.3–0.6)
**Mechanism**: Instead of fixed-schedule reminders, derive behavioral signal from existing session timestamps (last session, streak status, module completion). Surface context-aware re-engagement prompts on the dashboard itself ("It's been 4 days — your last practice was Polyvagal Mapping. Your nervous system might be ready for the next step."). Phase 2 (if push notifications are enabled): adapt prompt *content* to where the user left off, not just a generic reminder.
**Why ranked #3**: Addresses the largest retention risk (P1 — falling off practice). Dashboard-only version is immediately feasible with no new infra. Push notification layer requires infra work (service worker, opt-in flow).
**Critical uncertainties**:
- No telemetry = no reliable data on lapse patterns — can we proxy from session timestamps alone?
- User perception: does "the app knows I haven't practiced" feel supportive or surveillant?
- Validate: Opt-in pilot with engaged users; qualitative feedback on prompt framing.

---

### OPP-4 — Somatic Signal → AXIS Synthesis Feed ⭐ Priority 4
**Rank**: Impact HIGH × Feasibility MEDIUM

> *How might we increase cross-modal insight depth for practitioners who use both Body tools and cognitive/shadow wizards — by adapting bottom-up somatic processing (somatic state as primary synthesis input) — within the AXIS architecture and AI cost constraints?*

**Evidence base**: E4 (Bottom-Up Processing; Polyvagal-Informed Synthesis; Biofeedback-Augmented CBT)
**Mechanism**: At the start of any wizard (or as a Body module session output), user completes a 90-second somatic check-in: activation level (0–10), primary body sensation (dropdown: tension/tightening/warmth/tingling/numbness/expansiveness), location (head/throat/chest/belly/hands/legs). This compact somatic brief (≤50 tokens) is prepended to the AXIS synthesis brief, and the prompt is extended to interpret somatic-cognitive congruence/incongruence.
**Why ranked #4**: Differentiates AOS from any purely cognitive digital tool. Aligns with polyvagal framework already referenced in the codebase. Somatic check-in adds <50 tokens to synthesis prompts (low AI cost impact). More complex than #1–3 because it requires new data capture and prompt re-engineering.
**Critical uncertainties**:
- Does user-reported somatic data have enough signal to improve synthesis quality, or is it noise?
- Somatic vocabulary is culturally and personally variable — validate dropdown options.
- Validate: Blind A/B on insight relevance rating (user rates: "Did this insight feel true to your whole experience?").

---

### OPP-5 — Longitudinal Development Arc ⭐ Priority 5
**Rank**: Impact MEDIUM × Feasibility MEDIUM

> *How might we increase meaning-making and long-term retention for practitioners with 2+ months of sessions — by adapting narrative re-authoring (surfacing a user's preferred story of growth from their insight history) — within Intelligence Hub data and privacy constraints?*

**Evidence base**: E5 (Narrative Therapy, Lopes et al. 2014; Digital Life Review, Pot et al. 2010)
**Mechanism**: A new "Your Arc" view in the Intelligence Hub or Profile tab. At 30-day intervals, AXIS synthesizes across all stored insights to identify: (a) a recurring theme that has *shifted*, (b) a strength that has emerged repeatedly, (c) a next developmental frontier. Framed as: "Looking across your practice, a story is emerging..." rather than a summary list.
**Why ranked #5**: Addresses P6 and reinforces long-term user identity with AOS. The raw data (integrated_insights table) already exists. However, multi-session synthesis is a new AXIS use case requiring prompt engineering and cost management.
**Critical uncertainties**:
- AI cost per arc synthesis if triggered for all users at 30 days — needs cost cap strategy.
- "Your Arc" narrative quality is highly dependent on insight volume and diversity — thin data produces thin narratives.
- Validate: Qualitative user interviews ("Does this feel like *your* story?") before scaling.

---

## Summary Table

| Rank | Opportunity | Problem | Evidence | Impact | Feasibility |
|------|-------------|---------|----------|--------|-------------|
| 1 | Insight → Action Bridge | P2 (post-insight void) | Implementation Intentions (k=94, d=0.65) | High | High |
| 2 | Shadow Work Safety Layer | P3 (mid-wizard dropout) | Window of Tolerance + THIS WAY UP | High | High |
| 3 | Adaptive Practice Cadence | P1 (falling off practice) | EMI/JITAI meta-analysis (d=0.3–0.6) | High | Medium |
| 4 | Somatic → AXIS Synthesis | P4 (cognitive-somatic split) | Bottom-Up Processing + Polyvagal | High | Medium |
| 5 | Longitudinal Development Arc | P6 (no growth visibility) | Narrative Re-Authoring + Life Review | Medium | Medium |

---

## Cross-Cutting Uncertainties

1. **No telemetry baseline**: Every opportunity is missing a pre-intervention baseline. Instrument *before* building: log session timestamps, wizard completion rates, and Intelligence Hub connection rates to localStorage/Supabase as the first priority.

2. **Single-user self-report validity**: All insight quality and somatic data are self-reported. Signal-to-noise ratio is unknown. Use multiple-question triangulation (not single slider) for anything that feeds AI synthesis.

3. **AI cost scaling**: OPP-3 through OPP-5 add AI calls or prompt length. Model proxy hard-cap is 4000 tokens. Ensure new calls use summarized briefs, not full conversation history.

4. **Shadow work harm without clinical backstop**: OPP-2 reduces risk but does not eliminate it. Any deep shadow feature should route emotional activation ≥8 to the existing crisis tools service before continuing.

---

## References

- Gollwitzer & Sheeran (2006). Implementation intentions and goal achievement: A meta-analysis. *Advances in Experimental Social Psychology*, 38, 69–119.
- Linardon et al. (2020). The efficacy of app-supported smartphone interventions for mental health problems. *World Psychiatry*, 19(3), 343–364.
- Nahum-Shani et al. (2018). Just-in-time adaptive interventions (JITAIs) in mobile health. *Annals of Behavioral Medicine*, 52(6), 446–462.
- Ogden, Minton & Pain (2006). *Trauma and the Body*. Norton.
- Porges (2011). *The Polyvagal Theory*. Norton.
- Shapiro (2011). *Embodied Cognition*. Routledge.
- White & Epston (1990). *Narrative Means to Therapeutic Ends*. Norton.
- Young, Klosko & Weishaar (2003). *Schema Therapy: A Practitioner's Guide*. Guilford.
- Lopes et al. (2014). Narrative therapy for adults: A systematic review. *Journal of Contextual Behavioral Science*, 3(3), 179–192.
- Giesen-Bloo et al. (2006). Outpatient psychotherapy for borderline personality disorder. *Archives of General Psychiatry*, 63(6), 649–658.
