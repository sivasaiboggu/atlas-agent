// Atlas - static layout checks: the page must not overflow at
// 390px or 1280px, and the two-rail shell plus trace drawer must be
// complete. These catch the classes of bug that screenshots alone can miss.
// Run: npm test (node --test tests/*.test.js)
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MODELS } from '../src/gemini.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + '/..';
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

describe('layout guards', () => {
  const html = read('index.html');
  const css = read('styles.css');

  it('has a viewport meta tag for mobile', () => {
    assert.ok(html.includes('name="viewport"'));
    assert.ok(html.includes('width=device-width'));
  });

  it('uses border-box everywhere', () => {
    assert.ok(css.includes('* { box-sizing: border-box; }'));
  });

  it('has no 100vw widths (the classic horizontal-overflow bug)', () => {
    assert.ok(!/width:\s*100vw/.test(css), '100vw found in CSS');
  });

  it('has no fixed pixel width on the chat column or composer', () => {
    assert.ok(!/\.chat\s*{[^}]*width:\s*\d+px/.test(css));
    assert.ok(!/\.composer\s*{[^}]*width:\s*\d+px/.test(css));
  });

  it('constrains the chat column with a max-width', () => {
    assert.ok(css.includes('--column-w: 720px'));
    assert.ok(css.includes('max-width: var(--column-w)'));
  });

  it('renders messages inside the constrained column, not the full main area', () => {
    assert.ok(html.includes('<div class="chat" id="chatRoot"></div>'), 'chatRoot is not wrapped in .chat, so messages would run full-width');
  });

  it('lays out two rails on wide screens: sidebar plus one wide chat column', () => {
    assert.ok(css.includes('grid-template-columns: var(--sidebar-w) minmax(0, 1fr)'));
    assert.ok(!css.includes('var(--trace-w)'), 'permanent third rail still in the grid');
  });

  it('makes the trace an overlay drawer, not a grid column', () => {
    assert.ok(css.includes('.trace-rail {'));
    assert.ok(css.includes('position: fixed;'));
    assert.ok(css.includes('transform: translateX(102%)'));
    assert.ok(css.includes('.trace-rail.open { transform: translateX(0); }'));
    assert.ok(css.includes('--drawer-w: 360px'));
    assert.ok(!css.includes('trace-hidden'), 'old grid-toggle class still present');
  });

  it('has no marketing footer under the composer and no permanent tool list', () => {
    assert.ok(!html.includes('composer-foot'), 'composer footer still in the page');
    assert.ok(!html.includes('trace-tools'), 'permanent tool list still in the page');
    assert.ok(!html.includes('trace-intro'), 'trace intro still in the page');
  });

  it('keeps the token count on one line', () => {
    assert.ok(css.includes('.msg-usage {'));
    assert.ok(css.includes('white-space: nowrap;'));
  });

  it('keeps code blocks inside the column (no mobile clip)', () => {
    assert.ok(css.includes('.code-block { margin: 0 0 16px; border: 1px solid var(--border); border-radius: var(--radius-lg); overflow: hidden; max-width: 100%; }'));
    assert.ok(css.includes('max-width: 100%;\n  background: var(--code-bg);'));
    // The head label truncates instead of pushing the Copy button out
    // of the block, and the flex min-width chain stops a long line in
    // a <pre> from forcing the chat column wider than the phone.
    assert.ok(css.includes('.code-block-head > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }'));
    assert.ok(css.includes('.chat-scroll { flex: 1; min-width: 0;'));
    assert.ok(css.includes('.msg { margin: 0 0 32px; min-width: 0;'));
  });

  it('has a mobile breakpoint that hides the sidebar off-canvas', () => {
    assert.ok(css.includes('@media (max-width: 768px)'));
    assert.ok(css.includes('transform: translateX(-102%)'));
  });

  it('keeps the composer usable on small screens', () => {
    assert.ok(css.includes('.composer-hint { display: none; }'), 'hint not hidden on mobile');
  });

  it('respects prefers-reduced-motion', () => {
    assert.ok(css.includes('@media (prefers-reduced-motion: reduce)'));
  });

  it('has a Home view container that starts hidden', () => {
    assert.ok(html.includes('id="homeScroll"'), 'home view missing');
    assert.ok(html.includes('id="homeRoot"'), 'home content root missing');
    assert.ok(html.includes('id="homeBtn"'), 'home nav missing');
  });

  it('renders the command palette as a fixed overlay, not a page section', () => {
    assert.ok(html.includes('id="paletteModal"'), 'palette modal missing');
    assert.ok(css.includes('.palette-backdrop {'));
    assert.ok(css.includes('.palette-backdrop.open { display: flex; }'));
  });

  it('has the slash menu and mic button in the composer', () => {
    assert.ok(html.includes('id="slashMenu"'), 'slash menu missing');
    assert.ok(html.includes('id="micBtn"'), 'mic button missing');
    assert.ok(html.includes('id="composerWrap"'), 'composer drop target missing');
  });

  it('wires every id the app JS expects', () => {
    const ids = [
      'sidebar', 'scrim', 'menuBtn', 'closeSidebarBtn', 'wordmark',
      'homeBtn', 'newChatBtn', 'searchInput', 'chatList', 'settingsBtn', 'themeBtn',
      'themeBtnLabel', 'keyState', 'copyLinkBtn',
      'crumbHome', 'crumbCurrent', 'paletteBtn',
      'traceToggleBtn', 'closeTraceBtn', 'traceRail', 'traceStatus', 'traceBody',
      'taskInput', 'addTaskBtn', 'taskList', 'taskCount',
      'noteList', 'noteCount', 'notesEmpty',
      'planList', 'planCount', 'plansEmpty',
      'reminderList', 'reminderCount', 'remindersEmpty',
      'homeScroll', 'homeRoot', 'composerWrap',
      'chatScroll', 'chatRoot', 'composerInput', 'sendBtn', 'stopBtn', 'micBtn',
      'slashMenu', 'attachBtn', 'fileInput', 'fileChip', 'fileChipName', 'fileChipRemove',
      'paletteModal', 'paletteInput', 'paletteList',
      'settingsModal', 'apiKeyInput', 'toggleKeyVisibility',
      'saveSettingsBtn', 'clearDataBtn',
      'exportBtn', 'importBtn', 'importInput',
      'noteModal', 'noteTitle', 'noteMeta', 'noteText',
      'deleteNoteBtn', 'closeNoteBtn', 'toast',
    ];
    for (const id of ids) {
      assert.ok(html.includes(`id="${id}"`), `missing element #${id}`);
    }
  });

  it('names the one live model only in Settings, never in the top bar', () => {
    // The model name is a technical label the product needs in exactly
    // one place: Settings, where the key lives. The top bar carries no
    // model name, so the page reads in plain words.
    assert.ok(!html.includes('id="modelLabel"'), 'top-bar model label still in the page');
    assert.ok(!html.includes('model-picker'), 'model picker still in the page');
    assert.ok(html.includes('Gemini 3.8 Flash'), 'model name missing from Settings');
    assert.equal(html.split('Gemini 3.8 Flash').length - 1, 1, 'model name appears outside Settings');
    assert.equal(MODELS.length, 1, 'more than one model offered');
    assert.equal(MODELS[0].id, 'gemini-3.8-flash');
  });

  it('loads the app as a module and links the stylesheet', () => {
    assert.ok(html.includes('<script type="module" src="src/app.js">'));
    assert.ok(html.includes('<link rel="stylesheet" href="styles.css">'));
  });

  it('has no external script dependency besides fonts', () => {
    const scripts = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(scripts, ['src/app.js']);
  });

  it('has the field khaki accent and the green-black map-room canvas', () => {
    assert.ok(css.includes('--bg: #0e1512;'));
    assert.ok(css.includes('--accent: #c9a227;'));
    assert.ok(css.includes('--accent-text: #c9a227;'));
    assert.ok(css.includes('--surface: #17211b;'));
    assert.ok(css.includes('--surface-2: #1f2c24;'));
    assert.ok(css.includes('--text: #e9ede7;'));
    assert.ok(css.includes('--muted: #93a08f;'));
    assert.ok(css.includes('--border: #26332a;'));
    assert.ok(css.includes('--bg: #f1efe4;'), 'light paper canvas missing');
    assert.ok(css.includes('--accent-text: #6e5710;'), 'light accent text missing');
    assert.ok(!css.includes('#ff6a1a'), 'wave-3 signal orange still in the stylesheet');
    assert.ok(!css.includes('#191c12'), 'wave-3 olive canvas still in the stylesheet');
  });

  it('uses one interface typeface, Space Grotesk, with a serif display face and a script accent for large headlines only', () => {
    assert.ok(html.includes('family=Space+Grotesk'), 'Space Grotesk font link missing');
    assert.ok(css.includes('--font-text: "Space Grotesk"'));
    assert.ok(html.includes('family=Newsreader'), 'Newsreader display face missing');
    assert.ok(html.includes('family=Great+Vibes'), 'script accent face missing');
    assert.ok(css.includes('--font-display: "Newsreader"'), 'display face token missing');
    assert.ok(css.includes('--font-script: "Great Vibes"'), 'script accent token missing');
    assert.ok(css.includes('.home-head h1 { font-family: var(--font-display);'), 'home headline is not in the display face');
    assert.ok(css.includes('.home-date { font-family: var(--font-script);'), 'home date line is not in the script accent');
    assert.ok(!css.includes('font-mono'), 'second font family still in the stylesheet');
    assert.ok(!html.includes('IBM+Plex+Sans'), 'IBM Plex Sans still loaded');
    assert.ok(!html.includes('JetBrains+Mono'), 'JetBrains Mono still loaded');
    assert.ok(!html.includes('family=Inter'), 'Inter still loaded');
  });

  it('self-hosts the display faces from @fontsource, with Google Fonts kept as the fallback', () => {
    assert.ok(html.includes('node_modules/@fontsource/newsreader/500.css'), 'Newsreader @fontsource link missing');
    assert.ok(html.includes('node_modules/@fontsource/great-vibes/400.css'), 'Great Vibes @fontsource link missing');
    assert.ok(html.includes('family=Newsreader'), 'Google Fonts fallback for Newsreader missing');
    assert.ok(html.includes('family=Great+Vibes'), 'Google Fonts fallback for Great Vibes missing');
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
    assert.ok(pkg.dependencies['@fontsource/newsreader'], '@fontsource/newsreader missing from package.json');
    assert.ok(pkg.dependencies['@fontsource/great-vibes'], '@fontsource/great-vibes missing from package.json');
  });

  it('gives the status tape a readable text colour in both themes', () => {
    assert.ok(css.includes('--tape-text:'), 'tape text colour missing');
    assert.ok(css.includes('color: var(--tape-text);'), 'tape label does not use the tape text colour');
    assert.ok(css.includes('--tape-text: var(--accent-text);'), 'active tape label is not on the accent text colour');
  });

  it('does not strike through a done task title', () => {
    assert.ok(!css.includes('text-decoration: line-through'), 'done task title still struck through');
  });

  it('shows only the step args that add something the label does not already say', () => {
    const appJs = fs.readFileSync(path.join(ROOT, 'src/app.js'), 'utf8');
    assert.ok(appJs.includes('stepArgsExtra'), 'trace args filter missing');
    assert.ok(appJs.includes('STEP_ARG_PRIMARY'), 'primary arg map missing');
  });

  it('shows the murk map sheet on Home, drawn in code', () => {
    assert.ok(css.includes('.map-scene'), 'map scene style missing');
    assert.ok(css.includes('.scene-route'), 'scene route style missing');
    assert.ok(css.includes('@keyframes scene-route-draw'), 'scene route draw missing');
    const appJs = fs.readFileSync(path.join(ROOT, 'src/app.js'), 'utf8');
    assert.ok(appJs.includes("className = 'map-scene'"), 'home never renders the map scene');
    assert.ok(appJs.includes('scene-route'), 'scene route missing from the home render');
  });

  it('gives the pond water and a moonlight drift that settles, never a loop', () => {
    const appJs = fs.readFileSync(path.join(ROOT, 'src/app.js'), 'utf8');
    assert.ok(appJs.includes('pond-water'), 'pond water gradient missing');
    assert.ok(css.includes('@keyframes pond-drift'), 'pond drift missing');
    assert.ok(css.includes('.pond-shimmer'), 'pond shimmer missing');
    assert.ok(!/pond-drift[^}]*infinite/.test(css), 'pond drift loops');
    assert.ok(appJs.includes('pond-shimmer'), 'pond shimmer missing from the home render');
    assert.ok(appJs.includes('pointermove'), 'pond shimmer has no pointer driver');
    assert.ok(appJs.includes('prefers-reduced-motion: reduce'), 'pond shimmer ignores reduced motion');
  });

  it('gives the pond a softened rim, a visible moonlight settle in both themes, and ripples that settle once', () => {
    const appJs = fs.readFileSync(path.join(ROOT, 'src/app.js'), 'utf8');
    assert.ok(appJs.includes('pond-soft'), 'pond edge softening filter missing');
    assert.ok(appJs.includes('feGaussianBlur'), 'pond edge blur missing');
    assert.ok(appJs.includes('pond-ripples'), 'ripple rings missing from the home render');
    assert.ok(css.includes('@keyframes pond-ripple'), 'ripple settle missing');
    assert.ok(!/pond-ripple[^}]*infinite/.test(css), 'ripple settle loops');
    assert.ok(css.includes('--pond-light-settled: 0.12;'), 'dark moonlight settle missing');
    assert.ok(css.includes('--pond-light-settled: 0.16;'), 'light moonlight settle missing');
    assert.ok(css.includes('opacity: var(--pond-light-settled);'), 'pond drift does not settle at the theme strength');
    assert.ok(css.includes('--lily: #f5f2e8;'), 'lily color token missing');
    assert.ok(appJs.includes('fill="var(--lily)"'), 'lily does not use its own color, so it turns dark in the light theme');
  });

  it('draws the compass rose with a khaki north tick and reeds at the far bank', () => {
    const appJs = fs.readFileSync(path.join(ROOT, 'src/app.js'), 'utf8');
    assert.ok(appJs.includes('M96 24v12'), 'compass north tick missing');
    assert.ok(appJs.includes('stroke="var(--accent)" stroke-width="1.5"'), 'north tick is not khaki');
    assert.ok(appJs.includes('M694 150v-30'), 'reeds missing from the home render');
  });

  it('says the key state in plain words', () => {
    assert.ok(html.includes('No key set yet'), 'plain key state missing from the page');
    assert.ok(!html.includes('No API key set'), 'jargon key state still in the page');
    const appJs = fs.readFileSync(path.join(ROOT, 'src/app.js'), 'utf8');
    assert.ok(appJs.includes('No key set yet'), 'plain key state missing from the app');
    assert.ok(!appJs.includes('No API key set'), 'jargon key state still in the app');
  });

  it('screenshots the pond in the light theme too', () => {
    const shots = fs.readFileSync(path.join(ROOT, 'scripts/shots.mjs'), 'utf8');
    assert.ok(shots.includes('desktop-light-home.png'), 'light home shot missing from the screenshot script');
  });

  it('draws the faint map grid on the canvas', () => {
    assert.ok(css.includes('background-size: 160px 160px, 160px 160px, 32px 32px, 32px 32px;'));
  });

  it('gives plan cards a status tape with a status word', () => {
    assert.ok(css.includes('.plan-status--active'), 'active tape class missing');
    assert.ok(css.includes('.plan-status--done'), 'done tape class missing');
    assert.ok(css.includes('.plan-status--failed'), 'failed tape class missing');
    assert.ok(css.includes('.plan-status--waiting'), 'waiting tape class missing');
    assert.ok(css.includes('.plan-tape-label'), 'tape label class missing');
    assert.ok(css.includes('.plan-item::before'), 'tape strip missing');
    assert.ok(css.includes('background: var(--tape);'), 'tape strip color missing');
    assert.ok(fs.readFileSync(path.join(ROOT, 'src/app.js'), 'utf8').includes('planStatus(plan)'), 'plan status helper missing');
  });

  it('draws the route line down the plan steps', () => {
    assert.ok(css.includes('.plan-steps::before'), 'route line missing');
    assert.ok(css.includes('@keyframes route-draw'), 'route draw animation missing');
    assert.ok(css.includes('transform: scaleY(0);'), 'route line does not start drawn from the top');
    assert.ok(css.includes('transform-origin: top;'), 'route line origin is not the top');
    assert.ok(css.includes('.plan-step-dot'), 'current position marker missing');
  });

  it('slides plan cards in once when they load', () => {
    assert.ok(css.includes('.plan-card-enter'), 'plan card entrance class missing');
    assert.ok(css.includes('.plan-item-enter'), 'rail plan entrance class missing');
    assert.ok(css.includes('@keyframes plan-in'), 'plan entrance animation missing');
    const appJs = fs.readFileSync(path.join(ROOT, 'src/app.js'), 'utf8');
    assert.ok(appJs.includes("classList.add('plan-card-enter')"), 'plan card never gets its entrance class');
    assert.ok(appJs.includes("classList.remove('plan-card-enter')"), 'step updates replay the entrance');
    assert.ok(appJs.includes('seenPlanIds'), 'rail plans replay the entrance on every render');
  });

  it('fades reminders in as quiet notes', () => {
    assert.ok(css.includes('.reminder-enter'), 'reminder entrance class missing');
    assert.ok(css.includes('@keyframes note-in'), 'reminder fade animation missing');
    assert.ok(fs.readFileSync(path.join(ROOT, 'src/app.js'), 'utf8').includes('seenReminderIds'), 'reminders replay the fade on every render');
  });

  it('fades the views back in after a restore', () => {
    assert.ok(css.includes('.view-fade'), 'restore fade class missing');
    assert.ok(css.includes('@keyframes view-fade'), 'restore fade animation missing');
    assert.ok(fs.readFileSync(path.join(ROOT, 'src/app.js'), 'utf8').includes("classList.add('view-fade')"), 'restore never fades the views');
  });

  it('keeps motion on one duration palette (motion-design)', () => {
    assert.ok(css.includes('--dur-quick: 150ms;'), 'quick duration token missing');
    assert.ok(css.includes('--dur-standard: 300ms;'), 'standard duration token missing');
    assert.ok(css.includes('--dur-slow: 400ms;'), 'slow duration token missing');
    assert.ok(css.includes('animation: route-draw var(--dur-slow) var(--ease-out) 100ms forwards;'), 'route draw is not on the slow token with its 100ms delay');
    assert.ok(css.includes('animation: plan-in var(--dur-standard) var(--ease-out);'), 'plan entrance is not on the standard token');
  });

  it('tiers reduced motion instead of nuking it (accessible-animation)', () => {
    const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
    assert.ok(reduced.includes('.typing span, .plan-step-dot { animation: none !important; }'), 'looping live dots keep pulsing under reduced motion');
    assert.ok(reduced.includes(".reminder-enter, .view-fade { animation-duration: 150ms !important; }"), 'opacity-only fades do not survive reduced motion');
  });

  it('shows skeleton rows while plans load', () => {
    assert.ok(html.includes('plan-skeleton'), 'plan skeleton rows missing');
    assert.ok(css.includes('.plan-skeleton-bar'), 'skeleton bar style missing');
  });

  it('calls the task list tasks, not missions', () => {
    assert.ok(!html.includes('Missions'), 'Missions heading still in the page');
    assert.ok(html.includes('aria-label="Tasks"'), 'Tasks section missing');
    assert.ok(!/open mission/i.test(fs.readFileSync(path.join(ROOT, 'src/app.js'), 'utf8')), 'open mission copy still in the app');
  });

  it('uses the map-room theme colors on both themes', () => {
    const appJs = fs.readFileSync(path.join(ROOT, 'src/app.js'), 'utf8');
    assert.ok(appJs.includes("'#0e1512'"), 'dark theme-color missing');
    assert.ok(appJs.includes("'#f1efe4'"), 'light theme-color missing');
    assert.ok(html.includes('content="#0e1512"'), 'dark theme-color meta missing');
  });

  it('frames the hero as one sheet with the pond edge to edge', () => {
    const appJs = fs.readFileSync(path.join(ROOT, 'src/app.js'), 'utf8');
    assert.ok(appJs.includes("className = 'hero-sheet'") || appJs.includes("el('section', 'hero-sheet')"), 'hero sheet missing from the home render');
    assert.ok(css.includes('.hero-sheet {'), 'hero sheet style missing');
    assert.ok(css.includes('.hero-sheet .map-scene { border: 0; border-radius: 0; margin: 0; }'), 'pond does not run edge to edge in the hero sheet');
    assert.ok(css.includes('.home-eyebrow {'), 'hero eyebrow style missing');
    assert.ok(css.includes('clamp(44px, 6vw, 64px)'), 'hero headline is not fluid');
  });

  it('shows the four counts as a readout strip with tracked labels', () => {
    const appJs = fs.readFileSync(path.join(ROOT, 'src/app.js'), 'utf8');
    assert.ok(appJs.includes('stat-label'), 'readout label missing from the home render');
    assert.ok(css.includes('.stat-row {'), 'readout strip style missing');
    assert.ok(css.includes('grid-template-columns: repeat(4, 1fr);'), 'readout strip is not four across');
    assert.ok(css.includes('.stat-label {'), 'readout label style missing');
    assert.ok(css.includes('text-transform: uppercase;'), 'readout label is not tracked uppercase');
  });

  it('reads Home in pairs on wide screens and one column on phones', () => {
    const appJs = fs.readFileSync(path.join(ROOT, 'src/app.js'), 'utf8');
    assert.ok(appJs.includes("el('div', 'home-pair')"), 'home pairs missing from the render');
    assert.ok(css.includes('@media (min-width: 900px)'), 'pair breakpoint missing');
    assert.ok(css.includes('.home-pair { display: grid; grid-template-columns: 1fr 1fr;'), 'pairs do not sit side by side');
  });

  it('makes buttons pills and cards deep-cornered', () => {
    assert.ok(css.includes('--radius-lg: 28px;'), 'card radius is not 28px');
    assert.ok(css.includes('border-radius: 999px;'), 'no pill radius in the stylesheet');
    assert.ok(css.includes('.btn {'), 'button style missing');
    assert.ok(css.includes('--composer-radius: 28px;'), 'composer radius is not 28px');
  });

  it('gives assistant turns a left rule and a ring mark', () => {
    assert.ok(css.includes('.msg-assistant { border-left: 2px solid var(--border);'), 'assistant rule missing');
    assert.ok(css.includes('.msg-mark {'), 'message mark style missing');
    assert.ok(css.includes('border: 1px solid var(--accent-dim);'), 'ring mark missing');
    assert.ok(css.includes('.msg-user-bubble {'), 'user bubble style missing');
    assert.ok(css.includes('border-radius: 20px 20px 6px 20px;'), 'user bubble has no tail corner');
  });

  it('parts the banks and draws the route across the story stage', () => {
    const appJs = fs.readFileSync(path.join(ROOT, 'src/app.js'), 'utf8');
    assert.ok(appJs.includes('story-bank-left'), 'left bank missing from the home render');
    assert.ok(appJs.includes('story-bank-right'), 'right bank missing from the home render');
    assert.ok(appJs.includes('story-route'), 'drawn route missing from the home render');
    assert.ok(appJs.includes('route-leg'), 'route legs missing from the home render');
    assert.ok(appJs.includes('route-rider'), 'route rider missing from the home render');
    assert.ok(appJs.includes('route-clip-rect'), 'route clip missing from the home render');
    assert.ok(css.includes('.story-bank-left {'), 'bank style missing');
    assert.ok(css.includes('translateX(calc(var(--part) * -100%))'), 'banks do not part on the scroll variable');
    assert.ok(css.includes('.story-route {'), 'route style missing');
    const storyJs = fs.readFileSync(path.join(ROOT, 'src/scrollworld.js'), 'utf8');
    assert.ok(storyJs.includes('bankShift'), 'bank driver missing');
    assert.ok(storyJs.includes('routeFor'), 'route driver missing');
    assert.ok(storyJs.includes('cameraX'), 'camera crane missing');
  });

  it('slides the four things past sideways after the story', () => {
    const appJs = fs.readFileSync(path.join(ROOT, 'src/app.js'), 'utf8');
    assert.ok(appJs.includes("el('section', 'story-reel')"), 'reel missing from the home render');
    assert.ok(appJs.includes('story-reel-track'), 'reel track missing from the home render');
    assert.ok(appJs.includes('story-reel-card'), 'reel cards missing from the home render');
    assert.ok(css.includes('.story-reel { height: 220svh;'), 'reel stage length missing');
    assert.ok(css.includes('.story-reel-pin {'), 'reel pin style missing');
    assert.ok(css.includes('position: sticky;'), 'reel pin does not stick');
    const storyJs = fs.readFileSync(path.join(ROOT, 'src/scrollworld.js'), 'utf8');
    assert.ok(storyJs.includes('reelX'), 'reel driver missing');
    assert.ok(css.includes('.story-reel-static'), 'reel has no static fallback');
  });

  it('closes Home on a plain sheet with the one thing left to do', () => {
    const appJs = fs.readFileSync(path.join(ROOT, 'src/app.js'), 'utf8');
    assert.ok(appJs.includes("el('section', 'home-close')"), 'closing sheet missing from the home render');
    assert.ok(appJs.includes('Atlas is ready when you are.'), 'closing line missing');
    assert.ok(css.includes('.home-close {'), 'closing sheet style missing');
    assert.ok(css.includes('.home-close h2 { font-family: var(--font-display);'), 'closing line is not in the display face');
  });

  it('rests the scroll story in its finished state under reduced motion', () => {
    const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
    assert.ok(reduced.includes('.story-route .route-clip-rect { width: 96px; }'), 'route does not finish under reduced motion');
    assert.ok(reduced.includes('.story-bank { transform: none !important; }'), 'banks do not stand open under reduced motion');
    assert.ok(reduced.includes('.story-reel { height: auto; }'), 'reel does not go static under reduced motion');
  });
});
