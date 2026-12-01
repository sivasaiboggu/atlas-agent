# Atlas redesign: mission console (1 Dec 2026)

A systems pass inside the pinned direction, not a new direction. The
incumbent UI already matched the brief: dark mission console,
near-black ink-blue canvas, one amber accent, Inter plus JetBrains
Mono, hairline rules, sidebar plus a centred 720px chat column, trace
drawer on demand. This pass fixed the tokens, the type scale, the
focus and touch targets, and the detector findings, and fixed the 21
logic defects in the same change. Logic stayed intact: same model
(gemini-3.8-flash), same 8 tools, same system instruction, same
localStorage keys, same backup format version 1.

## Design plan

Direction: the desk. A quiet operations console for one person doing
real work. Nothing on screen is decoration: every amber pixel is a
live state, a count, or the primary action.

Tokens (styles.css :root, mirrored in tokens.json):

- Ink-blue dark canvas `--bg: #0a0e14`, surfaces `#10161f` and
  `#161e29`, hairline border `#1e2836`, strong border `#334155`.
- One amber accent `#f5a524` (dark) / `#b45309` (light), on-accent
  `#1a1206` (dark) / `#fffdf5` (light).
- Text `#e8edf2`, muted `#9aa7b8`, faint `#7d8aa0` (dark). Light
  theme paper `#fbfdff`, faint `#5d6b7d` (mixed for the page, not a
  stock swatch).
- Danger `#ef5350` dark (4.81:1 on `#161e29`, the worst surface) and
  `#c92a2e` light. Success `#4ade80` dark / `#15803d` light.
- Scrims and shadows are tokens now: `--scrim`, `--scrim-soft`,
  `--shadow-drawer`. No colour literal lives outside a token.
- Radius scale: sm 6, md 8, lg 12, xl 20. Cards, code blocks, modals,
  palette, plan cards and the trace panel are lg 12. Inputs are md 8.
  The composer is xl 20. Tiny controls are sm 6.

Typefaces: Inter for text, JetBrains Mono for code, counts, times and
labels that are figures. Two families only.

Layout (single-page app, no routes):

```
+----------+-------------------------------------------+
| sidebar  | top bar: crumb, search, model, Trace, Share|
| 264px    +------------------------+------------------+
| Home     |                                        |  |
| New chat |  chat column, max 720px                |  |
| Missions |  user bubble right, assistant left     |  |
| Plans    |  plan card, trace timeline, actions    |  |
| Reminders|                                        |  |
| Notes    |  composer, 720px, 20px radius          |  |
| Chats    |                                        |  |
| Settings |                                        |  |
+----------+-------------------------------------------+
```

Home is the default view: greeting, ruled stat row, Today with a
progress bar, Reminders, Recent chats, Recent notes. The trace drawer
is an overlay at the right (360px), never a permanent third rail.

## References

- Linear: home overview with ruled stat row, hairline rules, calm
  sidebar, restrained motion.
- Raycast: command palette, keyboard-first, grouped fuzzy results.
- Attio: record lists with progress and counts.
- Vercel dashboard: tabular numerals, dense but calm.
- Mobbin console screens: dense mission-console layout reference.

## Slop counts per screen (Unslop detector, --platform web)

Counted findings, before the pass versus after. The two remaining
after-counts are the live indicators, waived with reasons below.

| Screen | Before | After |
| --- | --- | --- |
| Home (rail headings) | 1 tracked caps | 0 |
| Chat (error line, typing dot, trace dot, plan dot) | 4 | 2, both waived live indicators |
| Sidebar chats and search | 1 tracked caps | 0 |
| Trace drawer | 1 tracked caps | 0 |
| Command palette | 1 tracked caps | 0 |
| Settings, empty states | 0 | 0 |
| Total | 8 | 2 |

## Detector results

Unslop Anything (33 rules, --platform web, index.html styles.css
src/app.js):

- Before: 8 findings in 3 files (1 noticeable oops-error, 4 minor
  tracked caps, 3 minor status dots).
