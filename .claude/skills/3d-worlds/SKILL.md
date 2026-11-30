---
name: 3d-worlds
description: Use when a problem statement describes places, a journey, a world, a physical object, space, a system you could walk through, or when the art-direction medium choice says "real-time 3D". Derives a 3D scene from the specific problem (what to build, which 3D pattern, which assets, how the camera moves) instead of reusing a previous 3D template. Covers React Three Fiber scenes, scroll-driven camera journeys, asset sourcing, performance and mobile.
---

# 3D worlds, derived from the problem

The goal is never "a 3D site". It is: **what would this problem look like if you could stand in it?**
Every project gets its own answer. A friend's Avinya site (a boat crossing a lit sea to three islands)
won because it built the place the brief described. The lesson to carry is the method, not the boat:
read the problem, find its spatial idea, pick the pattern that expresses it, and push it one step past
the obvious. Never reuse the previous project's scene, camera move or palette (check the style log).

## 1. Extract the scene grammar (10 minutes, write `spec/scene.md`)
From the problem statement, list:
- **Places or states**: each section, day, step or category that could be a location or a state of one
  object (3 islands; 5 stages of a supply chain; before/after of a city; the layers of a cell).
- **Hero object**: the one thing a judge will remember (a vessel, a device, a monument, a creature,
  a data sculpture). It should carry meaning, not decoration.
- **Movement**: how the visitor moves between places (sail, fly, descend, zoom inward, rotate, time-lapse,
  walk, assemble/disassemble).
- **Mood per place**: time of day, weather, light colour, sound. Take them from the brief's own words and
  reference images, then from the design sweep.
- **Information that must stay readable**: dates, events, CTA. 3D is the stage; text stays HTML.

## 2. Pick the pattern that fits (not the one you used last time)
| Pattern | Fits problems that are... | Signature | Watch out |
|---|---|---|---|
| **Camera journey** | sequences, days, chapters, a route, a process | scroll moves a camera along a curve through places; palette and weather change per place | needs strong art per place, not one template recoloured |
| **Diorama / miniature world** | a campus, a city, an event venue, an ecosystem | one tilted-shift island you orbit; click spots to zoom in | small = cheap to make detailed |
| **Hero object, exploded** | a product, a device, a machine, an organism | the object rotates and comes apart on scroll to reveal parts = sections | needs a good model |
| **Descent / zoom through scale** | science, space, the body, data hierarchies | each scroll step zooms an order of magnitude (orbit, city, street, room, atom) | plan transitions as cuts or fog |
| **Time-lapse of one place** | change over time: climate, history, growth, "before/after" | the same scene morphs (season, era, damage, repair) as you scroll | one scene, many states: efficient |
| **Data landscape** | numbers, rankings, maps, networks | the data becomes terrain, towers or a particle galaxy | label clearly; keep a 2D fallback |
| **Generative / shader world** | abstract themes: AI, music, emotion, energy | a custom shader (noise, flow fields, raymarch) reacting to scroll, cursor or audio | GPU cost on phones |
| **Portal / room-by-room** | a museum, a portfolio, a set of distinct themes | each section is a room seen through a door or a portal (drei `MeshPortalMaterial`) | keep rooms simple |
| **Explorable world (game)** | play, quests, communities, events | the visitor walks or drives a character: use `game-world-site` | needs an escape hatch |
| **Sky / space stage** | launches, futures, hackathons, astronomy | orbiting bodies, constellations as navigation, a launch on CTA | avoid the stock astronaut |
Combine at most two. Then ask the **innovation questions** and write the answers in `spec/scene.md`:
1. What does every other team's 3D version of this look like? (Write it down; that is the saturation.)
2. Which interaction carries the problem's meaning? (Avinya: you *travel* between days, so travel is
   the navigation. A climate brief: you *cause* the change, so scroll drives the damage.)
