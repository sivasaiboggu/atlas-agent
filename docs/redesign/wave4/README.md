# Atlas redesign, wave 4: the field map room

Status: built, tested, screenshotted and ready to push from the
working copy at ~/workspace/work/wave3/atlas-agent, starting from
main at 833b3136. This push carries the wave-3 work plus the wave-4
work: the wave-3 files were never pushed, so the manifest covers both
sets. The live remote head was 833b3136 when checked before pushing.

Two workers were killed by daemon restarts before this one. The
second worker did nearly all of the wave-4 build: palette, type,
copy, animations, screenshots, detector runs. This worker verified
that work as if it were its own, fixed two remaining findings, ran
the new-skills pass Siva ordered on 1 Dec, re-ran every check, retook
the screenshots against the final tree, and wrote this record. What
this worker changed: the Steps drawer showed raw JSON arguments
(`{"place":"Hyderabad"}`); it now reads in plain words
(`place: Hyderabad`) through a new `formatStepArgs` helper with tests.
Motion now runs on one duration palette (motion-design), and reduced
motion is tiered instead of nuked (accessible-animation). Everything
else below is the second worker's build, verified here.

## Identity seed

Atlas is a mission console where one person plans work, tracks it
and gets reminded, so the interface should feel like a room with a
big map on the wall: dark green-black, warm paper text, one field
khaki. Plans read like routes: a start, the stops along the way,
where you are now. Reminders are quiet notes pinned to the map, not
alarms. The map grid is the only ornament, and it stays faint.

Wave 3 made Atlas a field operations console: olive drab, signal
orange, map grid. Wave 4 keeps the shape (sidebar, centred chat
column, trace drawer on demand) and changes the identity: deep
green-black instead of olive, field khaki instead of signal orange,
Space Grotesk instead of IBM Plex Sans, a route line down the plan
steps instead of a plain list. The wave-3 logic fix stays:
`sanitizeConversation` keeps `planId`, so in-chat plan cards render
after reload (2 regression tests fail on base, pass with the fix).

## Palette (exact colors)

Dark theme is the home theme. Light theme is a paper field manual.

Dark:

- Canvas `--bg: #0e1512` (deep green-black)
- Surface `--surface: #17211b`
- Surface 2 `--surface-2: #1f2c24`
- User bubble `--user-bubble: #1f2c24`
- Border `--border: #26332a`
- Border strong `--border-strong: #3a4a3e`
- Text `--text: #e9ede7` (warm paper)
- Muted `--muted: #93a08f`
- Field khaki `--accent: #c9a227`
- Accent dim `--accent-dim: #8a6d1b`
- On accent `--on-accent: #0e1512`
- Success `--ok: #8fbf8a`
- Danger `--danger: #e08070`
- Code background `--code-bg: #0b100d`
- Scrim `rgba(8, 12, 9, 0.62)`

Light:

- Canvas `--bg: #f1efe4`
- Surface `--surface: #e9e6d6`
- Surface 2 `--surface-2: #dfdcc8`
- User bubble `--user-bubble: #dfdcc8`
- Border `--border: #cfcdb6`
- Border strong `--border-strong: #a9ac93`
- Text `--text: #1b241d`
- Muted `--muted: #5a6856`
- Field khaki `--accent: #c9a227`
- Accent text `--accent-text: #6e5710`
- Accent dim `--accent-dim: #8a6d1b`
- On accent `--on-accent: #0e1512`
- Success `--ok: #2f6b33`
- Danger `--danger: #a83a2e`
- Code background `--code-bg: #e4e1d0`

One grey family per theme (green-tinted neutrals), one accent hue
(field khaki) for the primary action and the current position marker.
Status colors (ok green, danger clay red) appear only with a word
next to them, never as color alone. No purple-blue gradients, no
violet or indigo anywhere. The only gradients in the stylesheet are
the 1px map-grid hairlines, not color gradients.

Contrast measured with a WCAG script before shipping. Every text
pair passes 4.5:1. Dark: text on canvas 15.63, text on surface 13.96,
muted on surface 6.04, muted on canvas 6.76, accent text on surface
6.84, accent text on canvas 7.65, on-accent on accent 7.65, ok on
surface 7.87, danger on surface 5.90. Light: text on canvas 13.83,
text on surface 12.72, muted on surface 4.72, accent text on surface
5.52, accent text on canvas 6.00, ok on surface 5.12, danger on
surface 5.06, on-accent on accent 7.65. Every brief value shipped as
written; no value needed adjusting.

