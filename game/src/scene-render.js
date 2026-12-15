// Layered scene rendering for Twin Atlas panels.
// Both panels call this with the same world, seed and time phase, so sky,
// clouds, birds and particles are pixel-identical twins — only the 15
// planted differences ever differ. Ambient motion is a pure function of
// (seed, time), never of panel side.

import { makeRng } from './rng.js';
import { PANEL_W, PANEL_H } from './differences.js';
import { drawObject, shade } from './object-art.js';

const TAU = Math.PI * 2;
function circ(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
function ell(ctx, x, y, rx, ry, fill) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }

/** Precompute the deterministic ambient layout for a hunt (shared by twins). */
export function makeAmbient(seed, worldIndex) {
  const rng = makeRng(`ambient|${seed}|${worldIndex}`);
  return {
    clouds: Array.from({ length: 7 }, () => ({ x: rng.range(0, PANEL_W), y: rng.range(18, 120), s: rng.range(26, 58), v: rng.range(2, 6) })),
    birds: Array.from({ length: 6 }, (_, i) => ({ x: rng.range(40, PANEL_W - 40), y: rng.range(36, 130), s: rng.range(7, 12), ph: i * 1.7 })),
    stars: Array.from({ length: 70 }, () => ({ x: rng.range(0, PANEL_W), y: rng.range(0, 300), r: rng.range(0.8, 2.4), ph: rng.range(0, TAU) })),
    particles: Array.from({ length: 46 }, () => ({ x: rng.range(0, PANEL_W), y: rng.range(60, PANEL_H), r: rng.range(1.4, 3.6), ph: rng.range(0, TAU), v: rng.range(4, 13) })),
    farHills: Array.from({ length: 9 }, (_, i) => ({ x: i * 78 - 30, r: rng.range(70, 130) })),
    grass: Array.from({ length: 90 }, () => ({ x: rng.range(0, PANEL_W), y: rng.range(PANEL_H * 0.52, PANEL_H - 8), h: rng.range(6, 15), lean: rng.range(-4, 4) })),
    flowers: Array.from({ length: 34 }, () => ({ x: rng.range(8, PANEL_W - 8), y: rng.range(PANEL_H * 0.55, PANEL_H - 12), c: rng.pick(['#ff5d8f', '#ffd166', '#ffffff', '#c77dff', '#ff9770']) })),
  };
}

function drawSky(ctx, world, amb, time) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, world.sky[0]); g.addColorStop(0.55, world.sky[1]); g.addColorStop(1, world.ground);
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  const night = world.celestial === 'moon';
  if (night) for (const st of amb.stars) {
    ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(time * 1.4 + st.ph));
    circ(ctx, st.x, st.y, st.r, '#ffffff');
  }
  ctx.globalAlpha = 1;
  // Celestial body with halo (top-right, same in both twins).
  const cx = PANEL_W - 86, cy = 74;
  const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, 92);
  halo.addColorStop(0, night ? 'rgba(255,240,190,0.55)' : 'rgba(255,220,110,0.65)');
  halo.addColorStop(1, 'rgba(255,220,110,0)');
  ctx.fillStyle = halo; ctx.fillRect(cx - 96, cy - 96, 192, 192);
  if (night) {
    ctx.beginPath(); ctx.arc(cx, cy, 34, Math.PI * 0.3, Math.PI * 1.7);
    ctx.quadraticCurveTo(cx + 30, cy, cx + Math.cos(Math.PI * 0.3) * 34, cy + Math.sin(Math.PI * 0.3) * 34);
    ctx.closePath(); ctx.fillStyle = '#ffeec2'; ctx.fill();
  } else {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(time * 0.05);
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a - 0.12) * 40, Math.sin(a - 0.12) * 40);
      ctx.lineTo(Math.cos(a) * 58, Math.sin(a) * 58);
      ctx.lineTo(Math.cos(a + 0.12) * 40, Math.sin(a + 0.12) * 40);
      ctx.closePath(); ctx.fillStyle = 'rgba(255,183,3,0.75)'; ctx.fill();
    }
    ctx.restore();
    circ(ctx, cx, cy, 38, '#ffd60a'); circ(ctx, cx - 12, cy - 12, 13, '#ffe66d');
  }
  // Aurora ribbons for the fjord-like night worlds.
  if (world.landmark === 'auroraPeak') {
    for (let band = 0; band < 3; band++) {
      ctx.beginPath();
      for (let x = 0; x <= PANEL_W; x += 16) {
        const y = 52 + band * 30 + Math.sin(x * 0.012 + time * 0.7 + band * 1.8) * 20;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = ['rgba(123,241,168,0.5)', 'rgba(123,241,255,0.38)', 'rgba(199,125,255,0.32)'][band];
      ctx.lineWidth = 17 - band * 4; ctx.lineCap = 'round'; ctx.stroke();
    }
  }
}

