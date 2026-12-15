// Twin Atlas — 36 worlds · 540 differences · 88 objects · 108 stars · 12 achievements.
// A spot-the-difference atlas: campaign across 4 chapters, Blitz lightning
// rounds, a date-seeded Daily Challenge, combo FEVER scoring, hints,
// magnifier, full keyboard play and synthesized sound. Fully offline.

import { WORLDS, CHAPTERS, ACHIEVEMENTS, DIFFICULTIES, TITLE_LINE, BASE_TIME, worldChapter } from './catalog.js';
import { generateHunt, findDifferenceAt, starsFor, PANEL_W, PANEL_H } from './differences.js';
import { makeAmbient, drawPanel } from './scene-render.js';
import { makeRng, dailySeed } from './rng.js';
import { Sound } from './audio.js';
import { roundRect, text, pill, button, drawStar, progressBar, formatTime, GOLD, CORAL, TEAL, PAPER } from './ui.js';
import { runAutotest } from './autotest.js';

const VIEW_W = 1280, VIEW_H = 800;
const PANEL_Y = 128, LEFT_X = 14, RIGHT_X = 666; // 600-wide panels, 52px gutter
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot'); // cover | play | map | blitz (deterministic screenshots)

// ---------- persistent progress (guarded; game works without storage) ----
const SAVE_KEY = 'twin-atlas-save-v1';
const freshSave = () => ({ stars: Array(36).fill(0), achievements: [], difficulty: 'classic',
  muted: false, bestBlitz: 0, dailyDone: '', totalFound: 0, blitzBestRound: 0 });
let save = freshSave();
try {
  const raw = localStorage.getItem(SAVE_KEY);
  if (raw) save = { ...freshSave(), ...JSON.parse(raw) };
} catch { /* storage unavailable: play in-memory */ }
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* ignore */ } }
Sound.setMuted(save.muted);
const difficulty = () => DIFFICULTIES.find((d) => d.id === save.difficulty) || DIFFICULTIES[1];
const totalStars = () => save.stars.reduce((a, b) => a + b, 0);
const clearedWorlds = () => save.stars.filter((s) => s > 0).length;
const isUnlocked = (i) => i === 0 || save.stars[i - 1] > 0 || save.stars[i] > 0;

// ---------- game state ------------------------------------------------------
const G = {
  screen: 'menu', // menu | map | play | achievements | help
  mode: 'campaign', // campaign | blitz | daily
  hunt: null, amb: null, worldIndex: 0,
  found: 0, mistakes: 0, hintsLeft: 3, hintsUsed: 0, score: 0,
  combo: 0, bestCombo: 0, feverUntil: 0, timeLeft: 0, elapsed: 0,
  paused: false, over: null, // 'win' | 'lose'
  blitzRound: 0, blitzScore: 0, chapter: 0,
  hintPulse: null, popups: [], markers: [], missFlash: null, shake: 0,
  toast: null, magnifier: false, pointer: null, kbCursor: null, kbPanel: 0,
  menuHunt: null, menuAmb: null, startedAt: 0,
};
let buttons = [];
let clock = 0; // ambient animation clock (seconds)

function newHunt(worldIndex, seed, count = 15) {
  G.hunt = generateHunt({ worldIndex, seed, count });
  G.amb = makeAmbient(seed, worldIndex);
  G.worldIndex = worldIndex;
  G.found = 0; G.mistakes = 0; G.hintsUsed = 0; G.combo = 0; G.bestCombo = 0;
  G.feverUntil = 0; G.elapsed = 0; G.paused = false; G.over = null;
  G.hintPulse = null; G.popups = []; G.markers = []; G.missFlash = null;
  G.hintsLeft = difficulty().hints;
  G.kbCursor = { x: PANEL_W / 2, y: PANEL_H / 2 };
}
function startWorld(i) {
  G.mode = 'campaign'; G.screen = 'play'; G.score = 0;
  newHunt(i, `campaign-${i}-${Date.now() % 100000}`);
  G.timeLeft = BASE_TIME + difficulty().timeBonus;
  Sound.click();
}
function startDaily() {
  const seed = dailySeed();
  const worldIndex = makeRng(seed).int(0, 35);
  G.mode = 'daily'; G.screen = 'play'; G.score = 0;
  newHunt(worldIndex, seed);
  G.timeLeft = BASE_TIME + difficulty().timeBonus;
  Sound.click();
}
function startBlitz() {
  G.mode = 'blitz'; G.screen = 'play'; G.blitzRound = 1; G.blitzScore = 0; G.score = 0;
  nextBlitzRound();
  Sound.click();
}
function nextBlitzRound() {
  const rng = makeRng(`blitz-${Date.now()}-${G.blitzRound}`);
  const count = Math.min(5 + G.blitzRound, 12);
  newHunt(rng.int(0, 35), `blitz-r${G.blitzRound}-${Date.now() % 100000}`, count);
  G.timeLeft = Math.max(28, 62 - G.blitzRound * 4) + count * 4;
  G.score = G.blitzScore;
}