## One typeface

Space Grotesk, weights 400, 500, 600, 700, loaded from Google Fonts
with `font-display: swap`. One family for everything: headings, body,
labels, code, counts, times. Hierarchy comes from size and weight,
not from a second face. Figures that change (counts, timers,
countdowns, usage) use `font-variant-numeric: tabular-nums` so digits
never shift the layout. Type scale: display 28px/1.15 weight 650,
section 17px/1.3 weight 650, body 16px/1.6 weight 400, UI 14px/1.5
weight 500, small 13px/1.45 weight 400, caption 12px/1.4 weight 600
sentence case, never tracked capitals. Headings use
`text-wrap: balance`, descriptions use `text-wrap: pretty`. Line
length under 80 characters in body copy.

## Layout language

Single-page app, no routes. The shell stays: left rail 264px,
centred chat column max 720px, trace drawer 360px on demand, composer
720px with 20px radius.

- Map grid background: the canvas carries a faint 32px grid (1px
  lines, border color at 5 percent opacity) plus a slightly stronger
  160px grid (9 percent). It reads as a map sheet, not as decoration,
  and it sits behind content only. Light theme uses the same grid in
  the light border color.
- Plan cards with status tape: each plan in the rail and each plan
  card gets a 3px tape strip across its top edge plus a short tape
  label (Active, Done, Failed, Waiting) in sentence case. The tape
  color is the status color; the label is the word. A done plan shows
  a filled tape and a struck title. The tape is the one place status
  color touches a card edge. The tape is a `::before` strip inside the
  top edge with matching corner radii, not a border on a rounded card.
- Route line: a 2px hairline down the numbered step markers inside a
  plan card, drawn from the top when the card loads. The running step
  carries the khaki current-position dot; done steps are sage, failed
  steps are clay.
- Home is the overview: greeting, ruled stat row, Today with a
  progress bar, Reminders with live countdowns, Recent chats, Recent
  notes. The stat row keeps hairline rules between figures.
- Top bar: crumb, search, Steps, Share. The model name no longer
  appears in the top bar; it lives only in Settings.
- Radius scale: sm 6, md 8, lg 12, xl 20. Cards, code blocks, modals,
  palette, plan cards, trace panel are lg 12. Inputs are md 8. The
  composer is xl 20. Tiny controls are sm 6. Concentric radii: a
  control inside a card steps down one size.
- Spacing: 4px base unit. Gaps inside a group 8px, gaps between
  groups 16px or more, section padding 24px on desktop.
- Borders do the structure. One 1px hairline between sections, no
  shadows except the mobile sidebar drawer and the modal scrim.
  Shadows never sit under cards.

## Motion and animation plan

Motion answers a change. Nothing moves on its own, nothing staggers
in on load, nothing floats or pulses for effect. Motion personality
(motion-design): Corporate archetype, 0 percent overshoot, one
signature easing `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`,
`--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` for movement on
screen, plain `ease` for color changes. Never `ease-in` for UI.

Duration palette (motion-design, added by this worker; the second
worker had the same values as scattered literals):

- `--dur-quick: 150ms`: popovers, palette, hover feedback.
- `--dur-standard: 250ms`: cards, messages, drawers, reminders,
  restore fades.
- `--dur-slow: 400ms`: the route line draw only.

Choreography (choreograph, motion-design): the plan-card entrance is
one coordinated sequence. The card enters first (250ms, opacity plus
6px rise), the route line starts at 100ms and finishes at 500ms
total, inside the 500ms stagger budget. The line is a single
secondary layer on a `::before`, not a child stagger, and it never
delays content or interaction: the card is fully readable at 250ms.
No stagger on high-frequency UI: palette rows, trace steps and rail
rows appear together.

Animations added per screen:

- Home (desktop, tablet, mobile): plan rows slide in once when a new
  plan lands (`plan-in`, 250ms ease-out, opacity plus 6px rise,
  `plan-item-enter`, guarded by `seenPlanIds` so re-renders do not
  replay it); reminders fade in as quiet notes (`note-in`, 250ms
  ease-out, opacity only, `reminder-enter`, guarded by
  `seenReminderIds`); skeleton rows sit where plan rows will sit
  while plans load, same heights, no shimmer; Today progress fills
  with `transform: scaleX` from the left edge.
