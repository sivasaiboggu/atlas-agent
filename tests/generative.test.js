// Generative pond: same seed draws the same water, phones draw half
// the lines, and the palette stays on the look sheet colours.
// Run: npm test (node --test tests/*.test.js)
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ACCENTS,
  DEFAULT_LINES,
  DEFAULT_SEED,
  effectiveLines,
  flowLinePoints,
  makeNoise2D,
  mulberry32,
  pondScene,
} from '../src/generative.js';

describe('generative pond', () => {
  it('gives the same random numbers for the same seed', () => {
    const a = mulberry32(417);
    const b = mulberry32(417);
    for (let i = 0; i < 20; i++) assert.equal(a(), b());
    assert.notEqual(mulberry32(417)(), mulberry32(418)());
  });

  it('gives the same noise field for the same seed', () => {
    const a = makeNoise2D(417);
    const b = makeNoise2D(417);
    assert.equal(a(3.2, 7.9), b(3.2, 7.9));
    assert.ok(a(1, 1) >= 0 && a(1, 1) <= 1);
  });

  it('builds the same scene for the same seed', () => {
    const a = pondScene(DEFAULT_SEED, { width: 720, height: 240 });
    const b = pondScene(DEFAULT_SEED, { width: 720, height: 240 });
    assert.deepEqual(a, b);
    const c = pondScene(DEFAULT_SEED + 1, { width: 720, height: 240 });
    assert.notDeepEqual(a.flowStarts, c.flowStarts);
  });

  it('draws four contour lines across the sheet', () => {
    const scene = pondScene(DEFAULT_SEED, { width: 720, height: 240 });
    assert.equal(scene.contours.length, 4);
    for (const line of scene.contours) {
      assert.ok(line.length > 20, 'contour too short to read as a line');
      assert.equal(line[0][0], -10);
      assert.ok(line.at(-1)[0] >= 720);
    }
  });

  it('draws the default line count on desktop', () => {
    const scene = pondScene(DEFAULT_SEED, { width: 720, height: 240 });
    assert.equal(scene.lines, DEFAULT_LINES);
    assert.equal(scene.flowStarts.length, DEFAULT_LINES);
  });

  it('halves the line count on phones', () => {
    assert.equal(effectiveLines(390, 90), 45);
    assert.equal(effectiveLines(599, 90), 45);
    assert.equal(effectiveLines(600, 90), 90);
    assert.equal(effectiveLines(1440, 90), 90);
    const scene = pondScene(DEFAULT_SEED, { width: 390, height: 130 });
    assert.equal(scene.lines, 45);
    assert.ok(effectiveLines(390, 30) >= 20, 'phone floor keeps the water readable');
  });

  it('keeps every flow line out of the pond', () => {
    const scene = pondScene(DEFAULT_SEED, { width: 720, height: 240 });
    const noise = makeNoise2D(DEFAULT_SEED);
    const { pond } = scene;
    const inside = (x, y) => {
      const dx = (x - pond.cx) / pond.rx;
      const dy = (y - pond.cy) / pond.ry;
      return dx * dx + dy * dy < 1;
    };
    for (const start of scene.flowStarts) {
      assert.ok(!inside(start[0], start[1]), 'flow line starts in the water');
      for (const [x, y] of flowLinePoints(scene, start, 0, noise)) {
        assert.ok(!inside(x, y), `flow line crosses the pond at ${x}, ${y}`);
      }
    }
  });

  it('walks the same flow line for the same seed and time', () => {
    const scene = pondScene(DEFAULT_SEED, { width: 720, height: 240 });
    const noise = makeNoise2D(DEFAULT_SEED);
    const a = flowLinePoints(scene, scene.flowStarts[0], 1.5, noise);
    const b = flowLinePoints(scene, scene.flowStarts[0], 1.5, noise);
    assert.deepEqual(a, b);
    assert.ok(a.length >= 3, 'flow line dies at once');
  });

  it('offers only the look sheet colours for the moonlight', () => {
    assert.deepEqual(Object.keys(ACCENTS), ['khaki', 'sage', 'clay']);
    assert.equal(ACCENTS.khaki.dark, '#c9a227');
    assert.equal(ACCENTS.sage.dark, '#8fbf8a');
    assert.equal(ACCENTS.clay.dark, '#e08070');
  });
});
