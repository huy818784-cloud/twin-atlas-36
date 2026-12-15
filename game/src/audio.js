// Synthesized WebAudio sound effects for Twin Atlas — no audio files.
// Everything is created lazily on first user gesture; mute is persisted
// by the caller. All calls are safe no-ops if audio is unavailable.

let ctx = null;
let muted = false;

function ensureContext() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch { return null; }
  return ctx;
}

function tone(freq, dur, { type = 'sine', gain = 0.16, slide = 0, delay = 0 } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export const Sound = {
  setMuted(m) { muted = !!m; },
  get muted() { return muted; },
  unlock() { ensureContext(); },
  click() { tone(660, 0.07, { type: 'triangle', gain: 0.1 }); },
  found(combo = 1) {
    const base = 523 * Math.pow(1.059, Math.min(combo - 1, 11));
    tone(base, 0.16, { type: 'triangle', gain: 0.18 });
    tone(base * 1.5, 0.22, { type: 'triangle', gain: 0.16, delay: 0.07 });
    tone(base * 2, 0.3, { gain: 0.1, delay: 0.14 });
  },
  mistake() { tone(196, 0.24, { type: 'sawtooth', gain: 0.07, slide: -70 }); },
  hint() { tone(880, 0.14, { gain: 0.12 }); tone(1174, 0.2, { gain: 0.12, delay: 0.1 }); },
  fever() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, { type: 'square', gain: 0.07, delay: i * 0.08 })); },
  achievement() { [784, 988, 1174, 1568].forEach((f, i) => tone(f, 0.3, { type: 'triangle', gain: 0.14, delay: i * 0.09 })); },
  win() { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.34, { type: 'triangle', gain: 0.16, delay: i * 0.13 })); },
  lose() { [392, 349, 311, 262].forEach((f, i) => tone(f, 0.3, { type: 'triangle', gain: 0.13, delay: i * 0.15 })); },
  tick() { tone(1046, 0.05, { gain: 0.06 }); },
};