- Chat (desktop, mobile, light): messages enter once (`msg-in`,
  250ms ease-out, opacity plus 4px rise); plan cards slide in once
  when they first appear (`plan-in`, 250ms, `plan-card-enter`; later
  step changes replace the card in place without replaying the
  entrance); the route line draws in along the steps (`route-draw`,
  400ms ease-out after a 100ms delay, `transform: scaleY` from the
  top); a step finishing flips its tape label from Running to Done;
  the typing indicator runs only while the model streams; the plan
  step dot runs only while its step runs; both stop the moment the
  work stops.
- Light chat: same motion set as dark chat, on the paper theme.
- Command palette: scales in from its trigger at 0.97 to 1 with
  opacity, 180ms ease-out (Emil popover range 150 to 250ms). Rows
  appear together, no stagger.
- Steps drawer: slides with transform from the right, 220ms ease;
  each step row enters with `msg-in` (250ms). The drawer never blocks
  the chat behind it.
- Restore: views fade back in, short and quiet (`view-fade`, 250ms
  ease-out, opacity only).
- Toasts enter and exit from the same direction, 200ms ease-out, and
  carry a status word, not just color. Transitions, so they are
  interruptible.
- Press: every pressable element scales to 0.96 on `:active`.
- Hover changes background color or border color only. No card lifts,
  no image zooms, no hover scale.
- `prefers-reduced-motion`: tiered, not nuked
  (accessible-animation, review-animations standard 8; refined by
  this worker). Movement stops everywhere, the two looping live dots
  go static (their status word still says Running or Done), and the
  two opacity-only fades keep a short 150ms fade so restores and
  reminders still read as a change without moving anything. Nothing
  stays hidden when motion is off, and nothing autoplays.

Properties: `transform` and `opacity` only (60fps-animation,
animation-performance, gsap-core). Never `transition: all`, never
animate width, height, top or left. Progress fills animate with
`transform: scaleX`. No `will-change` anywhere: nothing stuttered on
first frame, so none was added.

## Copy changes

Every visible string rewritten in plain human words. No
"AI-powered", no "cutting-edge", no "leverage", no model names, no
test counts, no technical labels in user-facing copy. The copy guard
test (`tests/copy.test.js`) bans the marketing words and the phrases
"function calling" and "tool use", and now bans "mission" and asserts
no em-dash in user-facing text.

- "Agent" becomes "Atlas". "Mission" becomes "Plan" or "Task".
  "Execute plan" becomes "Start this plan". "Trace" becomes "Steps",
  in the top bar, the drawer title and every aria label. "Tool trace"
  becomes "Steps taken". "Nothing traced yet" becomes "No steps yet".
  "Tools used" becomes "Steps taken". "Tools it can use" becomes
  "Things it can do".
- The model name is gone from the top bar. Settings still names the
  one live model, which is where the product genuinely needs it.
  The API key line reads "Key saved", not "Key saved, Gemini 3.8
  Flash".
- "All missions done" becomes "All tasks done". "open mission"
  becomes "open task".
- The Steps drawer no longer shows raw JSON arguments. A step that
  used to read `{"place":"Hyderabad"}` now reads
  `place: Hyderabad`. Flat arguments render as `key: value` pairs;
  nested values keep JSON because there is no honest plain form for
  them; empty arguments render as nothing, never bare braces. Fixed
  by this worker, with tests in `tests/plans.test.js`.
- The test-pinned string literals in src (toast and tool-summary
  copy) were rewritten in plain words and their assertions updated
  honestly by the second worker. There are now zero em-dashes in src,
  styles.css and index.html, verified by grep. The known wave-2 flag
  is closed by this fix, not by leaving it.
- One deliberate keep: the usage line under an answer
  ("42 in, 38 out, 80 tokens") stays. It is real usage data from the
  user's own key, a meter reading like a word count, not marketing
  copy. There is no honest plain-words form for a token count, and
  dropping it would hide quota data the user pays attention to. Siva
  can say drop it.

## Every detail state

- Empty states say what the place is and what to do next, with one
  clear action. "No plans yet. A plan appears when a request needs
  several steps." "No reminders. Type remind me to ... at 3pm."
  Search with no matches names the query and offers a Clear search
  exit.
- Error states name the cause and the fix, next to where it broke.
  A wrong API key says the key was rejected and points at Google AI
  Studio. A failed page read says the page blocked the read instead
  of guessing. No "oops", no exclamation marks, no apology.
