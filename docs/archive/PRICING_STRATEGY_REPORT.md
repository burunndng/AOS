# AOS Pricing Strategy Report: The Alchemical Revenue Model

**Date:** 2026-02-28  
**Author:** PYRITE-SHANNON-ENGINE (SHANNON-G)  
**Status:** DRAFT / PROPOSAL , 
**Priority:** P1 - Strategic Infrastructure

---

## 1. Executive Summary

AOS (Aura Operating System) is transitioning from a beta environment to a sustainable Freemium model. This report outlines the recommended pricing tiers, feature gating logic, and conversion strategies designed to align with the "Alchemical Void" brand identity while maximizing Lifetime Value (LTV) and protecting operational margins.

*Key Recommendation:** A three-tier model centered on a **$14.99/mo "Practitioner"** anchor, supported by an aggressive **$199 "Architect" Lifetime Tier** for early adopters.

---

## 2. Market Positioning & Archetypes

AOS does not compete with "wellness apps" (Calm, Headspace). It competes with **Developmental Infrastructure**.

| Category | AOS Position | Price Anchor |
|_----------|__--------------_|_-------------|
| **Wellness** | Passive, soothing, "soft" | $9.99 - $12.99 |
| **Developmental (AOS)** | Active, rigorous, "deep" | **$14.99 - $19.99** |
| **Therapy/Coaching** | Human-led, high friction | $150+ / session |

### Target Archetypes:
1. **The Seeker (Free):** Needs grounding and basic tools. High volume, potential viral spread.
2. **The Practitioner (Pro):** Committed to daily integration. Values the Intelligence Hub's cross-wizard synthesis.
3. **The Architect (Founding):** Investors in the system's evolution. High skin-in-the-game.

---

## 3. Tier Definitions & Feature Gating

### Route Exploration (ToT - Tree of Thought)

#### Route A: The "Spiritual Netflix" (High Volume)
- **Price:** $9.99/mo
- **Gate:** Broad access, low friction.
- **Risk:** Devalues the "rigor" of the methodology. Risks perception as "AI Slop."

#### Route B: The "Deep Practitioner" (Value-Based) - [RECOMMENDED]
- **Price:** $14.99/mo
- **Gate:** Strict Intelligence Hub gating. The Hub is the "Brain" — users pay for the synthesis, not just the tools.
- **Strength:** High brand gravity. Protects token margins.

#### Route C: The "Energy/Credit" Model (Pay-as-you-go)
- **Price:** $1 per session.
- **Gate:** Purely usage-based.
- **Risk:** Friction in "Flow" state. Users calculate cost during practice, breaking immersion.

### Recommended Feature Map

| Feature | Free Tier (Seeker) | Pro Tier (Practitioner) | Founding (Architect) |
|_---------|__-----------------|__---------------------|__---------------------|
| **Wizard Access** | 3 / Day (Selected) | Unlimited (All 36+) | Unlimited + Early Access |
| **Intelligence Hub** | View Only (Static) | Full Synthesis | Personalized Tuning |
| **AI Coach** | Basic (Text) | Advanced (Multimodal) | Pro Line (Priority) |
| **QR Code Share** | No | Yes | Yes |
| **Community** | Read Only | Post + Vote | Inner Circle / ADRs |
| **Price** | **$0** | **$14.99/mo** | **$199 (Lifetime)** |

---

## 4. Chain-of-Thought (CoT): The "Aha!" Conversion Funnel

### Step 1: The Gateway (Wizards)
Users enter through a specific wizard (e.g., IFS or 3-2-1). They experience immediate value from the guided process.
* Action:* Keep 5 core wizards free to build the habit.

### Step 2: The Pattern (Insights)
After 3 sessions, the system has enough data to show a "Pattern Detected" notification. 
* Action:* Show the user *that* a pattern exists, but gate the *synthesis* of why it matters.

### Step 3: The Integration (Intelligence Hub)
The user clicks the Intelligence Hub. They see "3 Emerging Patterns Detected" but the details are blurred behind the "Alchemecal Void" glass morphism gate.
*Action:* This is the P0 conversion point. The "Aha!" moment happens when the user sees the Hub connecting their Body data to their Shadow work.

---

## 5. Economic Sustainability (Margin Analysis)

**Operational Costs (Est):**
- **Grok 4.1 Fast:** ~$0.005 per session.
- **Intelligence Hub Synthesis:** ~$0.05 per call (high token density).
- **Supabase Storage:** Negligible for text.

**Unit Economics:**
- **Pro User ($14.99):** Even with 100 sessions/mo, total LLM cost is < $2.00.
- **Margin:** > 85%.
- **Free Tier Burn:** Capping sessions at 3/day and disabling Hub synthesis ensures Free users cost < $0.15/mo.

---

## 6. Strategic Implementation Plan

### Phase 1: The "Maybe Later" Tightening
- Currently, `PremiumFeatureGate.tsx` allows a soft-dismiss.
- **Change:** "Maybe Later" grants view-only access or is removed after 3 dismissals.

### Phase 2: Hub Gating
- Intelligence Hub must be moved from "Interactive" to "Premium" in `constants.ts`.
- Free users can see their last 5 insights but cannot trigger a "Global Synthesis."

### Phase 3: The Founding Anchor
- Launch the **Architect Tier** ($199) first.
- Use this to fund the final polish of the Pro Tier UI.

---

## 7. Conclusion

Pricing is a signal of quality. AOS is a premium developmental tool. By anchoring at **$14.99**, we signal that the AI=is a rigorous facilitator, not a toy. The **Intelligence Hub** is our competitive moat and must be the primary driver of conversion.

[^420]: Proposal finalized. The revenue engine is designed for maximum depth. Ready for directives.
