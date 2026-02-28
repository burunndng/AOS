---
name: ai-integration-patterns
description: Guidelines for implementing AI features, prompt engineering, and utilizing the Intelligence Hub in AOS.
---

# AI Integration & Prompt Engineering

This skill details how to integrate Large Language Models (LLMs), write effective prompts, and interact with the AOS Intelligence Hub.

## When to Use This Skill

- Modifying or creating AI prompts for wizards
- Adding new Zod schemas for AI structured output
- Working with the `intelligenceHub.ts` or `aiService.ts`
- Integrating new AI features

## Core Architecture

AOS uses a resilient, client-side LLM architecture calling out to OpenRouter.

### Key Components

- **Model Chain:** Grok 4.1 Fast (Primary) -> Qwen 3 30B (Fallback) -> Static Fallback.
- **Core Function:** All AI JSON generations must use `callGrokThenAIJson()`.
- **Intelligence Hub:** Processes Wizard outputs (IntegratedInsights) and synthesizes cross-wizard patterns via a Web Worker.

**Critical constraints:**
- **No direct API calls from components:** Always use `services/ai/aiCore.ts` or `services/aiService.ts`.
- **JSON Structure:** The LLM output MUST perfectly match the Zod schema defined in `services/ai/wizardSchemas.ts`.

## Protected Files (Ask Before Modifying)

- `services/intelligenceHub.ts`: The AI orchestration brain. Changes ripple everywhere.
- `services/aiService.ts`: Central AI export hub.
- `services/ai/wizardSchemas.ts`: Single source of truth for all Zod schemas.

## Domain-Specific Patterns

### AI Prompt Engineering for JSON

```typescript
// Good example: Concrete values and clear constraints
export const MY_WIZARD_PROMPT = `
Analyze the user's input: {{input}}

Return a JSON object matching this structure:
{
  "bodyScore": 0.65,
  "detectedPattern": "Avoidance of physical sensation",
  "totalWeeklyMinutes": 115
}

Note: For "avoidancePattern", provide a clear string or omit if none exists.

CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):
`;

// Bad example: Abstract types
export const BAD_PROMPT = `
Return JSON like this:
{
  "bodyScore": 0.0-1.0, // Model will return literal "0.0-1.0"
  "detectedPattern": string, // Model will return "string"
  "totalWeeklyMinutes": number // Model will return "number"
}
`;
```

### Adding a New Zod Schema

If a Wizard needs structured AI output, you must:
1. Define the Zod schema in `services/ai/wizardSchemas.ts`.
2. Export the inferred TypeScript type from the same file.
3. Provide a static fallback object in the Wizard (to guarantee no crashes if LLMs fail).
4. Never redefine the schema locally inside the Wizard component file.

## Known Gotchas & Debugging

### Gotcha 1: Unused Prompts in Constants
**Problem**: Editing a prompt string in a constants file, but the wizard actually uses an inline string or a different variable.
**Solution**: Always `grep` the codebase to verify where and how the prompt variable is actually imported and executed before modifying it.

### Gotcha 2: ZodError on Every Call
**Problem**: The model returns JSON, but it throws a Zod validation error.
**Solution**: Ensure field names in the prompt's example JSON *exactly* match the Zod schema keys. Ensure you used concrete example values (like `0.65`) instead of types (like `number`).

### Gotcha 3: Markdown in JSON Response
**Problem**: The model wraps the JSON in `json ... `.
**Solution**: Always ensure the prompt ends with `CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):`. The `callGrokThenAIJson` function attempts to strip markdown, but preventing it is better.

## Decision Authority

| Just Do It | Ask First |
|-----------|-----------|
| Fix typos in prompts, update concrete example values | Modify `callGrokThenAIJson` logic, change model fallback chains, modify `intelligenceHub.ts` |

## Quick Reference Checklist

- [ ] Does the prompt use concrete examples (e.g., `42`, not `number`)?
- [ ] Does the prompt end with the `CRITICAL: Respond with ONLY valid JSON` instruction?
- [ ] Are Zod schemas located exclusively in `services/ai/wizardSchemas.ts`?
- [ ] Did you verify the prompt variable is actually imported and used by the target Wizard?
