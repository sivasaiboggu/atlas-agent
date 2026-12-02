// Scroll story: four chapters in order, the orb slowing to still on
// the calm last chapter, and a smaller, centred orb on phones.
// Run: npm test (node --test tests/*.test.js)
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  CHAPTERS,
  SHAPE_RADIUS,
  bankShift,
  chapterAt,
  morphFor,
  reelX,
  routeClipX,
  routeFor,
  storyLayout,
} from '../src/scrollworld.js';

const BANNED = [
  'seamless', 'supercharge', 'elevate', 'unlock', 'revolutionize',
  'AI-powered', 'cutting-edge', 'game-changer', 'next-gen', 'delve',
  'tapestry', 'mission', 'study', 'learn', '—',
];

describe('scroll story', () => {
  it('covers all eight tools in four chapters', () => {
    assert.equal(CHAPTERS.length, 4);
    const tools = CHAPTERS.flatMap((c) => c.eyebrow.split(' · '));
    assert.deepEqual(tools, [
      'Web search', 'Read page',
      'Weather', 'Tasks',
      'Notes', 'Read file',
      'Draft mail', 'Calculate',
    ]);
  });

  it('keeps the chapter copy plain, with no banned words or em-dashes', () => {
    const text = CHAPTERS.map((c) => `${c.eyebrow} ${c.title} ${c.body}`).join(' ');
    for (const word of BANNED) {
      assert.ok(!text.toLowerCase().includes(word.toLowerCase()), `banned word present: ${word}`);
    }
  });

  it('steps through the chapters in order as the page scrolls', () => {
    assert.equal(chapterAt(0), 0);
    assert.equal(chapterAt(0.24), 0);
    assert.equal(chapterAt(0.25), 1);
    assert.equal(chapterAt(0.5), 2);
    assert.equal(chapterAt(0.75), 3);
    assert.equal(chapterAt(1), 3);
    assert.equal(chapterAt(-0.5), 0);
    assert.equal(chapterAt(2), 3);
  });

  it('gives each chapter its own shape', () => {
    assert.deepEqual(CHAPTERS.map((c) => c.shape), ['sphere', 'torus', 'disc', 'octahedron']);
    assert.equal(morphFor(0).shape, 'sphere');
    assert.equal(morphFor(0.3).shape, 'torus');
    assert.equal(morphFor(0.6).shape, 'disc');
    assert.equal(morphFor(0.9).shape, 'octahedron');
  });

  it('eases the spin to nothing on the calm last chapter', () => {
    assert.equal(morphFor(0).spin, 1);
    assert.ok(morphFor(0.5).spin > 0 && morphFor(0.5).spin < 1, 'spin does not ease across the middle');
    assert.equal(morphFor(1).spin, 0);
    assert.equal(morphFor(0.99).spin, 0);
  });

  it('drifts the camera instead of jumping between chapters', () => {
    const mid = morphFor(0.375);
    assert.ok(mid.cameraZ > 5.9 && mid.cameraZ < 6.2, `camera jumps: ${mid.cameraZ}`);
    assert.ok(morphFor(0).cameraZ > morphFor(1).cameraZ, 'camera does not dolly in');
  });

  it('centres a smaller orb on phones and caps the pixel ratio', () => {
    const phone = storyLayout(390);
    assert.equal(phone.orbX, 0);
    assert.ok(phone.orbScale < 1);
    assert.equal(phone.dprCap, 1.25);
    assert.equal(phone.textPanel, true);
    const desktop = storyLayout(1440);
    assert.ok(desktop.orbX > 0);
    assert.equal(desktop.textPanel, false);
  });

  it('cranes the camera sideways and up as the chapters pass', () => {
    assert.equal(morphFor(0).cameraX, 0);
    assert.equal(morphFor(0).cameraY, 0);
    const mid = morphFor(0.375);
    assert.ok(mid.cameraX < 0 && mid.cameraX > -0.2, `camera does not drift sideways: ${mid.cameraX}`);
    assert.ok(mid.cameraY > 0 && mid.cameraY < 0.55, `camera does not rise: ${mid.cameraY}`);
    assert.equal(morphFor(1).cameraX, -0.2);
    assert.equal(morphFor(1).cameraY, 0.55);
  });

  it('parts the banks over the first quarter of the story', () => {
    assert.equal(bankShift(0), 0);
    assert.equal(bankShift(0.25), 1);
    assert.equal(bankShift(1), 1);
    assert.ok(bankShift(0.125) > 0 && bankShift(0.125) < 1, 'banks do not part gradually');
    assert.equal(bankShift(-1), 0);
    assert.equal(bankShift(2), 1);
  });

  it('draws the route one leg per chapter, with a rider on the active leg', () => {
    assert.deepEqual(routeFor(0).legs, [0, 0, 0, 0]);
    assert.equal(routeFor(0).active, 0);
    assert.equal(routeFor(0).riderT, 0);
    const mid = routeFor(0.375);
    assert.equal(mid.legs[0], 1);
    assert.ok(mid.legs[1] > 0 && mid.legs[1] < 1, 'second leg does not draw in its own slice');
    assert.deepEqual(mid.legs.slice(2), [0, 0]);
    assert.equal(mid.active, 1);
    assert.deepEqual(routeFor(1).legs, [1, 1, 1, 1]);
    assert.equal(routeFor(1).active, 3);
    assert.equal(routeFor(1).riderT, 1);
  });

  it('reveals the route with a clip edge that follows the active leg', () => {
    assert.equal(routeClipX(0), 6);
    assert.equal(routeClipX(1), 96);
    assert.equal(routeClipX(0.25), 40);
    assert.equal(routeClipX(0.5), 66);
    assert.equal(routeClipX(0.75), 88);
    const mid = routeClipX(0.375);
    assert.ok(mid > 40 && mid < 66, `clip edge does not travel the second leg: ${mid}`);
    assert.equal(routeClipX(-1), 6);
    assert.equal(routeClipX(2), 96);
  });

  it('slides the reel track to its last card and no further', () => {
    assert.equal(reelX(0, 1400, 720), 0);
    assert.equal(reelX(1, 1400, 720), -680);
    assert.equal(reelX(0.5, 1400, 720), -340);
    assert.equal(reelX(1, 500, 720), 0);
    assert.equal(reelX(-1, 1400, 720), 0);
    assert.equal(reelX(2, 1400, 720), -680);
  });

  it('fits every shape inside the stage with air around it', () => {
    // Half-width of the view at the orb: tan(20deg) * cameraZ * aspect.
    // Desktop stage is 720 wide and about 677 tall; a phone stage is
    // about 358 wide and 660 tall. The camera crane moves the orb, so
    // the apparent centre is the layout offset minus the camera offset.
    const fits = (width, aspect) => {
      const layout = storyLayout(width);
      for (const chapter of CHAPTERS) {
        const centreX = layout.orbX - chapter.cameraX;
        const right = centreX + SHAPE_RADIUS[chapter.shape] * layout.orbScale;
        const halfWidth = Math.tan((20 * Math.PI) / 180) * chapter.cameraZ * aspect;
        assert.ok(right < halfWidth * 0.95, `${chapter.shape} is cropped at ${width}px: edge ${right.toFixed(2)} vs half-width ${halfWidth.toFixed(2)}`);
        const vertical = Math.abs(layout.orbY - chapter.cameraY) + SHAPE_RADIUS[chapter.shape] * layout.orbScale;
        const halfHeight = Math.tan((20 * Math.PI) / 180) * chapter.cameraZ;
        assert.ok(vertical < halfHeight * 0.95, `${chapter.shape} is cropped top/bottom at ${width}px`);
      }
    };
    fits(1440, 720 / 677);
    fits(390, 358 / 660);
  });
});
