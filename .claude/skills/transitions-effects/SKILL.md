---
name: transitions-effects
description: Use when adding page or route transitions, shared-element morphs, scene-to-scene wipes, particles, glow, bloom, distortion, grain, shader backgrounds or cursor trails - or when a site feels static, cuts abruptly between pages, or the user asks for "effects" or "smooth transitions". Picks the cheapest technique that carries the moment and keeps phones fast.
---

# Transitions and effects

A transition tells the visitor **where they went** (deeper, back, sideways, into a thing). An effect
tells them **what this place feels like**. Both are wrong if they only decorate. Before adding one,
write in `spec/design-brief.md`: what it means, which 1-2 moments get it, and what phones get instead.
Look up current APIs with the `context7` MCP before coding; the examples below were checked against
the Next.js (canary) and GSAP docs on 2026-11-19.

## 1. Choose the technique (cheapest that works)
| Moment | Technique | Cost |
|---|---|---|
| Route change in Next.js App Router | React `<ViewTransition>` (no config needed) | tiny |
| Thumbnail grows into a detail page | ViewTransition shared `name` on both elements | tiny |
| Element moves within one page (filter, reorder, expand card) | GSAP `Flip` | small |
| Section enters on scroll | `motion-recipes` (mask reveal, ScrollTrigger) | small |
| Scene to scene inside a 3D canvas | fade to fog colour, or a shader wipe on a full-screen quad | medium |
| Loader into first screen | one designed wipe (clip-path or SVG mask), max ~1.2 s | small |
| Ambient atmosphere | CSS grain + gradient, or a shader background | small / medium |
| Sparkle, dust, confetti, embers | particles (canvas 2D, or instanced points in R3F) | medium |
| Glow, dream, film look | `@react-three/postprocessing`: Bloom, Vignette, Noise, ChromaticAberration | medium-high |

## 2. Route transitions (Next.js 16 + React 19.3)
```tsx
import { ViewTransition } from 'react';
// In each page.tsx (NOT layout: layouts persist, so enter/exit never fire there)
<ViewTransition
  enter={{ 'nav-forward': 'nav-forward', 'nav-back': 'nav-back', default: 'none' }}
  exit={{ 'nav-forward': 'nav-forward', 'nav-back': 'nav-back', default: 'none' }}
  default="none">
  {children}
</ViewTransition>
// Tag the direction on links yourself:
<Link href="/event/1" transitionTypes={['nav-forward']}>...</Link>
<Link href="/" transitionTypes={['nav-back']}>Back</Link>
```
```css
@keyframes slide { from { translate: var(--slide-offset); } to { translate: 0; } }
@keyframes fade { from { opacity: 0; } to { opacity: 1; } }
::view-transition-old(.nav-forward) { --slide-offset: -60px; animation: 150ms ease-in both fade reverse, 400ms ease-in-out both slide reverse; }
::view-transition-new(.nav-forward) { --slide-offset: 60px;  animation: 210ms ease-out 150ms both fade, 400ms ease-in-out both slide; }
/* nav-back: swap the offsets */
@media (prefers-reduced-motion: reduce) { ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; } }
```
- **Shared element**: wrap the thumbnail and the hero image in `<ViewTransition name={`photo-${id}`}>`
  on both pages; the browser morphs one into the other. Names must be unique on a page.
- Keep the offset small (40-80 px) and the duration 250-450 ms. Big sweeps make people lose their place.
- Plain sites without React: `document.startViewTransition(() => updateDom())`, and for multi-page
  sites `@view-transition { navigation: auto; }` in CSS.

## 3. In-page moves: GSAP Flip
```js
gsap.registerPlugin(Flip);
const state = Flip.getState('.card');
applyFilter();                       // change the DOM / classes
Flip.from(state, { duration: 0.6, ease: 'power2.inOut', stagger: 0.03, absolute: true,
  onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1 }),
  onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.9 }) });
```
Card to fullscreen: `Flip.fit(card, overlay, { scale: true })`, or getState then move the card into the
overlay container and `Flip.from`. Guard with `Flip.isFlipping(el)` on fast clicks.

## 4. Effects library (each one tied to a meaning)
- **Grain / paper**: an SVG `feTurbulence` noise as a fixed overlay at 4-8% opacity. Free, makes flat
  colour feel printed.
- **Gradient that breathes**: animate CSS `@property` custom colours or a mesh gradient; 10-20 s loop.
- **Shader background**: one full-screen plane with a fragment shader (noise, flow field, ripples).
  Uniforms: `uTime`, `uMouse`, `uScroll`. Pause it when off screen (IntersectionObserver).
- **Particles**: R3F `<Points>` or drei `<Sparkles>` / `<Stars>`; canvas 2D for DOM pages. Cap counts:
  2-5k on desktop, 300-800 on phones. Use them as feedback (burst on a find) more than as wallpaper.
- **Postprocessing** (R3F): `EffectComposer` with `Bloom luminanceThreshold={0.8}` on emissive objects only,
  `Vignette`, `Noise opacity={0.03}`. Turn the composer off on phones or when `PerformanceMonitor` declines.
- **Distortion on hover**: an image plane whose UVs bend toward the cursor (shader) - only on desktop.
- **Cursor**: a follower or trail only when the cursor *is* a tool (a torch, a lens, a net in a hunt game).
- **Text**: split letters and stagger (motion-recipes); scramble/decode for tech themes only.
- **Scene wipes in 3D**: render a full-screen quad above the scene with a noise-threshold mask
  (`step(uProgress, noise(uv))`) and animate `uProgress` 0 -> 1 between places.

## 5. Budget and fallbacks (judges open it on a phone)
- One signature transition and one ambient effect per site. More reads as a template.
- Only animate `transform`, `opacity`, `clip-path`, `filter` on small areas. Never layout properties.
- `prefers-reduced-motion`: cross-fades instead of slides, no particles, static shader frame.
- Phones: no postprocessing, half the particles, `dpr` max 1.5, no hover-only effects.
- Check in headless Chrome (the browser pane pauses animation while hidden): screenshot mid-transition
  with a `pause` step, confirm 50+ fps in the Performance panel on the landing page.

## 6. Done when
- [ ] Each transition says where the visitor went (forward/back/into) and lasts under 0.5 s.
- [ ] The ambient effect matches the brief's mood words, not a default look.
- [ ] Reduced-motion and phone versions checked; no console errors; Lighthouse performance 85+.
