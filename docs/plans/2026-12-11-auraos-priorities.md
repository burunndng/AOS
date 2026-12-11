# AuraOS phased improvement plan

**Draft for approval · 11 December 2026 · source baseline e5efbe1**

Start with one promise a practitioner can verify: finishing an exercise preserves their work even if AI is unavailable. Then make guidance respect the current person and their corrections. Use those two journeys to document how AuraOS handles data and to test whether its development memory helps an agent make the next change safely.

The audience is still open. Development memory should primarily live on the owner's machine. The findings below come from tracing selected source paths. Deployed behavior, usage frequency and financial return remain unmeasured.

## Investment order

| Order | Independently reviewable result | Expected return and cost | Dependency |
|---|---|---|---|
| 1 | Interoception saves before generating an insight | High consequence for a single user, narrow change and clear pass condition | None |
| 2 | Guidance belongs to the right account and reflects edits | High across recurring guidance requests, moderate scope across context and caching | None |
| 3 | Accurate data descriptions for the first session, Interoception and guidance, plus verification of AI Coach wording | High trust benefit, modest code review effort, deployment evidence may take longer | Inventory can start immediately. Final copy follows verified behavior |
| 4 | Searchable local developer map and reliable session handoff | Repeated time savings are plausible, inexpensive to pilot on the first two changes | Can seed from this assessment. Use completed changes to evaluate |
| 5 | Evidence to choose the first audience and next product improvement | Reduces the cost of building for the wrong audience. Requires participants | Start recruiting after separate authorization. Pilot repaired paths after verification |
| 6 | Selective expansion to other wizards or retrieval features | Return depends on demonstrated demand and reuse | Findings from phases 1–5 |

Priority reflects consequence, reach, effort and confidence in the evidence. Reorder if verification reveals a broader account-isolation issue, or if the pilot shows the first barrier occurs earlier in the journey.

## 1. Preserve a completed Interoception session

**Evidence.** The [completion handler](../../components/wizards/InteroceptionWizard.tsx) awaits an insight before writing history and saving the session. Its exception path advances to step five, whose close action clears the draft. The [shared save service](../../services/wizardSessionService.ts) already distinguishes local, cloud, combined and failed saves.

1. Establish the baseline with a synthetic completed exercise and a rejected insight request. Inspect the saved session, history, draft and completion message after closing and reopening.
2. Persist the observed exercise, feedback and commitment under the existing session ID. Confirm at least one durable save before clearing the draft or claiming completion. Handle local-only success using the returned save status.
3. Attach a successfully validated insight to that same session. Preserve older history entries with insight links and support completed entries without one. Keep history and insight updates idempotent on retry or repeated clicks.
4. Distinguish a save failure, a saved exercise awaiting its insight, and a completed insight in the UI. Retain the user's inputs and retry path on a failed save.

**Acceptance.** Cover rejected AI, successful AI, total storage failure, and local success with cloud unavailable. Reopen after each successful save and check the commitment. Retry once and verify one session and at most one linked insight. Review the existing [smoke suite](../../tests/components/InteroceptionWizard.smoke.test.tsx) and add coverage where it misses the completion path. Deliver the change as one reviewable patch.

## 2. Scope guidance and invalidate stale results

**Evidence.** The [guidance service](../../services/intelligenceHub.ts) scopes database reads by user but deduplicates pending requests by context hash alone. The [hash](../../utils/contextAggregator.ts) summarizes counts, IDs and a date. An edited practice note or intake can change the prompt without changing that hash. The [session summarizer](../../utils/sessionSummarizer.ts) also reads a fixed list of browser keys without an owner argument.

1. Trace owner identity from sign-in, guest use, account switch and logout to session selection, pending requests, storage reads and the rendered result. Establish which historical keys have attributable ownership. Treat ambiguous history as unavailable for personalized guidance until ownership can be established.
2. Define a versioned fingerprint over the normalized inputs that actually affect the result, including relevant profile and note changes. Scope pending requests to the owner and fingerprint. Keep raw reflections out of cache keys and diagnostic logs.
3. Review asynchronous completion on account change and concurrent identical requests. Version the lookup so old entries can expire naturally. Preserve the existing local onboarding response for empty input.

**Acceptance.** With synthetic accounts, verify that switching owners during a pending request cannot display the previous owner's result. Edit a note and profile independently while counts stay constant and verify regeneration. Identical concurrent requests for one owner should share work. Check empty history and legacy entries. Record which tests exercise the UI and which cover the service.

## 3. Make data handling legible

