# Stripe Integration Setup Guide for AOS

Complete guide to setting up Stripe billing for the AOS freemium model.

## Architecture Overview

```
┌─────────────────────────────────────┐
│ Frontend (React SPA)                 │
│ ├─ SubscriptionContext (state)      │
│ ├─ UpgradeModal (UI)                │
│ ├─ PricingCard (component)          │
│ └─ useUpgradeFlow (hook)            │
└──────────┬──────────────────────────┘
           │
           │ POST /api/stripe-checkout
           │ POST /api/stripe-portal
           │ POST /api/stripe-cancel
           ↓
┌─────────────────────────────────────┐
│ Vercel Functions (Backend)           │
│ ├─ api/stripe-checkout.ts           │
│ ├─ api/stripe-portal.ts             │
│ ├─ api/stripe-cancel.ts             │
│ └─ api/stripe-webhook.ts (exists)   │
└──────────┬──────────────────────────┘
           │
           │ Stripe API calls
           │ Supabase RLS queries
           ↓
┌─────────────────────────────────────┐
│ Supabase PostgreSQL                  │
│ ├─ user_subscriptions (RLS)         │
│ └─ user_profiles (RLS)              │
└─────────────────────────────────────┘
```

## Phase 1: Environment Setup

### 1.1 Get Stripe Keys

1. Sign up at https://stripe.com
2. Go to **Developers → API Keys**
3. Copy your keys:
   - **Publishable Key** (starts `pk_test_` or `pk_live_`)
   - **Secret Key** (starts `sk_test_` or `sk_live_`)

### 1.2 Create a Product & Price

1. Go to **Products** → **Add Product**
2. Create:
   - Name: `Aura Premium`
   - Description: `Premium access to all 36+ wizards, unlimited insights, full AI coach`
3. Add pricing:
   - Type: **Recurring**
   - Interval: **Monthly**
   - Price: `$9.99/month`
4. **Copy the Price ID** (format: `price_...`)

### 1.3 Set Up Webhook

1. Go to **Developers → Webhooks**
2. Click **Add endpoint**
3. Endpoint URL: `https://auraos.space/api/stripe-webhook`
4. Events to listen:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
5. **Copy the Signing Secret** (format: `whsec_...`)

### 1.4 Update Environment Variables

**Local development (`.env.local`):**
```bash
# Stripe API Keys (test mode)
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_51T6aKQFr6PAk6hKR2GY6elSMHf40MqtZggaP76Mb65gu1eCU82W8woHKRElMDSPXbF23oF5ThQtz3uOVxDpwiQab00XOl38Axv
STRIPE_SECRET_KEY=sk_test_51T6aKQFr6PAk6hKRcR3BNEiSFnUijWViR8eaeSpWLgqFVfKmadRKr8ym4fF6wbdbXUu3mlIhVblWXekrAX2Q9vim001OqjbO2r
STRIPE_PRO_PRICE_ID=price_1T6aKQFr6PAk6hKR...  # Your price ID
STRIPE_WEBHOOK_SECRET=whsec_...  # Your webhook secret

# App URL for checkout redirects
VITE_APP_URL=http://localhost:3000
```

**Production (Vercel Dashboard):**
1. Go to **Settings → Environment Variables**
2. Add the same variables (use `LIVE` keys for production)
3. Ensure variables are set for **All** environments

## Phase 2: Database Schema

### Create `user_subscriptions` Table

Supabase SQL:
```sql
create table public.user_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  stripe_customer_id text,
  stripe_subscription_id text,
  tier text check(tier in ('free', 'premium')) default 'free',
  status text check(status in ('none', 'active', 'canceled', 'past_due')) default 'none',
  current_period_end timestamp,
  created_at timestamp default now(),
  updated_at timestamp default now(),
  unique(user_id)
);

-- Enable RLS
alter table public.user_subscriptions enable row level security;

-- Users can only read their own subscription
create policy "users_read_own_subscription" on public.user_subscriptions
  for select using (auth.uid() = user_id);

-- Service role can update
create policy "service_role_update" on public.user_subscriptions
  for all using (auth.role() = 'service_role');
```

## Phase 3: Frontend Integration

### Components & Hooks

**SubscriptionContext** (`contexts/SubscriptionContext.tsx`)
- Reads user subscription status from Supabase
- Provides `isPremium`, `tier`, `showUpgradeModal()`
- Auto-loads when user authenticates

**UpgradeModal** (`components/shared/UpgradeModal.tsx`)
- Shows Free vs Premium pricing cards
- Handles checkout initiation
- Loading states + error handling

**PricingCard** (`components/shared/PricingCard.tsx`)
- Reusable pricing display component
- Shows features, price, CTA button
- Highlights current tier

**useUpgradeFlow** (`hooks/useUpgradeFlow.ts`)
- `requirePremium(featureName)` — blocks free users from premium features
- Returns `isPremium`, `isAuthenticated`
- Shows appropriate toast + modal

### Usage Example

