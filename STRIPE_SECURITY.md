# Stripe Security — Never Leaks Secrets

## ✅ Security Architecture

### Secret Keys Are NEVER Exposed

**Server-Side Only (Vercel Functions):**
```
✅ STRIPE_SECRET_KEY (sk_test_/sk_live_)
✅ STRIPE_WEBHOOK_SECRET (whsec_)
✅ SUPABASE_SERVICE_ROLE_KEY
```

These environment variables:
- Exist ONLY on Vercel (never in `.env.local` or GitHub)
- Are used by `/api/stripe-*` endpoints
- Never appear in browser network requests
- Never sent to frontend JavaScript

**Browser-Safe Only (Vercel Env + `.env.local`):**
```
✅ VITE_STRIPE_PUBLISHABLE_KEY (pk_test_/pk_live_)
✅ VITE_SUPABASE_ANON_KEY
✅ VITE_APP_URL
```

These can be in `.env.local` because:
- Publishable key is **meant to be public** (Stripe design)
- Supabase anon key is RLS-scoped (Supabase design)
- Both are safe to expose; secrets are NOT

### Git Protection

**`.gitignore` blocks:**
```
✅ .env (all env files)
✅ .env.local (your local secrets)
✅ .env.*.local (any variant)
```

**Grep verification (done):**
```bash
grep -r "sk_test\|sk_live\|WEBHOOK_SECRET" components/  # ✅ None found
grep -r "sk_test\|sk_live\|WEBHOOK_SECRET" services/    # ✅ None found
```

Frontend code contains ZERO secret keys.

## 🔐 How It Works

### Checkout Flow (Secure)

```
1. Frontend calls stripeService.createCheckoutSession(userId, email)
   ↓
2. Frontend POSTs to /api/stripe-checkout (HTTPS)
   ↓
3. Vercel Function (server-side) receives POST
   - Uses STRIPE_SECRET_KEY from env
   - Uses STRIPE_PRO_PRICE_ID from env
   - Never exposes secret key in response
   ↓
4. Function creates Stripe session
   ↓
5. Function returns ONLY: { url: "https://checkout.stripe.com/..." }
   - Secret key NOT in response
   - Webhook secret NOT in response
   - Only public URL returned
   ↓
6. Frontend redirects user to Stripe (external site)
   ↓
7. User completes payment on Stripe (not your site)
   ↓
8. Stripe POSTs to /api/stripe-webhook
   - Uses STRIPE_WEBHOOK_SECRET to verify signature
   - Never exposed to frontend
   ↓
9. Webhook updates Supabase
   ↓
10. Frontend re-loads subscription (reads from Supabase, NOT from webhook)
```

**Key principle:** Frontend never sees secret keys. Backend handles all secrets.

### What Frontend Can See

If user opens browser DevTools → Network:

```
POST /api/stripe-checkout
Request body:  { userId: "uuid", userEmail: "user@example.com" }
Response:      { url: "https://checkout.stripe.com/pay/cs_test_..." }
```

❌ **NOT visible:**
- STRIPE_SECRET_KEY
- STRIPE_WEBHOOK_SECRET
- SUPABASE_SERVICE_ROLE_KEY

## 🛡️ Checklist

### Local Development

```
✅ .env.local in .gitignore
✅ .env.local contains ONLY:
   - VITE_STRIPE_PUBLISHABLE_KEY (public, safe)
   - VITE_SUPABASE_ANON_KEY (RLS-scoped, safe)
   - VITE_APP_URL (safe)
   - Not: STRIPE_SECRET_KEY, WEBHOOK_SECRET, SERVICE_ROLE_KEY
✅ Never commit .env.local
✅ Never push secrets to GitHub
```

### Production (Vercel)

