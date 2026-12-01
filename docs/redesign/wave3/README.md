# Atlas redesign, wave 3: field operations console (DRAFT)

Status: shipped. Built, tested, screenshotted and pushed from the
working copy at ~/workspace/work/wave3/atlas-agent, starting from main
at 833b3136. The previous wave-3 attempt was cut off by a daemon
restart before it pushed anything: on arrival the working copy was
still at 833b3136, the live remote head was 833b3136, this plan file
existed as a draft, and scripts/shots.mjs already carried the 1440px
width change uncommitted. Nothing was pushed twice and nothing was
redone. Actuals are at the end of this file.

## Identity seed

Atlas is a field operations console, not a chat window with a sidebar.
One person runs real jobs from it: missions in the field, plans with
steps, reminders with countdowns, notes, chats. The look comes from
field manuals and ops boards: olive drab surfaces, one signal orange
for live state, a faint map grid under everything, mission cards with
a status tape across the top. Nothing decorative. Every orange pixel
is a live state, a count, or the primary action. Every motion answers
a change the user caused or a job changing state.

Wave 2 left Atlas as a dark mission console in ink blue with an amber
accent and Inter plus JetBrains Mono. Wave 3 keeps the shape (sidebar,
centred chat column, trace drawer on demand) and changes the identity:
olive instead of ink blue, signal orange instead of amber, one
typeface instead of two, a map grid instead of a flat canvas, status
tape on mission cards instead of plain list rows.

## Palette (exact colors)

Dark theme is the home theme. Light theme is a paper field manual.

Dark:

- Canvas `--bg: #191c12` (deep olive black)
- Surface `--surface: #22261a`
- Surface 2 `--surface-2: #2c3120`
- User bubble `--user-bubble: #2c3120`
- Border `--border: #3a4030`
- Border strong `--border-strong: #5a6346`
- Text `--text: #edf0e2`
- Muted `--muted: #a9b198`
- Faint `--faint: #7f8871`
- Signal orange `--accent: #ff6a1a`
- Accent dim `--accent-dim: #7a2f05`
- On accent `--on-accent: #1d0e03`
- Success `--ok: #7cc46a`
- Danger `--danger: #f26d5f`
- Code background `--code-bg: #14170e`
- Scrim `rgba(10, 12, 6, 0.62)`

Light:

- Canvas `--bg: #f4f5ea`
- Surface `--surface: #eceede`
- Surface 2 `--surface-2: #dfe2cc`
- User bubble `--user-bubble: #dfe2cc`
- Border `--border: #cfd4b8`
- Border strong `--border-strong: #a9b18a`
- Text `--text: #1d2113`
- Muted `--muted: #4c5540`
- Faint `--faint: #67705a`
- Signal orange `--accent: #c2410c`
- Accent dim `--accent-dim: #7c2d12`
- On accent `--on-accent: #fff7ed`
- Success `--ok: #2f7a2e`
- Danger `--danger: #b3261e`
- Code background `--code-bg: #e9ebdb`

One grey family per theme (olive-tinted neutrals), one accent hue
(signal orange) for primary actions and live state. Status colors
(ok green, danger red) appear only with a word next to them, never
as color alone. Contrast pairs to measure before shipping: text on
canvas, muted on surface, faint on surface, accent on canvas, danger
on surface-2, on-accent on accent. Each must clear 4.5:1 for text.
The map grid is drawn with the border color at low opacity, so it
never fights the text.

## One typeface

IBM Plex Sans, weights 400, 500, 600, 700, loaded from Google Fonts
with `font-display: swap`. One family for everything: headings, body,
labels, code, counts, times. Hierarchy comes from size and weight,
not from a second face. Figures that change (counts, timers,
countdowns, usage) use `font-variant-numeric: tabular-nums` so digits
never shift the layout. Code blocks use the same face at 13px on the
code background, with the background and border doing the work that a
mono face used to do. This is the deliberate break from wave 2,
which used Inter plus JetBrains Mono.

## Layout language

Single-page app, no routes. The shell stays: left rail 264px,
centred chat column max 720px, trace drawer 360px on demand, composer
720px with 20px radius.

- Map grid background: the canvas carries a faint 32px grid (1px
  lines, border color at 5 percent opacity) plus a slightly stronger
  160px grid (8 percent). It reads as a map sheet, not as decoration,
  and it sits behind content only. Light theme uses the same grid in
  the light border color.
- Mission cards with status tape: each mission in the rail and each
  plan card gets a 3px tape strip across its top edge plus a short
  tape label (Active, Done, Failed, Waiting) in sentence case. The
  tape color is the status color; the label is the word. A done
  mission shows a filled tape and a struck title. The tape is the one
  place status color touches a card edge.
- Home is the ops board: greeting, ruled stat row, Today with a
  progress bar, Reminders with live countdowns, Recent chats, Recent
  notes. The stat row keeps hairline rules between figures.
