// Vector art for all 88 Twin Atlas object kinds, drawn with canvas paths.
// Every kind is recognisable at thumbnail size: bold silhouette, two-tone
// shading, a face or emblem where it helps, and pattern variants
// (0 plain, 1 stripes, 2 dots) so pattern differences are clearly visible.

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amt), g = clamp(((n >> 8) & 255) + amt), b = clamp((n & 255) + amt);
  return `rgb(${r},${g},${b})`;
}
const TAU = Math.PI * 2;
function circ(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
function ell(ctx, x, y, rx, ry, fill, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
function rect(ctx, x, y, w, h, fill, r = 0) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
}
function poly(ctx, pts, fill) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, w) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}
function eyes(ctx, x, y, gap, r = 2.6) { circ(ctx, x - gap, y, r, '#263238'); circ(ctx, x + gap, y, r, '#263238'); }
function smile(ctx, x, y, r) {
  ctx.beginPath(); ctx.arc(x, y, r, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = '#263238'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.stroke();
}
function patternOverlay(ctx, o, s) {
  if (o.pattern === 0) return;
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, s * 0.42, 0, TAU); ctx.clip();
  ctx.globalAlpha = 0.4;
  if (o.pattern === 1) { // bold stripes
    ctx.fillStyle = '#ffffff';
    for (let i = -3; i < 4; i += 2) ctx.fillRect(-s / 2, i * s * 0.14, s, s * 0.075);
  } else { // polka dots
    ctx.fillStyle = '#ffffff';
    for (let ix = -2; ix <= 2; ix++) for (let iy = -2; iy <= 2; iy++)
      if ((ix + iy) % 2 === 0) { ctx.beginPath(); ctx.arc(ix * s * 0.2, iy * s * 0.2, s * 0.055, 0, TAU); ctx.fill(); }
  }
  ctx.restore(); ctx.globalAlpha = 1;
}
function symbolBadge(ctx, o, s) {
  if (!o.showSymbol) return;
  circ(ctx, s * 0.3, -s * 0.34, s * 0.19, '#ffffff');
  ctx.beginPath(); ctx.arc(s * 0.3, -s * 0.34, s * 0.19, 0, TAU);
  ctx.strokeStyle = '#263238'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#263238'; ctx.font = `900 ${s * 0.26}px system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(o.symbol, s * 0.3, -s * 0.33);
}

