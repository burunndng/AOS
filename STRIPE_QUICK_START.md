# Stripe Quick Start — 30 Minutes

## Step 1: Get Stripe Keys (5 min)

1. Go to https://stripe.com/register
2. Sign up and go to **Developers → API Keys**
3. **COPY THESE:**
   - Publishable Key (starts `pk_test_`)
   - Secret Key (starts `sk_test_`)

## Step 2: Create Product (5 min)

1. In Stripe dashboard → **Products → Add product**
2. Name: `Aura Premium`
3. Price: `$9.99/month` (recurring, monthly)
4. **COPY THE PRICE ID** (format: `price_...`)

## Step 3: Set Up Webhook (5 min)

1. **Developers → Webhooks → Add endpoint**
2. URL: `https://auraos.space/api/stripe-webhook`
3. Events: `checkout.session.completed`
4. **COPY THE SIGNING SECRET** (format: `whsec_...`)

## Step 4: Create Database Table (5 min)

Go to Supabase → SQL Editor and paste:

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

alter table public.user_subscriptions enable row level security;

create policy "users_read_own_subscription" on public.user_subscriptions
  for select using (auth.uid() = user_id);

create policy "service_role_update" on public.user_subscriptions
  for all using (auth.role() = 'service_role');
```

Click **RUN**.

## Step 5: Update Environment (5 min)

Create `.env.local` in project root:

```bash
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_51T6aKQFr6PAk6hKR2GY6elSMHf40MqtZggaP76Mb65gu1eCU82W8woHKRElMDSPXbF23oF5ThQtz3uOVxDpwiQab00XOl38Axv
STRIPE_SECRET_KEY=sk_test_51T6aKQFr6PAk6hKRcR3BNEiSFnUijWViR8eaeSpWLgqFVfKmadRKr8ym4fF6wbdbXUu3mlIhVblWXekrAX2Q9vim001OqjbO2r
STRIPE_PRO_PRICE_ID=price_YOUR_6EUR_MONTHLY_PRICE_HERE
STRIPE_WEBHOOK_SECRET=whsec_vJuevj1sEwXCaouNoZYZDYNh3GC4jfWg
VITE_APP_URL=http://localhost:3000
```

**Note:** Replace `STRIPE_PRO_PRICE_ID` with your €6/month price ID from Stripe dashboard (Products → your price).

## Step 6: Test It! (2 min)

```bash
npm run dev
```

1. Create a test account
2. Click any "Premium" button or "Upgrade" text
3. Use test card: `4242 4242 4242 4242`
   - Expiry: Any future date (e.g., 12/25)
   - CVC: Any 3 digits (e.g., 123)
4. You should see "Welcome to Premium!" message
5. Go back to app → premium features unlocked! ✅

## Verify Webhook

Go to **Stripe Dashboard → Developers → Webhooks**

Look for your endpoint. Click it and check the latest event. Should see:
- Status: **200 OK** ✅
- Event: `checkout.session.completed`
- Response: `{"received": true}`

## All Done! 🎉

Your AOS instance now has a complete freemium billing system.

### What Users Can Do

**Free Tier:**
- 5 guided practice wizards
- Last 20 insights stored
- 3 Intelligence Hub requests/month
- Basic AI Coach
- Forum read access

**Premium Tier ($9.99/month):**
- All 36+ wizards
- Unlimited insights
- Unlimited Intelligence Hub
- Full AI Coach personality
- Forum read + write access

### For Production

When ready to go live:

1. Get **live** Stripe keys (starts `pk_live_` / `sk_live_`)
2. Create new **live product** with real pricing
3. Add new **live webhook endpoint**
4. Update Vercel environment variables with live keys
5. Test with real payment method

## Troubleshooting

**"Failed to create checkout session"**
→ Check `.env` variables are set correctly

**"No active subscription found"**
→ Wait 30 seconds for webhook to process, then refresh

**Webhook not triggering**
→ Check Stripe dashboard → Events for errors
→ Verify webhook URL is publicly accessible
→ Check signing secret matches `STRIPE_WEBHOOK_SECRET`

## Need More Help?

- **Setup Details**: Read `STRIPE_SETUP.md`
- **Implementation Guide**: Read `STRIPE_IMPLEMENTATION_SUMMARY.md`
- **Code Reference**: Check `services/stripeService.ts`
- **Stripe Docs**: https://stripe.com/docs

---

**Questions?** Drop them in #billing channel or ask me directly!
