# Atlas polish, wave 7: the pond reads as water

Status: Signature Studio redesign on top of wave 6, tested,
screenshotted and committed locally from wave-6 head 28599b2.
Nothing pushed; the coordinator pushes from the manifest.

Wave 6 made the pond water at night. Wave 7 follows Signature
Studio steps 1 to 10 with the same Signature Idea and the same
Look Sheet anchors, and pushes the one memorable thing further:
the pond now reads as water meeting a bank, the moonlight is
strong enough to see once it settles, and the lily reads at phone
width and stays white in the light theme. No redesign of the app,
no new feature, no change to section order. No pull request, one
local commit. The Look Sheet is at `look-sheet.md` in the project
root.

## Direction

- Product: Atlas plans work, tracks it and reminds one person, from
  a single chat.
- Character: quiet, exact, field-worn.
- World: a map room at night, deep green-black walls, a paper map
  spread on the table, a dark pond outside the window with moonlight
  on still water.
- Moments: the pond panel on Home, now water with a softened rim,
  a fuller lily, ripple rings, a compass rose and reeds at the far
  bank; the plan card as a map sheet with its route line.
- Signature: the khaki route line with a current-position dot, and a
  large serif headline with a small script date line.

## Audit summary

Read from the wave-6 after screenshots, against Signature Studio
Step 9 and the unslop signs list.

- The pond edge was a hard ellipse, so the water still read as a
  disc sitting on the panel, not water meeting a bank.
- The moonlight settled at 0.07 opacity, nearly invisible in every
  screenshot, so the signature drift could not be seen once it
  settled.
- The lily was too small to read at phone width, about 4px petals
  at 390px.
- The compass ring floated alone at the top left, reading as a
  stray circle.
- The pond had no bank: nothing said where the water ends and the
  land begins.
- The light-theme pond had never been read by eye (wave 6 noted
  this). Reading it now found the lily rendering dark: its petals
  used the text color, which is near-white on dark and near-black
  on light.
- The ripple rings were static ellipses.
- The sidebar key state said "No API key set", the last piece of
  jargon in the chrome.
- Nothing else in the unslop audit failed: no hue gradients, no
  glows, no emoji, one icon stroke of 1.5, weights 400 to 600 only,
  no italics, spacing on the 4px grid, copy plain and guarded by
  tests. The three infinite animations (typing dots, running-step
  dot, recording mic) pulse only while real work runs and go static
  under reduced motion, so they stand.

## What changed

1. Pond edge: the pond, moonlight patch and shimmer sit in one
   group under an SVG soft blur (feGaussianBlur 2.5), and two faint
   shoreline rings sit just outside the rim, so the water fades
   into the panel like a bank.
2. Moonlight: the settled opacity is now a per-theme token,
   0.12 dark and 0.16 light, and the drift keyframes settle at
   that token, so the light is visible in both themes once it
   lands. A thin khaki glint of three short strokes lies on the
   open water right of the lily.
3. Lily: eight petals now, about 1.6 times larger, on a wider pad
   with wider ripple rings, so the flower reads at 390px. Its
   color is a new token, warm white #f5f2e8 in both themes, so it
   stays a white water lily on the pale light-theme pond.
4. Compass: proper rose ticks, the north tick longer and khaki,
   the rest in border-strong, plus diagonal ticks. No text inside
   the picture.
5. Bank: three reed stems with seed heads at the pond's far right
   rim, rooted below the waterline.
6. Ripples: the rings now settle once with the moonlight, fading
   in and widening a touch over the same 2400ms drift, then
   staying still. A second small moment on Home, inside the
   two-moment limit.
7. Light theme: the screenshot script now takes a desktop light
   Home shot, so the pond is read by eye in both themes.
8. Copy: the sidebar key state says "No key set yet" in the page
   and in the app. The Settings label still says "Gemini API key",
   because that is what Google calls it, and the error string in
   src/gemini.js is unchanged.
9. Tokens: tokens.json records the lily color in both themes and
   the pond in the signature line.

The one easing curve is kept exactly, cubic-bezier(0.22, 1, 0.36, 1),
as Signature Studio allows: Calm and precise, confirmed as
ease-out-quint in wave 6 and left unrefined.

## Palette and type

Unchanged from wave 6, plus the lily token.

Dark: canvas #0e1512, surface #17211b, surface 2 #1f2c24, text
#e9ede7, muted #93a08f, border #26332a, border strong #3a4a3e,
accent field khaki #c9a227, accent dim #8a6d1b, on accent #0e1512,
ok sage #8fbf8a, danger clay #e08070, code background #0b100d,
lily #f5f2e8.
Light: canvas #f1efe4, surface #e9e6d6, surface 2 #dfdcc8, text
#1b241d, muted #5a6856, border #cfcdb6, border strong #a9ac93,
accent #c9a227, accent text #6e5710, ok #2f6b33, danger #a83a2e,
code background #e4e1d0, lily #f5f2e8.

Type: Space Grotesk 400, 500 and 600 for the interface; Newsreader
500 for the two large headlines; Great Vibes for the script accent
only. Tabular numerals on counts, timers and usage.

Measured contrast, recomputed this wave, every text pair 4.5:1 or
better. Dark: text on canvas 15.63, muted on canvas 6.76, muted on
surface 6.04, accent text on canvas 7.65, accent text on surface
6.84, on-accent on accent 7.65, ok on surface 7.87, danger on
surface 5.90, muted on code background 7.01. Light: text on canvas
13.83, muted on surface 4.72, muted on canvas 5.13, accent text on
canvas 6.00, accent text on surface 5.52, ok on surface 5.12,
danger on surface 5.06. Tape labels: dark active 6.84, dark done
7.87, dark failed 5.90, dark waiting 6.04; light active 5.52,
light done 5.12, light failed 5.06, light waiting 4.72. The script
date line is accent text on canvas in both themes, 7.65 dark and
6.00 light. The lily is decorative, not text, so it carries no
contrast pair.

