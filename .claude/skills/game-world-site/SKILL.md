---
name: game-world-site
description: Use when the user wants a website that is literally a game - the visitor controls a character, vehicle or creature to explore, and the site's content is found by playing - or wants gamification (quests, XP, streaks) inside an app. Designs the game from the problem statement (which mechanic carries its meaning, which genre fits) and builds it with React Three Fiber + Rapier + ecctrl, or Phaser/Kaplay for 2D. Includes verified input wiring for ecctrl v2.
---

# A website you play, designed from the problem

Reference point: Bruno Simon's portfolio (drive a small car to find projects). It works because moving
around *is* the navigation. Copying "a character walks to labelled zones" for every brief is the next
template trap. Design the game from the problem every time.

## 0. First: a playable *website*, not necessarily a full game
Most award-winning "game" sites are normal websites where **browsing itself is play**: the content is
still the point, and one playful mechanic delivers it (survey: qodeinteractive.com/magazine/playable-interactive-websites).
Pick the lightest mechanic that carries the problem's meaning; reach for a full controllable world (section 1+)
only when exploring is the message.
| Mechanic | How content is revealed | Example sites to study | Effort |
|---|---|---|---|
| **Scroll-walker** | scrolling moves a character through a landscape; each landmark is a section | Salvatore Casalino (interactive resume), Zizo, makemepulse "Nomadic Tribe" | 4-8 h |
| **Hidden-object hunt** | find hidden things in a rich illustration; each find opens a fact | i-Spy (Resn), Rick and Morty site | 4-8 h |
| **Quiz that builds a world** | right answers grow or unlock parts of a scene that hold the content | Gucci Off The Grid (tree-houses) | 3-6 h |
| **Clickable living map / town** | click objects in an illustrated or 3D place to open sections | Borraginol Town, HKDI Dream Factory | 4-8 h |
| **Boss per stage** | each step of a process is a level with a "beast" defeated by learning the step | Defeat B.O.C.O. (Fresh Consulting) | 6-10 h |
| **Card draw / fortune** | draw and flip cards for a playful, shareable result | Tarot-o-Bot (Illo) | 2-4 h |
| **Choose-your-reply story** | a simulated chat or dialogue; choices change the outcome | It's Not Violent (Violence Conjugale) | 3-6 h |
| **Hold to reveal / press to advance** | press-and-hold or Space advances a story beat | Resn Little Helper, Atelier Heschung | 2-4 h |
| **Infinite canvas** | drag around a big canvas of items; pick one to make or send something | Weird Christmas (Rogue Studio) | 3-6 h |
| **Arcade mini-game** | a 60-second skill game themed on the product; score + share | Gucci Mascara Hunt, Route Fifty (Apollo 11) | 4-8 h |
| **Drive / walk a world** | control a vehicle or character to reach content | Bruno Simon, Peter Oravec (8-bit, map teleport) | 10-16 h |
| **Living illustrated studio** | roam an illustrated universe, poke characters for reactions | BrandStudio | 6-10 h |
Rules that every one of these sites follows: one mechanic, not five; sound and illustration carry the mood;
there is always a direct menu to the content; and the mechanic is *about* the brand or problem (a
domestic-violence site uses a chat, a moon-landing anniversary uses orbit flight).

## 1. Design the game before the code (write `spec/game.md`)
1. **Who is the player in this problem's world?** A participant at the fest, a delivery rider, a cell, a
   satellite, a farmer, a voter. The avatar should be someone or something from the brief, not a capsule.
2. **Which verb carries the meaning?** The core mechanic must say something about the problem:
   | Problem is about... | Mechanic that means something |
   |---|---|
   | an event or a place | travel between venues; arriving unlocks the schedule |
   | sustainability, cleanup | collect or repair; the world visibly heals |
   | logistics, delivery | carry items to the right place against a timer |
   | learning, skills | unlock gates by answering or doing something small |
   | community, teams | find people (NPCs) who tell you about sections |
   | security, CTF | sneak, find keys, open locks |
   | space, research | fly, scan, discover |
