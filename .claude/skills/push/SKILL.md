# Push Skill

Safe end-of-session git workflow: status → selective stage → build → commit → push.

## Steps

1. **`git status`** — show all changed and untracked files
2. **Selective staging** — only stage files related to the current task. If it's unclear which files belong, ask the user before staging anything.
3. **`npm run build`** — must pass clean. If it fails, fix all errors before proceeding. Do not push a broken build.
4. **Pre-push checklist:**
   - No Lucide icon imports in staged files
   - All new files are included in the staged set
   - `git diff --staged` confirms no unrelated files
   - Any AI model references match the proxy whitelist in `.env.local`
5. **Commit** with a descriptive conventional commit message (`feat/fix/chore/refactor/style` prefix). Pass via heredoc.
6. **`git push`** to the current branch.

## Rules

- Never use `git add -A` or `git add .` — always add files by name
- Never skip the build step
- Never amend a previous commit — always create a new one
- If any checklist item fails, fix it and restart from step 3