## Motion timings

One easing curve `cubic-bezier(0.22, 1, 0.36, 1)`. Quick 150ms for
hover and press feedback and popovers. Standard 300ms for card,
message and drawer entrances, reminders and restore fades, and for
the pond shimmer. Slow 400ms for the two route draws, each with a
100ms delay. The pond moonlight drift is a one-time 2400ms settle
with a 200ms delay, and the ripple rings settle once over the same
2400ms with a 400ms delay; both sit outside the entrance token
range on purpose, ambient light settling, never looping. Entrances
rise 6px and fade. Press scale 0.96. Reduced motion stays tiered
as in wave 6: movement stops, the live dots go static, the two
opacity-only fades keep a short 150ms fade, and the pond light and
ripples sit still at their settled values.

## Logic intact

All 8 tools and the plan flow are untouched. The wave-3 planId fix
is intact: `sanitizeConversation` in src/store.js keeps `planId`
when it is a string, else null, and both regression tests pass.
Only the Home pond render, two style tokens, one sidebar status
line and the screenshot list changed, plus four new layout tests.

## Step 9 self-tests

Cover: without the logo, the pond, the route and the day's tasks
still say map room at night. Swap: the pond, compass and route
belong to no other product. Squint: the pond leads Home, the plan
card leads chat. Five-second: Home shows the day and what is open;
the empty chat asks what to do and offers plain first steps.
Memory: the moonlit pond with the white lily. Neighbor: dark
green-black with khaki and Newsreader stays distinct from grok
(mono, amber, desk) and leo (Newsreader everywhere, amber rule).
Honesty: every number is real app data; the screenshots use the
same seeded fixture as waves 5 and 6, never invented claims.

Scores out of 10: Idea 9, Hero 9, Look 9, Movement 8, Words 9,
Ease of use 9, Phone feel 8. Nothing below 8.

Floor checklist: text readable everywhere; every button and link
reachable by keyboard with a visible focus mark; tap targets
unchanged; the pond figure is decorative and aria-hidden; zero
horizontal overflow in all 11 shots; reduced-motion fallback
tiered; no new assets, so load is unchanged; every color and font
comes from the Look Sheet, including the new lily token.

## Unslop pass

Run after Step 9, as the final cleanup pass only. Direction: the
map room at night; character quiet, exact, field-worn; moments the
pond and the route line; signature the khaki route line. The audit
against signs.md found no sign of slop left: no hue gradients, no
glows, no emoji, one icon stroke, weights 400 to 600, no italics,
spacing on the 4px grid, plain copy. No changes were made by this
pass. Two small refinements were noted as suggestions, not applied:
the chat screen carries the map-room feeling only through the plan
card, and the topbar 10px padding is the one off-grid value, kept
because it exactly centers the 56px bar.

## Tests

- Baseline at 28599b2: `npm test` 229 pass, 47 suites, 0 fail.
  Headless smoke `node scripts/smoke.mjs` 11/11 (first run failed
  to bring DevTools up in its 10s poll because Chrome took about
  12s to start under load; the rerun passed 11/11).
- After: `npm test` 233 pass, 47 suites, 0 fail (four new tests:
  the pond softened rim with per-theme moonlight settle and
  ripple settle, the compass north tick and reeds, the plain key
  state, and the light Home shot entry). Headless smoke 11/11.
- Zero horizontal overflow in every screenshot run.

## Screenshots

Local only, under docs/redesign/wave7/screenshots/, never pushed.
11 after shots, the same ten routes and widths as wave 6 plus the
new light Home shot:

- desktop-home.png, desktop-light-home.png, desktop-chat.png,
  desktop-light-chat.png, mobile-home.png, mobile-chat.png,
  mobile-light-chat.png, tablet-home.png,
  command-palette-open.png, trace-drawer-open.png, empty-chat.png

Read by eye: the pond with its softened rim, visible settled
moonlight, khaki glint, fuller white lily, compass rose with a
khaki north tick and reeds at the far bank, in both themes; the
lily reading clearly at 390px; the sidebar saying "No key set
yet"; the chat, palette, drawer and empty states unchanged.

## What could not be verified

- The moonlight drift and the ripple settle were verified in code
  and in tests, not by a screenshot: the screenshots are taken
  after the 2400ms drift has settled, so they show the settled
  light only. The same was true in wave 6.
- The pointer shimmer was verified in code and in the test, not
  by a screenshot: the screenshot script does not move the
  pointer.
- The bundled faces were verified in headless Chrome, where the
  Google Fonts link cannot load. On a real machine with internet
  the Google Fonts faces are also available and render the same
  family.

## Files changed

- look-sheet.md: new, the Signature Studio Look Sheet. Ships.
- src/app.js: pond scene (blur group, shoreline rings, glint,
  bigger lily on the lily token, ripple class, compass ticks,
  reeds), key state copy.
- styles.css: lily token in both themes, per-theme moonlight
  settle token, ripple settle keyframes, reduced-motion values.
- index.html: key state copy.
- scripts/shots.mjs: desktop-light-home.png shot entry.
- tests/layout.test.js: four new tests.
- tokens.json: lily token in both themes, pond in the signature
  line.
- docs/redesign/wave7/README.md: this file.

Unslop by Damir Sokolovsky, CC BY 4.0:
https://github.com/heydamir/unslop