// ---------- achievements ----------------------------------------------------
function unlock(id) {
  if (save.achievements.includes(id)) return;
  save.achievements.push(id); persist();
  const a = ACHIEVEMENTS.find((x) => x.id === id);
  G.toast = { icon: a.icon, title: 'Achievement unlocked!', name: a.name, until: clock + 3.6 };
  Sound.achievement();
}
function checkAchievements() {
  if (save.totalFound >= 1) unlock('first-find');
  if (clearedWorlds() >= 1) unlock('world-clear');
  if (save.stars.slice(0, 9).every((s) => s > 0)) unlock('chapter-1');
  if (clearedWorlds() >= 18) unlock('half-atlas');
  if (clearedWorlds() >= 36) unlock('full-atlas');
  if (totalStars() >= 54) unlock('star-54');
}

// ---------- core play -------------------------------------------------------
const feverActive = () => clock < G.feverUntil;
function markAt(panel, px, py) {
  if (G.screen !== 'play' || G.paused || G.over) return;
  const diff = findDifferenceAt(G.hunt, px, py, difficulty().clickRadius);
  if (diff) {
    diff.found = true; G.found++; save.totalFound++;
    G.combo++; G.bestCombo = Math.max(G.bestCombo, G.combo);
    if (G.combo >= 5 && !feverActive()) { G.feverUntil = clock + 20; unlock('fever'); Sound.fever(); }
    if (G.combo >= 5) unlock('combo-5');
    const gained = (100 + G.combo * 15) * (feverActive() ? 2 : 1);
    G.score += gained;
    if (G.mode === 'blitz') G.blitzScore = G.score;
    G.markers.push({ x: diff.x, y: diff.y, at: clock });
    G.popups.push({ x: (panel === 0 ? LEFT_X : RIGHT_X) + px, y: PANEL_Y + py - 34,
      label: `+${gained}${feverActive() ? ' FEVER×2' : ''}`, at: clock, color: feverActive() ? '#ff8c42' : TEAL });
    Sound.found(G.combo);
    persist(); checkAchievements();
    if (G.found >= G.hunt.differences.length) finishHunt(true);
  } else {
    G.mistakes++; G.combo = 0;
    const penalty = difficulty().mistakePenalty;
    G.timeLeft = Math.max(0, G.timeLeft - penalty);
    G.missFlash = { panel, x: px, y: py, at: clock };
    G.shake = 7;
    G.popups.push({ x: (panel === 0 ? LEFT_X : RIGHT_X) + px, y: PANEL_Y + py - 30,
      label: `−${penalty}s`, at: clock, color: CORAL });
    Sound.mistake();
    if (G.timeLeft <= 0) finishHunt(false);
  }
}
function useHint() {
  if (G.screen !== 'play' || G.paused || G.over || G.hintsLeft <= 0) return;
  const left = G.hunt.differences.filter((d) => !d.found);
  if (!left.length) return;
  const d = left[Math.floor(Math.random() * left.length)];
  G.hintsLeft--; G.hintsUsed++;
  G.hintPulse = { x: d.x, y: d.y, until: clock + 2.6 };
  Sound.hint();
}
function finishHunt(won) {
  if (G.mode === 'blitz') {
    if (won) {
      G.blitzScore += Math.round(G.timeLeft) * 10;
      save.blitzBestRound = Math.max(save.blitzBestRound, G.blitzRound);
      if (G.blitzRound >= 5) unlock('blitz-5');
      persist();
      G.blitzRound++; nextBlitzRound();
      G.toast = { icon: '🌩️', title: `Blitz round ${G.blitzRound}!`, name: `${G.hunt.differences.length} differences — faster!`, until: clock + 2.4 };
      Sound.win();
    } else {
      G.over = 'lose';
      save.bestBlitz = Math.max(save.bestBlitz, G.blitzScore); persist();
      Sound.lose();
    }
    return;
  }
  G.over = won ? 'win' : 'lose';
  if (won) {
    const stars = starsFor({ mistakes: G.mistakes, seconds: G.elapsed, hintsUsed: G.hintsUsed });
    G.earnedStars = stars;
    G.score += Math.round(G.timeLeft) * 5 + stars * 250;
    if (G.mode === 'campaign') save.stars[G.worldIndex] = Math.max(save.stars[G.worldIndex], stars);
    if (G.mode === 'daily') { save.dailyDone = dailySeed(); unlock('daily'); }
    if (G.mistakes === 0) unlock('flawless');
    if (G.elapsed <= 90) unlock('speedster');
    persist(); checkAchievements(); Sound.win();
  } else Sound.lose();
}

