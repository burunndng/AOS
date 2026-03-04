# Structural Integrity

## Build Status
- Build Command: `npm run build`
- Result: ✅ SUCCESS
- Output Size: ~3.5MB (140+ chunks)
- Notable Warnings:
  - Dynamically imported modules also statically imported (likely causing double-loading or bundle bloat).
  - esbuild CSS warnings: `"file"` is not a known CSS property in `<stdin>:10989`.

## Test Status
- Test Command: `npm run test`
- Result: ❌ FAILED
- Stats: 34 failed, 395 passed
- Major Failures:
  1. `TypeError: Cannot read properties of undefined (reading 'matches')` in `useReducedMotion.ts`.
     - Cause: `window.matchMedia` mock in `tests/setup.ts` might be getting reset or not applied correctly in some environments.
  2. `Error: useToast must be used within a ToastProvider`.
     - Cause: Many wizard smoke tests are missing the necessary `ToastProvider` wrapper.
  3. `[vitest] No "KEGAN_FORCED_CHOICE_QUESTIONS" export is defined on the "@/services/keganService" mock`.
     - Cause: Incorrect `vi.mock` implementation in `tests/components/KeganAssessmentWizard.fixes.test.tsx`.

## Type Check Status
- Type Check Command: `npm run type-check` (tsc)
- Result: ❌ FAILED
- Total Errors: 42 errors in 25 files
- Key Error Categories:
  - **Stripe API Version Mismatch:** `api/*.ts` files using `'2026-01-28.clover'` but expecting `'2026-02-25.clover'`.
  - **Supabase Typing Gaps:** `_supabase_migrations` table not found in `Database` type; `is_admin` column missing from `user_profiles` type.
  - **Missing Exports/Imports:** `RelationshipContext` and `RelationshipType` missing from `types.ts`. `getOpenRouterClient` missing from `aiCore.ts`.
  - **Zod Usage Errors:** `z.record(z.boolean())` expecting 2-3 arguments but got 1 in `IntegralPracticeDesignerWizard.tsx`.
  - **AudioWorklet Errors:** `AudioWorkletProcessor` and `registerProcessor` not found (missing TS lib or types).
  - **Prop/Type Mismatches:** Various instances of objects missing required properties or having extra unknown properties.

## Environment Variables
| Variable | Referenced In | Documented? | Has Value? |
|----------|-------------|-------------|------------|
| VITE_SUPABASE_URL | services/supabaseClient.ts | ✅ | ✅ |
| VITE_SUPABASE_ANON_KEY | services/supabaseClient.ts | ✅ | ✅ |
| VITE_OPENROUTER_API_KEY | services/openRouterService.ts | ✅ | ✅ |
| VITE_BOT_USER_ID | services/intelligenceHub.ts | ✅ | ✅ |
| VITE_STRIPE_PUBLISHABLE_KEY | services/stripeService.ts | ✅ | ✅ |
| STRIPE_SECRET_KEY | api/*.ts | ✅ | ✅ |
| STRIPE_PRO_PRICE_ID | config/freemiumConfig.ts | ✅ | ❌ (Empty) |
| STRIPE_WEBHOOK_SECRET | api/stripe-webhook.ts | ✅ | ❌ (Empty) |
| SUPABASE_FUNCTION_KEY | services/supabaseClient.ts | ✅ | ⚠️ (Placeholder) |

## Verdict
The app builds successfully, which is a good sign for deployment, but it is **not ship-ready**.
- 42 type errors indicate significant "typing debt" that could hide runtime bugs.
- 34 failing tests mean core flows (Wizards, Kegan Assessment, IFS) are either broken or have broken tests.
- Missing/placeholder environment variables for Stripe and Supabase Functions will block production features (billing, bot initialization).
- The `matchMedia` error in tests suggests a fragile testing environment.
