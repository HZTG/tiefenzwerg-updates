'use strict';
/* ================= 7.5: Götterbaum im Stil des neuen App-Icons =================
   Verdrehter Stamm aus mehreren Strängen, gezackte blaue Laubkronen, Nordlicht, Berge,
   Laternen, Kristalle und Ratatöskr am Fuß des Baums. Die Äste folgen weiter genau den
   Talent-Verbindungen (treeEdgePts), damit die Lichtfunken darauf laufen. */
const Y74 = { cache: null, key: '' };
function y74Draw(g, w, h) {
  const rng = mulberry32(7474), R = () => rng(), ground = h * 0.91, k = w / 367;
  const OLc = typeof OL !== 'undefined' ? OL : '#0a0a14';
  const BARK = ['#22324e', '#3e5a80', '#9ab8d8'], LEAF = ['#123a7a', '#2a6ad0', '#5aa8f8', '#c8ecff'], CORE = '#9ae8ff';
  const glow = (x, y, r, col, a = 1, sy = 1) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.translate(x, y); g.scale(1, sy); g.drawImage(glowSpr(col), -r, -r, r * 2, r * 2); g.restore(); };
  const lin = (y0, y1, st) => { const gr = g.createLinearGradient(0, y0, 0, y1); st.forEach((c, i) => gr.addColorStop(i / (st.length - 1), c)); return gr; };
  const star4 = (x, y, r) => { glow(x, y, r * 3, CORE, 0.6); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); };
  const leaf = (x, y, len, ang, wd, fill) => { g.save(); g.translate(x, y); g.rotate(ang); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.5, -wd, len, 0); g.quadraticCurveTo(len * 0.5, wd, 0, 0); g.closePath(); g.fillStyle = fill; g.fill(); g.restore(); };
  const band = (P, w0, w1, fill, ol = true, olw = 3) => { const L = [], Rr = [];
    for (let i = 0; i < P.length; i++) { const a = P[Math.max(0, i - 1)], c = P[Math.min(P.length - 1, i + 1)], dx = c[0] - a[0], dy = c[1] - a[1], d = Math.hypot(dx, dy) || 1, ww = (w0 + (w1 - w0) * i / (P.length - 1)) / 2;
      L.push([P[i][0] - dy / d * ww, P[i][1] + dx / d * ww]); Rr.push([P[i][0] + dy / d * ww, P[i][1] - dx / d * ww]); }
    g.beginPath(); L.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); for (let i = Rr.length - 1; i >= 0; i--) g.lineTo(Rr[i][0], Rr[i][1]); g.closePath();
    g.fillStyle = fill; g.fill(); if (ol) { g.lineWidth = olw * k; g.strokeStyle = OLc; g.stroke(); } };
  const curve = (x0, y0, x1, y1, bend, wav, n, ph) => { const P = [], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    for (let i = 0; i <= n; i++) { const t = i / n, off = Math.sin(t * Math.PI) * bend + Math.sin(t * Math.PI * 3 + ph) * wav * (1 - t * 0.5); P.push([x0 + dx * t + nx * off, y0 + dy * t + ny * off]); } return P; };
  const clump = (x, y, rx, ry, dim = 1) => { const sd = R() * 1e6 | 0, r0 = mulberry32(sd), RR = () => r0();
    const clumpPathR = (cx, cy, a, b, n, j, rf) => { const pts = []; for (let i = 0; i < n; i++) { const an = Math.PI + (i / n) * TAU, up = Math.sin(an) < 0, q = 1 + (rf() - 0.5) * 0.18; pts.push([cx + Math.cos(an) * a * q, cy + Math.sin(an) * (up ? b : b * 0.5) * q]); }
      g.beginPath(); for (let i = 0; i < n; i++) { const [px, py] = pts[i], [x2, y2] = pts[(i + 1) % n], mx = (px + x2) / 2, my = (py + y2) / 2, am = Math.atan2((my - cy) * a / b, mx - cx), jj = j * (0.6 + rf() * 0.8);
        const tx = mx + Math.cos(am) * jj, ty = my + Math.sin(am) * jj * 0.8; if (!i) g.moveTo(px, py); g.quadraticCurveTo(px + (tx - px) * 0.6, py + (ty - py) * 0.6 - jj * 0.1, tx, ty); g.quadraticCurveTo(x2 + (tx - x2) * 0.3, y2 + (ty - y2) * 0.3, x2, y2); } g.closePath(); };
    const r1 = mulberry32(sd), f1 = () => r1();
    clumpPathR(x, y, rx, ry, 18, 6 * k, f1); g.lineWidth = 4.5 * k; g.strokeStyle = OLc; g.stroke(); g.globalAlpha = dim; g.fillStyle = lin(y - ry, y + ry * 0.5, [LEAF[1], LEAF[0]]); g.fill();
    g.save(); const r2 = mulberry32(sd), f2 = () => r2(); clumpPathR(x, y, rx, ry, 18, 6 * k, f2); g.clip();
    clumpPathR(x - rx * 0.08, y - ry * 0.3, rx * 0.78, ry * 0.6, 12, 7 * k, RR); g.fillStyle = lin(y - ry, y, [LEAF[2], LEAF[1]]); g.fill();
    clumpPathR(x - rx * 0.18, y - ry * 0.6, rx * 0.45, ry * 0.32, 9, 5 * k, RR); g.fillStyle = LEAF[3]; g.globalAlpha = 0.8 * dim; g.fill(); g.globalAlpha = dim;
    for (let i = 0; i < 10; i++) leaf(x + (RR() - 0.5) * rx * 1.6, y + (RR() - 0.6) * ry * 1.4, (7 + RR() * 5) * k, -0.4 + (RR() - 0.5) * 1.6, 2.2 * k, RR() < 0.5 ? 'rgba(225,245,255,.4)' : 'rgba(10,30,80,.3)');
    g.restore(); g.globalAlpha = 1; };

  // ---------- Himmel: tiefes Blau, Sterne, Nordlicht, Mond ----------
  const sky = g.createRadialGradient(w * 0.5, h * 0.3, 20, w * 0.5, h * 0.4, h * 0.75); sky.addColorStop(0, '#1d4a72'); sky.addColorStop(0.55, '#0b2238'); sky.addColorStop(1, '#030a14');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 200; i++) { const y = R() * h * 0.8; g.fillStyle = `rgba(${R() < 0.3 ? '160,220,255' : '240,248,255'},${(0.25 + R() * 0.65) * (1 - y / h)})`; g.fillRect(R() * w, y, 0.8 + R() * 1.2, 0.8 + R() * 1.2); }
  [['rgba(80,255,170,1)', 0.02], ['rgba(90,200,255,1)', 0.09], ['rgba(80,255,170,1)', 0.47]].forEach(([c, y0], j) => { const cols = Math.ceil(w / 14) + 2;
    for (let i = 0; i < cols; i++) { const x = -14 + i * 14, y = h * y0 + 60 * k + Math.sin(i * 0.45 + j * 2) * 22 * k, hh = (60 + Math.sin(i * 0.8 + j) * 26) * k;
      const gr = g.createLinearGradient(0, y - hh, 0, y + 8); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.7, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.globalAlpha = j === 2 ? 0.16 : 0.3; g.fillRect(x, y - hh, 15, hh + 8); } });
  g.restore();
  const mx = w * 0.15, my = h * 0.035 + 18 * k; glow(mx, my, 70 * k, '#cfe6ff', 0.5); g.fillStyle = '#f4f8ff'; g.beginPath(); g.arc(mx, my, 15 * k, 0, TAU); g.fill(); g.fillStyle = '#123656'; g.beginPath(); g.arc(mx + 7 * k, my - 4 * k, 13 * k, 0, TAU); g.fill();
  // Lichtkern hinter dem Stamm
  glow(w * 0.5, h * 0.62, w * 0.55, CORE, 0.55, 2.4); glow(w * 0.5, h * 0.2, w * 0.6, CORE, 0.35, 1.3);

  // ---------- Berge (zwei Lagen, Schneespitzen) ----------
  const mtn = (base, top, col, n, snow) => { g.beginPath(); g.moveTo(-10, base); const pk = [];
    for (let i = 0; i <= n; i++) { const x = -10 + i * (w + 20) / n, y = top + R() * (base - top) * 0.5; pk.push([x, y]); g.lineTo(x - (w / n) * 0.5, y + (24 + R() * 18) * k); g.lineTo(x, y); }
    g.lineTo(w + 10, base); g.lineTo(w + 10, h); g.lineTo(-10, h); g.closePath(); g.fillStyle = col; g.fill();
    g.fillStyle = snow; for (const [x, y] of pk) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10 * k, y + 12 * k); g.lineTo(x + 4 * k, y + 9 * k); g.lineTo(x, y + 13 * k); g.lineTo(x - 5 * k, y + 8 * k); g.lineTo(x - 10 * k, y + 12 * k); g.closePath(); g.fill(); } };
  mtn(ground, h * 0.74, '#2a3f6a', 6, 'rgba(220,235,255,.55)'); glow(w * 0.5, h * 0.85, w * 0.7, '#9ab8e0', 0.16, 0.35);
  mtn(ground + 4, h * 0.81, '#18264a', 8, 'rgba(200,220,255,.3)');

  // ---------- Boden: Hügel, Gras, Wurzeln ----------
  g.beginPath(); g.moveTo(0, ground + 10 * k); g.quadraticCurveTo(w * 0.5, ground - 14 * k, w, ground + 10 * k); g.lineTo(w, h); g.lineTo(0, h); g.closePath();
  g.fillStyle = lin(ground - 14 * k, h, ['#1c3054', '#070c18']); g.fill(); g.lineWidth = 4 * k; g.strokeStyle = OLc; g.stroke();
  g.strokeStyle = '#3a5a8a'; g.lineWidth = 2 * k; for (let i = 0; i < 40; i++) { const x = R() * w, y = ground + 6 * k + R() * (h - ground - 10 * k); for (let j = -1; j <= 1; j++) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + j * 2.5 * k, y - 5 * k, x + j * 5 * k, y - (8 + R() * 5) * k); g.stroke(); } }
  const tb = h * 0.955, tt = h * 0.13, cx = w * 0.5;
  for (const [d, l] of [[-1, 1], [-0.6, 0.62], [0.55, 0.66], [1, 0.95], [-0.25, 0.4], [0.3, 0.45]]) {
    const p = curve(cx + d * 16 * k, tb - 20 * k, cx + d * w * 0.46 * l, tb + 8 * k + 6 * k * l, -d * 10 * k, 3 * k, 14, R() * 6);
    band(p, 26 * k * (0.6 + l * 0.4), 2 * k, BARK[1]); band(p, 9 * k * (0.6 + l * 0.4), 1, BARK[2] + '66', false); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(150,230,255,.6)'; g.lineWidth = 1.4;
  for (let i = 0; i < 4; i++) drawRune(g, i, w * (0.12 + i * 0.25 + (i > 1 ? 0.03 : -0.03)), h * 0.985, 1.4);
  g.restore();

  // ---------- Krone hinten (dunkler, hinter den Ästen) ----------
  const crown = [];
  for (let i = 0; i < 34; i++) { const y = h * (0.04 + Math.pow(R(), 0.8) * 0.36), wide = 0.25 + (y / h) * 1.3, x = cx + (R() - 0.5) * w * Math.min(1.1, wide);
    crown.push([x, y, (38 + R() * 22) * k, (16 + R() * 7) * k]); }
  crown.push([cx, h * 0.05, 70 * k, 26 * k], [cx - 70 * k, h * 0.08, 56 * k, 22 * k], [cx + 72 * k, h * 0.08, 56 * k, 22 * k], [w * 0.04, h * 0.3, 46 * k, 18 * k], [w * 0.96, h * 0.3, 46 * k, 18 * k], [w * 0.02, h * 0.4, 40 * k, 16 * k], [w * 0.98, h * 0.4, 40 * k, 16 * k]);
  crown.sort((a, b) => a[1] - b[1]);
  for (const [x, y, rx, ry] of crown) clump(x, y, rx, ry, 0.72);

  // ---------- Stamm: fünf ineinander gedrehte Stränge ----------
  const strands = 5;
  for (let j = 0; j < strands; j++) { const ph = j / strands * TAU, pts = [];
    for (let i = 0; i <= 40; i++) { const t = i / 40, wd = w * (0.13 - 0.085 * t) + (t < 0.06 ? (0.06 - t) * w * 1.2 : 0), y = tb - t * (tb - tt);
      pts.push([cx + Math.sin(t * 9 + ph) * wd * 0.6, y]); }
    const front = Math.cos(ph) > -0.2; band(pts, w * 0.065, w * 0.035, front ? BARK[1] : BARK[0], true, 3.5);
    if (front) band(pts.map(p => [p[0] - 3 * k, p[1]]), w * 0.016, w * 0.01, BARK[2] + '77', false); }
  // Stammfuß
  g.beginPath(); g.moveTo(cx - 80 * k, tb + 10 * k); g.quadraticCurveTo(cx - 44 * k, tb - 2 * k, cx - 38 * k, tb - 40 * k); g.quadraticCurveTo(cx - 16 * k, tb - 26 * k, cx - 4 * k, tb - 44 * k);
  g.quadraticCurveTo(cx + 16 * k, tb - 26 * k, cx + 38 * k, tb - 42 * k); g.quadraticCurveTo(cx + 44 * k, tb - 2 * k, cx + 80 * k, tb + 10 * k); g.quadraticCurveTo(cx, tb + 18 * k, cx - 80 * k, tb + 10 * k); g.closePath();
  g.fillStyle = lin(tb - 44 * k, tb + 16 * k, [BARK[1], BARK[0]]); g.fill(); g.lineWidth = 4 * k; g.strokeStyle = OLc; g.stroke();
  // Leuchtende Runen im Stamm
  g.save(); g.shadowColor = CORE; g.shadowBlur = 10; g.strokeStyle = '#e8fbff'; g.lineWidth = 1.6;
  for (let i = 0; i < 6; i++) drawRune(g, i + 2, cx, tt + (tb - tt) * (0.12 + i * 0.13), 1.5);
  g.restore();

  // ---------- Äste entlang der Talent-Verbindungen ----------
  const keys = Object.keys(TREE).filter(q => q !== 'root').sort((a, b) => TREE[a].row - TREE[b].row);
  const tips = [];
  for (const q of keys) {
    const [x0, y0, c1, c2, x1, y1] = treeEdgePts(q, w, h), row = TREE[q].row, lw = Math.max(6, 20 - row * 1.7) * k;
    const P = []; for (let i = 0; i <= 16; i++) P.push(bez(i / 16, x0, y0, c1, c2, x1, y1));
    band(P, lw * 1.25, lw * 0.75, BARK[1], true, 3); band(P.map(p => [p[0] - 1.5 * k, p[1] - 1.5 * k]), lw * 0.35, lw * 0.2, BARK[2] + '55', false);
    // kleine Seitenzweige mit Blättern
    for (const f of [0.4, 0.7]) { const [bx, by] = bez(f, x0, y0, c1, c2, x1, y1), s = R() < 0.5 ? -1 : 1, L = (12 + R() * 10) * k, an = -Math.PI / 2 + s * (0.7 + R() * 0.5);
      const ex = bx + Math.cos(an) * L, ey = by + Math.sin(an) * L; g.strokeStyle = OLc; g.lineWidth = 4 * k; g.beginPath(); g.moveTo(bx, by); g.lineTo(ex, ey); g.stroke(); g.strokeStyle = BARK[1]; g.lineWidth = 2 * k; g.stroke();
      for (let i = 0; i < 3; i++) leaf(ex, ey, (7 + R() * 4) * k, an + (i - 1) * 0.7, 2.6 * k, i === 1 ? LEAF[2] : LEAF[1]); }
    tips.push([x1, y1, row]);
  }
  // ---------- Krone vorn: kleine Laubbüschel an den Astspitzen der oberen Reihen ----------
  for (let i = 0; i < 14; i++) { const c = crown[(R() * crown.length) | 0]; star4(c[0] + (R() - 0.5) * c[2], c[1] + (R() - 0.5) * c[3], (2.5 + R() * 2.5) * k); }
  // herabhängende Ranken
  for (const [x, y, row] of tips) if (row >= 3 && row <= 6 && R() < 0.55) { const L = (24 + R() * 30) * k, sx = x + (R() < 0.5 ? -1 : 1) * 24 * k;
    g.strokeStyle = OLc; g.lineWidth = 3 * k; g.beginPath(); g.moveTo(sx, y + 6 * k); g.quadraticCurveTo(sx + 4 * k, y + L * 0.5, sx + (R() - 0.5) * 8 * k, y + L); g.stroke(); g.strokeStyle = LEAF[1]; g.lineWidth = 1.5 * k; g.stroke();
    for (let f = 0.35; f < 1; f += 0.3) leaf(sx + 2 * k * Math.sin(f * 3), y + L * f, 6 * k, f > 0.6 ? 0.6 : 2.5, 2.2 * k, LEAF[2]); }

  // ---------- Kristalle, Runenstein, Ratatöskr ----------
  const lantern = (x, y0, y, s) => { g.strokeStyle = OLc; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y - 10 * s); g.stroke();
    glow(x, y, 55 * s, '#ffcf6a', 0.9); rr(g, x - 7 * s, y - 10 * s, 14 * s, 20 * s, 3 * s); fs(g, '#ffe9a0', OLc);
    g.fillStyle = '#5a3a1a'; g.fillRect(x - 9 * s, y - 12 * s, 18 * s, 4 * s); g.fillRect(x - 9 * s, y + 8 * s, 18 * s, 4 * s); g.lineWidth = 1.6; g.strokeStyle = OLc; g.strokeRect(x - 9 * s, y - 12 * s, 18 * s, 4 * s); g.strokeRect(x - 9 * s, y + 8 * s, 18 * s, 4 * s);
    g.fillStyle = '#fff8d8'; g.beginPath(); g.ellipse(x, y, 3 * s, 5 * s, 0, 0, TAU); g.fill(); };
  const crystal = (x, y, s, c0, c1) => { glow(x, y - 16 * s, 40 * s, c1, 0.7);
    for (const [dx, hh, a, ww] of [[-12, 26, -0.45, 8], [10, 30, 0.4, 8], [-3, 44, -0.08, 10], [5, 20, 0.75, 6]]) { g.save(); g.translate(x + dx * s, y); g.rotate(a);
      g.beginPath(); g.moveTo(-ww * s, 0); g.lineTo(-ww * s, -hh * s); g.lineTo(0, -(hh + 9) * s); g.lineTo(ww * s, -hh * s); g.lineTo(ww * s, 0); g.closePath(); g.fillStyle = lin(-(hh + 9) * s, 0, [c1, c0]); g.fill(); g.lineWidth = 2.5; g.strokeStyle = OLc; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(-ww * s * 0.6, -2 * s); g.lineTo(-ww * s * 0.6, -hh * s); g.lineTo(-ww * s * 0.1, -(hh + 5) * s); g.lineTo(-ww * s * 0.1, -2 * s); g.closePath(); g.fill(); g.restore(); } };
  crystal(w * 0.07, h * 0.995, 0.8 * k, '#3a1a7a', '#c08aff'); crystal(w * 0.93, h * 0.995, 0.8 * k, '#0a4a8a', '#8ae8ff');
  { const x = w * 0.2, y = ground + 18 * k, s = 0.7 * k; g.beginPath(); g.moveTo(x - 18 * s, y); g.quadraticCurveTo(x - 22 * s, y - 46 * s, x - 7 * s, y - 66 * s); g.quadraticCurveTo(x + 9 * s, y - 73 * s, x + 18 * s, y - 55 * s); g.quadraticCurveTo(x + 24 * s, y - 28 * s, x + 18 * s, y); g.closePath();
    g.fillStyle = lin(y - 73 * s, y, ['#5a6a82', '#26303e']); g.fill(); g.lineWidth = 3; g.strokeStyle = OLc; g.stroke(); glow(x, y - 36 * s, 26 * s, CORE, 0.9);
    g.strokeStyle = '#d8fbff'; g.lineWidth = 2.6 * s; g.beginPath(); g.moveTo(x, y - 16 * s); g.lineTo(x, y - 55 * s); g.moveTo(x, y - 48 * s); g.lineTo(x + 8 * s, y - 39 * s); g.moveTo(x, y - 39 * s); g.lineTo(x + 8 * s, y - 30 * s); g.stroke(); }
  if (typeof ratDraw === 'function') ratDraw(g, w * 0.77, ground + 20 * k, 1.15 * k, 1.2, -1, { scroll: true });
  // Glühwürmchen + Nebel
  for (let i = 0; i < 26; i++) { const x = R() * w, y = h * (0.3 + R() * 0.62); glow(x, y, (7 + R() * 6) * k, CORE, 0.7); g.fillStyle = '#fffbe0'; g.fillRect(x - 1, y - 1, 2, 2); }
  for (let i = 0; i < 5; i++) glow(w * (0.1 + i * 0.2), ground + 6 * k, w * 0.3, '#9ab8e0', 0.16, 0.25);
}
drawYggdrasil = function (g, w, h) {
  // fertiges Bild zwischenspeichern – der Baum wird bei jedem Kauf neu aufgebaut
  const t = g.getTransform ? g.getTransform() : { a: 1 }, s = t.a || 1, key = `${w}x${h}x${s}`;
  if (Y74.key !== key || !Y74.cache) {
    const c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s);
    const cg = c.getContext('2d'); cg.scale(s, s); cg.lineJoin = 'round'; cg.lineCap = 'round';
    try { y74Draw(cg, w, h); } catch (e) { console.warn('baum74', e); }
    Y74.cache = c; Y74.key = key;
  }
  g.drawImage(Y74.cache, 0, 0, w, h);
};