- Top bar: crumb, search, model name, Trace, Share. The model label
  reads as a field tag: mono is gone, so it is set in 12px semibold
  with a 1px border and 6px radius.
- Radius scale: sm 6, md 8, lg 12, xl 20. Cards, code blocks, modals,
  palette, plan cards, trace panel are lg 12. Inputs are md 8. The
  composer is xl 20. Tiny controls are sm 6. Concentric radii: a
  control inside a card steps down one size.
- Spacing: 4px base unit. Gaps inside a group 8px, gaps between
  groups 16px or more, section padding 24px on desktop. The composer
  toolbar keeps its dense 4px rhythm with 36 to 40px targets.
- Borders do the structure. One 1px hairline between sections, no
  shadows except the mobile sidebar drawer and the modal scrim.
  Shadows never sit under cards.

## Motion and animation plan

Motion answers a change. Nothing moves on its own, nothing staggers
in on load, nothing floats or pulses for effect.

- Easing: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` for entering
  and exiting, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` for
  movement on screen, plain `ease` for color changes. Never
  `ease-in` for UI.
- Durations: button press feedback 100 to 160ms. Tooltips and small
  popovers 125 to 200ms. Dropdowns and selects 150 to 250ms.
  Modals and drawers 200 to 500ms. Nothing else gets a duration.
- Properties: `transform` and `opacity` only. Never `transition:
  all`, never animate width, height, top or left. Progress fills
  animate with `transform: scaleX` from the left edge.
- Press: every pressable element scales to 0.96 on `:active`.
- What moves, and why:
  - Countdowns on reminders tick once a minute (once a second only
    inside the final minute) in tabular numerals. The number changing
    is the motion; the card itself stays still.
  - Plan progress bars fill with scaleX as steps finish. A step
    finishing also flips its tape label from Running to Done.
  - The typing indicator runs only while the model streams. The plan
    step marker runs only while its step runs. Both stop the moment
    the work stops.
  - Toasts enter and exit from the same direction, 200ms ease-out,
    and carry a status word, not just color.
  - The sidebar drawer slides with transform on mobile, 250ms
    ease-out. The trace drawer does the same from the right.
  - The command palette scales in from its trigger at 0.97 to 1
    with opacity, 150ms ease-out. Modals keep a centred origin.
  - Hover changes background color or border color only. No card
    lifts, no image zooms, no hover scale.
- Loading states match the final layout: skeleton rows sit where the
  real rows will sit, with the same heights, so nothing jumps when
  content lands. No shimmer.
- `prefers-reduced-motion`: all motion off. Slides and scales become
  instant opacity crossfades or nothing at all. Countdowns still
  update their text (that is data, not motion). Nothing stays hidden
  when motion is off, and nothing autoplays.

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
  Submit stays enabled until the request starts, then shows a
  spinner and keeps its label. Inputs are 16px on mobile so iOS does
  not zoom the page. Paste is never blocked.
- Buttons: one primary style, filled signal orange with on-accent
  text. Every other button is neutral: surface background, hairline
  border, text color. One label per action everywhere ("New chat",
  "Save", "Erase everything"). Destructive actions confirm with a
  tap-again pattern and name the consequence on the button.
- Tables: Atlas has no data tables. The trace timeline and the Home
  stat row are the dense data surfaces: tabular numerals, hairline
  rules, one row per event, status word plus color.
- Typography scale: display 28px/1.15 weight 650, section 17px/1.3
  weight 650, body 16px/1.6 weight 400, UI 14px/1.5 weight 500,
  small 13px/1.45 weight 400, caption 12px/1.4 weight 600 sentence
  case, never tracked capitals. Headings use `text-wrap: balance`,
  descriptions use `text-wrap: pretty`. Line length under 80
  characters in body copy.
- Focus: `:focus-visible` gets a 2px solid signal orange outline
  with 2px offset on every interactive element. No `outline: none`
  without a replacement. Skip link first in tab order.
- Touch: targets 36px minimum on desktop icon buttons, 40px for
  composer send and stop, 44px where the layout allows on mobile.
  12px clearance between adjacent bordered controls.
- Copy: plain human words, sentence case, active voice, second
  person. Buttons start with a verb. No em-dashes anywhere in new
  copy. The test-pinned string literals in src (toast and tool
  summary copy) stay untouched.

## References

- Field manuals and ops boards: olive drab, stencil-like labels,
  status tape, grid sheets.
- Linear home overview (ruled stat row, calm sidebar), Raycast
  command palette (keyboard-first, grouped results), Attio record
  lists (progress and counts), Vercel dashboard (tabular numerals,
  dense but calm). Same references as wave 2, new palette and
  identity on top.
- Mobbin console screens for dense mission-console layout.

