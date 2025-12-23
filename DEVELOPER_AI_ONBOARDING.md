# Developer AI Onboarding

Welcome to the Developer AI onboarding guide for this repository. This document is intended for engineers, AI integrators, and maintainers who will be working with the repository's AI agents, developer tooling, data schemas, and runtime integrations. It covers environment setup, CLI commands, file map, localStorage schema, TypeScript types to add, agent usage recipes, workflows, examples, testing, and safety rules.

> NOTE: This file is written as an authoritative onboarding manual. If anything in this document conflicts with other repository docs, follow repository-specific docs and open a pull request to correct discrepancies.

---

Table of contents

- Overview
- Prerequisites
- Local setup and CLI commands
- Development workflow
- File map (recommended)
- localStorage schema
- Types to add (TypeScript)
- Agent usage recipes
- Common workflows and examples
- Testing & QA
- Monitoring & telemetry
- Security & safety rules
- Contribution process
- FAQ

---

Overview

This repository contains an application and AI agents used to assist developer workflows. The Developer AI onboarding document covers how to set up the environment locally, how to run and test agents, what localStorage keys and types the frontend uses, and recommended patterns for creating new agents and automation recipes.

Prerequisites

- Node.js LTS (20.x recommended). Confirm with `node -v`.
- npm (9+) or yarn (1.x or Yarn 2+). Confirm with `npm -v` or `yarn -v`.
- Git CLI configured with your GitHub account and SSH keys (optional but recommended).
- An OpenAI-compatible API key or other LLM provider key as required by repository (set via environment variables; see below).
- Docker (optional) for local containers and reproducible environments.
- Recommended editor: VS Code with the following extensions - ESLint, Prettier, TypeScript, EditorConfig.

Environment variables

Create a `.env.local` or `.env` file at the project root (do not commit secrets). Example variables used by this repo:

- NODE_ENV=development
- PORT=3000
- DATABASE_URL=postgresql://user:pass@localhost:5432/db
- AI_API_KEY=sk-xxx or YOUR_PROVIDER_API_KEY
- AI_PROVIDER=openai|anthropic|azure (choose provider if multiple supported)
- SENTRY_DSN= (optional)

Local setup and CLI commands

