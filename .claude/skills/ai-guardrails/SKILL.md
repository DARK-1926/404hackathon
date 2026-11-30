---
name: ai-guardrails
description: Use whenever an app calls an LLM or any paid or quota-limited API (chat, generation, embeddings, image, speech) - for rate limiting, cost and token budgets, abuse protection, provider 429s, fallbacks, caching, prompt-injection basics and a demo mode that cannot fail. Also use when the user asks about rate limiting or protecting an AI feature.
---

# AI guardrails: rate limits, budgets, fallbacks

A public demo link with an open AI endpoint gets abused or burns the free quota during judging.
Every AI route gets the five layers below. Verify package APIs with context7 before coding.

## 1. Rate limit per user and per IP (shared store, not memory)
Serverless instances do not share memory, so use **Upstash Redis** (free tier) with `@upstash/ratelimit`.
```ts
// lib/ratelimit.ts
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
const redis = Redis.fromEnv(); // UPSTASH_REDIS_REST_URL / _TOKEN in env, never in code
export const aiLimit = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(10, '60 s'), prefix: 'rl:ai' });
export const aiDaily = new Ratelimit({ redis, limiter: Ratelimit.fixedWindow(100, '1 d'), prefix: 'rl:ai-day' });

export function clientKey(req: Request, userId?: string) {
  return userId ?? req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'anon';
}
```
```ts
// in the route, before calling the model
const key = clientKey(req, user?.id);
const [minute, day] = await Promise.all([aiLimit.limit(key), aiDaily.limit(key)]);
if (!minute.success || !day.success)
  return Response.json({ error: 'rate_limited', retryAfter: Math.ceil((minute.reset - Date.now()) / 1000) },
                       { status: 429, headers: { 'Retry-After': String(Math.max(1, Math.ceil((minute.reset - Date.now()) / 1000))) } });
```
No Upstash? Supabase table with `(key, window_start, count)` and an atomic upsert works too. In-memory
`Map` only for local dev. Optional extra: a Vercel WAF rate-limit rule on `/api/chat`.

## 2. Cap the cost of each call
- Set `maxOutputTokens` (AI SDK) or `max_tokens`; cap input length with zod (`z.string().max(4000)`);
  trim chat history to the last N turns or a summary.
- Pass `abortSignal: req.signal` so a closed tab stops the generation.
- Pick the cheapest model that passes your evals; route only hard cases to the big model.
- Track tokens per user (the AI SDK `onFinish` gives `usage`) and stop at a daily budget.

## 3. Survive provider failures
- On 429/5xx from the provider: retry with exponential backoff and jitter (2-3 tries max), then fall
  back to a second provider or model (AI SDK makes swapping providers one line), then to a cached
  answer with a visible "cached" label.
- Timeouts: 30 s for chat, show progress; never a frozen spinner.
- UI handles `429` from your own API: a friendly message with the retry time, button disabled until then.

## 4. Cache and demo mode
- Cache by `hash(model + system prompt + input)` in Redis or a DB table; identical demo questions come
  back instantly and cost nothing.
- `DEMO_MODE=1` env flag: the scripted demo inputs return pre-recorded responses (streamed with a small
  delay so it still looks live). Say in the README that demo mode exists. Judges forgive cached; they
  do not forgive a crash.

## 5. Abuse and prompt-injection basics
- The system prompt is not a secret and not a security boundary: put rules that matter in code
  (tool allow-lists, ownership checks, max actions per request).
- Treat model output as untrusted: validate structured output with zod, render as text or sanitised
  markdown, never `eval` or raw HTML.
- Tools the model can call act **as the user**, with the user's permissions, never with an admin key.
- Content from users, files or web pages that goes into a prompt can contain instructions; keep it in a
  clearly delimited block and do not give that turn dangerous tools.
- Optional: Cloudflare Turnstile (free) on anonymous AI forms to stop bots.

## 6. Local and reasoning models
- Reasoning models (gemma4, qwen3, deepseek-r1) "think" first by default and can spend the whole
  `maxOutputTokens` on hidden reasoning, returning empty text. For short replies, turn it off: Ollama's
  OpenAI-compatible API accepts `reasoning_effort: "none"`; in the AI SDK pass
  `providerOptions: { <providerName>: { reasoningEffort: 'none' } }`. Check the raw response once with curl.
- A local model means no free live link. Decide the hosted provider in hour 1 (a free Gemini API key
  from Google AI Studio works) and keep the local model as the offline fallback.

## Checklist before the link goes public
- [ ] Per-minute and per-day limits on every AI and paid route, tested by spamming it (expect 429).
- [ ] `maxOutputTokens` and input length caps set.
- [ ] Provider down → fallback or cached answer, UI shows it.
- [ ] Keys only in server env; the network tab shows no key.
- [ ] Demo mode works with the network to the provider blocked.