## Rules applied

Read first: `~/workspace/projects/design-skills-2026-11-29/skills-rules.md`
sections 1 to 15 and `~/workspace/design-playbook.md`. Applied as written,
on every screen (Home, chat, light chat, command palette, trace drawer,
mobile Home and chat):

- Uizze slop count (section 1): one accent hue (signal orange, dark
  #ff6a1a, light #b93c0a), one olive-tinted grey family, radius scale
  6/8/12/20 with pills and circles as shapes, zero emoji, zero color
  gradients, one label per action, no glass, no decoration that does no
  work. Off-scale radii found in wave 2 (5px, 7px, 18px) were moved onto
  the scale (6px, 8px, 20px).
- Anthropic frontend-design (section 2): identity grounded in the
  subject (field operations console, map grid, status tape); one
  typeface; type scale 28/17/16/14/13/12; line length under 80 chars;
  copy in plain human words, sentence case, active voice; errors name
  the cause and the fix; empty states invite action; motion only
  answers a state change.
- Hallmark floor (section 3): all colors and the font go through
  tokens at :root; no `transition: all`; no width/height/top/left
  animation; `overflow-x: clip`; focus-visible everywhere; every
  animation has a reduced-motion fallback; no invented metrics; no
  eyebrow or tracked capitals; no middle-dot meta strings; no
  purple-blue gradient, no card in a card, no emoji icon; container
  capped and centred at 720px. Sloplint run, see Detector results.
- boraoztunc frontend-design (section 4): bold direction picked
  first (field manual, olive drab plus signal orange) and held on
  every screen.
- Vercel guidelines (section 5): icon-only buttons labelled, form
  controls labelled, semantic buttons, visible focus, `prefers-
  reduced-motion` honored, transform and opacity only, tabular
  numerals on counts and timers, `text-wrap: balance` on headings,
  16px inputs on mobile, destructive actions confirm by tap-again.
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
- stop-slop (section 9): prose cut to plain human words, active
  voice, no em-dashes in any new copy, no filler.
- Emil motion (section 10): ease-out for entering, ease-in-out for
  movement on screen, ease for color; 100 to 160ms press feedback,
  150 to 250ms popovers, 200 to 500ms drawers and modals; transform
  and opacity only; scale 0.96 on press; popovers scale from their
  trigger at 0.97; no animation on load; countdowns tick as data.
- Interface Design (section 13.3): product UI only, spacing on the
  grid, depth strategy kept consistent (hairlines, no card shadows).
- Unslop Anything (section 14): detector run, see Detector results.
- Design playbook: designed from Linear, Raycast, Attio and Vercel
  dashboard references plus Mobbin console screens; one strong font;
  one limited palette; real motion only for state changes; desktop
  plus 390px screenshots read and fixed.

## Rules not applied, with reasons

- scroll-world: not run. Paid backends, needs Siva's say-so and a
  budget approval. None given.
- ThinkUI: not used. Needs Siva's own account key. Not connected.
- Stitch MCP: not configured, so no Stitch skill was invoked.
- Uizze paid reference library ($9): not bought. Siva's call.
- Hallmark 24b spacing notes: 103 NOTE-level nudges (6px, 7px, 10px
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

## Slop counts per screen

Counted by hand against the Uizze rules plus the Unslop detector
(33 rules). Same on every screen (Home, chat, light chat, palette,
trace drawer, mobile Home, mobile chat):

| Count | Before (wave 2) | After (wave 3) |
| --- | --- | --- |
| Distinct accent hues | 1 (amber) | 1 (signal orange) |
| Corner radii outside the stated scale | 9 (5px x7, 7px, 18px) | 0 |
| Emoji in navigation, buttons, headings | 0 | 0 |
| Gradients with no brand reason | 0 | 0 (map grid is 1px hairlines, not a color gradient) |
| Different labels for the same action | 0 | 0 |
| Glass effects on cards | 0 | 0 |
| Warm and cool greys together | 0 | 0 (one olive-tinted family) |
| Several accent colors across screens | 0 | 0 |

Typefaces: 2 before (Inter plus JetBrains Mono), 1 after (IBM Plex
Sans).

## Detector results

- Impeccable detect (`~/.agents/skills/impeccable/scripts/impeccable
  detect . --no-advisory`): 2 anti-patterns left, both `pulsing-dot`
  (`.typing span`, `.plan-step-dot`). Both are waived with reason:
  each dot animates only while real work runs (the model streaming,
  a plan step running) and stops the moment the work stops, so each
  is tied to genuinely live, changing data. Same waiver as wave 2.
  One finding was fixed, not waived: `border-accent-on-rounded` on
  the first tape implementation (3px border-top on a rounded card).
  The tape is now a `::before` strip inside the top edge with
  matching corner radii, and the finding is gone. The
  `codex-grid-background` advisory (the map grid) is waived by the
  brief: the grid is the pinned identity of a field operations
  console, a map sheet, not decoration. Advisory notes are not
  counted as failures.
- Unslop Anything (`node
  ~/.agents/skills/unslop-anything/scripts/detect.js . --platform
  web`): 2 findings, both minor `status-dot` (styles.css lines 559
  and 1180, the same two live-indicator dots). Waived with the same
  reason as above. Zero findings at critical or noticeable level.
- Hallmark sloplint (`node
  ~/.agents/skills/hallmark/scripts/sloplint.mjs styles.css
  index.html --json`): 0 FAIL, 0 WARN, 0 reflex-grade, 103 NOTE
  (all gate 24b spacing nudges, pre-existing dense-console values,
  none on the new tape lines). Wave 2 recorded 99 of the same notes.

## Logic and tests

- Full suite: 212 passing across 46 suites, 0 fail
  (`node --test tests/*.test.js`). Baseline was 207 across 45.
- New tests: 3 in tests/layout.test.js (signal orange tokens and
  olive canvas, one typeface IBM Plex Sans, map grid plus status
  tape) and 2 in tests/store.test.js (plan id survives a reload).
- One real logic defect found and fixed. `sanitizeConversation` in
  src/store.js rebuilt every stored message from a fixed field list
  and dropped `planId`. After any reload, the in-chat plan card
  never rendered again, even though the plan itself was still stored
  and still showed in the rail. The headless smoke test caught it:
  its plan-card check failed on the unmodified base too, and passed
  after the fix. Fix: keep `planId` when it is a string, else null.
  Both new store tests failed on the unfixed code and pass with the
  fix. Headless smoke (`node scripts/smoke.mjs`): all 11 checks pass,
  including the plan card with done and running steps.
- Contrast measured with a WCAG script before shipping. All text
  pairs pass 4.5:1. Two plan values were adjusted to get there and
  are recorded here, not hidden: faint dark #7f8871 measured 4.16:1
  on surface, so it shipped as #8f9780 (5.08:1); faint light #67705a
  measured 4.42:1, so it shipped as #5f6852 (4.97:1); light accent
  #c2410c measured 4.40:1 on surface, so it shipped as #b93c0a
  (4.81:1 on surface, 5.14:1 on canvas). Every other plan value
  shipped as written. Full table is in README.md.
- Em-dashes: none in any new copy. The test-pinned string literals
  in src (toast and tool-summary copy) were left untouched, as
  instructed. Three pre-existing em-dashes in tests/layout.test.js
  comments were cleaned while that file was open.

## Screenshots

Local only, under docs/redesign/wave3/screenshots/. PNGs never go
through the text-only snapshot push. 16 files: 8 before (base
833b3136, rendered from a pristine worktree with the same shot
driver) and 8 after, every screen at 1440 and 390, zero horizontal
overflow in all 16 runs:

- before/after-desktop-home.png (1440), before/after-desktop-chat.png
  (1440), before/after-desktop-light-chat.png (1440),
  before/after-mobile-home.png (390), before/after-mobile-chat.png
  (390), before/after-mobile-light-chat.png (390),
  before/after-command-palette-open.png (1440),
  before/after-trace-drawer-open.png (1440).
- Read by eye: the olive canvas and map grid, signal orange accent,
  field-tag model label, status tapes on rail plans (orange Active,
  green Done with struck title), and the in-chat plan card with its
  green Done tape. Headless Chrome on this VM cannot reach external
  HTTPS, so the renders fall back to system sans; IBM Plex Sans
  loads from Google Fonts on a real machine.

## Files changed

- styles.css: olive tokens (dark and light), IBM Plex Sans as the
  only face, map grid on the canvas, field-tag model label, status
  tape strip plus label on mission cards, off-scale radii moved onto
  the 6/8/12/20 scale.
- index.html: IBM Plex Sans font link, theme-color #191c12, favicon
  recolored to the new canvas and accent.
- src/app.js: theme-color values for both themes, `planStatus`
  helper, tape label and status class on rail plan items and chat
  plan cards.
- src/store.js: `sanitizeConversation` keeps a string `planId`
  (the reload bug above).
- tests/layout.test.js: new token, typeface, grid and tape guards;
  three pre-existing em-dashes cleaned.
- tests/store.test.js: two regression tests for the plan id.
- tokens.json, README.md: palette, typeface, signature and contrast
  table updated to the new identity.
- scripts/shots.mjs: desktop width 1280 to 1440 (already changed
  before this run, kept).
- docs/redesign/wave3/README.md: this file, plan plus actuals.
- docs/redesign/wave3/screenshots/: 16 local-only PNGs, never pushed.
- .gitignore: added docs/redesign/wave3/screenshots/*.png so the
  screenshots can never be committed by accident.
