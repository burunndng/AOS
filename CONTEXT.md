# AuraOS — Context

## Current Task
Highest-ROI remediation slice executed (Tasks 3, 6, 2-client, 9, 10, 7-hygiene, 8): promo grant removed, deletion truthful, all-free client gates, AXIS crisis guard, CI gates. 99 files / 711 tests green.

## Key Decisions
- Billing stays disabled; `BILLING_ENABLED = false` is the single client switch; tier stays 'free', dormant prefs ignored.
- Promo endpoint now stateless 410; legacy route retained for old clients.
- Account deletion uses typed owner-column inventory and reports partial failures.
- AXIS high-risk input blocked before provider call with persistent purple SafetyBanner.

## Next Steps
- Task 1 read-only deployed-schema preflight needs operator credentials/console access.
- Task 4 (shared rate limit) + Task 5 (model routing bounds) pending schema/config.
- Task 11 bundle reduction pending offline contract with product owner.