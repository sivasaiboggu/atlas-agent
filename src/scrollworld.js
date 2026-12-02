// Atlas scroll story: one small 3D world that walks through the eight
// tools as the Home page scrolls, in the SELENE shape: the reeds part,
// the camera cranes across the pond, and the khaki route draws itself
// across the four things Atlas does, one leg per chapter, with a dot
// riding the line. After the chapters, a reel of the same four slides
// past sideways, and the page closes on a plain sheet.
//
// The world is a single orb, lit like moonlight, that takes a new shape
// for each of the four things Atlas does: a globe for looking things up,
// a ring for knowing the day, a flat pond disc for keeping things, and a
// still crystal for writing. The orb breathes slowly the whole way and
// its spin eases to nothing on the last, calm chapter. The camera
// drifts sideways and rises as the chapters pass, so the scroll cranes
// across the water instead of sitting still. The matching words arrive
// with each shape, driven by GSAP ScrollTrigger scrubbing the Home
// scroll area.
//
// The stack is vendored, not downloaded: Three.js and GSAP live in
// vendor/ and are imported as ES modules, so the page works from a
// static host with no network. If WebGL is missing, or the modules fail
// to load, the section falls back to a still poster and the words stay
// readable in order. Under reduced motion the orb renders one still
// frame and every chapter is shown at once.

// Outer radius of each shape, for the framing check in the tests: the
// orb must fit inside the stage with air around it at every width.
export const SHAPE_RADIUS = {
  sphere: 1.15,
  torus: 1.35,
  disc: 1.25,
  octahedron: 1.15,
};

export const CHAPTERS = [
  {
    id: 'look-it-up',
    eyebrow: 'Web search · Read page',
    title: 'Look it up',
    body: 'Atlas searches the web and reads the page, then answers from what it finds.',
    shape: 'sphere',
    spin: 1,
    cameraZ: 6.4,
    cameraX: 0,
    cameraY: 0,
  },
  {
    id: 'know-the-day',
    eyebrow: 'Weather · Tasks',
    title: 'Know the day',
    body: 'Weather, tasks and reminders, all in one place, checked just now.',
    shape: 'torus',
    spin: 0.7,
    cameraZ: 6.2,
    cameraX: -0.07,
    cameraY: 0.15,
  },
  {
    id: 'keep-it',
    eyebrow: 'Notes · Read file',
    title: 'Keep it',
    body: 'Notes and files stay in this browser, ready when you ask for them.',
    shape: 'disc',
    spin: 0.4,
    cameraZ: 6.0,
    cameraX: -0.14,
    cameraY: 0.35,
  },
  {
    id: 'write-it',
    eyebrow: 'Draft mail · Calculate',
    title: 'Write it',
    body: 'Mail drafts and sums, done and ready for you to send or check.',
    shape: 'octahedron',
    spin: 0,
    cameraZ: 5.8,
    cameraX: -0.2,
    cameraY: 0.55,
  },
];

// Which chapter the scroll progress sits in. Progress 0..1.
export function chapterAt(progress) {
  const p = Math.min(1, Math.max(0, progress));
  return Math.min(CHAPTERS.length - 1, Math.floor(p * CHAPTERS.length));
}

// The world state at a scroll progress: the active chapter, how far
// through it, and the spin and camera lerped across the chapter edge,
// so the orb slows and the camera drifts instead of jumping.
export function morphFor(progress) {
  const p = Math.min(1, Math.max(0, progress));
  const chapter = chapterAt(p);
  const chapterProgress = Math.min(1, p * CHAPTERS.length - chapter);
  const a = CHAPTERS[chapter];
  const b = CHAPTERS[Math.min(CHAPTERS.length - 1, chapter + 1)];
  const t = chapter === CHAPTERS.length - 1 ? 1 : chapterProgress;
  const lerp = (x, y) => x + (y - x) * t;
  return {
    chapter,
    chapterProgress,
    shape: a.shape,
    spin: lerp(a.spin, b.spin),
    cameraZ: lerp(a.cameraZ, b.cameraZ),
    cameraX: lerp(a.cameraX, b.cameraX),
    cameraY: lerp(a.cameraY, b.cameraY),
  };
}

