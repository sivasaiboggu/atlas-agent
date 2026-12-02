# Wave 8 redesign notes: atlas-agent

2 December 2026. Method: the video "This Claude Skill Changed Web Design
Forever!" (youtu.be/85Avki4ihNE), six prompts in order, in the repo's own
stack. Brief: the wave-7 look sheet. Base commit `4f9e96ae`.

## Classification

Software: a general-purpose everyday agent that runs in the browser on the
user's own free Gemini key. Eight tools: web search, read page, weather,
tasks, notes, read file, draft mail, calculate.

## The deal

Atlas is a map room at night with a pond outside the window. Everything
looks and moves like lamplight over paper maps and still water. Calm and
precise, never busy, never loud. One dark canvas, one light canvas, one
field khaki accent. No gradients across the page, no glows, no violet,
no indigo. The landing and hero surfaces get the full stack; the chat,
the rails and the modals stay plain. One job per screen.

## Philosophy: Still Water, Drawn Lines

The pond is the one place the app is allowed to be beautiful, and it is
beautiful by being drawn, not by glowing. Map contour lines and thin flow
lines bend around the pond the way water bends around a stone. Moonlight
is khaki at low opacity and drifts once, then settles, the way real
moonlight does. Nothing loops. Nothing blinks. The scroll story is one
orb, lit like moonlight, that takes a new shape for each of the four
things Atlas does, and then goes calm on the last chapter, because the
last thing Atlas does is hand the work back to you.

## What changed

### 1. Baseline

233 tests green before any change. Screenshots in `screenshots/before/`
are the base commit, retaken with the same shot script after the work
(the first baseline set was overwritten by the after set and regenerated
from a worktree at `4f9e96ae`).

### 2. Taste Skill

- The hero enters once per page load: rise 6px and fade over 300ms,
  staggered, and never replays on list re-renders.
- Left-aligned hero. One plain line under the date: "Ask anything. Atlas
  looks it up and answers from what it finds."
- One main action on Home: a khaki primary button, "Ask Atlas", that
  opens a new chat and focuses the composer.
- The pond scene grew taller (720x180 to 720x240) so the water has room
  to breathe.

### 3. Algorithmic Art: the generative pond

`src/generative.js`, plain 2D canvas, no library. The app has no bundler
and must work from a static host with no network, so the skill's p5.js
viewer template was not used; the controls are a quiet closed details
block under the pond instead of a branded sidebar.

- One seed, same water every time. **Chosen seed: 417.** 90 lines on
  desktop, 45 on phones, drift speed 1, moonlight khaki.
- Moonlight alternates: sage and clay, the two state colours. Nothing
  else.
- Moonlight settles at 0.12 opacity on dark, 0.16 on light.
- Live controls: seed (previous, next, random, jump), lines 40 to 160,
  drift 0 to 2, moonlight colour. Settings persist in
  `atlas-agent:pond:v1`.
- The loop pauses when the pond scrolls off screen or the tab hides.
  Under reduced motion it draws one settled frame and never loops.
- Flow lines walk a seeded flow field and bend around the pond ellipse;
  they never cross it. The canvas sits behind the existing SVG pond, so
  the lily, compass, reeds, route and ripples are still the SVG's job.

### 4. Three.js + GSAP: the scroll story

`src/scrollworld.js`, "How Atlas works" on Home. One orb, lit like
moonlight, that takes a new shape for each chapter, scrubbed by GSAP
ScrollTrigger on the Home scroll area.

| Chapter | Tools | Shape | Spin | Camera |
| --- | --- | --- | --- | --- |
| Look it up | Web search, Read page | Sphere | 1 | 6.4 |
| Know the day | Weather, Tasks | Torus | 0.7 | 6.2 |
| Keep it | Notes, Read file | Flat pond disc | 0.4 | 6.0 |
| Write it | Draft mail, Calculate | Octahedron | 0 | 5.8 |

- The words follow the chapter whose text sits nearest the middle of the
  screen, so the orb and the words stay in step.
- Desktop: orb right, words left. Phones: smaller centred orb sitting
  high, words in a quiet panel at the bottom. Pixel ratio capped at 1.5
  on desktop, 1.25 on phones.