- After: 2 findings, both minor status dots: the typing dots
  (styles.css:537) and the plan step dot (styles.css:1127). Both are
  genuinely live indicators, model streaming and a running step, not
  decoration, so they stay. The oops-error fallback now names the
  cause and the next step. Tracked capitals are gone: all section
  labels are sentence case at 12px semibold. The decorative trace dot
  is gone from the trace summary and its CSS.
- Note: without --platform web the detector guesses mobile and adds
  32 hover-only minors. Atlas is a web app, so web is the correct
  platform and hover rules do not apply.

Impeccable (detect, JSON):

- Before: 4 findings, 0 P0/P1: warning overused-font Inter, 2x
  warning pulsing-dot (typing span, plan step dot), advisory
  low-contrast danger #e5484d on #161e29 at 4.3:1.
- After: 3 findings, 0 P0/P1: the same Inter warning and the same two
  pulsing-dot warnings. The danger advisory is fixed: #ef5350
  measures 4.81:1 on #161e29, 5.21:1 on #10161f, 5.55:1 on #0a0e14.
- Waivers: Inter is the pinned typeface from the brief. The typing
  dots pulse only while the model streams, and the plan dot pulses
  only while its step runs. Both are live data, not decoration.

Hallmark sloplint (index.html styles.css):

- Before: 20 FAIL, 114 REFLEX, 5 WARN.
- After: 0 FAIL, 0 REFLEX, 0 WARN, 101 NOTE. The notes are all gate
  24b (spacing off the 4px scale, optical nudges under 4px). The
  design uses 2px-tolerant spacing, not a strict 4px scale, so the
  notes are recorded here, not chased.
- Fixed: progress fill now animates transform scaleX instead of
  width (10a); em-dash out of the meta description and all index.html
  copy, curly quotes in prose (19, F1); Hallmark stamp as the first
  CSS line (20); overflow-x clip on html and body (34); border-only
  focus rules removed in favour of the :focus-visible outline, and
  outline none removed from the inputs it was hiding (39a); colour
  literals moved into --scrim, --scrim-soft and --shadow-drawer
  tokens (48); tracked capitals to sentence case (67); light faint
  #64748b replaced with the mixed #5d6b7d (74); text-wrap balance on
  display heads (F3); pill radii to 12px on toast, progress bar and
  fill, plan bar and fill (F7); shadow removed from the trace rail,
  palette and slash menu, borders kept (F24); light paper tinted to
  #fbfdff and light on-accent to #fffdf5 (7b, 22); file chip filename
  set in the body face, mono kept for code, counts and times (64).
- The stamp at the top of styles.css records the final counts and the
  polish scope. No structural findings (hero, fold, page shape, chrome)
  were printed by the sweep, so nothing structural was rebuilt.

## Rules applied

- Radius scale tokens, standardised radii: wordmark mark 7 to 8,
  code block, plan card, trace panel, message error and empty mark
  10 to 12, modal and palette 14 to 12, slash menu 12.
- Composer gradient removed. Trace rail, palette and slash menu
  shadows removed, borders kept. Mobile sidebar keeps its drawer
  shadow for elevation.
- Disabled send button now changes background and colour
  (surface-2 plus muted, 6.86:1 dark, 6.39:1 light) instead of
  opacity alone.
- Focus-visible coverage extended to plan items, note items, home
  rows, palette items, slash items, message action buttons, home
  checks, and every button through a blanket button:focus-visible.
- Mobile inputs at 16px: composer, task add, sidebar search,
  palette, modal inputs. Hit areas: icon buttons 32 to 36px,
  composer send and stop 32 to 40px, attach 30 to 36px.
- Toast max-width uses 100% instead of 100vw.
- Usage separator changed from middle dot to comma everywhere it
  renders: formatUsage now returns "10 in, 5 out, 15 tokens", and
  the key state line reads "Key saved, Gemini 3.8 Flash".
- Press scale standardised to 0.96 on task add, composer send and
  chips. text-wrap pretty on the empty state and modal descriptions.
- Destructive actions all confirm: erase, chat delete, note delete,
  plan delete, task remove, reminder dismiss (sidebar and Home) now
  use the tap-again pattern the app already used for chat delete.
  Search with no matches now offers a Clear search exit.
