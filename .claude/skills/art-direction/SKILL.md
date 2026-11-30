---
name: art-direction
description: Use before building any UI, when the user shares reference sites (Awwwards, Pinterest, Dribbble, 21st.dev, Spline, Lando Norris style), or says the UI looks generic, AI-made, boring or "like AI slop". Turns references into a concrete design brief so generated UI starts from taste instead of defaults.
---

# Art direction

AI UI looks generic because the model fills every unspecified decision with the statistical
default. The fix is not a better model; it is **deciding the look first** and giving the agent a
brief it must follow. Output: `spec/design-brief.md` (template in `.hackkit/templates/design-brief.md`).

## 0. Hard gates (a practice run shipped a generic UI by skipping these)
1. **References are required.** Use the user's saved taste (`hackkit lessons list --section ui`)
   plus the sweep below (30-50 references from 20-30 sources). No references, no brief.
2. **Concept from the user's world, not the category.** "Notebook for an education app" or "dashboard
   cards for a data app" is the category default. Find an object, ritual or place the real user knows
   (an Indian exam answer booklet, a railway ticket, a kirana ledger, a cricket scorecard) and make the
   UI *be* that thing.
3. **Break the category layout.** A chat app must not be a chat column + sidebar; a dashboard must not
   be a grid of cards. Write one sentence on how the layout differs from the default.
4. **Three directions before code.** Write 3 contrasting directions (concept, type, palette, layout,
   signature move) in 5 lines each. Pick one with the user; if the user is away, score each direction 1-5 on: fit to the problem's own
   metaphor, distance from the category default and the style log, feasibility in the time left, and the
   mobile story, and pick the highest (or ask the `judge` agent)
   and record why.
5. **The signature move ships in the first UI task**, not in polish.
6. **Critic gate.** Before saying UI work is done, screenshot it and run `design-critic`. If the verdict
   is "generated", the task is not done.

## 0b. Choose the medium from the problem before the style
The medium is decided by what the problem *is*, before any colour or font. Read the problem statement
for the words that describe it, then map:
| The problem says... | Strongest medium |
|---|---|
| a journey, voyage, islands, a world, a place to explore, "navigate through" | **Real-time 3D scene** (`3d-worlds` skill): build the place, don't draw a map of it |
| play, compete, quest, levels, explore as a character | **Playable game** (`game-world-site` skill) |
| a product, a tool, a dashboard, a workflow | **Interface-native** (the UI itself is the hero: real data, crafted controls) |
| a story, a manifesto, a report, an archive | **Editorial** (type-led, print or magazine language) |
| a brand, a film, an event mood | **Cinematic** (full-bleed video or photo, slow camera, sound) |
| data, science, a system | **Data-viz / generative** (the data draws the page) |
| a physical object or ritual of the users (a ticket, a booklet, a ledger) | **Object metaphor** (2D, tactile) |
Rules:
- The three directions must use **at least two different media**.
- Check the **style log** (`hackkit lessons list --section ui`, entries starting "Style log") and do not
  reuse a medium or texture family from the last two projects unless the problem clearly demands it.
  This harness has repeatedly drifted to paper / print / grain / riso; treat that family as the default
  to beat, not the answer.
- When the problem itself gives imagery (reference images, named films, themes), match its medium:
  Dune and synthwave islands reached by boat call for a lit 3D sea, not ink on paper.
- After the project, add a style log entry:
  `hackkit lessons add --section ui "Style log: <project>: <medium>, <texture>, <type>"`.

## 1. Inspiration sweep (45-60 minutes, the agent does the browsing; the core workflow requires it)
This is how a human designer works: problem statement first, then dozens of references, then the best
pieces combined, and only then design. The catalog of 45+ sources is in `sources.md` next to this file. If the `ui-ux-pro-max` skill is
installed, query its local data for palettes, font pairings and UX rules
(`python ~/.claude/skills/ui-ux-pro-max/scripts/search.py "<words>" --domain style|color|typography`);
it is a lookup table, not a substitute for the sweep.
Do not wait for the user to bring references; go and get them.
1. **Search terms** from the problem's real world and the visual idea, not the app category:
   the physical object ("exam paper", "railway ticket"), the texture or gesture ("red pen corrections",
   "rubber stamp"), the attitude ("punk zine typography"), plus 2-3 words from the user's saved taste.
2. **Browse 20-30 sources** in the built-in browser, covering every group in `sources.md`:
   award and creative galleries (5+), landing or app-screen libraries (3+), moodboards (Cosmos,
   Pinterest, Savee, Are.na: 4+), motion and component libraries with code (4+), 3D/shader galleries
   if 3D fits (2+), style-prompt and DESIGN.md libraries (2+), type and colour (2+).
   Pinterest needs the user's sign-in in the browser pane (they do it; never type their password).
3. **Collect 30-50 references** into `spec/refs/` (screenshots) and `spec/refs/README.md`
   (template: `.hackkit/templates/refs.md`): URL, source, and exactly what to take. Also save 1-2
   "avoid" references showing what the category usually looks like.
4. **Best-of synthesis**: from all references pick the single strongest idea for each slot: concept
   object, display type, body type, palette, layout structure, signature interaction, micro-details
   (cursor, loaders, stamps, transitions), texture, and one surprise. Each slot cites its reference.
5. **Three directions** built from different slot picks; show them with their references and let the
   user choose (2 minutes of their time). If the user brought references, theirs outrank everything.