// How far the two banks at the stage edges have parted: 0 closed, 1
// fully open. The reeds part over the first quarter of the story, so
// the water opens as the first chapter arrives.
export function bankShift(progress) {
  const p = Math.min(1, Math.max(0, progress));
  const t = Math.min(1, p / 0.25);
  return t * t * (3 - 2 * t);
}

// The route across the stage, one leg per chapter, drawn in order as
// the chapters arrive. Each leg is 0..1 drawn; the rider sits on the
// active leg at riderT, so the dot and the line always agree.
export function routeFor(progress) {
  const p = Math.min(1, Math.max(0, progress));
  const u = p * CHAPTERS.length;
  const easeOutCubic = (k) => 1 - Math.pow(1 - k, 3);
  const legs = CHAPTERS.map((_, i) => easeOutCubic(Math.min(1, Math.max(0, u - i))));
  const active = Math.min(CHAPTERS.length - 1, Math.floor(u));
  return { legs, active, riderT: Math.min(1, Math.max(0, u - active)) };
}

// The clip edge that reveals the route: the route runs left to right,
// one leg per chapter, so a vertical edge at this x shows exactly the
// drawn part. The edge moves with the same eased fraction as the leg
// it is revealing. Boundaries are the leg endpoints in route units.
export const ROUTE_X = [6, 40, 66, 88, 96];
export function routeClipX(progress) {
  const p = Math.min(1, Math.max(0, progress));
  const u = p * CHAPTERS.length;
  const active = Math.min(CHAPTERS.length - 1, Math.floor(u));
  const k = Math.min(1, Math.max(0, u - active));
  const eased = 1 - Math.pow(1 - k, 3);
  return ROUTE_X[active] + (ROUTE_X[active + 1] - ROUTE_X[active]) * eased;
}

// The sideways reel: how far the track has travelled, in pixels, for
// a scroll progress of 0..1. The track stops when its last card
// reaches the right edge of the view.
export function reelX(progress, trackWidth, viewWidth) {
  const max = Math.max(0, trackWidth - viewWidth);
  const p = Math.min(1, Math.max(0, progress));
  return -p * max || 0;
}

// Layout decisions by width. Phones get a smaller, centred orb that
// sits high so the words can sit at the bottom, and a lower pixel
// ratio cap; the words get a quiet panel behind them.
export function storyLayout(width) {
  if (width < 600) return { dprCap: 1.25, orbX: 0, orbY: 0.9, orbScale: 0.72, textPanel: true };
  if (width < 900) return { dprCap: 1.5, orbX: 0.6, orbY: 0, orbScale: 0.9, textPanel: false };
  return { dprCap: 1.5, orbX: 0.7, orbY: 0, orbScale: 1, textPanel: false };
}