3. **Pick the genre and view** that fit the mechanic and the time you have:
   | Genre | Build with | Effort |
   |---|---|---|
   | Third-person 3D walk / drive | R3F + Rapier + ecctrl (`Ecctrl` character or `EcctrlVehicle` car) | 10-16 h |
   | Top-down / isometric 3D | the same, with a fixed high camera | 8-12 h |
   | Side-scroller / platformer 2D | Phaser or Kaplay in a canvas, HTML panels for content | 6-10 h |
   | Click-to-move diorama | R3F, raycast the ground, tween the avatar | 4-6 h |
   | Gamified app (no avatar) | quests, XP, streaks, badges in normal UI | 2-4 h |
4. **The loop**: goal -> action -> feedback -> progress -> reward -> next goal. Write the 60-second
   version a judge will play (spawn, first goal visible, first reward within 15 seconds).
5. **One surprise**: a secret area, an easter egg tied to the brief, a world that changes when every
   zone is found, a photo mode that makes a shareable card.

## 2. Non-negotiables (where game sites lose judges)
- **Escape hatch**: a visible "skip to sections" menu that opens every zone's content without playing.
- **Controls in 3 seconds**: on-screen hints (WASD / arrows / Shift / Space), first goal visible.
- **Touch**: a joystick and buttons on phones (ecctrl ships `Joystick` and `VirtualButton`), or click-to-move.
- **Content in HTML**: events, dates and CTAs live in overlay panels, readable and indexable.
- **Performance**: under about 8 MB first load, simple colliders (boxes, capsules, cylinders), one
  shadow-casting light, `PerformanceMonitor`, 60 fps on a mid laptop.

## 2b. Game feel: why the best playable sites feel intuitive (check all 8)
The sites in section 0 rarely explain themselves. They are designed so the visitor never wonders
what to do. Score your build against these before showing anyone (`design-critic` scores them too):
1. **3-second rule**: within 3 s of load, the visitor knows the one thing to do (a glowing object, a
   bouncing arrow, a character looking at the goal, a single "hold" button). No text manual.
2. **Affordance**: interactive things look touchable (outline, glow, idle wiggle) and nothing
   decorative looks interactive.
3. **Feedback under 100 ms on every input**: motion (squash, lift, ripple), sound, and a change in the
   world. Silence after a click feels broken.
4. **Visible progress**: "2 / 5 found", a path filling in, a world healing. The visitor always knows how
   far they are and how much is left.
5. **First reward fast**: the first success within 15 s, and it is the best-feeling moment you made.
6. **Escalation and a finale**: each find adds something (sound layer, colour, a new area); finishing
   triggers an ending worth seeing (and a shareable card or screenshot).
7. **Never stuck**: a hint appears after ~8 s of no progress; a menu reaches every piece of content;
   restart and skip are one tap.
8. **Polish details**: a designed loader, cursor or touch states, sound toggle (muted by default),
   no console errors, 50+ fps, works at 390 px with touch.
Use `transitions-effects` for the moments between places and `illustration-2d` for 2D art and sound.

