# Account Security Hardening Plan

**Status:** Proposed implementation plan; no security fixes are claimed as implemented by this document.  
**Scope:** Registration, profile authorization, guest-data claiming, promo-code redemption, account deletion, and focused regression tests.  
**Target branch:** `copilot/account-security-hardening`

## Objective

Close account-level authorization and data-integrity gaps identified in the code review while preserving current Supabase Auth flows and progressive/guest usage. Treat database RLS and server-side authorization as the security boundary; UI visibility, client-provided IDs, and client-side role state are not authorization.

## Findings this plan addresses

1. `user_profiles` updates are authorized by row ownership, but the reviewed policies do not constrain editable columns. Admin and entitlement state must not be writable by ordinary users.
2. `api/redeem-code.ts` trusts a body-supplied `userId`, uses the service-role key, and performs a non-atomic read-then-update. It also does not reject expired codes.
3. The Profile page describes account deletion as irreversible but currently only signs out. The existing server handler ignores deletion errors, filters `user_profiles` by a likely incorrect column, and covers only a fixed subset of account-owned tables.
4. `ensureUserProfile()` upserts a replacement `preferences` object on sign-in, which can overwrite user preferences.
5. `migrate_user_data()` is a `SECURITY DEFINER` routine accepting caller-selected source and destination IDs; its execution grants and authorization need tightening. The client guest migration marks completion even if data writes fail.
6. The current repository migration files are not proof of the deployed schema or grants. Changes to live RLS, function privileges, and promo-code structure require production/staging reconciliation first.

## Non-goals

- Implement subscription/freemium features or change model billing.
- Change the public/anonymous browsing product model.
- Rewrite all authentication flows or migrate every local data store.
- Delete or reassign existing user data without a reviewed migration and recovery plan.
- Claim a deployed vulnerability has been exploited; confirm deployed state before assigning incident severity.

## Workstream 0 — Establish deployed truth and safe test environment

### Tasks

1. Identify the Supabase projects/environments and current production deployment commit. Never place service-role credentials in logs, the client, or this document.
2. Export read-only evidence for `user_profiles` columns, grants, RLS policies, `migrate_user_data()` definition/owner/EXECUTE privileges, promo-code schema and constraints, and relevant foreign keys.
3. Compare deployed state with `supabase/migrations/` and `supabase_migrations/`; record drift. Do not blindly replay historical migrations.
4. Create or use a staging database with representative schema and synthetic accounts: anonymous, ordinary authenticated, admin, expired promo, valid promo, and data-bearing deletion test account.
5. Capture a pre-change snapshot/backup and verify restore procedure before destructive tests or migrations.

### Gate

No production SQL or account-deletion rollout until the schema/grant/policy inventory has been reviewed and the staging environment can be restored.

## Workstream 1 — Restrict profile writes and admin authority

### Design

- Ordinary account profile writes are limited to explicitly user-editable fields: `display_name`, `avatar_url`, `bio`, and any other fields verified as intentionally user-editable.
- Fields such as `is_admin`, role flags, subscription/entitlement status, and server-maintained account state are not user-editable.
- Do not rely on hiding fields in the React UI. Enforce at the database/API authorization boundary.
- Preserve admin reads and admin-only operations through explicit admin policies or server-controlled endpoints; do not make a client-editable profile flag authoritative for server privilege.

### Tasks

1. Inventory columns, all profile write call sites, admin read/write operations, and grants in the deployed schema.
2. Add a new forward-only SQL migration in the canonical migration location after reconciling migration history. It should:
   - Remove/replace broad authenticated profile update policies and grants as needed.
   - Grant authenticated users UPDATE only on verified editable columns, or route writes through a narrowly scoped RPC.
   - Ensure users cannot insert their own profile with privileged values; prefer the signup trigger/service role for profile creation and remove client INSERT if not required.
   - Keep admin authority server-controlled. If `is_admin` is a table column, ordinary users cannot change it. If admin status is represented elsewhere, document that verified source.
   - Be idempotent where practical and include comments explaining protected fields.
