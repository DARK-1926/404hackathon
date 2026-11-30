---
name: cinematic-scroll
description: Use when the user wants a site that feels like a movie or a premium launch page - cinematic hero, a 3D-looking object or scene that moves on scroll, giant type behind a subject, a camera push through a place, AI-generated video backgrounds, glass/chrome/inflated 3D objects, ink or liquid reveals - or references MotionSites, Apple product pages or "scroll-scrubbed video". Designs a custom film for each problem (concept -> look -> shot list -> prompts -> frames -> scroll) so no two projects share a template.
---

# Cinematic sites, designed fresh for every problem

Research base (2026-11-25): 436 MotionSites previews catalogued, ~60 studied frame by frame, plus the
earlier award-site sweep. Finding: the appeal comes from **one striking, art-directed hero asset**
(AI still or AI video, sometimes real 3D) + **oversized type** + **minimal UI** + **one motion idea**.
Most "3D" there is AI-rendered video scrubbed by scroll. Visitors do not care how it is made; they
care that it looks crafted. The craft is in the *decisions*, which this skill forces you to make
from the problem every time.

Engine (verified 2026-11-25 in headless Chrome, desktop + 390 px phone):
- `hackkit film <video.mp4> --name hero --out public/film` -> desktop (1600 px) and phone (900 px, half
  the frames) WebP sequences, `poster.webp`, `manifest.json`, sizes printed.
- `FilmScrub`, `parallax`, `maskReveal`, `productSwap` in the kit's `starters/cinematic/src/film.js`
  (fast mode). In strict mode rebuild them from section 6; the code there is the same logic.

## 1. Concept: what is the film *about*? (write `spec/film.md`)
Answer from the problem statement, not from the previews:
1. **The transformation**: what changes from the first frame to the last? (murky lake -> clear; idea
   -> product; night campus -> fest lights; raw ingredients -> finished dish; chaos -> order.)
   That transformation *is* the scroll. A film with no change is just a background video.
2. **The hero asset**: the single thing a visitor remembers. A place, an object, a character, or a
   material. It should carry the brief's meaning.
3. **The visitor's role**: are they travelling (camera moves), causing (scroll changes the world),
   choosing (products swap), or discovering (reveals)? This picks the pattern in section 3.
4. **Saturation check**: write what every other team's cinematic version would look like (stock dark
   + orange + particles + astronaut). Avoid it on purpose.

## 2. Look: pick one cell from each column, then check the style log
Vary these between projects; the style log (`hackkit lessons` / `spec/style-log.md`) records what the
last projects used, and the new project must differ in at least 3 of 5 columns.
| Render style | Light | Palette | Type | Camera |
|---|---|---|---|---|
| photoreal cinematic | golden hour | dark + one accent | huge serif display (22 vw) | slow dolly in |
| claymation / plush 3D | soft studio | pastel candy | blackletter / gothic | orbit around subject |
| glass, chrome, iridescent | rim light on black | monochrome + chrome | condensed grotesk caps | crane up / reveal |
| paper, collage, risograph | flat daylight | paper + 2 inks | editorial serif + mono | locked-off, objects move |
| painterly / illustrated | moonlight / blue hour | saturated complementary | rounded geometric | push through a gate/door |
| miniature / tilt-shift | neon night | earth + one neon | handwritten accent | top-down to eye level |
| macro product | backlit / silhouette | white + product colour | inflated 3D letters | turntable 360 |
| documentary / film grain | overcast | desaturated + red | mixed sizes, kinetic | handheld drift |
| engraving / halftone / ASCII dither of a photo | flat, graphic | one brand colour field (forest green, cream) | serif italic phrase + small caps | static, parallax only |
| anatomical / labelled object (callout lines) | clean studio white | warm off-white + 1 organ/product colour | mono labels + serif title | slow turntable |

Scrolltide gallery (2026-11-27, 161 templates) adds four layout moves worth stealing:
- **Word split by the subject**: one huge word with the product sitting *inside* it ("omis[phone]esign").
- **Treat the photo**: a stock-like portrait or statue turned into ASCII, dither or engraving looks custom.
- **Annotated hero**: a 3D object with thin callout lines to small mono labels (reads as expert, explains the product).
- **Light pages are allowed**: more than half of the strongest templates are cream, white or one flat colour, not dark.

