# Atlas redesign, wave 5: the field map room, murk light

Status: built, tested, screenshotted and committed locally from a
fresh clone at remote head d995691d. Nothing pushed; the coordinator
pushes from the manifest.

Wave 4 made Atlas a field map room. Wave 5 keeps that character and
deepens it with the scrolltide "murk" language Siva asked for on 1
Dec 2026: a scenic ground from the product's world, large serif
display type with a small script accent, muted natural palette,
quiet chrome. Unslop stays the authority, so the scenic moment is
drawn in code, not a generated image, and the app screens keep their
shape. No pull request, one local commit.

## Direction

- Product: Atlas plans work, tracks it and reminds one person, from
  a single chat.
- Character: quiet, exact, field-worn.
- World: a map room at night, deep green-black walls, a paper map
  spread on the table, a dark pond outside the window (the scrolltide
  "murk" template, muted dark green editorial).
- Moments: the route line drawn across the plan steps; one scenic
  map-sheet panel on Home, a dark pond with lily pads and the khaki
  route crossing it, drawn in code.
- Signature: the khaki route line with a current-position dot, and a
  large serif headline with a small script date line.

## Audit summary

Light to medium slop against unslop signs.md. Wave 4 had cleaned the
big signs: no purple gradients, no glows, no glass, no emoji. What
remained: the accent used as text in six places on one screen, so it
stopped meaning anything; heading weights 650 and 700 and button
weights 550; negative letter spacing on small text; sizes off the
scale at 11, 11.5, 12.5, 13.5, 14.5 and 15.5px; icon strokes mixed
at 2, 2.2 and 3; spacing off the 4px grid in the sidebar head, task
and plan rows, rail headings and the top bar; the route line one
pixel off the step marker centre; the mobile stat row wrapping "1
chat" onto a second line; a done plan carrying a strikethrough title
plus a tape label plus a tape strip; a greeting headline ("Good
afternoon."); wordy placeholders; pills everywhere; two easing
curves plus bare `ease` in about twenty transitions; standard
duration 250ms under the unslop entrance range. Home had no scenic
moment at all. The full audit, one line per sign, is in the wave 5
brief at
`~/workspace/projects/design-skills-2026-11-29/briefs-ui-wave5/atlas-agent.md`.

## What changed per pass

1. Spacing: sidebar head, rail sections, task, plan, reminder and
   note rows, plan steps, trace steps, plan card head and body,
   composer box and modal spacing all moved onto the 4px grid.
   Top bar min-height 53px to 56px. Rail heading margin 10px to
   12px above. Plan meta margin 2px to 4px, plan bar margin 6px to
   8px. Task add button 34px to 36px.
2. Color: rail counts, reminder times, home row times and the search
   clear link are muted now; khaki text is kept only where it means
   something, the due reminder and the due row time. Trace step
   links are plain text with an underline. The Today progress fill
   is field khaki now, the day's route, while rail plan bars stay
   sage for done progress. No palette value changed.
3. Icons: one stroke everywhere, 1.5, in the color of the text
   role, set by one rule for button icons and the palette input.
   Sizes stay 16 and 18px for primary icons, 14px for small ones,
   12px for check marks. No emoji anywhere.
4. Copy: the greeting headline is gone. Home is titled "Today" and
   the date line carries the day. Palette placeholder "Search
   chats, tasks, notes, or run a command" is "Search". Sidebar
   search placeholder "Search everything" is "Search". The usage
   line "42 in, 38 out, 80 tokens" stays, real usage data from the
   user's own key, as in wave 4.
5. Type: weights are 400, 500 and 600 only. All negative letter
   spacing is gone. Sizes sit on 12, 13, 14 and 16px steps. The two
   large headlines, Home and the empty state, are Newsreader 500 at
   36px and 32px. The date line is Great Vibes at 20px in khaki,
   and "do?" in the empty headline "What should I do?" is the same
   script accent. Space Grotesk stays the interface face
   everywhere else.
6. Layout: sections and their order are unchanged. Mobile stat row
   is a two by two grid, so no stat wraps alone onto a second line.
   Plan cards carry a faint 32px map grid inside the card, so a
   plan reads as a map sheet. The route line moved from left 23px
   to 24px, the true centre of the step markers.
7. Details: suggestion chips, the file chip and the drawer status
   pill are 12px and 8px radius now, not pills. A done plan in the
   rail no longer strikes its title; the tape label and the muted
   title say Done. Counts are quiet muted tabular text.
8. Visuals: one scenic panel on Home, drawn in code as inline SVG,
   a dark pond with contour lines, three lily pads, one white water
   lily, a compass ring, and the khaki route crossing it with two
   sage stops and a khaki current-position dot at the end. No text
   inside the picture. No generated image was used and none is
   needed. A photographic version, if Siva ever wants it, would use
   this prompt: "Deep-green still pond at dusk, lily pads and one
   white water lily, a thin khaki route line drawn across the water,
   muted dark green editorial photograph, no text", saved as
   `map-scene.png` in the same panel size.
9. Motion: one easing curve, `cubic-bezier(0.22, 1, 0.36, 1)`, for
   everything. The second curve and every bare `ease` are gone.
   Standard duration 250ms to 300ms, inside the unslop entrance
   range. Message entrance rises 6px instead of 4px. The scene
   route draws on the slow 400ms token with a 100ms delay, the same
   as the plan route line. The two live dots still pulse only while
   real work runs and stop the moment it stops.

## Palette and type

Unchanged from wave 4, plus the two headline faces.

Dark: canvas #0e1512, surface #17211b, surface 2 #1f2c24, text
#e9ede7, muted #93a08f, border #26332a, border strong #3a4a3e,
accent field khaki #c9a227, accent dim #8a6d1b, on accent #0e1512,
ok sage #8fbf8a, danger clay #e08070, code background #0b100d.
Light: canvas #f1efe4, surface #e9e6d6, surface 2 #dfdcc8, text
#1b241d, muted #5a6856, border #cfcdb6, border strong #a9ac93,
accent #c9a227, accent text #6e5710, ok #2f6b33, danger #a83a2e,
code background #e4e1d0.

Type: Space Grotesk 400, 500 and 600 for the interface; Newsreader
500 for the two large headlines; Great Vibes for the script accent
only. Tabular numerals on counts, timers and usage.

Measured contrast, every text pair 4.5:1 or better. Dark: text on
canvas 15.63, muted on canvas 6.76, muted on surface 6.04,
accent text on canvas 7.65, on-accent on accent 7.65, ok on surface
7.87, danger on surface 5.90. Light: text on canvas 13.83, muted
on surface 4.72, accent text on canvas 6.00, ok on surface 5.12,
danger on surface 5.06. The script date line is accent text on
canvas in both themes, 7.65 dark and 6.00 light.

## Motion timings

One easing curve `cubic-bezier(0.22, 1, 0.36, 1)`. Quick 150ms for
hover and press feedback and popovers. Standard 300ms for card,
message and drawer entrances, reminders and restore fades. Slow
400ms for the two route draws, each with a 100ms delay. Entrances
rise 6px and fade. Press scale 0.96. Reduced motion stays tiered
as in wave 4: movement stops, the live dots go static, the two
opacity-only fades keep a short 150ms fade.

## Logic intact

All 8 tools and the plan flow are untouched. The wave-3 planId fix
is intact: `sanitizeConversation` in src/store.js keeps `planId`
when it is a string, else null, and both regression tests pass.
Only user-facing copy, styles and the Home render changed, plus
two layout test assertions updated honestly to the new values
(standard duration 300ms, code block margin 16px) and one new test
for the map scene.

## Tests

- Baseline at d995691d: `npm test` 223 pass, 47 suites, 0 fail.
  Headless smoke `node scripts/smoke.mjs` 11/11.
- After: `npm test` 224 pass, 47 suites, 0 fail (one new test,
  the map scene render check). Headless smoke 11/11.
- Zero horizontal overflow in every screenshot run.

## Screenshots

Local only, under docs/redesign/wave5/screenshots/, never pushed.
9 before and 10 after, every screen at 1440 and 390 plus 768
where the layout changes, plus the empty chat state:

- before/desktop-home.png, desktop-chat.png,
  desktop-light-chat.png, mobile-home.png, mobile-chat.png,
  mobile-light-chat.png, tablet-home.png,
  command-palette-open.png, trace-drawer-open.png
- after/ the same nine, plus empty-chat.png

Read by eye: serif "Today" with the script date in khaki, the pond
scene with the route drawn across it, the two by two stat grid on
mobile, muted counts and times with khaki kept for due items only,
the done plan title clean without a strikethrough, the plan card
carrying its faint map grid, the empty state "What should I do?"
with "do?" in script.

## What could not be verified

- Newsreader and Great Vibes load from Google Fonts. Headless
  Chrome on this VM cannot reach external HTTPS, so the
  screenshots render them with the Georgia and cursive fallbacks.
  The faces, sizes and colors are verified; the exact webfont
  shapes need one look on a real machine.
- The pond scene is a code drawing, judged from the renders above.
  A photographic "murk" version was not generated: no image
  service is connected and the brief forbids paid generation. The
  prompt for one is in the Visuals pass above.

## Files changed

- index.html: font link adds Newsreader and Great Vibes, drops
  Space Grotesk 700; two placeholders shortened to "Search".
- styles.css: nine unslop passes, see above.
- src/app.js: greeting removed, Home title "Today", map scene
  render, empty headline script accent.
- tests/layout.test.js: duration and margin values updated to the
  new tokens, typeface test covers the display and script partners,
  one new map scene test.
- docs/redesign/wave5/README.md: this file.

Unslop by Damir Sokolovsky, CC BY 4.0:
https://github.com/heydamir/unslop
