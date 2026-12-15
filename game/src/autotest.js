// Built-in self-test for Twin Atlas. Runs in the browser (?autotest=1)
// and in Node (node game/src/autotest.js). Verifies the full spec:
// 36 worlds, 15 differences each (540 total), all 10 trick types in
// every world, 88 object kinds, 108 stars, 12 achievements, fair
// hit-testing, no overlapping targets, deterministic generation.

import { WORLDS, OBJECT_KINDS, ACHIEVEMENTS, CHAPTERS, TRICK_TYPES, SCALE } from './catalog.js';
import { generateHunt, findDifferenceAt } from './differences.js';

export function runAutotest(seeds = ['alpha', 'bravo', 'charlie', 'delta', 'echo', 'foxtrot']) {
  const lines = [];
  let failures = 0;
  const check = (name, ok, detail = '') => {
    lines.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
    if (!ok) failures++;
  };

  check('36 worlds in 4 chapters of 9', WORLDS.length === 36 && CHAPTERS.length === 4);
  check('88 object kinds, all unique', OBJECT_KINDS.length === 88 &&
    new Set(OBJECT_KINDS.map((k) => k.id)).size === 88, `${OBJECT_KINDS.length} kinds`);
  check('108 stars (3 x 36) and 12 achievements',
    SCALE.stars === 108 && ACHIEVEMENTS.length === 12);
  check('10 trick types catalogued', TRICK_TYPES.length === 10);

  let totalDiffs = 0, trickCoverageOk = true, hitOk = true, overlapOk = true, kindsSeen = new Set();
  for (const seed of seeds) {
    for (let w = 0; w < 36; w++) {
      const hunt = generateHunt({ worldIndex: w, seed });
      totalDiffs += hunt.differences.length;
      if (hunt.differences.length !== 15) trickCoverageOk = false;
      const tricks = new Set(hunt.differences.map((d) => d.trick));
      if (tricks.size !== 10) trickCoverageOk = false;
      for (const o of hunt.objects) kindsSeen.add(o.kind);
      for (const d of hunt.differences) {
        if (findDifferenceAt(hunt, d.x, d.y) !== d) hitOk = false;
      }
      for (let i = 0; i < hunt.differences.length; i++)
        for (let j = i + 1; j < hunt.differences.length; j++) {
          const a = hunt.differences[i], b = hunt.differences[j];
          if (Math.hypot(a.x - b.x, a.y - b.y) < 56) overlapOk = false;
        }
      // Twins must actually differ: twin list differs from original list.
      const sig = (list) => list.map((o) => [o.uid, o.kind, o.x | 0, o.y | 0, o.size | 0, o.color, o.pattern, o.flip, o.glow, o.hidden ? 1 : 0].join(':')).join('|');
      if (sig(hunt.objects) === sig(hunt.twinObjects)) hitOk = false;
    }
  }
  check(`540 differences per full atlas pass (${seeds.length} seeds x 36 worlds)`,
    totalDiffs === 540 * seeds.length, `${totalDiffs} generated`);
  check('every world has exactly 15 differences with all 10 trick types', trickCoverageOk);
  check('hit-testing finds every difference at its centre', hitOk);
  check('no two difference targets overlap (<56px apart)', overlapOk);
  check('object variety across atlas is broad', kindsSeen.size >= 60, `${kindsSeen.size} kinds placed`);

  // Determinism: same seed -> identical hunt; different seed -> different.
  const a = generateHunt({ worldIndex: 7, seed: 'daily-check' });
  const b = generateHunt({ worldIndex: 7, seed: 'daily-check' });
  const c = generateHunt({ worldIndex: 7, seed: 'another-day' });
  const key = (h) => JSON.stringify(h.differences.map((d) => [d.trick, d.kind, Math.round(d.x), Math.round(d.y)]));
  check('generation is deterministic for same seed', key(a) === key(b));
  check('different seed gives a different hunt', key(a) !== key(c));

  // Blitz-sized hunts (fewer differences) also generate cleanly.
  const blitz = generateHunt({ worldIndex: 20, seed: 'blitz', count: 6 });
  check('blitz hunt has 6 differences', blitz.differences.length === 6);

  lines.push(failures === 0
    ? `AUTOTEST PASS — all checks green across ${seeds.length} seeds x 36 worlds (540 differences each)`
    : `AUTOTEST FAIL — ${failures} check(s) failed`);
  return { pass: failures === 0, failures, lines };
}

// Node entry point: `node game/src/autotest.js`
if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('autotest.js')) {
  const { pass, lines } = runAutotest();
  console.log(lines.join('\n'));
  process.exit(pass ? 0 : 1);
}
