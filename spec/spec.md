# Night Ferry: Port of 404 (hack404, Haunted world)

**Idea:** every missing URL is a ferry route that stopped running. The harbour radio
on 40.4 MHz still carries the last ferryman's broadcast. You tune the dial, he reads
your broken URL aloud, and he names the nearest quay that still runs: the page you
probably meant. The interaction *is* the way home.

10-star pass: the 1-star page says "404". The 5-star page says "404 + home link". The
10-star page *knows your broken URL by name*, makes recovering it a tactile ritual, and
remembers the other lost sailors who passed through (lanterns).

## Must (gates)
- Any missing path (shallow or nested) gets 404.html with status 404 (Vercel static + local server.js)
- All assets use absolute paths (`/assets/...`) so nested 404s don't break
- A plain explanation, Home, Back (falls back to home with no history), and a suggested route are visible without interacting

## Rubric map
- Weirdness 30: a harbour radio + departure board that reads YOUR route; hidden keeper station
- Helpful 20: the URL guesser (Levenshtein + keywords), always-visible escape, 404 status
- Craft 20: zero deps, no console errors, README, 360px
- Delight 15: dial, static that clears as you tune, flip board, lanterns, synthesized sound (muted by default)
- A11y/perf 15: native range input (arrows/PageUp), aria-live transcript, reduced motion, <60KB, works offline (SW)

## Side quests: all 6
guestbook (lanterns, kept on this device) · guess the URL · sound + mute · offline · secret frequency · EN/HI/ES