// --- plants & nature -------------------------------------------------------
const ART = {
  pine(ctx, o, s) { const c = o.color;
    rect(ctx, -s * .06, s * .18, s * .12, s * .3, '#7a4a21');
    for (let i = 0; i < 3; i++) { const w = s * (.46 - i * .1), y = s * (.22 - i * .24);
      poly(ctx, [[-w, y], [w, y], [0, y - s * .34]], i % 2 ? shade(c, 18) : c); }
    circ(ctx, 0, -s * .52, s * .06, '#ffd166'); },
  tree(ctx, o, s) { const c = o.color;
    rect(ctx, -s * .07, s * .05, s * .14, s * .45, '#7a4a21', 4);
    line(ctx, 0, s * .1, -s * .22, -s * .12, '#7a4a21', s * .07);
    line(ctx, 0, s * .05, s * .24, -s * .16, '#7a4a21', s * .07);
    circ(ctx, -s * .24, -s * .2, s * .26, shade(c, -14)); circ(ctx, s * .24, -s * .22, s * .27, shade(c, -6));
    circ(ctx, 0, -s * .36, s * .32, c); circ(ctx, -s * .1, -s * .44, s * .12, shade(c, 30));
    if (o.kind === 'appleTree') for (const [x, y] of [[-.28, -.3], [.18, -.44], [.3, -.14], [-.05, -.2]]) circ(ctx, s * x, s * y, s * .055, '#e63946');
    if (o.kind === 'cherryTree') for (const [x, y] of [[-.3, -.34], [.24, -.4], [.05, -.16]]) circ(ctx, s * x, s * y, s * .06, '#fff0f6'); },
  palm(ctx, o, s) { const c = o.color;
    ctx.beginPath(); ctx.moveTo(0, s * .5); ctx.quadraticCurveTo(s * .12, 0, s * .02, -s * .34);
    ctx.strokeStyle = '#a9714b'; ctx.lineWidth = s * .1; ctx.lineCap = 'round'; ctx.stroke();
    for (let i = 0; i < 6; i++) { const a = -Math.PI * .95 + i * .38;
      ctx.beginPath(); ctx.moveTo(s * .02, -s * .36);
      ctx.quadraticCurveTo(s * .02 + Math.cos(a) * s * .34, -s * .36 + Math.sin(a) * s * .3 - s * .08,
        s * .02 + Math.cos(a) * s * .5, -s * .36 + Math.sin(a) * s * .42 + s * .12);
      ctx.strokeStyle = i % 2 ? shade(c, 20) : c; ctx.lineWidth = s * .07; ctx.stroke(); }
    circ(ctx, -s * .05, -s * .3, s * .07, '#7a4a21'); circ(ctx, s * .1, -s * .28, s * .07, '#8d5a33'); },
  cactus(ctx, o, s) { const c = o.color;
    rect(ctx, -s * .13, -s * .46, s * .26, s * .92, c, s * .13);
    rect(ctx, -s * .36, -s * .24, s * .15, s * .4, shade(c, 12), s * .08);
    rect(ctx, -s * .36, s * .02, s * .26, s * .14, shade(c, 12), s * .07);
    rect(ctx, s * .21, -s * .36, s * .15, s * .44, shade(c, -10), s * .08);
    rect(ctx, s * .1, -s * .06, s * .26, s * .14, shade(c, -10), s * .07);
    circ(ctx, 0, -s * .5, s * .09, '#ff5d8f'); eyes(ctx, 0, -s * .2, s * .07); smile(ctx, 0, -s * .14, s * .07); },
  flower(ctx, o, s) { const c = o.color;
    line(ctx, 0, s * .5, 0, -s * .05, '#2d6a4f', s * .06);
    ell(ctx, -s * .16, s * .26, s * .16, s * .07, '#40916c', -.6); ell(ctx, s * .16, s * .34, s * .16, s * .07, '#52b788', .6);
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6;
      ell(ctx, Math.cos(a) * s * .2, -s * .24 + Math.sin(a) * s * .2, s * .15, s * .1, i % 2 ? shade(c, 22) : c, a); }
    circ(ctx, 0, -s * .24, s * .14, '#ffd166'); eyes(ctx, 0, -s * .27, s * .055, 2.2); smile(ctx, 0, -s * .22, s * .05); },
  sunflower(ctx, o, s) { const c = o.color;
    line(ctx, 0, s * .5, 0, -s * .02, '#2d6a4f', s * .07);
    ell(ctx, -s * .18, s * .3, s * .17, s * .08, '#40916c', -.6);
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12;
      ell(ctx, Math.cos(a) * s * .27, -s * .24 + Math.sin(a) * s * .27, s * .14, s * .06, i % 2 ? shade(c, 18) : c, a); }
    circ(ctx, 0, -s * .24, s * .2, '#7a4a21'); eyes(ctx, 0, -s * .28, s * .07, 2.4); smile(ctx, 0, -s * .22, s * .07); },
  mushroom(ctx, o, s) { const c = o.color;
    rect(ctx, -s * .16, -s * .05, s * .32, s * .5, '#fff3e0', s * .1);
    ctx.beginPath(); ctx.arc(0, -s * .02, s * .44, Math.PI, 0); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    for (const [x, y, r] of [[-.22, -.26, .07], [.12, -.36, .09], [.28, -.16, .06], [-.02, -.14, .05]])
      circ(ctx, s * x, s * y, s * r, '#ffffff');
    eyes(ctx, 0, s * .16, s * .08); smile(ctx, 0, s * .22, s * .07);
    ell(ctx, -s * .3, s * .46, s * .18, s * .07, '#57a773'); ell(ctx, s * .3, s * .46, s * .18, s * .07, '#40916c'); },
  bush(ctx, o, s) { const c = o.color;
    circ(ctx, -s * .24, s * .18, s * .26, shade(c, -16)); circ(ctx, s * .24, s * .18, s * .26, shade(c, -8));
    circ(ctx, 0, -s * .05, s * .34, c); circ(ctx, -s * .12, -s * .18, s * .13, shade(c, 32));
    for (const [x, y] of [[-.24, .02], [.16, -.2], [.3, .16], [-.02, .2]]) circ(ctx, s * x, s * y, s * .05, '#ff5d8f');
    eyes(ctx, 0, s * .02, s * .09); smile(ctx, 0, s * .09, s * .08); },
  fern(ctx, o, s) { const c = o.color;
    for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * .34;
      ctx.beginPath(); ctx.moveTo(0, s * .48);
      ctx.quadraticCurveTo(Math.cos(a) * s * .3, s * .48 + Math.sin(a) * s * .55,
        Math.cos(a) * s * .48, s * .48 + Math.sin(a) * s * .92);
      ctx.strokeStyle = i % 2 ? shade(c, 24) : c; ctx.lineWidth = s * .055; ctx.lineCap = 'round'; ctx.stroke();
      for (let j = 1; j <= 3; j++) { const t = j / 4;
        ell(ctx, Math.cos(a) * s * .48 * t, s * .48 + Math.sin(a) * s * .92 * t, s * .09, s * .04, shade(c, 14), a + .7); } } },
  bamboo(ctx, o, s) { const c = o.color;
    for (const dx of [-.24, 0, .24]) { rect(ctx, s * dx - s * .055, -s * .48, s * .11, s * .96, dx === 0 ? c : shade(c, -18), 5);
      for (let i = 0; i < 4; i++) rect(ctx, s * dx - s * .06, -s * .3 + i * s * .24, s * .12, s * .035, shade(c, -42)); }
    ell(ctx, -s * .36, -s * .42, s * .17, s * .06, shade(c, 20), -.7);
    ell(ctx, s * .38, -s * .3, s * .17, s * .06, c, .7); ell(ctx, s * .3, -s * .5, s * .15, s * .055, shade(c, 28), .4); },
  coral(ctx, o, s) { const c = o.color;
    ctx.lineCap = 'round';
    const branch = (x, y, a, len, w, col) => { const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
      line(ctx, x, y, x2, y2, col, w); circ(ctx, x2, y2, w * .62, shade(col, 26));
      if (len > s * .16) { branch(x2, y2, a - .55, len * .68, w * .72, col); branch(x2, y2, a + .5, len * .62, w * .7, shade(col, 12)); } };
    branch(0, s * .48, -Math.PI / 2, s * .34, s * .11, c);
    branch(-s * .22, s * .48, -Math.PI / 2 - .4, s * .24, s * .08, shade(c, -18));
    branch(s * .24, s * .48, -Math.PI / 2 + .42, s * .22, s * .08, shade(c, 16)); },
  crystal(ctx, o, s) { const c = o.color;
    poly(ctx, [[-s * .3, s * .48], [-s * .2, -s * .3], [0, -s * .52], [s * .16, s * .48]], c);
    poly(ctx, [[0, -s * .52], [s * .16, s * .48], [s * .02, s * .48]], shade(c, 44));
    poly(ctx, [[s * .14, s * .48], [s * .3, -s * .18], [s * .44, s * .48]], shade(c, -26));
    poly(ctx, [[-s * .44, s * .48], [-s * .34, -s * .05], [-s * .18, s * .48]], shade(c, 22));
    circ(ctx, -s * .05, -s * .34, s * .045, '#ffffff'); circ(ctx, s * .3, -s * .3, s * .035, '#ffffff'); },
  rock(ctx, o, s) { const c = o.color;
    poly(ctx, [[-s * .46, s * .42], [-s * .34, -s * .08], [-s * .08, -s * .34], [s * .26, -s * .22], [s * .46, s * .42]], c);
    poly(ctx, [[-s * .08, -s * .34], [s * .26, -s * .22], [s * .1, s * .42], [-s * .2, s * .42]], shade(c, 26));
    eyes(ctx, s * .02, s * .08, s * .1); smile(ctx, s * .02, s * .16, s * .08);
    ell(ctx, -s * .2, -s * .3, s * .14, s * .06, '#74c69d', -.4); },
  mountain(ctx, o, s) { const c = o.color;
    poly(ctx, [[-s * .5, s * .48], [0, -s * .5], [s * .5, s * .48]], c);
    poly(ctx, [[0, -s * .5], [s * .5, s * .48], [s * .08, s * .48]], shade(c, -24));
    poly(ctx, [[-s * .17, -s * .17], [0, -s * .5], [s * .17, -s * .17], [s * .07, -s * .1], [0, -s * .19], [-s * .08, -s * .1]], '#ffffff');
    eyes(ctx, 0, s * .14, s * .09); smile(ctx, 0, s * .22, s * .08); },
  volcano(ctx, o, s) { const c = o.color;
    poly(ctx, [[-s * .5, s * .48], [-s * .14, -s * .3], [s * .14, -s * .3], [s * .5, s * .48]], c);
    ell(ctx, 0, -s * .3, s * .16, s * .07, '#ff6d00');
    poly(ctx, [[-s * .06, -s * .26], [s * .05, -s * .26], [s * .12, s * .3], [s * .02, s * .42], [-s * .08, s * .2]], '#ff8c42');
    circ(ctx, -s * .1, -s * .44, s * .09, 'rgba(200,200,215,.85)'); circ(ctx, s * .06, -s * .54, s * .12, 'rgba(215,215,230,.8)');
    eyes(ctx, -s * .18, s * .22, s * .08); },
  pyramid(ctx, o, s) { const c = o.color;
    poly(ctx, [[-s * .5, s * .46], [0, -s * .48], [s * .5, s * .46]], c);
    poly(ctx, [[0, -s * .48], [s * .5, s * .46], [0, s * .46]], shade(c, -34));
    for (let i = 1; i < 4; i++) line(ctx, -s * .5 + i * s * .125, s * .46 - i * s * .235, i * s * .02, s * .46 - i * s * .235, shade(c, -40), 2.4);
    poly(ctx, [[-s * .09, s * .46], [0, s * .2], [s * .09, s * .46]], '#5a3a1a');
    circ(ctx, s * .38, -s * .4, s * .09, '#ffd60a'); },
  waterfall(ctx, o, s) { const c = o.color;
    poly(ctx, [[-s * .5, s * .48], [-s * .42, -s * .42], [-s * .12, -s * .42], [-s * .16, s * .48]], '#8d99ae');
    poly(ctx, [[s * .5, s * .48], [s * .42, -s * .42], [s * .12, -s * .42], [s * .16, s * .48]], '#7a8799');
    rect(ctx, -s * .14, -s * .44, s * .28, s * .86, c, 6);
    for (const dx of [-.07, 0, .07]) line(ctx, s * dx, -s * .4, s * dx, s * .36, 'rgba(255,255,255,.75)', 3);
    ell(ctx, 0, s * .44, s * .34, s * .1, shade(c, 34));
    circ(ctx, -s * .16, s * .36, s * .06, '#ffffff'); circ(ctx, s * .18, s * .38, s * .05, '#ffffff'); },

  // --- buildings & places --------------------------------------------------
  house(ctx, o, s) { const c = o.color;
    rect(ctx, -s * .34, -s * .02, s * .68, s * .5, '#fff6e8', 4);
    poly(ctx, [[-s * .44, -s * .02], [0, -s * .46], [s * .44, -s * .02]], c);
    rect(ctx, s * .18, -s * .42, s * .13, s * .24, '#b08968');
    rect(ctx, -s * .1, s * .14, s * .2, s * .34, shade(c, -30), 6); circ(ctx, s * .05, s * .32, s * .028, '#ffd166');
    rect(ctx, -s * .28, s * .1, s * .15, s * .15, '#aee7ff', 3); rect(ctx, s * .15, s * .1, s * .15, s * .15, '#aee7ff', 3);
    line(ctx, -s * .205, s * .1, -s * .205, s * .25, '#ffffff', 2.4); line(ctx, s * .225, s * .1, s * .225, s * .25, '#ffffff', 2.4); },
  castle(ctx, o, s) { const c = o.color;
    rect(ctx, -s * .42, -s * .28, s * .2, s * .76, shade(c, -14)); rect(ctx, s * .22, -s * .28, s * .2, s * .76, shade(c, -14));
    rect(ctx, -s * .24, -s * .12, s * .48, s * .6, c);
    for (const x of [-.42, -.24, .22]) for (let i = 0; i < 3; i++) rect(ctx, s * x + i * s * .075, -s * .38, s * .055, s * .12, shade(c, -24));
    poly(ctx, [[-s * .46, -s * .3], [-s * .32, -s * .56], [-s * .18, -s * .3]], '#bc4749');
    poly(ctx, [[s * .18, -s * .3], [s * .32, -s * .56], [s * .46, -s * .3]], '#bc4749');
    line(ctx, 0, -s * .12, 0, -s * .42, '#5a4a3a', 3);
    poly(ctx, [[0, -s * .42], [s * .2, -s * .36], [0, -s * .3]], '#ffd166');
    ctx.beginPath(); ctx.arc(0, s * .48, s * .13, Math.PI, 0); ctx.lineTo(s * .13, s * .48); ctx.closePath();
    ctx.fillStyle = '#5a3a1a'; ctx.fill();
    rect(ctx, -s * .06, -s * .02, s * .12, s * .18, '#ffd166', 6); },
  tower(ctx, o, s) { const c = o.color;
    poly(ctx, [[-s * .26, s * .48], [-s * .19, -s * .3], [s * .19, -s * .3], [s * .26, s * .48]], c);
    for (let i = 0; i < 4; i++) rect(ctx, -s * .24 + i * s * .13, -s * .42, s * .09, s * .13, shade(c, -26));
    rect(ctx, -s * .07, -s * .16, s * .14, s * .2, '#ffd166', 7);
    ctx.beginPath(); ctx.arc(0, s * .48, s * .11, Math.PI, 0); ctx.lineTo(s * .11, s * .48); ctx.closePath();
    ctx.fillStyle = '#4a2f1a'; ctx.fill();
    line(ctx, 0, -s * .42, 0, -s * .58, '#5a4a3a', 3);
    poly(ctx, [[0, -s * .58], [s * .18, -s * .52], [0, -s * .46]], '#ff5d8f'); },
  lighthouse(ctx, o, s) { const c = o.color;
    poly(ctx, [[-s * .2, s * .48], [-s * .13, -s * .3], [s * .13, -s * .3], [s * .2, s * .48]], '#ffffff');
    poly(ctx, [[-s * .175, s * .18], [s * .175, s * .18], [s * .155, -s * .04], [-s * .155, -s * .04]], c);
    poly(ctx, [[-s * .145, -s * .18], [s * .145, -s * .18], [s * .135, -s * .3], [-s * .135, -s * .3]], c);
    rect(ctx, -s * .15, -s * .44, s * .3, s * .15, '#ffd166', 4);
    poly(ctx, [[-s * .19, -s * .44], [0, -s * .6], [s * .19, -s * .44]], '#263238');
    ctx.globalAlpha = .35; poly(ctx, [[s * .15, -s * .4], [s * .52, -s * .56], [s * .52, -s * .22]], '#ffe66d'); ctx.globalAlpha = 1;
    rect(ctx, -s * .06, s * .3, s * .12, s * .18, '#263238', 5); },
  windmill(ctx, o, s) { const c = o.color;
    poly(ctx, [[-s * .24, s * .48], [-s * .13, -s * .18], [s * .13, -s * .18], [s * .24, s * .48]], c);
    poly(ctx, [[-s * .17, -s * .18], [0, -s * .34], [s * .17, -s * .18]], '#bc4749');
    rect(ctx, -s * .07, s * .24, s * .14, s * .24, '#7a4a21', 6);
    rect(ctx, -s * .06, -s * .06, s * .12, s * .13, '#aee7ff', 3);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .5;
      ctx.save(); ctx.translate(0, -s * .3); ctx.rotate(a);
      poly(ctx, [[0, 0], [s * .34, -s * .07], [s * .36, s * .05]], '#ffffff');
      line(ctx, 0, 0, s * .36, 0, '#8d5a33', 3.4); ctx.restore(); }
    circ(ctx, 0, -s * .3, s * .055, '#bc4749'); },
  tent(ctx, o, s) { const c = o.color;
    poly(ctx, [[-s * .5, s * .46], [0, -s * .42], [s * .5, s * .46]], c);
    poly(ctx, [[0, -s * .42], [s * .5, s * .46], [s * .06, s * .46]], shade(c, -30));
    poly(ctx, [[-s * .16, s * .46], [0, -s * .08], [s * .16, s * .46]], '#3a2a1a');
    line(ctx, 0, -s * .42, 0, -s * .58, '#5a4a3a', 3);
    poly(ctx, [[0, -s * .58], [s * .17, -s * .52], [0, -s * .46]], '#ffd166');
    circ(ctx, -s * .34, s * .3, s * .05, '#ffe66d'); },
  pagoda(ctx, o, s) { const c = o.color;
    rect(ctx, -s * .2, s * .12, s * .4, s * .36, '#fff6e8');
    rect(ctx, -s * .15, -s * .16, s * .3, s * .28, '#fff6e8');
    rect(ctx, -s * .1, -s * .4, s * .2, s * .24, '#fff6e8');
    for (const [y, w] of [[.14, .5], [-.14, .4], [-.38, .3]])
      poly(ctx, [[-s * w, s * y], [0, s * y - s * .15], [s * w, s * y], [s * w * .8, s * y + s * .04], [-s * w * .8, s * y + s * .04]], c);
    rect(ctx, -s * .07, s * .24, s * .14, s * .24, '#5a3a1a', 5);
    circ(ctx, 0, -s * .56, s * .045, '#ffd166'); line(ctx, 0, -s * .52, 0, -s * .44, '#ffd166', 3); },
  observatory(ctx, o, s) { const c = o.color;
    rect(ctx, -s * .36, s * .02, s * .72, s * .46, shade(c, -18), 4);
    ctx.beginPath(); ctx.arc(0, s * .04, s * .38, Math.PI, 0); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    rect(ctx, -s * .05, -s * .36, s * .1, s * .16, shade(c, -30));
    ctx.save(); ctx.translate(s * .05, -s * .2); ctx.rotate(-.65);
    rect(ctx, 0, -s * .07, s * .5, s * .14, '#8d99ae', 6); rect(ctx, s * .42, -s * .09, s * .1, s * .18, '#5a6a8a', 4); ctx.restore();
    rect(ctx, -s * .08, s * .2, s * .16, s * .28, '#3a4a6a', 6);
    rect(ctx, -s * .28, s * .14, s * .13, s * .13, '#ffd166', 3); rect(ctx, s * .16, s * .14, s * .13, s * .13, '#ffd166', 3); },
  ferris(ctx, o, s) { const c = o.color;
    line(ctx, 0, -s * .08, -s * .3, s * .48, '#5a6a8a', s * .06); line(ctx, 0, -s * .08, s * .3, s * .48, '#5a6a8a', s * .06);
    ctx.beginPath(); ctx.arc(0, -s * .1, s * .42, 0, TAU); ctx.strokeStyle = c; ctx.lineWidth = s * .045; ctx.stroke();
    const cab = ['#ffd166', '#7bf1a8', '#4dabf7', '#ff8fab', '#c77dff', '#ff9770', '#7bf1ff', '#ffe66d'];
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8;
      const x = Math.cos(a) * s * .42, y = -s * .1 + Math.sin(a) * s * .42;
      line(ctx, 0, -s * .1, x, y, shade(c, -30), 2.6);
      rect(ctx, x - s * .075, y - s * .02, s * .15, s * .13, cab[i], 5); }
    circ(ctx, 0, -s * .1, s * .07, '#ffd166'); },
  stall(ctx, o, s) { const c = o.color;
    rect(ctx, -s * .38, s * .08, s * .76, s * .4, '#a9714b', 4);
    for (let i = 0; i < 6; i++) poly(ctx, [[-s * .46 + i * s * .155, -s * .14], [-s * .385 + i * s * .155, -s * .36],
      [-s * .31 + i * s * .155, -s * .14]], i % 2 ? '#ffffff' : c);
    line(ctx, -s * .4, -s * .14, -s * .4, s * .1, '#7a4a21', 5); line(ctx, s * .4, -s * .14, s * .4, s * .1, '#7a4a21', 5);
    for (const [x, col] of [[-.26, '#e63946'], [-.1, '#ffb703'], [.07, '#7ac74f'], [.24, '#ff70a6']])
      circ(ctx, s * x, s * .02, s * .075, col);
    rect(ctx, -s * .38, s * .16, s * .76, s * .07, shade(c, -20)); },
  lantern(ctx, o, s) { const c = o.color;
    line(ctx, 0, -s * .56, 0, -s * .4, '#5a4a3a', 3);
    ell(ctx, 0, -s * .05, s * .3, s * .37, c);
    for (const dx of [-.18, -.09, 0, .09, .18]) {
      ctx.beginPath(); ctx.ellipse(0, -s * .05, Math.abs(s * dx) + 1, s * .37, 0, 0, TAU);
      ctx.strokeStyle = shade(c, -38); ctx.lineWidth = 2.2; ctx.stroke(); }
    rect(ctx, -s * .13, -s * .46, s * .26, s * .08, '#5a3a1a', 3); rect(ctx, -s * .13, s * .3, s * .26, s * .08, '#5a3a1a', 3);
    line(ctx, 0, s * .38, 0, s * .52, '#e63946', 4); circ(ctx, 0, s * .54, s * .04, '#ffd166');
    eyes(ctx, 0, -s * .1, s * .09); smile(ctx, 0, -s * .02, s * .08); },
  beehive(ctx, o, s) { const c = o.color;
    for (let i = 0; i < 5; i++) { const w = s * (.3 - Math.abs(i - 2) * .045);
      rect(ctx, -w, -s * .38 + i * s * .17, w * 2, s * .16, i % 2 ? shade(c, -22) : c, s * .08); }
    ell(ctx, 0, s * .18, s * .1, s * .13, '#5a3a1a');
    for (const [x, y] of [[-.42, -.3], [.44, -.12], [.36, .3]]) {
      ell(ctx, s * x, s * y, s * .07, s * .055, '#ffd166'); ell(ctx, s * x, s * y - s * .07, s * .055, s * .035, 'rgba(255,255,255,.85)'); } },
  signpost(ctx, o, s) { const c = o.color;
    rect(ctx, -s * .045, -s * .42, s * .09, s * .9, c, 3);
    poly(ctx, [[-s * .05, -s * .42], [s * .34, -s * .42], [s * .46, -s * .32], [s * .34, -s * .22], [-s * .05, -s * .22]], shade(c, 30));
    poly(ctx, [[s * .05, -s * .14], [-s * .34, -s * .14], [-s * .46, -s * .04], [-s * .34, s * .06], [s * .05, s * .06]], shade(c, 8));
    ctx.fillStyle = '#fff6e8'; ctx.font = `900 ${s * .17}px system-ui, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('★', s * .16, -s * .31); ctx.fillText('♥', -s * .16, -s * .03); },
  fountain(ctx, o, s) { const c = o.color;
    ell(ctx, 0, s * .36, s * .46, s * .15, '#b8c4d4'); ell(ctx, 0, s * .32, s * .4, s * .12, c);
    rect(ctx, -s * .06, -s * .1, s * .12, s * .44, '#9fb2c8', 4);
    ell(ctx, 0, -s * .12, s * .24, s * .08, '#b8c4d4'); ell(ctx, 0, -s * .15, s * .19, s * .06, c);
    for (const dx of [-.3, -.15, .15, .3]) {
      ctx.beginPath(); ctx.moveTo(0, -s * .34);
      ctx.quadraticCurveTo(s * dx * .7, -s * .3, s * dx, s * .28);
      ctx.strokeStyle = shade(c, 26); ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.stroke(); }
    circ(ctx, 0, -s * .38, s * .06, shade(c, 40)); },
  bridge(ctx, o, s) { const c = o.color;
    ctx.beginPath(); ctx.arc(0, s * .5, s * .5, Math.PI, 0); ctx.lineTo(s * .5, s * .5); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    ctx.beginPath(); ctx.arc(0, s * .5, s * .3, Math.PI, 0); ctx.lineTo(s * .3, s * .5); ctx.closePath();
    ctx.fillStyle = '#7fd1e8'; ctx.fill();
    for (let i = 0; i < 7; i++) { const x = -s * .42 + i * s * .14;
      rect(ctx, x, -s * .16 - Math.sin(i / 6 * Math.PI) * s * .14, s * .05, s * .2, shade(c, -34), 2); }
    ctx.beginPath(); ctx.arc(0, s * .5, s * .52, Math.PI * 1.08, Math.PI * 1.92);
    ctx.strokeStyle = shade(c, -34); ctx.lineWidth = 4; ctx.stroke(); },

  // --- vehicles -------------------------------------------------------------
  sailboat(ctx, o, s) { const c = o.color;
    poly(ctx, [[-s * .42, s * .24], [s * .42, s * .24], [s * .28, s * .46], [-s * .28, s * .46]], '#bc4749');
    line(ctx, 0, s * .24, 0, -s * .5, '#7a4a21', 4.4);
    poly(ctx, [[s * .03, -s * .48], [s * .03, s * .16], [s * .36, s * .16]], c);
    poly(ctx, [[-s * .03, -s * .4], [-s * .03, s * .16], [-s * .3, s * .16]], shade(c, -36) === c ? '#ffd166' : '#ffd166');
    poly(ctx, [[0, -s * .5], [s * .17, -s * .44], [0, -s * .38]], '#e63946');
    ell(ctx, -s * .24, s * .52, s * .2, s * .05, '#7fd1e8'); ell(ctx, s * .26, s * .52, s * .2, s * .05, '#aee7ff'); },
  ferry(ctx, o, s) { const c = o.color;
    poly(ctx, [[-s * .5, s * .2], [s * .5, s * .2], [s * .38, s * .46], [-s * .38, s * .46]], shade(c, -30));
    rect(ctx, -s * .4, -s * .08, s * .8, s * .28, '#ffffff', 5);
    rect(ctx, -s * .26, -s * .34, s * .52, s * .26, '#ffffff', 5);
    rect(ctx, s * .28, -s * .44, s * .13, s * .36, c, 4);
    for (let i = 0; i < 5; i++) rect(ctx, -s * .34 + i * s * .16, -s * .01, s * .1, s * .12, '#aee7ff', 3);
    for (let i = 0; i < 3; i++) rect(ctx, -s * .19 + i * s * .16, -s * .27, s * .1, s * .12, '#aee7ff', 3);
    ell(ctx, 0, s * .52, s * .44, s * .05, '#7fd1e8'); },
  canoe(ctx, o, s) { const c = o.color;
    poly(ctx, [[-s * .5, s * .1], [s * .5, s * .1], [s * .34, s * .38], [-s * .34, s * .38]], c);
    poly(ctx, [[-s * .5, s * .1], [s * .5, s * .1], [s * .42, s * .2], [-s * .42, s * .2]], shade(c, 34));
    circ(ctx, -s * .05, -s * .16, s * .13, '#f4c69b');
    poly(ctx, [[-s * .2, s * .12], [-s * .16, -s * .06], [s * .08, -s * .06], [s * .12, s * .12]], '#2a9d8f');
    poly(ctx, [[-s * .19, -s * .22], [s * .09, -s * .22], [-s * .05, -s * .36]], '#ffd166');
    line(ctx, s * .1, -s * .02, s * .34, s * .34, '#7a4a21', 5);
    ell(ctx, s * .36, s * .38, s * .07, s * .11, '#a9714b', .5);
    ell(ctx, 0, s * .48, s * .42, s * .05, '#7fd1e8'); },
  car(ctx, o, s) { const c = o.color;
    rect(ctx, -s * .48, s * .02, s * .96, s * .3, c, s * .1);
    poly(ctx, [[-s * .3, s * .04], [-s * .16, -s * .26], [s * .2, -s * .26], [s * .34, s * .04]], shade(c, 14));
    rect(ctx, -s * .2, -s * .21, s * .17, s * .2, '#cdeffd', 4); rect(ctx, s * .02, -s * .21, s * .17, s * .2, '#cdeffd', 4);
    for (const x of [-.3, .3]) { circ(ctx, s * x, s * .34, s * .13, '#263238'); circ(ctx, s * x, s * .34, s * .06, '#cfd8dc'); }
    circ(ctx, s * .45, s * .14, s * .05, '#ffe66d'); circ(ctx, -s * .45, s * .14, s * .045, '#ff8fab');
    eyes(ctx, 0, s * .16, s * .09); smile(ctx, 0, s * .2, s * .07); },
  bus(ctx, o, s) { const c = o.color;
    rect(ctx, -s * .5, -s * .34, s, s * .62, c, s * .09);
    rect(ctx, -s * .5, s * .1, s, s * .1, shade(c, -34));
    for (let i = 0; i < 4; i++) rect(ctx, -s * .44 + i * s * .24, -s * .26, s * .18, s * .22, '#cdeffd', 4);
    for (const x of [-.32, .32]) { circ(ctx, s * x, s * .32, s * .12, '#263238'); circ(ctx, s * x, s * .32, s * .055, '#cfd8dc'); }
    circ(ctx, s * .46, s * .02, s * .045, '#ffe66d');
    ctx.fillStyle = '#263238'; ctx.font = `900 ${s * .13}px system-ui, sans-serif`;
    ctx.textAlign = 'center'; ctx.fillText('BUS', 0, s * .02); },
  train(ctx, o, s) { const c = o.color;
    rect(ctx, -s * .5, -s * .14, s * .62, s * .44, c, 6);
    rect(ctx, s * .12, -s * .38, s * .36, s * .68, shade(c, 16), 6);
    rect(ctx, s * .18, -s * .3, s * .24, s * .2, '#cdeffd', 4);
    rect(ctx, -s * .44, -s * .32, s * .14, s * .2, '#263238', 3);
    circ(ctx, -s * .37, -s * .4, s * .09, 'rgba(230,230,240,.9)'); circ(ctx, -s * .26, -s * .5, s * .12, 'rgba(230,230,240,.75)');
    for (const x of [-.36, -.08, .3]) { circ(ctx, s * x, s * .36, s * .1, '#263238'); circ(ctx, s * x, s * .36, s * .045, '#cfd8dc'); }
    rect(ctx, -s * .5, s * .44, s, s * .045, '#8d99ae');
    for (let i = 0; i < 3; i++) rect(ctx, -s * .42 + i * s * .2, -s * .05, s * .13, s * .15, '#ffe66d', 3); },
  plane(ctx, o, s) { const c = o.color;
    ell(ctx, 0, 0, s * .5, s * .15, c);
    poly(ctx, [[-s * .44, -s * .04], [-s * .56, -s * .34], [-s * .36, -s * .3], [-s * .28, -s * .06]], '#e63946');
    poly(ctx, [[-s * .02, s * .06], [s * .14, s * .4], [s * .3, s * .4], [s * .2, s * .04]], '#4dabf7');
    poly(ctx, [[-s * .02, -s * .06], [s * .12, -s * .34], [s * .26, -s * .34], [s * .2, -s * .04]], shade('#4dabf7', 30));
    for (let i = 0; i < 5; i++) circ(ctx, -s * .24 + i * s * .14, -s * .03, s * .04, '#aee7ff');
    ell(ctx, s * .42, -s * .03, s * .07, s * .06, '#263238'); },
  balloon(ctx, o, s) { const c = o.color;
    ell(ctx, 0, -s * .18, s * .36, s * .4, c);
    ell(ctx, -s * .17, -s * .18, s * .13, s * .4, shade(c, 40));
    ell(ctx, s * .17, -s * .18, s * .13, s * .4, '#ffd166');
    ell(ctx, 0, -s * .18, s * .09, s * .4, shade(c, -24));
    line(ctx, -s * .16, s * .16, -s * .11, s * .34, '#7a4a21', 2.6); line(ctx, s * .16, s * .16, s * .11, s * .34, '#7a4a21', 2.6);
    rect(ctx, -s * .13, s * .34, s * .26, s * .18, '#a9714b', 3);
    eyes(ctx, 0, -s * .24, s * .09); smile(ctx, 0, -s * .16, s * .08); },
  kite(ctx, o, s) { const c = o.color;
    poly(ctx, [[0, -s * .5], [s * .34, -s * .08], [0, s * .34], [-s * .34, -s * .08]], c);
    poly(ctx, [[0, -s * .5], [s * .34, -s * .08], [0, -s * .08]], '#ffd166');
    poly(ctx, [[0, s * .34], [-s * .34, -s * .08], [0, -s * .08]], shade(c, -30));
    line(ctx, 0, -s * .5, 0, s * .34, 'rgba(255,255,255,.8)', 2.4);
    line(ctx, -s * .34, -s * .08, s * .34, -s * .08, 'rgba(255,255,255,.8)', 2.4);
    ctx.beginPath(); ctx.moveTo(0, s * .34); ctx.quadraticCurveTo(s * .2, s * .48, -s * .05, s * .58);
    ctx.strokeStyle = '#5a6a8a'; ctx.lineWidth = 2.4; ctx.stroke();
    for (const [x, y, col] of [[.1, .44, '#e63946'], [.02, .53, '#2a9d8f']])
      poly(ctx, [[s * x - s * .06, s * y], [s * x + s * .06, s * y], [s * x, s * y + s * .07]], col); },
  rocket(ctx, o, s) { const c = o.color;
    ctx.beginPath(); ctx.moveTo(0, -s * .56);
    ctx.quadraticCurveTo(s * .26, -s * .3, s * .24, s * .2); ctx.lineTo(-s * .24, s * .2);
    ctx.quadraticCurveTo(-s * .26, -s * .3, 0, -s * .56); ctx.fillStyle = c; ctx.fill();
    poly(ctx, [[-s * .22, s * .02], [-s * .44, s * .42], [-s * .2, s * .36]], '#e63946');
    poly(ctx, [[s * .22, s * .02], [s * .44, s * .42], [s * .2, s * .36]], '#e63946');
    circ(ctx, 0, -s * .16, s * .13, '#aee7ff');
    ctx.beginPath(); ctx.arc(0, -s * .16, s * .13, 0, TAU); ctx.strokeStyle = '#5a6a8a'; ctx.lineWidth = 3.4; ctx.stroke();
    poly(ctx, [[-s * .13, s * .24], [0, s * .58], [s * .13, s * .24]], '#ff8c42');
    poly(ctx, [[-s * .07, s * .24], [0, s * .46], [s * .07, s * .24]], '#ffd60a'); },
  bicycle(ctx, o, s) { const c = o.color;
    for (const x of [-.32, .32]) { ctx.beginPath(); ctx.arc(s * x, s * .28, s * .19, 0, TAU);
      ctx.strokeStyle = '#263238'; ctx.lineWidth = 4.4; ctx.stroke(); circ(ctx, s * x, s * .28, s * .04, '#8d99ae'); }
    line(ctx, -s * .32, s * .28, -s * .05, -s * .08, c, 5); line(ctx, -s * .05, -s * .08, s * .24, -s * .12, c, 5);
    line(ctx, s * .24, -s * .12, s * .32, s * .28, c, 5); line(ctx, -s * .05, -s * .08, s * .02, s * .28, c, 5);
    line(ctx, s * .02, s * .28, s * .32, s * .28, c, 4); line(ctx, -s * .32, s * .28, s * .02, s * .28, c, 4);
    line(ctx, -s * .14, -s * .16, -s * .02, -s * .16, '#263238', 5);
    line(ctx, s * .24, -s * .12, s * .3, -s * .24, '#263238', 4); line(ctx, s * .2, -s * .26, s * .38, -s * .22, '#263238', 4);
    circ(ctx, s * .02, s * .28, s * .06, '#5a6a8a'); },
  tractor(ctx, o, s) { const c = o.color;
    rect(ctx, -s * .48, -s * .02, s * .52, s * .3, c, 6);
    rect(ctx, s * .04, -s * .38, s * .4, s * .66, shade(c, 14), 6);
    rect(ctx, s * .11, -s * .31, s * .26, s * .3, '#cdeffd', 4);
    rect(ctx, -s * .42, -s * .3, s * .09, s * .3, '#263238', 3);
    circ(ctx, -s * .38, s * .34, s * .15, '#263238'); circ(ctx, -s * .38, s * .34, s * .07, '#ffd166');
    circ(ctx, s * .3, s * .28, s * .22, '#263238'); circ(ctx, s * .3, s * .28, s * .1, '#ffd166');
    circ(ctx, -s * .47, s * .08, s * .045, '#ffe66d'); },

  // --- animals ---------------------------------------------------------------
  cat(ctx, o, s) { const c = o.color;
    ell(ctx, 0, s * .3, s * .3, s * .22, c);
    poly(ctx, [[-s * .26, -s * .18], [-s * .3, -s * .46], [-s * .05, -s * .32]], c);
    poly(ctx, [[s * .26, -s * .18], [s * .3, -s * .46], [s * .05, -s * .32]], c);
    poly(ctx, [[-s * .23, -s * .24], [-s * .25, -s * .39], [-s * .11, -s * .3]], '#ffb7c5');
    poly(ctx, [[s * .23, -s * .24], [s * .25, -s * .39], [s * .11, -s * .3]], '#ffb7c5');
    circ(ctx, 0, -s * .1, s * .3, c);
    eyes(ctx, 0, -s * .14, s * .11, 3.2); poly(ctx, [[-s * .04, -s * .04], [s * .04, -s * .04], [0, s * .015]], '#ff5d8f');
    for (const d of [-1, 1]) { line(ctx, d * s * .14, -s * .02, d * s * .34, -s * .06, shade(c, -60), 2);
      line(ctx, d * s * .14, s * .03, d * s * .34, s * .05, shade(c, -60), 2); }
    ctx.beginPath(); ctx.moveTo(s * .26, s * .36); ctx.quadraticCurveTo(s * .52, s * .3, s * .46, s * .02);
    ctx.strokeStyle = c; ctx.lineWidth = s * .09; ctx.lineCap = 'round'; ctx.stroke(); },
  dog(ctx, o, s) { const c = o.color;
    ell(ctx, 0, s * .32, s * .3, s * .2, c);
    ell(ctx, -s * .28, -s * .14, s * .11, s * .26, shade(c, -36), .25);
    ell(ctx, s * .28, -s * .14, s * .11, s * .26, shade(c, -36), -.25);
    circ(ctx, 0, -s * .12, s * .29, c);
    ell(ctx, 0, s * .02, s * .16, s * .12, shade(c, 46));
    eyes(ctx, 0, -s * .18, s * .11, 3.2); ell(ctx, 0, -s * .03, s * .06, s * .045, '#263238');
    ell(ctx, 0, s * .12, s * .06, s * .09, '#ff8fab');
    circ(ctx, -s * .17, -s * .3, s * .1, shade(c, -30));
    line(ctx, s * .28, s * .3, s * .48, s * .08, c, s * .08); },
  fox(ctx, o, s) { const c = o.color;
    ell(ctx, 0, s * .34, s * .28, s * .19, c);
    ctx.beginPath(); ctx.moveTo(s * .22, s * .38); ctx.quadraticCurveTo(s * .56, s * .34, s * .5, s * .02);
    ctx.strokeStyle = c; ctx.lineWidth = s * .16; ctx.lineCap = 'round'; ctx.stroke();
    circ(ctx, s * .5, s * .0, s * .09, '#ffffff');
    poly(ctx, [[-s * .24, -s * .2], [-s * .3, -s * .5], [-s * .04, -s * .34]], c);
    poly(ctx, [[s * .24, -s * .2], [s * .3, -s * .5], [s * .04, -s * .34]], c);
    poly(ctx, [[-s * .24, -s * .26], [-s * .27, -s * .43], [-s * .12, -s * .32]], '#263238');
    poly(ctx, [[s * .24, -s * .26], [s * .27, -s * .43], [s * .12, -s * .32]], '#263238');
    circ(ctx, 0, -s * .12, s * .29, c);
    poly(ctx, [[-s * .26, -s * .02], [s * .26, -s * .02], [0, s * .24]], '#ffffff');
    eyes(ctx, 0, -s * .17, s * .11, 3.1); circ(ctx, 0, s * .13, s * .045, '#263238'); },
  bear(ctx, o, s) { const c = o.color;
    ell(ctx, 0, s * .32, s * .32, s * .22, c); ell(ctx, 0, s * .34, s * .18, s * .14, shade(c, 52));
    circ(ctx, -s * .24, -s * .34, s * .12, c); circ(ctx, s * .24, -s * .34, s * .12, c);
    circ(ctx, -s * .24, -s * .34, s * .06, shade(c, 52)); circ(ctx, s * .24, -s * .34, s * .06, shade(c, 52));
    circ(ctx, 0, -s * .12, s * .31, c);
    ell(ctx, 0, s * .0, s * .16, s * .12, shade(c, 52));
    eyes(ctx, 0, -s * .18, s * .11, 3.2); ell(ctx, 0, -s * .05, s * .06, s * .045, '#263238'); smile(ctx, 0, s * .0, s * .06); },
  rabbit(ctx, o, s) { const c = o.color;
    ell(ctx, -s * .13, -s * .38, s * .09, s * .26, c, -.12); ell(ctx, s * .13, -s * .38, s * .09, s * .26, c, .12);
    ell(ctx, -s * .13, -s * .38, s * .045, s * .18, '#ffb7c5', -.12); ell(ctx, s * .13, -s * .38, s * .045, s * .18, '#ffb7c5', .12);
    ell(ctx, 0, s * .34, s * .28, s * .2, c);
    circ(ctx, 0, -s * .02, s * .27, c);
    eyes(ctx, 0, -s * .07, s * .1, 3.1); poly(ctx, [[-s * .035, s * .01], [s * .035, s * .01], [0, s * .06]], '#ff5d8f');
    rect(ctx, -s * .045, s * .07, s * .09, s * .09, '#ffffff', 2);
    circ(ctx, -s * .17, s * .05, s * .06, '#ffd6e0'); circ(ctx, s * .17, s * .05, s * .06, '#ffd6e0'); },
  frog(ctx, o, s) { const c = o.color;
    ell(ctx, 0, s * .16, s * .38, s * .3, c);
    ell(ctx, 0, s * .3, s * .22, s * .16, shade(c, 56));
    for (const d of [-1, 1]) { circ(ctx, d * s * .2, -s * .16, s * .13, c);
      circ(ctx, d * s * .2, -s * .17, s * .09, '#ffffff'); circ(ctx, d * s * .2, -s * .16, s * .045, '#263238'); }
    ctx.beginPath(); ctx.arc(0, s * .08, s * .2, .2 * Math.PI, .8 * Math.PI);
    ctx.strokeStyle = '#1d5c3a'; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.stroke();
    circ(ctx, -s * .27, s * .14, s * .07, '#ffb7c5'); circ(ctx, s * .27, s * .14, s * .07, '#ffb7c5');
    ell(ctx, -s * .36, s * .44, s * .15, s * .07, shade(c, -22)); ell(ctx, s * .36, s * .44, s * .15, s * .07, shade(c, -22)); },
  owl(ctx, o, s) { const c = o.color;
    ell(ctx, 0, s * .05, s * .32, s * .42, c);
    ell(ctx, 0, s * .18, s * .2, s * .26, shade(c, 58));
    poly(ctx, [[-s * .28, -s * .3], [-s * .14, -s * .46], [-s * .08, -s * .28]], c);
    poly(ctx, [[s * .28, -s * .3], [s * .14, -s * .46], [s * .08, -s * .28]], c);
    circ(ctx, -s * .14, -s * .16, s * .13, '#ffffff'); circ(ctx, s * .14, -s * .16, s * .13, '#ffffff');
    circ(ctx, -s * .14, -s * .16, s * .06, '#263238'); circ(ctx, s * .14, -s * .16, s * .06, '#263238');
    poly(ctx, [[-s * .06, -s * .05], [s * .06, -s * .05], [0, s * .04]], '#ffb703');
    ell(ctx, -s * .32, s * .1, s * .1, s * .24, shade(c, -28), .3); ell(ctx, s * .32, s * .1, s * .1, s * .24, shade(c, -28), -.3);
    line(ctx, -s * .12, s * .46, -s * .12, s * .54, '#ffb703', 4); line(ctx, s * .12, s * .46, s * .12, s * .54, '#ffb703', 4); },
  penguin(ctx, o, s) { const c = o.color;
    ell(ctx, 0, s * .02, s * .32, s * .46, c);
    ell(ctx, 0, s * .16, s * .2, s * .3, '#ffffff');
    ell(ctx, -s * .34, s * .06, s * .09, s * .26, shade(c, -16), .35); ell(ctx, s * .34, s * .06, s * .09, s * .26, shade(c, -16), -.35);
    eyes(ctx, 0, -s * .26, s * .1, 3.2);
    poly(ctx, [[-s * .07, -s * .18], [s * .07, -s * .18], [0, -s * .08]], '#ffb703');
    circ(ctx, -s * .18, -s * .14, s * .06, '#ffd6e0'); circ(ctx, s * .18, -s * .14, s * .06, '#ffd6e0');
    ell(ctx, -s * .16, s * .5, s * .13, s * .05, '#ffb703'); ell(ctx, s * .16, s * .5, s * .13, s * .05, '#ffb703'); },
  turtle(ctx, o, s) { const c = o.color;
    ell(ctx, -s * .06, s * .14, s * .4, s * .3, c);
    ell(ctx, -s * .06, s * .08, s * .3, s * .21, shade(c, 30));
    for (const [x, y] of [[-.24, .0], [0, -.06], [.14, .12], [-.14, .18]])
      poly(ctx, [[s * x - s * .08, s * y], [s * x, s * y - s * .08], [s * x + s * .08, s * y], [s * x, s * y + s * .08]], shade(c, -26));
    circ(ctx, s * .4, s * .02, s * .14, shade(c, 44)); eyes(ctx, s * .42, -s * .02, s * .05, 2.4); smile(ctx, s * .44, s * .04, s * .05);
    ell(ctx, -s * .34, s * .42, s * .13, s * .07, shade(c, 20)); ell(ctx, s * .22, s * .44, s * .13, s * .07, shade(c, 20)); },
  fish(ctx, o, s) { const c = o.color;
    poly(ctx, [[-s * .24, 0], [-s * .52, -s * .26], [-s * .52, s * .26]], shade(c, -26));
    ell(ctx, s * .02, 0, s * .4, s * .27, c);
    ell(ctx, s * .1, s * .1, s * .26, s * .14, shade(c, 44));
    poly(ctx, [[-s * .05, -s * .22], [s * .14, -s * .4], [s * .2, -s * .18]], shade(c, -18));
    ell(ctx, -s * .02, s * .1, s * .13, s * .07, shade(c, -34), .7);
    circ(ctx, s * .26, -s * .07, s * .055, '#ffffff'); circ(ctx, s * .27, -s * .07, s * .03, '#263238');
    ctx.beginPath(); ctx.arc(s * .36, s * .06, s * .07, .3, 2.4); ctx.strokeStyle = shade(c, -60); ctx.lineWidth = 2.6; ctx.stroke();
    circ(ctx, s * .44, -s * .3, s * .05, 'rgba(174,231,255,.9)'); circ(ctx, s * .34, -s * .42, s * .035, 'rgba(174,231,255,.9)'); },
  octopus(ctx, o, s) { const c = o.color;
    ctx.beginPath(); ctx.arc(0, -s * .08, s * .34, Math.PI, 0); ctx.lineTo(s * .34, s * .14); ctx.lineTo(-s * .34, s * .14);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    for (let i = 0; i < 5; i++) { const x = -s * .28 + i * s * .14;
      ctx.beginPath(); ctx.moveTo(x, s * .12);
      ctx.quadraticCurveTo(x + (i % 2 ? s * .1 : -s * .1), s * .34, x + (i % 2 ? -s * .04 : s * .04), s * .48);
      ctx.strokeStyle = i % 2 ? shade(c, 18) : c; ctx.lineWidth = s * .1; ctx.lineCap = 'round'; ctx.stroke(); }
    eyes(ctx, 0, -s * .16, s * .12, 3.4); smile(ctx, 0, -s * .06, s * .09);
    circ(ctx, -s * .22, -s * .04, s * .06, '#ffd6e0'); circ(ctx, s * .22, -s * .04, s * .06, '#ffd6e0');
    circ(ctx, -s * .14, -s * .36, s * .05, shade(c, 48)); circ(ctx, s * .16, -s * .3, s * .04, shade(c, 48)); },
  crab(ctx, o, s) { const c = o.color;
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++)
      line(ctx, d * s * .26, s * (.14 + i * .1), d * s * .5, s * (.26 + i * .12), shade(c, -26), 5);
    ell(ctx, 0, s * .12, s * .36, s * .26, c);
    ell(ctx, 0, s * .2, s * .24, s * .15, shade(c, 40));
    for (const d of [-1, 1]) { line(ctx, d * s * .24, -s * .02, d * s * .42, -s * .24, c, s * .09);
      circ(ctx, d * s * .45, -s * .3, s * .14, c);
      poly(ctx, [[d * s * .45, -s * .3], [d * s * .6, -s * .42], [d * s * .52, -s * .2]], shade(c, 26));
      line(ctx, d * s * .1, -s * .1, d * s * .12, -s * .26, c, 4);
      circ(ctx, d * s * .12, -s * .3, s * .07, '#ffffff'); circ(ctx, d * s * .12, -s * .3, s * .035, '#263238'); }
    smile(ctx, 0, s * .1, s * .1); },
  butterfly(ctx, o, s) { const c = o.color;
    ell(ctx, -s * .26, -s * .2, s * .26, s * .19, c, -.6); ell(ctx, s * .26, -s * .2, s * .26, s * .19, c, .6);
    ell(ctx, -s * .22, s * .16, s * .21, s * .15, shade(c, 36), .55); ell(ctx, s * .22, s * .16, s * .21, s * .15, shade(c, 36), -.55);
    circ(ctx, -s * .3, -s * .24, s * .07, '#ffffff'); circ(ctx, s * .3, -s * .24, s * .07, '#ffffff');
    circ(ctx, -s * .2, s * .14, s * .05, '#ffd166'); circ(ctx, s * .2, s * .14, s * .05, '#ffd166');
    ell(ctx, 0, s * .02, s * .07, s * .34, '#3a2a4a'); circ(ctx, 0, -s * .34, s * .09, '#3a2a4a');
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * s * .04, -s * .4);
      ctx.quadraticCurveTo(d * s * .2, -s * .56, d * s * .3, -s * .5);
      ctx.strokeStyle = '#3a2a4a'; ctx.lineWidth = 2.6; ctx.stroke(); circ(ctx, d * s * .3, -s * .5, s * .035, c); } },
  bee(ctx, o, s) { const c = o.color;
    ell(ctx, -s * .08, -s * .3, s * .2, s * .11, 'rgba(205,239,255,.9)', -.5);
    ell(ctx, s * .16, -s * .32, s * .17, s * .1, 'rgba(205,239,255,.75)', .4);
    ell(ctx, 0, s * .06, s * .34, s * .3, c);
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, s * .06, s * .34, s * .3, 0, 0, TAU); ctx.clip();
    ctx.fillStyle = '#263238';
    for (const x of [-.18, .02, .22]) ctx.fillRect(s * x - s * .05, -s * .3, s * .1, s * .72);
    ctx.restore();
    circ(ctx, s * .3, -s * .06, s * .17, shade(c, 26)); eyes(ctx, s * .32, -s * .1, s * .06, 2.6); smile(ctx, s * .34, -s * .02, s * .055);
    poly(ctx, [[-s * .34, s * .06], [-s * .52, s * .12], [-s * .34, s * .18]], '#263238'); },
  snail(ctx, o, s) { const c = o.color;
    ell(ctx, s * .08, s * .34, s * .42, s * .14, '#a8e6cf');
    circ(ctx, -s * .14, s * .02, s * .34, c);
    ctx.beginPath(); ctx.arc(-s * .14, s * .02, s * .24, 0, TAU); ctx.strokeStyle = shade(c, -44); ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(-s * .14, s * .02, s * .14, 0, TAU); ctx.stroke();
    circ(ctx, -s * .14, s * .02, s * .055, shade(c, -44));
    circ(ctx, s * .42, s * .12, s * .15, '#a8e6cf');
    for (const d of [0, 1]) { const x = s * (.36 + d * .13);
      line(ctx, x, s * .02, x + s * .03, -s * .26, '#7ac7a5', 4); circ(ctx, x + s * .03, -s * .29, s * .05, '#263238'); }
    smile(ctx, s * .44, s * .14, s * .06); },
  bird(ctx, o, s) { const c = o.color;
    ell(ctx, -s * .02, s * .1, s * .34, s * .28, c, -.25);
    ell(ctx, s * .06, s * .2, s * .2, s * .16, shade(c, 54), -.25);
    poly(ctx, [[-s * .3, s * .02], [-s * .56, -s * .14], [-s * .5, s * .16], [-s * .3, s * .2]], shade(c, -30));
    ell(ctx, -s * .06, s * .06, s * .2, s * .12, shade(c, -22), -.6);
    circ(ctx, s * .28, -s * .16, s * .19, c);
    poly(ctx, [[s * .44, -s * .2], [s * .62, -s * .12], [s * .44, -s * .05]], '#ffb703');
    circ(ctx, s * .32, -s * .2, s * .045, '#263238');
    circ(ctx, s * .22, -s * .08, s * .06, '#ffd6e0');
    line(ctx, -s * .02, s * .36, -s * .02, s * .5, '#ffb703', 3.4); line(ctx, s * .14, s * .34, s * .14, s * .5, '#ffb703', 3.4); },
  duck(ctx, o, s) { const c = o.color;
    ell(ctx, -s * .04, s * .16, s * .38, s * .26, c);
    poly(ctx, [[-s * .36, s * .08], [-s * .54, -s * .08], [-s * .3, s * .26]], shade(c, -18));
    ell(ctx, -s * .08, s * .14, s * .2, s * .12, shade(c, -24), -.4);
    circ(ctx, s * .3, -s * .16, s * .2, c);
    ell(ctx, s * .52, -s * .1, s * .14, s * .07, '#ff8c42');
    circ(ctx, s * .34, -s * .2, s * .045, '#263238');
    circ(ctx, s * .2, -s * .06, s * .06, '#ffd6e0');
    ell(ctx, 0, s * .48, s * .4, s * .06, '#7fd1e8'); },
  elephant(ctx, o, s) { const c = o.color;
    ell(ctx, -s * .06, s * .08, s * .4, s * .32, c);
    for (const x of [-.3, .14]) rect(ctx, s * x - s * .08, s * .3, s * .16, s * .22, shade(c, -18), 5);
    circ(ctx, s * .3, -s * .12, s * .26, c);
    ell(ctx, s * .16, -s * .1, s * .17, s * .24, shade(c, -28), .2);
    ell(ctx, s * .16, -s * .1, s * .11, s * .17, '#ffd6e0', .2);
    ctx.beginPath(); ctx.moveTo(s * .5, -s * .04);
    ctx.quadraticCurveTo(s * .62, s * .22, s * .48, s * .4);
    ctx.strokeStyle = c; ctx.lineWidth = s * .13; ctx.lineCap = 'round'; ctx.stroke();
    circ(ctx, s * .38, -s * .18, s * .04, '#263238');
    poly(ctx, [[s * .42, s * .08], [s * .58, s * .16], [s * .44, s * .2]], '#ffffff');
    line(ctx, -s * .44, -s * .06, -s * .54, s * .24, shade(c, -24), 4.4); },

  // --- food & everyday objects ----------------------------------------------
  apple(ctx, o, s) { const c = o.color;
    circ(ctx, -s * .16, s * .1, s * .27, c); circ(ctx, s * .16, s * .1, s * .27, c);
    circ(ctx, 0, s * .2, s * .28, shade(c, -8));
    line(ctx, 0, -s * .14, s * .05, -s * .36, '#7a4a21', 5);
    ell(ctx, s * .2, -s * .32, s * .17, s * .08, '#57a773', -.5);
    ell(ctx, -s * .18, -s * .02, s * .09, s * .16, 'rgba(255,255,255,.5)', .4);
    eyes(ctx, 0, s * .12, s * .1); smile(ctx, 0, s * .2, s * .08); },
  banana(ctx, o, s) { const c = o.color;
    ctx.beginPath(); ctx.moveTo(-s * .42, -s * .34);
    ctx.quadraticCurveTo(-s * .3, s * .34, s * .4, s * .3);
    ctx.quadraticCurveTo(s * .46, s * .3, s * .42, s * .18);
    ctx.quadraticCurveTo(-s * .12, s * .16, -s * .3, -s * .38);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s * .34, -s * .3);
    ctx.quadraticCurveTo(-s * .2, s * .2, s * .34, s * .24);
    ctx.strokeStyle = shade(c, -44); ctx.lineWidth = 3.4; ctx.stroke();
    rect(ctx, -s * .4, -s * .46, s * .11, s * .14, '#7a4a21', 3);
    eyes(ctx, -s * .02, s * .1, s * .08); smile(ctx, -s * .02, s * .17, s * .07); },
  cake(ctx, o, s) { const c = o.color;
    rect(ctx, -s * .42, s * .06, s * .84, s * .36, '#fff6e8', 6);
    rect(ctx, -s * .42, s * .06, s * .84, s * .13, c, 6);
    for (let i = 0; i < 5; i++) circ(ctx, -s * .34 + i * s * .17, s * .2, s * .055, c);
    rect(ctx, -s * .3, -s * .2, s * .6, s * .28, '#fff6e8', 6);
    rect(ctx, -s * .3, -s * .2, s * .6, s * .11, shade(c, 24), 6);
    for (const x of [-.18, 0, .18]) { rect(ctx, s * x - s * .028, -s * .42, s * .056, s * .22, '#7bf1ff', 3);
      ell(ctx, s * x, -s * .48, s * .04, s * .07, '#ffd60a'); }
    ell(ctx, 0, s * .46, s * .48, s * .06, '#cfd8dc'); },
  icecream(ctx, o, s) { const c = o.color;
    poly(ctx, [[-s * .24, s * .02], [s * .24, s * .02], [0, s * .56]], '#d9a05b');
    for (let i = 0; i < 3; i++) { line(ctx, -s * .18 + i * s * .05, s * .12 + i * s * .12, s * .1 - i * s * .03, s * .2 + i * s * .12, '#b07d2b', 2.6);
      line(ctx, s * .18 - i * s * .05, s * .12 + i * s * .12, -s * .1 + i * s * .03, s * .2 + i * s * .12, '#b07d2b', 2.6); }
    circ(ctx, 0, -s * .2, s * .3, c);
    circ(ctx, -s * .2, s * .0, s * .13, c); circ(ctx, s * .2, s * .0, s * .13, c); circ(ctx, 0, s * .04, s * .14, shade(c, 16));
    for (const [x, y, col] of [[-.14, -.32, '#e63946'], [.1, -.4, '#2a9d8f'], [.18, -.16, '#ffd166'], [-.2, -.12, '#c77dff']])
      rect(ctx, s * x, s * y, s * .09, s * .03, col, 2);
    circ(ctx, 0, -s * .52, s * .07, '#e63946'); eyes(ctx, 0, -s * .22, s * .09); smile(ctx, 0, -s * .14, s * .07); },
  donut(ctx, o, s) { const c = o.color;
    circ(ctx, 0, 0, s * .42, '#e8b06a');
    ctx.beginPath(); ctx.arc(0, -s * .03, s * .38, 0, TAU); ctx.fillStyle = c; ctx.fill();
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8;
      circ(ctx, Math.cos(a) * s * .36, -s * .03 + Math.sin(a) * s * .36, s * .09, c); }
    circ(ctx, 0, 0, s * .15, '#fff8ec');
    ctx.beginPath(); ctx.arc(0, 0, s * .15, 0, TAU); ctx.strokeStyle = '#c98d45'; ctx.lineWidth = 3; ctx.stroke();
    const cols = ['#ffffff', '#ffd166', '#7bf1ff', '#7bf1a8'];
    for (let i = 0; i < 10; i++) { const a = i * 2.4, r = s * (.22 + (i % 3) * .07);
      rect(ctx, Math.cos(a) * r, -s * .03 + Math.sin(a) * r, s * .09, s * .03, cols[i % 4], 2); } },
  pizza(ctx, o, s) { const c = o.color;
    poly(ctx, [[-s * .46, -s * .3], [s * .46, -s * .3], [0, s * .54]], '#ffd166');
    ctx.beginPath(); ctx.moveTo(-s * .46, -s * .3); ctx.quadraticCurveTo(0, -s * .48, s * .46, -s * .3);
    ctx.lineTo(s * .4, -s * .18); ctx.quadraticCurveTo(0, -s * .34, -s * .4, -s * .18);
    ctx.closePath(); ctx.fillStyle = '#d9a05b'; ctx.fill();
    for (const [x, y] of [[-.22, -.08], [.18, -.12], [0, .14], [-.1, .3]])
      { circ(ctx, s * x, s * y, s * .09, '#e63946'); circ(ctx, s * x, s * y, s * .06, shade('#e63946', 30)); }
    for (const [x, y] of [[.28, .04], [-.3, .12], [.06, -.2]]) ell(ctx, s * x, s * y, s * .07, s * .04, '#40916c', .6);
    eyes(ctx, 0, s * .02, s * .08); },
  teapot(ctx, o, s) { const c = o.color;
    ell(ctx, 0, s * .12, s * .36, s * .3, c);
    ell(ctx, 0, -s * .16, s * .2, s * .09, shade(c, -26)); circ(ctx, 0, -s * .27, s * .06, '#ffd166');
    poly(ctx, [[-s * .3, s * .02], [-s * .56, -s * .2], [-s * .5, -s * .26], [-s * .24, -s * .1]], shade(c, -14));
    ctx.beginPath(); ctx.arc(s * .4, s * .1, s * .17, -1.2, 1.2);
    ctx.strokeStyle = shade(c, -30); ctx.lineWidth = s * .07; ctx.stroke();
    ell(ctx, -s * .12, s * .02, s * .1, s * .16, 'rgba(255,255,255,.45)', .4);
    eyes(ctx, 0, s * .1, s * .09); smile(ctx, 0, s * .18, s * .07); },
  cupcake(ctx, o, s) { const c = o.color;
    poly(ctx, [[-s * .3, s * .06], [s * .3, s * .06], [s * .22, s * .5], [-s * .22, s * .5]], '#f4a259');
    for (let i = -2; i <= 2; i++) line(ctx, i * s * .11, s * .1, i * s * .085, s * .46, '#c97b3f', 3);
    circ(ctx, -s * .2, s * .02, s * .17, c); circ(ctx, s * .2, s * .02, s * .17, c);
    circ(ctx, 0, -s * .14, s * .24, shade(c, 18)); circ(ctx, 0, -s * .34, s * .15, shade(c, 36));
    circ(ctx, 0, -s * .5, s * .08, '#e63946');
    line(ctx, 0, -s * .56, s * .08, -s * .64, '#2d6a4f', 3);
    eyes(ctx, 0, -s * .16, s * .08); smile(ctx, 0, -s * .08, s * .06); },
  sunFace(ctx, o, s) { const c = o.color;
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12;
      poly(ctx, [[Math.cos(a - .13) * s * .34, Math.sin(a - .13) * s * .34],
        [Math.cos(a) * s * .54, Math.sin(a) * s * .54],
        [Math.cos(a + .13) * s * .34, Math.sin(a + .13) * s * .34]], i % 2 ? '#ffb703' : c); }
    circ(ctx, 0, 0, s * .36, c); circ(ctx, -s * .12, -s * .14, s * .12, shade(c, 36));
    eyes(ctx, 0, -s * .05, s * .12, 3.4); smile(ctx, 0, s * .04, s * .13);
    circ(ctx, -s * .22, s * .08, s * .07, '#ff9770'); circ(ctx, s * .22, s * .08, s * .07, '#ff9770'); },
  moonFace(ctx, o, s) { const c = o.color;
    ctx.beginPath(); ctx.arc(0, 0, s * .42, Math.PI * .32, Math.PI * 1.68);
    ctx.quadraticCurveTo(s * .34, 0, Math.cos(Math.PI * .32) * s * .42, Math.sin(Math.PI * .32) * s * .42);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    circ(ctx, -s * .2, -s * .18, s * .07, shade(c, -34)); circ(ctx, -s * .26, s * .14, s * .055, shade(c, -34));
    eyes(ctx, -s * .14, -s * .04, s * .08, 2.8); smile(ctx, -s * .14, s * .04, s * .07);
    circ(ctx, s * .34, -s * .3, s * .06, '#ffd166'); circ(ctx, s * .44, s * .08, s * .045, '#ffe66d'); },
  starShape(ctx, o, s) { const c = o.color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * .22 : s * .48;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    ctx.strokeStyle = shade(c, -44); ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
    eyes(ctx, 0, -s * .04, s * .09, 3); smile(ctx, 0, s * .03, s * .08);
    circ(ctx, -s * .17, s * .05, s * .055, '#ff9770'); circ(ctx, s * .17, s * .05, s * .055, '#ff9770'); },
  cloudShape(ctx, o, s) { const c = o.color;
    circ(ctx, -s * .26, s * .12, s * .24, shade(c, -14)); circ(ctx, s * .26, s * .12, s * .24, shade(c, -14));
    circ(ctx, 0, -s * .08, s * .32, c); circ(ctx, -s * .24, s * .06, s * .24, c); circ(ctx, s * .24, s * .06, s * .24, c);
    rect(ctx, -s * .42, s * .06, s * .84, s * .24, c, s * .12);
    eyes(ctx, 0, s * .02, s * .1, 3); smile(ctx, 0, s * .1, s * .08);
    circ(ctx, -s * .2, s * .12, s * .06, '#ffd6e0'); circ(ctx, s * .2, s * .12, s * .06, '#ffd6e0'); },
  rainbow(ctx, o, s) { const cols = ['#ff5d8f', '#ff9770', '#ffd166', '#7bf1a8', '#4dabf7', '#c77dff'];
    cols.forEach((col, i) => { ctx.beginPath(); ctx.arc(0, s * .34, s * (.48 - i * .075), Math.PI, 0);
      ctx.strokeStyle = col; ctx.lineWidth = s * .075; ctx.stroke(); });
    for (const d of [-1, 1]) { circ(ctx, d * s * .42, s * .36, s * .15, '#ffffff');
      circ(ctx, d * s * .3, s * .42, s * .12, '#ffffff'); }
    eyes(ctx, -s * .42, s * .34, s * .05, 2.2); smile(ctx, -s * .42, s * .4, s * .045); },
  snowman(ctx, o, s) { const c = o.color;
    circ(ctx, 0, s * .28, s * .3, c); circ(ctx, 0, -s * .18, s * .22, c);
    rect(ctx, -s * .2, -s * .42, s * .4, s * .07, '#263238', 3);
    rect(ctx, -s * .13, -s * .62, s * .26, s * .22, '#263238', 3);
    rect(ctx, -s * .13, -s * .46, s * .26, s * .06, '#e63946');
    eyes(ctx, 0, -s * .22, s * .08, 2.8);
    poly(ctx, [[s * .02, -s * .16], [s * .3, -s * .11], [s * .02, -s * .08]], '#ff8c42');
    rect(ctx, -s * .16, -s * .02, s * .32, s * .1, '#e63946', 4);
    rect(ctx, s * .06, s * .04, s * .11, s * .24, '#c1121f', 4);
    for (const y of [.2, .34]) circ(ctx, 0, s * y, s * .04, '#263238');
    line(ctx, -s * .26, s * .14, -s * .5, -s * .06, '#7a4a21', 4.4);
    line(ctx, s * .26, s * .14, s * .5, -s * .1, '#7a4a21', 4.4); },
  umbrella(ctx, o, s) { const c = o.color;
    ctx.beginPath(); ctx.arc(0, s * .02, s * .48, Math.PI, 0);
    for (let i = 0; i < 4; i++) ctx.arc(-s * .36 + i * s * .24, s * .02, s * .12, 0, Math.PI, true);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    poly(ctx, [[0, -s * .46], [s * .24, s * .02], [-s * .24, s * .02]], shade(c, 34));
    line(ctx, 0, -s * .46, 0, -s * .58, '#5a4a3a', 4);
    line(ctx, 0, s * .02, 0, s * .42, '#5a4a3a', 5);
    ctx.beginPath(); ctx.arc(s * .1, s * .42, s * .1, Math.PI, 0, true);
    ctx.strokeStyle = '#5a4a3a'; ctx.lineWidth = 5; ctx.stroke();
    for (const [x, y] of [[-.3, -.16], [.28, -.2], [0, -.3]]) circ(ctx, s * x, s * y, s * .045, 'rgba(255,255,255,.85)'); },
  guitar(ctx, o, s) { const c = o.color;
    ctx.save(); ctx.rotate(-.6);
    circ(ctx, 0, s * .22, s * .3, c); circ(ctx, 0, -s * .04, s * .23, shade(c, 14));
    circ(ctx, 0, s * .08, s * .11, '#3a2410');
    ctx.beginPath(); ctx.arc(0, s * .08, s * .14, 0, TAU); ctx.strokeStyle = shade(c, -44); ctx.lineWidth = 3; ctx.stroke();
    rect(ctx, -s * .05, -s * .62, s * .1, s * .44, '#7a4a21', 3);
    rect(ctx, -s * .07, -s * .72, s * .14, s * .12, '#5a3a1a', 3);
    for (const dx of [-.025, 0, .025]) line(ctx, s * dx, -s * .6, s * dx, s * .3, 'rgba(255,255,255,.8)', 1.6);
    ctx.restore(); },
  camera(ctx, o, s) { const c = o.color;
    rect(ctx, -s * .46, -s * .24, s * .92, s * .58, c, s * .09);
    rect(ctx, -s * .16, -s * .38, s * .32, s * .16, shade(c, -20), 5);
    rect(ctx, s * .3, -s * .34, s * .12, s * .08, '#e63946', 3);
    circ(ctx, 0, s * .05, s * .24, '#263238'); circ(ctx, 0, s * .05, s * .17, '#4dabf7');
    circ(ctx, 0, s * .05, s * .09, '#123a5c'); circ(ctx, -s * .06, -s * .02, s * .045, '#cdeffd');
    circ(ctx, -s * .36, -s * .12, s * .05, '#ffe66d');
    rect(ctx, -s * .46, s * .2, s * .92, s * .07, shade(c, 34)); },
  clock(ctx, o, s) { const c = o.color;
    circ(ctx, 0, 0, s * .46, shade(c, -30)); circ(ctx, 0, 0, s * .4, c);
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12;
      line(ctx, Math.cos(a) * s * .32, Math.sin(a) * s * .32, Math.cos(a) * s * .37, Math.sin(a) * s * .37, '#5a4a3a', i % 3 ? 2.4 : 4.4); }
    line(ctx, 0, 0, -s * .18, -s * .14, '#263238', 6); line(ctx, 0, 0, s * .1, -s * .3, '#263238', 4.4);
    line(ctx, 0, 0, s * .26, s * .18, '#e63946', 2.6); circ(ctx, 0, 0, s * .05, '#e63946');
    circ(ctx, -s * .3, -s * .44, s * .09, '#ffd166'); circ(ctx, s * .3, -s * .44, s * .09, '#ffd166'); },
  book(ctx, o, s) { const c = o.color;
    rect(ctx, -s * .32, -s * .44, s * .64, s * .88, c, 6);
    rect(ctx, -s * .32, -s * .44, s * .1, s * .88, shade(c, -40), 5);
    rect(ctx, -s * .14, -s * .32, s * .36, s * .4, '#fff6e8', 4);
    ctx.fillStyle = c; ctx.font = `900 ${s * .34}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('A', s * .04, -s * .11);
    for (let i = 0; i < 3; i++) rect(ctx, -s * .1, s * (.16 + i * .11), s * .3, s * .045, 'rgba(255,255,255,.75)', 2);
    poly(ctx, [[s * .2, -s * .44], [s * .3, -s * .44], [s * .3, -s * .16], [s * .25, -s * .22], [s * .2, -s * .16]], '#ffd166'); },
  lamp(ctx, o, s) { const c = o.color;
    poly(ctx, [[-s * .3, -s * .08], [-s * .16, -s * .44], [s * .16, -s * .44], [s * .3, -s * .08]], c);
    ell(ctx, 0, -s * .06, s * .3, s * .07, shade(c, -30));
    circ(ctx, 0, s * .04, s * .09, '#ffe66d');
    line(ctx, 0, s * .08, 0, s * .4, '#5a4a3a', 6);
    ell(ctx, 0, s * .46, s * .24, s * .07, '#5a4a3a');
    for (const a of [-.7, -.35, 0, .35, .7])
      line(ctx, Math.sin(a) * s * .36, -s * .28 + Math.cos(a) * s * .05, Math.sin(a) * s * .5, -s * .28 + Math.cos(a) * s * .02, 'rgba(255,209,102,.9)', 3.4); },
  key(ctx, o, s) { const c = o.color;
    ctx.save(); ctx.rotate(-.7);
    ctx.beginPath(); ctx.arc(-s * .26, 0, s * .2, 0, TAU);
    ctx.strokeStyle = c; ctx.lineWidth = s * .11; ctx.stroke();
    line(ctx, -s * .08, 0, s * .46, 0, c, s * .11);
    line(ctx, s * .3, 0, s * .3, s * .18, c, s * .09);
    line(ctx, s * .46, 0, s * .46, s * .24, c, s * .09);
    circ(ctx, -s * .33, -s * .08, s * .045, 'rgba(255,255,255,.8)');
    ctx.restore(); },
  gift(ctx, o, s) { const c = o.color;
    rect(ctx, -s * .36, -s * .08, s * .72, s * .54, c, 6);
    rect(ctx, -s * .42, -s * .24, s * .84, s * .18, shade(c, -26), 6);
    rect(ctx, -s * .07, -s * .24, s * .14, s * .7, '#ffd166');
    ell(ctx, -s * .16, -s * .36, s * .17, s * .1, '#ffd166', -.6);
    ell(ctx, s * .16, -s * .36, s * .17, s * .1, '#ffb703', .6);
    circ(ctx, 0, -s * .3, s * .07, '#ffe66d');
    eyes(ctx, -s * .18, s * .18, s * .07); smile(ctx, -s * .18, s * .25, s * .06); },
  anchor(ctx, o, s) { const c = o.color;
    ctx.beginPath(); ctx.arc(0, -s * .38, s * .12, 0, TAU);
    ctx.strokeStyle = c; ctx.lineWidth = s * .08; ctx.stroke();
    line(ctx, 0, -s * .26, 0, s * .42, c, s * .1);
    line(ctx, -s * .26, -s * .14, s * .26, -s * .14, c, s * .08);
    ctx.beginPath(); ctx.arc(0, s * .02, s * .42, Math.PI * .18, Math.PI * .82);
    ctx.strokeStyle = c; ctx.lineWidth = s * .1; ctx.lineCap = 'round'; ctx.stroke();
    poly(ctx, [[-s * .44, s * .16], [-s * .28, s * .3], [-s * .5, s * .38]], shade(c, -24));
    poly(ctx, [[s * .44, s * .16], [s * .28, s * .3], [s * .5, s * .38]], shade(c, -24)); },
  shell(ctx, o, s) { const c = o.color;
    ctx.beginPath(); ctx.moveTo(0, s * .42);
    ctx.quadraticCurveTo(-s * .52, s * .1, -s * .4, -s * .3);
    ctx.quadraticCurveTo(-s * .2, -s * .52, 0, -s * .44);
    ctx.quadraticCurveTo(s * .2, -s * .52, s * .4, -s * .3);
    ctx.quadraticCurveTo(s * .52, s * .1, 0, s * .42);
    ctx.fillStyle = c; ctx.fill();
    for (let i = -3; i <= 3; i++)
      line(ctx, 0, s * .4, i * s * .13, -s * .4 + Math.abs(i) * s * .05, shade(c, -40), 3);
    ctx.beginPath(); ctx.arc(0, s * .1, s * .3, Math.PI * 1.15, Math.PI * 1.85);
    ctx.strokeStyle = shade(c, -28); ctx.lineWidth = 3.4; ctx.stroke();
    circ(ctx, 0, s * .3, s * .09, '#ffffff'); },
  telescope(ctx, o, s) { const c = o.color;
    ctx.save(); ctx.translate(-s * .05, -s * .14); ctx.rotate(-.55);
    rect(ctx, -s * .42, -s * .1, s * .72, s * .2, c, 8);
    rect(ctx, s * .24, -s * .13, s * .16, s * .26, shade(c, -34), 5);
    rect(ctx, -s * .52, -s * .06, s * .12, s * .12, '#5a6a8a', 4);
    rect(ctx, -s * .1, -s * .1, s * .09, s * .2, '#ffd166');
    ctx.restore();
    line(ctx, -s * .05, s * .02, -s * .34, s * .52, '#5a4a3a', 5.4);
    line(ctx, -s * .05, s * .02, s * .02, s * .52, '#5a4a3a', 5.4);
    line(ctx, -s * .05, s * .02, s * .3, s * .5, '#5a4a3a', 5.4);
    circ(ctx, s * .42, -s * .44, s * .05, '#ffd166'); circ(ctx, s * .3, -s * .56, s * .035, '#ffe66d'); },
  campfire(ctx, o, s) { const c = o.color;
    for (const a of [-.5, .1, .6]) { ctx.save(); ctx.translate(0, s * .4); ctx.rotate(a);
      rect(ctx, -s * .34, -s * .055, s * .68, s * .11, '#7a4a21', 5); ctx.restore(); }
    poly(ctx, [[-s * .24, s * .36], [0, -s * .5], [s * .24, s * .36]], c);
    poly(ctx, [[-s * .16, s * .36], [s * .04, -s * .28], [s * .18, s * .36]], '#ff8c42');
    poly(ctx, [[-s * .08, s * .36], [0, -s * .08], [s * .1, s * .36]], '#ffd60a');
    eyes(ctx, 0, s * .16, s * .07, 2.6); smile(ctx, 0, s * .23, s * .06);
    for (const [x, y] of [[-.3, -.3], [.26, -.42], [.4, -.1]]) circ(ctx, s * x, s * y, s * .035, '#ffb703'); },
};