// ---------- drawing: shared chrome ------------------------------------------
function backdrop() {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#141d45'); g.addColorStop(0.55, '#1d2a5e'); g.addColorStop(1, '#2a1e52');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const rng = makeRng('backdrop-stars');
  for (let i = 0; i < 130; i++) {
    ctx.globalAlpha = 0.25 + rng.next() * 0.6;
    ctx.beginPath(); ctx.arc(rng.range(0, VIEW_W), rng.range(0, VIEW_H), rng.range(0.7, 2), 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff'; ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function titleBanner(compact = false) {
  text(ctx, '🗺️ TWIN ATLAS', 26, compact ? 40 : 46, { size: compact ? 40 : 46, weight: 900, color: '#ffffff', shadow: true });
  text(ctx, TITLE_LINE, 28, compact ? 76 : 86, { size: 19, weight: 900, color: GOLD });
  text(ctx, 'Spot all 15 differences in every twin scene', 28, compact ? 100 : 110, { size: 15.5, weight: 600, color: 'rgba(255,255,255,0.78)' });
}
function drawPanels(hunt, amb, { markers = true } = {}) {
  const shakeX = G.shake > 0 ? Math.sin(clock * 70) * G.shake : 0;
  for (const [panel, x] of [[0, LEFT_X], [1, RIGHT_X]]) {
    ctx.save();
    ctx.translate(x + shakeX, PANEL_Y);
    roundRect(ctx, -5, -5, PANEL_W + 10, PANEL_H + 10, 20, 'rgba(8,12,32,0.55)');
    ctx.beginPath(); ctx.roundRect(0, 0, PANEL_W, PANEL_H, 16); ctx.clip();
    drawPanel(ctx, hunt.world, panel === 0 ? hunt.objects : hunt.twinObjects, amb, clock);
    if (markers) drawMarkers(hunt);
    if (G.hintPulse && clock < G.hintPulse.until) {
      const r = 74 + Math.sin(clock * 7) * 13;
      ctx.beginPath(); ctx.arc(G.hintPulse.x, G.hintPulse.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.setLineDash([14, 10]); ctx.stroke(); ctx.setLineDash([]);
    }
    if (G.missFlash && G.missFlash.panel === panel && clock - G.missFlash.at < 0.55) {
      const { x: mx, y: my } = G.missFlash, r = 17;
      ctx.strokeStyle = CORAL; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(mx - r, my - r); ctx.lineTo(mx + r, my + r);
      ctx.moveTo(mx + r, my - r); ctx.lineTo(mx - r, my + r); ctx.stroke();
    }
    if (G.kbCursor && G.screen === 'play' && G.kbPanel === panel && G.kbActive) {
      const { x: kx, y: ky } = G.kbCursor;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(kx, ky, 21, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(kx - 30, ky); ctx.lineTo(kx - 12, ky); ctx.moveTo(kx + 12, ky); ctx.lineTo(kx + 30, ky);
      ctx.moveTo(kx, ky - 30); ctx.lineTo(kx, ky - 12); ctx.moveTo(kx, ky + 12); ctx.lineTo(kx, ky + 30);
      ctx.stroke();
    }
    ctx.restore();
    roundRect(ctx, x + shakeX, PANEL_Y, PANEL_W, PANEL_H, 16, null, 'rgba(255,255,255,0.5)', 2.4);
    // Panel name chip inside the top corner (never collides with the HUD).
    const chipLabel = panel === 0 ? '◀ ORIGINAL' : 'TWIN ▶';
    roundRect(ctx, x + shakeX + (panel === 0 ? 12 : PANEL_W - 128), PANEL_Y + 10, 116, 30, 15, 'rgba(12,18,44,0.78)');
    text(ctx, chipLabel, x + shakeX + (panel === 0 ? 70 : PANEL_W - 70), PANEL_Y + 26,
      { size: 14.5, weight: 900, color: '#ffffff', align: 'center' });
  }
  if (G.magnifier && G.pointer && G.screen === 'play') drawMagnifier(hunt, amb);
}
function drawMarkers(hunt) {
  for (const d of hunt.differences) {
    if (!d.found) continue;
    const m = G.markers.find((mk) => mk.x === d.x && mk.y === d.y);
    const age = m ? clock - m.at : 9;
    const pop = age < 0.38 ? 1 + Math.sin(age / 0.38 * Math.PI) * 0.55 : 1;
    const r = Math.max(30, d.radius * 0.82) * pop;
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#12c98a'; ctx.lineWidth = 4.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x + r * 0.72, d.y - r * 0.72, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#12c98a'; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.stroke();
    text(ctx, '✓', d.x + r * 0.72, d.y - r * 0.72 + 1, { size: 17, weight: 900, color: '#ffffff', align: 'center' });
  }
}
function drawMagnifier(hunt, amb) {
  const p = G.pointer;
  const panel = p.x < VIEW_W / 2 ? 0 : 1;
  const px = p.x - (panel === 0 ? LEFT_X : RIGHT_X), py = p.y - PANEL_Y;
  if (px < 0 || px > PANEL_W || py < 0 || py > PANEL_H) return;
  const R = 104, zoom = 1.9;
  ctx.save();
  ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, Math.PI * 2); ctx.clip();
  ctx.translate(p.x, p.y); ctx.scale(zoom, zoom); ctx.translate(-px, -py);
  drawPanel(ctx, hunt.world, panel === 0 ? hunt.objects : hunt.twinObjects, amb, clock);
  drawMarkers(hunt);
  ctx.restore();
  ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, Math.PI * 2);
  ctx.strokeStyle = GOLD; ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath(); ctx.arc(p.x, p.y, R + 5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, '🔍 ×1.9', p.x, p.y - R - 18, { size: 16, weight: 900, color: GOLD, align: 'center', shadow: true });
}

// ---------- screens ----------------------------------------------------------
function drawMenu() {
  if (!G.menuHunt) {
    G.menuHunt = generateHunt({ worldIndex: 3, seed: 'menu-preview' });
    G.menuAmb = makeAmbient('menu-preview', 3);
    // Pre-find six so the cover shows markers + several still unfound.
    G.menuHunt.differences.slice(0, 6).forEach((d, i) => { d.found = true; G.markers.push({ x: d.x, y: d.y, at: -9 }); });
    G.found = 6;
  }
  titleBanner();
  pill(ctx, 872, 22, 182, 54, '⭐ STARS', `${totalStars()}/108`, GOLD);
  pill(ctx, 1066, 22, 188, 54, '🏆 AWARDS', `${save.achievements.length}/12`, CORAL);
  pill(ctx, 872, 84, 382, 40, 'CLEARED', `${clearedWorlds()}/36 worlds · ${clearedWorlds() * 15}/540`, TEAL);
  drawPanels(G.menuHunt, G.menuAmb);
  // Big remaining counter overlapping the gutter.
  const cx = VIEW_W / 2, cy = PANEL_Y + 66;
  ctx.beginPath(); ctx.arc(cx, cy, 58, 0, Math.PI * 2);
  ctx.fillStyle = '#17233b'; ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.stroke();
  text(ctx, '9', cx, cy - 10, { size: 58, weight: 900, color: '#ffffff', align: 'center' });
  text(ctx, 'LEFT TO FIND', cx, cy + 32, { size: 12.5, weight: 900, color: GOLD, align: 'center' });
  const y = 706;
  button(ctx, buttons, { x: 14, y, w: 252, h: 66, label: '▶ PLAY ATLAS', sub: '36 worlds · 540 differences', action: () => { G.screen = 'map'; Sound.click(); }, fill: '#0e9f6e', size: 24 });
  button(ctx, buttons, { x: 278, y, w: 238, h: 66, label: '🗺️ WORLD MAP', sub: '4 chapters · 108 stars', action: () => { G.screen = 'map'; Sound.click(); }, fill: '#2b50aa' });
  button(ctx, buttons, { x: 528, y, w: 226, h: 66, label: '🌩️ BLITZ', sub: 'Lightning rounds', action: startBlitz, fill: '#b5179e' });
  button(ctx, buttons, { x: 766, y, w: 238, h: 66, label: '📅 DAILY', sub: save.dailyDone === dailySeed() ? 'Done today ✓' : 'Same hunt for everyone', action: startDaily, fill: '#e76f51' });
  button(ctx, buttons, { x: 1016, y, w: 250, h: 66, label: '🏆 AWARDS 12', sub: 'Achievements & help', action: () => { G.screen = 'achievements'; Sound.click(); }, fill: '#5a3a9e' });
}
function drawMap() {
  titleBanner(true);
  pill(ctx, 872, 20, 196, 50, '⭐ STARS', `${totalStars()}/108`, GOLD);
  pill(ctx, 1080, 20, 174, 50, '🏆 AWARDS', `${save.achievements.length}/12`, CORAL);
  // Chapter tabs
  CHAPTERS.forEach((ch, i) => {
    button(ctx, buttons, { x: 26 + i * 312, y: 116, w: 296, h: 58,
      label: `${ch.icon} ${i + 1}. ${ch.name}`, sub: ch.tagline,
      action: () => { G.chapter = i; Sound.click(); },
      fill: G.chapter === i ? '#0e9f6e' : '#24365e', size: 20, accent: G.chapter === i ? GOLD : null });
  });
  // 9 world cards
  for (let k = 0; k < 9; k++) {
    const i = G.chapter * 9 + k, world = WORLDS[i];
    const x = 26 + (k % 3) * 418, y = 192 + Math.floor(k / 3) * 148, w = 402, h = 134;
    const unlocked = isUnlocked(i);
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, world.sky[0]); g.addColorStop(0.62, world.sky[1]); g.addColorStop(1, world.ground);
    roundRect(ctx, x, y, w, h, 18, null);
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.clip();
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = world.far; ctx.globalAlpha = 0.6;
    ctx.beginPath(); ctx.arc(x + 70, y + h + 6, 74, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 190, y + h + 10, 96, Math.PI, 0); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(12,18,44,0.62)'; ctx.fillRect(x, y + h - 52, w, 52);
    ctx.restore();
    roundRect(ctx, x, y, w, h, 18, null, unlocked ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.25)', 2.2);
    roundRect(ctx, x + 14, y + 12, 52, 44, 12, 'rgba(12,18,44,0.72)');
    text(ctx, `${i + 1}`, x + 40, y + 35, { size: 27, weight: 900, color: GOLD, align: 'center' });
    text(ctx, world.name, x + 78, y + 28, { size: 25, weight: 900, color: '#ffffff', shadow: true });
    roundRect(ctx, x + 76, y + 46, 196, 26, 13, 'rgba(12,18,44,0.55)');
    text(ctx, '15 differences · 10 tricks', x + 88, y + 60, { size: 14.5, weight: 800, color: '#ffffff' });
    for (let sIdx = 0; sIdx < 3; sIdx++) drawStar(ctx, x + 40 + sIdx * 40, y + h - 26, 15, save.stars[i] > sIdx);
    text(ctx, unlocked ? (save.stars[i] ? 'CLEARED ✓ — play again' : '▶ PLAY — find all 15') : '🔒 Clear the previous world',
      x + w - 18, y + h - 26, { size: 16.5, weight: 900, color: unlocked ? GOLD : 'rgba(255,255,255,0.75)', align: 'right' });
    if (unlocked) buttons.push({ x, y, w, h, action: () => startWorld(i) });
  }
  const y = 650;
  DIFFICULTIES.forEach((d, i) => {
    button(ctx, buttons, { x: 26 + i * 262, y, w: 248, h: 62,
      label: `${d.icon} ${d.name}`, sub: d.desc,
      action: () => { save.difficulty = d.id; persist(); Sound.click(); },
      fill: save.difficulty === d.id ? '#b5179e' : '#24365e', size: 20, accent: save.difficulty === d.id ? GOLD : null });
  });
  button(ctx, buttons, { x: 812, y, w: 206, h: 62, label: '🌩️ BLITZ', sub: `Best ${save.bestBlitz}`, action: startBlitz, fill: '#7b2cbf' });
  button(ctx, buttons, { x: 1030, y, w: 224, h: 62, label: '⌂ MENU', sub: 'Back to title', action: () => { G.screen = 'menu'; Sound.click(); }, fill: '#24365e' });
  text(ctx, '108 stars to earn · 12 achievements · every world hides all 10 trick types',
    VIEW_W / 2, 742, { size: 17, weight: 800, color: 'rgba(255,255,255,0.85)', align: 'center' });
}
function drawAchievements() {
  titleBanner(true);
  text(ctx, `🏆 Achievements — ${save.achievements.length} of 12 unlocked`, 26, 132, { size: 30, weight: 900, color: '#ffffff' });
  ACHIEVEMENTS.forEach((a, i) => {
    const x = 26 + (i % 3) * 418, y = 164 + Math.floor(i / 3) * 118, w = 402, h = 104;
    const got = save.achievements.includes(a.id);
    roundRect(ctx, x, y, w, h, 18, got ? 'rgba(255,209,102,0.16)' : 'rgba(255,255,255,0.07)',
      got ? GOLD : 'rgba(255,255,255,0.22)', got ? 2.6 : 1.6);
    text(ctx, a.icon, x + 42, y + h / 2, { size: 44, align: 'center' });
    text(ctx, a.name, x + 84, y + 34, { size: 22, weight: 900, color: got ? GOLD : 'rgba(255,255,255,0.85)' });
    text(ctx, a.desc, x + 84, y + 64, { size: 15.5, weight: 600, color: 'rgba(255,255,255,0.78)' });
    text(ctx, got ? '✓' : '🔒', x + w - 30, y + 30, { size: 22, weight: 900, color: got ? TEAL : 'rgba(255,255,255,0.6)', align: 'center' });
  });
  text(ctx, 'How to play: click either panel where the twins differ · H hint · M magnifier · P pause · arrows/WASD + Enter for keyboard play',
    VIEW_W / 2, 668, { size: 17.5, weight: 700, color: 'rgba(255,255,255,0.9)', align: 'center' });
  text(ctx, '10 tricks in every world: vanished · extra · colour · size · flipped · moved · pattern · count · symbol · glow',
    VIEW_W / 2, 696, { size: 16, weight: 700, color: GOLD, align: 'center' });
  button(ctx, buttons, { x: 490, y: 720, w: 300, h: 58, label: '⌂ BACK TO MENU', action: () => { G.screen = 'menu'; Sound.click(); }, fill: '#0e9f6e' });
}
function drawPlay() {
  const hunt = G.hunt, world = hunt.world;
  const remaining = hunt.differences.length - G.found;
  // Header: world identity + scale line
  const modeLabel = G.mode === 'blitz' ? `🌩️ BLITZ ROUND ${G.blitzRound}` : G.mode === 'daily' ? '📅 DAILY CHALLENGE' : `WORLD ${G.worldIndex + 1}/36`;
  text(ctx, `${modeLabel} — ${world.name}`, 22, 32, { size: 27, weight: 900, color: '#ffffff', shadow: true });
  text(ctx, G.mode === 'campaign'
    ? `${CHAPTERS[worldChapter(G.worldIndex)].icon} ${CHAPTERS[worldChapter(G.worldIndex)].name}`
    : '36 worlds · 540 differences', 24, 64, { size: 16, weight: 800, color: GOLD });
  text(ctx, '88 objects · 108 stars · 12 awards', 24, 90, { size: 14.5, weight: 700, color: 'rgba(255,255,255,0.8)' });
  // Big remaining counter, centre top
  const cx = VIEW_W / 2;
  roundRect(ctx, cx - 118, 10, 236, 84, 22, feverActive() ? '#7a2a0e' : 'rgba(12,18,44,0.92)', feverActive() ? '#ff8c42' : GOLD, 3.4);
  text(ctx, `${remaining}`, cx - 52, 46, { size: 62, weight: 900, color: '#ffffff', align: 'center' });
  text(ctx, 'LEFT', cx + 42, 34, { size: 21, weight: 900, color: GOLD, align: 'center' });
  text(ctx, `found ${G.found}/${hunt.differences.length}`, cx + 42, 62, { size: 16, weight: 800, color: 'rgba(255,255,255,0.9)', align: 'center' });
  progressBar(ctx, cx - 100, 80, 200, 9, G.found / hunt.differences.length, feverActive() ? '#ff8c42' : TEAL);
  // Right-hand stats
  const urgent = G.timeLeft <= 30 && !G.over;
  pill(ctx, 902, 12, 168, 52, '⏱ TIME', formatTime(G.timeLeft), urgent ? CORAL : TEAL);
  pill(ctx, 1082, 12, 176, 52, 'SCORE', `${G.score}`, GOLD);
  pill(ctx, 902, 70, 168, 44, '✕ MISS', `${G.mistakes}`, CORAL);
  pill(ctx, 1082, 70, 176, 44, '⭐ STARS', `${totalStars()}/108`, GOLD);
  drawPanels(hunt, G.amb);
  // Combo / FEVER meter in the gutter
  const gx = VIEW_W / 2, gy = PANEL_Y + 150;
  if (G.combo >= 2 || feverActive()) {
    roundRect(ctx, gx - 62, gy - 44, 124, 88, 18, feverActive() ? '#ff6d00' : 'rgba(12,18,44,0.9)', GOLD, 3);
    text(ctx, feverActive() ? '🔥 FEVER' : 'COMBO', gx, gy - 22, { size: 17, weight: 900, color: '#ffffff', align: 'center' });
    text(ctx, `×${G.combo}`, gx, gy + 8, { size: 38, weight: 900, color: '#ffffff', align: 'center' });
    text(ctx, feverActive() ? 'SCORE ×2!' : `${5 - G.combo} to FEVER`, gx, gy + 34, { size: 13, weight: 900, color: GOLD, align: 'center' });
  }
  // Bottom control bar
  const y = 706;
  button(ctx, buttons, { x: 14, y, w: 196, h: 62, label: `💡 HINT ×${G.hintsLeft}`, sub: 'Pulse a region (H)', action: useHint, fill: '#b8860b', disabled: G.hintsLeft <= 0 });
  button(ctx, buttons, { x: 222, y, w: 210, h: 62, label: G.magnifier ? '🔍 LOUPE ON' : '🔍 MAGNIFIER', sub: 'Follow pointer (M)', action: () => { G.magnifier = !G.magnifier; Sound.click(); }, fill: G.magnifier ? '#0e9f6e' : '#24365e', accent: G.magnifier ? GOLD : null });
  button(ctx, buttons, { x: 444, y, w: 176, h: 62, label: G.paused ? '▶ RESUME' : '⏸ PAUSE', sub: '(P)', action: () => { G.paused = !G.paused; Sound.click(); }, fill: '#24365e' });
  button(ctx, buttons, { x: 632, y, w: 196, h: 62, label: '↻ RESTART', sub: 'Fresh differences', action: () => { if (G.mode === 'blitz') startBlitz(); else if (G.mode === 'daily') startDaily(); else startWorld(G.worldIndex); }, fill: '#24365e' });
  button(ctx, buttons, { x: 840, y, w: 196, h: 62, label: save.muted ? '🔇 MUTED' : '🔊 SOUND', sub: 'Synth effects', action: () => { save.muted = !save.muted; Sound.setMuted(save.muted); persist(); Sound.click(); }, fill: '#24365e' });
  button(ctx, buttons, { x: 1048, y, w: 218, h: 62, label: '🗺️ MAP / MENU', sub: '36 worlds · 108 stars', action: () => { G.screen = 'map'; G.over = null; Sound.click(); }, fill: '#2b50aa' });
  if (G.paused && !G.over) overlay('⏸ Paused', 'The twins are holding still for you.', [
    { label: '▶ RESUME', action: () => { G.paused = false; } },
    { label: '🗺️ WORLD MAP', action: () => { G.screen = 'map'; G.paused = false; } },
  ]);
  if (G.over) drawEndOverlay();
}
function overlay(title, sub, actions) {
  ctx.fillStyle = 'rgba(8,12,34,0.72)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  roundRect(ctx, 340, 216, 600, 368, 28, PAPER, GOLD, 4);
  text(ctx, title, VIEW_W / 2, 292, { size: 48, weight: 900, color: '#17233b', align: 'center' });
  text(ctx, sub, VIEW_W / 2, 344, { size: 20, weight: 700, color: '#44507a', align: 'center' });
  actions.forEach((a, i) => {
    button(ctx, buttons, { x: 470, y: 392 + i * 78, w: 340, h: 64, label: a.label, action: a.action, fill: i === 0 ? '#0e9f6e' : '#24365e', size: 23 });
  });
}
function drawEndOverlay() {
  const won = G.over === 'win';
  ctx.fillStyle = 'rgba(8,12,34,0.68)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  roundRect(ctx, 320, 168, 640, 464, 30, PAPER, won ? GOLD : CORAL, 4.5);
  text(ctx, won ? '🎉 WORLD CLEARED!' : (G.mode === 'blitz' ? '🌩️ BLITZ OVER' : "⏰ TIME'S UP"),
    VIEW_W / 2, 238, { size: 46, weight: 900, color: '#17233b', align: 'center' });
  text(ctx, `${G.hunt.world.name} — found ${G.found}/${G.hunt.differences.length} · mistakes ${G.mistakes} · best combo ×${G.bestCombo}`,
    VIEW_W / 2, 286, { size: 19, weight: 700, color: '#44507a', align: 'center' });
  if (won && G.mode !== 'blitz') {
    for (let i = 0; i < 3; i++) {
      const pop = 1 + Math.max(0, Math.sin(clock * 3 + i)) * 0.08;
      drawStar(ctx, VIEW_W / 2 - 92 + i * 92, 356, 42 * pop, G.earnedStars > i);
    }
    text(ctx, `⭐ ${totalStars()}/108 stars · ${clearedWorlds()}/36 worlds · ${save.achievements.length}/12 achievements`,
      VIEW_W / 2, 420, { size: 19, weight: 900, color: '#b8860b', align: 'center' });
  } else {
    text(ctx, G.mode === 'blitz' ? `Score ${G.blitzScore} · reached round ${G.blitzRound} · best ${save.bestBlitz}`
      : `${G.hunt.differences.length - G.found} differences were still hiding…`,
      VIEW_W / 2, 356, { size: 24, weight: 900, color: '#44507a', align: 'center' });
  }
  text(ctx, `SCORE ${G.score}`, VIEW_W / 2, 458, { size: 34, weight: 900, color: '#17233b', align: 'center' });
  const actions = [];
  if (won && G.mode === 'campaign' && G.worldIndex < 35)
    actions.push({ label: `▶ NEXT ${G.worldIndex + 2}/36`, action: () => startWorld(G.worldIndex + 1) });
  actions.push({ label: G.mode === 'blitz' ? '🌩️ BLITZ AGAIN' : '↻ PLAY AGAIN',
    action: () => { if (G.mode === 'blitz') startBlitz(); else if (G.mode === 'daily') startDaily(); else startWorld(G.worldIndex); } });
  actions.push({ label: '🗺️ WORLD MAP', action: () => { G.screen = 'map'; G.over = null; } });
  // Lay out up to 3 actions in a row under the score.
  actions.slice(0, 3).forEach((a, i) => {
    const bw = 196, total = actions.length * bw + (actions.length - 1) * 14;
    button(ctx, buttons, { x: VIEW_W / 2 - total / 2 + i * (bw + 14), y: 492, w: bw, h: 62,
      label: a.label, action: a.action, fill: i === 0 ? '#0e9f6e' : '#24365e', size: 17.5 });
  });
}
function drawToastAndPopups() {
  G.popups = G.popups.filter((p) => clock - p.at < 1.15);
  for (const p of G.popups) {
    const age = clock - p.at;
    ctx.globalAlpha = 1 - age / 1.15;
    text(ctx, p.label, p.x, p.y - age * 46, { size: 25, weight: 900, color: p.color, align: 'center', shadow: true });
  }
  ctx.globalAlpha = 1;
  if (G.toast && clock < G.toast.until) {
    const w = 460, x = VIEW_W / 2 - w / 2, y = 104;
    roundRect(ctx, x, y, w, 74, 20, 'rgba(18,26,52,0.95)', GOLD, 3);
    text(ctx, G.toast.icon, x + 44, y + 37, { size: 40, align: 'center' });
    text(ctx, G.toast.title, x + 84, y + 24, { size: 16, weight: 900, color: GOLD });
    text(ctx, G.toast.name, x + 84, y + 50, { size: 24, weight: 900, color: '#ffffff' });
  }
}

// ---------- input -------------------------------------------------------------
function toGameCoords(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * VIEW_W / r.width, y: (e.clientY - r.top) * VIEW_H / r.height };
}
canvas.addEventListener('pointermove', (e) => { G.pointer = toGameCoords(e); });
canvas.addEventListener('pointerdown', (e) => {
  Sound.unlock();
  const p = toGameCoords(e); G.pointer = p; G.kbActive = false;
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { b.action(); return; }
  }
  if (G.screen !== 'play') return;
  for (const [panel, x] of [[0, LEFT_X], [1, RIGHT_X]]) {
    const px = p.x - x, py = p.y - PANEL_Y;
    if (px >= 0 && px <= PANEL_W && py >= 0 && py <= PANEL_H) { markAt(panel, px, py); return; }
  }
});
window.addEventListener('keydown', (e) => {
  Sound.unlock();
  const k = e.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'm') G.magnifier = !G.magnifier;
  else if (k === 'p' || k === 'escape') { if (G.screen === 'play') G.paused = !G.paused; }
  else if (G.screen === 'play' && G.kbCursor) {
    const step = e.shiftKey ? 42 : 18;
    let used = true;
    if (k === 'arrowleft' || k === 'a') G.kbCursor.x -= step;
    else if (k === 'arrowright' || k === 'd') G.kbCursor.x += step;
    else if (k === 'arrowup' || k === 'w') G.kbCursor.y -= step;
    else if (k === 'arrowdown' || k === 's') G.kbCursor.y += step;
    else if (k === 'tab') { G.kbPanel = 1 - G.kbPanel; }
    else if (k === 'enter' || k === ' ') markAt(G.kbPanel, G.kbCursor.x, G.kbCursor.y);
    else used = false;
    if (used) {
      G.kbActive = true;
      G.kbCursor.x = Math.max(8, Math.min(PANEL_W - 8, G.kbCursor.x));
      G.kbCursor.y = Math.max(8, Math.min(PANEL_H - 8, G.kbCursor.y));
      e.preventDefault();
    }
  }
});
function fitCanvas() {
  const scale = Math.min(innerWidth / VIEW_W, innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}
window.addEventListener('resize', fitCanvas); fitCanvas();

// ---------- deterministic screenshot states -----------------------------------
function setupShot(name) {
  clock = 2.4;
  if (name === 'cover') { G.screen = 'menu'; }
  else if (name === 'play') {
    G.mode = 'campaign'; G.screen = 'play';
    newHunt(27, 'shot-play'); // Moonlit Bazaar
    G.timeLeft = 214; G.elapsed = 96; G.score = 2840; G.mistakes = 1; G.hintsLeft = 2;
    G.hunt.differences.slice(0, 9).forEach((d) => { d.found = true; G.markers.push({ x: d.x, y: d.y, at: -9 }); });
    G.found = 9; G.combo = 6; G.bestCombo = 6; G.feverUntil = clock + 14;
  } else if (name === 'map') {
    G.screen = 'map'; G.chapter = 1;
    save.stars = save.stars.map((_, i) => (i < 11 ? 3 - (i % 3 === 2 ? 1 : 0) : i === 11 ? 2 : 0));
    save.achievements = ['first-find', 'world-clear', 'flawless', 'combo-5', 'fever', 'chapter-1'];
  } else if (name === 'blitz') {
    G.mode = 'blitz'; G.screen = 'play'; G.blitzRound = 4; G.blitzScore = 5120;
    newHunt(12, 'shot-blitz', 9); // Kite Festival Shore
    G.timeLeft = 41; G.score = 5120; G.mistakes = 0; G.hintsLeft = 3;
    G.hunt.differences.slice(0, 5).forEach((d) => { d.found = true; G.markers.push({ x: d.x, y: d.y, at: -9 }); });
    G.found = 5; G.combo = 5; G.feverUntil = clock + 12;
  }
}

// ---------- main loop -----------------------------------------------------------
let lastTs = performance.now();
let lastWholeSecond = -1;
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
  if (!SHOT) clock += dt;
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 26);
  if (G.screen === 'play' && !G.paused && !G.over && !SHOT) {
    G.elapsed += dt; G.timeLeft -= dt;
    const whole = Math.ceil(G.timeLeft);
    if (whole !== lastWholeSecond) { lastWholeSecond = whole; if (whole <= 10 && whole > 0) Sound.tick(); }
    if (G.timeLeft <= 0) { G.timeLeft = 0; finishHunt(false); }
  }
  buttons = []; buttons.hover = G.pointer;
  backdrop();
  if (G.screen === 'menu') drawMenu();
  else if (G.screen === 'map') drawMap();
  else if (G.screen === 'achievements') drawAchievements();
  else drawPlay();
  drawToastAndPopups();
  requestAnimationFrame(frame);
}

if (params.has('autotest')) {
  const result = runAutotest();
  const el = document.getElementById('autotest-output');
  el.style.display = 'block';
  el.textContent = result.lines.join('\n');
  document.title = result.pass ? 'AUTOTEST PASS' : 'AUTOTEST FAIL';
  console.log(result.lines.join('\n'));
}
if (SHOT) setupShot(SHOT);
requestAnimationFrame(frame);
