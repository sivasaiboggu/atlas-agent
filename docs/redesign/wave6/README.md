# Atlas polish, wave 6: the pond at night

Status: polished on top of wave 5, tested, screenshotted and committed
locally from a fresh clone at wave-5 remote head 26234b2b. Nothing
pushed; the coordinator pushes from the manifest.

Wave 5 made Atlas a field map room with a murk pond panel drawn in
code. Wave 6 keeps that character and deepens it: the pond now reads
as water at night, the display faces render in their real shapes,
and the plans, steps and tools UI is tightened to the agent
component discipline from affectui.com, in the map room's own
green-black, khaki and sage. No redesign, no new feature, no change
to section order. No pull request, one local commit.

## Direction

- Product: Atlas plans work, tracks it and reminds one person, from
  a single chat.
- Character: quiet, exact, field-worn.
- World: a map room at night, deep green-black walls, a paper map
  spread on the table, a dark pond outside the window with moonlight
  on still water.
- Moments: the pond panel on Home, now water at night with moonlight
  that drifts once and settles, and the khaki route drawn across it;
  the plan card as a map sheet with its route line.
- Signature: the khaki route line with a current-position dot, and a
  large serif headline with a small script date line.

## Audit summary

Light to medium slop against unslop signs.md, read from the wave-5
after screenshots. The pond read as a diagram, not water: a flat
hard-edged black disc, uniform contour lines, a tiny white blob for
a lily, the route floating above it. The plan card map grid at 5%
was invisible. The status tape label used the tape color as text,
which in the light theme put khaki #c9a227 on pale paper at 1.93:1.
A done task carried three signals for one state: strikethrough,
muted color and a sage check. One italic was left, the plan sentence
in the Steps drawer. The wordmark was 17px and a message heading
21px, both off the type scale. The plan step check mark kept a
stroke-width 3 attribute because it is not inside a button. The
Steps drawer repeated every step label in raw tool-arg form
("place: Hyderabad" under "Weather in Hyderabad", nested values as
raw JSON). The plan card and the "Steps taken" card were two
identical surface cards stacked together, so neither led, and the
stat figures were the same size as their labels, so the numbers did
not lead. Spacing had drifted off the 4px grid in a dozen small
places wave 5 missed. The display faces rendered in Georgia and
cursive fallbacks because headless Chrome cannot reach Google Fonts.
The full audit, one line per sign, is in the wave 6 brief at
`~/workspace/projects/design-skills-2026-11-29/briefs-ui-wave6/atlas-agent.md`.

## What changed per pass

1. Spacing: new chat button 9px to 8px vertical, task add and
   sidebar search inputs 8px 10px to 8px 12px, sidebar items 8px
   10px to 8px so their text lines up with the rail headings
   (rail heading margin 12px 4px to 12px 8px), search and share
   buttons 6px 10px to 8px 12px, message error 12px 14px to
   12px 16px, buttons and chips 8px 14px to 8px 16px, palette foot
   9px to 8px, modal input and toast 9px to 8px, palette item 9px
   10px to 8px 12px, user bubble 10px to 12px vertical, code
   block padding 14px to 16px, blockquote inset 14px to 16px,
   message actions margin 10px to 8px, typing gap 5px to 4px,
   plan remove margin-top 7px to 8px, home rows 12px 4px to
   12px 8px. The topbar 10px padding stays: it is the odd value
   that exactly centers the 56px bar.
2. Color: the tape strip keeps its color, but the tape word now
   uses a separate tape text color per status, so the light theme
   Active label is dark olive #6e5710 at 5.52:1 instead of khaki
   at 1.93:1. The plan card map grid goes from 5% to 8% border,
   still faint, now visible. No palette value changed.
3. Icons: the one-stroke rule now covers the plan step check mark
   too, so every icon is stroke 1.5 in the color of its text role.
   No emoji anywhere.
4. Copy: the Steps drawer no longer repeats a step label in raw
   arg form. A new stepArgsExtra helper keeps only the args that
   add something the label does not already say, like a mail
   subject, and drops the rest, so "Weather in Hyderabad" stands
   alone with its result. The usage line "42 in, 38 out, 80
   tokens" is kept deliberately: test-pinned real data in quiet
   muted 12px meta, the one place reply cost is stated.
5. Type: wordmark name 17px to 16px, message body h1 21px to
   20px, the drawer plan sentence loses its italic, stat figures
   go from 16px to 20px so the numbers lead their labels. Weights
   stay 400, 500 and 600 only. Newsreader 500 and Great Vibes 400
   are now bundled from @fontsource, so the screenshots show the
   real faces: the "Today" headline in Newsreader, the date line
   and the "do?" in the empty headline in Great Vibes script.
   The Google Fonts link stays as the fallback for GitHub Pages,
   where node_modules is not deployed. No font files are committed.
6. Layout: sections and their order are unchanged. The "Steps
   taken" summary recedes to a transparent background inside its
   hairline border, so the plan card is the one main card and the
   steps read as its quiet list. The stat row keeps its four
   figures with dividers, now with 20px figures.
7. Details: a done task no longer strikes its title; the muted
   title and the sage check say Done, the same treatment wave 5
   gave done plan titles. The tape comment is corrected to match.
   The plan card grid, tape labels and focus ring are as in the
   passes above.