Clone the repo (if you haven't already):

```bash
git clone git@github.com:burunndng/AOS.git
cd AOS
```

Install dependencies:

```bash
# using npm
npm ci
# or using yarn
yarn install
```

Typical development commands:

- Start dev server (frontend/back-end depends on repo structure):

```bash
# Start app in development mode
npm run dev
# or
yarn dev
```

- Build for production:

```bash
npm run build
npm run start
```

- Run tests:

```bash
npm test
# or for Jest
npm run test:watch
```

- Lint and format:

```bash
npm run lint
npm run format
```

- Run type-checking (TypeScript):

```bash
npm run typecheck
```

- Run migrations (if DB used):

```bash
npm run migrate
```

If the repository uses a monorepo, run commands from the appropriate package folder or use a workspace runner (pnpm, turbo, nx).

Development workflow

1. Create a new branch for your work:

```bash
git checkout -b feat/ai-agent-new-recipe
```

2. Implement the feature/tests/types/docs.
3. Run tests and linters: `npm test && npm run lint`.
4. Push branch and open a PR with a descriptive title and summary.

File map (recommended)

Below is a recommended or representative file map. Update to match the real repository structure as you onboard or as the project evolves.

```
AOS/
├─ .github/
│  ├─ workflows/
│  │  ├─ ci.yml
├─ apps/
│  ├─ web/             # React/Next app (frontend)
│  ├─ api/             # Server/API code
├─ packages/
│  ├─ ai-core/         # Agent orchestration, LLM wrappers
│  ├─ ai-plugins/      # Plugin adapters
│  ├─ ui/              # Shared components
├─ scripts/
│  ├─ local-setup.sh
├─ prisma/             # DB schema & migrations (if used)
├─ .env.example
├─ package.json
├─ tsconfig.json
└─ README.md
```

Do modify the map to reflect actual repository layout. This document assumes there is an ai-core package (or folder) where agents and orchestration code live.

localStorage schema

When the frontend uses localStorage to persist UI state, drafts, or agent contexts, define a clear schema to avoid collisions. Example top-level keys and schema:

- Key: aos:ui:settings
  - Type: JSON
  - Example value:

```json
{
  "theme": "dark",
  "editorFontSize": 14,
  "lastSeenReleaseNotes": "2025-01-15"
}
```

- Key: aos:agent:session:<sessionId>
  - Type: JSON
  - Description: Stores an agent session, conversation history and metadata. TTL may be handled by the app.
  - Example value:

```json
{
  "sessionId": "abc123",
  "agentId": "code-composer",
  "createdAt": 1710000000000,
  "lastActiveAt": 1710000030000,
  "messages": [
    {"role":"system","content":"You are helpful"},
    {"role":"user","content":"Create a unit test for X"},
    {"role":"assistant","content":"Here's a test..."}
  ],
  "metadata": {"projectRoot": "/user/home/project", "branch": "feat/1"}
}
```

- Key: aos:agent:draft:<agentId>
  - Type: JSON
  - Example:

```json
{ "agentId": "file-refactorer", "draftConfig": { "maxTokens": 800, "safetyLevel": "standard" } }
```

Naming conventions and TTL

- Prefix all keys with `aos:` to avoid collisions.
- For session keys include sessionId or userId to separate data.
- Consider size limits and avoid storing large embeddings or binary data in localStorage; use IndexedDB for large payloads.

Types to add (TypeScript)

Add or maintain shared types for agents and the data they exchange. Place these in packages/ai-core/src/types or a shared types package. Example types to add to the repo:

```ts
// packages/ai-core/src/types/agent.ts
export type Role = 'system' | 'assistant' | 'user' | 'tool';

export interface AgentMessage {
  id: string; // uuid
  role: Role;
  content: string; // raw text or JSON-stringified payload
  timestamp: number;
  metadata?: Record<string, any>;
}

export interface AgentSession {
  sessionId: string;
  agentId: string;
  createdAt: number;
  lastActiveAt: number;
  messages: AgentMessage[];
  state?: Record<string, any>;
}

export interface AgentConfig {
  agentId: string;
  name: string;
  description?: string;
  maxTokens?: number;
  temperature?: number;
  safetyLevel?: 'strict' | 'standard' | 'relaxed';
  tools?: string[]; // list of tool identifiers
}
```

If the project uses zod or io-ts for runtime validation, add corresponding validators to avoid mismatches between runtime data and TS types.

Agent orchestration types

```ts
// packages/ai-core/src/types/orchestration.ts
export interface ToolCall {
  toolId: string;
  arguments?: Record<string, any>;
}

export interface AgentStepResult {
  ok: boolean;
  output?: string | any;
  toolCalls?: ToolCall[];
  error?: string;
}
```

Agent usage recipes

This section provides recipes for common agent tasks: code writing, refactoring, PR drafting, unit-test generation, and triage.

1) Code Composer (generate code snippets or file templates)

- When to use: creating new modules, stubs, or helper functions.
- Steps:
  - Open a new session with agentId `code-composer`.
  - Provide a short spec and required file path.
  - Ask agent to output a code block with only the file contents and no explanation.
- Example prompt:

```
You are code-composer. Create a TypeScript module at src/lib/utils/arrayUtils.ts that exports a function groupBy<T>(arr: T[], selector: (item: T) => string): Record<string, T[]> with comments and unit tests.
```

2) Refactor Agent (apply scoped edits)

- When to use: change a function signature across files or rename a prop.
- Steps:
  - Provide repository context: project root, target files or search pattern, and test commands.
  - Ask for a patch or a set of file diffs.
  - Validate generated code locally with linters/tests before committing.

3) PR Drafter (generate PR description and tests)

- When to use: create PR templates for human reviewers.
- Steps:
  - Provide summary of changes and list of modified files.
  - Request a short changelog entry, testing instructions, and checklist.

4) Unit Test Generator

- When to use: generate unit tests for functions or components.
- Steps:
  - Provide the function/component source and desired testing framework.
  - Ask agent to generate tests and mock behaviors.
  - Run tests locally and iterate.

Agent orchestration patterns

- System prompt: keep a minimal but strict system prompt to control outputs (e.g., JSON only when needed).
- Tooling: prefer returning structured JSON for programmatic steps and provide a human-friendly summary.
- Validation: always run the project's test suite on agent-generated code before merging.

Examples

Example 1 — Create a new helper and test

- Prompt to agent:

```
Write a TypeScript helper that deeply clones an object, accepts a generic type, and write a Jest test that verifies cloning nested objects and arrays.
```

- Steps to validate locally:

```bash
# run tests only for the changed file or package
npm run test -- packages/ai-core/src/utils/clone.test.ts
```

Example 2 — Generate PR description

- Prompt to agent:

```
I'm adding a new feature to store analytics. Create a PR description with motivation, changes, migration steps, and testing instructions. Keep it under 400 words.
```