Build one feature inventory with columns for input, owner, device store, cloud write, AI recipient, trigger, retention or deletion evidence, and user-facing wording. Start with the [first-session exercise](../../features/first-session/experimentService.ts), Interoception, Intelligence Hub and the specific chat surface called AI Coach. Trace each from UI to service to outbound request. Where a setting or deployment determines behavior, record that dependency.

Compare the rows with the [privacy policy](../../public/legal/privacy.md), including its device-only AI Coach statement and OpenRouter disclosure. Confirm which coach the statement covers. Check browser logging of prepared practice data and report content in [useAIServices](../../hooks/useAIServices.ts). Prepare scoped copy changes and remove content-bearing diagnostics where verified. Ask the owner to confirm provider retention or deployment facts that source cannot establish before publishing claims about them.

**Acceptance.** Each reviewed screen answers what stays here, what leaves, and when. A synthetic first-session exercise produces no AI request containing its answers. For AI-enabled paths, verify destination and payload fields with fixtures. Verify save and delete claims against their actual stores, or mark them open. Keep a dated evidence link for each row.

## 4. Give the coding agent local project memory

Use the existing [Dual-Graph policy](../../CLAUDE.md) and [handoff](../../CONTEXT.md). Verify the graph tools and local store on the owner's machine when access is available. The checkout excludes the generated graph. A portable first version can use local Markdown records, links and text search.

- Generate file and entry-point relationships from the current revision. Author short records for decisions, domain constraints and unresolved questions. Record feature, evidence path and symbol, commit checked, status and any decision it supersedes.
- Seed three traversals: Interoception → completion → storage → failure test; guidance → inputs → cache → account boundary; first session → save → device store → privacy copy. Store project knowledge only. Use synthetic examples when a record needs sample data.
- At session start, retrieve the task, relevant constraints and verification paths. After a change, refresh affected links and write the remaining question in the handoff. Check the current commit when an old note describes branch or release status.

**Acceptance.** In a fresh local session, ask an agent where Interoception becomes durable, what invalidates guidance, and whether first-session answers leave the device. It should cite current source for all three and flag a deliberately stale record. Compare lookup time and accuracy with repository search alone. Expand the graph only if it improves retrieval or preserves a decision that source cannot explain.

## 5. Decide whom the first journey serves

Use the existing [dashboard entry](../../components/tabs/DashboardTab.tsx) and [worked example](../../features/first-session/FirstSessionJourney.tsx). Pilot with a small group of newcomers and experienced practitioners. A planning assumption is three of each for an initial qualitative round. Participation and outreach require a separate decision.

Ask each participant to start with a fictional situation, complete or skip the exercise, choose a next practice and explain where their answers went. For participants who explicitly save an experiment, ask them to revisit it in the same browser. Record completion, points of hesitation, unassisted recovery and the reason for the next choice. Collect observations with consent and omit reflection text.

**Decision.** If newcomers repeatedly stall on choosing a practice, prototype one contextual next step and retest. If experienced practitioners repeatedly struggle to return, prioritize resuming and reviewing saved work. If both succeed, test repeat use before adding onboarding. Select the audience and one improvement based on observed behavior. A small pilot informs the next experiment and cannot estimate market demand.

## 6. Expand where evidence warrants it

Sample one representative wizard per module against the phase 1 contract, prioritizing frequently used or sensitive paths when usage evidence is available. Recheck historical audit findings against current source. For example, [Inner Compass](../../components/wizards/InnerCompassWizard.tsx) now checks the save result before clearing its draft. Record each item as confirmed, resolved or unverified.

Evaluate document retrieval only for a named user need. Identify the live caller, corpus, ownership rules and expected citations. The generic [RAG service](../../services/ragService.ts) contains stubs. Compare a working retrieval path with the existing contextual guidance on representative questions before committing to a new framework, graph database or embedding pipeline.

**Decision.** Expand a fix where another traced path shares the failure. Expand retrieval where it improves grounded answers at acceptable latency and maintenance cost. Open separate proposals for cross-module migrations or new infrastructure.

## Delivery and approval

For each approved engineering phase, record the starting commit and a baseline, make the smallest complete change, run focused regression checks and the repository's applicable type-check, build and test gates. Report pre-existing failures separately. Use isolated synthetic accounts for verification. Keep storage changes backwards-readable and review patches independently so a UI or guidance change can be reverted without deleting practice history. Production deployment, database operations and participant outreach require their own scope.

**Requested decision:** approve phase 1 implementation, revise its scope, or approve a different named phase. Approval of phase 1 covers its code changes and local verification. Return with the result before opening phase 2.