- No WebGL, or a failed module load, shows a still poster and the words
  stay readable in order. Under reduced motion the orb renders one still
  frame and every chapter is shown at once.
- Three.js and GSAP are vendored in `vendor/` (run
  `node scripts/vendor.mjs` after `npm install`) and imported as ES
  modules. No CDN, no new `<script>` tags: the page must work from a
  static host with no network, and the layout test requires the scripts
  list to stay `['src/app.js']`.
- Three 0.187 ships as two files: `three.module.js` plus `three.core.js`.
  Both are vendored; the module alone fails to load in Chrome.

### 5. Stack + the four fixes

- Fewer lines on phones: half the lines under 600px, floor 20. Verified
  at 390px: 45 lines.
- Pause off-screen: the pond and the story both stop their loops when
  they leave view, and when the tab hides. Verified.
- No 3D spin on calm sections: spin eases from full to nothing and is
  exactly 0 on the last chapter. Verified per chapter on desktop and on
  mobile.
- Reduce motion: pond draws one settled frame and never loops; the story
  renders one still frame with all four chapters shown at once.
  Verified, and the reduced-motion screenshot is in the set.
- Every section checked at 1440, 768 and 390, dark and light, plus
  reduced motion. `scripts/wave8-check.mjs`: **22/22 checks passed**,
  no console errors.

### 6. Skill Creator: the brand skill

`~/.agents/skills/atlas-agent-brand/SKILL.md`: palette, fonts, spacing,
button styles, motion rules, generative settings including the chosen
seed 417, the 3D scroll section, and the never-do list. Tested by
building a short About page with it: `docs/redesign/wave8/about.html`
(screenshots `about-desktop.png`, `about-mobile.png`). The page follows
the skill exactly: map grid, Newsreader headline, Great Vibes script
accent, khaki button, the generative pond from seed 417, the four things
Atlas does, and the honest limits in plain words.

## Bugs found and fixed along the way

### `.main` had no `min-height: 0` (pre-existing, blocking)

`.main` is a grid item of `.app` (height 100dvh) with `min-height: auto`,
so it grew to the full content height (about 5500px) and
`.home-scroll` / `.chat-scroll` never scrolled: their client height
equalled their scroll height, and everything below the fold was
unreachable because the body hides overflow. The scroll story could not
work at all until this was fixed. Fix in `styles.css`:
`.main { flex: 1; min-width: 0; min-height: 0; ... }`. This changes
pre-existing layout behaviour in the chat view too, for the better: the
chat scrolls inside its column now.

### Headless Chrome on this VM needs a WebGL domain policy just to start

This VM's Hatch Chrome refuses to start without the WebGL policy flags
(contract file + SHA-256). The system all-origins policy is at
`/var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt`
(content: `hatch-webgl-all-origins-v1`). The example.com-only policy
blocks WebGL on file:// pages entirely. `scripts/shots.mjs`,
`scripts/wave8-check.mjs` and `scripts/wave8-diag.mjs` read the system
policy file when present. Software WebGL also needs
`--enable-unsafe-swiftshader` in Chrome 157. DevTools binds to `[::1]`
only unless `--remote-debugging-address=127.0.0.1` is passed.

### Orb framing

The first render cropped the orb at the stage edges and read as a dark
hole. Fixed by pulling the camera back (6.4/6.2/6.0/5.8), moving the orb
in (desktop 0.7), shrinking the torus tube and the octahedron, raising
the lights (ambient 0.7, moon 1.6, fill 0.5) and adding a khaki rim light
from behind. A framing test now guards it: every shape fits inside the
stage with air around it at desktop and mobile widths.

### Orb sign on phones

On phones the orb sits high so the words can sit at the bottom. The
first attempt used a negative y offset, which in Three.js puts the orb
lower, not higher, so the text panel still cut it in half. Fixed with a
positive offset (+0.9). The framing test covers the offset.

### Chapter sync

ScrollTrigger progress and the centred chapter text disagreed by one
chapter. Fixed with `progressFromCenters()`: the words follow the
chapter nearest the viewport middle, and the orb progress is
interpolated across chapter centres.

## Verification

- `npm test`: **250 tests, 250 pass, 0 fail** (233 baseline + 9
  generative + 8 scrollworld).
