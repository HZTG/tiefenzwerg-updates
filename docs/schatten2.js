/* Tiefenzwerg 8.3 – Schattenwelt II
   Flüssiger Schattenboden, eine fremde Dimension voller Augen, der neue Nachtschlund-Bosskampf
   (Auftauchen, Schattententakel, Seelenstrahl, Tintenregen, Hände, Sog, Phase 2 mit zerbrochener Maske),
   gruseligere Helfer, lebendige Schattenwelle, Schattengestalt als Rüstung und der Schemen mit Schattenschlund. */

const SW2 = { S: null, ink: null, net: null, net2: null, pInk: null, pNet: null, pNet2: null, vig: null, smoke: null,
  rip: [], bub: [], eyes: [], wisps: [], isl: [], tents: [], beams: [], drops: [], gaze: [], vort: null, title: null, death: null,
  flash: 0, lp: null, bossRip: 0, maw: null, pcd: 3, invT: 0 };
const SW2_DANGER = '255,70,170';
const sw2Ease = u => 1 - Math.pow(1 - clamp(u, 0, 1), 3);
function sw2Boss() { for (const e of enemies) if (e.type === 'nachtschlund' && e.hp > 0) return e; return null; }
function sw2BS(e) { return e && e.ph === 2 ? 2.3 : 2.15; }
function sw2Rise(e) { return e.ph === undefined ? 0 : e.intro > 0 ? sw2Ease(1 - e.intro / 2.8) : 1; }
function sw2SegD(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1; const u = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1); return Math.hypot(px - ax - dx * u, py - ay - dy * u); }
function sw2Turn(a, b, m) { const d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + clamp(d, -m, m); }
function sw2Rip(x, y, r0, r1, life, a) { if (SW2.rip.length > 46) SW2.rip.shift(); SW2.rip.push({ x, y, r0, r1, life, a: a == null ? 0.8 : a, t: 0 }); }
function sw2RayLen(x, y, a) {
  const c = Math.cos(a), s = Math.sin(a); let L = 2000;
  if (c > 0.001) L = Math.min(L, (R.x + R.w - x) / c); if (c < -0.001) L = Math.min(L, (R.x - x) / c);
  if (s > 0.001) L = Math.min(L, (R.y + R.h - y) / s); if (s < -0.001) L = Math.min(L, (R.y - y) / s);
  return Math.max(20, L + 10);
}

/* ---------- Kachelbare Texturen (einmalig erzeugt) ---------- */
function sw2Hash(x, y, s) { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function sw2Noise(x, y, per, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), m = a => ((a % per) + per) % per;
  const a = sw2Hash(m(xi), m(yi), s), b = sw2Hash(m(xi + 1), m(yi), s), c = sw2Hash(m(xi), m(yi + 1), s), d = sw2Hash(m(xi + 1), m(yi + 1), s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function sw2MakeInk() { // marmorierte Tinte mit leuchtenden Schlieren
  const N = 192, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N), D = im.data;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const wx = sw2Noise(x / N * 3, y / N * 3, 3, 7), wy = sw2Noise(x / N * 3 + 1, y / N * 3 + 2, 3, 9);
    let f = 0, amp = 0.5, fr = 3;
    for (let o = 0; o < 4; o++) { f += sw2Noise((x / N + wx * 0.33) * fr, (y / N + wy * 0.33) * fr, fr, o + 1) * amp; amp *= 0.5; fr *= 2; }
    const v = clamp((f - 0.28) / 0.45, 0, 1), vv = v * v;
    let r = 3 + 52 * vv, gg = 1 + 24 * vv, b = 8 + 92 * vv;
    for (const lv of [0.42, 0.56, 0.68]) { const k = 1 - Math.abs(f - lv) / 0.012; if (k > 0) { r += 110 * k; gg += 70 * k; b += 170 * k; } }
    const i = (y * N + x) * 4; D[i] = Math.min(255, r); D[i + 1] = Math.min(255, gg); D[i + 2] = Math.min(255, b); D[i + 3] = 235;
  }
  g.putImageData(im, 0, 0); return c;
}
function sw2MakeNet(seed, n, w) { // Lichtnetz wie auf Wasser (Voronoi-Kanten)
  const N = 160, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N), D = im.data;
  const rng = mulberry32(seed), P = []; for (let i = 0; i < n; i++) P.push([rng() * N, rng() * N]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let d1 = 1e9, d2 = 1e9;
    for (const [px, py] of P) for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) { const dx = x - px - ox * N, dy = y - py - oy * N, d = dx * dx + dy * dy; if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
    const e = Math.sqrt(d2) - Math.sqrt(d1), v = Math.max(0, 1 - e / w), i = (y * N + x) * 4;
    D[i] = 200; D[i + 1] = 160; D[i + 2] = 255; D[i + 3] = Math.round(v * v * 255);
  }
  g.putImageData(im, 0, 0); return c;
}
function sw2Tiles() {
  if (SW2.pInk) return;
  SW2.ink = sw2MakeInk(); SW2.net = sw2MakeNet(11, 12, 5); SW2.net2 = sw2MakeNet(29, 7, 4);
  SW2.pInk = ctx.createPattern(SW2.ink, 'repeat'); SW2.pNet = ctx.createPattern(SW2.net, 'repeat'); SW2.pNet2 = ctx.createPattern(SW2.net2, 'repeat');
  const v = document.createElement('canvas'); v.width = 270; v.height = 480; const vg = v.getContext('2d'), gr = vg.createRadialGradient(135, 240, 120, 135, 240, 320);
  gr.addColorStop(0, 'rgba(4,0,10,0)'); gr.addColorStop(0.7, 'rgba(4,0,10,.45)'); gr.addColorStop(1, 'rgba(2,0,6,.92)'); vg.fillStyle = gr; vg.fillRect(0, 0, 270, 480); SW2.vig = v;
  const s = document.createElement('canvas'); s.width = s.height = 64; const sg = s.getContext('2d'), sr = sg.createRadialGradient(32, 32, 0, 32, 32, 32);
  sr.addColorStop(0, 'rgba(14,4,26,.75)'); sr.addColorStop(1, 'rgba(14,4,26,0)'); sg.fillStyle = sr; sg.fillRect(0, 0, 64, 64); SW2.smoke = s;
}
setTimeout(() => { try { if (typeof ctx !== 'undefined') sw2Tiles(); } catch (err) { } }, 2500);