## 3. Patterns (one hero pattern + at most one secondary)
| Pattern | Seen in (MotionSites names) | Build |
|---|---|---|
| Camera push through a place | Ember forge, Sanctum gate, Frostbound | AI video dolly -> `hackkit film` -> `FilmScrub` with captions at stops |
| Subject sandwich (word behind subject) | Crimson Rite, Mina, Good Fox, Gelato Lab | bg + giant word + cut-out (`rembg`), `parallax` speeds 0.8 / 0.9 / 1.05 |
| Product swap with giant word | Blendy smoothie, Spin Product, Eyewear | `productSwap`: word, bg colour, product change together |
| Object turns / opens / explodes | Cocoveil, Halo Prism, Glass Orb | turntable AI video or Blender render -> scrub; GLB in R3F only if draggable |
| Ingredients -> product | Emberleaf, Noodle Twirl | cut-outs on GSAP paths, then cross-fade to the hero shot |
| Ink / liquid / tear reveal | Craftline, Imagine, Cocoveil tear | `maskReveal` with an ink or tear `mask-image` PNG sequence or SVG |
| Card sphere / tunnel / shelf | Orbit, Card Tunnel, Folio, Book Shelf | R3F instanced planes or CSS 3D; `Flip` from slot to detail |
| Living character | Mina, 3D Character Studio, Halden | 5-9 expression stills swapped by cursor angle, or Rive |
| Particle form | Eye Loader, Particle Self | points sampled from an image, scatter on scroll / cursor |
| Atmosphere video background | Wellbeing OS flowers, Apogee, Fernhollow | a looping AI clip (not scrubbed) under clean UI, cursor particles on top |

## 4. Shot list and prompts (generate per project, never reuse)
Write 1 hero shot + 2-4 stops in `spec/film.md`:
`Shot 1 | 5 s | dolly in | from: <first frame> | to: <last frame> | caption at 10%: <text>`
Then build each prompt from parts (all variables come from sections 1-2):
- **Still** (Gemini / Imagen / Whisk, included with Google AI Pro):
  `<render style> of <hero asset from the brief>, <setting>, <light>, palette <colours>, <lens: 24mm wide /
  85mm portrait / macro 100mm>, subject in the <left/right> two-thirds, background continues softly to every
  edge, no panels or borders, no text, no logo, 16:9`
  Never write "empty space for a headline": image models paint a literal blank box. Place the headline in code.
  Then the same with `9:16, subject centred lower third` for phones.
- **Video** (Veo in Gemini or Flow; Kling/Runway free credits as backup), image-to-video from the still:
  `<camera move>, slow and steady, <what changes: lights turn on / water clears / petals fall>, no cuts,
  no new objects, consistent style, 5 seconds`. Prompt the camera and one change; nothing else.
- **Chain shots**: use the last frame of shot N as the first image of shot N+1.
- **Cut-outs**: `pip install rembg` then `rembg i in.png out.png`.
- Keep one style line identical across all prompts; save every prompt in `spec/film.md` (reproducible).
**Limits (checked 2026-11-25; confirm in the app, they change):** a Veo clip from the Gemini app is
**8 seconds**. Google AI Pro gets about **3 video generations a day** in the Gemini app (reset midnight
Pacific); Flow draws on the plan's monthly AI credits instead (about 20 per Veo Fast clip), so use Flow
when you need more clips. Plan for it:
- Design every shot to fit 8 s (one camera move, one change). A longer journey = several 8 s shots
  chained by last frame -> first image, scrubbed back to back.
- Generate clips in the first hours of the event (quota is per day); write prompts the night before if
  the brief is known. Budget 1 retry per shot.
- 8 s at 24 fps = ~190 frames; `hackkit film` keeps 120-150 by default, which is plenty for a scrub.
- Hand-generation is the default (included in the plan). Automatic generation through the Gemini API is
  billed per second with no free tier, so only add it if the user chooses to pay.
If generation fails, the fallback is a still + slow CSS/GSAP Ken Burns zoom + particles.