- `node scripts/wave8-check.mjs`: **22/22 checks passed**, no console
  errors. Checks: pond mounted and running at seed 417, story mounted
  with 4 chapters, WebGL live, no overflow at 1440/768/390, random-seed
  label change, pond paused off-screen, each desktop chapter active with
  the right spin, no spin on the calm last chapter, 45 lines on phones,
  mobile chapter 4 active, light hero, reduced motion still, no console
  errors.
- Screenshots: `docs/redesign/wave8/screenshots/` (after) and
  `docs/redesign/wave8/screenshots/before/` (base commit). Zero
  horizontal overflow at every width in both sets.
- Secret scan of the changed files: 0 hits (see the commit report).

## Files

| Path | What it is |
| --- | --- |
| `src/generative.js` | Seeded generative pond (contours, flow lines, moonlight) |
| `src/scrollworld.js` | Three.js + GSAP scroll story, four chapters, one orb |
| `src/app.js` | Pond + story wiring, pond settings, hero entrance, Ask Atlas |
| `styles.css` | `.main` fix, hero entrance, pond controls, story styles |
| `tests/generative.test.js` | 9 tests: determinism, noise, contours, phone lines, flow lines |
| `tests/scrollworld.test.js` | 8 tests: tools, copy, order, shapes, spin, camera, framing, phone |
| `scripts/vendor.mjs` | Vendors three + gsap from node_modules into `vendor/` |
| `scripts/wave8-check.mjs` | 22 headless-Chrome wave-8 checks (CDP) |
| `scripts/shots.mjs` | Chrome args fixes (DevTools address, system WebGL policy) |
| `vendor/` | three 0.187.0 + gsap 3.15.1, ES modules (~2.5 MB) |
| `package.json`, `package-lock.json` | three + gsap added |
| `tokens.json` | Generative pond + story + motion tokens added |
| `docs/redesign/wave8/NOTES.md` | This file |
| `docs/redesign/wave8/about.html` | About page built from the brand skill |
| `docs/redesign/wave8/screenshots/` | Before + after screenshots, story shots, About shots |

## Honest caveats

- p5.js was not used. The generative pond is hand-written canvas 2D,
  not the skill's p5.js viewer template: the p5 CDN is unreachable from
  this VM and the repo must work from a static host with no network.
- The Taste Skill's own gate (`gate.mjs` / `consistency.mjs`) was not
  run; verification used the project's own `scripts/shots.mjs` plus the
  new `scripts/wave8-check.mjs`.
- `vendor/` adds about 2.5 MB of committed library code (three ~2.1 MB,
  gsap ~0.4 MB). It is the price of working offline from a static host.
- `window.__atlasWave8` is a debug handle exposed by `app.js` for the
  verification script (pond and story state).
- The `.main` min-height fix changes pre-existing layout behaviour in
  the chat view as well as Home. It is a bug fix, not a redesign choice.
- The About page's pond shows the canvas alone (contours, flow lines,
  moonlight wash) without the SVG pond scene that sits over it in the
  app, so its moonlight reads a little heavier than in the app.

## Rework, 2 December 2026, 17:05 IST (Siva: four skills only, change the UI completely)

Base commit `68f7185` (round 1 above). Method: the same video, six
prompts in order, but only the four skills Siva kept: Taste Skill,
Algorithmic Art, Meng To Three.js + GSAP, Scrolltide AI Studio.
Nothing else: not the broad 297-skill toolbox, not Signature Studio,
not unslop. Scrolltide joins step 4 (SELENE shape: layered stage,
drawn route, sideways reel, closing sheet).

### The deal

Software: a general-purpose everyday agent in the browser on the
user's own free Gemini key. One main action: Ask Atlas. Palette,
type and motion stay the map room (khaki on dark green-black, paper
light, Newsreader display, Great Vibes script accent, one curve).
Everything else changes: pills and 28px cards, a framed hero sheet,
a readout strip, paired Home sections, a restyled chat, and a new
scroll story.

### Scroll moment

Scrolling cranes the camera down across the pond at night: the reeds
part, the moon rises, and the khaki route draws itself across the four
things Atlas does, then a reel of those four slides past sideways.

### What changed

