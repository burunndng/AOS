# Security Review Report

**Scope:** Full codebase — `services/`, `api/`, `contexts/`, `components/`, `vite.config.ts`, `.env`, `package.json`
**Risk Level:** CRITICAL
**Date:** 2026-03-23
**Reviewer:** Security Reviewer Agent (oh-my-claudecode)

---

## Summary

- **Critical Issues:** 4
- **High Issues:** 3
- **Medium Issues:** 4
- **Low Issues:** 4

---

## STOP — Live Credentials Detected

The `.env` file contains **live, active credentials** present in the repository working tree. While `.env` is listed in `.gitignore` and does not appear in git history, the file exists on disk with production-grade secrets. If this repository is ever pushed, archived, or shared, all credentials below must be considered compromised and rotated immediately:

| Credential | File:Line | Value prefix |
|---|---|---|
| OpenRouter API key | `.env:16` | `sk-or-v1-699ce...` |
| Supabase service_role JWT | `.env:11` | `eyJ...role":"service_role"...` |
| Supabase anon JWT | `.env:10` | `eyJ...role":"anon"...` |
| DeepInfra API key | `.env:29` | `kgEN2D1NCL...` |
| Google Gemini API key | `.env:50-51` | `AIzaSyDads_...` |
| Stripe secret key (test) | `.env:57` | `sk_test_51T4...` |
| Internal API shared secret | `.env:53-54` | `88919a38...` |

**Action required before any further work:** Rotate all of the above credentials now.

---

## Critical Issues (Fix Immediately)

### CRITICAL 1 — OpenRouter API Key Baked Into Client Bundle
- **File:** `vite.config.ts:13-14`, `.env:16`
- **Description:** `vite.config.ts` reads `OPENROUTER_API_KEY` from the environment and the `.env` file defines `VITE_OPENROUTER_API_KEY` (the `VITE_` prefix causes Vite to embed it into the browser bundle at build time). Any user who opens DevTools or downloads the built JS receives the live `sk-or-v1-*` OpenRouter key as a string literal.
- **Fix:** Remove `VITE_OPENROUTER_API_KEY` from `.env` entirely. Only `OPENROUTER_API_KEY` (no VITE_ prefix) should exist, set only in the Vercel dashboard encrypted environment variable store.
- **OWASP:** A02:2021 — Cryptographic Failures

```diff
- VITE_OPENROUTER_API_KEY=sk-or-v1-...   # REMOVE
+ OPENROUTER_API_KEY=sk-or-v1-...        # Server-only, Vercel dashboard only
```

---

### CRITICAL 2 — Gemini API Key Injected Into Production Bundle via vite.config.ts

- **File:** `vite.config.ts:143-144`, `.env:50-51`
- **Description:** The build config explicitly inlines the Gemini API key into every JS bundle via the `define` block: `'process.env.GEMINI_API_KEY': JSON.stringify(geminiApiKey)`. The key `AIzaSyDads_LQrYbcAhptDOWqHt6akR_lpHmg60` becomes a string literal in the distributed JavaScript. The key also appears **twice** on consecutive lines in `.env`, indicating an accidental double-paste.
- **Fix:** Remove the `define` block from `vite.config.ts`. Route any remaining Gemini calls through a server-side proxy. Remove `VITE_GEMINI_API_KEY` from `.env`.
- **OWASP:** A02:2021 — Cryptographic Failures

```diff
// vite.config.ts — REMOVE the entire define block:
- define: {
-   'process.env.API_KEY': JSON.stringify(geminiApiKey),
-   'process.env.GEMINI_API_KEY': JSON.stringify(geminiApiKey),
- },
```

---

### CRITICAL 3 — Stripe Webhook Accepts Unsigned Events When Secret Is Empty

- **File:** `api/stripe-webhook.ts:23-29`
- **Description:** When `STRIPE_WEBHOOK_SECRET` is not set (it is currently an empty string in `.env:60`), the handler skips signature verification and treats the raw POST body as a trusted Stripe event. An attacker can send a crafted `checkout.session.completed` payload with any `userId` in `metadata` to upgrade any account to `pro` for free.

```typescript
// BAD — current code
if (webhookSecret && sig) {
  event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
} else {
  event = req.body as Stripe.Event; // trusts unverified attacker-controlled input
}
```

- **Fix:** Treat a missing webhook secret as a hard failure, not a dev shortcut.
- **OWASP:** A01:2021 — Broken Access Control