Depth rule: at least 10 references must be single sites or objects opened and studied (scroll it, note
the motion, the type sizes, how it adapts to mobile), not thumbnails in a gallery grid.
Tools: `hackkit refs capture urls.txt` screenshots a list of public sites into `spec/refs/` in parallel;
`hackkit refs sheet` makes one contact sheet to review everything at once. Sites behind a login or a
bot wall (Pinterest, Savee, some Cloudflare sites) only work in the built-in browser with the user's own
sign-in: built-in browser screenshots are not files, so read the pin image URLs on the page (for
example `i.pinimg.com/originals/...`) and download them into `spec/refs/` with curl.
Expect to discard most of what you see: the value is in the 8-10 slots you fill.

## 2. Extract the system, not the surface
For each reference, write down concretely:
- **Typography**: families (serif/grotesk/mono/display), size contrast (e.g. 14px body vs 160px
  display), weights, case, tracking, line-height. Big type contrast is the single cheapest way to
  look designed.
- **Color**: background, ink, one accent, how much accent (usually under 10% of the screen).
- **Layout**: grid, density, alignment (asymmetry? edge-to-edge?), how much white space.
- **Motion**: what moves, when (scroll, cursor, load), easing character (snappy vs floaty), duration.
- **Signature move**: the one memorable interaction (cursor reveal, pinned horizontal story,
  3D object that reacts to scroll, kinetic type). One per site; never five.
- **Texture**: grain, photography style, illustration, 3D, shaders.

## 3. Write the brief (one page, specific values)
Also save it as `DESIGN.md` in the project root (the Google Labs DESIGN.md format: YAML tokens + prose),
so Cursor, Antigravity and any other agent follow the same system.
- Concept in 3 words (e.g. "editorial, kinetic, warm").
- Type: exact font families from Google Fonts or Fontshare, with the scale (px or clamp()).
- Palette as CSS custom properties with hex values. Include dark mode only if the demo needs it.
- Spacing scale and grid.
- Motion rules: easing curves, durations, what never animates.
- The signature move, described frame by frame. Implementation from `motion-recipes`.
- Component sources allowed (e.g. shadcn/ui restyled to the brief, specific 21st.dev pieces).
- **Ban list** (below) plus anything the user dislikes.

## 3b. Assets the organisers provide
Organiser images (often AI-generated mood images) are the most saturated move available: every team
will use them as the hero. Never make them the hero. Use them as colour and mood references, or treat them
(duotone, crop into a detail, inset as a "postcard"), or rebuild the scene (3D, illustration).

## 3c. Mobile is a composition, not a stack
For every section write what changes on a phone (camera framing, which element leads, what is cut),
not just "it stacks". Scroll journeys: frame the subject and its next target in a 9:16 view. Thumb-reach
the primary action. Mobile is often 20% of the rubric.

## 4. Default ban list (the 2026 "AI tells")
- Indigo/violet gradient primary, gradient headline text, glassmorphism cards by default.
- Inter/Roboto/Open Sans left at default settings as the only typeface.
- Centered hero + three feature cards with icons + "Get started" button.
- Uniform rounded-2xl cards with soft shadows everywhere; emoji as icons.
- Invented stats ("10,000+ users", "99.9% accuracy") and lorem-ipsum-like testimonials.
- Every element fading up on scroll with the same timing.
Warning: swapping one default for another (e.g. always using terracotta + serif) is the same failure.
The brief must come from the references and the project's concept.

## 5. Use connected design tools (check `/mcp`; connect with `hackkit connect <name>`)
- **Stitch** (`stitch` MCP): after the brief exists, ask Stitch for 2-3 screen concepts of the
  key demo screens, giving it the brief's concept, palette and type. Treat its output as a draft:
  keep layout ideas that fit the brief, then implement in code with the brief's tokens. Do not ship
  Stitch's default look unchanged; that is just another default.
- **21st.dev** (`21st` MCP): search for a specific interaction (e.g. "magnetic button",
  "marquee", "bento grid") to find a proven pattern. Search is free; fetching full code is paid on
  the free tier, so prefer reading the search metadata and implementing it yourself.
- **Superdesign prompt library** (https://superdesign.dev/library, free to browse): hundreds of named
  styles (Grunge Collage Motion, Bold Editorial, Neo-Brutalism, Kinetic Orange, Architectural Blueprint,
  Terminal CRT...), each with a full design-system prompt (philosophy, colour tokens, type, textures,
  components, motion). Open a style, click "Show prompt", and use 1-2 of them as raw material for the
  3 directions. Merge a style with the project's own concept; never ship a library style unchanged,
  and credit the style's author in the README if you lean on it heavily.
- **Animated component registries** (all install through the shadcn CLI into your own code, so you
  can restyle them to the brief): React Bits (`npx shadcn@latest add @react-bits/<Component>-<VARIANT>`,
  no Framer Motion dependency), Magic UI (`@magicui/<name>`), Aceternity UI (`@aceternity/<name>`,
  dramatic dark effects). Take ONE signature piece, never a page of stock effects; check the
  registry's own docs for the exact name, then restyle it to the brief.
- **Blender** (`blender` MCP): for a hero 3D object, see the `3d-pipeline` skill.
- Pinterest, Awwwards, Dribbble have no usable APIs: the user shares URLs or screenshots, and you
  analyse them with the browser (Playwright MCP or the built-in browser).

## 6. Enforce it
- Put the tokens in one file (`src/styles/tokens.css` or Tailwind theme) before building components.
- Every UI task in `spec/tasks.md` links to the brief.
- At polish time, run the `design-critic` agent with screenshots.