- The plan progress bar animates with transform scaleX. The plan
  fill in the sidebar keeps width (no transition, no finding).

## Rules not applied, with reasons

- Unslop typing dots and plan step dot: live indicators, kept.
- Impeccable Inter warning: pinned typeface from the brief, kept.
- Hallmark 24b spacing notes (101): the design uses 2px-tolerant
  spacing, not a strict 4px scale. Recorded, not chased.
- Em-dashes inside src string literals (toast and tool summary
  copy such as "Reminder set"): left as-is. They are established
  product copy pinned by test assertions, and the Hallmark gate
  flagged only the index.html copy, which is fixed. A full copy
  sweep is a separate pass.
- Amber on static text (reminder times, rail counts, running
  status): amber carries "live or needs attention" across the app,
  not just interactivity, and every amber label is paired with words
  or digits, never colour alone. Muting them would remove the
  console's signal colour.
- Composer toolbar gaps stay at 4px: the dense toolbar has an
  established 4px rhythm and 36 to 40px targets, so the 12px
  starting gap in the layout rules does not earn a change here.
- "New chat" keeps its label: "New X" is the creation idiom, and
  renaming it would churn the sidebar for no task gain.
- ThinkUI, Stitch and Scroll-world were not used: ThinkUI is not
  connected, Stitch needs MCP configured, Scroll-world needs an
  explicit say-so and budget. No output from them is claimed.

## Logic fixes, defect by defect

1. Agent turn limit: the loop checks turns against maxTurns before
   the model call, so it never makes one call too many. The stop
   message names the real limit. Test counts model calls (2 with
   maxTurns 2).
2. Erase: Settings "Erase everything" now clears chats, tasks,
   notes, reminders and plans, recreates all four stores, re-renders
   every list, and the toast names exactly what was erased. README
   updated to match.
3. Markdown headings: a heading line no longer drops the lines
   after it; the rest renders through the block renderer.
4. Calculator: unary minus binds looser than power, so -2^2 is -4,
   2^-2 is 0.25, (-2)^2 is 4, 2^3^2 is 512. Malformed numbers such
   as 1.2.3 are rejected with a plain reason.
5. draft_email: when opening Gmail fails, the tool now reports
   ok false and opened false with a summary that says it did not
   open, while keeping the compose link so the trace still offers
   "Open in Gmail".
6. DuckDuckGo groups: grouped topic results (Name plus Topics) are
   recursed into, so grouped answers return results.
7. Reminders: the delay cap converts to minutes before comparing,
   so 25 hours and 1500 minutes are rejected while 24 hours and
   1440 minutes are accepted. "At 3pm tomorrow" parses as well as
   "tomorrow at 3pm".
8. Plan progress: only done steps count as done. planProgress
   returns {done, failed, total}. The sidebar, plan card and Home
   all show failed separately, for example "2 of 4 done, 1 failed".
9. Search counts: searchAll returns counts per group and a total
   computed before the per-group slice of 5. Group labels read
   "Tasks (5 of 8)" when capped and "Tasks (8)" otherwise, in the
   palette, the sidebar search and the tests.
10. Validation: loading drops or repairs malformed conversations
    (string id required, title defaults to "New chat", messages
    must be objects with string text), a non-string API key resets
    to empty, and the active id falls back to a conversation that
    exists. searchConversations guards with String fallbacks. Task,
    note, reminder and plan loaders drop malformed entries. A backup
    with a malformed entry in any section is rejected, and exports
    only write valid entries. Restore sanitises conversations too.
11. Stale plans: planStore has removeForChat, removeOrphans and
    clearMsgIndexForChat. Deleting a chat removes its plans. Orphans
    are dropped on start. Clicking an orphaned plan toasts and
    removes it. Every plan in the sidebar now has its own delete
    button, with the same tap-again confirm as chat delete.
    Regenerating a reply unbinds plans from messages that no longer
    exist.
12. Fired reminders: the store lists pending first (soonest first),
    then fired (most recent first). pruneFired removes fired
    reminders past the one-hour grace, called from the due check
    (which also runs on start).
