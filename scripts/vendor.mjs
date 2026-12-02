// Vendor the browser builds Atlas loads at runtime: Three.js (ESM) and
// GSAP + ScrollTrigger (ESM). node_modules is not deployed to GitHub
// Pages, so the files the page imports live in vendor/ and are committed.
// Run: node scripts/vendor.mjs (after npm install)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + '/..';

const FILES = [
  // Three 0.187 ships as two files: three.module.js re-exports
  // three.core.js, so both are vendored together.
  ['three/build/three.module.js', 'three/three.module.js'],
  ['three/build/three.core.js', 'three/three.core.js'],
  ['gsap/gsap-core.js', 'gsap/gsap-core.js'],
  ['gsap/CSSPlugin.js', 'gsap/CSSPlugin.js'],
  ['gsap/index.js', 'gsap/index.js'],
  ['gsap/Observer.js', 'gsap/Observer.js'],
  ['gsap/ScrollTrigger.js', 'gsap/ScrollTrigger.js'],
];

for (const [src, dest] of FILES) {
  const from = path.join(ROOT, 'node_modules', src);
  const to = path.join(ROOT, 'vendor', dest);
  if (!fs.existsSync(from)) throw new Error(`missing ${from}: run npm install first`);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
  // The vendored files must import only each other by relative path:
  // a bare specifier would fail on a static page with no bundler.
  const text = fs.readFileSync(to, 'utf8');
  const bare = [...text.matchAll(/from\s+['"]([^.'\/][^'"]*)['"]/g)].map((m) => m[1]);
  if (bare.length) throw new Error(`${dest} has bare imports: ${bare.join(', ')}`);
  console.log('vendored', dest, `${(fs.statSync(to).size / 1024).toFixed(0)} KB`);
}
console.log('vendor OK');
