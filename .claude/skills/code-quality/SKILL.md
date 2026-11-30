---
name: code-quality
description: Use when starting a codebase, after the AI has generated a lot of code, when changes keep breaking other things, before the repo is shared with judges, or when the user asks for good coding practices, clean code, structure, tests or refactoring. Keeps AI-written code small, typed, tested and readable.
---

# Code quality for AI-built projects

AI breaks code when the codebase is big, untyped and untested: every change is a guess. These habits
keep each change small and checkable. They cost minutes and save the last night.

## 1. Set up once (hour 1)
- TypeScript `strict: true`. Python: type hints + pydantic models at boundaries.
- **Biome** (one fast tool for lint + format) or ESLint + Prettier, run on save and before commit.
- Env validated with zod at startup (`lib/env.ts`), `.env.example` committed.
- Folder layout by feature, not by file type:
```
app/(routes)        pages and route handlers, thin
features/<name>/    components, actions, queries, schema.ts, logic.ts (pure)
components/ui/      shadcn primitives
lib/                db, env, ratelimit, utils
tests/              unit (vitest) and e2e (playwright)
```

## 2. Rules for every change
- One task per change; touch the fewest files. If a change needs more than ~5 files, plan first.
- Read the file before editing it; follow its existing patterns instead of inventing new ones.
- Functions do one thing, under ~40 lines; name things by what they mean (`overdueInvoices`, not `data2`).
- Pure logic (calculations, scoring, parsing) in `logic.ts` with no I/O, so it can be unit tested.
- Types and zod schemas are shared between client, server and AI structured output; never `any`.
- Handle errors where you can do something about them; otherwise let them reach one error boundary
  (`error.tsx`) and one API error shape.
- No dead code, commented-out blocks, `console.log` spam, unused deps or duplicate components.
- Comments explain **why**, not what.

## 3. Tests that pay off in 24-48h
- **Vitest** unit tests for the pure logic of the hero feature (5-10 cases, including edge cases).
- **Playwright** e2e for the demo path only (`hackkit demo check` already drives it).
- AI features: a small golden-set eval (agentic pack `agent-evals`).
- Run tests before saying a task is done. A red test is information, not something to delete.

## 4. When the AI keeps breaking things
1. Stop adding features. `git log --oneline` and find the last good checkpoint.
2. Write a failing test that shows the bug, then fix until it passes.
3. If the same file keeps breaking, it is too big: split it by responsibility first.
4. After 2 failed attempts, use the `unstuck` skill.

## 5. Repo hygiene before judges open it
- README: what, live link, screenshot, how to run (one command), architecture, tech, team.
- No secrets, `.env`, logs, db dumps, `node_modules`, giant binaries in git.
- Meaningful commit messages for the main milestones.
- `npm run lint`, `npm run build` and tests pass on a clean clone.

## Surgical changes (from Karpathy's coding guidelines and superpowers)
- State assumptions before coding; ask when a requirement has two readings.
- Change only what the task needs. No drive-by refactors, renames or "improvements".
- The simplest code that passes the done-check; no abstractions for one caller.
- Done means verified: run it and show the output before saying it works.