- Hero: one framed sheet (`.hero-sheet`), eyebrow label, fluid
  display headline `clamp(44px, 6vw, 64px)`, script date, one intro
  line, pill "Ask Atlas", and the pond filling the bottom of the same
  panel edge to edge. Seed stays 417: same water.
- Stats: a readout strip, four live counts, each a tracked uppercase
  label over a big tabular number. No card, no colour.
- Home reads in pairs on wide screens (today beside reminders, recent
  chats beside recent notes), one column on phones. Rows are small
  cards, not ruled lines. Quick actions are pills in a wrapping row.
- Story: two bank panels at the stage edges part over the first
  quarter of the story; the camera cranes sideways (0 to -0.2) and
  rises (0 to 0.55) as the chapters pass; a khaki route draws itself
  one leg per chapter with a dot riding the active leg, over a faint
  dashed ghost of the whole route. After the chapters, a 220svh
  pinned reel slides the same four things past sideways. The page
  closes on a plain sheet: "Atlas is ready when you are.", one plain
  line, one pill button.
- Chat screens: user bubble with one tail corner and a 1px border;
  Atlas turns with a 2px left rule, a ring mark and a tracked ATLAS
  label; plan cards, trace, modals and palette at 28px corners;
  composer a 28px panel with round icon buttons; sidebar with tracked
  uppercase headings, pill nav and new-chat button, ring wordmark.
- `src/scrollworld.js` gained pure drivers `bankShift`, `routeFor`,
  `reelX`, and `morphFor` now lerps `cameraX` too. The reel pin takes
  its height from the Home scroll area (`--story-screen`), not
  `100svh`, so its cards sit truly centred.
- `scripts/wave8-check.mjs` now checks the rework beats too and
  writes to `screenshots/rework-after/`. It waits for the story
  handle instead of trusting a fixed delay, because the software
  WebGL start varies and a fixed sleep flaked the story checks.

### Bugs found and fixed along the way

- `vector-effect="non-scaling-stroke"` on a `<g>` does not inherit:
  the drawn route rendered about 15px thick instead of 2px. Moved
  the attribute onto each of the eight route paths.
- That fix exposed a second problem: in this Chrome,
  `non-scaling-stroke` breaks `stroke-dasharray`, so the legs drew
  as long gold dashes instead of a solid line (proved with a
  four-variant test page). The legs are now revealed by a clip rect
  whose width follows scroll progress; the ghost keeps its dotted
  dash. Verified solid and thin, clip width 95.99 at chapter 4.
- The reel pin was `100svh` tall inside a shorter Home scroll area,
  so its cards sat off-centre. It now uses the scroll area height.

### Verification

- `npm test`: **264 tests, 264 pass, 0 fail** (250 round 1 + 5
  scroll drivers and framing + 9 layout guards).
- `node scripts/wave8-check.mjs`: **30/30 checks passed**, no console
  errors. New checks: hero sheet, reel cards, closing sheet, banks
  parted, route drawn, reel travels, reduced-motion route and banks.
- Screenshots: `docs/redesign/wave8/screenshots/rework-before/` (the
  round-1 head) and `docs/redesign/wave8/screenshots/rework-after/`
  (this rework), at 1440, 768 and 390, dark and light, plus reduced
  motion and story checkpoints on desktop and phone. Zero horizontal
  overflow at every width in both sets.
- Secret scan of the changed files: 0 hits (see the commit report).

### Step 6: brand skill

`~/.agents/skills/atlas-agent-brand/SKILL.md` updated in place to
the new complete design (no second skill): pill buttons, 28px cards,
tracked labels, hero sheet, readout strip, paired sections, restyled
chat, banks, drawn route, reel, closing sheet, camera crane values,
and the never-do list. Tested by rebuilding the About page with it:
`docs/redesign/wave8/about.html` (screenshots `about-desktop.png`,
`about-mobile.png`, retaken for the rework).

### Honest caveats, rework

- The Taste Skill's own gate and checker were not run; verification
  used the project's own scripts, as in round 1.
- The reel repeats the chapter words, by design: same words, said a
  second way, not new content.
- Lenis was not added. The scroll beats run on the ScrollTrigger
  scrub the story already used, writing styles straight from scroll
  progress, which is the Scrolltide engine's shape without a second
  scroll library in the app.