/* ---------- Welt-Zustand ---------- */
function sw2Reset() {
  for (const k of ['rip', 'bub', 'eyes', 'wisps', 'isl', 'tents', 'beams', 'drops', 'gaze']) SW2[k].length = 0;
  SW2.vort = null; SW2.title = null; SW2.death = null; SW2.flash = 0; SW2.lp = null;
  sw2MawEnd();
}
function sw2Init() {
  if (SW2.S === run.secret) return;
  sw2Reset(); SW2.S = run.secret; sw2Tiles();
  const rng = mulberry32(777 + (save.sdwRuns || 0) * 13); let tries = 0;
  while (SW2.isl.length < 5 && tries++ < 300) {
    const r = 22 + rng() * 16, x = R.x + 40 + rng() * (R.w - 80), y = R.y + 50 + rng() * (R.h - 100);
    if (Math.hypot(x - SDW_CX, (y - SDW_CY) * 1.25) < SDW_PR + 70) continue;
    if (Math.hypot(x - W / 2, y - (R.y + R.h - 80)) < 100) continue;
    if (SW2.isl.some(o => Math.hypot(o.x - x, o.y - y) < o.r + r + 60)) continue;
    SW2.isl.push(sw2MakeIsland(x, y, r, rng));
  }
  for (let i = 0; i < 11; i++) SW2.eyes.push({ x: R.x + 20 + rng() * (R.w - 40), y: R.y + 20 + rng() * (R.h - 40), s: 5 + rng() * 9, ph: rng() * TAU, per: 4 + rng() * 6 });
  for (let i = 0; i < 16; i++) SW2.wisps.push({ x: R.x + rng() * R.w, y: R.y + rng() * R.h, vx: (rng() - 0.5) * 18, vy: -4 - rng() * 10, s: 40 + rng() * 70, ph: rng() * TAU });
}
function sw2MakeIsland(x, y, r, rng) {
  const w = Math.ceil(r * 2 + 24), h = Math.ceil(r * 1.3 + 34), c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2;
  const g = c.getContext('2d'); g.scale(2, 2); g.translate(w / 2, h / 2 + 2); g.lineJoin = 'round';
  const P = []; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, k = 0.78 + rng() * 0.26; P.push([Math.cos(a) * r * k, Math.sin(a) * r * 0.55 * k]); }
  const path = dy => { g.beginPath(); P.forEach(([a, b], i) => i ? g.lineTo(a, b + dy) : g.moveTo(a, b + dy)); g.closePath(); };
  path(7); g.fillStyle = '#0e0a14'; g.fill(); g.strokeStyle = '#000'; g.lineWidth = 1.4; g.stroke();
  for (let i = 0; i < 6; i++) { const x0 = (rng() - 0.5) * r * 1.5; g.strokeStyle = 'rgba(0,0,0,.8)'; g.lineWidth = 2; ln(g, x0, r * 0.3, x0 + (rng() - 0.5) * 3, r * 0.3 + 8 + rng() * 6); }
  path(0); const gr = g.createLinearGradient(0, -r * 0.6, 0, r * 0.6); gr.addColorStop(0, '#3e3450'); gr.addColorStop(1, '#1c1626'); g.fillStyle = gr; g.fill(); g.strokeStyle = '#06040a'; g.lineWidth = 1.4; g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1; for (let i = 0; i < 4; i++) { let a = (rng() - 0.5) * r, b = (rng() - 0.5) * r * 0.5; g.beginPath(); g.moveTo(a, b); for (let j = 0; j < 3; j++) { a += (rng() - 0.5) * 12; b += (rng() - 0.5) * 6; g.lineTo(a, b); } g.stroke(); }
  for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(154,106,255,${0.25 + rng() * 0.4})`; circ(g, (rng() - 0.5) * r * 1.4, (rng() - 0.5) * r * 0.6, 0.7 + rng() * 1.1); }
  if (rng() < 0.6) { const a = (rng() - 0.5) * r * 0.8, b = (rng() - 0.3) * r * 0.25; g.fillStyle = '#a49c90'; g.beginPath(); g.arc(a, b, 4, 0, TAU); g.fill(); g.fillRect(a - 2.4, b + 2.5, 4.8, 2.6); g.fillStyle = '#16121e'; circ(g, a - 1.5, b - 0.4, 1.1); circ(g, a + 1.5, b - 0.4, 1.1); }
  const cand = []; const nc = 1 + Math.floor(rng() * 3);
  for (let i = 0; i < nc; i++) { const cx = (i - (nc - 1) / 2) * 7 + (rng() - 0.5) * 4, cy = -r * 0.12 + (rng() - 0.5) * 6, ch = 6 + rng() * 6;
    g.fillStyle = '#e6dcc6'; g.fillRect(cx - 1.6, cy - ch, 3.2, ch); g.strokeStyle = '#3a3020'; g.lineWidth = 0.6; g.strokeRect(cx - 1.6, cy - ch, 3.2, ch);
    g.fillStyle = 'rgba(230,220,198,.9)'; g.beginPath(); g.ellipse(cx, cy, 3, 1.2, 0, 0, TAU); g.fill(); cand.push([cx, cy - ch]); }
  return { x, y, r, w, h, cv: c, cand, ph: rng() * TAU };
}

/* ---------- Flüssiger Schattenboden ---------- */
function sw2Layer(pat, sc, ox, oy, amp, freq, spd, alpha, comp, n) {
  const g = ctx; g.save(); g.globalAlpha = alpha; if (comp) g.globalCompositeOperation = comp; g.fillStyle = pat;
  const h = R.h / n;
  for (let i = 0; i < n; i++) {
    const y0 = R.y + i * h, dx = n > 1 ? Math.sin(y0 * freq + time * spd) * amp : 0;
    g.save(); g.translate(ox + dx, oy); g.scale(sc, sc);
    g.fillRect((R.x - ox - dx) / sc - 1, (y0 - oy) / sc, R.w / sc + 2, (h + 0.8) / sc);
    g.restore();
  }
  g.restore();
}
function sw2Liquid() {
  const g = ctx, t = time, q = GFX.quality >= 2, ns = q ? 40 : 1, B = sw2Boss(), ph2 = B && B.ph === 2;
  g.save(); g.beginPath(); g.rect(R.x, R.y, R.w, R.h); g.clip();
  const s1 = 2.4 * 192, s2 = 1.7 * 160, s3 = 2.6 * 160;
  sw2Layer(SW2.pInk, 2.4, (t * 9) % s1, (t * 5) % s1, 7, 0.02, 0.9, 0.92, null, ns);
  g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 3; k++) { const x = W / 2 + Math.sin(t * 0.13 + k * 2.1) * 180, y = R.y + R.h * (0.2 + k * 0.3) + Math.cos(t * 0.11 + k) * 90;
    g.globalAlpha = 0.16 + Math.sin(t * 0.5 + k) * 0.06; g.drawImage(glowSpr(ph2 && k === 1 ? '#a0206a' : '#4a2488'), x - 180, y - 110, 360, 220); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  sw2Layer(SW2.pNet, 1.7, -(t * 13) % s2, (t * 7) % s2, 6, 0.031, 1.4, 0.24 + Math.sin(t * 0.7) * 0.06, 'lighter', ns);
  if (q) sw2Layer(SW2.pNet2, 2.6, (t * 9) % s3, -(t * 10) % s3, 5, 0.024, -1.1, 0.16, 'lighter', ns);
  if (ph2) { g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(120,10,60,${0.08 + Math.sin(t * 2) * 0.03})`; g.fillRect(R.x, R.y, R.w, R.h); }
  g.restore();
  // Rand: Tinte schwappt gegen die Wände
  g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${SDW_RGB},${0.28 + Math.sin(t * 1.4) * 0.08})`; g.lineWidth = 1.6; g.beginPath();
  const edge = (x0, y0, x1, y1, ph) => { const n = 26; for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, w = Math.sin(u * 22 + t * 2.2 + ph) * 2.4 + Math.sin(u * 9 - t * 1.3) * 1.6; const nx = y0 === y1 ? 0 : (x0 < W / 2 ? 1 : -1), ny = y0 === y1 ? (y0 < H / 2 ? 1 : -1) : 0; i ? g.lineTo(x + nx * (4 + w), y + ny * (4 + w)) : g.moveTo(x + nx * (4 + w), y + ny * (4 + w)); } };
  edge(R.x, R.y, R.x + R.w, R.y, 0); edge(R.x + R.w, R.y, R.x + R.w, R.y + R.h, 1); edge(R.x + R.w, R.y + R.h, R.x, R.y + R.h, 2); edge(R.x, R.y + R.h, R.x, R.y, 3);
  g.stroke(); g.restore();
}
function sw2FloorRips() {
  const g = ctx; g.save(); g.globalCompositeOperation = 'lighter';
  for (const r of SW2.rip) {
    const k = r.t / r.life, rad = r.r0 + (r.r1 - r.r0) * Math.sqrt(k), a = (1 - k) * r.a;
    g.strokeStyle = `rgba(190,150,255,${a * 0.55})`; g.lineWidth = 0.6 + 1.6 * (1 - k); g.beginPath(); g.ellipse(r.x, r.y, rad, rad * 0.42, 0, 0, TAU); g.stroke();
    if (rad > 18) { g.strokeStyle = `rgba(${SDW_RGB},${a * 0.35})`; g.beginPath(); g.ellipse(r.x, r.y, rad * 0.62, rad * 0.26, 0, 0, TAU); g.stroke(); }
  }
  g.restore();
  for (const b of SW2.bub) {
    const k = b.t / b.life, s = b.s * Math.min(1, k * 1.6);
    g.fillStyle = 'rgba(3,0,8,.9)'; g.beginPath(); g.ellipse(b.x, b.y, s, s * 0.75, 0, Math.PI, 0); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(200,170,255,${0.55 * (1 - k * 0.5)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(b.x, b.y, s, s * 0.75, 0, Math.PI * 1.1, Math.PI * 1.55); g.stroke();
    g.strokeStyle = `rgba(${SDW_RGB},.45)`; g.beginPath(); g.ellipse(b.x, b.y, s * 1.2, s * 0.35, 0, 0, TAU); g.stroke(); g.restore();
  }
}
function sw2Sigil() {
  const g = ctx, cx = SDW_CX, cy = SDW_CY, t = time, B = sw2Boss(), open = B ? sw2Rise(B) : 0, pul = 0.5 + Math.sin(t * 1.6) * 0.3;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  g.strokeStyle = `rgba(${SDW_RGB},${0.3 + pul * 0.2})`; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, cy, SDW_PR, SDW_PR * 0.72, 0, 0, TAU); g.stroke();
  g.setLineDash([10, 8]); g.lineDashOffset = -t * 12; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, cy, SDW_PR - 14, SDW_PR * 0.72 - 10, 0, 0, TAU); g.stroke(); g.setLineDash([]);
  for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + t * 0.05, x = cx + Math.cos(a) * (SDW_PR - 7), y = cy + Math.sin(a) * (SDW_PR * 0.72 - 5);
    g.fillStyle = `rgba(${SDW_RGB},${0.35 + pul * 0.25})`; g.beginPath(); g.arc(x, y, 6, -1.9, 1.9); g.arc(x + 2.8, y, 4.6, 1.75, -1.75, true); g.closePath(); g.fill(); }
  // geschlossenes Auge im Siegel – es öffnet sich, wenn der Nachtschlund kommt
  const o = open * (0.8 + Math.sin(t * 3) * 0.1);
  g.strokeStyle = `rgba(${B ? '255,110,210' : SDW_RGB},${0.45 + pul * 0.2})`; g.lineWidth = 1.8;
  g.beginPath(); g.moveTo(cx - 44, cy); g.quadraticCurveTo(cx, cy - 6 - 26 * o, cx + 44, cy); g.quadraticCurveTo(cx, cy + 6 + 26 * o, cx - 44, cy); g.stroke();
  if (o > 0.05) { g.globalAlpha = o; g.drawImage(glowSpr('#ff4ab8'), cx - 24, cy - 22, 48, 44); g.fillStyle = '#05000a'; g.beginPath(); g.ellipse(cx, cy, 2.5, 14 * o, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
  else for (let k = -3; k <= 3; k++) ln(g, cx + k * 8, cy + 8 - Math.abs(k) * 1.4, cx + k * 9.5, cy + 14 - Math.abs(k) * 1.2);
  g.restore();
}
function sw2FloorTop() { // schwebende Felsinseln + Tentakel-Löcher
  const g = ctx, t = time;
  for (const I of SW2.isl) {
    const bob = Math.sin(t * 0.9 + I.ph) * 1.8;
    g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(I.x, I.y + 10, I.r * 1.05, I.r * 0.42, 0, 0, TAU); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${SDW_RGB},${0.25 + Math.sin(t * 2 + I.ph) * 0.1})`; g.lineWidth = 1.2;
    const rr_ = I.r * (1.1 + ((t * 0.4 + I.ph) % 1) * 0.35); g.globalAlpha = 1 - ((t * 0.4 + I.ph) % 1); g.beginPath(); g.ellipse(I.x, I.y + 8, rr_, rr_ * 0.42, 0, 0, TAU); g.stroke(); g.restore();
    g.drawImage(I.cv, I.x - I.w / 2, I.y - I.h / 2 - 2 + bob, I.w, I.h);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const [cx, cy] of I.cand) { const x = I.x + cx, y = I.y + cy + bob, fl = Math.sin(t * 13 + cx) * 0.6;
      g.drawImage(glowSpr('#ffb870'), x - 12, y - 14, 24, 24); g.fillStyle = '#fff0b8'; g.beginPath(); g.moveTo(x, y - 6 - fl); g.quadraticCurveTo(x + 2, y - 2, x, y); g.quadraticCurveTo(x - 2, y - 2, x, y - 6 - fl); g.fill(); }
    g.restore();
  }
  for (const T of SW2.tents) if (T.t > 0) {
    const f = T.t < 0.25 ? T.t / 0.25 : T.Ls != null && T.Ls < 1 ? T.Ls : 1, w = 22 * f;
    g.fillStyle = 'rgba(2,0,6,.9)'; g.beginPath(); g.ellipse(T.x, T.y, w, w * 0.42, 0, 0, TAU); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${SW2_DANGER},${0.5 * f})`; g.lineWidth = 1.5; g.stroke(); g.restore();
  }
}

/* ---------- Schattententakel ---------- */
function sw2TentDraw(g, P, w0, fl, hot) {
  const n = P.length; if (n < 2) return;
  const L = [], Rr = [];
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const w = w0 * (1 - i / (n - 1)) * 0.94 + w0 * 0.06;
    L.push([P[i][0] + nx * w, P[i][1] + ny * w]); Rr.push([P[i][0] - nx * w, P[i][1] - ny * w, nx, ny, w]);
  }
  g.beginPath(); g.moveTo(L[0][0], L[0][1]); for (let i = 1; i < n; i++) g.lineTo(L[i][0], L[i][1]);
  for (let i = n - 1; i >= 0; i--) g.lineTo(Rr[i][0], Rr[i][1]); g.closePath();
  g.fillStyle = fl ? '#fff' : '#0d0818'; g.fill(); g.strokeStyle = '#000'; g.lineWidth = Math.max(1, w0 * 0.12); g.stroke();
  g.save(); g.globalCompositeOperation = 'lighter';
  g.strokeStyle = `rgba(${SDW_RGB},${hot ? 0.8 : 0.5})`; g.lineWidth = Math.max(0.8, w0 * 0.16);
  g.beginPath(); for (let i = 0; i < n - 1; i++) { const x = P[i][0] + (L[i][0] - P[i][0]) * 0.55, y = P[i][1] + (L[i][1] - P[i][1]) * 0.55; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.strokeStyle = `rgba(255,90,200,${0.22 + (hot ? 0.35 : 0) + Math.sin(time * 6) * 0.1})`; g.lineWidth = Math.max(0.6, w0 * 0.1);
  g.beginPath(); for (let i = 0; i < n - 1; i++) i ? g.lineTo(P[i][0], P[i][1]) : g.moveTo(P[i][0], P[i][1]); g.stroke();
  g.restore();
  for (let i = 2; i < n - 2; i += 2) { const r = Rr[i], s = r[4] * 0.36; if (s < 0.6) continue;
    const x = r[0] + r[2] * s * 1.2, y = r[1] + r[3] * s * 1.2, an = Math.atan2(r[3], r[2]);
    g.fillStyle = fl ? '#fff' : '#cdbfe6'; g.beginPath(); g.ellipse(x, y, s, s * 0.7, an, 0, TAU); g.fill(); g.fillStyle = '#2a1a3a'; g.beginPath(); g.ellipse(x, y, s * 0.45, s * 0.3, an, 0, TAU); g.fill(); }
  g.save(); g.globalCompositeOperation = 'lighter'; const tp = P[n - 1], gs = 8 + w0; g.drawImage(glowSpr(hot ? '#ff6ad8' : SDW_COL), tp[0] - gs, tp[1] - gs, gs * 2, gs * 2); g.restore();
}
function sw2TentPts(T) {
  const P = [], n = 16, ux = Math.cos(T.a), uy = Math.sin(T.a), px = -uy, py = ux, L = T.L * (T.Ls == null ? 1 : T.Ls);
  for (let i = 0; i <= n; i++) {
    const s = i / n, curl = s > 0.65 ? (s - 0.65) / 0.35 : 0;
    const rx = T.x + Math.sin(s * 4 + time * 3 + T.seed) * 11 * s + ux * curl * curl * 22, ry = T.y - s * T.h + curl * curl * 18;
    const wig = Math.sin(s * 9 - time * 8 + T.seed) * 8 * s;
    const lx = T.x + ux * L * s + px * wig, ly = T.y + uy * L * s + py * wig;
    P.push([rx + (lx - rx) * T.k, ry + (ly - ry) * T.k]);
  }
  return P;
}
function sw2Tentacle(e, i, n, rage) {
  const a0 = (e.tA = (e.tA || 0) + 2.1), ang = a0 + i * TAU / n + rand(-0.3, 0.3), dd = rand(165, 215);
  const bx = clamp(p.x + Math.cos(ang) * dd, R.x + 24, R.x + R.w - 24), by = clamp(p.y + Math.sin(ang) * dd * 0.85, R.y + 30, R.y + R.h - 20);
  const tx = p.x + (i ? rand(-50, 50) : 0), ty = p.y + (i ? rand(-40, 40) : 0), a = Math.atan2(ty - by, tx - bx), L = Math.min(340, Math.hypot(tx - bx, ty - by) + 90);
  SW2.tents.push({ x: bx, y: by, a, L, t: -i * 0.2, W: rage ? 0.8 : 0.98, k: 0, h: 0, Ls: 1, hit: false, dmg: e.dmg * 1.15, seed: rand(0, 99), lie: 0.75, cd: 0 });
}
function sw2TentUpdate(dt) {
  for (let i = SW2.tents.length - 1; i >= 0; i--) {
    const T = SW2.tents[i]; T.t += dt; if (T.t < 0) continue;
    const W1 = T.W, W2 = W1 + 0.13, W3 = W2 + T.lie, W4 = W3 + 0.42;
    if (!T.out) { T.out = true; sw2Rip(T.x, T.y, 6, 55, 0.7, 1); spark(T.x, T.y, '#1a0e2a', 8, 140, 3, 0.5); }
    if (T.t < W1) { T.h = 135 * sw2Ease(Math.min(1, T.t / W1 * 1.3)); T.k = 0; }
    else if (T.t < W2) { const u = (T.t - W1) / 0.13; T.k = u * u; }
    else if (T.t < W3) {
      T.k = 1;
      const ex = T.x + Math.cos(T.a) * T.L, ey = T.y + Math.sin(T.a) * T.L, d = sw2SegD(p.x, p.y, T.x, T.y, ex, ey);
      if (!T.hit) {
        T.hit = true; if (d < 20 + p.r * 0.5) hurtPlayer(T.dmg);
        shake = Math.max(shake, 7); sfx('boom');
        for (let s = 0.2; s <= 1; s += 0.2) { sw2Rip(T.x + Math.cos(T.a) * T.L * s, T.y + Math.sin(T.a) * T.L * s, 6, 46, 0.6, 1); spark(T.x + Math.cos(T.a) * T.L * s, T.y + Math.sin(T.a) * T.L * s, s > 0.5 ? SDW_COL : '#12081e', 4, 150, 3, 0.4); }
      } else if (d < 14 + p.r * 0.5 && (T.cd -= dt) <= 0) { T.cd = 0.5; hurtPlayer(T.dmg * 0.45); }
    }
    else if (T.t < W4) { T.k = 1; T.Ls = 1 - (T.t - W3) / 0.42; }
    else { SW2.tents.splice(i, 1); continue; }
    T.pts = sw2TentPts(T);
  }
}
function sw2DrawTents() {
  const g = ctx;
  for (const T of SW2.tents) {
    if (T.t < 0) continue;
    if (T.k < 1 && T.t < T.W + 0.13) { // Warnstreifen am Boden
      const u = clamp(T.t / T.W, 0, 1), ux = Math.cos(T.a), uy = Math.sin(T.a);
      g.save(); g.translate(T.x, T.y); g.rotate(T.a);
      g.fillStyle = `rgba(${SW2_DANGER},${0.1 + u * 0.16})`; rr(g, 0, -18, T.L, 36, 16); g.fill();
      g.fillStyle = `rgba(${SW2_DANGER},${0.18 + u * 0.22})`; rr(g, 0, -18, T.L * u, 36, 16); g.fill();
      g.strokeStyle = `rgba(${SW2_DANGER},${0.55 + Math.sin(time * 30) * 0.3})`; g.lineWidth = 2; rr(g, 0, -18, T.L, 36, 16); g.stroke();
      g.restore(); void ux; void uy;
    }
    if (T.pts) sw2TentDraw(g, T.pts, 13, false, T.k > 0 && T.k < 1);
  }
}

/* ---------- Seelenstrahl, Tintenregen, Augen der Dunkelheit, Sog ---------- */
function sw2BeamOrigin(b) { const e = b.src, S = sw2BS(e); return [e.x, e.y - 14 * S]; }
function sw2BeamUpdate(dt) {
  for (let i = SW2.beams.length - 1; i >= 0; i--) {
    const b = SW2.beams[i], e = b.src; b.t += dt;
    if (!e || e.hp <= 0 || e.trans > 0 || b.t > b.ch + b.dur) { SW2.beams.splice(i, 1); continue; }
    const [ox, oy] = sw2BeamOrigin(b); b.x = ox; b.y = oy;
    const tg = Math.atan2(p.y - oy, p.x - ox);
    if (b.t < b.ch) b.a = sw2Turn(b.a, tg, dt * 2.4);
    else {
      if (!b.fired) { b.fired = true; sfx('boom'); shake = Math.max(shake, 9); SW2.flash = Math.max(SW2.flash, 0.18); }
      b.a = sw2Turn(b.a, tg, dt * b.spd); shake = Math.max(shake, 2);
      b.tick -= dt;
      if (b.tick <= 0) { b.tick = 0.12;
        for (const a of b.two ? [b.a, b.a + Math.PI] : [b.a]) { const dx = p.x - ox, dy = p.y - oy, al = dx * Math.cos(a) + dy * Math.sin(a), pe = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)); if (al > 0 && pe < 19 + p.r * 0.5) hurtPlayer(b.dmg); } }
      for (const a of b.two ? [b.a, b.a + Math.PI] : [b.a]) { const L = sw2RayLen(ox, oy, a); if (Math.random() < dt * 20) { sw2Rip(ox + Math.cos(a) * L, oy + Math.sin(a) * L, 4, 40, 0.5, 1); spark(ox + Math.cos(a) * L, oy + Math.sin(a) * L, '#ffd0f4', 3, 200, 2.5, 0.3); } }
    }
  }
}
function sw2DrawBeams() {
  const g = ctx;
  for (const b of SW2.beams) {
    if (b.x == null) continue;
    const ox = b.x, oy = b.y;
    g.save(); g.globalCompositeOperation = 'lighter';
    if (b.t < b.ch) { // Aufladen: Seelen werden in den Schlund gesogen, Ziellinie flackert
      const u = b.t / b.ch;
      for (const a of b.two ? [b.a, b.a + Math.PI] : [b.a]) { const L = sw2RayLen(ox, oy, a);
        g.strokeStyle = `rgba(${SW2_DANGER},${0.25 + u * 0.5 + Math.sin(time * 40) * 0.15})`; g.lineWidth = 2 + u * 3; g.setLineDash([14, 10]); g.lineDashOffset = -time * 80;
        ln(g, ox, oy, ox + Math.cos(a) * L, oy + Math.sin(a) * L); g.setLineDash([]); }
      for (let k = 0; k < 14; k++) { const q = (time * 1.4 + k / 14) % 1, a = k * 2.39 + time * 0.3, r = (1 - q) * 120; g.fillStyle = `rgba(230,200,255,${q})`; circ(g, ox + Math.cos(a) * r, oy + Math.sin(a) * r * 0.8, 1.2 + q * 1.6); }
      const s = 20 + u * 60; g.drawImage(glowSpr('#ff4ab8'), ox - s, oy - s, s * 2, s * 2);
    } else {
      const u = b.t - b.ch, f = Math.min(1, u * 6) * Math.min(1, (b.dur - u) * 4);
      for (const a of b.two ? [b.a, b.a + Math.PI] : [b.a]) {
        const L = sw2RayLen(ox, oy, a);
        g.save(); g.translate(ox, oy); g.rotate(a);
        const wob = Math.sin(time * 40) * 3;
        const gr = g.createLinearGradient(0, -52, 0, 52); gr.addColorStop(0, 'rgba(160,40,200,0)'); gr.addColorStop(0.5, `rgba(200,80,255,${0.45 * f})`); gr.addColorStop(1, 'rgba(160,40,200,0)');
        g.fillStyle = gr; g.fillRect(0, -52 - wob, L, 104 + wob * 2);
        g.fillStyle = `rgba(255,110,220,${0.55 * f})`; g.beginPath(); g.moveTo(0, -17);
        for (let x = 0; x <= L; x += 20) g.lineTo(x, -18 - Math.sin(x * 0.05 - time * 30) * 5); for (let x = Math.floor(L / 20) * 20; x >= 0; x -= 20) g.lineTo(x, 18 + Math.sin(x * 0.06 - time * 26) * 5); g.closePath(); g.fill();
        g.fillStyle = `rgba(255,245,255,${0.95 * f})`; g.fillRect(0, -6.5, L, 13);
        for (let k = 0; k < 7; k++) { const x = ((time * 700 + k * L / 7) % L); g.strokeStyle = `rgba(255,220,255,${0.5 * f})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, 0, 5, 20, 0, 0, TAU); g.stroke(); }
        g.drawImage(glowSpr('#ffffff'), L - 40, -40, 80, 80); g.drawImage(glowSpr('#ff6ad8'), -50, -50, 100, 100);
        g.restore();
      }
    }
    g.restore();
  }
}
function sw2DropUpdate(dt) {
  for (let i = SW2.drops.length - 1; i >= 0; i--) {
    const d = SW2.drops[i]; d.t += dt;
    if (d.t >= d.T && !d.hit) { d.hit = true; if (Math.hypot(p.x - d.x, p.y - d.y) < 32 + p.r * 0.4) hurtPlayer(d.dmg); sw2Rip(d.x, d.y, 8, 64, 0.65, 1); spark(d.x, d.y, '#14081e', 8, 170, 3, 0.45); spark(d.x, d.y, SDW_COL, 5, 140, 2, 0.35); if (Math.random() < 0.35) sfx('hit'); }
    if (d.t > d.T + 0.4) SW2.drops.splice(i, 1);
  }
}
function sw2DrawDrops() {
  const g = ctx;
  for (const d of SW2.drops) {
    const k = d.t / d.T;
    if (k < 1) {
      g.fillStyle = `rgba(${SW2_DANGER},${0.08 + k * 0.16})`; g.beginPath(); g.ellipse(d.x, d.y, 32, 14, 0, 0, TAU); g.fill();
      g.fillStyle = `rgba(${SW2_DANGER},${0.15 + k * 0.25})`; g.beginPath(); g.ellipse(d.x, d.y, 32 * k, 14 * k, 0, 0, TAU); g.fill();
      g.strokeStyle = `rgba(${SW2_DANGER},${0.5 + Math.sin(time * 30) * 0.25})`; g.lineWidth = 1.8; g.beginPath(); g.ellipse(d.x, d.y, 32, 14, 0, 0, TAU); g.stroke();
      const hgt = 380 * (1 - k * k), y = d.y - hgt, s = 6 + k * 4;
      g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(d.x, d.y, s * k * 1.4, s * k * 0.5, 0, 0, TAU); g.fill();
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${SDW_RGB},.45)`; g.lineWidth = s * 0.7; ln(g, d.x, y - 30 - k * 30, d.x, y - 4); g.drawImage(glowSpr(SDW_COL), d.x - s * 2.4, y - s * 2.4, s * 4.8, s * 4.8); g.restore();
      g.fillStyle = '#07020e'; g.beginPath(); g.moveTo(d.x, y - s * 2.2); g.quadraticCurveTo(d.x + s, y - s * 0.2, d.x, y + s); g.quadraticCurveTo(d.x - s, y - s * 0.2, d.x, y - s * 2.2); g.fill();
      g.strokeStyle = '#c8a8ff'; g.lineWidth = 1; g.stroke(); g.fillStyle = '#e8dcff'; circ(g, d.x - s * 0.3, y - s * 0.3, s * 0.22);
    } else {
      const u = (d.t - d.T) / 0.4;
      for (let j = 0; j < 7; j++) { const a = -Math.PI / 2 + (j - 3) * 0.42, r = 10 + u * 34, x = d.x + Math.cos(a) * r, y = d.y - Math.sin(u * Math.PI) * (16 + (j % 3) * 8) + Math.sin(a) * r * 0.3;
        g.fillStyle = `rgba(10,4,20,${1 - u})`; circ(g, x, y, 3 * (1 - u) + 1); g.fillStyle = `rgba(${SDW_RGB},${0.8 * (1 - u)})`; circ(g, x - 0.8, y - 0.8, 1); }
    }
  }
}
function sw2Eye(g, x, y, s, o, tx, ty, col, a) {
  if (o < 0.05 || a < 0.02) return;
  g.save(); g.translate(x, y); g.globalAlpha *= a;
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.55 * o; g.drawImage(glowSpr(col), -s * 2.4, -s * 1.8, s * 4.8, s * 3.6); g.restore();
  g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.8 * o, s, 0); g.quadraticCurveTo(0, s * 0.8 * o, -s, 0); g.closePath();
  g.save(); g.clip();
  const sc = g.createRadialGradient(0, 0, 0, 0, 0, s); sc.addColorStop(0, '#f6eeff'); sc.addColorStop(1, '#9a80c0'); g.fillStyle = sc; g.fillRect(-s, -s, s * 2, s * 2);
  g.strokeStyle = 'rgba(200,40,120,.55)'; g.lineWidth = Math.max(0.5, s * 0.06); for (const v of [-0.8, 0.75]) { g.beginPath(); g.moveTo(v * s, 0); g.quadraticCurveTo(v * s * 0.6, s * 0.2, v * s * 0.4, -s * 0.15); g.stroke(); }
  const dx = tx - x, dy = ty - y, dl = Math.hypot(dx, dy) || 1, ix = dx / dl * s * 0.35, iy = dy / dl * s * 0.22;
  const ig = g.createRadialGradient(ix, iy, 0, ix, iy, s * 0.48); ig.addColorStop(0, col); ig.addColorStop(1, '#2a0630'); g.fillStyle = ig; circ(g, ix, iy, s * 0.46);
  g.fillStyle = '#000'; g.beginPath(); g.ellipse(ix, iy, s * 0.09, s * 0.36, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,.85)'; circ(g, ix - s * 0.16, iy - s * 0.14, s * 0.09);
  g.restore();
  g.strokeStyle = '#000'; g.lineWidth = Math.max(1, s * 0.12); g.stroke();
  g.restore();
}
function sw2DrawVoid() {
  const g = ctx, S = run.secret, B = sw2Boss(), ph2 = B && B.ph === 2, boost = S.darkT > 0 ? 1 : 0;
  // treibende Schattenschleier
  for (const w of SW2.wisps) { g.globalAlpha = 0.5 + Math.sin(time + w.ph) * 0.2; g.drawImage(SW2.smoke, w.x - w.s, w.y - w.s * 0.6, w.s * 2, w.s * 1.2); }
  g.globalAlpha = 1;
  // Augen in der Dunkelheit
  for (const E of SW2.eyes) {
    let o = clamp((Math.sin(time * TAU / E.per + E.ph) - 0.25) * 2.2, 0, 1); if (boost || ph2) o = Math.max(o, 0.55 + Math.sin(time * 2 + E.ph) * 0.2);
    const d = Math.hypot(E.x - p.x, E.y - p.y), a = clamp((d - 160) / 90, 0, 1);
    sw2Eye(g, E.x, E.y, E.s * (boost ? 1.5 : ph2 ? 1.25 : 1), o, p.x, p.y, ph2 ? '#ff3a7a' : '#c05aff', a);
  }
  for (const Z of SW2.gaze) { const k = Z.t; const o = k < 0.5 ? k / 0.5 : k > Z.at + 0.4 ? clamp(1 - (k - Z.at - 0.4) / 0.4, 0, 1) : 1;
    sw2Eye(g, Z.x, Z.y, 22, o, p.x, p.y, '#ff3a9a', 1);
    if (k < Z.at) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${SW2_DANGER},${0.3 * o})`; g.lineWidth = 1.5; g.setLineDash([6, 8]); ln(g, Z.x, Z.y, p.x, p.y); g.setLineDash([]); g.restore(); } }
}
function sw2DrawVortex() {
  const V = SW2.vort; if (!V) return;
  const g = ctx, e = V.src, x = e ? e.x : V.x, y = e ? e.y + 10 : V.y, f = Math.min(1, V.t * 3) * Math.min(1, (V.T - V.t) * 3);
  g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.scale(1, 0.5);
  for (let k = 0; k < 6; k++) { g.strokeStyle = `rgba(${k % 2 ? SDW_RGB : '255,110,210'},${0.35 * f})`; g.lineWidth = 3; g.beginPath();
    for (let s = 0; s <= 1; s += 0.05) { const a = k * TAU / 6 - time * 3 + s * 5, r = 30 + s * 240; s ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); }
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 20; k++) { const q = (time * 0.9 + k / 20) % 1, a = k * 2.4 - time * 2 - q * 3, r = (1 - q) * 260; g.fillStyle = `rgba(220,190,255,${q * f})`; circ(g, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.5, 1.4); }
  g.restore();
}
function sw2DrawTitle() {
  const T = SW2.title; if (!T) return;
  const k = T.t / T.T, a = clamp(k < 0.12 ? k / 0.12 : k > 0.78 ? (1 - k) / 0.22 : 1, 0, 1), y = SDW_CY + 175;
  const g = ctx; g.save(); g.globalAlpha = a; g.textAlign = 'center';
  const bg = g.createLinearGradient(0, 0, W, 0); bg.addColorStop(0, 'rgba(0,0,0,0)'); bg.addColorStop(0.5, 'rgba(0,0,0,.65)'); bg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = bg; g.fillRect(0, y - 44, W, 76);
  const sp = 1 + (1 - Math.min(1, k * 4)) * 0.25;
  g.save(); g.translate(W / 2, y); g.scale(sp, sp);
  g.font = '900 31px system-ui, sans-serif'; g.shadowColor = T.col || SDW_COL; g.shadowBlur = 20; g.fillStyle = '#f2eaff'; g.fillText(T.a, 0, 0); g.shadowBlur = 0;
  g.restore();
  g.font = '700 13px system-ui, sans-serif'; g.fillStyle = T.col || '#c8a8ff'; g.fillText(T.b, W / 2, y + 22);
  g.strokeStyle = T.col || '#c8a8ff'; g.lineWidth = 1; ln(g, W / 2 - 170, y + 17, W / 2 - 110 - T.b.length * 2, y + 17); ln(g, W / 2 + 110 + T.b.length * 2, y + 17, W / 2 + 170, y + 17);
  g.restore();
}
function sw2DrawDeath() {
  const D = SW2.death; if (!D) return;
  const g = ctx, u = D.t / 2.2;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 4; k++) { const q = clamp(u * 1.6 - k * 0.15, 0, 1); if (q <= 0 || q >= 1) continue; g.strokeStyle = `rgba(${k % 2 ? '255,110,210' : SDW_RGB},${1 - q})`; g.lineWidth = 6 * (1 - q) + 1; g.beginPath(); g.ellipse(D.x, D.y, q * 420, q * 260, 0, 0, TAU); g.stroke(); }
  if (u < 0.5) { const s = (1 - u * 2) * 220; g.globalAlpha = 1 - u * 2; g.drawImage(glowSpr('#ffffff'), D.x - s, D.y - s, s * 2, s * 2); }
  for (let k = 0; k < 18; k++) { const a = k * TAU / 18 + k, r = u * (180 + (k % 5) * 30); g.globalAlpha = Math.max(0, 1 - u); g.fillStyle = k % 3 ? '#c8a8ff' : '#ffffff'; circ(g, D.x + Math.cos(a) * r, D.y + Math.sin(a) * r * 0.7 - u * 30, 2.4); }
  g.restore();
}
function sw2DrawBossGlow() {
  const B = sw2Boss(); if (!B) return;
  const g = ctx, S = sw2BS(B), rise = sw2Rise(B), oy = (1 - rise) * 95, hot = B.state === 'cast' || SW2.beams.length, col = B.ph === 2 ? '#ff3a7a' : hot ? '#ffffff' : SDW_COL;
  if (rise < 0.25) return;
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, rise);
  const P = B.ph === 2 ? [[-6, -45.4, 7]] : [[-6, -45.4, 7], [6, -45.4, 7], [0, -49.7, 5]];
  for (const [lx, ly, s] of P) { const x = B.x + lx * S, y = B.y + (ly + oy) * S; g.drawImage(glowSpr(col), x - s * 2, y - s * 2, s * 4, s * 4); }
  if (B.ph === 2) { const x = B.x + 5.5 * S, y = B.y + (-44 + oy) * S, s = 26 + Math.sin(time * 5) * 4; g.drawImage(glowSpr('#ff3a7a'), x - s, y - s, s * 2, s * 2); }
  const core = 18 + Math.sin(time * 4) * 5; g.globalAlpha = 0.7 * Math.min(1, rise); g.drawImage(glowSpr(B.ph === 2 ? '#ff3a7a' : '#d05aff'), B.x - core, B.y + (-16 + oy) * S - core, core * 2, core * 2);
  g.restore();
}
function sw2PostDark() {
  const g = ctx, S = run.secret;
  g.save();
  if (SW2.vig) { const B = sw2Boss(); g.globalAlpha = 0.75 + (S.darkT > 0 ? 0.25 : 0); g.drawImage(SW2.vig, 0, 0, W, H); g.globalAlpha = 1;
    if (B && B.ph === 2) { g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(110,0,40,${0.1 + Math.sin(time * 2.2) * 0.04})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; } }
  if (shake > 0) g.translate(rand(-shake, shake) * 0.6, rand(-shake, shake) * 0.6);
  sw2DrawVoid();
  sw2DrawVortex();
  // Hände: Warnkreise
  for (const h of S.hands) if (h.t < 1.05 && h.dmg) { const k = h.t / 1.05;
    g.fillStyle = `rgba(${SW2_DANGER},${0.1 + k * 0.18})`; circ(g, h.x, h.y, 40 * k); g.strokeStyle = `rgba(${SW2_DANGER},${0.5 + Math.sin(time * 30) * 0.25})`; g.lineWidth = 2; g.beginPath(); g.arc(h.x, h.y, 40, 0, TAU); g.stroke(); }
  sw2DrawTents();
  sw2DrawDrops();
  sw2DrawBeams();
  sw2DrawBossGlow();
  sw2DrawDeath();
  g.restore();
  if (SW2.flash > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,220,255,${Math.min(0.7, SW2.flash * 2)})`; g.fillRect(0, 0, W, H); g.restore(); }
  sw2DrawTitle();
}

/* ---------- Licht in der Schattenwelt (Boss und Angriffe sichtbar) ---------- */
function sw2Light() {
  const S = run.secret, B = sw2Boss(), lr = 190 * S.lr, dk = B ? (S.darkT > 0 ? 0.95 : 0.85) : 0.93;
  if (GFX.light) {
    dctx.setTransform(DPR * scale * LR, 0, 0, DPR * scale * LR, 0, 0);
    dctx.globalCompositeOperation = 'source-over'; dctx.clearRect(0, 0, W, H);
    dctx.fillStyle = `rgba(3,0,8,${dk})`; dctx.fillRect(0, 0, W, H);
    dctx.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, a = 1) => { dctx.globalAlpha = a; dctx.drawImage(holeSpr, x - r, y - r, r * 2, r * 2); };
    hole(p.x, p.y - 6, lr * (1 + Math.sin(time * 9) * 0.015));
    hole(SDW_CX, SDW_CY, 150, 0.22);
    for (const k of pickups) if (k.type === 'weapon' || k.type === 'chest') hole(k.x, k.y, 80, 0.85);
    if (S.ret) hole(SDW_CX, SDW_CY - 30, 170, clamp(S.ret.age, 0, 1));
    for (const w of SDW_WAVES_FX) hole(w.x, w.y, 80 + w.t * 90, 0.55);
    if (B) { const sc = sw2BS(B); hole(B.x, B.y - 30 * sc, 250, (S.darkT > 0 ? 0.45 : 0.82) * Math.max(0.3, sw2Rise(B))); }
    for (const T of SW2.tents) if (T.pts) for (let i = 0; i < T.pts.length; i += 4) hole(T.pts[i][0], T.pts[i][1], 70, 0.55);
    for (const b of SW2.beams) if (b.x != null && b.t >= b.ch) for (const a of b.two ? [b.a, b.a + Math.PI] : [b.a]) { const L = sw2RayLen(b.x, b.y, a); for (let s = 0; s < L; s += 90) hole(b.x + Math.cos(a) * s, b.y + Math.sin(a) * s, 85, 0.75); }
    for (const d of SW2.drops) hole(d.x, d.y, 55, 0.45);
    for (const h of S.hands) hole(h.x, h.y, 70, 0.6);
    for (const I of SW2.isl) for (const c of I.cand) hole(I.x + c[0], I.y + c[1] - 6, 58, 0.5);
    if (SW2.maw) hole(SW2.maw.x, SW2.maw.y, SW2.maw.R * 1.6, 0.6);
    for (const e of enemies) if (e.hp > 0 && e.type !== 'nachtschlund' && (e.state === 'drain' || e.state === 'charge' || e.type === 'zehrer')) hole(e.x, e.y - 10, 60, e.type === 'zehrer' && e.state !== 'drain' ? 0.35 : 0.45);
    dctx.globalAlpha = 1;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(dark, 0, 0, cv.width, cv.height); ctx.restore();
  } else {
    const g0 = ctx.createRadialGradient(p.x, p.y, lr * 0.35, p.x, p.y, lr * 1.2); g0.addColorStop(0, 'rgba(3,0,8,0)'); g0.addColorStop(1, 'rgba(3,0,8,.9)');
    ctx.fillStyle = g0; ctx.fillRect(0, 0, W, H);
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p.x + p.face * 13, p.y - 8, 0, p.x + p.face * 13, p.y - 8, lr);
  g.addColorStop(0, 'rgba(255,200,120,0.2)'); g.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = g; ctx.fillRect(p.x - lr - 20, p.y - lr - 20, lr * 2 + 40, lr * 2 + 40);
  ctx.restore();
  sdwEyeGlow();
  sw2PostDark();
}

/* ---------- Der Nachtschlund: neuer Bosskampf ---------- */
EN.nachtschlund.hp = 2200;
SDW_EYES.nachtschlund = [];
SDW_EYES.zehrer = [];
const SW2_P1 = ['tentakel', 'ring', 'strahl', 'haende', 'regen', 'fan', 'sog', 'ruf'];
const SW2_P2 = ['tentakel', 'strahl', 'regen', 'haende', 'ring', 'sog', 'tentakel', 'dunkel', 'fan', 'ruf'];
function sw2Tell(e, k, msg) { e.told = e.told || {}; if (e.told[k]) return; e.told[k] = 1; toast(msg, SDW_PALE); }
AI.nachtschlund = function (e, dt, sm) {
  const S = run.secret; if (!S || !S.shadow) return;
  if (e.ph === undefined) { e.ph = 1; e.intro = 2.8; e.n = 0; e.t = 0.9; e.state = 'idle'; SW2.title = { t: 0, T: 3.6, a: 'DER NACHTSCHLUND', b: 'Herrscher der Schattenwelt' }; sfx('alarm'); shake = Math.max(shake, 10); }
  if (e.intro > 0) {
    e.intro -= dt; if (Math.random() < dt * 16) sw2Rip(e.x + rand(-70, 70), e.y + 40 + rand(-16, 16), 10, 70, 0.9, 0.9);
    shake = Math.max(shake, 2);
    if (e.intro <= 0) { sw2Rip(e.x, e.y + 40, 20, 260, 1.1, 1); effects.push({ type: 'ring', x: e.x, y: e.y, r: 240, life: 0.6, max: 0.6, col: SDW_RGB }); shake = Math.max(shake, 12); sfx('boom'); }
    return;
  }
  if (e.ph === 1 && e.hp <= e.maxHp * 0.5) {
    e.ph = 2; e.trans = 2.6; e.state = 'idle'; e.pull = false; e.onTick = null; e.speed *= 1.2; e.n = 0;
    SW2.tents.length = 0; SW2.beams.length = 0; SW2.drops.length = 0; SW2.gaze.length = 0; SW2.vort = null; S.hands.length = 0; ebullets.length = 0;
    SW2.title = { t: 0, T: 3.3, a: 'DIE MASKE ZERBRICHT', b: 'Der Nachtschlund zeigt sein wahres Gesicht', col: '#ff6ab0' };
    sfx('alarm'); shake = Math.max(shake, 10);
  }
  if (e.trans > 0) {
    e.trans -= dt; shake = Math.max(shake, 3);
    if (Math.random() < dt * 10) spark(e.x + rand(-20, 20), e.y - 95, '#ffffff', 2, 90, 2, 0.4);
    if (e.trans <= 0) {
      SW2.flash = 0.5; shake = 16; sfx('boom'); hitStop = 0.08;
      spark(e.x + 10, e.y - 95, '#f4eefc', 24, 280, 3.5, 0.8); spark(e.x, e.y - 60, '#ff3a7a', 20, 240, 3, 0.7);
      for (let k = 0; k < 3; k++) effects.push({ type: 'ring', x: e.x, y: e.y, r: 160 + k * 90, life: 0.5 + k * 0.15, max: 0.5 + k * 0.15, col: k % 2 ? SDW_RGB : '255,58,122' });
      sw2Rip(e.x, e.y + 40, 20, 320, 1.2, 1);
      const d = dist(e, p); if (d < 260 && state === 'play') { const a = angTo(e, p); try { mv(p, Math.cos(a) * (260 - d) * 0.5, Math.sin(a) * (260 - d) * 0.5); } catch (err) { } }
      e.t = 0.8;
    }
    return;
  }
  const rage = e.ph === 2, d = dist(e, p), a = angTo(e, p); e.t -= dt;
  SW2.bossRip -= dt; if (SW2.bossRip <= 0) { SW2.bossRip = 0.55; sw2Rip(e.x, e.y + 18 * sw2BS(e), 40, 130, 1.1, 0.7); }
  if (e.state === 'cast') {
    e.st -= dt; if (e.st <= 0 && e.onTick) e.onTick(dt);
    if (e.pull && d > e.r + 40 && state === 'play') try { const pa = angTo(p, e), f = (rage ? 118 : 92) * dt; mv(p, Math.cos(pa) * f, Math.sin(pa) * f); } catch (err) { }
    if (e.t <= 0) { e.state = 'idle'; e.onTick = null; e.pull = false; e.t = rage ? 0.7 : 1.15; }
    return;
  }
  const s = a + Math.PI / 2 * (e.seed > 50 ? 1 : -1), k = d > 280 ? 1 : d < 170 ? -0.9 : 0, sp = e.speed * sm * (rage ? 1.3 : 1);
  mv(e, (Math.cos(a) * k + Math.cos(s) * 0.35) * sp * dt, (Math.sin(a) * k + Math.sin(s) * 0.35) * sp * dt);
  if (e.t > 0) return;
  const L = rage ? SW2_P2 : SW2_P1, pat = L[(e.n++) % L.length];
  const cast = (t, st, fn) => { e.state = 'cast'; e.t = t; e.st = st; e.onTick = fn; e.pat = pat; };
  if (pat === 'tentakel') cast(rage ? 2.6 : 2.4, 0.05, () => { const n = rage ? 5 : 3; for (let i = 0; i < n; i++) sw2Tentacle(e, i, n, rage); sw2Tell(e, 'tent', '{skull} Schattententakel! Weich den leuchtenden Streifen aus!'); sfx('zap'); e.st = 99; });
  else if (pat === 'strahl') cast(rage ? 3.5 : 3.0, 0.02, () => { SW2.beams.push({ src: e, a: angTo(e, p), ch: 1.1, dur: rage ? 2.2 : 1.8, t: 0, tick: 0, spd: rage ? 0.95 : 0.72, two: rage, dmg: e.dmg * 0.45 }); sw2Tell(e, 'beam', '{skull} Seelenstrahl! Lauf um den Nachtschlund herum!'); sfx('magic'); e.st = 99; });
  else if (pat === 'regen') { let c = 0; cast(rage ? 2.4 : 2.0, 0.1, () => { const n = rage ? 3 : 2; for (let j = 0; j < n; j++) { const atP = c++ % 3 === 0, x = clamp(p.x + (atP ? 0 : rand(-130, 130)), R.x + 30, R.x + R.w - 30), y = clamp(p.y + (atP ? 0 : rand(-120, 120)), R.y + 30, R.y + R.h - 30); SW2.drops.push({ x, y, t: 0, T: 1.0, dmg: e.dmg * 0.85 }); } sw2Tell(e, 'rain', '{skull} Es regnet Tinte! Raus aus den Kreisen!'); e.st = 0.16; }); }
  else if (pat === 'haende') { let w = 0; cast(1.6, 0.1, () => {
    const r = 80, pts = [[0, 0], [-r, -r * 0.6], [r, -r * 0.6], [-r, r * 0.6], [r, r * 0.6]]; if (rage) pts.push([0, -r * 1.2], [0, r * 1.2]);
    for (const [dx, dy] of pts) { const x = clamp(p.x + dx, R.x + 30, R.x + R.w - 30), y = clamp(p.y + dy, R.y + 30, R.y + R.h - 30); S.hands.push({ x, y, t: 0, dmg: e.dmg * 1.1 }); }
    sw2Tell(e, 'hand', '{skull} Hände greifen aus der Tinte!'); w++; e.st = rage && w < 2 ? 0.7 : 99; }); }
  else if (pat === 'ring') { let w = 0; cast(1.6, 0.35, () => { const n = rage ? 16 : 12; for (let i = 0; i < n; i++) shootE(e, i * TAU / n + w * 0.27, 160, 8, 'shadow'); w++; e.st = 0.5; }); }
  else if (pat === 'fan') cast(1.3, 0.3, () => { const n = rage ? 7 : 5, aa = angTo(e, p); for (let i = 0; i < n; i++) shootE(e, aa + (i - (n - 1) / 2) * 0.16, 230, 8, 'shadow'); e.st = 0.45; });
  else if (pat === 'sog') { e.pull = true; const T = rage ? 1.9 : 1.6; SW2.vort = { src: e, t: 0, T }; sw2Tell(e, 'sog', '{skull} Der Schlund saugt dich an! Lauf dagegen an!'); cast(T, 0.6, () => { const n = rage ? 10 : 8; for (let i = 0; i < n; i++) shootE(e, i * TAU / n + time, 135, 8, 'shadow'); e.st = 0.7; }); }
  else if (pat === 'dunkel') cast(1.2, 0.3, () => {
    S.darkT = 3.6; sfx('boom'); shake = Math.max(shake, 6); sw2Tell(e, 'dark', '{skull} Die Dunkelheit öffnet ihre Augen …');
    const n = rage ? 7 : 5; for (let i = 0; i < n; i++) { const an = i * TAU / n + rand(-0.3, 0.3), r = rand(210, 290); SW2.gaze.push({ x: clamp(p.x + Math.cos(an) * r, R.x + 30, R.x + R.w - 30), y: clamp(p.y + Math.sin(an) * r, R.y + 30, R.y + R.h - 30), t: 0, at: 1.0 + i * 0.18, shot: false, dmg: e.dmg * 0.8 }); }
    e.st = 99; });
  else cast(1.0, 0.5, () => {
    if (enemies.filter(x => x.hp > 0).length < 6) for (const [x, y] of sdwPts().slice(0, rage ? 3 : 2)) sdwSpawn(Math.random() < 0.5 ? 'irrseele' : 'zehrer', x, y);
    sw2Tell(e, 'ruf', '{skull} Der Nachtschlund ruft seine Diener!'); e.st = 99;
  });
};
function sw2Update(dt) {
  const S = run.secret;
  sw2Init();
  for (let i = SW2.rip.length - 1; i >= 0; i--) { const r = SW2.rip[i]; r.t += dt; if (r.t >= r.life) SW2.rip.splice(i, 1); }
  for (let i = SW2.bub.length - 1; i >= 0; i--) { const b = SW2.bub[i]; b.t += dt; if (b.t >= b.life) { sw2Rip(b.x, b.y, b.s, b.s * 5, 0.6, 0.7); SW2.bub.splice(i, 1); } }
  if (SW2.bub.length < 12 && Math.random() < dt * 3) SW2.bub.push({ x: R.x + 20 + Math.random() * (R.w - 40), y: R.y + 20 + Math.random() * (R.h - 40), t: 0, life: rand(0.8, 1.7), s: rand(2.5, 6.5) });
  for (const w of SW2.wisps) { w.x += (w.vx + Math.sin(time * 0.5 + w.ph) * 8) * dt; w.y += w.vy * dt; if (w.y < R.y - 60) { w.y = R.y + R.h + 40; w.x = R.x + Math.random() * R.w; } if (w.x < R.x - 80) w.x = R.x + R.w + 60; if (w.x > R.x + R.w + 80) w.x = R.x - 60; }
  // Wellen in der Tinte, wo jemand läuft
  if (!SW2.lp) SW2.lp = [p.x, p.y];
  if (Math.hypot(p.x - SW2.lp[0], p.y - SW2.lp[1]) > 16) { SW2.lp = [p.x, p.y]; sw2Rip(p.x, p.y + 12, 5, 34, 0.8, 0.8); }
  for (const e of enemies) { if (!(e.hp > 0) || e.fly || e.type === 'nachtschlund') continue; if (!e.sw2r) e.sw2r = [e.x, e.y]; if (Math.hypot(e.x - e.sw2r[0], e.y - e.sw2r[1]) > 18) { e.sw2r = [e.x, e.y]; sw2Rip(e.x, e.y + e.r * 0.7, 4, 28, 0.7, 0.6); } }
  sw2TentUpdate(dt); sw2BeamUpdate(dt); sw2DropUpdate(dt);
  for (const h of S.hands) if (h.dmg && !h.hit && h.t >= 1.05) { h.hit = true; if (Math.hypot(p.x - h.x, p.y - h.y) < 40 + p.r * 0.4) hurtPlayer(h.dmg); sw2Rip(h.x, h.y, 6, 52, 0.55, 1); spark(h.x, h.y, SDW_COL, 6, 150, 2.5, 0.35); }
  for (let i = SW2.gaze.length - 1; i >= 0; i--) { const Z = SW2.gaze[i]; Z.t += dt;
    if (!Z.shot && Z.t >= Z.at) { Z.shot = true; const a = Math.atan2(p.y - Z.y, p.x - Z.x); ebullets.push({ x: Z.x, y: Z.y, vx: Math.cos(a) * 210, vy: Math.sin(a) * 210, r: 9, kind: 'shadow', dmg: Z.dmg, life: 7 }); sfx('shoot'); }
    if (Z.t > Z.at + 0.8) SW2.gaze.splice(i, 1); }
  if (SW2.vort) { SW2.vort.t += dt; if (SW2.vort.t >= SW2.vort.T || !(SW2.vort.src && SW2.vort.src.hp > 0)) SW2.vort = null; }
  if (SW2.title) { SW2.title.t += dt; if (SW2.title.t >= SW2.title.T) SW2.title = null; }
  if (SW2.death) {
    SW2.death.t += dt;
    if (!SW2.death.clr && SW2.death.t > 0.25) { SW2.death.clr = true; for (const e of enemies) if (e.hp > 0) { spark(e.x, e.y, SDW_COL, 10, 160, 3, 0.5); damageEnemy(e, e.hp + 1, false, true); } ebullets.length = 0; }
    if (SW2.death.t > 2.2) SW2.death = null;
  }
  SW2.flash = Math.max(0, SW2.flash - dt);
  const B = sw2Boss(); if (B && Math.random() < dt * (B.ph === 2 ? 6 : 3)) amb.push({ k: 'sparkle', x: B.x + rand(-60, 60), y: B.y + rand(-80, 20), vx: 0, vy: rand(-40, -15), life: 1, max: 1, col: B.ph === 2 ? '#ff6ab0' : SDW_COL });
}
{
  const _de = damageEnemy;
  damageEnemy = function (e, d, crit, silent) {
    if (e && e.type === 'nachtschlund' && (e.ph === undefined || e.intro > 0 || e.trans > 0)) {
      if (time > SW2.invT) { SW2.invT = time + 0.6; addText(e.x, e.y - 90, 'unverwundbar', '#c8b8ff'); }
      return;
    }
    return _de.apply(this, arguments);
  };
  const _ke = killEnemy;
  killEnemy = function (e) {
    if (e && e.type === 'nachtschlund' && sdwInWorld()) {
      if (e.ph === 1) { e.hp = Math.max(1, e.maxHp * 0.45); return; }
      SW2.death = { x: e.x, y: e.y - 40, t: 0 }; SW2.flash = 0.6; shake = 18; hitStop = 0.12; sfx('boom');
      SW2.tents.length = 0; SW2.beams.length = 0; SW2.drops.length = 0; SW2.gaze.length = 0; SW2.vort = null; run.secret.hands.length = 0;
      sw2Rip(e.x, e.y + 30, 20, 360, 1.4, 1);
      SW2.title = { t: 0, T: 3, a: 'BEZWUNGEN', b: 'Das Licht kehrt zurück', col: '#ffe9a0' };
    }
    return _ke.apply(this, arguments);
  };
}

/* ---------- Der Nachtschlund: neues Aussehen ---------- */
XDRAW.nachtschlund = (e, fl) => {
  const g = ctx, t = time + e.seed, ph2 = e.ph === 2, S = sw2BS(e), rise = sw2Rise(e), tr = e.trans > 0 ? 1 - e.trans / 2.6 : 0;
  const pa = angTo(e, p), lx = Math.cos(pa), ly = Math.sin(pa);
  const beam = SW2.beams.find(b => b.src === e), charging = beam && beam.t < beam.ch, firing = beam && beam.t >= beam.ch, cast = e.state === 'cast' || !!beam;
  const open = firing ? 1 : charging ? 0.4 + beam.t / beam.ch * 0.6 : cast ? 0.65 : 0.22 + Math.sin(t * 1.3) * 0.08;
  const vein = ph2 ? '255,58,122' : SDW_RGB;
  g.save(); g.scale(S / (e.sc || 1), S / (e.sc || 1)); g.lineJoin = 'round'; g.lineCap = 'round';
  if (tr > 0) g.translate(rand(-1, 1) * tr * 1.6, rand(-1, 1) * tr);
  // Pfütze, aus der er wächst
  const pw = 30 + rise * 16;
  g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.ellipse(0, 19, pw + 6, pw * 0.3, 0, 0, TAU); g.fill();
  const pg = g.createRadialGradient(0, 18, 2, 0, 18, pw); pg.addColorStop(0, '#000'); pg.addColorStop(0.7, '#0a0414'); pg.addColorStop(1, ph2 ? '#4a0a2a' : '#2a1648');
  g.fillStyle = pg; g.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, r = pw * (1 + Math.sin(a * 5 + t * 2) * 0.06); g.lineTo(Math.cos(a) * r, 18 + Math.sin(a) * r * 0.27); } g.closePath(); g.fill();
  g.save(); g.globalCompositeOperation = 'lighter';
  g.strokeStyle = `rgba(${vein},${0.6 + Math.sin(t * 3) * 0.2})`; g.lineWidth = 1.2; g.stroke();
  for (let k = 0; k < 2; k++) { const q = (t * 0.6 + k * 0.5) % 1; g.strokeStyle = `rgba(${vein},${(1 - q) * 0.5})`; g.lineWidth = 0.8; g.beginPath(); g.ellipse(0, 18, pw * (0.5 + q * 0.8), pw * 0.27 * (0.5 + q * 0.8), 0, 0, TAU); g.stroke(); }
  g.restore();
  g.save(); g.beginPath(); g.rect(-140, -200, 280, 219); g.clip();
  g.translate(0, (1 - rise) * 95);
  // Rücken-Tentakel
  const nT = ph2 ? 8 : 6;
  for (let i = 0; i < nT; i++) {
    const s = i % 2 ? 1 : -1, j = i >> 1, a0 = -Math.PI / 2 + s * (0.6 + j * 0.42), len = 50 + j * 9 + (cast ? 10 : 0), bx = s * (6 + j * 3), by = -18, P = [];
    for (let q = 0; q <= 12; q++) { const u = q / 12; P.push([bx + Math.cos(a0) * len * u + Math.sin(t * 2 + i + u * 4) * 9 * u, by + Math.sin(a0) * len * u + Math.cos(t * 1.7 + i + u * 3) * 4 * u + u * u * (cast ? -4 : 12)]); }
    sw2TentDraw(g, P, 7 - j * 0.9, fl, cast);
  }
  // Runenkranz hinter dem Kopf
  g.save(); g.globalCompositeOperation = 'lighter'; g.translate(0, -44);
  g.strokeStyle = `rgba(${vein},${0.55 + Math.sin(t * 2) * 0.15})`; g.lineWidth = 0.9;
  g.beginPath(); g.ellipse(0, 0, 30, 26, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(0, 0, 25, 21, 0, 0, TAU); g.stroke();
  for (let k = 0; k < 12; k++) { if (ph2 && k % 4 === 1) continue; const a = k * TAU / 12 + t * 0.35; drawRune(g, k, Math.cos(a) * 27.5, Math.sin(a) * 23.5, 0.28); }
  g.restore();
  // Hörner
  for (const s of [-1, 1]) {
    const hx = s * 8, hy = -52, hg = g.createLinearGradient(hx, hy, hx + s * 26, hy - 26); hg.addColorStop(0, '#1a1222'); hg.addColorStop(0.6, '#6a5e6e'); hg.addColorStop(1, '#efe6dc');
    g.beginPath(); g.moveTo(hx - s * 3, hy + 2); g.bezierCurveTo(hx + s * 14, hy - 4, hx + s * 26, hy - 6, hx + s * 24, hy - 30); g.bezierCurveTo(hx + s * 20, hy - 12, hx + s * 12, hy - 6, hx + s * 3, hy - 5); g.closePath();
    g.lineWidth = 1.1; fs(g, fl ? '#fff' : hg, OL);
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 0.7; for (let k = 1; k < 5; k++) { const u = k / 5; ln(g, hx + s * 20 * u, hy - 2 - 6 * u * u, hx + s * (20 * u + 1), hy - 7 - 9 * u * u); }
  }
  // Mantel aus lebendiger Tinte
  g.beginPath(); g.moveTo(-8, -38); g.quadraticCurveTo(-22, -36, -27, -28);
  g.bezierCurveTo(-34, -14, -40, 0, -42, 16);
  for (let i = 0; i <= 10; i++) { const x = -42 + i * 8.4, y = (i % 2 ? 10 : 18) + Math.sin(t * 2.2 + i * 1.3) * 3; g.lineTo(x, y); }
  g.bezierCurveTo(40, 0, 34, -14, 27, -28); g.quadraticCurveTo(22, -36, 8, -38); g.closePath();
  const bg = g.createRadialGradient(0, -20, 3, 0, -8, 46); bg.addColorStop(0, ph2 ? '#40122e' : '#2c1c44'); bg.addColorStop(0.5, '#0e0718'); bg.addColorStop(1, '#020104');
  g.lineWidth = 1.5; fs(g, fl ? '#fff' : bg, '#000');
  for (let k = 0; k < 7; k++) { const x0 = -30 + k * 10, sw = Math.sin(t * 1.8 + k) * 5; g.strokeStyle = '#050208'; g.lineWidth = 5 - (k % 2) * 1.5; g.beginPath(); g.moveTo(x0, 6); g.quadraticCurveTo(x0 + sw, 14, x0 + sw * 1.4, 22); g.stroke(); }
  g.save(); g.globalCompositeOperation = 'lighter'; const pv = 0.35 + Math.sin(t * 3) * 0.15 + (cast ? 0.2 : 0);
  g.strokeStyle = `rgba(${vein},${pv})`; g.lineWidth = 0.9; g.beginPath();
  for (let k = 0; k < 8; k++) { const a = -Math.PI / 2 + (k - 3.5) * 0.42; let x = Math.cos(a) * 6, y = -16 + Math.sin(a) * 4; g.moveTo(x, y); for (let j = 1; j < 5; j++) { x += Math.cos(a + Math.sin(k * 3 + j) * 0.6) * 6; y += Math.abs(Math.sin(a)) * 3 + 4; g.lineTo(x, y); } }
  g.stroke(); g.restore();
  // Rippen um den Schlund in der Brust
  const mo = open;
  for (let k = 0; k < 4; k++) { const y = -28 + k * 5.5, w = 13 - k * 1.2 + mo * 3;
    for (const s of [-1, 1]) { g.strokeStyle = '#000'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(s * (3 + mo * 3), y); g.quadraticCurveTo(s * w, y - 3, s * (w + 2), y + 4); g.stroke(); g.strokeStyle = fl ? '#fff' : '#cfc6e0'; g.lineWidth = 1.4; g.stroke(); } }
  // der Schlund: senkrechtes Maul mit Nadelzähnen
  const mw = 2.5 + mo * 6.5;
  g.beginPath(); g.ellipse(0, -14, mw, 12, 0, 0, TAU); g.fillStyle = '#1a0414'; g.fill(); g.strokeStyle = '#000'; g.lineWidth = 1.2; g.stroke();
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.45 + mo * 0.55; g.drawImage(glowSpr(ph2 ? '#ff3a7a' : '#ff4ab8'), -mw * 2, -28, mw * 4, 28); g.restore();
  g.fillStyle = fl ? '#fff' : '#f4eefc'; g.beginPath();
  for (let i = 0; i < 6; i++) { const y = -23 + i * 3.6; for (const s of [-1, 1]) { const x = s * mw * Math.sqrt(Math.max(0, 1 - ((y + 14) / 12) ** 2)); g.moveTo(x, y - 1); g.lineTo(x - s * (2.4 + mo), y + 0.6); g.lineTo(x, y + 1.8); } } g.fill();
  // Schulterdornen
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const bx = s * (20 + k * 4), by = -31 + k * 2.5, a = -Math.PI / 2 + s * (0.5 + k * 0.35), L = 11 - k * 2;
    g.beginPath(); g.moveTo(bx - 2.2, by + 1); g.lineTo(bx + Math.cos(a) * L, by + Math.sin(a) * L); g.lineTo(bx + 2.2, by + 1); g.closePath(); g.lineWidth = 0.9; fs(g, fl ? '#fff' : '#d8d0c2', OL); }
  // lange Arme mit Krallen und Seelenketten
  for (const sd of [-1, 1]) {
    const up = firing ? -10 : cast ? -24 : 0, sx = sd * 24, sy = -26, ex = sd * 42, ey = -12 + up * 0.4 + Math.sin(t * 1.6 + sd) * 2, hx = sd * 46 + (firing ? lx * 6 : 0), hy = 6 + up + Math.sin(t * 2 + sd) * 2;
    g.strokeStyle = '#000'; g.lineWidth = 7.2; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.lineTo(hx, hy); g.stroke();
    g.strokeStyle = fl ? '#fff' : '#1c1428'; g.lineWidth = 5.2; g.stroke();
    g.strokeStyle = 'rgba(207,198,224,.6)'; g.lineWidth = 1; ln(g, ex, ey, hx, hy);
    g.strokeStyle = '#000'; g.lineWidth = 2.6; g.beginPath(); for (let f = 0; f < 4; f++) { const fa = Math.PI / 2 + sd * (0.5 - f * 0.4) + (cast ? -sd * 0.9 : 0); g.moveTo(hx, hy); g.quadraticCurveTo(hx + Math.cos(fa) * 6, hy + Math.sin(fa) * 6, hx + Math.cos(fa + sd * 0.5) * 12, hy + Math.sin(fa + sd * 0.5) * 12); } g.stroke();
    g.strokeStyle = fl ? '#fff' : '#ece4f6'; g.lineWidth = 1.2; g.stroke();
    if (cast) { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(ph2 ? '#ff3a7a' : SDW_COL), hx - 12, hy - 12, 24, 24); g.restore(); }
    const cx2 = hx + sd * 2, cy2 = hy + 4, endY = 18; g.strokeStyle = 'rgba(150,140,170,.85)'; g.lineWidth = 0.8;
    for (let k = 0; k < 6; k++) { const u = k / 6, x = cx2 + Math.sin(t * 1.5 + sd + u * 2) * 3 * u, y = cy2 + (endY - cy2) * u + Math.sin(u * Math.PI) * 3; g.beginPath(); g.ellipse(x, y, k % 2 ? 0.9 : 1.5, k % 2 ? 1.5 : 0.9, 0, 0, TAU); g.stroke(); }
  }
  // gefangene Seelen umkreisen ihn
  for (let k = 0; k < 5; k++) { const a = t * 0.9 + k * TAU / 5, x = Math.cos(a) * 38, y = Math.sin(a) * 12 - 14, front = Math.sin(a) > 0;
    if (!front) continue; g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#c8d4ff'), x - 6, y - 6, 12, 12); g.restore(); g.fillStyle = '#eef0ff'; circ(g, x, y, 1.6); g.fillStyle = '#2a2a4a'; circ(g, x - 0.5, y - 0.3, 0.35); circ(g, x + 0.5, y - 0.3, 0.35); }
  // Kopf und Maske
  g.fillStyle = '#05020a'; g.beginPath(); g.ellipse(0, -42, 14, 17, 0, 0, TAU); g.fill();
  g.save(); g.translate(0, -42);
  if (!ph2) {
    sdwMask(g, fl, 12, 14, cast ? '#ffffff' : SDW_COL, true, true);
    for (const [ex_, ey_] of [[-6, -3.4], [6, -3.4]]) { g.fillStyle = '#ffffff'; circ(g, ex_ + lx * 1.4, ey_ + ly * 0.8, 1.1); }
    if (tr > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,90,170,${0.4 + tr * 0.6})`; g.lineWidth = 0.8 + tr; g.beginPath();
      const L = tr * 14; g.moveTo(1, -14); g.lineTo(-0.5, -14 + L * 0.5); g.lineTo(2, -14 + L); g.moveTo(-0.5, -14 + L * 0.5); g.lineTo(-4 - L * 0.3, -10 + L * 0.3); g.moveTo(2, -14 + L); g.lineTo(6 + L * 0.2, -6 + L * 0.4); g.stroke();
      g.drawImage(glowSpr('#ff4ab8'), -10, -20, 20, 30); g.restore(); }
  } else {
    // zerbrochene Maske: links Knochen, rechts die Leere mit einem riesigen Auge
    g.save(); g.beginPath(); g.moveTo(-30, -30); g.lineTo(1.5, -30); g.lineTo(1.5, -16); g.lineTo(-0.5, -9); g.lineTo(2.2, -4); g.lineTo(-0.8, 2); g.lineTo(1.6, 8); g.lineTo(0, 20); g.lineTo(-30, 20); g.closePath(); g.clip();
    sdwMask(g, fl, 12, 14, '#ff3a7a', true, true); g.restore();
    g.fillStyle = '#05000a'; g.beginPath(); g.moveTo(1.5, -14); g.bezierCurveTo(13, -14, 13, 3, 5.4, 14); g.lineTo(1.6, 8); g.lineTo(-0.8, 2); g.lineTo(2.2, -4); g.lineTo(-0.5, -9); g.closePath(); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,58,122,${0.7 + Math.sin(t * 6) * 0.2})`; g.lineWidth = 1.1; g.beginPath(); g.moveTo(1.5, -14); g.lineTo(-0.5, -9); g.lineTo(2.2, -4); g.lineTo(-0.8, 2); g.lineTo(1.6, 8); g.stroke();
    g.lineWidth = 0.6; g.beginPath(); g.moveTo(-0.5, -9); g.lineTo(-5, -6); g.moveTo(-0.8, 2); g.lineTo(-6, 5); g.stroke(); g.restore();
    sw2Eye(g, 6, -2, 5.6, 0.85 + Math.sin(t * 2) * 0.1, p.x, p.y, '#ff3a7a', 1);
    for (const [ex_, ey_] of [[-6, -3.4]]) { g.fillStyle = '#ffffff'; circ(g, ex_ + lx * 1.4, ey_ + ly * 0.8, 1.1); }
    for (let k = 0; k < 4; k++) { const a = t * 1.3 + k * TAU / 4, x = 8 + Math.cos(a) * 18, y = Math.sin(a) * 9 - 2; g.save(); g.translate(x, y); g.rotate(a * 2); g.beginPath(); g.moveTo(0, -2.4); g.lineTo(2, 1.6); g.lineTo(-1.8, 1.2); g.closePath(); g.lineWidth = 0.6; fs(g, '#e8e0d4', OL); g.restore(); }
  }
  g.restore();
  g.restore(); // Clip
  g.restore();
};

/* ---------- Helfer: gruseliger, eigene Designs ---------- */
XDRAW.zehrer = (e, fl) => { // Seelenzehrer: schwebende Gestalt mit Porzellangesicht, Dornenkrone und Skelettfingern
  const g = ctx, t = time * 2 + e.seed, dr = e.state === 'drain', ch = e.state === 'charge', pa = angTo(e, p);
  g.fillStyle = 'rgba(0,0,0,.35)'; ell(g, 0, 26, 12, 4);
  g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${SDW_RGB},${0.28 + 0.15 * Math.sin(t)})`; g.lineWidth = 1; g.setLineDash([3, 5]); g.lineDashOffset = -t * 8;
  g.beginPath(); g.ellipse(0, 25, 17 + Math.sin(t * 1.3) * 2, 5, 0, 0, TAU); g.stroke(); g.setLineDash([]); g.restore();
  if (dr) {
    const L = dist(e, p);
    g.save(); g.rotate(pa); g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) { g.strokeStyle = `rgba(216,204,255,${0.38 - k * 0.1})`; g.lineWidth = 6 - k * 1.6; g.beginPath(); g.moveTo(8, 0); for (let x = 8; x <= L; x += 10) g.lineTo(x, Math.sin(x * 0.08 - time * 12 + k * 2) * (4 + k * 2)); g.stroke(); }
    for (let k = 0; k < 5; k++) { const q = ((time * 1.6 + k / 5) % 1), x = L - q * (L - 10); g.drawImage(glowSpr(SDW_PALE), x - 6, -6, 12, 12); }
    g.restore();
  }
  g.save(); g.translate(0, Math.sin(t * 0.8) * 3 - 6);
  // Rauchbänder statt Beinen
  g.lineCap = 'round';
  for (let k = 0; k < 6; k++) { const x0 = -7 + k * 2.8; g.strokeStyle = k % 2 ? 'rgba(14,6,26,.95)' : 'rgba(52,28,84,.85)'; g.lineWidth = 3.6 - k * 0.3;
    g.beginPath(); g.moveTo(x0, 2); g.bezierCurveTo(x0 + Math.sin(t + k) * 6, 12, x0 - Math.sin(t * 1.3 + k) * 7, 22, x0 + Math.sin(t * 0.9 + k) * 9, 32 + (k % 3) * 3); g.stroke(); }
  // Schleier hinter dem Kopf
  g.save(); g.globalAlpha *= 0.85;
  const vg = g.createLinearGradient(0, -36, 0, 8); vg.addColorStop(0, 'rgba(34,18,56,.95)'); vg.addColorStop(1, 'rgba(10,4,20,0)');
  g.beginPath(); g.moveTo(-6, -36); g.quadraticCurveTo(-15, -20, -16 + Math.sin(t) * 2, 4); for (let i = 0; i <= 6; i++) g.lineTo(-16 + i * 5.3, (i % 2 ? 0 : 6) + Math.sin(t * 2 + i) * 2); g.quadraticCurveTo(15, -20, 6, -36); g.closePath(); g.fillStyle = fl ? '#fff' : vg; g.fill(); g.restore();
  // dürrer Rumpf mit Rippen
  g.beginPath(); g.moveTo(-5.5, -22); g.quadraticCurveTo(-8, -10, -4, 4); g.lineTo(4, 4); g.quadraticCurveTo(8, -10, 5.5, -22); g.closePath(); g.lineWidth = 1.2; fs(g, fl ? '#fff' : '#120a1e', '#000');
  g.strokeStyle = fl ? '#fff' : 'rgba(207,198,224,.75)'; g.lineWidth = 0.9; for (let k = 0; k < 4; k++) { const y = -18 + k * 4; g.beginPath(); g.moveTo(-0.5, y); g.quadraticCurveTo(-5, y - 1, -5.5, y + 2.5); g.moveTo(0.5, y); g.quadraticCurveTo(5, y - 1, 5.5, y + 2.5); g.stroke(); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.7 + Math.sin(t * 3) * 0.25; g.drawImage(glowSpr(dr ? '#ff6ad8' : SDW_COL), -8, -17, 16, 16); g.restore(); g.fillStyle = '#f4eeff'; circ(g, 0, -9, 1.3);
  // sehr lange Skelettarme mit Gelenkfingern
  const reach = dr ? 1 : ch ? 0.7 : 0.25 + Math.sin(t) * 0.1, fa = dr || ch ? pa : Math.PI / 2;
  for (const s of [-1, 1]) {
    const sx = s * 6, sy = -19, mx = s * 14, my = -8 + (1 - reach) * 4, ex = mx + Math.cos(fa) * 16 * reach + s * 3, ey = my + Math.sin(fa) * 16 * reach + 12 * (1 - reach);
    g.strokeStyle = '#000'; g.lineWidth = 3; g.beginPath(); g.moveTo(sx, sy); g.lineTo(mx, my); g.lineTo(ex, ey); g.stroke();
    g.strokeStyle = fl ? '#fff' : '#3a2e4a'; g.lineWidth = 1.6; g.stroke(); g.fillStyle = '#cfc6e0'; circ(g, mx, my, 1);
    g.strokeStyle = fl ? '#fff' : '#e4dcf0'; g.lineWidth = 0.8; g.beginPath();
    for (let f = -1.5; f <= 1.5; f++) { const a1 = fa + f * 0.32, a2 = a1 + s * 0.6 * (dr ? 1.2 : 0.6), x1 = ex + Math.cos(a1) * 5, y1 = ey + Math.sin(a1) * 5; g.moveTo(ex, ey); g.lineTo(x1, y1); g.lineTo(x1 + Math.cos(a2) * 4, y1 + Math.sin(a2) * 4); }
    g.stroke();
  }
  // Dornenkrone
  g.lineCap = 'round';
  for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.34, L = 9 + (k % 2) * 4 + (k === 3 ? 4 : 0), x0 = Math.cos(a) * 5, y0 = -33 + Math.sin(a) * 4, x1 = Math.cos(a) * (5 + L), y1 = -33 + Math.sin(a) * (4 + L) + Math.sin(t + k) * 0.8;
    g.strokeStyle = '#000'; g.lineWidth = 2.4; ln(g, x0, y0, x1, y1); g.strokeStyle = fl ? '#fff' : '#2a1e3c'; g.lineWidth = 1.3; ln(g, x0, y0, x1, y1);
    g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(SDW_COL), x1 - 3, y1 - 3, 6, 6); g.restore(); }
  // langes Porzellangesicht mit Tintentränen
  const fg = g.createLinearGradient(-5, -40, 5, -18); fg.addColorStop(0, '#fbf7f0'); fg.addColorStop(1, '#a8a098');
  g.beginPath(); g.moveTo(0, -40); g.bezierCurveTo(6.5, -40, 6, -24, 0, -18); g.bezierCurveTo(-6, -24, -6.5, -40, 0, -40); g.closePath(); g.lineWidth = 1; fs(g, fl ? '#fff' : fg, '#000');
  g.fillStyle = '#05020a'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 2.3, -32, 1.2, 2.8, s * 0.15, 0, TAU); g.fill(); }
  const tl = 4 + ((time * 0.8 + e.seed) % 1) * 6; g.strokeStyle = '#05020a'; g.lineWidth = 0.9; for (const s of [-1, 1]) { ln(g, s * 2.3, -29.5, s * 2.5, -29.5 + tl); g.fillStyle = '#05020a'; circ(g, s * 2.5, -29.5 + tl, 0.8); }
  g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 0.6; ln(g, -2, -22.5, 2, -22.5); for (let k = -1.5; k <= 1.5; k++) ln(g, k, -23.5, k, -21.5);
  g.strokeStyle = 'rgba(60,40,40,.6)'; g.beginPath(); g.moveTo(1, -40); g.lineTo(2.4, -36); g.lineTo(1.2, -34); g.stroke();
  g.save(); g.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) g.drawImage(glowSpr(dr || ch ? '#ffffff' : SDW_COL), s * 2.3 - 3, -35, 6, 6); g.restore();
  g.restore();
};
{
  const _xk = XDRAW.kriecher;
  XDRAW.kriecher = (e, fl) => { // Nachtkriecher: Nachbilder beim Sprint, glühende Adern, Geifer
    const g = ctx, rush = e.state === 'rush', aim = e.state === 'aim', ang = rush || aim ? e.ang : angTo(e, p), dir = Math.cos(ang) >= 0 ? 1 : -1, es = e.sc || (e.elite ? 1.25 : 1);
    e.sw2Tr = e.sw2Tr || [];
    if (rush && (!e.sw2Tr.length || time - e.sw2Tr[0][2] > 0.03)) e.sw2Tr.unshift([e.x, e.y, time]);
    while (e.sw2Tr.length && (time - e.sw2Tr[e.sw2Tr.length - 1][2] > 0.28 || e.sw2Tr.length > 7)) e.sw2Tr.pop();
    for (const [x, y, tt] of e.sw2Tr) { const age = time - tt; if (age <= 0.001) continue;
      g.save(); g.translate((x - e.x) / es, (y - e.y) / es); g.scale(dir, 1); g.globalAlpha *= 0.4 * (1 - age / 0.28);
      g.globalCompositeOperation = 'lighter'; g.fillStyle = '#5a2e9a'; g.beginPath(); g.ellipse(0, -2, 15, 8, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(16, -1, 7, 6, 0, 0, TAU); g.fill(); g.restore(); }
    _xk(e, fl);
    g.save(); g.scale(dir, aim ? 0.86 : 1); g.translate(0, aim ? 3 : 0);
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${rush || aim ? '255,90,200' : SDW_RGB},${0.45 + Math.sin(time * 5 + e.seed) * 0.2})`; g.lineWidth = 0.9; g.beginPath();
    g.moveTo(-11, 2); g.lineTo(-6, -3); g.lineTo(-1, -1); g.lineTo(4, -5); g.lineTo(10, -2); g.moveTo(-6, -3); g.lineTo(-8, -8); g.moveTo(4, -5); g.lineTo(3, -10); g.stroke(); g.restore();
    const dl = (time * 1.4 + e.seed) % 1; g.strokeStyle = 'rgba(200,180,240,.55)'; g.lineWidth = 0.7;
    for (const x of [18, 22]) { const L = 3 + Math.sin(time * 3 + x) * 1.5 + (rush ? 3 : 0); ln(g, x, 3, x + 0.4, 3 + L); g.fillStyle = 'rgba(210,190,250,.7)'; circ(g, x + 0.4, 3 + L + dl * 8, 0.8 * (1 - dl)); }
    g.restore();
  };
  const _xi = XDRAW.irrseele;
  XDRAW.irrseele = (e, fl) => { // Irrseele: in Ketten, mit Klageringen
    const g = ctx, t = time * 4 + e.seed;
    for (const s of [-1, 1]) {
      const x0 = s * 5, y0 = 3, x1 = s * 8 + Math.sin(t * 0.7 + s) * 4, y1 = 24; g.strokeStyle = 'rgba(120,120,150,.9)'; g.lineWidth = 0.9;
      for (let k = 0; k < 7; k++) { const u = k / 6, x = x0 + (x1 - x0) * u + Math.sin(u * Math.PI) * s * 2, y = y0 + (y1 - y0) * u; g.beginPath(); g.ellipse(x, y, k % 2 ? 0.9 : 1.6, k % 2 ? 1.6 : 0.9, 0, 0, TAU); g.stroke(); }
      g.lineWidth = 1.4; g.strokeStyle = '#5a5a70'; g.beginPath(); g.arc(x1, y1 + 2, 2.4, 0, TAU); g.stroke();
    }
    _xi(e, fl);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 2; k++) { const q = ((time * 0.8 + k * 0.5 + e.seed) % 1); g.strokeStyle = `rgba(200,210,255,${(1 - q) * 0.5})`; g.lineWidth = 1.2; g.beginPath(); g.arc(0, -2, 9 + q * 22, 0, TAU); g.stroke(); }
    if (e.t < 0.45) { g.strokeStyle = `rgba(255,200,240,${0.8 - e.t})`; g.lineWidth = 2; g.beginPath(); g.arc(0, -2, 12 + (0.45 - e.t) * 50, 0, TAU); g.stroke(); }
    g.restore();
    g.fillStyle = '#14142a'; g.beginPath(); g.ellipse(0, 1, 2, 3.2 + Math.sin(t * 2) * 0.8, 0, 0, TAU); g.fill();
  };
}

/* ---------- Lebendige Schattenwelle (Schattenschwert) ---------- */
function sw2WaveHW(w) { return (24 + w.t * 150) * (w.sc || 1); } // halbe Breite wächst im Flug
function sw2DrawWave(w) {
  const g = ctx, f = clamp((0.9 - w.t) / 0.3, 0, 1), hw = sw2WaveHW(w) / (w.sc || 1), t = time * 1 + (w.seed || 0);
  g.save(); g.translate(w.x, w.y); g.rotate(w.a); if (w.sc) g.scale(w.sc, w.sc);
  // Lichthof
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8 * f; g.drawImage(glowSpr(SDW_COL), -hw * 0.7 - 40, -hw - 30, hw + 70, hw * 2 + 60); g.globalAlpha = 0.5 * f; g.drawImage(glowSpr('#ff6ad8'), -20, -hw * 0.8, 50, hw * 1.6); g.restore();
  const N = 22, crest = [], back = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N * 2 - 1, y = u * hw, bend = (1 - u * u) * (10 + hw * 0.22), wob = Math.sin(u * 7 + t * 14) * 2.5 + Math.sin(u * 13 - t * 9) * 1.5;
    crest.push([bend + wob, y]);
    back.push([bend - 14 - (1 - Math.abs(u)) * (10 + w.t * 30) + Math.sin(u * 5 + t * 8) * 4, y]);
  }
  // Wasserkörper: schwebende Tinte, die nach hinten zerfasert
  g.globalAlpha = Math.min(1, f * 1.5);
  g.beginPath(); crest.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); for (let i = N; i >= 0; i--) g.lineTo(back[i][0], back[i][1]); g.closePath();
  const bg = g.createLinearGradient(-40, 0, 20, 0); bg.addColorStop(0, 'rgba(10,4,20,0)'); bg.addColorStop(0.4, 'rgba(30,12,56,.92)'); bg.addColorStop(0.8, '#4a2488'); bg.addColorStop(1, '#8a5ad8'); g.fillStyle = bg; g.fill();
  // Tintentextur wie beim Schattengewand
  const pat = sw2InkPat(g);
  if (pat) { g.save(); g.beginPath(); crest.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); for (let i = N; i >= 0; i--) g.lineTo(back[i][0], back[i][1]); g.closePath(); g.clip();
    g.globalAlpha = 0.6 * f; g.translate(-time * 30, 0); g.scale(0.3, 0.3); g.fillStyle = pat; g.fillRect((-120 + time * 30) / 0.3, -(hw + 20) / 0.3, 200 / 0.3, (hw * 2 + 40) / 0.3); g.restore(); g.globalAlpha = Math.min(1, f * 1.5); }
  // Geisterschleier: zerfetzter Saum weht nach hinten
  g.lineCap = 'round';
  g.beginPath(); back.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
  for (let i = N; i >= 0; i--) { const [x, y] = back[i], L = 16 + (i % 3) * 9 + w.t * 40 + Math.sin(t * 9 + i) * 5; g.lineTo(x - L * (i % 2 ? 0.55 : 1), y + Math.sin(t * 7 + i) * 3); }
  g.closePath(); g.fillStyle = `rgba(30,12,60,${0.45 * f})`; g.fill();
  g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(170,130,255,${0.35 * f})`; g.lineWidth = 0.8; g.stroke(); g.restore();
  // Lichtnetz auf der Welle
  g.save(); g.globalCompositeOperation = 'lighter';
  g.strokeStyle = `rgba(210,175,255,${0.7 * f})`; g.lineWidth = 1.3;
  for (let r = 1; r <= 3; r++) { g.beginPath(); crest.forEach(([x, y], i) => { const xx = x - r * 7 + Math.sin(y * 0.15 + t * 10 + r) * 2.5; i ? g.lineTo(xx, y * (1 - r * 0.06)) : g.moveTo(xx, y * (1 - r * 0.06)); }); g.stroke(); }
  // Schaumkrone vorne
  g.strokeStyle = `rgba(240,225,255,${0.95 * f})`; g.lineWidth = 2.6; g.beginPath(); crest.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  g.strokeStyle = `rgba(255,110,220,${0.7 * f})`; g.lineWidth = 7; g.stroke(); g.strokeStyle = `rgba(255,255,255,${0.9 * f})`; g.lineWidth = 1.4; g.stroke();
  for (let i = 1; i < N; i += 2) { const [x, y] = crest[i], q = (t * 3 + i * 0.37) % 1; g.fillStyle = `rgba(230,210,255,${(1 - q) * f})`; circ(g, x + q * 10, y + Math.sin(i + t * 5) * 3, 1.6 * (1 - q) + 0.4); }
  g.restore();
  // lebendig: Augen öffnen sich in der Welle, Krallen greifen nach vorne
  for (let k = 0; k < 3; k++) { const u = (k - 1) * 0.55, y = u * hw, x = (1 - u * u) * (10 + hw * 0.22) - 12, o = clamp(Math.sin(t * 6 + k * 2) * 1.5 + 0.6, 0, 1);
    sw2Eye(g, x, y, 4.5 + hw * 0.035, o, x + 50, y, '#ff6ad8', f); }
  g.strokeStyle = `rgba(14,6,26,${f})`; g.lineWidth = 2;
  for (let k = 0; k < 4; k++) { const u = (k / 3) * 1.6 - 0.8, y = u * hw, x = (1 - u * u) * (10 + hw * 0.22) + 2, s = Math.sin(t * 10 + k);
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y + s * 4, x + 13, y + s * 6); g.moveTo(x + 7, y + s * 2); g.lineTo(x + 11, y + s * 2 - 3); g.stroke(); }
  g.restore();
  // Tropfen, die abreißen und schweben
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 6; k++) { const u = ((k * 0.37 + w.t * 2) % 1) * 2 - 1, d = 30 + ((k * 13) % 20) + w.t * 40, ca = Math.cos(w.a), sa = Math.sin(w.a);
    const x = w.x - ca * d - sa * u * hw, y = w.y - sa * d + ca * u * hw - w.t * 20; g.fillStyle = `rgba(${SDW_RGB},${0.6 * f})`; circ(g, x, y, 1.8); }
  g.restore();
}
function sw2WaveHit(w, e) { // Treffer über die ganze, wachsende Breite
  const dx = e.x - w.x, dy = e.y - w.y, al = dx * Math.cos(w.a) + dy * Math.sin(w.a), pe = -dx * Math.sin(w.a) + dy * Math.cos(w.a);
  return al > -34 - e.r && al < 26 + e.r && Math.abs(pe) < sw2WaveHW(w) + e.r;
}

