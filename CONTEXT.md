# AuraOS — Context

## Current Task
Supabase verified LIVE (never paused), anon key restored locally; translation engine hardened — status channel, attribute coverage (placeholder/title/alt/aria-label), Arabic dropped, 15 tests green.

## Key Decisions
- Supabase project vrrfrceogwjgsuddknjw is ACTIVE — stale "PAUSED" note was wrong; legacy anon key written to gitignored `.env.local`
- Translation failures surface as `off`/`translating`/`ready`/`degraded` in LanguageSelector instead of silently staying English
- Engine now translates attributes as well as text nodes (batched, cached, restored); Arabic removed until RTL verified; `document.lang` tracks selection

## Next Steps
- Pre-existing test debt: 6 admin files / 15 tests fail on pristine HEAD (AdminPanel, BotTab, CodesTab, InsightsTab) — not from this work
- Browser-verify: DevTools Network on `supabase.co` should show 200s; test es/fr/de + offline toggle for the `degraded` path
- Supabase hardening deferred: `migrate_*` SECURITY DEFINER RPCs (4), 41 RLS initplan rewrites, user_profiles duplicate policies