export function reducedMotionPreferred() {
  return typeof window !== 'undefined'
    && window.matchMedia
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Mount the story into a section built by renderHome. `section` holds
// .story-stage > canvas and the .story-chapter blocks; `scroller` is
// the Home scroll area; `reel` is the sideways reel section after the
// story, if one was built. Returns a handle with destroy and the state
// (chapter, spin, running) for checks.
export async function mountStory(section, scroller, reel = null) {
  const stage = section.querySelector('.story-stage');
  const canvas = section.querySelector('.story-canvas');
  const chapters = [...section.querySelectorAll('.story-chapter')];
  const banks = [...section.querySelectorAll('.story-bank')];
  const routeLegs = [...section.querySelectorAll('.story-route .route-leg')];
  const routeRider = section.querySelector('.story-route .route-rider');
  const routeClip = section.querySelector('.story-route .route-clip-rect');
  const reduceMotion = reducedMotionPreferred();
  const state = { chapter: 0, spin: 1, running: false, webgl: false, mode: reduceMotion ? 'still' : 'full' };
  const triggers = [];
  let raf = 0;
  let destroyed = false;
  let renderer = null;
  let resizeObserver = null;

  const showAllChapters = () => chapters.forEach((c) => c.classList.add('in'));

  // The banks part and the route draws itself, driven by scroll
  // progress. Both are pure arithmetic on progress, written straight
  // onto the elements, never through a transition.
  function applyBanks(sectionProgress) {
    const shift = bankShift(sectionProgress);
    stage.style.setProperty('--part', String(shift));
  }
  function applyRoute(progress) {
    const r = routeFor(progress);
    // The legs are revealed by a clip edge, not a dash: dash patterns
    // break under the non-scaling stroke this stretched SVG needs.
    if (routeClip) routeClip.setAttribute('width', String(routeClipX(progress)));
    if (routeRider && routeLegs[r.active]) {
      try {
        const leg = routeLegs[r.active];
        const len = leg.getTotalLength();
        const pt = leg.getPointAtLength(len * r.riderT);
        routeRider.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
      } catch (err) { /* the route is hidden: the rider stays put */ }
    }
  }
  function applyReel(progress) {
    if (!reel) return;
    const track = reel.querySelector('.story-reel-track');
    if (!track) return;
    track.style.transform = `translate3d(${reelX(progress, track.scrollWidth, reel.clientWidth).toFixed(1)}px, 0, 0)`;
  }

  // No WebGL, no modules, no motion: the words still read in order,
  // the route is fully drawn, the banks stand open, and the reel
  // becomes a strip the visitor can slide through by hand.
  function fallback() {
    section.classList.add('story-no-webgl');
    if (reel) reel.classList.add('story-reel-static');
    showAllChapters();
    applyBanks(1);
    applyRoute(1);
  }

  let THREE;
  let gsap;
  let ScrollTrigger;
  try {
    THREE = await import('../vendor/three/three.module.js');
    ({ gsap } = await import('../vendor/gsap/index.js'));
    ({ ScrollTrigger } = await import('../vendor/gsap/ScrollTrigger.js'));
  } catch (err) {
    fallback();
    return { state, destroy() {} };
  }

  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (err) {
    fallback();
    return { state, destroy() {} };
  }
  if (!renderer.getContext()) {
    fallback();
    return { state, destroy() {} };
  }
  state.webgl = true;

  const layout = storyLayout(window.innerWidth);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, layout.dprCap));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
  camera.position.set(0, 0, CHAPTERS[0].cameraZ);

  scene.add(new THREE.AmbientLight(0xffffff, 0.7));
  const moon = new THREE.DirectionalLight(0xc9a227, 1.6);
  moon.position.set(-3, 4, 4);
  scene.add(moon);
  const fill = new THREE.DirectionalLight(0x93a08f, 0.5);
  fill.position.set(4, -1, 2);
  scene.add(fill);
  // Rim light from behind: edges the silhouette in khaki so the orb
  // reads as a solid thing, not a dark hole, on the dark canvas.
  const rim = new THREE.DirectionalLight(0xc9a227, 0.6);
  rim.position.set(3, 0.5, -3);
  scene.add(rim);

  const material = new THREE.MeshStandardMaterial({
    color: 0x1f2c24,
    roughness: 0.35,
    metalness: 0.15,
  });
  const geometries = {
    sphere: new THREE.SphereGeometry(1.15, 48, 32),
    torus: new THREE.TorusGeometry(1.05, 0.3, 24, 64),
    disc: new THREE.SphereGeometry(1.25, 48, 32),
    octahedron: new THREE.OctahedronGeometry(1.15, 0),
  };
  const mesh = new THREE.Mesh(geometries.sphere, material);
  mesh.position.x = layout.orbX;
  mesh.position.y = layout.orbY;
  mesh.rotation.x = 0.15;
  scene.add(mesh);

  const baseScale = { x: 1, y: 1, z: 1 };
  let shape = 'sphere';
  let swapPulse = 0;

  function applyShape(next) {
    if (next === shape) return;
    shape = next;
    mesh.geometry = geometries[next];
    baseScale.x = 1;
    baseScale.y = next === 'disc' ? 0.28 : 1;
    baseScale.z = 1;
    swapPulse = 1;
  }

  function applyProgress(progress) {
    const m = morphFor(progress);
    state.chapter = m.chapter;
    state.spin = m.spin;
    applyShape(m.shape);
    camera.position.z = m.cameraZ;
    camera.position.x = m.cameraX;
    camera.position.y = m.cameraY;
    applyRoute(progress);
    // The words follow the chapter whose text sits nearest the middle
    // of the screen, not the orb's progress: the two stay in step.
    const mid = scroller.clientHeight / 2;
    const range = scroller.clientHeight * 0.45;
    let nearest = -1;
    let nearestDist = Infinity;
    chapters.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      const dist = Math.abs(r.top + r.height / 2 - mid);
      if (dist < range && dist < nearestDist) {
        nearest = i;
        nearestDist = dist;
      }
    });
    chapters.forEach((c, i) => c.classList.toggle('in', i === nearest));
  }

  // Progress across the chapter centres: 0 when the first chapter's
  // words sit in the middle of the screen, 1 at the last. Between
  // centres the orb morphs while the words travel.
  function progressFromCenters() {
    const mid = scroller.clientHeight / 2;
    const offsets = chapters.map((c) => {
      const r = c.getBoundingClientRect();
      return r.top + r.height / 2 - mid;
    });
    for (let i = 0; i < offsets.length - 1; i++) {
      if (offsets[i] <= 0 && offsets[i + 1] >= 0) {
        const t = -offsets[i] / (offsets[i + 1] - offsets[i]);
        return (i + t) / (chapters.length - 1);
      }
    }
    if (offsets[0] > 0) return 0;
    return 1;
  }

  function size() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  // One screen per chapter: the sticky stage fills the Home scroll
  // area exactly, so the orb stays put while the words travel past.
  // The reel pin gets the same height, so its cards sit truly centred
  // in the visible area instead of in a taller-than-screen box.
  function setScreenHeight() {
    const h = scroller.clientHeight || window.innerHeight;
    section.style.setProperty('--story-screen', `${h}px`);
    if (reel) reel.style.setProperty('--story-screen', `${h}px`);
    size();
  }
  setScreenHeight();

  if ('ResizeObserver' in window) {
    resizeObserver = new ResizeObserver(() => { setScreenHeight(); });
    resizeObserver.observe(scroller);
    resizeObserver.observe(stage);
  }
  window.addEventListener('resize', setScreenHeight);

  let lastMs = 0;
  function render(nowMs) {
    if (destroyed) return;
    const dt = Math.min(0.05, lastMs ? (nowMs - lastMs) / 1000 : 0.016);
    lastMs = nowMs;
    // Breathing: slow, always. Spin: eases to nothing on the calm
    // chapter. A shape swap settles with a small scale pulse.
    const t = nowMs / 1000;
    if (swapPulse > 0) swapPulse = Math.max(0, swapPulse - dt * 2.5);
    const breathe = 1 + 0.02 * Math.sin(t * 0.9);
    const pop = 1 - 0.08 * swapPulse;
    mesh.scale.set(
      baseScale.x * breathe * pop * layout.orbScale,
      baseScale.y * breathe * pop * layout.orbScale,
      baseScale.z * breathe * pop * layout.orbScale,
    );
    if (!reduceMotion) mesh.rotation.y += dt * 0.12 * state.spin;
    renderer.render(scene, camera);
    if (state.running) raf = requestAnimationFrame(render);
  }

  function startLoop() {
    if (reduceMotion || state.running) return;
    state.running = true;
    lastMs = 0;
    raf = requestAnimationFrame(render);
  }
  function stopLoop() {
    state.running = false;
    cancelAnimationFrame(raf);
  }

  const inView = new IntersectionObserver((entries) => {
    if (entries[0]?.isIntersecting) startLoop();
    else stopLoop();
  }, { root: scroller, threshold: 0 });
  inView.observe(section);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopLoop();
    else startLoop();
  });

  gsap.registerPlugin(ScrollTrigger);
  if (reduceMotion) {
    applyProgress(0);
    applyBanks(1);
    applyRoute(1);
    showAllChapters();
    size();
    renderer.render(scene, camera);
  } else {
    const storyTrigger = ScrollTrigger.create({
      trigger: section,
      scroller,
      start: 'top bottom',
      end: 'bottom top',
      scrub: 1,
      onUpdate: (self) => {
        applyProgress(progressFromCenters());
        applyBanks(self.progress);
      },
    });
    triggers.push(storyTrigger);
    if (reel) {
      const reelTrigger = ScrollTrigger.create({
        trigger: reel,
        scroller,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
        onUpdate: (self) => applyReel(self.progress),
      });
      triggers.push(reelTrigger);
    }
    applyProgress(0);
    applyBanks(0);
    ScrollTrigger.refresh();
  }
  startLoop();

  return {
    state,
    destroy() {
      destroyed = true;
      stopLoop();
      inView.disconnect();
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', setScreenHeight);
      triggers.forEach((t) => t.kill());
      Object.values(geometries).forEach((g) => g.dispose());
      material.dispose();
      if (renderer) renderer.dispose();
    },
  };
}
