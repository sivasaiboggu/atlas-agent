// Atlas generative pond: "Still Water, Drawn Lines".
//
// The hero pond is drawn twice: the SVG scene in app.js keeps the pond
// itself, the lily, the compass, the reeds and the route (the signature
// moment from the look sheet), and this canvas draws the living sheet
// behind it: map contour lines and thin flow lines that bend around
// the pond, plus a moonlight wash that drifts once and settles.
//
// Everything comes from one seed, so the same seed always draws the
// same water. The seed, line count, drift speed and moonlight colour
// are live controls on Home, and the chosen seed ships as the default.
// The canvas is plain 2D, no library: the app has no bundler and the
// page must work from a static host with no network.
//
// Motion rules: the moonlight drifts once over 2400ms and settles,
// the flow lines move almost too slowly to notice, and nothing loops
// loudly. On phones the line count halves. When the pond scrolls off
// screen, or the tab hides, the loop stops. Under reduced motion the
// canvas draws one settled frame and never starts a loop.

// mulberry32: small seeded PRNG, same output for the same seed.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Value noise over a seeded grid, smooth in both axes. Returns a
// function of (x, y) that always answers 0..1 for the same seed.
export function makeNoise2D(seed) {
  const rand = mulberry32(seed);
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  const perm = new Uint8Array(512);
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const fade = (t) => t * t * (3 - 2 * t);
  const val = (ix, iy) => perm[(perm[ix & 255] + iy) & 255] / 255;
  return (x, y) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const a = val(ix, iy);
    const b = val(ix + 1, iy);
    const c = val(ix, iy + 1);
    const d = val(ix + 1, iy + 1);
    const u = fade(fx);
    const v = fade(fy);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

// Moonlight colours: khaki is the house colour; sage and clay are the
// two state colours from the look sheet, offered as quiet alternates.
export const ACCENTS = {
  khaki: { dark: '#c9a227', light: '#6e5710' },
  sage: { dark: '#8fbf8a', light: '#2f6b33' },
  clay: { dark: '#e08070', light: '#a83a2e' },
};
export const ACCENT_NAMES = ['khaki', 'sage', 'clay'];

export const DEFAULT_SEED = 417;
export const DEFAULT_LINES = 90;
export const DEFAULT_SPEED = 1;
export const DEFAULT_ACCENT = 'khaki';

// Phones draw half the lines: the same water, less ink, less work.
export function effectiveLines(width, lines) {
  if (width < 600) return Math.max(20, Math.round(lines / 2));
  return lines;
}

function insidePond(x, y, pond) {
  const dx = (x - pond.cx) / pond.rx;
  const dy = (y - pond.cy) / pond.ry;
  return dx * dx + dy * dy < 1;
}

// Build the scene for a seed. Pure: same seed and options in, same
// scene out. Flow lines are stored as start points; the walk along the
// field happens at draw time so the water can move with time.
export function pondScene(seed, opts = {}) {
  const width = opts.width ?? 720;
  const height = opts.height ?? 240;
  const lines = effectiveLines(width, opts.lines ?? DEFAULT_LINES);
  const rand = mulberry32(seed);
  const noise = makeNoise2D(seed);

  const pond = {
    cx: width * 0.72 + (rand() - 0.5) * 16,
    cy: height * 0.62 + (rand() - 0.5) * 10,
    rx: width * 0.26,
    ry: height * 0.18,
  };

  const contours = [];
  for (let i = 0; i < 4; i++) {
    const yBase = height * (0.16 + i * 0.22) + (rand() - 0.5) * 10;
    const pts = [];
    for (let x = -10; x < width + 10; x += 24) {
      pts.push([x, yBase + (noise(x * 0.004, i * 7.3 + 3) - 0.5) * 26]);
    }
    pts.push([width + 10, yBase + (noise((width + 10) * 0.004, i * 7.3 + 3) - 0.5) * 26]);
    contours.push(pts);
  }

  const flowStarts = [];
  for (let i = 0; i < lines; i++) {
    let x = rand() * width;
    let y = rand() * height;
    if (insidePond(x, y, pond)) {
      // Start outside the water: push the point out along its radius.
      const dx = (x - pond.cx) / pond.rx;
      const dy = (y - pond.cy) / pond.ry;
      const len = Math.hypot(dx, dy) || 1;
      x = pond.cx + (dx / len) * pond.rx * 1.15;
      y = pond.cy + (dy / len) * pond.ry * 1.15;
    }
    flowStarts.push([x, y]);
  }

  return {
    seed,
    width,
    height,
    lines,
    pond,
    contours,
    flowStarts,
    moon: { cx: pond.cx, cy: pond.cy, rx: pond.rx * 1.08, ry: pond.ry * 1.08 },
  };
}

// Walk one flow line through the field. The field points east with a
// slow wobble; a line that reaches the pond bends around it instead of
// crossing the water. `t` is seconds, so the walk drifts with time.
export function flowLinePoints(scene, start, t, noise) {
  const pts = [[start[0], start[1]]];
  let [x, y] = start;
  let angle = 0;
  for (let s = 0; s < 26; s++) {
    const n = noise(x * 0.005 + t * 0.02, y * 0.005);
    angle = (n - 0.5) * 2.2;
    let nx = x + Math.cos(angle) * 8;
    let ny = y + Math.sin(angle) * 8;
    if (insidePond(nx, ny, scene.pond)) {
      // Bend around the water: turn the step sideways.
      const nx2 = x + Math.cos(angle + Math.PI / 2) * 8;
      const ny2 = y + Math.sin(angle + Math.PI / 2) * 8;
      if (!insidePond(nx2, ny2, scene.pond)) {
        nx = nx2;
        ny = ny2;
      } else {
        nx = x + Math.cos(angle - Math.PI / 2) * 8;
        ny = y + Math.sin(angle - Math.PI / 2) * 8;
      }
    }
    x = nx;
    y = ny;
    if (x < -20 || x > scene.width + 20 || y < -20 || y > scene.height + 20) break;
    pts.push([x, y]);
  }
  return pts;
}

// Draw one frame. `anim` carries the moonlight drift progress (0..1),
// the pointer shimmer offset, and the elapsed seconds for the flow.
export function drawPond(ctx, scene, palette, anim) {
  const { width, height } = scene;
  ctx.clearRect(0, 0, width, height);

  // Map contours: faint hairlines across the sheet.
  ctx.lineWidth = 1;
  const contourAlpha = [0.5, 0.38, 0.3, 0.34];
  scene.contours.forEach((pts, i) => {
    ctx.strokeStyle = palette.border;
    ctx.globalAlpha = contourAlpha[i] ?? 0.3;
    ctx.beginPath();
    pts.forEach(([x, y], j) => (j === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
  });
  ctx.globalAlpha = 1;

  // Moonlight wash behind the pond: drifts once, then settles.
  const easeOut = 1 - Math.pow(1 - anim.drift, 3);
  const settled = palette.moonSettled;
  const driftX = -16 * (1 - easeOut);
  const driftY = 4 * (1 - easeOut);
  ctx.fillStyle = palette.accent;
  ctx.globalAlpha = Math.max(0, settled * easeOut);
  ctx.beginPath();
  ctx.ellipse(scene.moon.cx + driftX, scene.moon.cy + driftY, scene.moon.rx, scene.moon.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  // Pointer shimmer: a thin glint that follows the pointer a little.
  if (anim.shimmer && anim.shimmer.opacity > 0) {
    ctx.globalAlpha = anim.shimmer.opacity;
    ctx.beginPath();
    ctx.ellipse(
      scene.moon.cx + anim.shimmer.dx,
      scene.moon.cy + anim.shimmer.dy,
      scene.moon.rx * 0.78,
      scene.moon.ry * 0.78,
      0, 0, Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Flow lines: thin current lines over the sheet.
  const noise = scene._noise || (scene._noise = makeNoise2D(scene.seed));
  ctx.lineWidth = 1;
  ctx.strokeStyle = palette.accent;
  for (let i = 0; i < scene.flowStarts.length; i++) {
    const pts = flowLinePoints(scene, scene.flowStarts[i], anim.time, noise);
    if (pts.length < 3) continue;
    ctx.globalAlpha = 0.08 + (i % 5) * 0.012;
    ctx.beginPath();
    pts.forEach(([x, y], j) => (j === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// Mount the canvas into the hero figure. Returns a handle with
// setParams, the running flag for checks, and destroy.
export function mountPond(canvas, figure, opts = {}) {
  const reduceMotion = typeof window !== 'undefined'
    && window.matchMedia
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state = {
    seed: opts.seed ?? DEFAULT_SEED,
    lines: opts.lines ?? DEFAULT_LINES,
    speed: opts.speed ?? DEFAULT_SPEED,
    accent: opts.accent ?? DEFAULT_ACCENT,
    running: false,
    visible: true,
  };
  const ctx = canvas.getContext('2d');
  if (!ctx) return { ...state, destroy() {}, setParams() {} };

  let scene = null;
  let raf = 0;
  let startMs = 0;
  let lastTime = 0;
  let shimmer = { dx: 0, dy: 0, opacity: 0 };
  let destroyed = false;

  const theme = () => document.documentElement.getAttribute('data-theme') || 'dark';
  const palette = () => {
    const dark = theme() !== 'light';
    const accent = ACCENTS[state.accent] || ACCENTS.khaki;
    return {
      border: dark ? '#26332a' : '#cfcdb6',
      accent: dark ? accent.dark : accent.light,
      moonSettled: dark ? 0.12 : 0.16,
    };
  };

  function size() {
    const rect = figure.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 600 ? 1.5 : 2);
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scene = pondScene(state.seed, { width: w, height: h, lines: state.lines });
    state.effectiveLines = scene.lines;
  }

  function draw(timeSec) {
    if (!scene) return;
    const drift = reduceMotion ? 1 : Math.min(1, timeSec / 2.4);
    drawPond(ctx, scene, palette(), { drift, shimmer, time: timeSec * state.speed });
  }

  function frame(nowMs) {
    if (destroyed) return;
    if (!startMs) startMs = nowMs;
    const timeSec = (nowMs - startMs) / 1000;
    lastTime = timeSec;
    draw(timeSec);
    // The drift settles at 2.4s and the flow barely moves; keep the
    // loop only while the pond is on screen and the tab is visible.
    if (state.visible && !document.hidden) {
      state.running = true;
      raf = requestAnimationFrame(frame);
    } else {
      state.running = false;
    }
  }

  function start() {
    if (reduceMotion) {
      lastTime = 3;
      draw(3);
      return;
    }
    if (state.running) return;
    startMs = 0;
    state.running = true;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    state.running = false;
    cancelAnimationFrame(raf);
  }

  const onVisibility = () => {
    if (document.hidden) stop();
    else if (state.visible) start();
  };

  const observer = ('IntersectionObserver' in window)
    ? new IntersectionObserver((entries) => {
      state.visible = entries[0]?.isIntersecting ?? true;
      if (state.visible && !document.hidden) start();
      else stop();
    }, { threshold: 0 })
    : null;
  if (observer) observer.observe(figure);

  const onPointer = (ev) => {
    if (reduceMotion) return;
    const r = figure.getBoundingClientRect();
    shimmer = {
      dx: ((ev.clientX - r.left) / r.width - 0.5) * 16,
      dy: ((ev.clientY - r.top) / r.height - 0.5) * 8,
      opacity: 0.06,
    };
  };
  const onLeave = () => { shimmer = { dx: 0, dy: 0, opacity: 0 }; };
  figure.addEventListener('pointermove', onPointer);
  figure.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', onVisibility);

  const themeObserver = ('MutationObserver' in window)
    ? new MutationObserver(() => draw(lastTime))
    : null;
  if (themeObserver) themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  const onResize = () => {
    size();
    draw(lastTime);
  };
  window.addEventListener('resize', onResize);

  size();
  start();

  return {
    state,
    setParams(next) {
      Object.assign(state, next);
      size();
      startMs = 0;
      if (reduceMotion) { lastTime = 3; draw(3); }
      else if (!state.running) start();
    },
    destroy() {
      destroyed = true;
      stop();
      if (observer) observer.disconnect();
      if (themeObserver) themeObserver.disconnect();
      figure.removeEventListener('pointermove', onPointer);
      figure.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
    },
  };
}