/* ---------- Schattenschwert: fast lebendig ---------- */
WF[SDW_K] = g => { // Tintenklinge: passend zur Schattengestalt
  const t = time;
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.65 + Math.sin(t * 3) * 0.2; g.drawImage(glowSpr(SDW_COL), -14, -40, 28, 44); g.restore();
  g.lineCap = 'round'; g.lineJoin = 'round';
  // Schleier-Fetzen, die von der Klinge wehen
  for (let k = 0; k < 3; k++) { const y0 = -8 - k * 5; g.fillStyle = `rgba(20,8,40,${0.55 - k * 0.1})`; g.beginPath(); g.moveTo(-2.5, y0);
    g.quadraticCurveTo(-8 - Math.sin(t * 3 + k) * 2, y0 + 1, -12 - k * 1.5 + Math.sin(t * 4 + k) * 2, y0 + 4 + Math.sin(t * 2.5 + k) * 2); g.quadraticCurveTo(-7, y0 + 3, -2.5, y0 + 3.5); g.closePath(); g.fill(); }
  // Klinge aus fließender Tinte, leicht gebogen
  const blade = () => { // schmal, lang und flüssig: die Ränder wabern, die Spitze zerfließt
    g.beginPath(); g.moveTo(0.6 + Math.sin(t * 5) * 0.8, -35 - Math.sin(t * 6) * 1.2);
    for (let i = 0; i <= 12; i++) { const u = i / 12, y = -32 + i * 2.45; g.lineTo(2.1 * Math.min(1, 0.35 + u * 1.6) + Math.sin(t * 8 + i * 1.1) * 0.65 + Math.sin(t * 3.3 + i * 0.4) * 0.35, y); }
    g.lineTo(1.8, -3); g.lineTo(-1.8, -3);
    for (let i = 12; i >= 0; i--) { const u = i / 12, y = -32 + i * 2.45; g.lineTo(-2.1 * Math.min(1, 0.35 + u * 1.6) - Math.sin(t * 7 + i * 1.4) * 0.65 - Math.sin(t * 2.9 + i * 0.5) * 0.35, y); } g.closePath(); };
  blade(); const bl = g.createLinearGradient(0, -36, 0, -3); bl.addColorStop(0, 'rgba(40,16,80,.35)'); bl.addColorStop(0.35, 'rgba(14,4,30,.8)'); bl.addColorStop(1, 'rgba(5,1,12,.95)'); g.fillStyle = bl; g.fill();
  // Tropfen lösen sich von den Rändern und schweben weg
  for (let k = 0; k < 5; k++) { const q = (t * 0.7 + k / 5) % 1, sd = k % 2 ? 1 : -1, y = -30 + k * 5.5 - q * 6, x = sd * (2.4 + q * 4) + Math.sin(t * 3 + k) * 0.6;
    g.fillStyle = `rgba(20,6,40,${0.8 * (1 - q)})`; g.beginPath(); g.ellipse(x, y, 0.8 * (1 - q * 0.5), 1.1 * (1 - q * 0.5), 0, 0, TAU); g.fill(); }
  // Rauchfäden steigen von der Spitze
  g.strokeStyle = 'rgba(30,12,60,.5)'; g.lineWidth = 0.9; for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(0.4, -34); g.quadraticCurveTo(2 + Math.sin(t * 3 + k * 2) * 2.5, -38, 0.5 + Math.sin(t * 2 + k * 3) * 3, -42 - k * 2); g.stroke(); }
  const pat = sw2InkPat(g);
  g.save(); blade(); g.clip();
  if (pat) { g.save(); g.globalAlpha *= 0.7; g.translate(0, -t * 9); g.scale(0.1, 0.1); g.fillStyle = pat; g.fillRect(-60, (-40 + t * 9) / 0.1, 120, 420); g.restore(); }
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,90,200,${0.45 + Math.sin(t * 4) * 0.3})`; g.lineWidth = 0.7;
  g.beginPath(); g.moveTo(0, -31); g.quadraticCurveTo(-1, -22, 0.4, -14); g.quadraticCurveTo(1, -8, -0.3, -4); g.moveTo(0.3, -20); g.lineTo(1.3, -23); g.stroke();
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; blade(); g.strokeStyle = `rgba(190,150,255,${0.6 + Math.sin(t * 5) * 0.2})`; g.lineWidth = 0.6; g.stroke(); g.restore();
  // blinzelndes Auge in der Klinge
  const bl2 = (t * 0.35 + 0.2) % 1, o = bl2 > 0.94 ? Math.abs(bl2 - 0.97) / 0.03 : 1, lk = Math.sin(t * 1.3) * 0.8;
  g.fillStyle = '#e8dcff'; g.beginPath(); g.ellipse(0, -18, 1.3, 0.9 * o, 0, 0, TAU); g.fill();
  if (o > 0.3) { g.fillStyle = '#ff3a9a'; circ(g, lk * 0.6, -18, 0.6); g.fillStyle = '#000'; g.fillRect(lk * 0.6 - 0.15, -18.6, 0.3, 1.2); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ff6ad8'), -3.5, -21.5, 7, 7); g.restore();
  // Parierstange: zwei eingerollte Tintenranken mit Glut an den Spitzen
  for (const s2 of [-1, 1]) { const tx = s2 * (8 + Math.sin(t * 3 + s2) * 0.6), ty = -6 - Math.sin(t * 2.5 + s2) * 0.8;
    g.strokeStyle = '#000'; g.lineWidth = 2.8; g.beginPath(); g.moveTo(0, -2.5); g.quadraticCurveTo(s2 * 5, -1, tx, ty); g.quadraticCurveTo(tx + s2 * 1.5, ty - 2.5, tx - s2 * 1.2, ty - 2.2); g.stroke();
    g.strokeStyle = '#1e0e38'; g.lineWidth = 1.6; g.stroke();
    g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(SDW_COL), tx - s2 * 1.2 - 3, ty - 5.2, 6, 6); g.restore(); }
  g.fillStyle = '#05010c'; g.beginPath(); g.ellipse(0, -2.2, 2.4, 1.7, 0, 0, TAU); g.fill();
  g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(SDW_COL), -4, -6, 8, 8); g.restore();
  // Griff: umwickelt mit Schattenbändern, Knauf als glühende Seele
  rr(g, -1.8, 0, 3.6, 9, 1.2); g.lineWidth = 1; fs(g, '#120822', '#000');
  g.strokeStyle = SDW_COL; g.lineWidth = 0.8; for (let y = 1.6; y < 9; y += 2.2) ln(g, -1.5, y, 1.5, y + 0.8);
  g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ff6ad8'), -5, 7.5, 10, 10); g.restore();
  g.fillStyle = '#f4e8ff'; circ(g, 0, 12.4, 1.6); g.fillStyle = '#2a0a3a'; circ(g, 0.3, 12.2, 0.6);
  // Tinte tropft
  const q = (t * 0.9) % 1; g.fillStyle = `rgba(14,4,28,${1 - q})`; g.beginPath(); g.ellipse(0.4, -6 + q * 14, 0.7, 1.1, 0, 0, TAU); g.fill();
};

/* ---------- Rüstung Schattenmantel: eine echte Schattengestalt ---------- */
function sw2ShadowForm(g, x, y, face, sc, st) { // realistische Schattengestalt: weiche Ränder, echte Körperform, zerfließt am Boden
  st = st || {}; const t = st.t || time, mv = !!st.moving, wk = mv ? Math.sin(t * 12) : 0, br = Math.sin(t * 2.2) * 0.4, ta = st.throwing > 0 ? -1.4 : 0.15 + wk * 0.2;
  g.save(); g.translate(x, y); g.scale(face * sc, sc); g.lineJoin = 'round'; g.lineCap = 'round';
  // Schattenlache, in die die Füße übergehen
  const pg = g.createRadialGradient(0, 14, 1, 0, 14, 17); pg.addColorStop(0, 'rgba(4,0,10,.85)'); pg.addColorStop(1, 'rgba(4,0,10,0)');
  g.fillStyle = pg; g.beginPath(); g.ellipse(0, 14, 17, 5.5, 0, 0, TAU); g.fill();
  sw2Aura(g, t, mv, true);
  const head = [0.6, -26 + br * 0.3], neck = [0.2, -21.5 + br * 0.2];
  const shL = [-5.8, -19.2 + br * 0.2], shR = [6, -19 + br * 0.2], hip = [0, -2.5];
  const leg = s => { const k = s * wk; return [[s * 2.2, hip[1]], [s * 2.4 + k * 3.2, 5.5 - Math.abs(k) * 0.6], [s * 2.2 + k * 4.5, 13]]; };
  const armB = [[shL[0] + 0.6, shL[1] + 1], [-7.6 + wk * 2, -10.5], [-7.2 + wk * 3.2, -3.5]];
  const elb = [shR[0] + Math.cos(ta + 1.2) * 6.5, shR[1] + Math.sin(ta + 1.2) * 6.5], hand = [elb[0] + Math.cos(ta + 0.4) * 6, elb[1] + Math.sin(ta + 0.4) * 6];
  const armF = [[shR[0] - 0.4, shR[1] + 1], elb, hand];
  const line = (P, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(P[0][0], P[0][1]); g.quadraticCurveTo(P[1][0], P[1][1], P[2][0], P[2][1]); g.stroke(); };
  const torso = () => { g.beginPath(); g.moveTo(neck[0] - 1.6, neck[1]); g.quadraticCurveTo(-3.5, shL[1] - 0.8, shL[0], shL[1]); g.quadraticCurveTo(shL[0] - 1, -12, -4.3, -7.5); g.quadraticCurveTo(-5.4, -4, -4.6, hip[1]);
    g.lineTo(4.6, hip[1]); g.quadraticCurveTo(5.4, -4, 4.3, -7.5); g.quadraticCurveTo(shR[0] + 1, -12, shR[0], shR[1]); g.quadraticCurveTo(3.6, shR[1] - 0.8, neck[0] + 1.6, neck[1]); g.closePath(); };
  // drei Schichten: Dunst, Halbschatten, Kernschatten → weiche Ränder statt harter Umrisse
  for (const [add, al, col] of [[2.6, 0.16, '42,16,80'], [1.2, 0.38, '18,6,38'], [0, 0.96, '5,1,12']]) {
    const c = `rgba(${col},${al})`; g.strokeStyle = c; g.fillStyle = c;
    for (const s of [-1, 1]) { const L = leg(s); line(L, 3.4 + add * 2 - 0); }
    line(armB, 2.6 + add * 2);
    torso(); g.fill(); g.lineWidth = add * 2 + 0.01; if (add) g.stroke();
    g.lineWidth = 2.8 + add * 2; g.beginPath(); g.moveTo(neck[0], neck[1] + 1); g.lineTo(head[0], head[1] + 3); g.stroke();
    g.beginPath(); g.ellipse(head[0], head[1], 4.2 + add, 4.9 + add, 0.1, 0, TAU); g.fill();
  }
  sw2Robe(g, t, mv, head, shL, shR);
  sw2Hood(g, t, mv, head);
  for (const [add, al, col] of [[2.6, 0.16, '42,16,80'], [1.2, 0.38, '18,6,38'], [0, 0.96, '5,1,12']]) { g.strokeStyle = `rgba(${col},${al})`; line(armF, 2.6 + add * 2); }
  // Füße zerfließen in Rauch
  for (const s of [-1, 1]) { const f = leg(s)[2]; for (let k = 0; k < 3; k++) { const q = (t * 0.9 + k / 3 + (s > 0 ? 0.5 : 0)) % 1;
    g.fillStyle = `rgba(14,4,28,${0.55 * (1 - q)})`; g.beginPath(); g.ellipse(f[0] + Math.sin(t * 3 + k) * 2 + q * s * 3, f[1] - q * 4, 2.4 + q * 3, 1.4 + q * 1.4, 0, 0, TAU); g.fill(); } }
  // Lichtsaum am Rücken und am Kopf
  g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(170,130,255,${0.35 + Math.sin(t * 3) * 0.12})`; g.lineWidth = 0.6;
  g.beginPath(); g.moveTo(shL[0] + 0.5, shL[1] - 0.3); g.quadraticCurveTo(shL[0] - 1, -12, -4.4, -7.5); g.quadraticCurveTo(-5.5, -4, -4.6, hip[1]); g.stroke();
  // Augen: zwei schmale, leuchtende Schlitze
  g.globalAlpha *= 0.8 + Math.sin(t * 1.7) * 0.2; g.drawImage(glowSpr(SDW_COL), head[0] - 0.4, head[1] - 4.2, 8, 7);
  g.restore();
  g.fillStyle = '#efe6ff'; g.beginPath(); g.ellipse(head[0] + 2.2, head[1] - 0.8, 0.95, 0.4, -0.15, 0, TAU); g.fill(); g.beginPath(); g.ellipse(head[0] + 4.4, head[1] - 0.6, 0.8, 0.36, 0.15, 0, TAU); g.fill();
  // Waffe in der vorderen Hand
  if (!(st.throwing > 0) && st.weapon) { g.save(); g.translate(hand[0] + 1, hand[1] + 1); g.rotate(-0.1); g.scale(0.66, 0.66); drawWeaponShape(g, st.weapon, st.metal || '#cfd6dc', st.elem ? ELEM[st.elem].col : null); g.restore(); }
  // Schattenfetzen lösen sich von Kopf und Schultern
  for (let k = 0; k < 6; k++) { const q = (t * 0.55 + k / 6) % 1, bx = [-4, 4, -1, 2, -6, 5][k], by = [-28, -29, -31, -24, -19, -19][k];
    g.fillStyle = `rgba(16,6,32,${0.5 * (1 - q)})`; g.beginPath(); g.ellipse(bx - q * (6 + k) - (mv ? q * 6 : 0), by - q * 12 + Math.sin(t * 2 + k) * 1.5, 1.6 + q * 2.6, 1 + q * 1.6, -0.4, 0, TAU); g.fill(); }
  sw2Aura(g, t, mv, false);
  g.restore();
}
function sw2InkPat(g) { // Tintentextur, je Zeichenfläche einmal
  if (!SW2.ink) { try { sw2Tiles(); } catch (err) { return null; } }
  if (!g.__sw2Ink) g.__sw2Ink = g.createPattern(SW2.ink, 'repeat');
  return g.__sw2Ink;
}
function sw2Aura(g, t, mv, back) {
  g.save(); g.globalCompositeOperation = 'lighter';
  if (back) {
    g.globalAlpha *= 0.35 + Math.sin(t * 2) * 0.1; g.drawImage(glowSpr(SDW_COL), -26, -44, 52, 66); g.globalAlpha = 1;
    // Ring aus Schattenflammen am Boden
    g.strokeStyle = `rgba(${SDW_RGB},.55)`; g.lineWidth = 0.9; g.setLineDash([4, 3]); g.lineDashOffset = -t * 14; g.beginPath(); g.ellipse(0, 14, 15, 4.6, 0, 0, TAU); g.stroke(); g.setLineDash([]);
    for (let k = 0; k < 9; k++) { const a = t * 0.9 + k * TAU / 9, bx = Math.cos(a) * 15, by = 14 + Math.sin(a) * 4.6, h = 7 + Math.sin(t * 5 + k * 1.7) * 3;
      g.strokeStyle = `rgba(${k % 3 ? SDW_RGB : '255,110,210'},${0.35 + Math.sin(t * 4 + k) * 0.15})`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + Math.sin(t * 3 + k) * 2, by - h * 0.6, bx + Math.sin(t * 4 + k) * 1.5, by - h); g.stroke(); }
  } else {
    // aufsteigende Aura-Flammen entlang der Gestalt
    for (let k = 0; k < 7; k++) { const q = (t * 0.8 + k / 7) % 1, x = [-7, 7, -5, 5, -2, 3, 0][k] + Math.sin(t * 2 + k) * 1.5, y0 = [-6, -6, -16, -16, -26, -27, -33][k];
      g.strokeStyle = `rgba(${k % 2 ? SDW_RGB : '200,150,255'},${(1 - q) * 0.45})`; g.lineWidth = 1.3 * (1 - q) + 0.3; g.beginPath(); g.moveTo(x, y0 - q * 10); g.quadraticCurveTo(x + Math.sin(t * 5 + k) * 2.5, y0 - q * 10 - 4, x + Math.sin(t * 3 + k) * 1.5, y0 - q * 10 - 8); g.stroke(); }
    for (let k = 0; k < 5; k++) { const a = t * 1.6 + k * TAU / 5, x = Math.cos(a) * 12, y = -12 + Math.sin(a) * 4 + Math.sin(t * 2 + k) * 6; g.drawImage(glowSpr(SDW_COL), x - 3, y - 3, 6, 6); g.fillStyle = '#e8dcff'; circ(g, x, y, 0.5); }
  }
  g.restore();
}
function sw2Hood(g, t, mv, head) { // Kapuze mit spitzem, nach hinten wehendem Zipfel
  const hx = head[0], hy = head[1], dr = mv ? -3 : -1, sw = Math.sin(t * 2.4) * 1.2;
  const path = () => { g.beginPath(); g.moveTo(hx - 5.5, hy + 6.5); g.quadraticCurveTo(hx - 7.5, hy - 1, hx - 5, hy - 5.5);
    g.quadraticCurveTo(hx - 7 + dr, hy - 9, hx - 10 + dr * 2 + sw, hy - 9.5 + sw * 0.5); g.quadraticCurveTo(hx - 4, hy - 8.5, hx + 1, hy - 7.2);
    g.quadraticCurveTo(hx + 5.6, hy - 6, hx + 6.4, hy - 1.5); g.quadraticCurveTo(hx + 6.6, hy + 3, hx + 4.6, hy + 5.6); g.quadraticCurveTo(hx + 6.5, hy + 7, hx + 6.2, hy + 8.5); g.lineTo(hx - 5.5, hy + 8.5); g.closePath(); };
  path(); g.fillStyle = 'rgba(30,12,60,.3)'; g.strokeStyle = 'rgba(30,12,60,.3)'; g.lineWidth = 2.6; g.fill(); g.stroke();
  path(); const hg = g.createLinearGradient(hx - 6, hy - 8, hx + 6, hy + 8); hg.addColorStop(0, '#1e0c38'); hg.addColorStop(1, '#06020e'); g.fillStyle = hg; g.fill();
  const pat = sw2InkPat(g); if (pat) { g.save(); path(); g.clip(); g.globalAlpha *= 0.5; g.translate(0, -t * 4); g.scale(0.16, 0.16); g.fillStyle = pat; g.fillRect((hx - 12) / 0.16, (hy - 12 + t * 4) / 0.16, 24 / 0.16, 24 / 0.16); g.restore(); }
  g.save(); g.globalCompositeOperation = 'lighter'; path(); g.strokeStyle = `rgba(170,130,255,${0.45 + Math.sin(t * 3) * 0.15})`; g.lineWidth = 0.6; g.stroke();
  g.strokeStyle = `rgba(${SDW_RGB},.35)`; g.beginPath(); g.moveTo(hx - 4.5, hy - 5); g.quadraticCurveTo(hx - 1, hy - 3, hx + 0.5, hy + 5); g.stroke(); g.restore();
  // dunkle Gesichtsöffnung
  const fg = g.createRadialGradient(hx + 3.4, hy - 0.4, 0.5, hx + 3.4, hy - 0.4, 4); fg.addColorStop(0, '#000'); fg.addColorStop(1, 'rgba(0,0,0,.6)');
  g.fillStyle = fg; g.beginPath(); g.ellipse(hx + 3.3, hy - 0.2, 2.9, 4.1, 0.08, 0, TAU); g.fill();
}
function sw2Robe(g, t, mv, head, shL, shR) { // geisterhaftes Gewand aus Tinte, Saum weht nach hinten
  const drift = mv ? -5 : -1.5, P = [];
  P.push([shR[0] + 0.5, shR[1] + 0.5]); P.push([7.5, -6]); P.push([9 + Math.sin(t * 2.4) * 0.8, 6]);
  for (let i = 0; i <= 8; i++) { const u = i / 8, x = 10 - u * 22 + drift * u, y = 15 + (i % 2 ? -3.5 : 2) + Math.sin(t * 5 + i * 1.3) * 1.8 + u * 1.5; P.push([x + Math.sin(t * 3 + i) * 1.2, y]); }
  P.push([-11 + drift, 3 + Math.sin(t * 2) * 1.5]); P.push([-8 + drift * 0.4, -8]); P.push([shL[0] - 0.5, shL[1] + 0.5]);
  const path = () => { g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.lineTo(P[P.length - 1][0], P[P.length - 1][1]); g.closePath(); };
  // Kapuzen-Schleier vom Hinterkopf
  g.fillStyle = 'rgba(16,6,32,.75)'; g.beginPath(); g.moveTo(head[0] - 3.8, head[1] - 3); g.quadraticCurveTo(head[0] - 9 + drift, head[1] + 2, head[0] - 13 + drift * 1.5 + Math.sin(t * 3) * 2, head[1] + 14);
  g.quadraticCurveTo(head[0] - 6 + drift * 0.5, head[1] + 8, head[0] - 2.5, head[1] + 4); g.closePath(); g.fill();
  path(); g.fillStyle = 'rgba(30,12,60,.28)'; g.fill(); g.strokeStyle = 'rgba(30,12,60,.25)'; g.lineWidth = 3; g.stroke();
  path(); const rg = g.createLinearGradient(0, -20, 0, 16); rg.addColorStop(0, 'rgba(10,3,20,.92)'); rg.addColorStop(0.65, 'rgba(14,5,28,.72)'); rg.addColorStop(1, 'rgba(20,8,40,.25)'); g.fillStyle = rg; g.fill();
  const pat = sw2InkPat(g);
  g.save(); path(); g.clip();
  if (pat) { g.save(); g.globalAlpha *= 0.55; g.translate(-t * 4, -t * 6); g.scale(0.22, 0.22); g.fillStyle = pat; g.fillRect((-20 + t * 4) / 0.22, (-40 + t * 6) / 0.22, 40 / 0.22, 70 / 0.22); g.restore(); }
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${SDW_RGB},${0.3 + Math.sin(t * 2.5) * 0.12})`; g.lineWidth = 0.6;
  for (let k = 0; k < 5; k++) { const x0 = -6 + k * 3; g.beginPath(); g.moveTo(x0, -16); g.bezierCurveTo(x0 + Math.sin(t * 2 + k) * 3, -6, x0 - Math.sin(t * 1.7 + k) * 3, 4, x0 + drift * 0.6 + Math.sin(t * 2.3 + k) * 2, 16); g.stroke(); }
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; path(); g.strokeStyle = `rgba(170,130,255,${0.4 + Math.sin(t * 3) * 0.15})`; g.lineWidth = 0.6; g.stroke(); g.restore();
  // Tintentropfen fallen vom Saum
  for (let k = 0; k < 3; k++) { const q = (t * 0.8 + k / 3) % 1, x = -8 + k * 7 + drift * 0.5; g.fillStyle = `rgba(8,2,16,${1 - q})`; g.beginPath(); g.ellipse(x, 15 + q * 6, 0.9, 1.4, 0, 0, TAU); g.fill(); }
}
{
  const _dd = drawDwarf;
  drawDwarf = function (g, x, y, face, sc, o_, st) {
    if (!o_ || o_.id !== 'schattenmantel') return _dd.apply(this, arguments);
    const menu = g !== ctx; // in Menükarten kleiner, damit Kapuze und Aura nicht abgeschnitten werden
    try { sw2ShadowForm(g, x, y + (menu ? 3 * sc : 0), face, sc * (menu ? 0.8 : 1.1), st); } catch (err) { console.warn(err); }
  };
  if (OUTFIT.schattenmantel) OUTFIT.schattenmantel.desc = 'Du wirst selbst zum Schatten: ein lebendiger Leib aus Rauch mit glühenden Augen.';
}

/* ---------- Begleiter Schemen: gruseliger + Schattenschlund ---------- */
function sw2PetSchemen(g, t, f, mv) { // Schemen: ein dünner, gebückter Schatten, der neben dir schwebt
  g.save(); g.translate(0, -24 + Math.sin(t * 2.2) * 2.5); g.scale(f, 1); g.lineCap = 'round'; g.lineJoin = 'round';
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.4 + Math.sin(t * 2.5) * 0.12; g.drawImage(glowSpr(SDW_COL), -18, -30, 36, 48);
  g.strokeStyle = `rgba(${SDW_RGB},.45)`; g.lineWidth = 0.8; g.setLineDash([3, 2.5]); g.lineDashOffset = -t * 12; g.beginPath(); g.ellipse(0, 24, 10, 3, 0, 0, TAU); g.stroke(); g.setLineDash([]); g.restore();
  const tl = mv ? 5 : 0, hb = Math.sin(t * 1.6) * 0.6;
  const body = () => { g.beginPath(); g.moveTo(3.2, -12.5 + hb); g.quadraticCurveTo(-1, -15.5 + hb, -4.5, -12.5); g.quadraticCurveTo(-7.5, -6, -5.5, 0);
    g.quadraticCurveTo(-5 - tl * 0.5, 6, -9 - tl + Math.sin(t * 3) * 2, 14 + Math.sin(t * 2.6) * 1.5); g.quadraticCurveTo(-3, 8, 0.5, 3); g.quadraticCurveTo(3.5, -3, 4.2, -8); g.closePath(); };
  const arm = (dx, ph, al) => { const sx = 2 + dx, sy = -10 + hb, ex = 7.5 + dx + Math.sin(t * 2 + ph) * 1.2, ey = -4 + Math.sin(t * 2.4 + ph) * 1.5, hx = 10.5 + dx + (mv ? 1.5 : 0), hy = 2 + Math.sin(t * 2.4 + ph) * 2;
    g.strokeStyle = `rgba(5,1,12,${al})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(ex, ey, hx, hy); g.stroke();
    g.strokeStyle = `rgba(30,12,60,${al * 0.35})`; g.lineWidth = 3.2; g.stroke();
    g.strokeStyle = `rgba(5,1,12,${al})`; g.lineWidth = 0.7; for (let k = -1.5; k <= 1.5; k++) { const a = 1.2 + k * 0.35; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(hx + Math.cos(a) * 2, hy + Math.sin(a) * 2, hx + Math.cos(a - 0.5) * 4.2, hy + Math.sin(a - 0.5) * 4.2 + 0.8); g.stroke(); } };
  arm(-3.5, 1.3, 0.55);
  for (const [add, al, col] of [[2.4, 0.16, '42,16,80'], [1.1, 0.38, '18,6,38'], [0, 0.96, '5,1,12']]) {
    const c = `rgba(${col},${al})`; g.fillStyle = c; g.strokeStyle = c;
    body(); g.fill(); if (add) { g.lineWidth = add * 2; g.stroke(); }
    g.beginPath(); g.ellipse(3.6, -15.5 + hb, 3.3 + add, 4.3 + add, 0.35, 0, TAU); g.fill();
  }
  const pat = sw2InkPat(g); if (pat) { g.save(); body(); g.clip(); g.globalAlpha *= 0.5; g.translate(0, -t * 5); g.scale(0.15, 0.15); g.fillStyle = pat; g.fillRect(-90, (-20 + t * 5) / 0.15, 180, 260); g.restore(); }
  arm(0, 0, 0.96);
  g.save(); g.globalCompositeOperation = 'lighter'; body(); g.strokeStyle = `rgba(170,130,255,${0.4 + Math.sin(t * 3) * 0.15})`; g.lineWidth = 0.55; g.stroke();
  // schmale Augen und ein dünnes, gezacktes Grinsen
  g.globalAlpha *= 0.85 + Math.sin(t * 1.9) * 0.15; g.drawImage(glowSpr('#ff4ab8'), 2.5, -20 + hb, 8, 6); g.restore();
  g.fillStyle = '#ffd6f2'; g.beginPath(); g.ellipse(5, -16.8 + hb, 1, 0.38, -0.25, 0, TAU); g.fill(); g.beginPath(); g.ellipse(6.9, -16.2 + hb, 0.8, 0.34, 0.1, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(230,210,255,.7)'; g.lineWidth = 0.4; g.beginPath(); g.moveTo(3.6, -13.4 + hb); for (let k = 1; k <= 6; k++) g.lineTo(3.6 + k * 0.6, -13.4 + hb + (k % 2 ? 0.5 : -0.1) + k * 0.05); g.stroke();
  // Rauch löst sich vom Schweif
  for (let k = 0; k < 4; k++) { const q = (t * 0.7 + k / 4) % 1; g.fillStyle = `rgba(14,4,28,${0.5 * (1 - q)})`; g.beginPath(); g.ellipse(-9 - tl - q * 6 + Math.sin(t * 2 + k) * 1.5, 14 - q * 8, 1.2 + q * 2.4, 0.8 + q * 1.4, 0, 0, TAU); g.fill(); }
  g.restore();
}
petSchemen = sw2PetSchemen;
PETS.schemen.draw = function (g, t, f, mv) { // im Spiel liegt Schemen als dein Schatten auf dem Boden (sw2DrawProjection)
  if (g === ctx && run && state !== 'menu') return;
  return sw2PetSchemen(g, t, f, mv);
};
function sw2DrawProjection() { // Schemen: dein lebendiger Schatten, auf den Boden projiziert
  if (!p || !run || state === 'menu' || typeof petAb !== 'function' || petAb() !== 'schemen') return;
  const g = ctx, t = time, mv = !!p.moving, wk = mv ? Math.sin(t * 12) : 0, M = SW2.maw;
  const fx = p.x, fy = p.y + 14;
  let ax = 0.5 + Math.sin(t * 0.45) * 0.12, ay = 0.62 + Math.sin(t * 0.33) * 0.06, sL = 1;
  if (M) { const dx = M.x - fx, dy = M.y - fy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, M.t * 3) * (M.t > 1.35 ? Math.max(0, 1 - (M.t - 1.35) / 0.5) : 1); let ty = dy / d * 0.9; if (Math.abs(ty) < 0.25) ty = ty < 0 ? -0.25 : 0.25; ax += (dx / d * 0.9 - ax) * k; ay += (ty - ay) * k; sL = 1 + k * 0.8; }
  g.save(); g.translate(fx, fy); g.transform(1, 0, -ax * sL, -ay * sL, 0, 0); g.scale(1.9, 1.9); g.lineCap = 'round'; g.lineJoin = 'round';
  // Figur liegt jetzt auf dem Boden: lokales y < 0 = vom Fuß weg
  const head = [0.5, -27], shL = [-6, -19.5], shR = [6, -19.5];
  const legs = s => [[s * 2.2, -3], [s * 2.4 + s * wk * 3, 5 - 8], [s * 2.2 + s * wk * 4.5, 0]];
  const reach = Math.sin(t * 1.3) * 0.5 + 0.5;
  const body = () => { g.beginPath(); g.moveTo(-1.5, -21.5); g.quadraticCurveTo(-3.5, -20.5, shL[0], shL[1]); g.quadraticCurveTo(-7, -12, -4.4, -7.5); g.quadraticCurveTo(-5.4, -4, -4.6, -2.5);
    g.lineTo(4.6, -2.5); g.quadraticCurveTo(5.4, -4, 4.4, -7.5); g.quadraticCurveTo(7, -12, shR[0], shR[1]); g.quadraticCurveTo(3.6, -20.5, 1.5, -21.5); g.closePath(); };
  for (const [add, al] of [[3.2, 0.12], [1.5, 0.26], [0, 0.62]]) {
    const c = `rgba(4,0,10,${al})`; g.fillStyle = c; g.strokeStyle = c;
    for (const s of [-1, 1]) { g.lineWidth = 3.4 + add * 2; g.beginPath(); g.moveTo(s * 2.2, -3); g.lineTo(s * 2.2 + s * wk * 3, 0); g.stroke(); }
    body(); g.fill(); if (add) { g.lineWidth = add * 2; g.stroke(); }
    g.lineWidth = 2.8 + add * 2; g.beginPath(); g.moveTo(0, -21); g.lineTo(head[0], head[1] + 3); g.stroke();
    g.beginPath(); g.ellipse(head[0], head[1], 4.2 + add, 5 + add, 0, 0, TAU); g.fill();
    // Arme: einer greift lebendig nach vorne
    g.lineWidth = 2.6 + add * 2; g.beginPath(); g.moveTo(shL[0] + 0.5, shL[1] + 1); g.quadraticCurveTo(-8.5 - wk * 2, -12, -7.5 - wk * 3, -4); g.stroke();
    g.beginPath(); g.moveTo(shR[0] - 0.5, shR[1] + 1); g.quadraticCurveTo(10 + reach * 4, -22 - reach * 4, 11 + reach * 6, -31 - reach * 7); g.stroke();
  }
  const pat = sw2InkPat(g);
  if (pat) { g.save(); body(); g.clip(); g.globalAlpha = 0.35; g.translate(0, -t * 5); g.scale(0.2, 0.2); g.fillStyle = pat; g.fillRect(-60, (-40 + t * 5) / 0.2, 120, 300); g.restore(); }
  // Krallenfinger der greifenden Hand
  g.strokeStyle = 'rgba(4,0,10,.6)'; g.lineWidth = 1; const hx = 11 + reach * 6, hy = -31 - reach * 7;
  for (let k = -1.5; k <= 1.5; k++) { g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(hx + k * 1.2, hy - 2.5, hx + k * 2, hy - 4.5 - Math.abs(k) * 0.3); g.stroke(); }
  // Ranken tasten am Rand des Schattens
  for (let k = 0; k < 5; k++) { const bx = [-6.5, 6.5, -5, 5, 0][k], by = [-17, -17, -6, -6, -31][k], a = [-2.6, -0.5, -2.4, -0.7, -1.57][k] + Math.sin(t * 2 + k) * 0.4, L = 5 + Math.sin(t * 1.5 + k * 2) * 2.5;
    g.strokeStyle = 'rgba(4,0,10,.45)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + Math.cos(a) * L * 0.6 + Math.sin(t * 4 + k), by + Math.sin(a) * L * 0.6, bx + Math.cos(a) * L, by + Math.sin(a) * L); g.stroke(); }
  // violetter Lichtsaum und Augen im Schatten
  g.save(); g.globalCompositeOperation = 'lighter'; body(); g.strokeStyle = `rgba(${SDW_RGB},${0.3 + Math.sin(t * 3) * 0.12})`; g.lineWidth = 0.6; g.stroke();
  g.beginPath(); g.ellipse(head[0], head[1], 4.3, 5.1, 0, 0, TAU); g.stroke();
  const ea = 0.7 + Math.sin(t * 1.7) * 0.3; g.globalAlpha = ea; g.drawImage(glowSpr('#ff4ab8'), head[0] - 4, head[1] - 4, 8, 8); g.restore();
  g.fillStyle = `rgba(255,214,242,${ea})`; g.beginPath(); g.ellipse(head[0] - 1.6, head[1] - 0.5, 1, 0.4, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(head[0] + 1.6, head[1] - 0.5, 1, 0.4, 0, 0, TAU); g.fill();
  g.restore();
}
function sw2DrawStream() { // der Schatten fließt über den Boden zum Schlund
  const M = SW2.maw; if (!M || !p) return;
  const g = ctx, open = M.t < 0.35 ? sw2Ease(M.t / 0.35) : M.t > 1.35 ? 1 - sw2Ease((M.t - 1.35) / 0.5) : 1; if (open < 0.03) return;
  const x0 = p.x, y0 = p.y + 14, dx = M.x - x0, dy = M.y - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, px = -uy, py = ux, n = 18, reach = Math.min(1, M.t / 0.3);
  const pts = []; for (let i = 0; i <= n; i++) { const u = i / n * reach, w = Math.sin(u * 9 - time * 8) * 6 * Math.sin(u * Math.PI); pts.push([x0 + dx * u + px * w, y0 + dy * u + py * w, (5 + u * 16) * open]); }
  for (const [al, ad] of [[0.18, 6], [0.6, 0]]) {
    g.beginPath(); pts.forEach(([x, y, w], i) => i ? g.lineTo(x + px * (w + ad), y + py * (w + ad) * 0.5) : g.moveTo(x + px * (w + ad), y + py * (w + ad) * 0.5));
    for (let i = n; i >= 0; i--) { const [x, y, w] = pts[i]; g.lineTo(x - px * (w + ad), y - py * (w + ad) * 0.5); } g.closePath(); g.fillStyle = `rgba(4,0,10,${al})`; g.fill();
  }
  g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${SDW_RGB},${0.4 * open})`; g.lineWidth = 1; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  for (let k = 0; k < 6; k++) { const q = (time * 1.5 + k / 6) % 1, i = Math.floor(q * n * reach); const [x, y] = pts[Math.min(n, i)]; g.fillStyle = `rgba(216,200,255,${0.8 * open})`; circ(g, x, y, 1.3); }
  g.restore();
}
PETS.schemen.desc = 'Ein dünner, gebückter Schatten mit Krallenfingern. Er zieht deine Feinde in die Schattendimension.';
PET_AB.schemen = { n: 'Schattenschlund', d: 'Alle 7 s öffnet sich unter der größten Gegnergruppe ein Schattenschlund: bis zu 4 Gegner werden in die Schattendimension gezogen (600&nbsp;% Angriff oder 35&nbsp;% ihres Lebens, was mehr ist; wer überlebt, wird ausgespuckt und markiert). Elite und Bosse erleiden 250&nbsp;% und das Schattenmal', ic: '{skull}' };
function sw2PetTick(dt) {
  if (SW2.maw) return;
  SW2.pcd -= dt; if (SW2.pcd > 0) return;
  let best = null, bn = 0, bd = 1e9;
  for (const e of enemies) {
    if (!(e.hp > 0) || e.under || e.passive || e.spawnT > 0) continue;
    const dp = Math.hypot(e.x - p.x, e.y - p.y); if (dp > 340) continue;
    let n = 0; for (const o of enemies) if (o.hp > 0 && !o.under && !o.passive && Math.hypot(o.x - e.x, o.y - e.y) < 90) n++;
    if (n > bn || (n === bn && dp < bd)) { best = e; bn = n; bd = dp; }
  }
  if (!best) { SW2.pcd = 0.5; return; }
  let cx = 0, cy = 0, c = 0; for (const o of enemies) if (o.hp > 0 && !o.under && !o.passive && Math.hypot(o.x - best.x, o.y - best.y) < 90) { cx += o.x; cy += o.y; c++; }
  SW2.maw = { x: cx / c, y: cy / c + 6, t: 0, R: Math.min(100, 62 + c * 8), grab: [], done: false, fc: floorCanvas };
  SW2.pcd = 7; sfx('magic');
}
function sw2MawEnd() {
  const M = SW2.maw; if (!M) return;
  for (const G of M.grab) { const e = G.e; if (G.sc0 === undefined) delete e.sc; else e.sc = G.sc0; e.sw2S = false; }
  SW2.maw = null;
}
function sw2MawUpdate(dt) {
  const M = SW2.maw; if (!M) return;
  if (M.fc !== floorCanvas) { sw2MawEnd(); return; }
  M.t += dt;
  if (M.t >= 0.35 && !M.grabbed) {
    M.grabbed = true; sdwInk(M.x, M.y, 1); shake = Math.max(shake, 5); sfx('zap'); addText(M.x, M.y - 50, 'Schattenschlund!', SDW_PALE, true);
    const inR = enemies.filter(e => e.hp > 0 && !e.under && !e.passive && Math.hypot(e.x - M.x, (e.y - M.y) * 1.3) < M.R + e.r).sort((a, b) => Math.hypot(a.x - M.x, a.y - M.y) - Math.hypot(b.x - M.x, b.y - M.y));
    for (const e of inR) {
      if (e.boss || e.elite || e.champ) { damageEnemy(e, sdwDmg(2.5), false, true); sdwMark(e, 4); e.slow = Math.max(e.slow || 0, 1.5); spark(e.x, e.y, SDW_COL, 8, 160, 3, 0.4); continue; }
      if (M.grab.length >= 4) continue;
      e.sw2S = true; M.grab.push({ e, x0: e.x, y0: e.y, sc0: e.sc, b: e.sc || 1, a: rand(0, TAU) });
    }
  }
  if (M.grabbed && !M.done) {
    const k = clamp((M.t - 0.35) / 1.0, 0, 1);
    for (const G of M.grab) { const e = G.e; if (!(e.hp > 0)) continue; e.spawnT = 0.02; e.x = G.x0 + (M.x - G.x0) * sw2Ease(k); e.y = G.y0 + (M.y - G.y0) * sw2Ease(k) + k * 6; e.sc = G.b * (1 - 0.75 * k * k); }
    if (Math.random() < dt * 20) spark(M.x + rand(-M.R, M.R) * 0.6, M.y + rand(-10, 10), SDW_COL, 1, 60, 2, 0.4);
    if (k >= 1) {
      M.done = true; shake = Math.max(shake, 7); sfx('boom'); sw2Rip(M.x, M.y, 10, M.R * 1.8, 0.7, 1);
      for (const G of M.grab) { const e = G.e; if (G.sc0 === undefined) delete e.sc; else e.sc = G.sc0; e.sw2S = false; if (!(e.hp > 0)) continue;
        e.spawnT = 0; damageEnemy(e, Math.max(sdwDmg(6), e.maxHp * 0.35), true, true);
        if (e.hp > 0) { const a = G.a; e.x = M.x + Math.cos(a) * (M.R + 14); e.y = M.y + Math.sin(a) * (M.R + 14) * 0.6; clampRoom(e, false); sdwMark(e, 4); spark(e.x, e.y, '#14081e', 10, 180, 3, 0.4); } }
    }
  }
  if (M.t > 1.85) { SW2.maw = null; }
}
function sw2DrawMaw() {
  const M = SW2.maw; if (!M) return;
  const g = ctx, open = M.t < 0.35 ? sw2Ease(M.t / 0.35) : M.t > 1.35 ? 1 - sw2Ease((M.t - 1.35) / 0.5) : 1, r = M.R * open; if (r < 2) return;
  g.save();
  g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(M.x, M.y, r + 8, (r + 8) * 0.45, 0, 0, TAU); g.fill();
  const gr = g.createRadialGradient(M.x, M.y, 0, M.x, M.y, r); gr.addColorStop(0, '#000'); gr.addColorStop(0.65, '#06020c'); gr.addColorStop(1, '#3a1a6a');
  g.fillStyle = gr; g.beginPath(); for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU, rr_ = r * (1 + Math.sin(a * 6 + time * 4) * 0.05); g.lineTo(M.x + Math.cos(a) * rr_, M.y + Math.sin(a) * rr_ * 0.45); } g.closePath(); g.fill();
  g.globalCompositeOperation = 'lighter';
  g.strokeStyle = `rgba(${SDW_RGB},${0.7 * open})`; g.lineWidth = 2; g.stroke();
  g.strokeStyle = `rgba(255,110,210,${0.35 * open})`; g.lineWidth = 1; g.setLineDash([6, 6]); g.lineDashOffset = time * 30; g.beginPath(); g.ellipse(M.x, M.y, r * 0.8, r * 0.36, 0, 0, TAU); g.stroke(); g.setLineDash([]);
  g.translate(M.x, M.y); g.scale(1, 0.45);
  for (let k = 0; k < 4; k++) { g.strokeStyle = `rgba(${SDW_RGB},${0.4 * open})`; g.lineWidth = 1.5; g.beginPath(); for (let s = 0; s <= 1; s += 0.08) { const a = k * TAU / 4 - time * 4 + s * 4, rr_ = r * 0.9 * (1 - s); s ? g.lineTo(Math.cos(a) * rr_, Math.sin(a) * rr_) : g.moveTo(Math.cos(a) * rr_, Math.sin(a) * rr_); } g.stroke(); }
  g.restore();
  if (M.grabbed && !M.done) sw2Eye(g, M.x, M.y + 2, Math.min(16, r * 0.22), 0.9, p.x, p.y, '#ff3a9a', open);
}
function sw2DrawMawHands() {
  const M = SW2.maw; if (!M || !M.grabbed || M.done) return;
  const k = clamp((M.t - 0.35) / 1.0, 0, 1), g = ctx;
  for (const G of M.grab) { const e = G.e; if (!(e.hp > 0)) continue;
    for (const s of [-1, 1]) { const bx = M.x + Math.cos(G.a + s * 0.5) * M.R * 0.7, by = M.y + Math.sin(G.a + s * 0.5) * M.R * 0.3; sdwHand(g, bx, by, e.x + s * 6 * (1 - k), e.y - 4, 4.5, false, true); } }
}

/* ---------- Anbindung ---------- */
{
  const _fl = sdwFloor;
  sdwFloor = function (g) { // Wände wie zuvor, Boden: tiefe Tinte (der Rest ist lebendig)
    _fl(g);
    g.save();
    const fg = g.createRadialGradient(W / 2, SDW_CY, 30, W / 2, SDW_CY, R.h * 0.8); fg.addColorStop(0, '#140c22'); fg.addColorStop(1, '#030106');
    g.fillStyle = fg; g.fillRect(R.x, R.y, R.w, R.h);
    g.restore();
  };
  const _dlf = drawLiveFloor;
  drawLiveFloor = function () {
    const w = sdwInWorld();
    if (w) try { sw2Init(); sw2Liquid(); sw2FloorRips(); sw2Sigil(); } catch (err) { console.warn(err); }
    _dlf.apply(this, arguments);
    try { if (w) sw2FloorTop(); sw2DrawStream(); sw2DrawMaw(); sw2DrawProjection(); } catch (err) { console.warn(err); }
  };
  const _dl = drawLighting;
  drawLighting = function () {
    if (!sdwInWorld()) return _dl.apply(this, arguments);
    try { sw2Init(); sw2Light(); } catch (err) { console.warn(err); }
  };
  const _rd = runeDraw;
  runeDraw = function () { _rd.apply(this, arguments); try { sw2DrawMawHands(); } catch (err) { } };
  const _up = update;
  update = function (dt) {
    const r = _up.apply(this, arguments);
    if (!(dt > 0) || !p) return r;
    if (state !== 'play') { if (state === 'menu') sw2MawEnd(); return r; }
    try { sw2MawUpdate(dt); if (sdwInWorld()) sw2Update(dt); } catch (err) { console.warn(err); }
    return r;
  };
  const _sr = startRun;
  startRun = function () { sw2Reset(); SW2.S = null; SW2.pcd = 3; return _sr.apply(this, arguments); };
}

/* ---------- Set „Schattenpakt“: Schattendoppelgänger + Schattenflucht ---------- */
const SW2D = { kills: 0, dbl: null, esc: null, escT: -999 };
const SW2D_KILLS = 12, SW2D_LIFE = 7, SW2D_ESC_CD = 90;
const SW2D_TXT = '✦ Set-Effekt Schattendoppelgänger: alle 12 Kills löst sich dein Schatten vom Boden und kämpft 7 s mit, wirft eigene Schattenwellen und zerplatzt am Ende in einer Tintenwolke (200 % Schaden + Schattenmal) · ✦ Schattenflucht: ein tödlicher Treffer macht dich stattdessen zu Schatten (30 % Leben, kurz unverwundbar, alle 90 s)';
function sw2DblSpawn() {
  SW2D.dbl = { x: p.x, y: p.y, t: 0, T: SW2D_LIFE, cd: 0.6, face: p.face || 1, thr: 0, mv: false };
  sfx('magic'); shake = Math.max(shake, 4);
  addText(p.x, p.y - 46, 'Schattendoppelgänger!', SDW_PALE, true);
  spark(p.x, p.y + 8, SDW_COL, 14, 180, 3, 0.5);
}
function sw2DblTarget(d) {
  let best = null, bd = 400;
  for (const e of enemies) { if (!(e.hp > 0) || e.under || e.passive) continue; const k = Math.hypot(e.x - d.x, e.y - d.y); if (k < bd) { bd = k; best = e; } }
  return best;
}
function sw2DblUpdate(dt) {
  const d = SW2D.dbl; if (!d) return;
  d.t += dt; d.thr = Math.max(0, d.thr - dt);
  const tx = p.x - (p.face || 1) * 34, ty = p.y - 8, ox = d.x, oy = d.y, k = Math.min(1, dt * 5);
  d.x += (tx - d.x) * k; d.y += (ty - d.y) * k; d.mv = Math.hypot(d.x - ox, d.y - oy) > dt * 20;
  if (d.t > 0.45 && d.t < d.T - 0.4) {
    d.cd -= dt;
    if (d.cd <= 0) {
      const e = sw2DblTarget(d);
      if (e) { const a = Math.atan2(e.y - d.y, e.x - d.x); d.face = Math.cos(a) >= 0 ? 1 : -1; d.thr = 0.2; d.cd = 0.8;
        SDW_WAVES_FX.push({ x: d.x + Math.cos(a) * 12, y: d.y + Math.sin(a) * 12 - 6, a, t: 0, hit: new Set(), seed: Math.random() * 9, sc: 0.72, dm: 0.55 }); }
      else d.cd = 0.25;
    }
  }
  if (d.t >= d.T) { // zerplatzt in einer Tintenwolke
    for (const e of enemies) if (e.hp > 0 && !e.under && Math.hypot(e.x - d.x, e.y - d.y) < 120 + e.r) { sdwMark(e, 3); e.slow = Math.max(e.slow || 0, 1); damageEnemy(e, sdwDmg(2), false, true); }
    spark(d.x, d.y - 10, SDW_COL, 18, 220, 3, 0.6); SDW_FX.push({ k: 'burst', x: d.x, y: d.y, t: 0, life: 0.6 }); shake = Math.max(shake, 5); sfx('boom');
    SW2D.dbl = null;
  }
}
function sw2DblDraw() {
  const g = ctx, d = SW2D.dbl;
  if (d) {
    const rise = clamp(d.t / 0.45, 0, 1), fade = clamp((d.T - d.t) / 0.4, 0, 1);
    g.save(); g.globalAlpha = 0.82 * fade;
    // Schattenband zum Spieler: der Doppelgänger ist dein abgelöster Schatten
    g.strokeStyle = `rgba(20,6,40,${0.45 * fade})`; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x, p.y + 14);
    g.quadraticCurveTo((p.x + d.x) / 2, Math.max(p.y, d.y) + 22 + Math.sin(time * 3) * 4, d.x, d.y + 14); g.stroke();
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.55 + Math.sin(time * 4) * 0.15; g.drawImage(glowSpr(SDW_COL), d.x - 34, d.y - 40, 68, 68); g.restore();
    g.translate(d.x, d.y + 14); g.scale(1, 0.15 + rise * 0.85); g.translate(-d.x, -d.y - 14);
    sw2ShadowForm(g, d.x, d.y, d.face, 1.1 * 0.92, { t: time + 2.7, moving: d.mv, throwing: d.thr, weapon: SDW_K, metal: '#cfd6dc' });
    g.restore();
  }
  for (const fx of SDW_FX) if (fx.k === 'burst') {
    const q = fx.t / fx.life; g.save(); g.globalAlpha = 1 - q;
    g.fillStyle = 'rgba(8,2,18,.6)'; g.beginPath(); g.ellipse(fx.x, fx.y + 8, 40 + q * 90, (40 + q * 90) * 0.45, 0, 0, TAU); g.fill();
    g.strokeStyle = SDW_PALE; g.lineWidth = 2; g.beginPath(); g.ellipse(fx.x, fx.y + 8, 30 + q * 110, (30 + q * 110) * 0.45, 0, 0, TAU); g.stroke(); g.restore();
  }
  const s = SW2D.esc;
  if (s) { const q = s.t / 1.2; g.save(); g.globalAlpha = Math.max(0, 1 - q);
    g.strokeStyle = SDW_COL; g.lineWidth = 3; g.beginPath(); g.ellipse(p.x, p.y + 10, 20 + q * 90, (20 + q * 90) * 0.4, 0, 0, TAU); g.stroke();
    g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(SDW_COL), p.x - 40, p.y - 50, 80, 80); g.restore(); }
}
{
  const _ke2 = killEnemy;
  killEnemy = function (e) {
    const r = _ke2.apply(this, arguments);
    try { if (run && state === 'play' && e && !e.passive && sdwSet()) { SW2D.kills++; if (SW2D.kills >= SW2D_KILLS && !SW2D.dbl) { SW2D.kills = 0; sw2DblSpawn(); } } } catch (err) { }
    return r;
  };
  const _hp = hurtPlayer;
  hurtPlayer = function (d) {
    try {
      if (run && state === 'play' && !(p.inv > 0) && d > 0 && !cheats().god && sdwSet() && time - SW2D.escT > SW2D_ESC_CD && p.hp - d * (1 - (p.armor || 0)) <= 0) {
        SW2D.escT = time; SW2D.esc = { t: 0 }; p.hp = Math.max(p.hp, p.maxHp * 0.3); p.inv = 1.6; shake = 10; sfx('magic');
        addText(p.x, p.y - 46, 'Schattenflucht!', SDW_PALE, true); spark(p.x, p.y, SDW_COL, 16, 200, 3, 0.5);
        for (const e of enemies) if (e.hp > 0 && !e.under && Math.hypot(e.x - p.x, e.y - p.y) < 140 + e.r) { sdwMark(e, 3); e.slow = Math.max(e.slow || 0, 1.2); }
        return;
      }
    } catch (err) { }
    return _hp.apply(this, arguments);
  };
  const _up = update;
  update = function (dt) {
    const r = _up.apply(this, arguments);
    try {
      if (run && state === 'play') { sw2DblUpdate(dt); if (SW2D.esc) { SW2D.esc.t += dt; if (SW2D.esc.t > 1.2) SW2D.esc = null; } }
      if (SW2D.dbl && !sdwSet()) SW2D.dbl = null;
    } catch (err) { }
    return r;
  };
  const _rd2 = runeDraw;
  runeDraw = function () { _rd2.apply(this, arguments); try { if (run) sw2DblDraw(); } catch (err) { } };
  const _sr2 = startRun;
  startRun = function () { SW2D.kills = 0; SW2D.dbl = null; SW2D.esc = null; SW2D.escT = -999; return _sr2.apply(this, arguments); };
}

{
  if (OUTFIT.schattenmantel) OUTFIT.schattenmantel.bonusTxt += ' · Set „Schattenpakt“: Schattendoppelgänger + Schattenflucht';
  const _wd2 = renderWeaponDetail;
  renderWeaponDetail = function (uid) {
    const r = _wd2.apply(this, arguments);
    try { const it = save.inv.find(i => i.uid === uid); const box = it && it.type === SDW_K && $('pageBody').querySelector('.setBox');
      if (box && !box.querySelector('.sdwFx')) { const d = document.createElement('div'); d.className = 'small sdwFx'; d.style.color = SDW_PALE; d.style.marginTop = '4px'; d.innerHTML = rich(SW2D_TXT); box.appendChild(d); } } catch (err) { }
    return r;
  };
}
