# Inspiration sources (browse them; never copy one site)

Researched November 2026. Sites change: if one is gone, skip it. Use the built-in browser (or Playwright
MCP) to open them, screenshot what you like into `spec/refs/`, and write one line per reference about
*what* to take (type scale, a layout idea, a motion, a texture). Mix 3+ sources so the result is yours.

## Award and creative web (the "wow" level)
| Source | Use for |
|---|---|
| awwwards.com (Sites of the Day, Developer Award, collections) | Top creative sites, motion, 3D, kinetic type |
| cssdesignawards.com | Award sites scored on UI, UX, innovation |
| thefwa.com | Experimental, interactive, campaign sites |
| recent.design (formerly godly.website) | Curated, very current web design with video previews (leans dark tech) |
| siteinspire.com | Clean, well-made sites by style and type |
| httpster.net | Minimal and type-led sites |
| kokonutui.com (MIT, shadcn registry) | AI chat/agent UI (tool-call view, model picker, context meter), hold button, slide-to-confirm, gauges. `npx shadcn@latest add @kokonutui/<name>` |
| bklit.com (formerly ui.bklit.com; MIT, shadcn registry, d3 + Motion) | Animated charts: area, sankey, heatmap, gauge, sparkline, live line. `npx shadcn@latest add @bklit/<name>`. Use it for dashboards instead of plain Recharts |
| motion-primitives.com (MIT, Motion + Tailwind) | Small animated pieces: text effects, morphing dialogs, magnetic, spotlight, carousels. Copy from the docs |
| ui.watermelon.sh (free, React) | Animated components, blocks and dashboards to browse; has an MCP. Check each item's license |
| animejs.com (v4, MIT, `npm i animejs`) | Vanilla / Vite alternative to GSAP: `splitText`, `scrambleText`, SVG `createDrawable` line drawing, `morphTo`, draggable with springs |
| scrolltide.co (mostly paid prompts; a few free) | Scroll-driven templates and shaders to study. Look at the free ones; don't pay, `cinematic-scroll` covers it |
| motionsites.ai (free previews only; paid prompts not needed) | Cinematic scroll heroes: AI video scrubbed on scroll, text behind subject, card spheres. Study the motion, then use `cinematic-scroll` to make your own |
| minimal.gallery | Minimal layouts |
| hoverstat.es | Creative sites with notable interactions |
| brutalistwebsites.com | Raw, brutalist, anti-template layouts |
| darkmodedesign.com | Dark UI inspiration |
| typewolf.com (site of the day) | Sites chosen for typography, with the fonts named |
| cssnectar.com | Galleries by feature (typographic, scrolling, etc.) |

## Landing pages and SaaS
| Source | Use for |
|---|---|
| land-book.com | Landing pages by industry and style |
| lapa.ninja | Landing pages, free |
| onepagelove.com | Single-page sites |
| landingfolio.com | Landing sections (hero, pricing, footer) |
| saaslandingpage.com | SaaS pages by section |

## Real app screens and flows (for apps, dashboards, onboarding)
| Source | Use for |
|---|---|
| mobbin.com | Real iOS, Android and web app screens and flows (free tier limited) |
| refero.design | Web and iOS screens filtered by pattern and page type |
| pageflows.com | Recorded user flows (onboarding, checkout) |
| pttrns.com | Mobile patterns by category (empty states, feeds) |
| collectui.com | Free UI pattern shots by type |
| lazyweb.com (formerly UI Sources) | Onboarding and paywall flows of top apps |
| uxarchive.com | Mobile UX flows |

## Moodboards and visual culture
| Source | Use for |
|---|---|
| pinterest.com | Huge visual search. Needs sign-in: ask the user to sign in once in the browser pane, or to share a board link |
| cosmos.so | Best no-login visual search: real objects and textures (`cosmos.so/search/elements/<terms>`) |
| savee.it | Curated image-only moodboards |
| are.na | Cross-media research channels; generic searches return ads, so search channels by niche terms |
| dribbble.com, behance.net | Concepts and full case studies (treat Dribbble shots as ideas, not shippable UI) |
| figma.com/community | Free UI kits and design systems to study |

## Motion, effects and components (with code)
| Source | Use for |
|---|---|
| tympanus.net/codrops | Effects and case studies with code and demos |
| codepen.io (Spark, trending) | Small experiments with code |
| 21st.dev | Community React components (also an MCP) |
| reactbits.dev | Text, background and cursor effects |
| magicui.design, ui.aceternity.com | Animated landing components (shadcn CLI) |
| animate-ui.com, animata.design, eldoraui.site | Motion-first components and micro-interactions |
| uiverse.io | Free CSS/Tailwind elements (buttons, loaders, toggles) |
| gsap.com/showcase | Sites built with GSAP, for scroll motion |

## 3D, WebGL, shaders
| Source | Use for |
|---|---|
| mesh3d.gallery | Curated WebGL / Three.js / real-time 3D sites |
| discourse.threejs.org (Showcase) | Latest Three.js and WebGPU work with technical notes |
| utsubo.com/blog/best-threejs-websites-2026 | Three.js sites explained technique by technique |
| threejs.org/examples | Official examples to start from |
| community.spline.design | Remixable 3D scenes |
| shadertoy.com | Shader ideas (port carefully, check licence) |
| polyhaven.com | CC0 HDRIs, textures, models |

## Style prompts and design systems for AI agents
| Source | Use for |
|---|---|
| superdesign.dev/library | Named styles with full design-system prompts ("Show prompt") |
| DESIGN.md (Google Labs spec) + "awesome DESIGN.md" collections on GitHub | Ready design systems as one markdown file agents follow |
| ui.shadcn.com/blocks, tweakcn.com | shadcn blocks and theme generator |

## Type and colour
Fonts In Use, Typewolf, Fontshare (free), Google Fonts; Realtime Colors (preview a palette on a layout),
Coolors, Happy Hues, Radix Colors.

## Search URL patterns that work (no login)
- Awwwards: `https://www.awwwards.com/websites/?text=<terms>` and `/websites/<category>/`
- Cosmos: `https://www.cosmos.so/search/elements/<terms>`
- Dribbble: `https://dribbble.com/search/<terms-with-dashes>`
- Pinterest (needs the user's sign-in in the built-in browser): `https://in.pinterest.com/search/pins/?q=<terms>`
Login or bot walls (use the built-in browser, or skip): Pinterest, Savee, Shadertoy, CodePen search,
Coolors, cssdesignawards.com (was returning 502), onepagelove.com tag pages (404).

## Search tips from practice
- Search the real object and the visual idea ("exam paper", "red pen corrections", "punk zine
  typography"), not "<domain> app UI": literal UI searches return generic SaaS templates.
- Also save 1-2 "avoid" references: what the category usually looks like, so the design can steer away.

## Rules
- Inspiration, not copying: no lifting logos, illustrations, photos, copy or a site's exact layout.
  Take principles (scale, rhythm, a motion idea) and combine several sources with the project's concept.
- Credit a source in the README when one idea is clearly borrowed (e.g. "cursor reveal inspired by X").
- Check licences before using any code, model, shader or font.