```typescript
// GOOD
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
if (!webhookSecret) {
  console.error('[stripe-webhook] STRIPE_WEBHOOK_SECRET not configured');
  return res.status(500).json({ error: 'Server configuration error' });
}
if (!sig) return res.status(400).json({ error: 'Missing stripe-signature header' });
event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
```

---

### CRITICAL 4 — Supabase service_role Key in .env Bypasses All RLS

- **File:** `.env:11`
- **Description:** `SUPABASE_SERVICE_KEY` is a `service_role` JWT (the decoded payload contains `"role":"service_role"`). This key bypasses every Row Level Security policy on the entire database, granting unrestricted read/write/delete access to all tables. It is present on disk in `.env`. If this file is ever included in a build artifact, log output, error report, or accidental git commit, all user data is fully exposed with no access controls.
- **Fix:** Rotate immediately. Store only in Vercel's encrypted environment variable store. Never use the `VITE_` prefix for this key. Audit CI/CD build logs for accidental capture.
- **OWASP:** A02:2021 — Cryptographic Failures

---

## High Issues

### HIGH 1 — In-Memory Rate Limiter Is Ineffective on Serverless

- **File:** `api/openrouter-proxy.ts:27-45`, `api/deepinfra-proxy.ts:17-30`
- **Description:** Both proxy functions rate-limit using a module-level `Map`. Vercel serverless functions are stateless — each cold start or concurrent instance creates a fresh map. An attacker making parallel requests across instances faces no effective limit. The code comment acknowledges this. The result is that OpenRouter and DeepInfra API quotas can be exhausted, causing denial of service and unexpected cost.
- **Fix:** Replace with a distributed rate limit store (Vercel KV / Upstash Redis).
- **OWASP:** A05:2021 — Security Misconfiguration

```typescript
// GOOD — distributed rate limiting with Vercel KV
import { kv } from '@vercel/kv';
async function checkRateLimit(ip: string): Promise<boolean> {
  const key = `rate:${ip}`;
  const count = await kv.incr(key);
  if (count === 1) await kv.expire(key, 60);
  return count <= MAX_REQUESTS_PER_MINUTE;
}
```

---

### HIGH 2 — Admin Service Functions Lack Server-Side Authorization

- **File:** `services/adminService.ts:4-16`, `services/adminService.ts:42-68`
- **Description:** `fetchAllUsers()`, `fetchAppStats()`, and `updateUserSubscription()` execute database queries directly with no check that the calling user is an admin. Any authenticated user who calls these functions can enumerate all user profiles (IDs, display names, preferences, subscription tiers, admin flags) and modify subscription tiers. The only safeguard is Supabase RLS — if that policy is missing or misconfigured for any table, the data is fully exposed. The correct pattern exists in `updateBotConfigInDB` but is not applied consistently.
- **Fix:** Apply the admin guard uniformly to all admin-privileged functions.
- **OWASP:** A01:2021 — Broken Access Control

```typescript
// GOOD — add to the top of every admin function
const { data: { user } } = await supabase.auth.getUser();
if (!user) return [];
const { data: profile } = await supabase
  .from('user_profiles').select('is_admin').eq('id', user.id).single();
if (!profile?.is_admin) {
  console.warn('[adminService] caller is not admin');
  return [];
}
```

---

### HIGH 3 — CORS Origin Validation Is a No-Op

- **File:** `api/openrouter-proxy.ts:115-122`
- **Description:** The `setCorsHeaders` helper reads the request origin but both branches of the conditional assign the same value. The validation never rejects any origin.

```typescript
// BAD — current code, both branches are identical
const corsOrigin = origin === allowedOrigin ? allowedOrigin : allowedOrigin;
```

This means `Access-Control-Allow-Origin` is always set to `https://auraos.space`. Browsers will not send credentialed cross-origin requests to other origins, but it means the CORS code provides no actual protection — it is security theater. The `deepinfra-proxy.ts` additionally allows any `*.vercel.app` subdomain, which includes all preview deployments.

- **Fix:** Only set the header when the origin matches the allowlist; omit it otherwise.
- **OWASP:** A05:2021 — Security Misconfiguration

```typescript
// GOOD
function setCorsHeaders(res: VercelResponse, origin?: string): void {
  const allowed = new Set(['https://auraos.space']);
  if (origin && allowed.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}
```

---

## Medium Issues

### MEDIUM 1 — Full Error Objects Returned to Client in 500 Responses