```
✅ Vercel Dashboard → Settings → Environment Variables
✅ Set ONLY for backend:
   - STRIPE_SECRET_KEY (no VITE_ prefix = server-side only)
   - STRIPE_WEBHOOK_SECRET (no VITE_ prefix = server-side only)
   - SUPABASE_SERVICE_ROLE_KEY (no VITE_ prefix = server-side only)
✅ Set for all (frontend + backend):
   - VITE_STRIPE_PUBLISHABLE_KEY
   - VITE_SUPABASE_ANON_KEY
   - VITE_SUPABASE_URL
   - VITE_APP_URL
```

**Key rule:** `VITE_` prefix = browser sees it. No prefix = server-only.

## 🔍 Verification Steps

### 1. Check Frontend Code
```bash
# Verify no secrets in components/
grep -r "sk_test\|sk_live\|WEBHOOK_SECRET" components/
# ✅ Should return: (no results)

# Verify no secrets in services/
grep -r "sk_test\|sk_live\|WEBHOOK_SECRET" services/
# ✅ Should return: (no results)

# Verify only public key in stripeService.ts
grep "VITE_STRIPE_PUBLISHABLE_KEY" services/stripeService.ts
# ✅ Should show only public key usage
```

### 2. Check Git
```bash
# Verify .env files are ignored
cat .gitignore | grep "\.env"
# ✅ Should show: .env, .env.local, .env.*.local

# Verify no .env files in git history
git log --all --full-history -- .env .env.local
# ✅ Should return: (no results)

# Scan for leaked secrets (optional)
git log -p | grep -i "sk_test\|sk_live\|whsec_"
# ✅ Should return: (no results)
```

### 3. Check Network Traffic
1. Open browser DevTools → Network tab
2. Click "Upgrade" button
3. Look for POST to `/api/stripe-checkout`
4. Check Response:
   - ✅ Contains `{ url: "https://checkout.stripe.com/..." }`
   - ❌ Does NOT contain any `sk_*` or `whsec_*` keys

### 4. Check Vercel Env Vars
1. Go to Vercel dashboard
2. Settings → Environment Variables
3. Verify:
   - ✅ `STRIPE_SECRET_KEY` = NOT exposed (server-side only)
   - ✅ `STRIPE_WEBHOOK_SECRET` = NOT exposed (server-side only)
   - ✅ `VITE_STRIPE_PUBLISHABLE_KEY` = public key (safe to expose)

## 🚨 What NOT to Do

❌ **Never do this:**
```typescript
// WRONG: Exposing secret key in frontend code
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// WRONG: Sending secret in HTTP request
fetch('/api/checkout', {
  body: JSON.stringify({ secretKey: process.env.STRIPE_SECRET_KEY })
})

// WRONG: Putting secrets in .env.example
STRIPE_SECRET_KEY=sk_test_... # ← NEVER commit this

// WRONG: Hardcoding secrets in code
const SECRET = "sk_test_123";
```

## ✅ What to Do

✅ **Always do this:**
```typescript
// RIGHT: Only public key in frontend
const stripe = new Stripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

// RIGHT: Backend handles secrets
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
// ↑ Used in /api/stripe-*.ts (Vercel Functions)

// RIGHT: Environment variables via Vercel
// Set in Vercel Dashboard, never commit

// RIGHT: .env.local only for local development
// Add to .gitignore, never commit
```

## 📋 Summary

| Secret | Location | Exposed? | Risk |
|--------|----------|----------|------|
| `STRIPE_SECRET_KEY` | `/api/stripe-*.ts` only | ❌ No | HIGH — Never expose |
| `STRIPE_WEBHOOK_SECRET` | `/api/stripe-webhook.ts` only | ❌ No | HIGH — Never expose |
| `SUPABASE_SERVICE_ROLE_KEY` | `/api/stripe-webhook.ts` only | ❌ No | HIGH — Never expose |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Frontend + Vercel | ✅ Yes | LOW — Meant to be public |
| `VITE_SUPABASE_ANON_KEY` | Frontend + Vercel | ✅ Yes | LOW — RLS-scoped |

**Bottom line:** Your secrets are never exposed. ✅
