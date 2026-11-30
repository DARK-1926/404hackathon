---
name: ux-principles
description: Use when designing screens, flows, onboarding, forms, dashboards or navigation, when the user asks about UI/UX, design principles, layout, typography, colour, spacing or where to find inspiration, or when an app works but feels confusing or amateur. Complements art-direction (the look) with usability (how it works).
---

# UX principles and inspiration

`art-direction` decides how it looks. This skill makes sure a judge understands it in 5 seconds and
never gets lost. Apply it while writing `spec/demo.md` and every screen.

## 1. The 5-second test (most important)
A judge sees the first screen for 5 seconds. They must know: what this is, who it is for, and what to
do next. One headline that states the outcome, one primary action, one visual that proves it.

## 2. Laws worth remembering (lawsofux.com)
- **Hick**: fewer choices, faster decisions. One primary button per screen; hide the rest in menus.
- **Fitts**: important targets are big and close to where the cursor or thumb already is.
- **Jakob**: users expect your app to work like the apps they know. Be original in the look, conventional
  in the controls (search top, settings in a menu, logo goes home).
- **Miller / chunking**: group information into 3-7 chunks; long forms become steps.
- **Doherty threshold**: respond within ~400 ms; if slower, show progress immediately (optimistic UI,
  skeletons, streamed text).
- **Peak-end rule**: people remember the best moment and the ending. Design the hero moment and the
  final screen of the demo deliberately.
- **Von Restorff**: the one thing that is different gets noticed. Use it for the primary action only.
- **Aesthetic-usability effect**: polished UIs are judged as easier to use; polish matters to judges.

## 3. Nielsen's heuristics as a checklist
Visible system status; speak the user's language; undo and cancel; consistency; prevent errors
(disable invalid actions, confirm destructive ones); recognition over recall (show options, recent
items); shortcuts for experts; minimal design; helpful error messages (what happened + how to fix);
help in context.

## 4. Visual fundamentals (Refactoring UI style)
- **Hierarchy** with size, weight and colour, not only size. De-emphasise secondary text (grey, smaller)
  instead of making primary text huge.
- **Spacing** on a 4/8 px scale; more space between groups than within (Gestalt proximity). Start with
  too much whitespace, then remove.
- **Type**: 1-2 families; a modular scale (e.g. 1.25); body 16-18 px; line length 45-80 characters;
  line height 1.4-1.6 for body, tighter for headlines.
- **Colour**: one brand colour + neutrals + semantic (success, warning, danger); 60-30-10 balance;
  build shades (50-900) instead of random hex; WCAG AA contrast (4.5:1 body text).
- **Alignment**: a grid, consistent edges; align numbers right in tables.
- **Depth**: consistent elevation (shadows or borders), not both randomly.
- Gestalt: proximity, similarity, common region (cards), continuity, figure/ground.

## 5. Flows and states
- Map the hero flow as steps; remove every step that is not required. Default values everywhere.
- First-run experience: sample data or a one-click "try with demo data"; never an empty dashboard.
- Every screen has designed empty, loading, error and success states. Error messages say how to fix it.
- Forms: labels above fields, inline validation on blur, specific errors, a clear primary submit.
- Feedback for every action within 100 ms (pressed state, toast, optimistic update).
- Accessibility basics: keyboard reachable, visible focus, alt text, colour not the only signal,
  `prefers-reduced-motion` respected.
- Mobile: thumb-reachable primary actions, 44 px touch targets, test at 390 px width.

## 6. Dashboards and data UIs
Lead with the one number or insight that matters, then trend, then detail. Label axes and units, use
direct labels instead of legends, and sort bars. Use the `dataviz` skill for charts if available.

## 7. Inspiration sources by need
| Need | Where |
|---|---|
| Real app flows and screens (onboarding, checkout, settings) | Mobbin, Page Flows, Refero, UI Sources |
| Landing pages | Land-book, Lapa Ninja, SaaS Landing Page, Godly, One Page Love |
| Award-level creative web | Awwwards, CSS Design Awards, FWA, Codrops (with code) |
| Complete style systems as AI prompts | Superdesign library (superdesign.dev/library): tokens, type, motion per style |
| Components | 21st.dev, shadcn blocks, Magic UI, Aceternity UI, React Bits, Origin UI |
| Type | Fonts In Use, Typewolf, Google Fonts pairings, Fontshare (free) |
| Colour | Realtime Colors (preview on a real layout), Coolors, Happy Hues, Radix Colors |
| Icons and illustration | Lucide, Phosphor, unDraw, Storyset |
| Principles to read | Laws of UX, Refactoring UI, Nielsen Norman Group articles, Apple HIG, Material 3 |
Run the `art-direction` inspiration sweep (30-50 references from 20-30 sources) to turn these into a brief; do not copy one site.

## 8. Quick UX review (before feature freeze)
Ask someone (or the `design-critic` agent with screenshots) to do the hero task without help. Note
where they hesitate. Fix the top 3 hesitation points. That is worth more than a new feature.
