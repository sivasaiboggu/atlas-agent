// Wave 8 verification: pond + scroll story in a real headless Chrome.
// Checks the four step-5 fixes (fewer lines + pause off-screen on
// phones, no spin on the calm chapter, reduce-motion, every section at
// mobile/tablet/desktop), the pond controls, the rework beats (hero
// sheet, banks parting, route drawing itself, reel travelling, closing
// sheet), and console errors, and screenshots each story chapter.
// Run: node scripts/wave8-check.mjs
// Writes: docs/redesign/wave8/screenshots/rework-after/story-*.png
// and a JSON report to stdout.
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + '/..';
const OUT_DIR = path.join(ROOT, 'docs/redesign/wave8/screenshots/rework-after');
const CHROME = '/opt/meta-chromium/chrome';
const DEBUG_PORT = 9229;

function chromeArgs(debugPort, firstUrl) {
  // Hatch Chrome needs a WebGL domain policy just to start. Use the
  // system all-origins policy so WebGL works on local pages too: an
  // example.com-only policy blocks WebGL on file:// pages entirely.
  const systemPolicy = '/var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt';
  let policyFile = systemPolicy;
  let policy = null;
  try { policy = fs.readFileSync(systemPolicy); } catch (err) { policy = null; }
  if (!policy) {
    policy = Buffer.from('hatch-webgl-allowed-domains-v1\nexample.com\n');
    policyFile = path.join(os.tmpdir(), 'atlas-agent-webgl-policy.txt');
    fs.writeFileSync(policyFile, policy);
  }
  const sha = createHash('sha256').update(policy).digest('hex');
  return [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--enable-unsafe-swiftshader',
    '--allow-file-access-from-files',
    `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-agent-chrome-'))}`,
    `--hatch-webgl-allowed-domains-file=${policyFile}`,
    `--hatch-webgl-allowed-domains-sha256=${sha}`,
    `--remote-debugging-port=${debugPort}`,
    '--remote-debugging-address=127.0.0.1',
    '--window-size=1440,900',
    firstUrl,
  ];
}

const pageUrl = (page) => `file://${ROOT}/${page}`;

const SAMPLE_STATE = {
  version: 1,
  settings: { apiKey: '', model: 'gemini-3.8-flash', theme: 'dark' },
  conversations: [{
    id: 'sample-chat', title: 'Sample chat: weather', createdAt: 1795392000000, updatedAt: 1795392000000,
    messages: [
      { role: 'user', text: "What's the weather in Hyderabad today?", usage: null, error: null, trace: null, ts: 1795392000000 },
      { role: 'assistant', text: 'Hyderabad is **31°C and partly cloudy** right now.', usage: { prompt: 42, candidates: 38, total: 80 }, error: null, planId: 'plan-1', plan: 'I will check the current weather for Hyderabad.', trace: [{ name: 'get_weather', args: { place: 'Hyderabad' }, result: { ok: true, summary: 'Hyderabad: Partly cloudy, 31°C.', data: {} } }], ts: 1795392001000 },
    ],
  }],
  activeId: 'sample-chat',
};
const SAMPLE_TASKS = [
  { id: 'task-1', title: 'Reply to the RustLabs mail', done: false, createdAt: 1763855900000 },
  { id: 'task-2', title: 'Finish the insiderOne skill checks', done: false, createdAt: 1763855950000 },
  { id: 'task-3', title: 'Send the morning job applications', done: true, createdAt: 1763855800000 },
];
const SAMPLE_NOTES = [
  { id: 'note-1', title: 'RustLabs', text: 'Remote AI Security Engineer, $20/hr.', createdAt: 1763855900000 },
  { id: 'note-2', title: 'Neon rotation', text: 'Reset the SecureFlow Neon database password.', createdAt: 1763855850000 },
];
const SAMPLE_REMINDERS = [
  { id: 'rem-1', what: 'Reply to the RustLabs mail', at: Date.now() + 3 * 3600000, createdAt: 1763855900000, fired: false },
];
const SAMPLE_PLANS = [
  { id: 'plan-1', title: "What's the weather in Hyderabad today?", chatId: 'sample-chat', msgIndex: 1, createdAt: 1795392001000, steps: [{ id: 's1', label: 'Check the weather in Hyderabad', tool: 'get_weather', status: 'done' }] },
];