/** Draw one placed object (with shadow/glow, pattern and symbol badge). */
export function drawObject(ctx, o, time = 0) {
  if (o.hidden) return;
  const s = o.size;
  ctx.save();
  ctx.translate(o.x, o.y);
  if (o.shadow) ell(ctx, 0, s * 0.5, s * 0.36, s * 0.09, 'rgba(20,40,30,0.22)');
  if (o.glow) {
    const pulse = 1 + Math.sin(time * 4 + o.uid) * 0.08;
    const g = ctx.createRadialGradient(0, 0, s * 0.1, 0, 0, s * 0.85 * pulse);
    g.addColorStop(0, 'rgba(255,230,120,0.85)');
    g.addColorStop(0.55, 'rgba(255,190,60,0.38)');
    g.addColorStop(1, 'rgba(255,190,60,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, s * 0.85 * pulse, 0, TAU); ctx.fill();
    for (let i = 0; i < 6; i++) {
      const a = time * 1.6 + i * TAU / 6;
      circ(ctx, Math.cos(a) * s * 0.62, Math.sin(a) * s * 0.62, 3.2, '#fff3b0');
    }
  }
  ctx.scale(o.flip, 1);
  ctx.rotate(o.rot || 0);
  const fn = ART[o.family] || ART.starShape;
  fn(ctx, o, s);
  patternOverlay(ctx, o, s);
  ctx.restore();
  ctx.save(); ctx.translate(o.x, o.y); symbolBadge(ctx, o, s); ctx.restore();
}

export const ART_FAMILIES = Object.keys(ART);