- Forms: every input has a visible label. Placeholders show an
  example, never the label. Errors sit under their own field, the
  field gets `aria-invalid`, focus moves to the first invalid field.
  Submit stays enabled until the request starts, then shows a spinner
  and keeps its label. Inputs are 16px on mobile so iOS does not zoom
  the page. Paste is never blocked.
- Buttons: one primary style, filled field khaki with on-accent text.
  Every other button is neutral: surface background, hairline border,
  text color. One label per action everywhere ("New chat", "Save",
  "Erase everything"). Destructive actions confirm with a tap-again
  pattern and name the consequence on the button.
- Focus: `:focus-visible` gets a 2px solid field khaki outline with
  2px offset on every interactive element. No `outline: none`
  without a replacement. Skip link first in tab order.
- Touch: targets 36px minimum on desktop icon buttons, 40px for
  composer send and stop, 44px where the layout allows on mobile.
  12px clearance between adjacent bordered controls.
- Copy: plain human words, sentence case, active voice, second
  person. Buttons start with a verb. No em-dashes anywhere.

## References

- flightradar24.com: live tracking that stays readable at a glance.
- grafana.com: operations dashboards that stay legible under load.
- mapbox.com: maps as a calm, precise surface.
- Linear home overview (ruled stat row, calm sidebar), Raycast
  command palette (keyboard-first, grouped results), Attio record
  lists (progress and counts), Vercel dashboard (tabular numerals,
  dense but calm). Mobbin console screens for dense layout.

## Rules applied

Read first: `~/workspace/projects/design-skills-2026-11-29/skills-rules.md`
sections 1 to 17 and `~/workspace/design-playbook.md`. Applied as
written, on every screen (Home, chat, light chat, command palette,
steps drawer, mobile Home and chat, tablet Home):

