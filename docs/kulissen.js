/* =====================================================================
   Tiefenzwerg v3.0 – Lager-Kulissen: jedes Kapitel hat seinen eigenen,
   animierten Hintergrund (statische Ebene wird zwischengespeichert).
   ===================================================================== */
const KS_CACHE = {};
const kFrac = v => v - Math.floor(v);
const kHash = (i, s) => kFrac(Math.sin(i * 12.9898 + s * 78.233) * 43758.5453);
function kGrad(g, y0, y1, cols) { const gr = g.createLinearGradient(0, y0, 0, y1); cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c)); g.fillStyle = gr; g.fillRect(0, y0, W, y1 - y0); }
function kGlow(g, x, y, r, rgb, a) { if (r <= 0) return; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
function kAdd(g, fn) { g.save(); g.globalCompositeOperation = 'lighter'; fn(); g.restore(); }
function kRidge(g, rng, base, amp, step, col) {
  g.fillStyle = col; g.beginPath(); g.moveTo(0, H); g.lineTo(0, base - rng() * amp);
  for (let x = step; x <= W + step; x += step) g.lineTo(x, base - rng() * amp);
  g.lineTo(W, H); g.closePath(); g.fill();
}
function kPeaks(g, rng, base, n, hMin, hMax, col, snow) {
  for (let i = 0; i < n; i++) {
    const x = (i + rng() * 0.6) * W / (n - 1) - 40, h = hMin + rng() * (hMax - hMin), w = h * (0.9 + rng() * 0.6);
    g.fillStyle = col; g.beginPath(); g.moveTo(x - w, base); g.lineTo(x - w * 0.15, base - h * 0.92); g.lineTo(x, base - h); g.lineTo(x + w * 0.2, base - h * 0.9); g.lineTo(x + w, base); g.closePath(); g.fill();
    if (snow) { g.fillStyle = snow; g.beginPath(); g.moveTo(x - w * 0.3, base - h * 0.72); g.lineTo(x - w * 0.15, base - h * 0.92); g.lineTo(x, base - h); g.lineTo(x + w * 0.2, base - h * 0.9); g.lineTo(x + w * 0.32, base - h * 0.7); g.lineTo(x + w * 0.12, base - h * 0.78); g.lineTo(x - w * 0.05, base - h * 0.68); g.lineTo(x - w * 0.18, base - h * 0.76); g.closePath(); g.fill(); }
  }
}
function kStalac(g, rng, col, minH, maxH, step, y0 = 0, tip) {
  g.fillStyle = col; g.beginPath(); g.moveTo(0, y0 - 2);
  for (let x = 0; x <= W; x += step) { const h = minH + rng() * (maxH - minH), w = step * (0.35 + rng() * 0.25); g.lineTo(x + step / 2 - w, y0 + h * 0.25); g.lineTo(x + step / 2, y0 + h); g.lineTo(x + step / 2 + w, y0 + h * 0.25); g.lineTo(x + step, y0 + rng() * 12); }
  g.lineTo(W, y0 - 2); g.closePath(); g.fill();
  if (tip) for (let x = 0; x <= W; x += step) { g.fillStyle = tip; g.globalAlpha = 0.5; g.fillRect(x + step / 2 - 1, y0 + 8, 2, minH * 0.6); g.globalAlpha = 1; }
}
function kSide(g, rng, side, w, col, edge) {
  const x0 = side < 0 ? 0 : W; g.fillStyle = col; g.beginPath(); g.moveTo(x0, 0);
  for (let y = 0; y <= H; y += 40) g.lineTo(x0 - side * (w * (0.55 + rng() * 0.45) + Math.sin(y * 0.01) * w * 0.2), y);
  g.lineTo(x0, H); g.closePath(); g.fill();
  if (edge) { g.strokeStyle = edge; g.lineWidth = 2; g.stroke(); }
}
function kFloor(g, y, c1, c2, lines) {
  kGrad(g, y, H, [c1, c2]);
  if (lines) { g.strokeStyle = lines; g.lineWidth = 1.5; for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(W / 2 + i * 22, y); g.lineTo(W / 2 + i * 120, H); g.stroke(); } for (let k = 1; k < 7; k++) { const yy = y + Math.pow(k / 7, 1.8) * (H - y); g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke(); } }
}
function kStars(g, rng, n, yMax, col) { for (let i = 0; i < n; i++) { g.fillStyle = col; g.globalAlpha = 0.25 + rng() * 0.75; const s = rng() < 0.08 ? 2.2 : 1.2; g.fillRect(rng() * W, rng() * yMax, s, s); } g.globalAlpha = 1; }
function kPillar(g, x, w, top, bot, c1, c2, rune) {
  const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); gr.addColorStop(0, c2); gr.addColorStop(0.35, c1); gr.addColorStop(1, c2);
  g.fillStyle = gr; g.fillRect(x - w / 2, top, w, bot - top); g.fillStyle = c2; g.fillRect(x - w / 2 - 8, top, w + 16, 16); g.fillRect(x - w / 2 - 8, bot - 18, w + 16, 18);
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x - w / 2 + k * w / 4, top + 16); g.lineTo(x - w / 2 + k * w / 4, bot - 18); g.stroke(); }
  if (rune) { g.save(); g.strokeStyle = rune; g.shadowColor = rune; g.shadowBlur = 10; g.lineWidth = 3; g.lineCap = 'round'; for (let k = 0; k < 3; k++) drawRune(g, (x | 0) + k * 3, x, top + 70 + k * 90, 3.2); g.restore(); }
}
function kTree(g, x, y, h, col, lean = 0) {
  g.strokeStyle = col; g.lineCap = 'round';
  const br = (x0, y0, a, l, w, d) => { const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); if (d > 0) { br(x1, y1, a - 0.45, l * 0.72, w * 0.66, d - 1); br(x1, y1, a + 0.4, l * 0.7, w * 0.66, d - 1); } };
  br(x, y, -Math.PI / 2 + lean, h * 0.38, h * 0.07, 5);
}
function kVignette(g, a = 0.7) { const gr = g.createRadialGradient(W / 2, 330, 160, W / 2, 380, 620); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }

/* Partikel ohne Zustand: Position aus Zeit + Zufallswert */
function kParts(g, t, n, seed, kind, col, size, speed, area) {
  const N = Math.round(n * [0.3, 0.65, 1][GFX.particles ?? 2] || 0), A = area || [0, 0, W, 600];
  g.fillStyle = col;
  for (let i = 0; i < N; i++) {
    const a = kHash(i, seed), b = kHash(i + 31, seed), c = kHash(i + 77, seed), sp = speed * (0.55 + c * 0.9);
    let x, y, al = 1;
    if (kind === 'rise') { const span = A[3] - A[1]; const p = kFrac(t * sp / span + b); y = A[3] - p * span; x = A[0] + a * (A[2] - A[0]) + Math.sin(t * 1.4 + i) * 14; al = Math.sin(p * Math.PI); }
    else if (kind === 'fall') { const span = A[3] - A[1] + 40; const p = kFrac(t * sp / span + b); y = A[1] - 20 + p * span; x = A[0] + kFrac(a + Math.sin(t * 0.7 + i) * 0.02 + p * 0.06 * (c - 0.4)) * (A[2] - A[0]); al = Math.min(1, (1 - p) * 4); }
    else if (kind === 'float') { x = A[0] + a * (A[2] - A[0]) + Math.sin(t * 0.35 * (0.6 + c) + i) * 34; y = A[1] + b * (A[3] - A[1]) + Math.cos(t * 0.45 * (0.6 + c) + i * 2) * 22; al = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + c) + i)); }
    else { x = A[0] + a * (A[2] - A[0]); y = A[1] + b * (A[3] - A[1]); al = Math.pow(Math.abs(Math.sin(t * (0.6 + c * 1.6) + i * 1.7)), 3); }
    g.globalAlpha = Math.max(0, al) * 0.9;
    const s = size * (0.6 + c * 0.8);
    if (kind === 'twinkle' && s > 2) { g.fillRect(x - s, y - 0.6, s * 2, 1.2); g.fillRect(x - 0.6, y - s, 1.2, s * 2); }
    else { g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
  }
  g.globalAlpha = 1;
}