- **File:** `api/openrouter-proxy.ts:243-247`, `api/deepinfra-proxy.ts:119`, `api/deepinfra-proxy.ts:175`
- **Description:** Caught exceptions are serialized as `details: String(err)` and returned in HTTP responses. Node.js error messages can contain internal file paths, dependency versions, or upstream API error details that assist attackers in fingerprinting the environment.
- **Fix:** Log full errors server-side; return only a generic message to clients.
- **OWASP:** A05:2021 — Security Misconfiguration

```typescript
// BAD
return res.status(500).json({ error: 'Internal Server Error', details: String(err) });

// GOOD
console.error('[proxy] Unexpected error:', err);
return res.status(500).json({ error: 'Internal Server Error' });
```

---

### MEDIUM 2 — DeepInfra TTS/STT Proxy Has No Authentication Requirement

- **File:** `api/deepinfra-proxy.ts:37-48`
- **Description:** The DeepInfra proxy accepts any POST request without verifying a Supabase session token. Any unauthenticated user can send arbitrary text (up to 5,000 characters) or audio data and consume the DeepInfra API quota. The `forum-bot.ts` proxy correctly validates auth tokens — this proxy should do the same.
- **Fix:** Add Supabase JWT verification before processing requests.
- **OWASP:** A01:2021 — Broken Access Control

```typescript
// GOOD — add after rate limit check
const authHeader = req.headers.authorization;
const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
if (!token) return res.status(401).json({ error: 'Unauthorized' });
const anonClient = createClient(supabaseUrl!, anonKey!);
const { data: { user }, error } = await anonClient.auth.getUser(token);
if (error || !user) return res.status(401).json({ error: 'Unauthorized' });
```

---

### MEDIUM 3 — Legacy process.env API Key References in Browser Service Files

- **File:** `services/insightPracticeMapService.ts:458`, `services/bigMindService.ts:464`, `services/flabbergasterChatService.ts:326`, `services/bioenergeneticsChatbotService.ts:85`
- **Description:** Browser-compiled service files reference `process.env.OPENROUTER_API_KEY`, `process.env.GROK_API_KEY`, and `process.env.API_KEY` as guard conditions. While these appear dormant, they are latent risk: if a developer adds a matching `VITE_` variable to `.env` to make them resolve, the key would be used client-side. Vite replaces `process.env` references at build time using the `define` block, which already injects the Gemini key (see Critical 2).
- **Fix:** Remove all `process.env.*_API_KEY` guard conditions from browser-compiled service files. Use a proxy health-check endpoint if an availability guard is needed.
- **OWASP:** A02:2021 — Cryptographic Failures

---

### MEDIUM 4 — Any Authenticated User Can Trigger Forum Bot Posts

- **File:** `api/forum-bot.ts:40-57`
- **Description:** The endpoint verifies any valid Supabase JWT, then immediately uses the `service_role` client to create threads or post replies as the bot account. There is no admin check. Any standard user with a session token can POST to `/api/forum-bot` and cause the AI bot to publish content, enabling forum spam or identity manipulation.
- **Fix:** Add an admin role check after the user auth verification, or gate access with the `INTERNAL_API_KEY` header.
- **OWASP:** A01:2021 — Broken Access Control

```typescript
// GOOD — add after user verification
const { data: profile } = await anonClient
  .from('user_profiles').select('is_admin').eq('id', user.id).single();
if (!profile?.is_admin) return res.status(403).json({ error: 'Forbidden' });
```

---

## Low Issues

### LOW 1 — Sensitive Psychological Data in localStorage Without Encryption

- **File:** `services/` (AI Coach, DBT diary, wizard drafts — multiple files)
- **Description:** AI Coach conversation history, DBT diary entries, and wizard session drafts are stored in `localStorage` under `aura-*` keys. This data includes personal mental health disclosures and potentially crisis-level content. Any same-origin JavaScript (including injected scripts from an XSS vulnerability) and browser extensions with broad permissions can read all of it.
- **Fix:** For highest-sensitivity data (AI coach sessions, crisis content), consider encrypting values using the Web Crypto API with a key derived from the user's Supabase session token. At minimum, document the data residency tradeoff.
- **OWASP:** A02:2021 — Cryptographic Failures

---

### LOW 2 — Verbose Console Logging in Production

