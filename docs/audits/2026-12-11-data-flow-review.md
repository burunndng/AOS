# Initial AuraOS data-flow review

**Reviewed against source at `ce21f9f` on 11 December 2026.** This is a focused review of the dashboard first-session exercise, Interoception, and Intelligence Hub. It does not establish deployed settings, provider retention, or every AI Coach flow.

| Feature | Saved data and location | Data sent to AI | User-facing statement | Open verification |
|---|---|---|---|---|
| First-session experiment | Validated experiment rows are stored in the local IndexedDB `wizardSessions` store, keyed by owner ID. The service does not call Supabase. | The exercise explicitly does not submit its answers to AI. | Copy says sign-in is required to save, saved items stay in this browser, and answers are not sent to AI. | Confirm deletion behavior and browser data export or clear controls. |
| Interoception | A completed session is written through `wizardSessionService`, which stores locally first and attempts Supabase sync when configured. The draft uses the app storage manager. | Exercise generation, feedback, and insight prompts include session responses and the user's micro-habit commitment. They are sent through the server-side OpenRouter proxy. | No feature-specific explanation of those AI transfers was found in the traced completion flow. | Verify provider retention and whether Supabase sync is active for deployed accounts. Check that the product explains the optional AI processing before the session is sent. |
| Intelligence Hub guidance | Guidance cache reads and writes use the user ID and context hash in Supabase when the user ID is an auth UUID. Local application state also holds the displayed result. | The assembled prompt can include session summaries, insight patterns, practice notes, profile preferences, and first-session intake context. It is sent through the OpenRouter proxy. | The reviewed hook does not show a contextual notice describing the included inputs. | Confirm which exact profile fields are populated, how historical session summaries are sourced, and how users can clear saved guidance and source records. |

The repository privacy policy says AI Coach data stays only on the device, while its provider table says OpenRouter receives wizard responses. These statements need a product-owner review to define which feature “AI Coach” refers to. The traced Interoception and guidance paths send prompts through the OpenRouter proxy. Provider retention and deployed configuration cannot be established from this source review alone. Do not use this table as a replacement for the privacy policy until those facts are confirmed.

## Source paths

- [First-session persistence](../../features/first-session/experimentService.ts) and [user-facing copy](../../features/first-session/content.ts)
- [Interoception prompt](../../components/wizards/InteroceptionWizard.tsx), [AI proxy client](../../services/ai/aiCore.ts), and [session persistence](../../services/wizardSessionService.ts)
- [Guidance context assembly](../../utils/contextAggregator.ts), [guidance prompt and cache](../../services/intelligenceHub.ts), and [Supabase guidance service](../../services/guidanceDatabaseService.ts)
- [Privacy policy](../../public/legal/privacy.md)
