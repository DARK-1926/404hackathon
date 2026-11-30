---
name: ui-polish-check
description: Use in the polish phase, after feature freeze, before recording the demo, or when the user asks to make the UI better or check it. Runs a concrete polish and quality pass on a web UI with screenshots.
---

# UI polish check

Do this with real screenshots (Playwright MCP or the built-in browser), not by reading code.

## 1. Screens
Screenshot every screen on the demo path at 1440x900 and 390x844. They land in `demo/screens/` when `demo-steps.json` has `"viewports"` and screenshot steps.

## 2. Slop audit (against `spec/design-brief.md`)
- Does the first screen match the brief in the first 3 seconds? Concept visible?
- Any item from the ban list in `art-direction`? Remove it.
- Type: is there real size contrast? Are line lengths 45-80 characters?
- Is there exactly one signature interaction, and does it work smoothly?
- Edges and rhythm (from taste-skill): equal left and right content edges; each section about one
  screen tall; no half of the next heading peeking in; no captions under images that repeat them.
- Micro-interactions: links and cards respond on hover (2px lift or an underline that draws), buttons
  press on click. No carousels or auto-rotating tabs.
- Check 1440, 1024, 768 and 390 widths, not only desktop and phone.

## 3. States judges hit
- Empty state, loading state (skeleton or designed progress), error state with a recovery action.
- Long text, missing image, slow network (DevTools throttling to Fast 4G).
- The first 5 seconds after load: no layout shift, no flash of unstyled content.

## 4. Technical
- Console free of errors on the demo path.
- Lighthouse (Chrome DevTools) performance and accessibility at least 85 on the landing page.
  Fix the top 3 items it lists.
- Keyboard: tab order works, focus is visible.
- Favicon, page title and social preview image set (judges share links).

## 5. Hand the screenshots to the `design-critic` agent
Fix its top 3 issues. Then record the demo.