- **File:** `contexts/AuthContext.tsx:83`, `services/adminService.ts` (multiple), `services/forumService.ts` (multiple)
- **Description:** `console.error` and `console.log` calls throughout production code log user IDs, email addresses, and full error objects. In browsers these are visible in DevTools and may be captured by user-installed browser extension telemetry.
- **Fix:** Route all logging through a centralized logger that redacts PII and is disabled in production builds.
- **OWASP:** A09:2021 — Security Logging and Monitoring Failures

---

### LOW 3 — Direct innerHTML Clearing in Visualization Component

- **File:** `components/visualizations/SpiralDynamicsVisualization.tsx:645`
- **Description:** `mountRef.current.innerHTML = ""` clears a D3 container. No user-controlled input is involved, so there is no current XSS risk. However, direct `innerHTML` assignment is a dangerous pattern that can become a vulnerability if the assigned value is later changed to include dynamic content.
- **Fix:** Use safe DOM clearing: `while (el.firstChild) el.removeChild(el.firstChild)`
- **OWASP:** A03:2021 — Injection (XSS)

---

### LOW 4 — Commented-Out Clerk Secret Key in .env

- **File:** `.env:35-36`
- **Description:** A commented-out Clerk secret key (`sk_test_DblrHqUQcOUtQ5ZUJATUWLMR6NJbBSIRWwgnPhYTj9`) and publishable key are present in `.env`. Commented-out credentials in config files are frequently missed during secret rotation audits and can be uncommented accidentally.
- **Fix:** Remove all commented-out credentials from `.env`. Store unused credentials in a secret vault.
- **OWASP:** A02:2021 — Cryptographic Failures

---

## Dependency Audit

`npm audit` was not run (read-only constraint). Manual review of `package.json` found current versions with no immediately apparent critical CVEs. Key notes:

| Package | Version | Note |
|---|---|---|
| `@supabase/supabase-js` | `^2.90.0` | Current |
| `stripe` | `^20.4.0` | Current |
| `vite` | `^6.2.0` | Verify patch releases for build-time issues |
| `dompurify` | `^3.3.2` | Current — XSS sanitization used correctly |
| `react` | `^19.2.0` | Current |
| `openai` | `^6.8.1` | Present in deps — verify no direct browser API key usage |

**Recommendation:** Add `npm audit --audit-level=high` to CI and block merges on high/critical findings.

---

## Positive Security Controls Observed

- DOMPurify.sanitize() is applied before all dynamic HTML rendering (`components/modals/PracticeExplanationModal.tsx:65`).
- The OpenRouter proxy validates all incoming requests with a Zod schema before processing.
- The OpenRouter proxy enforces a model allowlist preventing clients from routing to unauthorized or expensive models.
- The OpenRouter proxy enforces a 32,000-character prompt length guard.
- The OpenRouter proxy enforces a 4,000-token `max_tokens` ceiling.
- The proxy architecture itself is sound — AI API keys are kept server-side and not used directly from browser code.
- The forum-bot endpoint validates Supabase JWT tokens before processing.
- `supabase.auth.getUser()` is used (preferred over the less-secure `getSession()`) for identity verification in `AuthContext.tsx`.
- The admin guard pattern in `updateBotConfigInDB` (service-layer admin check in addition to RLS) is the correct approach — it just needs to be applied consistently.

---

## Security Checklist

- [x] Secrets scan completed
- [ ] No hardcoded secrets — **FAILED**: live credentials in `.env` (OpenRouter, Supabase service_role, Gemini, DeepInfra, Stripe, Clerk)
- [ ] VITE_ prefix not used for server-side secrets — **FAILED**: `VITE_OPENROUTER_API_KEY`, `VITE_GEMINI_API_KEY`
- [ ] API keys not baked into bundle — **FAILED**: `vite.config.ts` define block injects Gemini key
- [ ] Stripe webhook signature always verified — **FAILED**: fallthrough when secret is empty
- [x] AI API keys proxied server-side (proxy architecture is correct)
- [x] All proxy inputs validated with Zod schemas
- [x] Model allowlist enforced at proxy
- [x] HTML sanitization applied before dynamic rendering
- [ ] Rate limiting is distributed (not per-instance in-memory) — **FAILED**
- [ ] Admin functions have server-side authorization — **FAILED**: fetchAllUsers/fetchAppStats have no caller check
- [ ] CORS origin check is functional — **FAILED**: ternary always resolves to same value
- [ ] DeepInfra proxy requires authentication — **FAILED**
- [ ] Forum bot restricted to admins — **FAILED**: any authenticated user can trigger
- [x] Git history checked for committed secrets — none found
- [x] Dependency versions reviewed — no critical CVEs identified
