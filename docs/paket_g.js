'use strict';
/* ================= 8.2: Paket G – Kapitel 2 und Götter ================= */

/* ---------- G1: Kapitel-2-Karten abwechslungsreicher ----------
   Je Region vier eigene Raumarten mit passender Anordnung und eigener Bodengestaltung.
   Raster: 10 Spalten × 15 Reihen à 50 px (wie TEMPLATES). Unten in der Mitte startet der Zwerg, oben ist das Tor. */
const G1C = (c, r) => [R.x + c * 50, R.y + 20 + r * 50];
const G1_LAY = {
  see: [
    { id: 'gasse', name: 'Korallengasse', o: [[1, 3, 1, 3], [8, 3, 1, 3], [3, 6, 1, 1], [6, 6, 1, 1], [1, 9, 1, 3], [8, 9, 1, 3]] },
    { id: 'graben', name: 'Tiefseegraben', o: [[0, 6, 3, 1, 'pit'], [4, 6, 2, 1, 'pit'], [7, 6, 3, 1, 'pit'], [2, 10, 1, 1], [7, 10, 1, 1]] },
    { id: 'wrack', name: 'Wrackdeck', o: [[2, 4, 2, 1], [6, 4, 2, 1], [4, 8, 2, 1]] },
    { id: 'muscheln', name: 'Muschelfeld', o: [[1, 2, 1, 1], [5, 3, 1, 1], [8, 5, 1, 1], [2, 7, 1, 1], [6, 8, 1, 1], [3, 11, 1, 1], [8, 11, 1, 1]] },
  ],
  wiese: [
    { id: 'acker', name: 'Ackerfurchen', o: [[0, 4, 3, 1], [6, 4, 4, 1], [1, 8, 3, 1], [7, 8, 3, 1]] },
    { id: 'teich', name: 'Dorfteich', o: [[3, 5, 4, 3, 'pit'], [1, 11, 1, 1], [8, 11, 1, 1]] },
    { id: 'gabel', name: 'Weggabelung', o: [[1, 3, 2, 2], [7, 3, 2, 2], [4, 8, 2, 1]] },
    { id: 'kreis', name: 'Steinkreis', o: [[4, 3, 1, 1], [2, 4, 1, 1], [7, 4, 1, 1], [1, 7, 1, 1], [8, 7, 1, 1], [2, 10, 1, 1], [7, 10, 1, 1]] },
  ],
  hain: [
    { id: 'lichtung', name: 'Lichtung', o: [[1, 3, 1, 1], [8, 3, 1, 1], [0, 6, 1, 1], [9, 6, 1, 1], [1, 9, 1, 1], [8, 9, 1, 1]] },
    { id: 'moor', name: 'Moorpfad', o: [[0, 3, 3, 2, 'pit'], [6, 3, 4, 2, 'pit'], [3, 7, 4, 1, 'pit'], [0, 9, 2, 2, 'pit'], [8, 9, 2, 2, 'pit']] },
    { id: 'wurzeln', name: 'Wurzelwald', o: [[2, 3, 1, 1], [5, 2, 1, 1], [7, 4, 1, 1], [1, 6, 1, 1], [4, 6, 1, 1], [8, 7, 1, 1], [2, 9, 1, 1], [6, 9, 1, 1]] },
    { id: 'pilze', name: 'Pilzhain', o: [[2, 4, 1, 1], [7, 4, 1, 1], [4, 7, 2, 2, 'pit']] },
  ],
  gimle: [
    { id: 'saeulen', name: 'Säulenhalle', o: [[1, 3, 1, 1], [8, 3, 1, 1], [1, 6, 1, 1], [8, 6, 1, 1], [1, 9, 1, 1], [8, 9, 1, 1]] },
    { id: 'inseln', name: 'Wolkeninseln', o: [[0, 4, 3, 3, 'pit'], [7, 4, 3, 3, 'pit'], [3, 9, 4, 1, 'pit']] },
    { id: 'sonnenhof', name: 'Sonnenhof', o: [[3, 4, 1, 1], [6, 4, 1, 1], [2, 7, 1, 1], [7, 7, 1, 1], [3, 10, 1, 1], [6, 10, 1, 1]] },
    { id: 'brunnen', name: 'Lichtbrunnen', o: [[1, 4, 2, 1], [7, 4, 2, 1], [1, 9, 2, 1], [7, 9, 2, 1]] },
  ],
};
let G1_FORCE = null; // nur zum Testen
{
  const _mo = makeObstacles;
  makeObstacles = function (boss) {
    run.g1 = null;
    if (boss || typeof k2On !== 'function' || !k2On() || !G1_LAY[CH.k2] || (!G1_FORCE && Math.random() < 0.3)) return _mo.apply(this, arguments);
    const L = (G1_FORCE && G1_LAY[CH.k2].find(l => l.id === G1_FORCE)) || pick(G1_LAY[CH.k2]), mirror = Math.random() < 0.5;
    run.g1 = { id: L.id, name: L.name, mirror };
    return L.o.map(([c, r, w, h, kind]) => ({ x: R.x + (mirror ? 10 - c - w : c) * 50, y: R.y + 20 + r * 50, w: w * 50, h: h * 50, kind: kind || 'rock', seed: Math.random() * 1000 }));
  };
}
/* Bodengestaltung je Raumart (wird ins Bodenbild gemalt, kostet im Spiel nichts) */
function g1Path(g, pts, w, col, edge) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [lw, c] of [[w + 6, edge], [w, col]]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
}
function g1Carpet(g, x, y0, y1, w, c1, c2) {
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - w / 2 + 3, y0 + 3, w, y1 - y0);
  g.fillStyle = c1; g.fillRect(x - w / 2, y0, w, y1 - y0);
  g.fillStyle = c2; g.fillRect(x - w / 2, y0, 5, y1 - y0); g.fillRect(x + w / 2 - 5, y0, 5, y1 - y0);
  g.strokeStyle = c2; g.lineWidth = 1.5; for (let y = y0 + 30; y < y1 - 10; y += 60) { g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x + 12, y); g.lineTo(x, y + 12); g.lineTo(x - 12, y); g.closePath(); g.stroke(); }
}
const G1_DECO = {
  gasse(g, rng) { // heller Sandweg durch die Mitte, Seesterne
    g1Path(g, [[W / 2, R.y + R.h], [W / 2 + 20, R.y + 520], [W / 2 - 20, R.y + 260], [W / 2, R.y]], 70, 'rgba(230,210,160,.22)', 'rgba(230,210,160,.1)');
    for (let i = 0; i < 6; i++) k2Star(g, W / 2 + (rng() - 0.5) * 90, R.y + 80 + rng() * 600, 6 + rng() * 4, pick2(['#ff8a5a', '#ffb05a', '#ff6a8a'], rng), rng() * 6);
  },
  graben(g, rng) { // Planken-Brücken über die Lücken
    for (const c of [3, 6]) { const cx = R.x + c * 50 + 25, y = R.y + 20 + 6 * 50;
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(cx - 26, y - 8, 54, 68);
      for (let k = 0; k < 6; k++) { g.fillStyle = shade('#7a5a3a', rng() * 20 - 10); g.fillRect(cx - 24, y - 6 + k * 11, 48, 9); }
      g.strokeStyle = '#c8b890'; g.lineWidth = 2; ln(g, cx - 26, y - 8, cx - 26, y + 60); ln(g, cx + 26, y - 8, cx + 26, y + 60); }
  },
  wrack(g, rng) { // großes Holzdeck mit Mast und Anker
    const x0 = R.x + 50, y0 = R.y + 150, w = R.w - 100, h = 430;
    g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, x0 + 4, y0 + 6, w, h, 10); g.fill();
    for (let y = y0; y < y0 + h; y += 16) { g.fillStyle = shade('#6a4a2e', rng() * 24 - 12); g.fillRect(x0, y, w, 14); g.fillStyle = '#2a1a0e'; for (let x = x0 + (y / 16 % 2) * 40; x < x0 + w; x += 80) { g.fillRect(x, y, 2, 14); circ(g, x + 6, y + 7, 1.1); } }
    g.strokeStyle = '#2a1a0e'; g.lineWidth = 3; rr(g, x0, y0, w, h, 10); g.stroke();
    g.save(); g.translate(x0 + w * 0.7, y0 + h * 0.55); g.rotate(-0.6); g.fillStyle = '#4a3020'; g.fillRect(-140, -9, 280, 18); g.fillStyle = '#5a3a26'; g.fillRect(-140, -9, 280, 6); g.restore();
    g.save(); g.translate(x0 + 50, y0 + h - 60); g.strokeStyle = '#3a3a40'; g.lineWidth = 5; g.lineCap = 'round'; ln(g, 0, -26, 0, 20); g.beginPath(); g.arc(0, 4, 18, 0.2, Math.PI - 0.2); g.stroke(); ln(g, -10, -16, 10, -16); g.beginPath(); g.arc(0, -32, 6, 0, TAU); g.stroke(); g.restore();
  },
  muscheln(g, rng) { // Riesenmuscheln mit Perlen
    for (let i = 0; i < 4; i++) { const x = R.x + 70 + rng() * (R.w - 140), y = R.y + 100 + rng() * 520; g.save(); g.translate(x, y); g.rotate((rng() - 0.5) * 0.8);
      g.fillStyle = 'rgba(0,0,0,.25)'; ell(g, 3, 6, 24, 10); g.fillStyle = '#e8c8d8'; g.beginPath(); g.ellipse(0, 0, 22, 14, 0, Math.PI, 0); g.fill(); g.strokeStyle = '#a87890'; g.lineWidth = 1;
      for (let k = 1; k < 6; k++) ln(g, 0, 0, Math.cos(Math.PI + k * Math.PI / 6) * 20, Math.sin(Math.PI + k * Math.PI / 6) * 13);
      g.fillStyle = '#fff4ff'; circ(g, 0, 2, 4.5); g.fillStyle = 'rgba(255,255,255,.9)'; circ(g, -1.4, 0.8, 1.4); g.restore(); glowProps.push({ x, y: y + 2, r: 16, col: '255,230,255', sp: 1 + rng() }); }
  },
  acker(g, rng) { // Ackerfurchen mit Ähren
    for (let y = R.y + 90; y < R.y + R.h - 120; y += 26) { g.fillStyle = 'rgba(90,60,30,.35)'; g.fillRect(R.x + 10, y, R.w - 20, 10);
      g.lineWidth = 1.3; for (let x = R.x + 16; x < R.x + R.w - 16; x += 14 + rng() * 10) { k2Blade(g, x, y + 4, 9 + rng() * 5, 'rgba(220,200,110,.8)', (rng() - 0.5) * 4); if (rng() < 0.3) { g.fillStyle = '#e8d070'; ell(g, x, y - 8, 1.6, 3.4); } } }
  },
  teich(g, rng) { // Weg rund um den Teich, Bänke
    const [x0, y0] = G1C(3, 5), cx = x0 + 100, cy = y0 + 75;
    g.strokeStyle = 'rgba(200,170,110,.35)'; g.lineWidth = 34; g.beginPath(); g.ellipse(cx, cy, 150, 115, 0, 0, TAU); g.stroke();
    g1Path(g, [[W / 2, R.y + R.h], [W / 2, cy + 115]], 34, 'rgba(200,170,110,.35)', 'rgba(0,0,0,0)');
    for (const s of [-1, 1]) { g.fillStyle = '#6a4a2a'; g.fillRect(cx + s * 175 - 6, cy - 22, 12, 44); g.fillStyle = '#8a6a3a'; g.fillRect(cx + s * 175 - 9, cy - 22, 18, 6); }
    for (let i = 0; i < 18; i++) { const a = rng() * TAU; k2Flower(g, cx + Math.cos(a) * (175 + rng() * 30), cy + Math.sin(a) * (135 + rng() * 25), pick2(['#ffffff', '#ffe070', '#ff9ac0'], rng), 1); }
  },
  gabel(g, rng) { // Kreuzweg mit Wegweiser
    const col = 'rgba(190,160,100,.4)', ed = 'rgba(120,90,50,.25)', my = R.y + 20 + 6 * 50 + 25;
    g1Path(g, [[R.x, my + 30], [W / 2, my], [R.x + R.w, my - 30]], 40, col, ed);
    g.save(); g.translate(W / 2 + 40, my - 34); g.fillStyle = 'rgba(0,0,0,.3)'; ell(g, 2, 34, 12, 4); g.fillStyle = '#5a3a1a'; g.fillRect(-2.5, -30, 5, 64);
    g.fillStyle = '#9a7a4a'; g.beginPath(); g.moveTo(-22, -28); g.lineTo(16, -28); g.lineTo(24, -22); g.lineTo(16, -16); g.lineTo(-22, -16); g.closePath(); g.fill(); g.strokeStyle = '#3a2410'; g.lineWidth = 1.2; g.stroke();
    g.beginPath(); g.moveTo(22, -10); g.lineTo(-16, -10); g.lineTo(-24, -4); g.lineTo(-16, 2); g.lineTo(22, 2); g.closePath(); g.fillStyle = '#8a6a3a'; g.fill(); g.stroke(); g.restore();
  },
  kreis(g, rng) { // leuchtender Runenkreis in der Mitte
    const cx = W / 2, cy = R.y + 20 + 7 * 50 + 25;
    g.strokeStyle = 'rgba(255,220,120,.35)'; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, cy, 120, 120, 0, 0, TAU); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, cy, 100, 100, 0, 0, TAU); g.stroke();
    g.save(); g.strokeStyle = 'rgba(255,220,120,.55)'; g.lineWidth = 1.6; for (let k = 0; k < 8; k++) { const a = k * TAU / 8; drawRune(g, k, cx + Math.cos(a) * 110, cy + Math.sin(a) * 110, 1.1); } g.restore();
    glowProps.push({ x: cx, y: cy, r: 60, col: '255,220,130', sp: 0.6 });
  },
  lichtung(g, rng) { // Sonnenkreis mit Blumen
    const cx = W / 2, cy = R.y + 360, gr = g.createRadialGradient(cx, cy, 20, cx, cy, 190); gr.addColorStop(0, 'rgba(255,250,190,.28)'); gr.addColorStop(1, 'rgba(255,250,190,0)');
    g.fillStyle = gr; g.fillRect(cx - 200, cy - 200, 400, 400);
    for (let i = 0; i < 26; i++) { const a = rng() * TAU, d = rng() * 150; k2Flower(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.9, pick2(['#ffffff', '#ffe070', '#c8a0ff'], rng), 1.1); }
  },
  moor(g, rng) { // Bohlenweg über das Moor
    const sx = W / 2 + 135, pts = [[W / 2, R.y + R.h], [W / 2, R.y + 20 + 8 * 50 + 25], [sx, R.y + 20 + 8 * 50 + 25], [sx, R.y + 20 + 6 * 50 + 25], [W / 2, R.y + 20 + 6 * 50 + 25], [W / 2, R.y]];
    for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], L = Math.hypot(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
      g.save(); g.translate(ax, ay); g.rotate(a); for (let d = 0; d < L; d += 12) { g.fillStyle = shade('#6a5030', rng() * 20 - 10); g.fillRect(d, -18, 10, 36); } g.restore(); }
  },
  wurzeln(g, rng) { // Wurzeln zwischen den Bäumen
    g.strokeStyle = 'rgba(40,28,14,.7)'; g.lineCap = 'round';
    for (let i = 0; i < 14; i++) { const o = obstacles[(rng() * obstacles.length) | 0]; if (!o) break; const x = o.x + 25, y = o.y + 40, a = rng() * TAU, l = 40 + rng() * 60;
      g.lineWidth = 4 + rng() * 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 10, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l * 0.6); g.stroke(); }
  },
  pilze(g, rng) { // Riesenpilze und Feenring
    for (let i = 0; i < 5; i++) k2Mush(g, R.x + 60 + rng() * (R.w - 120), R.y + 100 + rng() * 560, 2 + rng() * 1.2, pick2(['#c84a3a', '#d8a050', '#a070d0'], rng));
    const cx = W / 2, cy = R.y + 20 + 8 * 50; for (let k = 0; k < 16; k++) { const a = k * TAU / 16; k2Mush(g, cx + Math.cos(a) * 95, cy + Math.sin(a) * 70, 0.9, '#e8e0c8'); }
    glowProps.push({ x: cx, y: cy, r: 50, col: '200,255,150', sp: 0.8 });
  },
  saeulen(g, rng) { g1Carpet(g, W / 2, R.y, R.y + R.h, 90, '#a8282a', '#ffd860'); },
  inseln(g, rng) { g1Carpet(g, W / 2, R.y, R.y + 20 + 9 * 50, 70, '#3a5aa8', '#ffe9a0'); },
  sonnenhof(g, rng) { // Sonnenmosaik
    const cx = W / 2, cy = R.y + 20 + 7 * 50 + 25;
    for (let k = 0; k < 16; k++) { const a = k * TAU / 16; g.fillStyle = k % 2 ? 'rgba(255,230,140,.45)' : 'rgba(255,190,80,.4)'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 120, a, a + TAU / 16); g.closePath(); g.fill(); }
    g.fillStyle = '#ffe070'; circ(g, cx, cy, 34); g.strokeStyle = '#a87a20'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 34, 0, TAU); g.stroke(); g.beginPath(); g.arc(cx, cy, 120, 0, TAU); g.stroke();
    glowProps.push({ x: cx, y: cy, r: 70, col: '255,230,140', sp: 0.7 });
  },
  brunnen(g, rng) { // Lichtbrunnen in der Mitte (nur Deko, man kann durchlaufen)
    const cx = W / 2, cy = R.y + 20 + 6 * 50 + 50;
    g.fillStyle = 'rgba(0,0,0,.25)'; ell(g, cx + 3, cy + 6, 62, 38); g.fillStyle = '#e8c860'; ell(g, cx, cy, 60, 36); g.fillStyle = '#7ac8ff'; ell(g, cx, cy, 48, 27);
    g.fillStyle = 'rgba(255,255,255,.5)'; ell(g, cx - 14, cy - 8, 12, 4); g.fillStyle = '#ffe9a0'; circ(g, cx, cy - 4, 7);
    lights.push({ x: cx, y: cy, r: 140, a: 0.9 }); glowProps.push({ x: cx, y: cy - 6, r: 50, col: '200,240,255', sp: 1.2 });
  },
};
{
  const _kf = k2Features;
  k2Features = function (g, rng) {
    const L = run && run.g1;
    if (L && G1_DECO[L.id]) { try { g.save(); G1_DECO[L.id](g, rng); } catch (e) { /* Deko darf nie den Raum kaputt machen */ } finally { g.restore(); } }
    return _kf.apply(this, arguments);
  };
}
/* Name der Raumart kurz einblenden */
{
  const _br = buildRoom;
  buildRoom = function () {
    const r = _br.apply(this, arguments);
    if (run && run.g1 && state === 'play') addText(W / 2, R.y + 70, run.g1.name, '#fff0c0', false);
    return r;
  };
}
