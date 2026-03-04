# Structural Integrity

## Build
- Status: ✅ SUCCESS (12.31s)
- Output: ~3.5MB (140+ chunks)
- Warnings: 1 chunk > 1500KB (index-CJ7BncOe.js at 1,783KB)

## Tests
- Status: ❌ FAILED
- Stats: 34 failed, 395 passed
- Major failures:
  - `TypeError: Cannot read properties of undefined (reading 'matches')` in useReducedMotion.ts
  - `Error: useToast must be used within a ToastProvider` - many wizard smoke tests
  - Kegan mock exports missing in tests/components/KeganAssessmentWizard.fixes.test.tsx

## Type Check
- Status: ❌ FAILED
- Total Errors: 42 errors in 25 files

Key errors:
| File | Error |
|------|-------|
| api/stripe-*.ts (4 files) | Stripe API version mismatch ('2026-01-28.clover' vs '2026-02-25.clover') |
| contexts/AuthContext.tsx | is_admin column missing |
| services/aiService.original.ts | Missing exports (RelationshipContext, RelationshipType) |
| services/aiService.ts | Missing getOpenRouterClient export |
| IntegralPracticeDesignerWizard.tsx | Zod usage wrong arguments |
| services/audioWorklet.ts | AudioWorkletProcessor not found |
| hooks/wizards/useWizardHandlers.ts | Missing type properties |

## Environment Variables
| Variable | Documented? | Status |
|----------|-------------|--------|
| VITE_SUPABASE_URL | ✅ | ✅ |
| VITE_SUPABASE_ANON_KEY | ✅ | ✅ |
| VITE_OPENROUTER_API_KEY | ✅ | ✅ |
| VITE_GEMINI_API_KEY | ✅ | ✅ |
| STRIPE_PRO_PRICE_ID | ✅ | ❌ Empty |
| STRIPE_WEBHOOK_SECRET | ✅ | ❌ Empty |

## Verdict
Build passes. Tests need fixes (ToastProvider, matchMedia mock, Kegan exports). Type errors need triage (some high priority).