- Uizze slop count (section 1): one accent hue (field khaki, dark
  #c9a227, light #c9a227 with #6e5710 text), one green-tinted grey
  family, radius scale 6/8/12/20 with pills and circles as shapes,
  zero emoji, zero color gradients, one label per action, no glass, no
  decoration that does no work.
- Anthropic frontend-design (section 2): identity grounded in the
  subject (field map room, map grid, route line); one typeface; type
  scale 28/17/16/14/13/12; line length under 80 chars; copy in plain
  human words, sentence case, active voice; errors name the cause and
  the fix; empty states invite action; motion only answers a state
  change.
- Hallmark floor (section 3): all colors and the font go through
  tokens at `:root`; no `transition: all`; no width/height/top/left
  animation; `overflow-x: clip`; focus-visible everywhere; every
  animation has a reduced-motion fallback; no invented metrics; no
  eyebrow or tracked capitals; no middle-dot meta strings; no
  purple-blue gradient, no card in a card, no emoji icon; container
  capped and centred at 720px. Sloplint run, see Detector results.
- boraoztunc frontend-design (section 4): bold direction picked
  first (field map room, deep green-black plus field khaki) and held
  on every screen.
- Vercel guidelines (section 5): icon-only buttons labelled, form
  controls labelled, semantic buttons, visible focus,
  `prefers-reduced-motion` honored, transform and opacity only,
  tabular numerals on counts and timers, `text-wrap: balance` on
  headings, 16px inputs on mobile, destructive actions confirm by
  tap-again.
- UI UX Pro Max (section 6): accessibility first (4.5:1 contrast
  measured on every text pair, focus visible, 36 to 44px targets),
  SVG icons only, one primary button style, responsive at 390, 768,
  1024 and 1440.
- Taste (section 7): real product UI only, no placeholder content,
  equal edges, one button pair, one card style, one radius scale.
- better-* domain rules (section 8): concentric radii, shadows for
  elevation and borders for structure (hairlines only, one drawer
  shadow), interruptible transitions with exact properties, scale
  0.96 press feedback, tabular numerals, 16px mobile inputs, one
  grey family, semantic tokens, 4px spacing base with 8px in-group
  and 16px between groups, visible labels, errors under their field,
  status always a word plus a color.
- better-interface review (section 8, applied in order):
  accessibility, layout, writing, typography, colors, UI. No HIGH
  findings. Two MEDIUM findings fixed in this pass: the Steps drawer
  showed raw JSON arguments (writing: technical content where a user
  looks), and reduced motion nuked everything including the
  opacity-only fades (accessibility: tier, do not nuke). One LOW
  noted and kept: the usage line under answers is technical wording
  ("tokens"), kept deliberately as a real meter reading, see Copy
  changes.
- stop-slop (section 9): prose cut to plain human words, active
  voice, no em-dashes in any new copy, no filler.
- Emil motion (section 10): ease-out for entering, ease-in-out for
  movement on screen, ease for color; 100 to 160ms press feedback,
  150 to 250ms popovers, 200 to 500ms drawers and modals; transform
  and opacity only; scale 0.96 on press; popovers scale from their
  trigger at 0.97; countdowns tick as data.
- Interface Design (section 13.3): product UI only, spacing on the
  grid, depth strategy kept consistent (hairlines, no card shadows).
- Unslop Anything (section 14): detector run, see Detector results.
- theme-factory (section 17): the nearest preset, Forest Canopy
  (deep green #2d4a2b, sage #7d8471, olive #a4ac86, ivory #faf9f6),
  corroborates the brief's direction, and Golden Hour's mustard
  #f4a900 sits in the same family as field khaki #c9a227. Neither
  preset matches the brief's pinned hex values, and the brief pins
  one font where theme-factory pairs two, so no palette or font value
  changed. The theme-factory run is recorded here rather than claimed
  as a change.
- motion-design (section 17): Corporate archetype, duration palette
  as tokens, entrance pattern (card first, route line follows),
  stagger budget under 500ms, directional easing (ease-out entrance,
  ease-in-out on screen), three motion layers (card, route line,
  live dot). Applied on every screen, see Motion plan.
- 60fps-animation, animation-performance, gsap-core (section 17):
  only transform and opacity animate; no layout properties; no
  `will-change` (nothing stuttered, so none added); progress fills use
  `transform: scaleX`. GSAP the library was not vendored: Atlas is
  vanilla JS with no build step and no CDN access in the test
  environment, so the GSAP skills were applied as principles, not as
  a dependency. Same for gsap-timeline (its sequencing rules map to
  the card-plus-line choreography) and gsap-scrolltrigger (no scroll
  animation exists in this app, so the skill has nothing to attach
  to).
- micro-interaction (section 17): press scale 0.96, icon state
  changes by opacity and color, toasts interruptible transitions.
- page-transition-animation (section 17): view switches are the
  restore fade and the drawer slide; no framework transition
  machinery applies to this vanilla app, so the pattern is the 250ms
  `view-fade`, not a router transition.
- accessible-animation (section 17): reduced motion is tiered, see
  Motion plan. The looping live dots go static under reduced motion.
- dxe-ui-motion-polish (section 17): easing curves fixed to custom
  beziers (no built-in easings on entrances), standard UI under
  300ms except the route draw, which is justified as a progress
  visualization and finishes inside the 500ms budget.
- review-animations (section 17): the ten standards were checked
  against every animation in the tree. Passes on all ten except the
  two noted here. Standard 4 (sub-300ms UI): the route draw runs
  400ms, justified as a progress draw on a decorative line that
  never blocks content or interaction, and tightened from 500ms in
  this pass. Standard 8 (reduced motion gentler, not zero): fixed in
  this pass by tiering the block. Standard 2
  (frequency-appropriate): the palette keeps its 150ms scale-in; it
  opens tens of times a day at most, the animation is transform-only
  and never blocks input.
- improve-animations (section 17): its hard rules say never edit
  source directly and write plans under `plans/` instead. That rule
  governs the skill's own workflow, not this wave: Siva's brief
  orders direct edits to this tree and a direct commit, so the brief
  wins here and the edits are recorded in this file.
- find-animation-opportunities, choreograph, animation-vocabulary,
  animation-systems, fixing-motion-performance (sections 10 and 17):
  hunted for missing motion and found one real gap, the Steps drawer
  JSON, fixed as copy, not motion. No new animation was added where
  the interface already answers the change.
- swiss-design, visual-style-presets, wcag-audit-patterns (section
  17): Swiss grid discipline and the preset surface ladder confirm
  the single-column 720px measure and the hairline structure; the
  WCAG audit patterns confirm the contrast table and the focus and
  target rules above. No separate preset direction was applied: the
  brief pins the look.
- bencium-innovative-ux-designer (section 17): read, not applied as
  a new direction. It asks for ten isolated typography-led directions
  before committing; the brief already commits the direction, and
  re-running its Round 1 would restart the wave. Its minimum-evidence
  rule is met: every choice here traces to the brief, the playbook,
  or a measured value.
- Design playbook: designed from flightradar24, Grafana and Mapbox
  plus Linear, Raycast, Attio and Vercel dashboard references; one
  strong font; one limited palette; real motion only for state
  changes; desktop plus 390px screenshots read and fixed, plus 768px
  where the layout changes.

## Rules not applied, with reasons

- scroll-world: not run. Paid backends, needs Siva's say-so and a
  budget approval. None given.
- ThinkUI: not used. Needs Siva's own account key. Not connected.
- Stitch MCP: not configured, so no Stitch skill was invoked.
- Uizze paid reference library ($9): not bought. Siva's call.
- framer-motion-core, framer-motion-gestures, framer-motion-layout,
  framer-motion-react, framer-motion-scroll, framer-motion-variants
  (section 17): do not apply. Atlas is vanilla JS, no React. The
  gsap-* skills and the other vanilla animation skills were used
  instead, as Siva instructed.
- staggered-word-reveal (section 17): not applied. The playbook bans
  staggered entrances, and the brief pins motion that answers a
  change only. Word-by-word reveals would be decoration.
- Hallmark 24b spacing notes: 101 NOTE-level nudges (6px, 7px, 10px
  and 14px gaps and padding) are left as they are. They are the dense
  console spacing wave 2 shipped with; forcing every one onto the 4px
  scale would reflow the whole console for no visible gain. Zero FAIL
  and zero WARN, so the floor holds.
- Taste hover lift (linked card lifts 2px, photo zoom): not applied.
  The plan pins hover to background or border color only, and the
  console has no linked cards or photos.
- Taste hero entrance and dealt moments: not applicable. This is an
  app screen, not a landing page. The one orchestrated moment rule
  is met by motion only answering state changes.
- motion-design exit easing (exits accelerate, ease-in family):
  not applied. The tree follows Emil's rule (ease-out for both enter
  and exit), set in wave 2 and kept since; at 200 to 250ms an ease-in
  exit would feel sluggish. Recorded, not hidden.
- motion-design "never opacity-only for important state changes":
  not applied to reminders and restores. The brief pins them as quiet
  opacity-only fades, and the change they carry is a note appearing,
  not a state the user must act on.
- animation-on-scroll, lottie-animation, canvas-design,
  cinematic-gsap-lenis-motion-system, masked-reveal,
  progressive-blur, remotion, page-transition-animation (framework
  parts): no scroll scenes, no Lottie, no canvas, no page router in
  this app. Nothing to attach them to.
- pick-ui-library, shadcn-ui, tailwind-v4, tailwindcss: the app
  keeps its own stack, hand-written CSS with tokens. No library was
  introduced mid-redesign.
- diagram-design, archify, frontend-slides, clone-website: no
  diagrams, slides or clones in this pass.

## Slop counts per screen

Counted by hand against the Uizze rules plus the Unslop detector
(33 rules). Same on every screen (Home, chat, light chat, palette,
steps drawer, mobile Home, mobile chat, tablet Home):

| Count | Before (wave 2) | After (wave 4) |
| --- | --- | --- |
| Distinct accent hues | 1 (amber) | 1 (field khaki) |
| Corner radii outside the stated scale | 9 (5px x7, 7px, 18px) | 0 |
| Emoji in navigation, buttons, headings | 0 | 0 |
| Gradients with no brand reason | 0 | 0 (map grid is 1px hairlines, not a color gradient) |
| Different labels for the same action | 0 | 0 |
| Glass effects on cards | 0 | 0 |
| Warm and cool greys together | 0 | 0 (one green-tinted family) |
| Several accent colors across screens | 0 | 0 |

Typefaces: 2 before (Inter plus JetBrains Mono), 1 after (Space
Grotesk).

## Detector results

- Impeccable detect (`~/.agents/skills/impeccable/scripts/impeccable
  detect . --no-advisory`): 3 anti-patterns, none P0 or P1 in the
  output. `overused-font` (Space Grotesk) is waived: the brief pins
  Space Grotesk by name, so the brief wins over the detector's taste
  list. Two `pulsing-dot` (`.typing span`, `.plan-step-dot`) are
  waived with reason: each dot animates only while real work runs
  (the model streaming, a plan step running) and stops the moment the
  work stops, so each is tied to genuinely live, changing data. Same
  waiver as waves 2 and 3. Unslop output was compared against
  Impeccable first, as section 14 requires: both flag the same two
  live dots and nothing else, so the waivers agree.
- Unslop Anything (`node
  ~/.agents/skills/unslop-anything/scripts/detect.js . --platform
  web`; `detect --list-rules` shows exactly 33 rules): 2 findings,
  both minor `status-dot` (styles.css lines 558 and 1241, the same
  two live-indicator dots). Waived with the same reason as above.
  Zero findings at critical or noticeable level.
- Hallmark sloplint (`node
  ~/.agents/skills/hallmark/scripts/sloplint.mjs styles.css
  index.html --json`): 0 FAIL, 0 WARN, 0 reflex-grade, 101 NOTE
  (all gate 24b spacing nudges, pre-existing dense-console values).
  The styles.css header stamp carries the same numbers.

## Logic and tests

- Full suite: 223 passing across 47 suites, 0 fail
  (`node --test tests/*.test.js`). Baseline was 212 across 46
  (wave-3 result). After wave 4: 223 across 47.
- New tests since baseline: 3 in tests/layout.test.js (field khaki
  tokens and green-black canvas, one typeface Space Grotesk, map grid
  plus status tape), 2 in tests/store.test.js (plan id survives a
  reload), 1 in tests/plans.test.js (`formatStepArgs` renders flat
  arguments as plain `key: value` pairs), 2 in
  tests/layout.test.js (motion duration palette tokens and the
  tiered reduced-motion block), plus copy-guard additions in
  tests/copy.test.js (banned word "mission", banned phrases
  "function calling" and "tool use", no em-dash in user-facing text).
- The wave-3 logic fix is kept. `sanitizeConversation` in
  src/store.js keeps `planId` when it is a string, else null. After
  any reload, the in-chat plan card renders again. Both store
  regression tests failed on the unfixed code and pass with the fix.
- Headless smoke (`node scripts/smoke.mjs`): all 11 checks pass,
  including the plan card with done and running steps, the reminder
  flow, the palette search, the slash menu and the export click, with
  no page errors.
- Contrast measured with a WCAG script before shipping. All text
  pairs pass 4.5:1. Every brief value shipped as written. Full table
  is in Palette above.
- Em-dashes: none in any new copy, and none left in src string
  literals either. The test-pinned literals were rewritten in plain
  words and their assertions updated honestly. Grep for the em-dash
  character across src, styles.css, index.html and tests returns 0.

## Screenshots

Local only, under docs/redesign/wave4/screenshots/. PNGs never go
through the text-only snapshot push. 17 files: 8 before (base
833b3136, rendered from a pristine worktree with the same shot
driver) and 9 after, every screen at 1440 and 390 plus 768 where the
layout changes, zero horizontal overflow in all runs:

- before/after-desktop-home.png (1440), before/after-desktop-chat.png
  (1440), before/after-desktop-light-chat.png (1440),
  before/after-mobile-home.png (390), before/after-mobile-chat.png
  (390), before/after-mobile-light-chat.png (390),
  before/after-tablet-home.png (768, after only; the before set has
  no tablet shot),
  before/after-command-palette-open.png (1440),
  before/after-trace-drawer-open.png (1440).
- The after set was retaken twice by this worker: once after the
  Steps drawer copy fix, once after the motion token pass, so every
  after shot matches the final tree. The only difference between the
  two retakes is the reminder clock time, which is live data.
- Read by eye: the green-black canvas and faint map grid, field
  khaki accent, plan cards with status tape and a route line down the
  steps, reminders as quiet notes, the Steps drawer reading
  "place: Hyderabad" in plain words. Headless Chrome on this VM
  cannot reach external HTTPS, so the renders fall back to system
  sans; Space Grotesk loads from Google Fonts on a real machine.

## Files changed

Wave-3 files plus wave-4 files, all in this one push (see the commit
for the full list). The wave-4 work touches: `.gitignore`
(screenshots stay local), `README.md`, `index.html`,
`package.json`, `scripts/shots.mjs`, `scripts/smoke.mjs`, `src/`
(agent, app, backup, gemini, markdown, palette, plans, reminders,
search, slash, store, tools, voice, work), `styles.css`,
`tests/` (agent, copy, gemini, layout, markdown, plans, reminders,
search, slash-voice-backup, store, tools, work), `tokens.json`,
`docs/redesign/wave3/README.md` and `docs/redesign/wave4/README.md`
(this file). Screenshots under `docs/redesign/wave4/screenshots/`
stay local-only and are never pushed.