function drawCloudsAndBirds(ctx, world, amb, time) {
  const night = world.celestial === 'moon';
  for (const cl of amb.clouds) {
    const x = ((cl.x + time * cl.v) % (PANEL_W + 180)) - 90;
    ctx.fillStyle = night ? 'rgba(190,200,235,0.5)' : 'rgba(255,255,255,0.92)';
    ell(ctx, x, cl.y, cl.s, cl.s * 0.42, ctx.fillStyle);
    ell(ctx, x - cl.s * 0.55, cl.y + cl.s * 0.14, cl.s * 0.62, cl.s * 0.34, ctx.fillStyle);
    ell(ctx, x + cl.s * 0.55, cl.y + cl.s * 0.14, cl.s * 0.66, cl.s * 0.36, ctx.fillStyle);
    ell(ctx, x, cl.y - cl.s * 0.26, cl.s * 0.6, cl.s * 0.4, ctx.fillStyle);
  }
  ctx.strokeStyle = night ? 'rgba(220,228,255,0.85)' : 'rgba(38,60,80,0.8)';
  ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  for (const b of amb.birds) {
    const flap = Math.sin(time * 6 + b.ph) * b.s * 0.55;
    const x = b.x + Math.sin(time * 0.35 + b.ph) * 16, y = b.y + Math.cos(time * 0.5 + b.ph) * 6;
    ctx.beginPath();
    ctx.moveTo(x - b.s, y - flap); ctx.quadraticCurveTo(x - b.s * 0.4, y + 2, x, y);
    ctx.quadraticCurveTo(x + b.s * 0.4, y + 2, x + b.s, y - flap);
    ctx.stroke();
  }
}

function drawTerrain(ctx, world, amb) {
  // Distant landmark silhouettes.
  ctx.fillStyle = world.far;
  ctx.globalAlpha = 0.55;
  for (const h of amb.farHills) { ctx.beginPath(); ctx.arc(h.x, PANEL_H * 0.62, h.r, Math.PI, 0); ctx.fill(); }
  ctx.globalAlpha = 0.85;
  // A big far landmark silhouette on the left horizon.
  ctx.save(); ctx.translate(84, PANEL_H * 0.6); ctx.fillStyle = world.far;
  const lm = world.landmark;
  if (['castle', 'tower', 'pagoda', 'observatory', 'lighthouse', 'windmill', 'atlasGate'].includes(lm)) {
    ctx.fillRect(-26, -150, 52, 150); ctx.fillRect(-44, -104, 26, 104); ctx.fillRect(18, -104, 26, 104);
    ctx.beginPath(); ctx.moveTo(-32, -150); ctx.lineTo(0, -196); ctx.lineTo(32, -150); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-50, -104); ctx.lineTo(-31, -140); ctx.lineTo(-12, -104); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(12, -104); ctx.lineTo(31, -140); ctx.lineTo(50, -104); ctx.closePath(); ctx.fill();
  } else if (['mountain', 'volcano', 'pyramid', 'auroraPeak', 'crystal'].includes(lm)) {
    ctx.beginPath(); ctx.moveTo(-110, 0); ctx.lineTo(0, -190); ctx.lineTo(110, 0); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-150, 0); ctx.lineTo(-70, -120); ctx.lineTo(10, 0); ctx.closePath();
    ctx.globalAlpha = 0.6; ctx.fill(); ctx.globalAlpha = 0.85;
  } else if (['sailboat', 'ferry', 'lighthouse'].includes(lm)) {
    ctx.beginPath(); ctx.moveTo(-70, -6); ctx.lineTo(70, -6); ctx.lineTo(46, 22); ctx.lineTo(-46, 22); ctx.closePath(); ctx.fill();
    ctx.fillRect(-4, -130, 7, 126);
    ctx.beginPath(); ctx.moveTo(4, -128); ctx.lineTo(4, -14); ctx.lineTo(62, -14); ctx.closePath(); ctx.fill();
  } else { // great tree silhouette
    ctx.fillRect(-9, -96, 18, 96);
    for (const [x, y, r] of [[0, -150, 66], [-52, -112, 46], [52, -112, 46], [0, -104, 54]]) circ(ctx, x, y, r, world.far);
  }
  ctx.restore(); ctx.globalAlpha = 1;

  // Midground ground with terrain character.
  const gy = PANEL_H * 0.56;
  const g = ctx.createLinearGradient(0, gy, 0, PANEL_H);
  g.addColorStop(0, shade(world.ground.startsWith('#') ? world.ground : '#66bb6a', 26));
  g.addColorStop(1, shade(world.ground.startsWith('#') ? world.ground : '#66bb6a', -26));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(0, gy + 26);
  for (let x = 0; x <= PANEL_W; x += 30) ctx.lineTo(x, gy + 14 + Math.sin(x * 0.014) * 13);
  ctx.lineTo(PANEL_W, PANEL_H); ctx.lineTo(0, PANEL_H); ctx.closePath(); ctx.fill();

  if (world.terrain === 'river' || world.terrain === 'beach') {
    ctx.beginPath();
    ctx.moveTo(0, PANEL_H * 0.8);
    for (let x = 0; x <= PANEL_W; x += 24) ctx.lineTo(x, PANEL_H * 0.8 + Math.sin(x * 0.03) * 7);
    ctx.lineTo(PANEL_W, PANEL_H); ctx.lineTo(0, PANEL_H); ctx.closePath();
    const wg = ctx.createLinearGradient(0, PANEL_H * 0.8, 0, PANEL_H);
    wg.addColorStop(0, '#7fd1e8'); wg.addColorStop(1, '#219ebc');
    ctx.fillStyle = wg; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const y = PANEL_H * (0.84 + i * 0.022), x = (i * 97) % PANEL_W;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 26, y - 6, x + 52, y); ctx.stroke();
    }
  }
  if (world.terrain === 'fields' || world.terrain === 'dunes') {
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 9;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(-20, gy + 44 + i * 36);
      ctx.quadraticCurveTo(PANEL_W / 2, gy + 20 + i * 40, PANEL_W + 20, gy + 52 + i * 34); ctx.stroke();
    }
  }
  if (world.terrain === 'town') {
    ctx.fillStyle = 'rgba(40,32,60,0.35)';
    for (let i = 0; i < 8; i++) {
      const x = i * 78 + 8, h = 44 + ((i * 37) % 40);
      ctx.fillRect(x, gy + 30 - h, 58, h + 26);
    }
    ctx.fillStyle = '#ffd166';
    for (let i = 0; i < 26; i++) ctx.fillRect((i * 89) % PANEL_W, gy - 6 + ((i * 53) % 52), 6, 8);
  }
  // Grass tufts and ground flowers (identical in both twins).
  ctx.strokeStyle = 'rgba(30,90,50,0.55)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  for (const t of amb.grass) {
    ctx.beginPath();
    ctx.moveTo(t.x, t.y); ctx.lineTo(t.x + t.lean, t.y - t.h);
    ctx.moveTo(t.x + 4, t.y); ctx.lineTo(t.x + 4 - t.lean, t.y - t.h * 0.8);
    ctx.stroke();
  }
  for (const f of amb.flowers) {
    circ(ctx, f.x, f.y, 4.2, f.c); circ(ctx, f.x, f.y, 1.8, '#fff8ec');
  }
}

