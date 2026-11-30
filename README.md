# The 404 Séance

A hack404 entry in the **Haunted** world ("The Last Transmission").

When you reach a page that doesn't exist, it has **passed on**. You arrive in a dark room
where candles light one by one around an old talking board. Put your hand on the
planchette, or press *Ask the spirit where it went*, and the spirit of the dead page takes
over. It drags the planchette, **and your cursor with it**, across the board: first to
YES, then letter by letter to spell **the page you actually meant**. `/deep/lost/abuot-us`
spells **A·B·O·U·T**. Then you follow the spirit to `/about` and the candles go out behind
you.

![The 404 Séance at 1440px](docs/shots/seance-1440.png)

## What's on the 404 page
- **The plain explanation comes first, from the first frame:** "This page has passed on. The page /x doesn't exist on this site." It has *Take me home*, *Did you mean /about* and *Go back*. Go back falls back to home with no history, so it works in a fresh tab. You can skip the séance entirely and still leave in one click.
- **A real 3D room (three.js):**
  - A tan talking board with a burnt edge, wood grain, arcs of letters, sun, moon, YES / NO / GOOD BYE.
  - Six wax candles with flickering point lights, dust drifting in the light, and a bone planchette with a glass lens.
  - The camera dollies in at the start and drifts with your mouse.
  - Everything is drawn in code (canvas textures). There are no image files.
- **The possession:** the planchette moves on spring physics with a tremor, as if many hands were on it.
  - While it moves, your real cursor is hidden and replaced by a **ghost hand that is pulled toward the planchette**, so it feels like it's dragging you.
  - Each letter flares and the candles jump. The letters ignite in "The spirit spells" bar.
- **A possessed browser tab:** the tab title starts typing to you ("👁 I know where it went…", "follow me to /about"). The favicon turns into an eye. If you switch tabs, the title calls *"come back… I know where it went"*.
- **Secret (side quest):** after the séance **the board keeps listening to your keyboard**. Type any letter and the planchette moves to it. Type a real page name (e.g. `HOME`, `ABOUT`, `TIMETABLE`) and the spirit changes where it leads you.
- **Below the fold:** *Candles for the lost*, a guestbook for the next lost visitor kept on this device with no tracking. Also a 3-stamp *Séance log*: the spirit answered, the board listened, a candle lit.

### Side quests (all 6)
| Quest | How |
|---|---|
| Guestbook of the lost | Candles for the lost (stored per device in localStorage) |
| It knows the way back | URL guesser (keyword and Levenshtein match on each part of the URL) → "Did you mean", then the spirit spells it |
| Sound, with a mute | Fully synthesized with Web Audio: a breathing room tone, candle crackle, the planchette scraping the wood, a heartbeat that quickens, panned ghost whispers, a rising bell melody (one note per letter), a ghost choir and a boom at the reveal, plus the browser voice whispering each letter. **Silent on load**; it starts when you click to summon the spirit (or with the Sound button), and the visible mute always wins. |
| Works offline | A service worker serves the cached 404 page (still with status 404) and the way home when the network is gone |
| A secret for the curious | The board listens to your keyboard after the séance; the possessed tab |
| Lost in three languages | EN / हिंदी / ES switch (text, subtitles, whispered voice), which follows your browser language first |

### Accessibility and performance
- The séance starts from a real `<button>`, and everything it says is mirrored in an `aria-live` region. Screen-reader users hear the question, each letter and the answer. The "Follow the spirit" link gets focus when the séance ends.
- `prefers-reduced-motion`: no camera dolly, flicker or tremor. The planchette jumps letter to letter and candles are lit from the start.
- If WebGL or the CDN is unavailable, three.js fails quietly: the page, the escape links and the spelled answer all still work.
- Skip link, visible focus rings, 44px+ targets, and bone-on-black contrast well above AA.
- Our own code is about 50 KB. three.js (~170 KB gzipped) loads after the page is already usable.

## How the HTTP 404 works
- **Vercel (deploy):** a static site with `public/` as the output directory. `vercel.json` routes are applied in order:
  1. `/404` and `/404.html` → the séance with status **404**.
  2. The three real pages get clean URLs.
  3. Real files are served.
  4. *Everything else* (shallow or nested) → `404.html` with status **404**.

  There is no SPA catch-all, so a missing route can never come back as 200.
- **Local:** `server.js` (Node, no dependencies) serves real files with 200 and *everything else* with `404.html` and status **404**.
- Every asset uses an absolute path (`/assets/...`), so `/deep/lost/page` loads styles and scripts correctly.

## Run locally
```powershell
cd D:\hack404
node server.js
```
Open http://localhost:4040/deep/lost/abuot-us. Then, with the server still running, check the gates in a second terminal:
```powershell
node scripts/check404.mjs http://localhost:4040
curl.exe -I http://localhost:4040/ghost
```
The check script expects `/`, `/timetable` and assets to return 200, and `/ghost`, `/deep/lost/page` and `/404` to return 404.

## Deploy (Vercel, free)
```powershell
npx vercel --prod
```
Then run `node scripts/check404.mjs https://<your-url>` against the live site.

## Demo path (60 seconds)
1. Open `https://<site>/deep/lost/abuot-us`. DevTools → Network → Doc shows **404**.
2. The candles light one by one and the camera pushes in. The subtitles read *"You came looking for /deep/lost/abuot-us. That page has passed on."* "Take me home" and "Did you mean /about" are already there.
3. Turn **Sound on**, then click the planchette. Your cursor becomes a ghost hand and is dragged: YES… A… B… O… U… T. Each letter is whispered.
4. Look at the browser tab: it's possessed. Switch tabs and come back.
5. Press **Follow the spirit to /about**. The candles go out and you arrive at /about.
6. On another 404 (`/lighthose`), after the séance, type `HOME`: the board listens. Then light a candle below the fold (log 3/3), switch to हिंदी, and show the reduced-motion version.

## Project story
We chose the Haunted world. A 404 is a page that *used to be there*, so we treated it as one
that has died, and we gave the visitor a séance to contact it. The spirit is the page itself,
and the only thing it wants to tell you is where it went. The weird part (a possessed
planchette dragging your cursor, a tab that types at you) and the helpful part (spelling the
correct URL) are the same moment. Every way home is visible before the séance even starts.

## AI and asset disclosure
- **Claude Code (Anthropic, Claude Opus)** planned, designed and wrote the code (HTML/CSS/JS, three.js scene, server, service worker), the copy, and the translations (Hindi and Spanish were machine-written; native review welcome). It also ran the browser checks. The harness was **hackkit**, the author's own hackathon kit.
- **three.js** r160 (MIT), loaded from jsDelivr.
- Fonts: [Cinzel](https://fonts.google.com/specimen/Cinzel), [Fraunces](https://fonts.google.com/specimen/Fraunces) and [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono), all SIL Open Font License, via Google Fonts.
- No images, video or audio files. Board, candles, planchette and sound are generated in code. The whisper uses the browser's built-in speech synthesis.

## Files
```
public/404.html          the séance
public/assets/seance.js  3D room, planchette physics, spirit, possessed tab, sound, guestbook, log
public/assets/seance.css 404 styles (port.css styles the real pages)
public/assets/i18n.js    EN / HI / ES strings
public/sw.js             offline fallback
public/*.html            the real pages (/, /timetable, /lighthouse, /about)
server.js                local server with a real 404
vercel.json              routes: real pages, then a 404-status catch-all
scripts/check404.mjs     status-code gate check
```