- Use the output as the PR body when opening a pull request.

Common workflows

- New agent feature
  1. Create types and interfaces in ai-core/src/types.
  2. Add agent implementation under ai-core/src/agents.
  3. Add unit tests and integration tests.
  4. Add E2E recipe if applicable.

- Updating agent config
  1. Modify agent config file or DB schema.
  2. Add migration if persistent store is used.
  3. Update docs and the onboarding file.

Testing & QA

- Unit tests: Jest or Vitest, run with `npm test`.
- Integration tests: start local server and API mocks.
- E2E tests: Playwright or Cypress.
- Linting: run `npm run lint` and `npm run format` before PRs.
- CI: ensure all PRs have passing checks; fix flakiness in tests by isolating external calls.

Performance & resource usage

- LLM calls can be costly; cache responses when appropriate and avoid excessive parallel requests.
- Use streaming modes or partial results for long-running responses.

Monitoring & telemetry

- Instrument agent actions with metadata for observability: agentId, sessionId, prompt hash, latency, token usage, and success/failure.
- Sanitize any PII before sending to logs or telemetry.

Security & safety rules

Follow these rules strictly when building or running agents:

1. Never log or persist API keys, secrets, or PII in clear text. Use environment variables and secrets management.
2. Always sanitize user inputs before passing them to tools or shells. Avoid constructing shell commands from untrusted input.
3. Rate-limit and circuit-breaker on LLM calls to avoid runaway costs.
4. Enforce content safety: use classifiers or heuristics to detect and block toxic, illegal, or policy-violating outputs.
5. For code-modifying agents:
   - Require human review for mergeable PRs produced by agents.
   - Run full test suite automatically and require passing results.
   - Prefer sandboxed execution for any code the agent runs.
6. Supply strict system prompts and response schemas for critical automations (e.g., deployments, DB migrations).
7. If agents can access external resources (GitHub, cloud infra), use least-privilege credentials and scoped tokens.

Example safety checklist before merging agent-generated code

- [ ] Tests passing locally and in CI
- [ ] Lint and format applied
- [ ] Human-reviewed PR description and code
- [ ] No secrets in diffs
- [ ] Rollback plan documented if change affects infra

Contribution process

- Fork -> Branch -> Commit -> PR
- Use conventional commit messages (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `perf:`, `test:`). Example commit used for this doc: `docs: add Developer AI onboarding`.
- Provide screenshots, logs, and reproduction steps for bugs.

FAQ

Q: Where do I configure the LLM provider?
A: Check packages/ai-core/config or .env.example for AI_PROVIDER and provider-specific keys.

Q: How do I test agent output locally?
A: Run the dev server, start mock provider or use recorded responses, and run the test suite against the agent.

Q: Can agents push commits or open PRs automatically?
A: They can if configured with scoped automation tokens, but require human approval and strict safeguards.

Closing notes

Treat AI agents as developer-assistants, not autonomous operators. They accelerate tasks but require human oversight. Use the patterns in this onboarding sheet to build safe, testable, auditable integrations.

If you'd like this doc expanded with concrete repo-specific examples (actual file paths, exact npm scripts, or tailored agent recipes), tell me which area to augment and I'll update the file.

---

## 8. Agent Invocation Mechanics (How to spawn and run agents)

Purpose: describe the precise mechanics the Developer AI and human maintainers should use to "spawn" an agent and integrate its output.

1. Agent concept
   - Agents are prompt templates in `.claude/agents/*.md`. They are not separate services by default — they are a standardized prompt + toolset that the Developer AI or humans use to execute domain tasks.
2. When to spawn
   - Use agents for structured, repeatable tasks (create wizard, type-fix errors, validate schema).
3. How to spawn (manual / programmatic)
   - Manual:
     1. Open the agent file, e.g. `.claude/agents/wizard-builder.md`.
     2. Copy the "system" instructions and append a short task section containing:
        - repository path
        - target files (or search patterns)
        - high-level acceptance criteria
        - any constraints (no changes to protected files)
     3. Send the prompt to the AI model (Claude / local agent runner).
   - Programmatic (recommended for repeatable swarms):
     1. Construct a JSON job payload:
        {
          "agent": "wizard-builder",
          "task": "Create a new SomaticWizard with local storage and tests",
          "files": ["components/wizards/SomaticWizard.tsx"],
          "constraints": { "noProtectedFiles": true }
        }
     2. Call your orchestration entrypoint (e.g., intelligenceHub.agentRun(payload)) which:
        - loads the agent prompt
        - attaches repo context (file contents or diffs)
        - runs the agent with structured output schema (prefer JSON)