13. Stale attachment: the file attached for a turn is cleared when
    the turn finishes, and starting a new chat clears it too, so a
    later message cannot quietly read the same file again.
14. Plan step matching: tool results now match the first running
    plan step (forward loop), the same order as the trace, instead
    of the last running step.
15. fetch_page: 15 second timeout and 1 MB body cap, both
    overridable per call for tests. The timeout aborts through the
    caller's signal, oversize bodies abort mid-stream with a plain
    "too large" message.
16. Note truncation: saving a note over 20000 characters keeps the
    first 20000, marks truncated true, and the tool summary says so
    in plain words.
17. Failed reminder: a "remind me" the app cannot parse now goes
    into the chat as the user message plus the plain reason, instead
    of a toast only.
18. Attach list: .html is no longer accepted, in the picker regex
    and in the file input accept attribute. The dead ternary that
    set the same composer text on both branches is a single
    assignment.
19. Copy code button: the handler saves the button's full HTML
    (icon plus "Copy") before showing "Copied" and restores it
    after, instead of leaving the icon out.
20. Dead code: buildRequestBody and streamReply are gone from
    gemini.js (the app only uses streamGenerate); their tests moved
    to streamGenerate where the same behaviour is covered. lastUsage
    is gone from app.js. traceStepNode assigns the status class once.
    formatUsage uses commas (see the UI list above).
21. History cap, fuzzy excerpt, slash note: buildAgentContents keeps
    the last 20 history messages (MAX_HISTORY_MESSAGES, exported).
    Search excerpts fall back to a window around the matched letters
    instead of the first 80 characters. The /note slash command
    returns a trailing prompt for the body.

## Tests

Full suite: 207 pass, 0 fail, 45 suites (node --test tests/*.test.js).
Baseline was 182 pass, 46 suites. The suite count drops by one
because the buildRequestBody describe block was removed with the
dead code; its coverage moved to streamGenerate. New tests cover
every defect above, each written to fail on the base and pass with
the fix. Test-expectation changes, disclosed: planProgress now
returns {done, failed, total}; the /note build ends with a trailing
prompt; the layout test pins the code-block radius as
var(--radius-lg) instead of 10px; formatUsage uses commas.

Suites: 12 test files, 45 describe blocks: agent, copy, gemini,
layout, markdown, plans, reminders, search, slash-voice-backup,
store, tools, work.

## Screenshots

Local only (screenshots/ is gitignored, PNGs cannot go through the
UTF-8-only snapshot push). All 12 after shots report overflowX
false. Runner: node /tmp/atlas-shots.mjs, file:// plus
/opt/meta-chromium/chrome.

Before: ~/workspace/projects/atlas-agent/screenshots/before/
After: ~/workspace/projects/atlas-agent/screenshots/after/

- home-1440.png, home-768.png, home-390.png
- chat-1440.png, chat-768.png, chat-390.png
- chat-light-1440.png
- palette-1440.png
- trace-1440.png
- settings-1440.png
- empty-1440.png, empty-390.png

Inspected: home and chat at 1440, chat light at 1440, home at 390,
palette, trace drawer, settings. Sentence-case labels, comma usage
line, larger send button, progress bar at one third, light theme
paper, palette groups with counts, trace drawer with "Done" status,
settings modal with "Erase everything". The seeded past-due
reminder fires its toast on load, as before. Mobile stat row wraps
to two lines at 390 with no overflow.

## Files changed

28 files plus this record: README.md, index.html, styles.css,
tokens.json, src/agent.js, src/app.js, src/backup.js, src/gemini.js,
src/markdown.js, src/palette.js, src/plans.js, src/reminders.js,
src/search.js, src/slash.js, src/store.js, src/tools.js,
src/work.js, and tests/agent.test.js, tests/gemini.test.js,
tests/layout.test.js, tests/markdown.test.js, tests/plans.test.js,
tests/reminders.test.js, tests/search.test.js,
tests/slash-voice-backup.test.js, tests/store.test.js,
tests/tools.test.js, tests/work.test.js.