class Cdp {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.events = [];
    this.errors = [];
    this.ready = new Promise((resolve, reject) => {
      this.ws.onopen = resolve;
      this.ws.onerror = reject;
    });
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
        if (msg.method === 'Runtime.exceptionThrown') {
          this.errors.push(msg.params.exceptionDetails?.exception?.description || JSON.stringify(msg.params.exceptionDetails));
        }
        if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
          this.errors.push(msg.params.args.map((a) => a.value ?? a.description ?? '').join(' '));
        }
      }
    };
  }
  async call(method, params = {}) {
    await this.ready;
    const id = this.nextId++;
    const done = new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
    this.ws.send(JSON.stringify({ id, method, params }));
    return done;
  }
  async waitForEvent(method, timeoutMs = 30000) {
    const start = Date.now();
    for (;;) {
      const i = this.events.findIndex((e) => e.method === method);
      if (i >= 0) return this.events.splice(i, 1)[0];
      if (Date.now() - start > timeoutMs) throw new Error(`timed out waiting for ${method}`);
      await delay(100);
    }
  }
  async evaluate(expression) {
    const res = await this.call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (res.exceptionDetails) throw new Error(JSON.stringify(res.exceptionDetails));
    return res.result?.value;
  }
  close() { try { this.ws.close(); } catch (err) { /* already closed */ } }
}