4. Output format and validation
   - Always ask agents to return structured JSON for any file patches:
     {
       "files": [{ "path": "components/...", "contents": "..." }],
       "tests": [{ "path": "tests/...", "contents": "..." }],
       "errors": []
     }
   - Validate the agent output with Zod schemas before applying patches.
5. Escalation rules
   - If an agent returns ambiguous instructions or fails schema validation, escalate to `llm-debugger` (human-in-loop).
6. Example "spawn" snippet (pseudo)
   - see `tools/agent-runner.sample.ts` in repo (or use intelligenceHub.runAgent(agentId, task, options)).

## 9. Minimal Wizard Template (copyable starter)

Purpose: provide a standard, testable wizard skeleton the AI or human can use as a starter.

- File: components/wizards/MinimalWizard.tsx
- Behavior: lazy-loads, persists state to aura- prefixed key, calls intelligenceHub for guidance.

```tsx
// components/wizards/MinimalWizard.tsx
import React, { useEffect, useState } from 'react';
import { callGrokThenGeminiJson } from '@/services/intelligenceHub';
import { writePersisted, readPersisted } from '@/lib/auraStorage';

type WizardState = {
  step: number;
  answers: Record<string, any>;
  startedAt?: string;
};

const STORAGE_KEY = 'aura-minimal-wizard';

export function MinimalWizard() {
  const [state, setState] = useState<WizardState>(() => {
    const saved = readPersisted<WizardState>(STORAGE_KEY);
    return saved ?? { step: 0, answers: {}, startedAt: new Date().toISOString() };
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Debounced save for autosave flows:
    writePersisted(STORAGE_KEY, state);
  }, [state]);

  async function next(answer: any) {
    setState((s) => ({ ...s, step: s.step + 1, answers: { ...s.answers, [s.step]: answer } }));
    // Example AI call to provide guidance for step
    setLoading(true);
    try {
      const prompt = `Wizard step ${state.step} context: ${JSON.stringify({ ...state.answers, answer })}`;
      const response = await callGrokThenGeminiJson('MinimalWizard', prompt, 'gemini-2.5-flash', /* zod schema omitted */ null);
      // Merge suggested guidance into state or UI as needed
      console.debug('AI guidance:', response);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div>Loading guidance…</div>;

  return (
    <div role="region" aria-labelledby="minimal-wizard-title">
      <h2 id="minimal-wizard-title">Minimal Wizard</h2>
      <p>Step: {state.step}</p>
      <button onClick={() => next({ value: 'example' })}>Next</button>
    </div>
  );
}

export default MinimalWizard;
```

Notes:
- Use `writePersisted` for autosave; `writePersistedImmediate` for explicit final save.
- Wrap AI calls with Zod-based schema validation so UI never consumes invalid JSON.

## 10. Schema Migration Pattern (localStorage)

Goal: explicit versioning, safe migrations, and safe rollbacks.

1. Versioned wrapper (recommended)
```ts
type Persisted<T> = {
  v: number;         // schema version
  ts: number;        // timestamp (ms)
  d: T;              // payload
};
```

2. Write helper (example snippet)
```ts
function writeVersioned<T>(key: string, payload: T, version = 1) {
  const wrapper: Persisted<T> = { v: version, ts: Date.now(), d: payload };
  writePersistedImmediate(key, wrapper);
}
```

3. Read + migrate pattern
```ts
function readVersioned<T>(key: string, currentVersion: number, migrate?: (old: any, oldV: number) => T): T | null {
  const raw = readPersisted<any>(key);
  if (!raw) return null;

  if (raw.v === currentVersion) return raw.d as T;

  if (migrate) {
    try {
      const migrated = migrate(raw.d, raw.v);
      writeVersioned(key, migrated, currentVersion);
      return migrated;
    } catch (e) {
      console.error('Migration failed for', key, e);
      // fallback to null or safe default
      return null;
    }
  }

  // No migration available — do not attempt unsafe conversions
  return null;
}
```

4. Migration principles
   - Always backup the previous value before migration (export to a `.backup.json` or an `aura-backup-<timestamp>` key).
   - Add a unit test for each migration step.
   - Make migrations idempotent.

## 11. Error Recovery &amp; Rollback Playbook

When something breaks (deploys or agent-created change):

1. Immediate mitigation (minutes)
   - Revert the PR on GitHub: `gh pr revert <pr-number>` or `git revert <commit>` on main and push.
   - If localStorage migration caused data loss risk: restore from backup key (e.g., `aura-backup-<timestamp>`).
