---
name: motion-recipes
description: Use when implementing scroll animations, smooth scrolling, cursor effects, mask reveals, pinned or horizontal scroll sections, kinetic typography, or "Awwwards-style" motion with GSAP, ScrollTrigger and Lenis. Contains working patterns verified against gsap 3.15 and lenis 1.3.
---

# Motion recipes

Stack used by many award-winning sites: **GSAP + ScrollTrigger** for timing, **Lenis** for smooth
scroll, **Three.js** (or React Three Fiber) for 3D, CSS masks and shaders for reveals. GSAP and all
its plugins (including SplitText) are free to use since 3.13. Verify APIs with context7 if a
version differs.

`npm i gsap@3.15.1 lenis@1.3.27`

## 1. Lenis synced with GSAP (do this once, first)
```js
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis({ lerp: 0.1 });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
```
One render loop (gsap.ticker) drives scroll and animation, so they never drift apart.

## 2. Cursor reveal mask (a hidden layer revealed under the cursor)
```html
<section class="reveal-stage">
  <div class="layer base">VISIBLE LAYER</div>
  <div class="layer hidden">SECRET LAYER</div>
</section>
```
```css
.reveal-stage { position: relative; overflow: hidden; --x: 50%; --y: 50%; --r: 0px; }
.layer { position: absolute; inset: 0; }
.hidden {
  -webkit-mask-image: radial-gradient(circle var(--r) at var(--x) var(--y), #000 98%, transparent 100%);
          mask-image: radial-gradient(circle var(--r) at var(--x) var(--y), #000 98%, transparent 100%);
}
```
```js
const stage = document.querySelector('.reveal-stage');
stage.addEventListener('pointermove', (e) => {
  const b = stage.getBoundingClientRect();
  gsap.to(stage, { '--x': `${e.clientX - b.left}px`, '--y': `${e.clientY - b.top}px`,
    duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
});
stage.addEventListener('pointerenter', () => gsap.to(stage, { '--r': '180px', duration: 0.6, ease: 'expo.out' }));
stage.addEventListener('pointerleave', () => gsap.to(stage, { '--r': '0px', duration: 0.5, ease: 'expo.in' }));
```
Variants: soften the edge (`#000 60%, transparent 100%`), use an SVG blob as the mask, or do it in a
fragment shader with a mouse uniform for liquid distortion. On touch devices, drive `--x/--y` from
scroll progress instead.

## 3. Pinned horizontal story
```js
const track = document.querySelector('.h-track');
const distance = () => track.scrollWidth - window.innerWidth;
gsap.to(track, {
  x: () => -distance(), ease: 'none',
  scrollTrigger: { trigger: '.h-section', pin: true, scrub: 1,
    end: () => `+=${distance()}`, invalidateOnRefresh: true },
});
```

## 4. Mask-wipe image reveal on scroll
```js
gsap.utils.toArray('.wipe').forEach((el) => {
  gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, {
    clipPath: 'inset(0% 0% 0% 0%)', ease: 'power4.out', duration: 1.2,
    scrollTrigger: { trigger: el, start: 'top 80%' },
  });
});
```

## 5. Kinetic type (SplitText)
```js
import { SplitText } from 'gsap/SplitText';
gsap.registerPlugin(SplitText);
const split = SplitText.create('.display', { type: 'chars, words', mask: 'chars' });
gsap.from(split.chars, { yPercent: 110, stagger: 0.02, duration: 0.9, ease: 'expo.out' });
```

## 6. Scroll-scrubbed 3D
Drive a Three.js object from ScrollTrigger progress:
```js
ScrollTrigger.create({ trigger: '.story', start: 'top top', end: 'bottom bottom', scrub: true,
  onUpdate: (self) => { model.rotation.y = self.progress * Math.PI * 2; camera.position.z = 5 - self.progress * 2; } });
```

## 8. Object follows an SVG path while you scroll (journeys, routes, timelines)
```js
const path = document.querySelector('#route');           // <path id="route" d="..."/>
const boat = document.querySelector('#boat');
const len = path.getTotalLength();
path.style.strokeDasharray = len;                         // the "wake" draws behind the boat
ScrollTrigger.create({
  trigger: '#voyage', start: 'top top', end: '+=300%', pin: true, scrub: 0.6,
  onUpdate: ({ progress }) => {
    const p = path.getPointAtLength(progress * len);
    const q = path.getPointAtLength(Math.min(len, progress * len + 1));
    const angle = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
    boat.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${angle.toFixed(1)})`);
    path.style.strokeDashoffset = (len * (1 - progress)).toFixed(1);
  },
});
```
GSAP's MotionPathPlugin (`motionPath: { path: '#route', align: '#route', autoRotate: true }`) does the
same with less code. Camera: translate the whole SVG so the boat and its next stop stay in frame (on a
phone, frame them in 9:16). Stops: fire a reveal when `progress` crosses each island's fraction. With
Lenis, prefer `pin: true` from ScrollTrigger over CSS `position: sticky` for the pinned stage.
For a real 3D journey use the `3d-worlds` skill instead.

## 7. Accessibility and performance (judges notice jank)
Known performance traps (each cost a practice run points on mobile Lighthouse):
- Full-screen grain or noise with `mix-blend-mode`: bake it into a small tiled PNG instead.
- CSS animations inside a large inline SVG, animated `background-position`, `filter: blur()` on big layers.
- `requestAnimationFrame` loops that write CSS variables every frame: drive transforms through GSAP.
- Fading in the LCP element (the hero title or image): show it immediately, animate something else.
- GSAP + Lenis + heavy hydration on load: split heavy sections with `dynamic()` and start smooth
  scrolling after first paint.

```js
gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => { /* all motion here */ });
```
- Animate only `transform`, `opacity`, `clip-path`, `filter`, and CSS variables used by masks.
- One WebGL canvas per page. Cap `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))`.
- Call `ScrollTrigger.refresh()` after fonts and images load (`document.fonts.ready`).
- Test at 390px width; turn pinned horizontal scroll into vertical stacking on small screens.

A runnable version of recipes 1-3 and 6 is in `starters/web-motion` (fast mode).