const report = { checks: {}, shots: [] };
function check(name, ok, detail = '') {
  report.checks[name] = { ok: !!ok, detail: String(detail) };
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` (${detail})` : ''}`);
}

async function seedAndLoad(cdp, theme = 'dark') {
  await cdp.call('Page.navigate', { url: pageUrl('index.html?view=home') });
  await cdp.waitForEvent('Page.loadEventFired');
  await delay(600);
  const seedState = { ...SAMPLE_STATE, settings: { ...SAMPLE_STATE.settings, theme } };
  await cdp.evaluate(`localStorage.setItem('atlas-agent:v1', ${JSON.stringify(JSON.stringify(seedState))})`);
  await cdp.evaluate(`localStorage.setItem('atlas-agent:tasks:v1', ${JSON.stringify(JSON.stringify(SAMPLE_TASKS))})`);
  await cdp.evaluate(`localStorage.setItem('atlas-agent:notes:v1', ${JSON.stringify(JSON.stringify(SAMPLE_NOTES))})`);
  await cdp.evaluate(`localStorage.setItem('atlas-agent:reminders:v1', ${JSON.stringify(JSON.stringify(SAMPLE_REMINDERS))})`);
  await cdp.evaluate(`localStorage.setItem('atlas-agent:plans:v1', ${JSON.stringify(JSON.stringify(SAMPLE_PLANS))})`);
  await cdp.call('Page.navigate', { url: pageUrl('index.html?view=home') });
  await cdp.waitForEvent('Page.loadEventFired');
  await delay(3000);
}

// The story mounts after a slow software-WebGL start, so wait for its
// handle instead of trusting the fixed delay above: a fixed sleep
// flakes when the machine is busy.
async function waitForStory(cdp, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const ready = await cdp.evaluate(`!!window.__atlasWave8?.story`);
    if (ready) return true;
    await delay(500);
  }
  return false;
}

async function shot(cdp, name) {
  const { data } = await cdp.call('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(OUT_DIR, name), Buffer.from(data, 'base64'));
  report.shots.push(name);
  console.log('wrote', name);
}

async function setWidth(cdp, width, height = 900) {
  await cdp.call('Emulation.setDeviceMetricsOverride', {
    width, height, deviceScaleFactor: 1, mobile: width < 600,
  });
  await delay(800);
}

async function overflow(cdp) {
  return cdp.evaluate(`JSON.stringify({ doc: document.documentElement.scrollWidth > document.documentElement.clientWidth, home: (() => { const s = document.querySelector('#homeScroll'); return s.scrollWidth > s.clientWidth; })() })`);
}

async function scrollChapterIntoView(cdp, i) {
  await cdp.evaluate(`(() => {
    const sc = document.querySelector('#homeScroll');
    const chapters = [...document.querySelectorAll('.story-chapter')];
    const r = chapters[${i}].getBoundingClientRect();
    const sr = sc.getBoundingClientRect();
    sc.scrollTop += (r.top + r.height / 2) - (sr.top + sr.height / 2);
    return true;
  })()`);
  await delay(1500);
}

async function scrollReelIntoView(cdp, frac) {
  await cdp.evaluate(`(() => {
    const sc = document.querySelector('#homeScroll');
    const reel = document.querySelector('.story-reel');
    const r = reel.getBoundingClientRect();
    const sr = sc.getBoundingClientRect();
    sc.scrollTop += (r.top + r.height * ${frac}) - (sr.top + sr.height / 2);
    return true;
  })()`);
  await delay(1200);
}

async function scrollCloseIntoView(cdp) {
  await cdp.evaluate(`(() => {
    const sc = document.querySelector('#homeScroll');
    const close = document.querySelector('.home-close');
    const r = close.getBoundingClientRect();
    const sr = sc.getBoundingClientRect();
    sc.scrollTop += (r.top + r.height / 2) - (sr.top + sr.height / 2);
    return true;
  })()`);
  await delay(1200);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const chrome = spawn(CHROME, chromeArgs(DEBUG_PORT, pageUrl('index.html?view=home')));
  try {
    let wsUrl = null;
    for (let i = 0; i < 50; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/list`);
        const targets = await res.json();
        const page = targets.find((t) => t.type === 'page');
        if (page) { wsUrl = page.webSocketDebuggerUrl; break; }
      } catch (err) { /* not up yet */ }
      await delay(200);
    }
    if (!wsUrl) throw new Error('Chrome DevTools did not come up');
    const cdp = new Cdp(wsUrl);
    await cdp.call('Page.enable');
    await cdp.call('Runtime.enable');

    // --- desktop 1440 ---
    await setWidth(cdp, 1440, 900);
    await seedAndLoad(cdp, 'dark');
    check('pond canvas mounted', await cdp.evaluate(`!!document.querySelector('.pond-canvas')`));
    check('pond running on screen', await cdp.evaluate(`window.__atlasWave8?.pond?.state?.running === true`));
    check('pond seed default 417', await cdp.evaluate(`window.__atlasWave8?.pond?.state?.seed === 417`));
    check('story section mounted', await cdp.evaluate(`!!document.querySelector('#howAtlasWorks')`));
    check('story has 4 chapters', await cdp.evaluate(`document.querySelectorAll('.story-chapter').length === 4`));
    check('hero sheet mounted', await cdp.evaluate(`!!document.querySelector('.hero-sheet .map-scene')`));
    check('reel has 4 cards', await cdp.evaluate(`document.querySelectorAll('.story-reel-card').length === 4`));
    check('closing sheet present', await cdp.evaluate(`!!document.querySelector('.home-close')`));
    const storyReady = await waitForStory(cdp);
    const storyState = await cdp.evaluate(`JSON.stringify(window.__atlasWave8?.story?.state || {})`);
    check('story WebGL live', storyReady && storyState.includes('"webgl":true'), storyState);
    check('no overflow at 1440', (await overflow(cdp)).includes('"doc":false'));

    // Pond controls: open them, change the seed, see the label follow.
    await cdp.evaluate(`document.querySelector('.pond-controls').open = true`);
    await delay(400);
    const seedBefore = await cdp.evaluate(`document.querySelector('.pond-seed-label').textContent`);
    await cdp.evaluate(`document.querySelector('[data-seed-random]').click()`);
    await delay(600);
    const seedAfter = await cdp.evaluate(`document.querySelector('.pond-seed-label').textContent`);
    check('pond random seed changes the label', seedBefore !== seedAfter, `${seedBefore} -> ${seedAfter}`);
    await shot(cdp, 'story-pond-controls.png');
    await cdp.evaluate(`document.querySelector('.pond-controls').open = false`);

    // Fix 1: pond pauses when it scrolls off screen.
    await scrollChapterIntoView(cdp, 2);
    await delay(800);
    check('pond paused off screen', await cdp.evaluate(`window.__atlasWave8?.pond?.state?.running === false`));

    // Story chapters at desktop: screenshot each, check the active
    // chapter and the spin easing to zero on the calm last chapter.
    for (let i = 0; i < 4; i++) {
      await scrollChapterIntoView(cdp, i);
      const active = await cdp.evaluate(`[...document.querySelectorAll('.story-chapter')].findIndex((c) => c.classList.contains('in'))`);
      const spin = await cdp.evaluate(`window.__atlasWave8?.story?.state?.spin`);
      check(`desktop chapter ${i + 1} active`, active === i, `active=${active} spin=${spin}`);
      await shot(cdp, `story-desktop-ch${i + 1}.png`);
    }
    const lastSpin = await cdp.evaluate(`window.__atlasWave8?.story?.state?.spin`);
    check('no spin on calm last chapter', lastSpin === 0, `spin=${lastSpin}`);

    // Rework beats: the banks part, the route draws itself, the reel
    // travels, and the page closes on the plain sheet.
    const part = await cdp.evaluate(`parseFloat(document.querySelector('.story-stage').style.getPropertyValue('--part') || '0')`);
    check('banks part by the last chapter', part > 0.5, `part=${part}`);
    const clipW = await cdp.evaluate(`parseFloat(document.querySelector('.route-clip-rect').getAttribute('width') || '0')`);
    check('route draws across the chapters', clipW > 88, `clip width=${clipW}`);
    await scrollReelIntoView(cdp, 0.3);
    const reelEarly = await cdp.evaluate(`document.querySelector('.story-reel-track').style.transform`);
    await scrollReelIntoView(cdp, 0.9);
    const reelLate = await cdp.evaluate(`document.querySelector('.story-reel-track').style.transform`);
    check('reel track travels on scroll', reelEarly !== reelLate, `${reelEarly} -> ${reelLate}`);
    await shot(cdp, 'story-desktop-reel.png');
    await scrollCloseIntoView(cdp);
    await shot(cdp, 'story-desktop-close.png');

    // --- tablet 768 ---
    await setWidth(cdp, 768, 1024);
    await seedAndLoad(cdp, 'dark');
    await waitForStory(cdp);
    check('no overflow at 768', (await overflow(cdp)).includes('"doc":false'));
    await scrollChapterIntoView(cdp, 1);
    await shot(cdp, 'story-tablet-ch2.png');

    // --- mobile 390 ---
    await setWidth(cdp, 390, 844);
    await seedAndLoad(cdp, 'dark');
    await waitForStory(cdp);
    check('no overflow at 390', (await overflow(cdp)).includes('"doc":false'));
    const phoneLines = await cdp.evaluate(`window.__atlasWave8?.pond?.state?.effectiveLines`);
    check('phone draws half the lines', phoneLines === 45, `lines=${phoneLines}`);
    await scrollChapterIntoView(cdp, 0);
    await shot(cdp, 'story-mobile-ch1.png');
    await scrollChapterIntoView(cdp, 3);
    await shot(cdp, 'story-mobile-ch4.png');
    check('mobile chapter 4 active', await cdp.evaluate(`[...document.querySelectorAll('.story-chapter')].findIndex((c) => c.classList.contains('in')) === 3`));
    await scrollReelIntoView(cdp, 0.6);
    await shot(cdp, 'story-mobile-reel.png');

    // --- light theme hero ---
    await setWidth(cdp, 1440, 900);
    await seedAndLoad(cdp, 'light');
    await shot(cdp, 'story-light-hero.png');

    // --- reduced motion ---
    await cdp.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await seedAndLoad(cdp, 'dark');
    await waitForStory(cdp);
    check('reduced motion: pond never loops', await cdp.evaluate(`window.__atlasWave8?.pond?.state?.running === false`));
    const rmStory = await cdp.evaluate(`JSON.stringify(window.__atlasWave8?.story?.state || {})`);
    check('reduced motion: story still', rmStory.includes('"mode":"still"'), rmStory);
    check('reduced motion: all chapters visible', await cdp.evaluate(`document.querySelectorAll('.story-chapter.in').length === 4`));
    check('reduced motion: route fully drawn', await cdp.evaluate(`parseFloat(document.querySelector('.route-clip-rect').getAttribute('width') || '0') === 96`));
    check('reduced motion: banks open', await cdp.evaluate(`parseFloat(document.querySelector('.story-stage').style.getPropertyValue('--part') || '0') === 1`));
    await shot(cdp, 'story-reduced-motion.png');
    await cdp.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });

    check('no console errors', cdp.errors.length === 0, cdp.errors.slice(0, 3).join(' | '));
    cdp.close();
  } finally {
    chrome.kill('SIGTERM');
  }
  const failed = Object.values(report.checks).filter((c) => !c.ok).length;
  console.log(`\nwave8-check: ${Object.keys(report.checks).length - failed}/${Object.keys(report.checks).length} checks passed`);
  if (failed) process.exitCode = 1;
}

main().catch((err) => { console.error(err); process.exit(1); });
