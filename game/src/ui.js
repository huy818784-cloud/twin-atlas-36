// Canvas UI primitives for Twin Atlas: panels, pills, buttons, stars.
// Bold, high-contrast, readable at thumbnail size — big numbers first.

export const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
export const INK = '#17233b';
export const PAPER = '#fff8ec';
export const GOLD = '#ffd166';
export const CORAL = '#ff5d8f';
export const TEAL = '#2ec4b6';

export function roundRect(ctx, x, y, w, h, r, fill, stroke, lineWidth = 2) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}

export function text(ctx, str, x, y, { size = 20, weight = 700, color = INK, align = 'left', baseline = 'middle', shadow = false } = {}) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = baseline;
  if (shadow) { ctx.fillStyle = 'rgba(10,16,40,0.45)'; ctx.fillText(str, x + 2, y + 3); }
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}

export function pill(ctx, x, y, w, h, label, value, accent = GOLD) {
  roundRect(ctx, x, y, w, h, h / 2, 'rgba(18,26,52,0.88)', 'rgba(255,255,255,0.25)', 1.6);
  text(ctx, label, x + 15, y + h / 2, { size: 13, weight: 800, color: accent });
  const vSize = value.length > 12 ? 19 : value.length > 5 ? 22 : 26;
  text(ctx, value, x + w - 14, y + h / 2 + 1, { size: vSize, weight: 900, color: '#ffffff', align: 'right' });
}

/** Draw a button and register it for hit-testing. Returns nothing. */
export function button(ctx, buttons, { x, y, w, h = 52, label, sub = '', action, fill = '#24365e', color = '#ffffff', size = 21, disabled = false, accent = null }) {
  const hover = buttons.hover && buttons.hover.x >= x && buttons.hover.x <= x + w && buttons.hover.y >= y && buttons.hover.y <= y + h;
  ctx.save();
  if (disabled) ctx.globalAlpha = 0.45;
  roundRect(ctx, x, y + 4, w, h, 16, 'rgba(8,12,32,0.45)');
  roundRect(ctx, x, y - (hover && !disabled ? 2 : 0), w, h, 16, hover && !disabled ? lighten(fill) : fill, accent || 'rgba(255,255,255,0.35)', accent ? 3 : 1.6);
  text(ctx, label, x + w / 2, y + h / 2 - (sub ? 11 : 0) - (hover && !disabled ? 2 : 0),
    { size, weight: 900, color, align: 'center' });
  if (sub) text(ctx, sub, x + w / 2, y + h / 2 + 16, { size: 13.5, weight: 700, color: 'rgba(255,255,255,0.82)', align: 'center' });
  ctx.restore();
  if (!disabled) buttons.push({ x, y, w, h, action });
}

function lighten(hex) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.min(255, v + 26);
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

export function drawStar(ctx, x, y, r, filled, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.46 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? GOLD : 'rgba(255,255,255,0.28)';
  ctx.fill();
  ctx.strokeStyle = filled ? '#e09f1f' : 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1.8; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();
}

export function progressBar(ctx, x, y, w, h, frac, fill = TEAL) {
  roundRect(ctx, x, y, w, h, h / 2, 'rgba(10,16,40,0.55)');
  if (frac > 0) roundRect(ctx, x + 2, y + 2, Math.max(h - 4, (w - 4) * Math.min(1, frac)), h - 4, (h - 4) / 2, fill);
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
