// Scene generation and the 10 difference tricks for Twin Atlas.
// Pure logic (no DOM): the same module powers the game and the autotest,
// so what the test verifies is exactly what the player hunts.
//
// A scene is a list of placed objects in panel coordinates (600 x 560).
// The left panel draws `objects`; the right panel draws `twinObjects`,
// which differ in exactly 15 places — one per entry in `differences`,
// every world containing all 10 trick types.

import { makeRng } from './rng.js';
import { WORLDS, OBJECT_KINDS, KIND_BY_ID, TRICK_TYPES } from './catalog.js';

export const PANEL_W = 600;
export const PANEL_H = 560;
export const OBJECTS_PER_SCENE = 36;
const SYMBOLS = ['★', '♥', '◆', '●', '▲', '✿', '☾', '♞', 'A', '7', 'K', 'Ω'];

// Objects that read well large (landmarks/buildings) vs small details.
const BIG = new Set(['house', 'cottage', 'castle', 'tower', 'lighthouse', 'windmill', 'pagoda',
  'observatory', 'ferris', 'mountain', 'volcano', 'pyramid', 'waterfall', 'oak', 'appleTree',
  'cherryTree', 'pine', 'palm', 'train', 'ferry', 'sailboat', 'balloon', 'elephant', 'fountain', 'bridge']);

/** Place OBJECTS_PER_SCENE objects on a jittered grid, back rows first. */
function placeObjects(rng, world) {
  const cols = 6, rows = 6, cellW = PANEL_W / cols, cellH = (PANEL_H - 70) / rows;
  const cells = rng.shuffle([...Array(cols * rows).keys()]);
  // Favour kinds that suit the world, but draw from all 88 over the atlas:
  // each world has a rotating 44-kind window so neighbouring worlds differ.
  const start = (WORLDS.indexOf(world) * 7) % OBJECT_KINDS.length;
  const pool = [...Array(44)].map((_, i) => OBJECT_KINDS[(start + i * 2) % OBJECT_KINDS.length]);
  const objects = cells.slice(0, OBJECTS_PER_SCENE).map((cell, i) => {
    const cx = (cell % cols) * cellW + cellW / 2;
    const cy = 78 + Math.floor(cell / cols) * cellH + cellH / 2;
    const kind = i === 0 && KIND_BY_ID[world.landmark] ? KIND_BY_ID[world.landmark] : rng.pick(pool);
    const big = BIG.has(kind.id);
    return {
      uid: i, kind: kind.id, family: kind.family,
      x: cx + rng.range(-16, 16), y: cy + rng.range(-10, 10),
      size: big ? rng.range(62, 80) : rng.range(44, 62),
      color: rng.pick(kind.colors), flip: rng.chance(0.5) ? -1 : 1,
      rot: rng.range(-0.05, 0.05), pattern: rng.int(0, 2),
      symbol: rng.pick(SYMBOLS), glow: false, shadow: true, row: Math.floor(cell / cols),
    };
  });
  return objects.sort((a, b) => a.row - b.row || a.y - b.y);
}

/** Apply one trick to a cloned object list; returns the difference record.
 *  `avoid` holds other difference centres so new spots never overlap them. */