3. Update `authService.updateProfile()` to accept a dedicated allowlisted profile-update type rather than `Partial<UserProfile>` and remove broad `any` casts that could pass reserved fields.
4. Ensure preference updates cannot change reserved entitlement/admin keys from untrusted client input. If existing legitimate preference updates remain client-side, define and validate the safe key allowlist; move privileged preference writes to trusted server code.
5. Confirm the admin panel still reads expected user fields and admin authorization is enforced by RLS/server, not only `AuthContext.user.isAdmin`.

### Focused tests

- Ordinary authenticated user can update their own allowed profile fields.
- Ordinary user cannot update `is_admin`, subscription/entitlement fields, `id`, or another user’s profile.
- Anonymous user cannot update or insert a profile.
- Admin-only operations still succeed for an admin and fail for a regular user.
- Client service rejects/discards reserved profile keys before sending a write.

## Workstream 2 — Secure and make promo redemption atomic

### API contract

`POST /api/redeem-code` accepts only `{ code }`. The target account is derived from a verified bearer access token. A request-body `userId` is rejected/ignored; it never determines the account.

### Tasks

1. Require `Authorization: Bearer <Supabase access token>`; validate it with Supabase Auth using the public anon key/client and derive the authenticated user ID from the verified result.
2. Validate request shape and bounds: code string, expected format/maximum length, normalized case, request method, and configured credentials. Fail closed if auth configuration is absent.
3. Replace separate select/update/profile writes with one transactional database function/RPC that:
   - Locks or atomically claims exactly one code whose status is active and whose expiry is in the future.
   - Writes `redeemed_by` and `redeemed_at` only if still active/unexpired.
   - Applies the intended grant to the authenticated user’s authoritative entitlement representation.
   - Returns a bounded result and expiry without exposing unrelated code/profile details.
   - Rolls back both code redemption and entitlement grant on failure.
4. Reconcile actual `promo_codes` columns and current entitlement source before writing the RPC. Do not guess whether access is currently sourced from `preferences`, subscriptions, or another table.
5. Add basic abuse controls (rate limiting at the authenticated user/IP boundary) and safe logs that omit the raw promo code and bearer token.
6. Update `RedeemCodeModal` to send the session access token, not `userId`, and refresh account state only after confirmed success. Avoid client-side entitlement writes.

### Focused tests

- Missing/invalid token is rejected; no code is consumed.
- User A cannot redeem for User B, even if a body includes User B’s ID.
- Valid code grants the authenticated user once.
- Expired/revoked/already-redeemed/unknown codes do not grant access.
- Parallel redemption attempts yield one successful claim only.
- Entitlement-write failure rolls back the claim; retry remains possible.

## Workstream 3 — Make account deletion truthful and reliable

### Product behavior

The UI must either perform account deletion and report verified success, or clearly say deletion is unavailable and remove the misleading irreversible-action flow. Preferred outcome is a real deletion flow.

### Tasks

1. Inventory account-owned data using foreign keys, `user_id`, `auth_user_id`, storage buckets/objects, and any provider-side records. Include local-only data and explain whether deletion removes it from the active device.
2. Define deletion semantics: immediate vs queued, retention exceptions, forum-content behavior (delete/anonymize/preserve), provider records, retry behavior, and user-facing confirmation. Get owner/legal approval for retention and privacy policy.
3. Require a verified access token and derive user identity server-side. Require recent reauthentication if appropriate to the configured risk policy; never accept a body-supplied target UID.
4. Implement deletion as a server-side workflow with checked results and idempotent steps. Prefer FK cascades where verified; otherwise use a maintained table inventory and report partial failures. Delete profile by `id`, not assumed `user_id`.
5. Do not claim a cross-system transaction where none exists. Use a deletion-request/status record or a retryable workflow if external storage/provider cleanup can fail after database removal. Ensure Auth user deletion occurs only when required cleanup has been safely completed or captured for retry.
6. Update the Profile page to call the real endpoint, keep the user informed during processing, show success only after confirmed deletion, and only then clear the local session and account-associated local data. On failure, preserve a retry path and show an accurate error.
7. Add audit logging with request/user identifiers only as necessary; never log tokens or sensitive profile/session contents.