## 5. Layout grammar that makes it read as crafted
- Huge display word (15-25 vw) interacting with the subject (behind it, clipped by it, or split by it).
- UI text tiny (11-13 px, tracked caps) in the four corners; one CTA pill; a "scroll" cue; sound toggle.
- One accent colour sampled from the hero frame; everything else neutral.
- A designed loader showing frame-load progress (the starter has one).
- Captions sit on a gradient scrim; never on a busy part of the frame.

## 6. Code (strict mode: rebuild this; fast mode: use `starters/cinematic`)
Core of `FilmScrub`: load `manifest.json`, pick `m` frames on phones, load frame 1 first, then the rest
in order; a pinned ScrollTrigger tweens `state.f` from 0 to count-1 with `scrub: 0.4`; `onUpdate` draws
the nearest *loaded* frame to a DPR-capped canvas with cover scaling; captions `[data-at="0.5"]` toggle
`.on` near their progress; `window.__film` exposes state for tests; reduced motion shows 4 stills.
```js
gsap.to(state, { f: count - 1, ease: 'none', onUpdate: draw,
  scrollTrigger: { trigger: section, start: 'top top', end: '+=300%', scrub: 0.4, pin: true,
    onUpdate: (st) => captions.forEach((c) => c.classList.toggle('on', Math.abs(st.progress - +c.dataset.at) < 0.12)) } });
```
Test step for `demo-steps.json`: `{ "expectJs": "window.__film && window.__film.loaded >= window.__film.count" }`,
then scroll and `{ "expectJs": "window.__film.state.f > 50" }`.

## 6b. Lessons from the first real build (JobMatch, 2026-11-26)
- **One film, not three sections.** Join the shots into one sequence and pin it once (`length` about 2 per
  shot). Store the frame number of each cut in the manifest (`cuts`) and drive the story from them.
- **Overlays tell the story; the film is the mood.** Put a live counter (992 -> 3), the real top-3 results
  from the app's own API, and a quote that types itself and is then highlighted in step with the film's
  stroke on top of the frames. Drive them from `onStory(p)`, which is called from `draw()`, so text and
  picture never drift apart. This is what turns a nice video into the *product's* story.
- **`scrub: true` plus Lenis** feels best: the frame stops the moment you stop scrolling. Never blend two
  frames together; a blend looks like ghosted slow motion.
- **Veo clips are 1280x720.** Sharpness and smoothness are free with the RTX GPU (both tools are ncnn-vulkan
  builds, so no Python is needed):
  - RIFE (`rife-ncnn-vulkan`, model rife-v4.6) adds a frame between every pair -> a smoother scrub;
  - Real-ESRGAN (`realesrgan-ncnn-vulkan`, x4plus) then 1920 px lanczos -> crisp on a laptop screen;
  - on a laptop with two GPUs pass `-g 1` (GPU 0 is often the integrated one); keep the temporary PNGs on a
    data drive in batches of about 40 (each 4x PNG is about 25 MB).
  - Reference scripts: `D:\jobmatch-agent\scripts\film_master.sh` (and `film_join.sh`).
- **Quality vs. size is a real trade-off.** The master build was 1437 frames, 133 MB on desktop. That's fine
  for recording the demo video and a local demo, but far too big for a deployed page. For deployment use the
  `hackkit film` defaults (about 150 frames per shot, q72) or the master build at every 3rd frame; aim for
  about 8 MB per shot.
- **Still prompts:** never write "empty space for a headline" (you get a painted blank panel); also ask for
  "no readable words", or a judge will read "Lorem ipsum" in the frame.

## 7. Budget and honesty
- Desktop film under ~8 MB per shot (`hackkit film` warns), phone under ~2 MB; first screen = poster + type.
- Credit the AI tools in the README; free tiers can watermark outputs. Never present AI renders as
  photos of a real campus, product or person.
- Screenshot 0 / 50 / 100% of every film on 1440 and 390 in headless Chrome (the browser pane pauses
  when hidden) and run `design-critic` on them.

## 8. Done when
- [ ] `spec/film.md` has the transformation, hero asset, visitor role, saturation note, look cells
      (3 of 5 differ from the style log), shot list and every prompt used.
- [ ] Film scrubs with no blank frames on desktop and phone; reduced-motion stills work.
- [ ] Text readable on every frame; a menu reaches the content without watching the whole film.
- [ ] Style log updated with this project's look cells.