/* ---------------- Die Kulissen ---------------- */
const KS_LANT1 = [[92, 168], [448, 168], [212, 132], [328, 132]];
const SCENES = {
  1: { // Kupferstollen – Holzstempel, Laternen, Kupferadern, Lore
    bg(g, r) {
      kGrad(g, 0, H, ['#120a05', '#2e1d10', '#3c2816', '#140c06']);
      kGlow(g, W / 2, 330, 300, '255,160,80', 0.12);
      kRidge(g, r, 330, 40, 30, '#24170c');
      for (let i = 0; i < 60; i++) { g.fillStyle = r() < 0.5 ? '#d9813f' : '#b85f22'; g.globalAlpha = 0.35 + r() * 0.4; const x = r() * W, y = 40 + r() * 380; g.beginPath(); g.ellipse(x, y, 2 + r() * 4, 1.5 + r() * 2, r() * 3, 0, TAU); g.fill(); } g.globalAlpha = 1;
      // Holzstempel-Rahmen
      const beam = (x, y, w, h) => { g.fillStyle = '#5a3a1e'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(0,0,0,.3)'; for (let k = 0; k < 4; k++) g.fillRect(x + (w > h ? 0 : w * 0.25 * k + 2), y + (w > h ? h * 0.25 * k + 2 : 0), w > h ? w : 1.5, w > h ? 1.5 : h); g.strokeStyle = '#1a0f06'; g.lineWidth = 3; g.strokeRect(x, y, w, h); };
      beam(30, 100, 34, 360); beam(W - 64, 100, 34, 360); beam(10, 92, W - 20, 30);
      beam(150, 160, 22, 280); beam(W - 172, 160, 22, 280); beam(130, 150, W - 260, 18);
      for (const [x, y] of KS_LANT1) { g.strokeStyle = '#2a1a0a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 30); g.lineTo(x, y - 8); g.stroke(); rr(g, x - 9, y - 10, 18, 22, 3); g.lineWidth = 2; fs(g, '#ffcf6b', '#2a1a0a'); g.fillStyle = '#3a2410'; g.fillRect(x - 11, y - 12, 22, 4); }
      kFloor(g, 430, '#3a2614', '#140c06');
      g.fillStyle = '#4a3020'; for (let x = -10; x < W; x += 26) g.fillRect(x, 480, 14, 7); g.fillStyle = '#9aa0a6'; g.fillRect(0, 477, W, 3); g.fillRect(0, 486, W, 2);
      kVignette(g, 0.6);
    },
    fx(g, t) {
      kAdd(g, () => { for (const [x, y] of KS_LANT1) kGlow(g, x, y, 70 + Math.sin(t * 9 + x) * 4, '255,180,90', 0.32); });
      const cx = ((t * 40) % (W + 260)) - 130; g.save(); g.translate(cx, 452);
      g.fillStyle = '#1e1e1e'; circ(g, -18, 26, 7); circ(g, 18, 26, 7);
      g.beginPath(); g.moveTo(-30, -6); g.lineTo(30, -6); g.lineTo(24, 22); g.lineTo(-24, 22); g.closePath(); g.lineWidth = 1.5; fs(g, '#5a5f66', OL);
      for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(-20 + i * 8, -8 - (i % 2) * 3, 7, 0, TAU); fs(g, i % 2 ? '#d9813f' : '#7a6a5a', OL); } g.restore();
      kParts(g, t, 40, 1, 'float', '#ffd8a0', 1.3, 1, [40, 120, 500, 440]);
    } },
  2: { // Kristallgrotten
    bg(g, r) {
      kGrad(g, 0, H, ['#05060f', '#141a33', '#1c2444', '#070912']);
      kGlow(g, W / 2, 300, 320, '127,227,255', 0.14);
      kRidge(g, r, 360, 60, 26, '#10142a');
      kStalac(g, r, '#0d1022', 40, 130, 34, 40, '#7fe3ff');
      kSide(g, r, -1, 70, '#0c0f20'); kSide(g, r, 1, 70, '#0c0f20');
      const cluster = (x, y, s, cols) => { g.save(); g.shadowColor = cols[0]; g.shadowBlur = 18; [[0, 1, 0], [-14, 0.7, -0.45], [14, 0.75, 0.4], [-26, 0.45, -0.8], [26, 0.5, 0.75]].forEach(([dx, k, a], i) => crystalSpike(g, x + dx * s, y, cols[i % cols.length], 90 * s * k, a)); g.restore(); };
      cluster(70, 440, 1.3, ['#7fe3ff', '#b07aff', '#bff4ff']); cluster(480, 430, 1.5, ['#b07aff', '#7fe3ff', '#e0c8ff']); cluster(200, 395, 0.6, ['#7fe3ff', '#bff4ff']); cluster(400, 390, 0.55, ['#c8a8ff', '#7fe3ff']);
      kFloor(g, 430, '#1a2140', '#05060f');
      g.fillStyle = 'rgba(127,227,255,.12)'; g.beginPath(); g.ellipse(W / 2, 520, 260, 40, 0, 0, TAU); g.fill();
      kVignette(g, 0.65);
    },
    fx(g, t) {
      kAdd(g, () => { kGlow(g, 70, 380, 110 + Math.sin(t * 2) * 10, '127,227,255', 0.2); kGlow(g, 480, 360, 130 + Math.sin(t * 1.7) * 12, '176,122,255', 0.2);
        for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(160,240,255,${0.05 + 0.04 * Math.sin(t * 2 + i)})`; g.fillRect(W / 2 - 240 + i * 100 + Math.sin(t + i) * 20, 505 + i % 2 * 12, 60, 2); } });
      kParts(g, t, 50, 2, 'float', '#bff4ff', 1.5, 1, [20, 80, 520, 480]);
    } },
  3: { // Glutschlund
    bg(g, r) {
      kGrad(g, 0, H, ['#140403', '#3a0e06', '#5a1a08', '#140404']);
      kGlow(g, W / 2, 470, 360, '255,90,20', 0.25);
      kRidge(g, r, 320, 70, 24, '#200806'); kRidge(g, r, 390, 50, 30, '#2a0a06');
      kStalac(g, r, '#1a0604', 30, 110, 40, 30);
      kSide(g, r, -1, 80, '#1a0604'); kSide(g, r, 1, 80, '#1a0604');
      g.save(); g.strokeStyle = '#ff6a1a'; g.shadowColor = '#ff4a0a'; g.shadowBlur = 10; g.lineWidth = 2;
      for (let i = 0; i < 14; i++) { let x = r() * W, y = 200 + r() * 220; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 40; y += r() * 26; g.lineTo(x, y); } g.stroke(); } g.restore();
      kFloor(g, 440, '#3a1008', '#100302');
      kVignette(g, 0.55);
    },
    fx(g, t) {
      for (const x of [58, 484]) { const gr = g.createLinearGradient(0, 100, 0, 460); gr.addColorStop(0, '#ffd27a'); gr.addColorStop(0.5, '#ff7a1a'); gr.addColorStop(1, '#c83a0a'); g.fillStyle = gr; g.fillRect(x - 14, 100, 28, 360);
        g.fillStyle = 'rgba(255,240,180,.55)'; for (let k = 0; k < 6; k++) { const y = 100 + kFrac(t * 0.6 + k / 6) * 360; g.fillRect(x - 10 + (k % 3) * 6, y, 3, 26); }
        kAdd(g, () => kGlow(g, x, 300, 120, '255,110,30', 0.3)); }
      g.fillStyle = '#ff6a1a'; g.globalAlpha = 0.6 + Math.sin(t * 2) * 0.1; g.fillRect(0, 470, W, 8); g.globalAlpha = 1;
      kParts(g, t, 70, 3, 'rise', '#ffb04a', 1.8, 60, [0, 120, W, 520]);
    } },
  4: { // Nidavellir – Schmiedehallen
    bg(g, r) {
      kGrad(g, 0, H, ['#0e0a06', '#2a1e12', '#3a2a18', '#0e0a06']);
      kGlow(g, W / 2, 360, 300, '255,190,90', 0.16);
      kPillar(g, 60, 70, 60, 470, '#6a5a4a', '#2e241a', '#ffcf6b'); kPillar(g, 480, 70, 60, 470, '#6a5a4a', '#2e241a', '#ffcf6b');
      g.fillStyle = '#2a2018'; g.beginPath(); g.moveTo(95, 60); g.quadraticCurveTo(W / 2, -40, W - 95, 60); g.lineTo(W - 95, 90); g.quadraticCurveTo(W / 2, 0, 95, 90); g.closePath(); g.fill();
      g.strokeStyle = '#3a2e22'; g.lineWidth = 4; for (const x of [150, 390]) { g.beginPath(); for (let y = 70; y < 260; y += 14) g.ellipse(x, y, 5, 8, 0, 0, TAU); g.stroke(); }
      g.save(); g.translate(W / 2, 380); g.fillStyle = '#1e1812'; g.beginPath(); g.moveTo(-90, 0); g.lineTo(90, 0); g.lineTo(60, 26); g.lineTo(30, 30); g.lineTo(30, 60); g.lineTo(-30, 60); g.lineTo(-30, 30); g.lineTo(-60, 26); g.closePath(); g.fill(); g.restore();
      kFloor(g, 440, '#2e2418', '#0a0704', 'rgba(255,207,107,.06)');
      kVignette(g, 0.6);
    },
    fx(g, t) {
      for (const x of [140, 400]) { g.fillStyle = '#3a2e22'; g.fillRect(x - 16, 300, 32, 12); g.fillRect(x - 4, 312, 8, 40);
        for (let i = 0; i < 3; i++) { const f = 1 + Math.sin(t * (11 + i * 3) + x) * 0.15; g.fillStyle = ['#ff7a1a', '#ffc04a', '#fff0b0'][i]; ell(g, x, 290 + i * 3, (14 - i * 4) * f, (26 - i * 7) * f); }
        kAdd(g, () => kGlow(g, x, 285, 90, '255,170,70', 0.35)); }
      const hit = kFrac(t * 0.5); if (hit < 0.15) kAdd(g, () => kGlow(g, W / 2, 380, 120 * (1 - hit / 0.15), '255,220,140', 0.5));
      kParts(g, t, 40, 4, 'rise', '#ffd27a', 1.4, 45, [80, 160, 460, 440]);
    } },
  5: { // Niflheim
    bg(g, r) {
      kGrad(g, 0, H, ['#0a1420', '#1e3448', '#2c4a62', '#0a121c']);
      kGlow(g, W / 2, 280, 320, '200,240,255', 0.14);
      kRidge(g, r, 340, 70, 30, '#1a2c3e');
      kStalac(g, r, '#d8f0ff', 30, 120, 22, 0); kStalac(g, r, '#9cc8e8', 20, 70, 30, 0);
      kSide(g, r, -1, 60, '#1a2a3a', 'rgba(220,245,255,.4)'); kSide(g, r, 1, 60, '#1a2a3a', 'rgba(220,245,255,.4)');
      g.save(); g.shadowColor = '#bfe8ff'; g.shadowBlur = 12; crystalSpike(g, 90, 440, '#d8f4ff', 80, -0.3); crystalSpike(g, 450, 440, '#bfe8ff', 100, 0.25); crystalSpike(g, 480, 440, '#e8faff', 60, 0.6); g.restore();
      kFloor(g, 430, '#a8c8e0', '#2a4058');
      kVignette(g, 0.55);
    },
    fx(g, t) {
      for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(220,240,255,${0.07 + i * 0.02})`; const y = 300 + i * 60, o = Math.sin(t * 0.2 + i) * 60; g.beginPath(); g.ellipse(W / 2 + o, y, 360, 26, 0, 0, TAU); g.fill(); }
      kParts(g, t, 80, 5, 'fall', '#ffffff', 1.8, 40, [0, 0, W, 560]);
    } },
  6: { // Wurzeln des Weltenbaums
    bg(g, r) {
      kGrad(g, 0, H, ['#06100a', '#132a18', '#1a3a20', '#060c06']);
      kGlow(g, W / 2, 300, 300, '168,224,106', 0.14);
      const root = (x0, y0, x1, y1, cx, cy, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); };
      root(-40, 40, 300, 470, 40, 360, 60, '#2a1c10'); root(W + 40, 20, 220, 480, 520, 380, 54, '#2e2012'); root(-40, 260, W + 40, 190, W / 2, 400, 38, '#24180c');
      root(-40, 40, 300, 470, 40, 360, 20, 'rgba(90,60,30,.6)'); root(W + 40, 20, 220, 480, 520, 380, 16, 'rgba(90,60,30,.5)');
      for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(120,200,80,${0.18 + r() * 0.2})`; circ(g, r() * W, 40 + r() * 420, 4 + r() * 10); }
      g.strokeStyle = 'rgba(90,150,60,.7)'; g.lineWidth = 2; for (let i = 0; i < 12; i++) { const x = r() * W, l = 60 + r() * 160; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 12, l / 2, x - 4, l); g.stroke(); }
      kFloor(g, 440, '#1e3418', '#050a04');
      kVignette(g, 0.6);
    },
    fx(g, t) { kAdd(g, () => kParts(g, t, 45, 6, 'float', '#d8ff8a', 2, 1, [20, 60, 520, 480])); kParts(g, t, 20, 66, 'fall', '#9ad8ff', 1.2, 70, [60, 40, 480, 480]); } },
  7: { // Helheim
    bg(g, r) {
      kGrad(g, 0, H, ['#05080a', '#101c1c', '#18282a', '#050808']);
      kGlow(g, W / 2, 260, 260, '122,255,200', 0.1);
      g.fillStyle = '#0c1414'; g.beginPath(); g.moveTo(170, 440); g.lineTo(170, 170); g.quadraticCurveTo(W / 2, 60, 370, 170); g.lineTo(370, 440); g.lineTo(330, 440); g.lineTo(330, 190); g.quadraticCurveTo(W / 2, 110, 210, 190); g.lineTo(210, 440); g.closePath(); g.fill();
      g.save(); g.strokeStyle = '#7affc8'; g.shadowColor = '#7affc8'; g.shadowBlur = 8; g.lineWidth = 2; for (let i = 0; i < 5; i++) drawRune(g, i + 3, 190, 230 + i * 40, 1.6); for (let i = 0; i < 5; i++) drawRune(g, i + 9, 350, 230 + i * 40, 1.6); g.restore();
      kTree(g, 70, 440, 260, '#0e1616', 0.15); kTree(g, 480, 440, 230, '#0e1616', -0.2);
      for (let i = 0; i < 18; i++) { const x = r() * W, y = 425 + r() * 20; g.fillStyle = '#c8c0b0'; g.globalAlpha = 0.6; ell(g, x, y, 6 + r() * 6, 3); g.globalAlpha = 1; }
      kFloor(g, 440, '#1a2624', '#040606');
      kVignette(g, 0.7);
    },
    fx(g, t) {
      for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(160,220,200,.07)'; g.beginPath(); g.ellipse(W / 2 + Math.sin(t * 0.25 + i * 2) * 120, 390 + i * 30, 320, 30, 0, 0, TAU); g.fill(); }
      kAdd(g, () => { for (let i = 0; i < 6; i++) { const x = (kHash(i, 7) * W + t * 12 * (i % 2 ? 1 : -1) + W) % W, y = 160 + kHash(i, 8) * 260 + Math.sin(t + i) * 20; kGlow(g, x, y, 22, '122,255,200', 0.45); g.fillStyle = 'rgba(220,255,240,.8)'; circ(g, x, y, 3); } });
    } },
  8: { // Jötunheim
    bg(g, r) {
      kGrad(g, 0, H, ['#1c2634', '#46566a', '#8a9aac', '#2a3440']);
      kPeaks(g, r, 380, 6, 160, 280, '#5a6a7c', '#eef4fa'); kPeaks(g, r, 420, 7, 90, 170, '#3e4a58', '#dfe8f0');
      g.fillStyle = '#34404c'; for (const [x, y, s] of [[70, 330, 1], [470, 320, 1.15]]) { g.save(); g.translate(x, y); g.scale(s, s); g.fillRect(-30, -110, 60, 110); g.fillRect(-42, -124, 84, 16); for (let k = -2; k <= 2; k++) g.fillRect(k * 17 - 6, -136, 12, 14); g.fillStyle = '#ffcf6b'; g.globalAlpha = 0.5; g.fillRect(-5, -80, 10, 16); g.fillRect(-5, -44, 10, 16); g.globalAlpha = 1; g.fillStyle = '#34404c'; g.restore(); }
      g.fillStyle = 'rgba(40,52,66,.85)'; g.save(); g.translate(W / 2, 360); g.beginPath(); g.ellipse(0, -190, 26, 30, 0, 0, TAU); g.fill(); g.fillRect(-48, -162, 96, 140); g.fillRect(-80, -150, 36, 110); g.fillRect(44, -150, 36, 110); g.restore();
      kFloor(g, 430, '#cfdce8', '#5a6a7a');
      kVignette(g, 0.45);
    },
    fx(g, t) { g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1.5; for (let i = 0; i < 6; i++) { const x = kFrac(t * 0.15 + i / 6) * (W + 200) - 100, y = 150 + i * 50; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 80, y - 6); g.stroke(); }
      kParts(g, t, 90, 8, 'fall', '#ffffff', 2, 55, [0, 0, W, 560]); } },
  9: { // Muspelheim
    bg(g, r) {
      kGrad(g, 0, H, ['#2a0602', '#8a2408', '#e0601a', '#3a0c04']);
      kGlow(g, W / 2, 380, 280, '255,200,80', 0.25);
      g.fillStyle = '#3a0c06'; for (const [x, h] of [[110, 200], [430, 240], [270, 150]]) { g.beginPath(); g.moveTo(x - h * 0.9, 400); g.lineTo(x - 18, 400 - h); g.lineTo(x + 18, 400 - h); g.lineTo(x + h * 0.9, 400); g.closePath(); g.fill(); }
      g.fillStyle = 'rgba(20,4,2,.75)'; g.save(); g.translate(W - 120, 360); g.beginPath(); g.ellipse(0, -150, 22, 26, 0, 0, TAU); g.fill(); g.fillRect(-36, -126, 72, 120); g.fillRect(-48, -6, 30, 90); g.fillRect(18, -6, 30, 90); g.restore();
      kRidge(g, r, 420, 30, 28, '#200402');
      kFloor(g, 440, '#2a0602', '#0a0201');
      kVignette(g, 0.5);
    },
    fx(g, t) {
      g.save(); g.translate(W - 120, 210); g.rotate(-0.5 + Math.sin(t) * 0.05); const gr = g.createLinearGradient(0, 0, 0, -140); gr.addColorStop(0, '#ffd27a'); gr.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = gr; g.fillRect(-5, -140, 10, 140); g.restore();
      kAdd(g, () => { for (const [x, h] of [[110, 200], [430, 240]]) kGlow(g, x, 400 - h, 60 + Math.sin(t * 3 + x) * 10, '255,120,30', 0.5); });
      kParts(g, t, 60, 9, 'fall', '#3a2a26', 1.8, 30, [0, 0, W, 560]); kParts(g, t, 50, 99, 'rise', '#ffb04a', 1.6, 70, [0, 100, W, 500]);
    } },
  10: { // Lokis Spiegelhallen
    bg(g, r) {
      kGrad(g, 0, H, ['#040c08', '#0e2418', '#143222', '#040a06']);
      for (const x of [70, 470, 160, 380]) { const big = x === 70 || x === 470, w = big ? 90 : 56, h = big ? 260 : 170, y = big ? 150 : 200;
        rr(g, x - w / 2, y, w, h, w / 2); g.lineWidth = big ? 8 : 5; fs(g, '#123a26', '#c9a24a');
        const gr = g.createLinearGradient(x - w / 2, y, x + w / 2, y + h); gr.addColorStop(0, 'rgba(160,255,190,.35)'); gr.addColorStop(0.5, 'rgba(40,120,70,.15)'); gr.addColorStop(1, 'rgba(160,255,190,.25)'); g.fillStyle = gr; rr(g, x - w / 2 + 6, y + 6, w - 12, h - 12, w / 2 - 6); g.fill(); }
      kFloor(g, 440, '#1a3a26', '#040a06');
      for (let i = 0; i < 12; i++) for (let k = 0; k < 4; k++) if ((i + k) % 2) { const y0 = 440 + Math.pow(k / 4, 1.6) * 520, y1 = 440 + Math.pow((k + 1) / 4, 1.6) * 520; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.moveTo(W / 2 + (i - 6) * 45 * (1 + k * 0.8), y0); g.lineTo(W / 2 + (i - 5) * 45 * (1 + k * 0.8), y0); g.lineTo(W / 2 + (i - 5) * 45 * (1 + (k + 1) * 0.8), y1); g.lineTo(W / 2 + (i - 6) * 45 * (1 + (k + 1) * 0.8), y1); g.fill(); }
      kVignette(g, 0.6);
    },
    fx(g, t) { kAdd(g, () => { for (const x of [70, 470]) { const y = 170 + kFrac(t * 0.3 + x) * 230; g.fillStyle = 'rgba(200,255,220,.25)'; g.fillRect(x - 30, y, 60, 6); } kParts(g, t, 40, 10, 'twinkle', '#aaffc8', 3, 1, [20, 100, 520, 460]); }); } },
  11: { // Bifröst
    bg(g, r) {
      kGrad(g, 0, H, ['#02030c', '#0c1236', '#1c1a4a', '#06040e']);
      kStars(g, r, 220, 460, '#ffffff');
      kGlow(g, 140, 160, 180, '180,120,255', 0.12); kGlow(g, 420, 220, 200, '90,200,255', 0.1);
      g.fillStyle = '#0a0c24'; for (const [x, w, h] of [[W / 2, 30, 150], [W / 2 - 40, 22, 110], [W / 2 + 42, 24, 120], [W / 2 - 80, 18, 80], [W / 2 + 84, 20, 90]]) { g.fillRect(x - w / 2, 250 - h, w, h); g.beginPath(); g.moveTo(x - w / 2 - 4, 250 - h); g.lineTo(x, 250 - h - 30); g.lineTo(x + w / 2 + 4, 250 - h); g.fill(); }
      kRidge(g, r, 420, 40, 40, '#0a0a1e');
      kFloor(g, 440, '#14143a', '#04040c');
      kVignette(g, 0.5);
    },
    fx(g, t) {
      const cols = ['#ff4a4a', '#ff9a3a', '#ffe04a', '#5aff7a', '#4ac8ff', '#7a5aff', '#d05aff'];
      g.save(); g.globalAlpha = 0.55 + Math.sin(t * 1.2) * 0.08; g.lineWidth = 9;
      cols.forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.arc(W / 2, 560, 360 - i * 9, Math.PI * 1.04, Math.PI * 1.96); g.stroke(); }); g.restore();
      kAdd(g, () => kGlow(g, W / 2, 250, 260, '255,240,200', 0.08 + Math.sin(t) * 0.03));
      kParts(g, t, 50, 11, 'twinkle', '#fff8d0', 2.8, 1, [0, 0, W, 420]);
    } },
  12: { // Ragnarök
    bg(g, r) {
      kGrad(g, 0, H, ['#1a0202', '#5a0a06', '#9a2010', '#1a0302']);
      g.fillStyle = '#0a0000'; circ(g, 380, 150, 46); g.strokeStyle = '#ff8a4a'; g.lineWidth = 3; g.beginPath(); g.arc(380, 150, 48, 0, TAU); g.stroke();
      kTree(g, 160, 430, 360, '#140202', 0.1);
      kRidge(g, r, 410, 60, 22, '#160202');
      g.fillStyle = '#0a0000'; g.save(); g.translate(430, 400); g.beginPath(); g.moveTo(-50, 0); g.lineTo(-40, -40); g.lineTo(-20, -50); g.lineTo(-6, -92); g.lineTo(4, -70); g.lineTo(16, -86); g.lineTo(18, -52); g.lineTo(40, -30); g.lineTo(60, 0); g.closePath(); g.fill(); g.restore();
      kFloor(g, 440, '#2a0402', '#060000');
      kVignette(g, 0.55);
    },
    fx(g, t) {
      kAdd(g, () => kGlow(g, 380, 150, 110 + Math.sin(t * 2) * 8, '255,90,40', 0.35));
      const fl = kFrac(t * 0.23); if (fl < 0.04) { g.fillStyle = 'rgba(255,230,200,.25)'; g.fillRect(0, 0, W, 600); g.strokeStyle = '#fff0d0'; g.lineWidth = 2.5; g.beginPath(); let x = 90 + kHash(Math.floor(t * 0.23), 3) * 360, y = 0; g.moveTo(x, y); while (y < 380) { x += (Math.random() - 0.5) * 50; y += 30; g.lineTo(x, y); } g.stroke(); }
      for (let i = 0; i < 3; i++) { const p = kFrac(t * 0.18 + i / 3), x = 60 + kHash(i, 12) * 420 - p * 160, y = -20 + p * 380; g.strokeStyle = 'rgba(255,180,80,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30, y - 40); g.stroke(); kAdd(g, () => kGlow(g, x, y, 14, '255,200,100', 0.8)); }
      kParts(g, t, 60, 12, 'fall', '#2a1410', 1.8, 35, [0, 0, W, 560]);
    } },
  13: { // Vanaheim
    bg(g, r) {
      kGrad(g, 0, H, ['#3a5a7a', '#9ac8a0', '#e8e0a0', '#2a4a1a']);
      kGlow(g, 400, 120, 260, '255,240,180', 0.45);
      kRidge(g, r, 360, 50, 40, '#5a8a5a'); kRidge(g, r, 400, 40, 30, '#3a6a3a');
      for (const [x, s] of [[60, 1.2], [480, 1.3], [150, 0.8], [400, 0.75]]) { g.fillStyle = '#4a3018'; g.fillRect(x - 6 * s, 420 - 160 * s, 12 * s, 160 * s); for (const [dx, dy, rr2, c] of [[0, -170, 60, '#3a7a2a'], [-40, -140, 44, '#4a8a32'], [40, -140, 46, '#2e6a22'], [0, -200, 40, '#5a9a3a']]) { g.fillStyle = c; circ(g, x + dx * s, 420 + dy * s, rr2 * s); } }
      kFloor(g, 430, '#4a8a32', '#1a3a10');
      for (let i = 0; i < 90; i++) { g.fillStyle = ['#ff7ab0', '#ffe04a', '#ffffff', '#c07aff'][i % 4]; circ(g, r() * W, 432 + r() * 130, 2 + r() * 2.5); }
      kVignette(g, 0.35);
    },
    fx(g, t) { kParts(g, t, 40, 13, 'float', '#fff8c0', 1.6, 1, [0, 80, W, 480]);
      for (let i = 0; i < 4; i++) { const x = (kHash(i, 13) * W + t * 20 * (i % 2 ? 1 : -1) + W * 4) % W, y = 200 + kHash(i, 14) * 200 + Math.sin(t * 2 + i) * 30, f = Math.abs(Math.sin(t * 12 + i)) * 6 + 2; g.fillStyle = ['#ff8ac0', '#ffd24a', '#8ac8ff', '#c08aff'][i]; ell(g, x - 4, y, f, 5); ell(g, x + 4, y, f, 5); } } },
  14: { // Alfheim
    bg(g, r) {
      kGrad(g, 0, H, ['#fff6d8', '#f8e6b0', '#d8c890', '#5a4a2a']);
      kGlow(g, W / 2, 60, 400, '255,255,240', 0.6);
      g.fillStyle = 'rgba(255,255,255,.55)'; for (const x of [90, 450]) { rr(g, x - 26, 120, 52, 320, 6); g.fill(); } g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 12; g.beginPath(); g.moveTo(90, 140); g.quadraticCurveTo(W / 2, -10, 450, 140); g.stroke();
      g.strokeStyle = 'rgba(200,170,90,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(90, 160); g.quadraticCurveTo(W / 2, 20, 450, 160); g.stroke();
      kFloor(g, 440, '#e8d8a0', '#8a7448', 'rgba(255,255,255,.18)');
      kVignette(g, 0.3);
    },
    fx(g, t) { kAdd(g, () => { for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.22 + Math.sin(t * 0.3 + i) * 0.04; g.fillStyle = `rgba(255,250,220,${0.06 + 0.03 * Math.sin(t + i)})`; g.beginPath(); g.moveTo(W / 2, -40); g.lineTo(W / 2 + Math.cos(a - 0.05) * -900, -40 + Math.sin(a - 0.05) * -900); g.lineTo(W / 2 + Math.cos(a + 0.05) * -900, -40 + Math.sin(a + 0.05) * -900); g.fill(); } });
      kParts(g, t, 50, 14, 'float', '#fffbe0', 2.2, 1, [0, 60, W, 480]); } },
  15: { // Svartalfheim
    bg(g, r) {
      kGrad(g, 0, H, ['#06040a', '#1a1026', '#2a1838', '#06040a']);
      kGlow(g, W / 2, 380, 280, '194,123,255', 0.14);
      g.fillStyle = '#120a1a'; for (const [x, w, h] of [[60, 40, 330], [110, 30, 260], [440, 44, 350], [490, 28, 240]]) { g.fillRect(x - w / 2, 440 - h, w, h); g.fillRect(x - w / 2 - 5, 440 - h, w + 10, 12); }
      g.save(); g.strokeStyle = '#c27bff'; g.shadowColor = '#c27bff'; g.shadowBlur = 10; g.lineWidth = 2.5; for (let i = 0; i < 4; i++) { drawRune(g, i + 5, 60, 180 + i * 60, 2); drawRune(g, i + 11, 440, 160 + i * 60, 2); } g.restore();
      kRidge(g, r, 420, 40, 26, '#0e0814');
      kFloor(g, 440, '#20142c', '#050308', 'rgba(194,123,255,.07)');
      kVignette(g, 0.6);
    },
    fx(g, t) { for (const [x, h] of [[60, 330], [440, 350]]) for (let k = 0; k < 5; k++) { const p = kFrac(t * 0.12 + k / 5), y = 440 - h - p * 120; g.fillStyle = `rgba(40,30,50,${0.5 * (1 - p)})`; circ(g, x + Math.sin(p * 4 + k) * 20, y, 14 + p * 30); }
      kAdd(g, () => kParts(g, t, 50, 15, 'rise', '#d8a8ff', 1.5, 50, [60, 140, 480, 460])); } },
  16: { // Ginnungagap
    bg(g, r) {
      const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#3a0a04'); gr.addColorStop(0.5, '#04040c'); gr.addColorStop(1, '#0a2a4a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      kStars(g, r, 200, 560, '#ffffff');
      kGlow(g, 0, 300, 300, '255,110,40', 0.3); kGlow(g, W, 300, 300, '120,200,255', 0.3);
      g.fillStyle = '#140402'; g.beginPath(); g.moveTo(0, 0); for (let y = 0; y <= 600; y += 30) g.lineTo(60 + r() * 50, y); g.lineTo(0, 600); g.fill();
      g.fillStyle = '#0c1e30'; g.beginPath(); g.moveTo(W, 0); for (let y = 0; y <= 600; y += 30) g.lineTo(W - 60 - r() * 50, y); g.lineTo(W, 600); g.fill();
      kFloor(g, 450, '#0c0c1a', '#020208');
      kVignette(g, 0.5);
    },
    fx(g, t) {
      kAdd(g, () => { g.save(); g.translate(W / 2, 260); for (let i = 0; i < 3; i++) { g.rotate(t * 0.1 + i * 2); g.strokeStyle = `rgba(${i === 1 ? '120,200,255' : '255,140,60'},.15)`; g.lineWidth = 16; g.beginPath(); g.ellipse(0, 0, 200 - i * 40, 60 - i * 10, 0, 0, TAU); g.stroke(); } g.restore(); kGlow(g, W / 2, 260, 80, '255,255,255', 0.12); });
      kParts(g, t, 40, 16, 'rise', '#ff9a4a', 1.6, 40, [0, 100, 180, 520]); kParts(g, t, 40, 17, 'fall', '#dff4ff', 1.6, 30, [360, 0, W, 520]);
    } },
  tiefe: { // Yggdrasils Tiefe
    bg(g, r) {
      kGrad(g, 0, H, ['#02060e', '#0a1a30', '#0e2440', '#02040a']);
      g.strokeStyle = '#122a44'; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { g.lineWidth = 30 - i * 2.4; g.beginPath(); const x = r() * W; g.moveTo(x, -20); g.bezierCurveTo(x + (r() - 0.5) * 300, 200, x + (r() - 0.5) * 300, 360, r() * W, 620); g.stroke(); }
      kFloor(g, 440, '#0c1c30', '#02040a');
      kVignette(g, 0.6);
    },
    fx(g, t) { kAdd(g, () => { kGlow(g, W / 2, 520 + Math.sin(t) * 10, 260, '90,180,255', 0.18); kParts(g, t, 60, 18, 'rise', '#8ad8ff', 1.6, 35, [0, 80, W, 560]); }); } },
  arena: { // Arena der Ahnen (Tagesboss)
    bg(g, r) {
      kGrad(g, 0, H, ['#0c0604', '#2a1208', '#40200e', '#0c0604']);
      g.fillStyle = '#1e1008'; for (let k = 0; k < 3; k++) { const y = 250 + k * 50; g.fillRect(0, y, W, 34); g.fillStyle = k % 2 ? '#1e1008' : '#24140a'; }
      g.fillStyle = 'rgba(0,0,0,.4)'; for (let i = 0; i < 40; i++) circ(g, r() * W, 230 + r() * 150, 6 + r() * 6);
      for (const x of [60, 480]) { g.fillStyle = '#5a1a12'; g.beginPath(); g.moveTo(x - 30, 60); g.lineTo(x + 30, 60); g.lineTo(x + 30, 220); g.lineTo(x, 196); g.lineTo(x - 30, 220); g.fill(); g.strokeStyle = '#ffcf6b'; g.lineWidth = 3; g.stroke(); g.save(); g.strokeStyle = '#ffcf6b'; g.lineWidth = 3; drawRune(g, x === 60 ? 1 : 4, x, 130, 2.4); g.restore(); }
      kFloor(g, 420, '#6a4a2a', '#1a0e06');
      g.strokeStyle = 'rgba(255,207,107,.25)'; g.lineWidth = 4; g.beginPath(); g.ellipse(W / 2, 520, 250, 60, 0, 0, TAU); g.stroke();
      kVignette(g, 0.6);
    },
    fx(g, t) { for (const x of [150, 390]) { g.fillStyle = '#3a2410'; g.fillRect(x - 4, 250, 8, 60); for (let i = 0; i < 3; i++) { const f = 1 + Math.sin(t * (12 + i * 3) + x) * 0.16; g.fillStyle = ['#ff6a1a', '#ffb02a', '#fff0a0'][i]; ell(g, x, 240 + i * 3, (11 - i * 3) * f, (22 - i * 6) * f); } kAdd(g, () => kGlow(g, x, 236, 90, '255,160,60', 0.35)); }
      kParts(g, t, 30, 19, 'rise', '#ffb04a', 1.4, 40, [100, 120, 440, 300]); } },
};

function kSceneId() {
  if (typeof homeMode !== 'undefined') { if (homeMode === 'end') return 'tiefe'; if (homeMode === 'day') return 'arena'; }
  return SCENES[selCh] ? selCh : 1;
}
function kStatic(id) {
  if (KS_CACHE[id]) return KS_CACHE[id];
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.lineJoin = 'round';
  try { SCENES[id].bg(g, mulberry32(String(id).length * 101 + (+id || 7) * 977)); } catch (e) { console.warn('Kulisse', id, e); }
  return (KS_CACHE[id] = c);
}
let ksLast = null, ksFade = 0;
drawMenuBg = function () {
  const id = kSceneId();
  if (ksLast !== id) { ksFade = ksLast === null ? 1 : 0.35; ksLast = id; }
  ctx.drawImage(kStatic(id), 0, 0);
  const S = SCENES[id];
  if (S.fx && (GFX.quality ?? 2) > 0) { ctx.save(); try { S.fx(ctx, time); } catch (e) {} ctx.restore(); }
  drawHomeHero();
  if (ksFade < 1) { ksFade = Math.min(1, ksFade + 0.06); ctx.fillStyle = `rgba(0,0,0,${1 - ksFade})`; ctx.fillRect(0, 0, W, H); }
};
