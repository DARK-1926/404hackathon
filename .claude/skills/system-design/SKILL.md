---
name: system-design
description: Use when planning the architecture of a project, when the user asks how components should connect, when a judge or the rubric asks about scalability, technical depth or architecture, or before writing the README architecture section. Produces a hackathon-sized design and a credible scaling story without building infrastructure.
---

# System design for hackathons

Judges score "technical depth" by how clearly you explain the system, not by how many services run.
Build the smallest system that delivers the hero feature; **explain** how it would scale.

## 1. Design in 15 minutes (write to `spec/architecture.md`)
1. **Actors and the hero flow**: who does what, in the order of the demo (from `spec/demo.md`).
2. **Components**: client, API, database, AI/model, external APIs, job runner. Each with one sentence of
   responsibility. If two components have the same sentence, merge them.
3. **Data**: the 3-6 core entities and their relations; which data is read-heavy, which is write-heavy.
4. **The hard part**: the one thing that is slow, expensive, unreliable or novel (an LLM call, a model
   inference, a scrape, realtime sync). Design around it: stream it, cache it, queue it, or precompute it.
5. **Failure modes**: what happens when each external dependency is down (ai-guardrails for AI).
6. **Diagram** in Mermaid, which GitHub renders in the README:
```mermaid
flowchart LR
  U[User] --> W[Next.js app on Vercel]
  W -->|server actions| DB[(Supabase Postgres)]
  W -->|stream| AI[LLM via AI SDK]
  W -->|enqueue| J[Inngest job]
  J --> DB
  W -.->|rate limit, cache| R[(Upstash Redis)]
```

## 2. Choosing patterns (pick the simplest that works)
| Need | Hackathon choice | Say "at scale we would..." |
|---|---|---|
| CRUD + auth | Next.js + Supabase | read replicas, connection pooling (Supavisor) |
| Live updates | Supabase Realtime or Convex | pub/sub with fan-out workers |
| Slow work | Inngest / Trigger.dev job + status row | dedicated queue (SQS, Kafka) and workers |
| Search over text | Postgres full-text or pgvector | dedicated vector DB, hybrid search, re-ranking |
| Expensive AI | cache + small model first | semantic cache, batch inference, fine-tuned small model |
| Files | Supabase Storage + signed URLs | CDN, background thumbnailing |
| Spiky traffic | serverless + rate limits | autoscaling, back-pressure, circuit breakers |

## 3. The numbers judges like (estimate, label as estimates)
Back-of-envelope: users/day, requests per user, payload size, AI cost per request
(tokens x price), latency budget (UI responds under 100 ms, first AI token under 1-2 s).
"At 10k daily users and 5 AI calls each, about $X/day with caching hitting 60%" is a strong slide.

## 4. Principles to keep the code designable
- Separate the **domain logic** (pure functions: scoring, matching, pricing) from I/O (DB, HTTP, AI).
  Pure logic is testable and is the part you show in the technical walkthrough.
- One source of truth per piece of data; derive the rest.
- Idempotent writes for anything retried (jobs, webhooks).
- Make the expensive path observable: log duration and token count per AI call.

## 5. Output
- `spec/architecture.md` with the diagram, component list, hard part and failure modes.
- README section "Architecture" (diagram + 5 bullets) and one pitch slide.
- Prepare 3 answers: "How does it scale?", "What if the AI is wrong?", "What did you build vs use?"
