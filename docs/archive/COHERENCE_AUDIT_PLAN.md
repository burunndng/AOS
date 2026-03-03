# Coherence Audit Wizard — Implementation Plan

> Source: ILP-focused ideation AI (read CLAUDE.md only, not the actual codebase)
> Status: PLAN ONLY — no code written. Claude Code explore agents ran but session hit limit before implementation.

## What the Explore Agents Already Investigated

1. Chatbot wizard patterns — examined RelationalPatternChatbot.tsx
2. wizard_sessions schema + RLS policies in Supabase

## Corrections Needed

The explore agents found "several corrections" but the session died before listing them.
The ideation AI assumed DB fields and service patterns it never verified.

### VERIFY BEFORE WRITING ANY CODE

- [ ] Does `wizard_sessions` have `completion_status`? What values?
- [ ] Does `wizard_sessions` have `wizard_type`? Or different field name?
- [ ] Can users read own `wizard_sessions` client-side? (RLS check)
- [ ] How does `RelationalPatternChatbot.tsx` actually structure multi-turn chat?
- [ ] How does `insightGenerator.ts` dispatch by wizard type?
- [ ] Can `IntegratedInsight` accept a new `loyaltyObject` field? (types.ts is protected — ask first)

## Core Concept

Values coherence audit. Stress-tests espoused vs operative values.
Key reframe: "You are not hypocritical. You are loyal. The question is whether what you're loyal to still deserves it."
Uses behavioral data (session history) as ground truth the user can't reframe away.

## The Full Ideation Spec

(The Claude Code session log contains the complete spec — system prompt, Zod schema, static fallback, service layer, insight generation, and route addition. Re-read it from the session or paste it here.)

## Next Session

1. `bd create "Implement Coherence Audit Wizard"`
2. Verify the checklist above FIRST
3. Read RelationalPatternChatbot.tsx to confirm chatbot pattern
4. Then implement, adapting the ideation spec to match actual codebase patterns
