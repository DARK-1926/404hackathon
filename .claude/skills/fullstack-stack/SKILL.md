---
name: fullstack-stack
description: Use when starting a web app, choosing a stack, adding a backend, database, auth, file upload, realtime, payments or AI features (chat, streaming, structured output, generative UI), or when the user asks how to build the full-stack part fast. Picks proven tools and the connected MCP servers instead of hand-rolling infrastructure.
---

# Full-stack in a hackathon

Rule from the user's history: the rubric scores what judges see working, not infrastructure.
H2F spent hours on Prometheus/Grafana/Celery the rubric never scored; Ropar never got a live link.
So: managed services, one deploy target, seed data, and every hour on the hero feature.

## Default stack (versions current as of late 2026; check with context7 before coding)
| Layer | Pick | Why |
|---|---|---|
| App | **Next.js 16** (App Router, TypeScript) | One codebase for UI + API routes + server actions; deploys to Vercel in one command |
| UI | **shadcn/ui** + Tailwind, restyled to `spec/design-brief.md` | Accessible components you own; the `shadcn` MCP installs them |
| DB + auth + storage | **Supabase** (Postgres, Auth, Storage, Realtime) | Free tier, row-level security, the `supabase` MCP manages schema and data |
| Realtime-first apps | **Convex** (instead of Supabase) | Reactive queries without websocket plumbing; great for collaborative/live demos |
| Auth alternatives | Supabase Auth (default), Clerk (fastest UI), Better Auth (self-hosted) | Pick one in the spec; never build auth |
| AI features | **Vercel AI SDK** (`ai` v7, `@ai-sdk/react`) | Streaming chat, tool calling, structured output (`generateObject` with zod), many providers |
| Validation | **zod** | Shared schemas for forms, API input and AI structured output |
| Payments demo | Stripe in **test mode** only | Test cards; never real keys in a hackathon |
| Deploy | **Vercel** (`hackkit deploy`) | Preview per push, prod for judges |
Python back end needed (ML model, scraping)? Keep the UI on Next.js/Vercel and expose the Python part
as a small FastAPI service (Render/Hugging Face Spaces), or precompute results into Supabase.

## Connected tools (run `hackkit connect <name>`, then check `/mcp`)
- `shadcn`: search and add registry components. `nextjs`: read live build and runtime errors from the
  running dev server instead of guessing. `supabase`: create tables, policies, seed data, inspect logs.
- `graphify`: when you inherit a large codebase or SDK, query its graph instead of grepping.
- `ponytail`: keeps generated code minimal (use `lite`/`full`).
- `stitch` / `21st`: screen concepts and component search (art-direction skill).

## Scaffolding next to the kit files
`create-next-app` (Next 16) writes its own `AGENTS.md` / `CLAUDE.md`. Scaffold into a subfolder
(`npx create-next-app@latest web ...`) so the kit's manual stays intact. If you scaffold into the project
root, run `git restore AGENTS.md CLAUDE.md` afterwards and append Next's short block to the end.

## Build order (maps to the scope-guard timeline)
1. Skeleton: `create-next-app`, shadcn init, design tokens from the brief, one page, **deploy** (hour 2-3).
2. Data: Supabase project, schema for the hero feature only, seed script with realistic demo data,
   row-level security on (or a single demo user).
3. Hero feature end to end, including loading, empty and error states.
4. AI feature (if any) with streaming and a deterministic fallback (cached response) for the demo.
5. `spec/demo-steps.json` + `hackkit demo check` against local and live URLs.
6. Polish, then `hackkit demo record`.

## AI features that impress (research-backed, verify APIs with context7)
- **Structured output** with zod schemas instead of parsing free text: reliable UIs from model output.
- **Generative UI / tool calling**: the model calls typed tools; the UI renders a component per tool
  result (cards, charts, forms) instead of a wall of text.
- **Grounded answers with citations**: retrieval over the user's data (rag pack: ontology-guided
  GraphRAG for relational questions), showing the sources in the UI.
- **Evals for the AI feature** (agentic pack `agent-evals`): "passes 18/20 golden cases" in the README.

## Related skills
`backend-patterns` (endpoint shape, schema, security), `ai-guardrails` (rate limits for every AI
route), `system-design` (architecture + scaling story), `frontend-architecture`, `code-quality`,
`ux-principles`.

## Do not
- Run your own Redis, queues, monitoring stacks or Kubernetes in a 24-48h event unless the rubric asks.
- Ship Windows-only launch scripts as the way to run the project; the live link is the way.
- Put secrets in the client: only `NEXT_PUBLIC_*` values reach the browser; keys live in Vercel env vars.