function drawParticles(ctx, world, amb, time) {
  const colours = {
    pollen: '#ffe66d', spore: '#c8ffd8', mist: 'rgba(255,255,255,0.7)', spray: '#cdeffd',
    snow: '#ffffff', bubble: 'rgba(180,240,255,0.9)', sand: '#f2d492', ember: '#ffb703',
    leaf: '#a8d86a', sparkle: '#ffeec2', firefly: '#e8ff8a', dust: '#e8d8b0',
  };
  const col = colours[world.particle] || '#ffffff';
  for (const p of amb.particles) {
    const drift = world.particle === 'snow' || world.particle === 'leaf' || world.particle === 'sand';
    const y = drift ? ((p.y + time * p.v * 2.2) % PANEL_H)
      : p.y + Math.sin(time * 1.3 + p.ph) * 12;
    const x = p.x + Math.sin(time * 0.8 + p.ph) * (drift ? 22 : 13);
    ctx.globalAlpha = world.particle === 'firefly' || world.particle === 'sparkle'
      ? 0.35 + 0.65 * Math.abs(Math.sin(time * 2 + p.ph)) : 0.8;
    circ(ctx, x, y, p.r, col);
  }
  ctx.globalAlpha = 1;
}

/**
 * Draw one panel: sky, celestial, clouds, birds, terrain, objects,
 * particles and a soft vignette. `objects` is the left or twin list.
 */
export function drawPanel(ctx, world, objects, amb, time) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, PANEL_W, PANEL_H); ctx.clip();
  drawSky(ctx, world, amb, time);
  drawCloudsAndBirds(ctx, world, amb, time);
  drawTerrain(ctx, world, amb);
  for (const o of objects) drawObject(ctx, o, time);
  drawParticles(ctx, world, amb, time);
  const v = ctx.createRadialGradient(PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.42, PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.86);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,10,40,0.20)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.restore();
}
