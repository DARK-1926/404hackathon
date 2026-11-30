---
name: illustration-2d
description: Use when a site needs 2D illustration, an illustrated world or map, animated characters or icons, sprite-based games, SVG animation, Rive or Lottie, hand-drawn or paper styles, or sound design - or when 3D is too heavy for the time or for phones. Covers choosing the 2D medium, sourcing or making art without drawing skills, animating it, and adding sound.
---

# 2D illustration, animation and sound

Many of the best playable sites (i-Spy, Borraginol Town, Tarot-o-Bot, BrandStudio) are 2D. 2D is
faster to make, lighter on phones and easier to give a personality. Choose it when the problem's
idea is a place to look at, a character, a story or a map, and nobody needs to move through depth.

## 1. Pick the 2D medium
| Need | Use | Why |
|---|---|---|
| Icons, line drawings, maps, diagrams that draw themselves | **SVG + GSAP** (DrawSVG-style stroke animation, morphs) | crisp, tiny, styleable with CSS |
| A character or object that reacts to the user (states: idle, hover, happy, sad) | **Rive** (`@rive-app/react-canvas`, state machines) | interactive, small files, free editor |
| A designed one-off animation (loader, success, mascot wave) | **Lottie** (`lottie-react` or `@lottiefiles/dotlottie-react`) | huge free library on LottieFiles |
| Many moving sprites, a 2D game, a living town | **Phaser 3.90** or **PixiJS** (canvas/WebGL) | thousands of sprites at 60 fps |
| A big illustrated scene with parallax layers | layered PNG/WebP or SVG + scroll/mouse parallax | the cheapest "living world" |
| Hand-made feel (paper, ink, collage) | real scans or textures + CSS masks + grain overlay | looks made by a person |

## 2. Get the art (no drawing skills needed)
1. **Free, licence-checked**: Kenney (CC0 sprites, UI, tiles), OpenGameArt (check each licence),
   itch.io free asset packs, unDraw / Open Peeps / Humaaans (people), Blush (mix-and-match illustrations,
   free tier), Phosphor / Lucide / Tabler (icons), LottieFiles and Rive Community (animations).
2. **AI images as a starting point**: generate in one consistent style (fix the prompt words, palette and
   framing; reuse a seed or reference image), then vectorise with Inkscape "Trace Bitmap" or vectorizer
   tools and clean the paths. Never mix five styles; one style sheet per project.
3. **Make it from shapes**: flat geometric illustration from circles and rounded rectangles in Figma or
   directly in SVG. Limited palette (3-5 colours from the design brief) makes it look intentional.
4. Credit authors in one footer line where the licence asks.
Organiser images are mood references, not assets (art-direction 3b).

## 3. Make it alive (the parts that make sites feel made)
- **Idle motion**: everything that lives breathes - 2-4 s loops of scale 1 -> 1.02, a blink, swaying
  leaves. Stagger the phases so nothing moves in sync.
- **Reaction on every touch**: hover = small lift or wiggle; click = squash (scale 0.95) then overshoot
  (1.05) back to 1 with `ease: 'back.out(2)'`, plus a sound.
- **Parallax by layer**: background 0.2x, middle 0.5x, foreground 1x of the scroll or mouse offset.
- **Draw-on**: SVG strokes with `stroke-dasharray` + `stroke-dashoffset` animated to 0 as a section enters.
- **Rive state machine**: inputs like `isHover`, `isHappy`, `trigger: celebrate` wired to React state,
  so the mascot reacts to what the user does.
- **Sprite sheets**: Phaser `this.anims.create({ frames: this.anims.generateFrameNumbers('hero', { start: 0, end: 5 }), frameRate: 10, repeat: -1 })`.
- Respect `prefers-reduced-motion`: keep the reactions, stop the idle loops.

## 4. Sound (half the feel of a playable site)
- **Start muted**, with a visible speaker toggle; remember the choice in `localStorage` (try/catch).
- Library: **Howler.js** (sprites, fades, mobile unlock) or the Web Audio API for 2-3 sounds.
- Sources: Kenney audio packs (CC0), freesound.org (check CC0 / CC-BY), Pixabay sounds, sfxr / jsfxr
  for generated game blips. Keep each UI sound under 30 KB (mp3/ogg), ambient loops under 500 KB.
- Map sounds to meaning: one soft tick for hover, one confirm for actions, one reward chime for finds,
  one ambient loop per place. Never a sound on every scroll step.
- Volume: UI sounds at about 30-40%, ambient at 15-20%, fade in over 1 s.

## 5. Phone and performance
- SVG: fewer than ~1,500 nodes per scene; flatten complex paths. Large scenes: WebP layers instead.
- Lottie: prefer `.lottie` (dotLottie) files; avoid ones with huge embedded images.
- Canvas games: size to `window.innerWidth`, `devicePixelRatio` capped at 2, on-screen buttons.
- Lazy-load anything below the first screen; the first screen weighs under ~1.5 MB.

## 6. Done when
- [ ] One art style across the whole site (check the style log: not last project's style).
- [ ] Every interactive thing reacts on hover/tap within 100 ms, with motion and (optional) sound.
- [ ] Sound starts muted, has a toggle, and every sound has a meaning.
- [ ] Licences credited; phone tested at 390 px.