8. Visuals: the pond is deepened with the shader idea, drawn in
   code. The flat disc becomes a radial tone shift inside one
   neutral, darker at the edges and a little lighter toward the
   middle. A fourth contour line is added and the contours fade
   from 0.7 to 0.4 opacity. The lily gains two diagonal petals
   and two ripple rings, and the big pad gains a faint highlight
   arc. A moonlight patch sits on the water. No generated image
   was used and none is needed. A photographic version, if Siva
   ever wants it, would use the wave-5 prompt: "Deep-green still
   pond at dusk, lily pads and one white water lily, a thin khaki
   route line drawn across the water, muted dark green editorial
   photograph, no text", saved as `map-scene.png` in the same
   panel size.
9. Motion: the one curve is kept exactly, cubic-bezier(0.22, 1,
   0.36, 1), checked against the easing references as
   ease-out-quint and left unrefined. The moonlight patch drifts
   once over 2400ms with a 200ms delay and settles at 0.07
   opacity, never looping. A second light patch follows the
   pointer by up to 16px sideways and 8px down, fading in on
   pointer move and out on leave, with a 300ms transform and
   opacity transition. Under reduced motion the drift is a still
   patch and the shimmer does not move. The PinUI arch was not
   built: it is light-page heroes only and Atlas is a dark map
   room. No footer treatment was applied: no landing or footer
   surface exists in this app.

## Palette and type

Unchanged from wave 5, plus the bundled faces.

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
accent text on canvas 7.65, accent text on surface 6.84,
on-accent on accent 7.65, ok on surface 7.87, danger on surface
5.90, muted on code background 7.01. Light: text on canvas 13.83,
muted on surface 4.72, muted on canvas 5.13, accent text on canvas
6.00, accent text on surface 5.52, ok on surface 5.12, danger on
surface 5.06. Tape labels: dark active 6.84, dark done 7.87, dark
failed 5.90, dark waiting 6.04; light active 5.52, light done
5.12, light failed 5.06, light waiting 4.72. The old light Active
tape label measured 1.93:1 before this fix. The script date line
is accent text on canvas in both themes, 7.65 dark and 6.00 light.

## Motion timings

One easing curve `cubic-bezier(0.22, 1, 0.36, 1)`. Quick 150ms for
hover and press feedback and popovers. Standard 300ms for card,
message and drawer entrances, reminders and restore fades, and for
the pond shimmer. Slow 400ms for the two route draws, each with a
100ms delay. The pond moonlight drift is a one-time 2400ms settle
with a 200ms delay, outside the entrance token range on purpose:
it is ambient light settling, not an entrance, and it never loops.
Entrances rise 6px and fade. Press scale 0.96. Reduced motion
stays tiered as in wave 5: movement stops, the live dots go static,
the two opacity-only fades keep a short 150ms fade, and the pond
light sits still at its settled opacity.

## Logic intact

All 8 tools and the plan flow are untouched. The wave-3 planId fix
is intact: `sanitizeConversation` in src/store.js keeps `planId`
when it is a string, else null, and both regression tests pass.
Only user-facing copy, styles, the Home render and the trace
drawer args line changed, plus five new layout tests and the
empty-chat shot entry in the screenshot script.

## Tests

- Baseline at 26234b2b: `npm test` 224 pass, 47 suites, 0 fail.
  Headless smoke `node scripts/smoke.mjs` 11/11.
- After: `npm test` 229 pass, 47 suites, 0 fail (five new tests:
  the @fontsource links and package.json entries, the tape text
  color, no strikethrough on a done task, the trace args filter,
  and the pond drift with its pointer shimmer). Headless smoke
  11/11.
- Zero horizontal overflow in every screenshot run.

## Screenshots

Local only, under docs/redesign/wave6/screenshots/, never pushed.
10 after shots, the same nine routes and widths as wave 5 plus the
empty chat state, which the screenshot script now takes by opening
a new chat (with no active conversation the app falls back to Home,
so the plain ?view=chat shot showed Home instead):

- desktop-home.png, desktop-chat.png, desktop-light-chat.png,
  mobile-home.png, mobile-chat.png, mobile-light-chat.png,
  tablet-home.png, command-palette-open.png,
  trace-drawer-open.png, empty-chat.png

Read by eye: "Today" in real Newsreader with the date line in real
Great Vibes script, the pond with its tone-shift water, settled
moonlight, ripples and fuller lily, 20px stat figures, the done
task title clean without a strikethrough, the plan card carrying
its map grid with the steps summary receded behind it, the Steps
drawer showing the label and result with no raw arg line, the
empty state "What should I do?" with "do?" in real script, and the
light theme Active tape label readable in dark olive.

## What could not be verified

- The pond in the light theme has no screenshot in this set (wave
  5 had none either). Its gradient uses the theme tokens, so it
  renders pale on paper with the same khaki light, but it was not
  read by eye.
- The pointer shimmer was verified in code and in the test, not
  by a screenshot: the screenshot script does not move the
  pointer, so the after shots show the settled moonlight only.
- The bundled faces were verified in headless Chrome, where the
  Google Fonts link cannot load. On a real machine with internet
  the Google Fonts faces are also available and render the same
  family, so the shapes are the same either way; the bundled faces
  are what render where Google Fonts is unreachable, which is what
  the screenshots verify.

## Files changed

- package.json, package-lock.json: added @fontsource/newsreader
  and @fontsource/great-vibes.
- index.html: fontsource stylesheet links for Newsreader 500 and
  Great Vibes 400, Google Fonts kept as fallback.
- styles.css: nine unslop passes, see above.
- src/app.js: pond water, moonlight drift and pointer shimmer,
  trace drawer args filter.
- tests/layout.test.js: five new tests.
- scripts/shots.mjs: empty-chat shot opens a new chat.
- README.md: font note in the Run section.
- docs/redesign/wave6/README.md: this file.

Unslop by Damir Sokolovsky, CC BY 4.0:
https://github.com/heydamir/unslop