### Focused tests

- Unauthenticated request rejected; authenticated request only affects the token owner.
- Database errors are surfaced and do not produce success responses.
- Profile row is deleted by `id`; all approved owned tables/storage are handled.
- Retry after partial failure is safe and idempotent.
- UI no longer labels sign-out as deletion; success and failure states match endpoint outcomes.

## Workstream 4 — Preserve profile data and constrain guest-data claiming

### Profile initialization

1. Replace the sign-in `upsert` that writes `preferences: { display_name }` with insert-only-if-missing behavior, or a narrowly scoped update that preserves existing preference JSON and all server-managed fields.
2. Do not overwrite an existing username/email/display name without an explicit migration rule.
3. Add a test proving a sign-in/profile ensure operation preserves arbitrary existing preference keys and entitlement metadata.

### Guest data migration

1. Review the current `migrate_user_data()` function privileges in production. Revoke `EXECUTE` from `PUBLIC`, `anon`, and `authenticated` unless there is a concrete, authorized caller.
2. If account linking is needed, replace the arbitrary `(old_user_id, new_auth_user_id)` claim with a secure design that proves ownership of the source guest ID, binds destination UID to `auth.uid()`, limits migratable tables/rows, and is replay-safe.
3. In `migrateGuestDataToAccount()`, derive UID from the current verified session. Validate source data before inserts; use stable IDs/unique constraints or idempotent upsert semantics. Set the migration-complete marker only after all required writes succeed.
4. Preserve local data and expose retryable errors on partial failure; do not swallow the failure and permanently mark completion.

### Focused tests

- Existing profile preferences remain unchanged after profile ensure/login.
- Non-owner cannot claim guest data or select another destination account.
- Successful guest migration is idempotent.
- Failed insert does not set the completion marker and can be retried.

## Atomic implementation and validation procedure

Although this work lands as one atomic commit, implement and validate in risk order on the feature branch:

1. Add focused tests and database migration tests first.
2. Add the forward migration and RPCs, then update server endpoints and clients to their new contracts.
3. Update account UI only after the backend contract is defined.
4. Replace this plan’s status with completed items, unresolved environment-dependent steps, and exact migration instructions once verified.
5. Run:
   - `npm run test:run` (focused tests first, then full suite)
   - `npm run type-check`
   - `npm run build`
   - `npm run lint:strict` for changed code, fixing any introduced issues
   - staging RLS/API integration tests using separate anon, user A, user B, and admin credentials
6. Review the final change set for secrets, unsafe profile writes, `SECURITY DEFINER` grants, unchecked Supabase errors, user-controlled target IDs, and mismatches with the deployed schema.
7. Apply migrations to staging, run the regression matrix, capture evidence, and obtain database-owner approval before production rollout.

## Release acceptance criteria

- No ordinary user can alter administrative or privileged account fields via direct API requests.
- Promo redemption is authenticated, tied to the caller’s UID, expiry-aware, and atomic under concurrency.
- Account deletion is either genuinely completed with verified status or not represented as available; no false success.
- Profile initialization preserves preferences and server-controlled state.
- Guest-data migration cannot claim another user’s data, is retryable, and is idempotent.
- Migration and API/UI tests pass, production-schema differences are resolved, and rollback/recovery steps are documented.

## Deployment/operator checklist

- [ ] Confirm deployed schema, policies, grants, and migration history against this branch.
- [ ] Revoke any unsafe public/authenticated execution grants before enabling new account-linking behavior.
- [ ] Configure required server secrets in the deployment platform; never use `VITE_` for service-role keys.
- [ ] Deploy API code and database migration in a coordinated order with a tested rollback/recovery path.
- [ ] Verify ordinary-user and admin behavior against staging before production.
- [ ] Monitor failed redemption, deletion, and guest-migration operations without logging tokens, raw promo codes, or sensitive user content.
- [ ] Confirm privacy/account-deletion policy accurately describes what is removed, retained, or anonymized.