## 3. Build: R3F + Rapier + ecctrl v2 (verified 2026-11-18: three 0.187, R3F 9.8, drei 10.7, rapier 2.2, ecctrl 2.0.2)
**Trap: ecctrl v2's `Ecctrl` does not read the keyboard by itself**, although its README quick start
wraps it in `KeyboardControls`. Without the bridge below the character never moves. Feed input every frame:
```tsx
import { KeyboardControls, useKeyboardControls } from '@react-three/drei';
import { Physics, RigidBody, CuboidCollider } from '@react-three/rapier';
import { Ecctrl, type EcctrlHandle } from 'ecctrl';
import { Joystick, VirtualButton, useButtonStore, useJoystickStore } from 'ecctrl/input';

function Player() {
  const ref = useRef<EcctrlHandle>(null);
  const [, getKeys] = useKeyboardControls();
  const { camera } = useThree();
  useFrame((_, delta) => {
    const k = getKeys() as Record<string, boolean>;
    const stick = Object.values(useJoystickStore.getState().joysticks)[0];
    const jumpBtn = !!useButtonStore.getState().buttons.jump;
    ref.current?.setMovement({
      forward: k.forward, backward: k.backward, leftward: k.leftward, rightward: k.rightward,
      run: k.run, jump: k.jump || jumpBtn,
      joystick: stick?.active ? { x: stick.x, y: stick.y } : { x: 0, y: 0 },
    });
    const p = ref.current?.currPos;            // follow camera (ecctrl v2 has no built-in follow)
    if (!p) return;
    camera.position.lerp(new THREE.Vector3(p.x, p.y + 9, p.z + 13), 1 - Math.pow(0.002, delta));
    camera.lookAt(p.x, p.y + 1, p.z);
  });
  return (
    <Ecctrl ref={ref} position={[0, 3, 0]} capsuleHalfHeight={0.35} capsuleRadius={0.3} maxWalkVel={4} maxRunVel={7}>
      <YourCharacterModel />   {/* animate with useEcctrlAnimationStore from 'ecctrl/animation' */}
    </Ecctrl>
  );
}
// <KeyboardControls map={[{ name: 'forward', keys: ['ArrowUp', 'KeyW'] }, ... 'jump' Space, 'run' Shift]}>
//   <Canvas><Physics> <World/> <Player/> </Physics></Canvas>
// </KeyboardControls>
// Touch: render <Joystick /> and <VirtualButton id="jump" label="Jump" /> when matchMedia('(pointer: coarse)').
```
**Zones**: a sensor collider per section updates a small zustand store; the HTML overlay shows the
section when `zone` is set:
```tsx
<CuboidCollider sensor args={[7, 2, 7]} position={pos}
  onIntersectionEnter={() => setZone(id)} onIntersectionExit={() => setZone(null)} />
```
**World edges**: invisible fixed `CuboidCollider` walls so the player cannot fall off.
**Testing hook**: write the player position to `window.__player` each frame so `demo-steps.json` or a
script can check that keys move the character (press D for 2 s, the x position must change).
A complete, verified mechanism demo is in the kit's `starters/world-3d` (`/play`, fast mode). Its
visuals are placeholders: design your own world, avatar and mechanic from the problem.

## 4. Game feel ("juice") that makes it feel made
Damped camera, squash on landing, dust on run, a sound per zone (start muted, toggle visible), hover
glow on interactables, a short reveal when a zone opens (motion-recipes), a counter "3/4 found", and a
finale when everything is found.

## 5. 2D alternative (often better on phones and faster to build)
Pin a verified version: Phaser 4 is now npm `latest`; examples online are mostly Phaser 3. Use
`phaser@3.90` unless you check the v4 docs. Phaser trap: `JustDown()` misses taps whose keydown and keyup
land in one frame (common in headless tests and fast typing); use event flags instead:
```js
this.input.keyboard.on('keydown-E', () => { this.wantsAct = true; });   // consume in update()
```
Phaser or Kaplay in a `<canvas>` sized to the viewport, arrow keys + on-screen buttons, tile maps from
Tiled or Kenney tilesets (CC0), and the same HTML panels for content. A side-scroller where each level
is one section is quick and reads instantly.

## 6. Gamification inside a normal app (no avatar)
Use it only where it drives the product's real goal (learning, health, saving, civic action):
- Core loop: action -> immediate feedback -> visible progress -> reward -> next goal.
- XP and levels, quests with clear steps, streaks with a freeze, badges for meaningful milestones,
  friendly team leaderboards, unlockables; celebrate briefly (canvas-confetti, Lottie, Rive).
- Keep the state server-side (points ledger, idempotent awards) so a refresh cannot fake it.

## 7. Verify like a player
`demo-steps.json` supports `{ "hold": "KeyD", "ms": 2000 }` to hold a key (taps use `press`), and
`{ "expectJs": "window.__player.x > 3" }` to assert game state, so a short play-through can be part of
`hackkit demo check`.
The desktop app's browser pane pauses animation while hidden, so test games in headless Chrome: load the
page, click the canvas, hold a key for two seconds, assert `window.__player` moved, walk into one zone,
assert its panel opened, then open the escape-hatch menu. Screenshot desktop and a 390px phone.

Previewing in the desktop app: `preview_start` reads `.claude/launch.json` from the folder Claude Code
was opened in. Open Claude Code in the project folder (recommended), or add an entry whose runtimeArgs
use `--prefix <project>`.

## 8. Build order for a 24-48h event
1. Greybox: ground, walls, avatar moving (bridge above), one zone opening a panel. Deploy.
2. Escape hatch menu, touch controls, the 60-second judge path.
3. The real content in each zone.
4. Art pass: the world designed from the problem (assets, palette, light, fog, loader).
5. Juice, sound, finale; record the demo with a scripted route.