function applyTrick(rng, trick, target, twin, reserved, avoid = []) {
  const clearOf = (x, y, dist = 78) => avoid.every((p) => Math.hypot(p.x - x, p.y - y) > dist);
  const t = twin.find((o) => o.uid === target.uid);
  const base = { trick, uid: target.uid, kind: target.kind, x: target.x, y: target.y, radius: Math.max(40, target.size * 0.78) };
  switch (trick) {
    case 'missing': t.hidden = true; break;
    case 'added': { // an object that exists only on the right
      const kind = rng.pick(OBJECT_KINDS);
      let spot = { x: 60 + rng.range(0, PANEL_W - 120), y: 110 + rng.range(0, PANEL_H - 190) };
      for (let tries = 0; tries < 40 && !clearOf(spot.x, spot.y); tries++)
        spot = { x: 60 + rng.range(0, PANEL_W - 120), y: 110 + rng.range(0, PANEL_H - 190) };
      twin.push({ uid: 1000 + reserved, kind: kind.id, family: kind.family, ...spot,
        size: rng.range(50, 66), color: rng.pick(kind.colors), flip: 1, rot: 0,
        pattern: rng.int(0, 2), symbol: rng.pick(SYMBOLS), glow: false, shadow: true, row: 9 });
      return { ...base, uid: 1000 + reserved, kind: kind.id, x: spot.x, y: spot.y, radius: 46 };
    }
    case 'colour': {
      const palette = KIND_BY_ID[target.kind].colors.filter((c) => c !== target.color);
      t.color = palette.length ? rng.pick(palette) : '#ff00aa';
      if (t.color === target.color) t.color = '#00c2ff';
      break;
    }
    case 'size': t.size = target.size * (rng.chance(0.5) ? 1.5 : 0.6); break;
    case 'flip': t.flip = -target.flip; t.rot = target.rot + (rng.chance(0.5) ? 0.5 : -0.5); break;
    case 'moved': {
      // Shift ~54px in whichever direction keeps the midpoint marker
      // clear of every other difference centre.
      const dirs = rng.shuffle([[52, 14], [-52, 14], [52, -20], [-52, -20], [16, 52], [-16, 52], [16, -52], [-16, -52]]);
      let chosen = dirs[0];
      for (const [dx, dy] of dirs) {
        const mx = target.x + dx / 2, my = target.y + dy / 2;
        if (target.x + dx > 44 && target.x + dx < PANEL_W - 44 &&
            target.y + dy > 92 && target.y + dy < PANEL_H - 42 && clearOf(mx, my, 72)) { chosen = [dx, dy]; break; }
        chosen = [dx, dy];
      }
      t.x = Math.min(PANEL_W - 44, Math.max(44, target.x + chosen[0]));
      t.y = Math.min(PANEL_H - 40, Math.max(90, target.y + chosen[1]));
      base.x = (target.x + t.x) / 2; base.y = (target.y + t.y) / 2; base.radius = 58;
      break;
    }
    case 'pattern': t.pattern = (target.pattern + rng.int(1, 2)) % 3; break;
    case 'duplicate': {
      // Try four directions; keep the copy clear of every other target.
      const dirs = rng.shuffle([[1, 0], [-1, 0], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]);
      let cx = target.x + target.size, cy = target.y;
      for (const [dx, dy] of dirs) {
        const px = Math.min(PANEL_W - 42, Math.max(42, target.x + dx * target.size * 1.05));
        const py = Math.min(PANEL_H - 42, Math.max(96, target.y + dy * target.size * 1.05));
        cx = px; cy = py;
        if (clearOf(px, py, 70)) break;
      }
      const copy = { ...t, uid: 2000 + reserved, x: cx, y: cy, size: target.size * 0.82, row: 9 };
      twin.push(copy);
      return { ...base, x: copy.x, y: copy.y, radius: 46 };
    }
    case 'symbol': t.symbol = rng.pick(SYMBOLS.filter((s) => s !== target.symbol)); t.showSymbol = true; break;
    case 'glow': t.glow = true; t.shadow = false; break;
    default: throw new Error(`unknown trick ${trick}`);
  }
  // Symbol differences are only fair if the symbol is visible on both sides.
  if (trick === 'symbol') target.showSymbol = true;
  return base;
}

/**
 * Generate one hunt: a world scene plus exactly `count` differences.
 * With count=15 every one of the 10 trick types appears at least once.
 */
export function generateHunt({ worldIndex = 0, seed = 'atlas', count = 15 } = {}) {
  const world = WORLDS[((worldIndex % 36) + 36) % 36];
  const rng = makeRng(`twin-atlas|${seed}|world-${worldIndex}|n-${count}`);
  const objects = placeObjects(rng, world);
  const twinObjects = objects.map((o) => ({ ...o }));

  // Choose targets by maximin spread so markers never overlap:
  // repeatedly take the object farthest from every target chosen so far.
  const shuffled = rng.shuffle(objects);
  const targets = [shuffled[0]];
  while (targets.length < count) {
    let best = null, bestScore = -1;
    for (const cand of shuffled) {
      if (targets.includes(cand)) continue;
      const nearest = Math.min(...targets.map((t) => Math.hypot(t.x - cand.x, t.y - cand.y)));
      if (nearest > bestScore) { bestScore = nearest; best = cand; }
    }
    targets.push(best);
  }

  const trickIds = TRICK_TYPES.map((t) => t.id);
  const tricks = count >= 10
    ? rng.shuffle([...trickIds, ...Array.from({ length: count - 10 }, () => rng.pick(trickIds))])
    : rng.shuffle(trickIds).slice(0, count);

  // Centres already placed, plus future targets (conservative). The
  // current target is excluded: for 'added'/'duplicate' its own centre
  // is not a difference, and the new spot must clear the others only.
  const placed = [];
  const differences = tricks.map((trick, i) => {
    const future = targets.slice(i + 1).map((t) => ({ x: t.x, y: t.y }));
    const d = { id: i, found: false,
      ...applyTrick(rng, trick, targets[i % targets.length], twinObjects, i, [...placed, ...future]) };
    placed.push({ x: d.x, y: d.y });
    return d;
  });
  return { world, worldIndex, objects, twinObjects, differences, seed: String(seed) };
}

/** Hit test: nearest unfound difference within its radius (scaled). */
export function findDifferenceAt(hunt, x, y, radiusScale = 1) {
  let best = null, bestDist = Infinity;
  for (const d of hunt.differences) {
    if (d.found) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.radius * radiusScale && dist < bestDist) { best = d; bestDist = dist; }
  }
  return best;
}

/** Stars for a cleared world: 3 flawless/fast, 2 solid, 1 cleared. */
export function starsFor({ mistakes, seconds, hintsUsed }) {
  if (mistakes === 0 && hintsUsed <= 1 && seconds <= 240) return 3;
  if (mistakes <= 3 && seconds <= 360) return 2;
  return 1;
}
