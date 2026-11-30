---
name: backend-patterns
description: Use when building the backend of a web app - API routes, server actions, database schema, auth checks, file uploads, background jobs, webhooks, caching, error handling or security - or when the user says the backend is messy, insecure or breaks. Hackathon-sized patterns that hold up when a judge pokes at them.
---

# Backend patterns (hackathon-sized, judge-proof)

Goal: a backend that never crashes on the demo path, never leaks a key, and can be explained in one
diagram. Not: microservices, Kubernetes, self-hosted queues.

## 1. Shape of every endpoint (Next.js route handler or server action)
```ts
// app/api/items/route.ts
import { z } from 'zod';
const Body = z.object({ title: z.string().min(1).max(200), tags: z.array(z.string()).max(10).default([]) });

export async function POST(req: Request) {
  const user = await requireUser(req);                 // 1. who is calling (401 if nobody)
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: 'invalid_input', issues: parsed.error.issues }, { status: 400 }); // 2. validate
  await limitOrThrow(`items:${user.id}`);              // 3. rate limit writes and AI calls (ai-guardrails)
  try {
    const item = await db.insert(items).values({ ...parsed.data, ownerId: user.id }).returning(); // 4. do one thing
    return Response.json(item[0], { status: 201 });
  } catch (err) {
    console.error('items.create', { userId: user.id, err });   // 5. log with context, never the secret
    return Response.json({ error: 'server_error' }, { status: 500 }); // 6. generic message to the client
  }
}
```
Rules: validate every input with zod (body, query, params, webhook payloads); check ownership on every
read and write (`where ownerId = user.id`, or Supabase row-level security); return the same error shape
everywhere (`{ error: code, ... }`); one route = one job.

## 2. Data model
- Write the schema for the **hero feature only** first. Tables: plural nouns, `id` (uuid),
  `created_at`, `owner_id`; foreign keys with `on delete cascade` where it makes sense.
- Use an ORM with types end to end: **Drizzle** (SQL-like, light) or Supabase generated types.
  Migrations in the repo, never hand edits in the dashboard on the last night.
- Index what you filter or sort by. Paginate lists (`limit` + cursor), never return a whole table.
- A seed script with realistic demo data (names, dates, numbers that tell the story) is part of the
  backend. Empty databases kill demos.

## 3. Auth and security checklist (OWASP basics that judges and CTF-minded people try)
- Never build auth: Supabase Auth, Clerk or Better Auth. Protect routes on the server, not just by
  hiding buttons.
- Secrets only on the server (`process.env`, Vercel env vars); only `NEXT_PUBLIC_*` reaches the browser.
  Validate env at startup with zod so a missing key fails loudly at boot, not mid-demo.
- Supabase: row-level security **on** for every table, policies per operation. The anon key is public.
- No SQL string concatenation (ORMs and parameterised queries only). No `dangerouslySetInnerHTML`
  with user or model output. Uploads: check type and size, store in object storage, serve via signed URLs.
- Webhooks (Stripe, GitHub): verify the signature, make handlers idempotent (store the event id).
- CORS: only your own origin unless the API is meant to be public.

## 4. Slow or long work
- Under ~10 s: do it in the request and stream progress (AI SDK streaming, Server-Sent Events).
- Longer or retry-worthy (scraping, video, batch AI): a managed job runner with a free tier:
  **Inngest** or **Trigger.dev** (durable steps, retries), or **Vercel Cron** for schedules.
  Store a `jobs` row with status; the UI polls or subscribes (Supabase Realtime) and shows progress.
- Precompute anything the demo needs that is slow or flaky, and label it honestly.

## 5. Caching
- Cache expensive, repeatable reads: Next.js data cache / `unstable_cache` or `'use cache'` (check
  context7 for the current API), Upstash Redis for shared values, a DB table for AI results keyed by a
  hash of the input.
- Static what can be static. Images through `next/image`.

## 6. Python services
For ML or scraping, a small **FastAPI** app: pydantic models for input/output (same rule as zod),
`/health` endpoint, CORS limited to the frontend origin, deployed to Render, Railway or Hugging Face
Spaces. The frontend calls it through a Next.js route so keys and URLs stay server-side.

## 7. Before calling the backend done
- Hit every route with bad input, no auth and another user's id: expect 400, 401, 403/404.
- Kill the network / the AI provider once: the UI shows a recovery state, nothing crashes.
- `README` has the architecture diagram (system-design skill) and how to run it with one command.