Protect a premium feature:
```typescript
import { useUpgradeFlow } from '../hooks/useUpgradeFlow';

export default function PremiumFeature() {
  const { requirePremium, isPremium } = useUpgradeFlow();

  const handleClick = () => {
    if (!requirePremium('Intelligence Hub')) return;
    // Premium logic here
  };

  return (
    <button onClick={handleClick} disabled={!isPremium}>
      {isPremium ? 'Analyze' : 'Analyze (Premium)'}
    </button>
  );
}
```

## Phase 4: API Endpoints

### POST /api/stripe-checkout

Creates a Stripe checkout session.

**Request:**
```json
{
  "userId": "user-uuid",
  "userEmail": "user@example.com"
}
```

**Response:**
```json
{
  "url": "https://checkout.stripe.com/pay/cs_test_..."
}
```

### POST /api/stripe-portal

Opens Stripe customer portal (manage subscription).

**Request:**
```json
{
  "userId": "user-uuid"
}
```

**Response:**
```json
{
  "url": "https://billing.stripe.com/..."
}
```

### POST /api/stripe-cancel

Cancels subscription at period end.

**Request:**
```json
{
  "userId": "user-uuid"
}
```

**Response:**
```json
{
  "success": true
}
```

### POST /api/stripe-webhook

Handles Stripe events (already implemented).

**Events handled:**
- `checkout.session.completed` → update `user_subscriptions` to premium
- (Add support for `customer.subscription.updated`, `customer.subscription.deleted`)

## Phase 5: Checkout Flow

1. User clicks "Upgrade Now"
2. `UpgradeModal` calls `createCheckoutSession(userId, email)`
3. Frontend POSTs to `/api/stripe-checkout`
4. Vercel Function creates Stripe session
5. Frontend redirects to `session.url` (Stripe Checkout)
6. User completes payment
7. Stripe webhook triggers → `api/stripe-webhook`
8. Webhook updates `user_subscriptions` table
9. User redirected to `https://auraos.space?upgrade=success`
10. `SubscriptionContext` re-loads subscription data
11. UI updates to show premium features

## Phase 6: Testing

### Test Mode (Recommended)

Use Stripe test keys:
- Publishable: `pk_test_*`
- Secret: `sk_test_*`

Test cards:
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- 3D Secure: `4000 0025 0000 3155`

### Live Mode (Production)

Switch to live keys:
- Publishable: `pk_live_*`
- Secret: `sk_live_*`

## Checklist

- [ ] Stripe account created
- [ ] API keys copied to `.env.local`
- [ ] Product + Price created (copy Price ID)
- [ ] Webhook endpoint added (copy Signing Secret)
- [ ] `user_subscriptions` table created in Supabase
- [ ] Environment variables set in Vercel dashboard
- [ ] Frontend components tested locally
- [ ] Checkout flow tested (test card)
- [ ] Webhook verified in Stripe logs
- [ ] Production keys swapped (live mode)

## Files Modified/Created

```
.env.example ........................... Updated with Stripe docs
contexts/SubscriptionContext.tsx ........ Updated to read real subscription data
services/stripeService.ts .............. Completed checkout/portal/cancel functions
components/shared/PricingCard.tsx ....... New: pricing display component
components/shared/UpgradeModal.tsx ...... New: upgrade modal UI
components/CheckoutReturn.tsx ........... New: post-checkout status page
components/ModalRoutes.tsx .............. Added UpgradeModal rendering
hooks/useUpgradeFlow.ts ................. New: premium feature protection hook
api/stripe-checkout.ts .................. Existing: checkout endpoint
api/stripe-portal.ts .................... New: portal endpoint
api/stripe-cancel.ts .................... New: cancel endpoint
api/stripe-webhook.ts ................... Existing: webhook handler
```

## Common Issues

### "Failed to create checkout session"
- Verify `STRIPE_SECRET_KEY` is set in Vercel environment
- Check `STRIPE_PRO_PRICE_ID` is valid
- Ensure user is authenticated

### "No active subscription found"
- Webhook hasn't processed yet (wait 30 seconds)
- Check Stripe dashboard → Events → webhook logs
- Verify `user_subscriptions` table exists with RLS policies

### Checkout redirects to error
- Verify `VITE_APP_URL` is correct
- Check Stripe dashboard → Settings → Webhooks for failures
- Ensure webhook secret matches `STRIPE_WEBHOOK_SECRET`

## Next Steps

1. Add **subscription usage limits** per wizard
2. Add **trial period** (14 days free premium)
3. Add **invoice management** UI
4. Add **payment method management** in settings
5. Track **subscription metrics** (churn, LTV)
6. Implement **dunning** (recovery for failed payments)

## Resources

- Stripe Docs: https://stripe.com/docs
- Stripe Dashboard: https://dashboard.stripe.com
- Supabase RLS: https://supabase.com/docs/guides/auth/row-level-security
- React Stripe: https://stripe.com/docs/stripe-js/react