3. What is one thing in this scene nobody expects? (A weather change that matches the event schedule,
   the visitor's local time setting the sky, sound of each place, a hidden object.)
4. What would make it feel *made* rather than assembled? (One custom model or shader you designed,
   a coherent light and colour script, a transition no library gives you.)

## 3. Assets: source or make them (budget about 8 MB total on first load)
| Need | Sources (check each licence) |
|---|---|
| Free low-poly models (CC0) | Poly Pizza (poly.pizza), Kenney (kenney.nl), Quaternius (quaternius.com) |
| Realistic models | Sketchfab (filter "downloadable" + CC licences, credit the author), NASA 3D Resources (space, public domain), Smithsonian 3D (CC0 objects) |
| Animated characters | Quaternius, Kenney, Mixamo (free with an Adobe account the user creates) |
| Textures and HDRIs (CC0) | Poly Haven (polyhaven.com), ambientCG |
| AI-generated models | Meshy, Tripo (small free tiers; free outputs may be public), Hunyuan3D and TRELLIS (open models; need more VRAM than a 6 GB laptop for full quality) |
| Make your own | Blender with the `blender` MCP (see `3d-pipeline`), or procedural geometry in code |
Optimise every GLB with `npx @gltf-transform/cli optimize in.glb out.glb --compress meshopt --texture-compress webp`.
Organiser-provided images are mood references, not scene assets (art-direction 3b).

## 4. Build: one persistent canvas, HTML for content
Stack: `three`, `@react-three/fiber`, `@react-three/drei`, plus `@react-three/rapier` for physics and
`@react-three/postprocessing` for bloom/vignette. Load the canvas with `dynamic(() => import(...), { ssr: false })`.
A verified mechanism demo lives in the kit's `starters/world-3d` (fast mode). In strict mode, rebuild
the pattern yourself from these notes:
- **Camera journey**: drei `ScrollControls` + `useScroll()`; a `THREE.CatmullRomCurve3` through points
  beside each place; `getPointAt(t)` for the position, look at the place being approached. With an
  intro page, place k's text page is page k+1 and the camera reaches it at `t = (k+1)/N`: compute the
  approached index as `clamp(ceil(t*N) - 1, 0, N-1)` so camera, text and palette stay in sync.
- **Palette per place**: lerp `scene.background`, `scene.fog.color`, the ground/water material colour and
  the key light colour from the previous place to the current one with `smoothstep` over the approach.
- **Damped motion**: `pos.lerp(target, 1 - Math.pow(0.01, delta))` is frame-rate independent.
- **Water**: a large plane with low roughness + metalness and a scrolling normal map is cheap; three's
  `Water` (examples) or a custom shader looks better at a higher cost.
- **Content**: drei `<Scroll html>` sections or a fixed HTML overlay that reacts to the current place.
- **Loading**: a designed loader with `useProgress`; never a blank canvas.

## 5. Performance and mobile (judges open it on a phone)
- `dpr={[1, 1.5]}`, drei `PerformanceMonitor` to drop to 1 when frames fall, `AdaptiveDpr`.
- Instanced meshes for repeats, baked lighting where possible, shadows only from one light with a tight
  shadow camera, no real-time reflections on mobile.
- Mobile: frame the subject in 9:16, fewer objects, shorter fog distance, and a lighter scene variant.
  Provide a static-image fallback if WebGL fails.
- Keep text, dates and CTAs in HTML so they work for screen readers and SEO.

## 6. Verify like a user, not like a screenshot
- The desktop app's browser pane pauses `requestAnimationFrame` while it is hidden, so a 3D page there
  can look frozen. Verify with headless Chrome instead (the kit's `tools/demo` runner, or a short
  playwright-core script): set the scroll position of the ScrollControls container (`el.scrollTop`) to
  each place's fraction, wait two seconds, screenshot, and check the camera, text and palette match.
- Add each place to `demo-steps.json` with `"viewports"` so desktop and phone are both checked.
- Run the `design-critic` on the screenshots and record the result in `spec/critic-log.md`.

## 7. Before you call it done
- [ ] `spec/scene.md` answers the four innovation questions.
- [ ] The scene is not the previous project's scene recoloured (style log checked).
- [ ] Every place has its own silhouette, light and sound or motion idea, not one template.
- [ ] Text readable on a phone; CTA reachable in one tap; works with reduced motion (static camera cuts).
- [ ] First load under about 8 MB; 30+ fps on a mid laptop; mobile tested.
