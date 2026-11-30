---
name: frontend-architecture
description: Use when structuring a React or Next.js frontend - server vs client components, data fetching, state management, forms, design tokens, component organisation, performance and accessibility - or when the frontend gets tangled, slow or inconsistent. Gives clear defaults so AI-generated UI code stays consistent.
---

# Frontend architecture (Next.js App Router defaults)

Inconsistent frontends come from every screen solving the same problem differently. Pick these
defaults once, write them into `spec/spec.md`, and follow them everywhere. Check current APIs with
context7 (`nextjs` MCP shows live errors).

## 1. Where code runs
- **Server components by default**: fetch data on the server, no loading waterfalls, no keys in the browser.
- **Client components** (`'use client'`) only for interactivity: forms, animations, 3D, charts, local
  state. Keep them small leaves; pass server data in as props.
- Mutations: **server actions** (with zod validation, see backend-patterns) or route handlers for
  anything called by non-React clients. Revalidate the affected path/tag after a write.

Next.js 16 notes from practice runs: dynamic routes such as `/solve/[id]` fail the build with
"blocking-prerender-dynamic" unless you add `generateStaticParams` (known ids) or wrap the dynamic part
in `<Suspense>`; read `node_modules/next/dist/docs/` for the installed version. `next dev` writes an
`AGENTS.md` into the app folder: commit it.

SSR pitfalls seen in practice: SVG coordinates computed with `Math.cos`/`Math.sin` can differ in the last
digit between Node and the browser and cause hydration errors: round them (`toFixed(2)`) or render static
art in a server component. Literal `//` in JSX text needs `{'// '}` (lint rule `react/jsx-no-comment-textnodes`).
Avoid `setState` inside effects for values you can derive.

## 2. State: pick the right home
| State | Tool |
|---|---|
| Server data (lists, records) | fetched in server components; on the client **TanStack Query** if it needs refetching/polling |
| URL state (filters, tabs, search, pagination) | search params (`nuqs` makes it typed); shareable and survives reload |
| Form state | **react-hook-form** + zod resolver, same schema as the server |
| Small global UI state (theme, open panels, 3D scene state) | **Zustand** |
| Local component state | `useState` |
Never copy server data into global state "just in case".

## 3. Components and design system
- `components/ui/`: shadcn primitives restyled from `spec/design-brief.md`. Never edit per screen.
- `features/<name>/components/`: composed, feature-specific components.
- Design tokens as CSS variables (Tailwind v4 `@theme`): colours, radius, font families, spacing scale,
  shadows, motion durations. No raw hex or arbitrary px values in feature code.
- Variants with `cva` instead of conditional class soup; `cn()` to merge classes.
- One layout component per page type (marketing, app shell, full-screen experience).

## 4. Performance budget (judges notice jank)
- Largest Contentful Paint under 2.5 s on the live link; no layout shift on load.
- `next/image` for images (sizes set), `next/font` for fonts (self-hosted, no flash).
- Heavy client pieces (3D canvas, charts, editors, maps) via `dynamic(() => import(...), { ssr: false })`
  with a designed placeholder.
- Animate `transform` and `opacity` only; respect `prefers-reduced-motion`.
- Lists over ~200 items: virtualise (TanStack Virtual) or paginate.

## 5. Accessibility (also a judging criterion in many events)
Semantic HTML (`button`, `nav`, `main`, headings in order), labels on inputs, visible focus, Radix/shadcn
primitives for dialogs and menus (focus trapping done), alt text, contrast AA.

## 6. Data and AI in the UI
- Loading: `loading.tsx` skeletons that match the final layout; Suspense around slow parts.
- Errors: `error.tsx` per route segment with a retry button.
- AI: stream tokens (`useChat` from `@ai-sdk/react`), render tool results as components (generative UI),
  show sources, allow stop and retry.
- Optimistic updates for likes, toggles and list adds (`useOptimistic`).

## 7. Consistency check (run before feature freeze)
- Same button, input, card and spacing components on every screen?
- Every page has a title, loading, empty and error state?
- No client component that only renders static content?
- `npm run build` clean, no hydration warnings in the console?
