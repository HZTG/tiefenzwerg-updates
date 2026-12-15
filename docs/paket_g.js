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

/* ---------- G2: Neue Götterkräfte für Kapitel 2 (Währung: Götterfunken ✦) ----------
   G3: eigenes Menü im Stil eines Prestige-Baums. In der Mitte sitzt der Götterbaum Yggdrasil –
   ein Tipp darauf öffnet den bekannten Götterbaum. Vier Äste (Ægir, Magni, Líf, Heimdall) und zwei Schlusssteine. */
if (typeof save !== 'undefined') { if (!(save.gf >= 0)) save.gf = 0; if (!save.gp || typeof save.gp !== 'object') save.gp = {}; }
const GP = {
  aegir:   { name: 'Ægirs Brandung',      a: -90, d: 22, par: ['root'], max: 10, base: 3, ic: '{ice}',    col: '#5ad8e0', desc: L => `Alle 8 s rollt eine Welle durch den Raum: ${60 + L * 20} % Angriff Schaden an allen Gegnern` },
  ran:     { name: 'Ráns Netz',           a: -110, d: 33, par: ['aegir'], max: 10, base: 4, ic: '{map}',   col: '#5ad8e0', desc: L => `Alle 12 s fängt ein Netz die 5 nächsten Gegner: ${(2 + L * 0.2).toFixed(1)} s verlangsamt` },
  kessel:  { name: 'Ægirs Braukessel',    a: -70, d: 43, par: ['ran'], max: 10, base: 5, ic: '{sack}',   col: '#5ad8e0', desc: L => `+${L * 5} % Gold und +${L * 5} % Götterfunken` },
  magni:   { name: 'Magnis Kraft',        a: 0, d: 22, par: ['root'], max: 20, base: 2, ic: '{sword}',   col: '#ff8a6a', desc: L => `+${L * 3} % Angriff` },
  modi:    { name: 'Móðis Mut',           a: 20, d: 33, par: ['magni'], max: 20, base: 2, ic: '{heart}',  col: '#ff8a6a', desc: L => `+${L * 3} % Leben` },
  donner:  { name: 'Erbe des Donners',    a: -20, d: 43, par: ['modi'], max: 10, base: 5, ic: '{bolt}',    col: '#ff8a6a', desc: L => `Jeder 10. Treffer ruft einen Blitz: ${150 + L * 15} % Angriff` },
  lif:     { name: 'Lífs Atem',           a: 90, d: 22, par: ['root'], max: 10, base: 3, ic: '{heart}',  col: '#9be070', desc: L => `Heilt ${(L * 1.5).toFixed(1)} % Leben, sobald ein Raum gesäubert ist` },
  sigyn:   { name: 'Sigyns Schale',       a: 70, d: 33, par: ['lif'], max: 10, base: 4, ic: '{shield}',  col: '#9be070', desc: L => `−${(L * 1.5).toFixed(1)} % erlittener Schaden` },
  lifthr:  { name: 'Lífþrasirs Hoffnung', a: 110, d: 43, par: ['sigyn'], max: 5, base: 8, ic: '{star}',   col: '#9be070', desc: L => `Einmal pro Raum bei unter 25 % Leben: 2 s unverwundbar und ${L * 10} % Heilung` },
  hermod:  { name: 'Hermóðrs Ritt',       a: 180, d: 22, par: ['root'], max: 15, base: 2, ic: '{speed}', col: '#ffd86a', desc: L => `+${L * 2} % Angriffstempo` },
  forseti: { name: 'Forsetis Urteil',     a: 200, d: 33, par: ['hermod'], max: 15, base: 3, ic: '{crown}', col: '#ffd86a', desc: L => `+${L * 5} % Schaden gegen Elite-Gegner und Bosse` },
  heimdal: { name: 'Heimdalls Horn',      a: 160, d: 43, par: ['forseti'], max: 10, base: 5, ic: '{sound}', col: '#ffd86a', desc: L => `Beim Betreten eines Raums: alle Gegner 1,5 s verlangsamt und ${50 + L * 15} % Angriff Schaden` },
  krone:   { name: 'Krone von Gimlé',     a: -45, d: 41, par: ['kessel', 'donner'], max: 1, base: 120, key: true, ic: '{crown}', col: '#ffe9a0', desc: () => '+10 % Angriff, Leben und Tempo' },
  mimir:   { name: 'Mímirs Weisheit',     a: 135, d: 41, par: ['lifthr', 'heimdal'], max: 1, base: 100, key: true, ic: '{scroll}', col: '#ffe9a0', desc: () => '+1 Neuwurf der Runenwahl pro Lauf und +15 % Erfahrung' },
};
function gpL(k) { return (save.gp && save.gp[k]) | 0; }
function gpOpen() { return typeof K2_FIRST !== 'undefined' && save.unlocked >= K2_FIRST; }
function gpCost(k) { const n = GP[k], l = gpL(k); return n.key ? n.base : Math.round(n.base * (l + 1)); }
function gpState(k) { const n = GP[k], l = gpL(k); if (l >= n.max) return 'max'; if (l > 0) return 'own'; return n.par.some(q => q === 'root' || gpL(q) > 0) ? 'open' : 'need'; }
/* Startguthaben für alle, die Kapitel 2 schon gespielt haben */
try { if (!save.gfInit) { let n = 0; for (let i = (typeof K2_FIRST !== 'undefined' ? K2_FIRST : 21); i <= 40; i++) if (save.cleared && save.cleared[i]) n += 8; save.gf += n; save.gfInit = 1; } } catch (e) { /* */ }

/* Wirkung: Werte */
{
  const _bs = baseStats;
  baseStats = function () {
    const b = _bs.apply(this, arguments); if (!save.gp) return b;
    const kr = gpL('krone') ? 0.1 : 0;
    b.atk *= (1 + gpL('magni') * 0.03) * (1 + kr);
    b.hp = Math.round(b.hp * (1 + gpL('modi') * 0.03) * (1 + kr));
    b.aspd *= (1 + gpL('hermod') * 0.02) * (1 + kr);
    b.armor = (b.armor || 0) + gpL('sigyn') * 0.015;
    b.bossMul = (b.bossMul || 1) * (1 + gpL('forseti') * 0.05);
    b.gold = (b.gold || 1) * (1 + gpL('kessel') * 0.05);
    if (gpL('mimir')) b.xpMul = (b.xpMul || 1) * 1.15;
    return b;
  };
}
/* Wirkung: im Lauf */
const GPR = { wave: 8, net: 12, hits: 0, fx: [], room: -1, horn: false, hope: false, cleared: false };
{
  const _sr = startRun;
  startRun = function () { GPR.wave = 8; GPR.net = 12; GPR.hits = 0; GPR.fx = []; GPR.room = -1; const r = _sr.apply(this, arguments); if (gpL('mimir') && p) p.rerolls = (p.rerolls || 0) + 1; return r; };
  const _he = hitEnemy;
  hitEnemy = function (e, s) {
    _he.apply(this, arguments);
    const L = gpL('donner'); if (!L || !run || !e) return;
    if (++GPR.hits % 10 === 0 && e.hp > 0) { damageEnemy(e, p.atk * (1.5 + L * 0.15), false); GPR.fx.push({ k: 'bolt', x: e.x, y: e.y, t: 0, life: 0.35, seed: Math.random() * 99 }); spark(e.x, e.y, '#fff17a', 10, 200, 2.5, 0.35); }
  };
  const _up = update;
  update = function (dt) {
    const r = _up.apply(this, arguments);
    if (!run || !p || state !== 'play' || !(dt > 0)) return r;
    if (run.room !== GPR.room) { GPR.room = run.room; GPR.horn = false; GPR.hope = false; GPR.cleared = false; }
    const live = enemies.filter(e => e.hp > 0 && !e.dead && !e.passive);
    // Götterfunken + Lífs Atem beim Säubern
    if (roomCleared && !GPR.cleared) { GPR.cleared = true;
      const lh = gpL('lif'); if (lh && p.hp > 0) { const h = p.maxHp * lh * 0.015; p.hp = Math.min(p.maxHp, p.hp + h); addText(p.x, p.y - 40, `+${fmt(Math.round(h))} ♥`, '#9be070'); }
      if (!run.daily) { let n = 0;
        if (typeof K2_FIRST !== 'undefined' && run.ch >= K2_FIRST && !run.endless) n = rk() === ROOMS ? 6 : rk() === 5 ? 3 : 1;
        else if (run.endless && run.room >= 20 && run.room % 10 === 0) n = 1 + Math.floor(run.room / 100);
        if (n) { const add = n * (1 + gpL('kessel') * 0.05); save.gfFrac = (save.gfFrac || 0) + add; const whole = Math.floor(save.gfFrac); save.gfFrac -= whole; if (whole > 0) { save.gf += whole; run.gfGot = (run.gfGot || 0) + whole; addText(p.x, p.y - 60, `+${whole} ✦ Götterfunken`, '#ffe9a0', true); persist(); } } }
    }
    // Heimdalls Horn
    if (!GPR.horn && roomTime > 0.7) { GPR.horn = true; const L = gpL('heimdal');
      if (L && live.length) { for (const e of live) { e.slow = Math.max(e.slow || 0, 1.5); damageEnemy(e, p.atk * (0.5 + L * 0.15), false); } GPR.fx.push({ k: 'horn', x: p.x, y: p.y, t: 0, life: 0.9 }); sfx('alarm'); } }
    // Ægirs Brandung
    const aL = gpL('aegir');
    if (aL && live.length) { GPR.wave -= dt; if (GPR.wave <= 0) { GPR.wave = 8; GPR.fx.push({ k: 'wave', t: 0, life: 0.9, hit: new Set(), L: aL }); } }
    // Ráns Netz
    const nL = gpL('ran');
    if (nL && live.length) { GPR.net -= dt; if (GPR.net <= 0) { GPR.net = 12;
      const near = live.slice().sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 5);
      for (const e of near) { e.slow = Math.max(e.slow || 0, 2 + nL * 0.2); GPR.fx.push({ k: 'net', e, t: 0, life: 2 + nL * 0.2 }); } } }
    // Lífþrasirs Hoffnung
    const hL = gpL('lifthr');
    if (hL && !GPR.hope && p.hp > 0 && p.hp < p.maxHp * 0.25) { GPR.hope = true; p.inv = Math.max(p.inv || 0, 2); const h = p.maxHp * hL * 0.1; p.hp = Math.min(p.maxHp, p.hp + h); addText(p.x, p.y - 50, 'Lífþrasirs Hoffnung!', '#9be070', true); spark(p.x, p.y, '#c8ffa0', 20, 200, 3, 0.6); }
    // Effekte
    for (let i = GPR.fx.length - 1; i >= 0; i--) { const f = GPR.fx[i]; f.t += dt;
      if (f.k === 'wave') { const y = R.y + R.h - (R.h + 60) * Math.min(1, f.t / f.life); for (const e of live) if (!f.hit.has(e) && e.y > y - 20 && e.y < y + 30) { f.hit.add(e); damageEnemy(e, p.atk * (0.6 + f.L * 0.2), false); spark(e.x, e.y, '#bff4ff', 6, 140, 2.5, 0.3); } }
      if (f.t >= f.life || (f.k === 'net' && (!f.e || f.e.hp <= 0))) GPR.fx.splice(i, 1); }
    return r;
  };
  const _dp = drawPlayer;
  drawPlayer = function () {
    _dp.apply(this, arguments);
    if (state !== 'play' || !GPR.fx.length) return;
    ctx.save();
    try { for (const f of GPR.fx) {
      const k = f.t / f.life;
      if (f.k === 'wave') { const y = R.y + R.h - (R.h + 60) * Math.min(1, k); ctx.globalCompositeOperation = 'lighter';
        const gr = ctx.createLinearGradient(0, y - 10, 0, y + 50); gr.addColorStop(0, 'rgba(200,250,255,.55)'); gr.addColorStop(0.3, 'rgba(90,200,230,.3)'); gr.addColorStop(1, 'rgba(40,120,180,0)'); ctx.fillStyle = gr; ctx.fillRect(R.x, y - 10, R.w, 60);
        ctx.strokeStyle = 'rgba(240,255,255,.8)'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let x = R.x; x <= R.x + R.w; x += 12) ctx.lineTo(x, y - 6 + Math.sin(x * 0.06 + f.t * 12) * 5); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
      else if (f.k === 'net' && f.e) { const e = f.e, rr2 = (e.r || 14) + 8; ctx.strokeStyle = `rgba(230,210,150,${Math.min(1, (f.life - f.t) * 2) * 0.85})`; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(e.x, e.y, rr2, 0, TAU); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6; ctx.moveTo(e.x + Math.cos(a) * rr2, e.y + Math.sin(a) * rr2); ctx.lineTo(e.x - Math.cos(a) * rr2, e.y - Math.sin(a) * rr2); } ctx.stroke(); }
      else if (f.k === 'bolt') { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,250,160,${1 - k})`; ctx.lineWidth = 3; ctx.beginPath(); let x = f.x + 10, y = f.y - 160; ctx.moveTo(x, y);
        for (let i = 1; i <= 6; i++) { x = f.x + Math.sin(f.seed + i * 2.1) * 14 * (1 - i / 6); y = f.y - 160 + i * 160 / 6; ctx.lineTo(x, y); } ctx.stroke(); ctx.lineWidth = 1.2; ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
      else if (f.k === 'horn') { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,220,130,${(1 - k) * 0.8})`; for (let i = 0; i < 3; i++) { ctx.lineWidth = 4 - i; ctx.beginPath(); ctx.arc(f.x, f.y, Math.max(1, 40 + k * 520 - i * 30), 0, TAU); ctx.stroke(); } ctx.globalCompositeOperation = 'source-over'; }
    } } finally { ctx.restore(); }
  };
}

/* ---------- G3: Menü – Prestige-Baum mit dem Götterbaum in der Mitte ---------- */
let GP_VIEW = null;
function gpPos(k) { if (k === 'root') return [50, 50]; const n = GP[k], a = n.a * Math.PI / 180, d = n.d; return [50 + Math.cos(a) * d, 50 + Math.sin(a) * d]; }
const GP_BR = [
  { id: 'aegir', name: 'Ægir', sub: 'Meer & Wellen', col: '#5ad8e0', a: -122, keys: ['aegir', 'ran', 'kessel'] },
  { id: 'magni', name: 'Magni', sub: 'Kraft & Donner', col: '#ff8a6a', a: 32, keys: ['magni', 'modi', 'donner'] },
  { id: 'lif', name: 'Líf', sub: 'Leben & Hoffnung', col: '#9be070', a: 58, keys: ['lif', 'sigyn', 'lifthr'] },
  { id: 'heim', name: 'Heimdall', sub: 'Wacht & Urteil', col: '#ffd86a', a: 212, keys: ['hermod', 'forseti', 'heimdal'] },
];
function gpRender() {
  const open = gpOpen(), spent = Object.keys(GP).reduce((s, k) => s + gpL(k), 0), total = Object.values(GP).reduce((s, n) => s + n.max, 0);
  const nodes = Object.keys(GP).map(k => { const n = GP[k], [x, y] = gpPos(k), st = gpState(k), l = gpL(k);
    return `<button class="gpNode ${st}${n.key ? ' key' : ''}" style="left:${x}%;top:${y}%;--c:${n.col};--p:${Math.round(l / n.max * 100)}%" data-gp="${k}"><span class="gpIc">${st === 'need' ? '{lock}' : n.ic}</span><i>${st === 'max' ? 'MAX' : l + '/' + n.max}</i></button>`; }).join('');
  const labels = GP_BR.map(B => { const r = B.a * Math.PI / 180, d = 40; return `<span class="gpLab" style="left:${Math.max(14, Math.min(86, 50 + Math.cos(r) * d))}%;top:${50 + Math.sin(r) * d}%;--c:${B.col}">${B.name}</span>`; }).join('');
  const legend = GP_BR.map(B => { const sp = B.keys.reduce((a, k) => a + gpL(k), 0), mx = B.keys.reduce((a, k) => a + GP[k].max, 0);
    return `<div class="gpBr" style="--c:${B.col}"><div class="gpBrHead"><b>${B.name}</b><span>${B.sub}</span><em>${sp}/${mx}</em></div><div class="gpBrBar"><i style="width:${sp / mx * 100}%"></i></div>
      ${B.keys.map(k => `<button class="gpRow ${gpState(k)}" data-gp="${k}"><span class="gpRowIc">${GP[k].ic}</span><span class="gpRowTx"><b>${GP[k].name}</b><small>${GP[k].desc(Math.max(1, gpL(k)))}</small></span><span class="gpRowLv">${gpL(k)}/${GP[k].max}</span></button>`).join('')}</div>`; }).join('');
  const keys = ['krone', 'mimir'].map(k => `<button class="gpRow key ${gpState(k)}" data-gp="${k}" style="--c:#ffe9a0"><span class="gpRowIc">${GP[k].ic}</span><span class="gpRowTx"><b>${GP[k].name}</b><small>${GP[k].desc(1)}</small></span><span class="gpRowLv">${gpL(k) ? '✓' : '✦ ' + GP[k].base}</span></button>`).join('');
  pageSet('{tree} Götter', `
    <div class="gpTabs"><button class="btn ${GP_VIEW === 'gp' ? 'gold' : ''}" data-gpv="gp">✦ Götterkräfte</button><button class="btn ${GP_VIEW === 'ygg' ? 'gold' : ''}" data-gpv="ygg">{tree} Götterbaum</button></div>
    <div class="gpHead"><div class="gpSpark"><span class="gpSparkIc">✦</span><div><b>${fmt(save.gf)}</b><small>Götterfunken</small></div></div><div class="gpPts"><b>${spent}</b><small>/ ${total} erweckt</small></div></div>
    <div class="gpWrap" id="gpWrap"><canvas id="gpCv"></canvas>${labels}
      <button class="gpRoot" style="left:50%;top:50%" data-gpv="ygg"><span>{tree}</span><i>Götterbaum</i></button>${nodes}
      ${open ? '' : '<div class="gpLock">{lock} Schließe Level 20 ab, um Kapitel 2 und die Götterkräfte zu öffnen.</div>'}</div>
    <div class="hint">Götterfunken gibt es in Kapitel 2 (jeder Raum, Champions und Endbosse mehr) und im Yggdrasil-Modus alle 10 Räume. Die Mitte öffnet den Götterbaum.</div>
    <div class="gpLegend">${legend}<div class="gpBr gpKeys" style="--c:#ffe9a0"><div class="gpBrHead"><b>Schlusssteine</b><span>je zwei Äste verbunden</span></div>${keys}</div></div>`);
  const wrap = $('gpWrap'), cv = $('gpCv'), w = wrap.clientWidth, h = wrap.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
  if (w > 0) { cv.width = w * dpr; cv.height = h * dpr; gpAnimate(cv, w, h, dpr); }
  $('pageBody').querySelectorAll('[data-gpv]').forEach(b => b.onclick = () => { GP_VIEW = b.dataset.gpv; renderPage(); });
  $('pageBody').querySelectorAll('[data-gp]').forEach(b => b.onclick = () => gpOpenNode(b.dataset.gp));
}
function gpDrawBg(g, w, h) {
  const cx = w / 2, cy = h / 2, R0 = Math.min(w, h), rng = mulberry32(77);
  const bg = g.createRadialGradient(cx, cy, 10, cx, cy, R0 * 0.8); bg.addColorStop(0, '#1e2a44'); bg.addColorStop(0.55, '#120e24'); bg.addColorStop(1, '#05040a'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  // Nebel in den Farben der vier Äste
  g.globalCompositeOperation = 'lighter';
  for (const B of GP_BR) { const r = (B.a + (B.id === 'aegir' ? 32 : B.id === 'heim' ? -32 : B.id === 'magni' ? -32 : 32)) * Math.PI / 180;
    for (let k = 0; k < 3; k++) { const d = R0 * (0.22 + k * 0.1), x = cx + Math.cos(r + (rng() - 0.5) * 0.6) * d, y = cy + Math.sin(r + (rng() - 0.5) * 0.6) * d * (h / w), rr = R0 * (0.16 + rng() * 0.12);
      const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, B.col + '30'); gr.addColorStop(1, B.col + '00'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); } }
  // Sterne
  for (let i = 0; i < 220; i++) { const x = rng() * w, y = rng() * h, s = rng(); g.fillStyle = `rgba(255,255,255,${0.12 + s * 0.55})`; g.fillRect(x, y, s > 0.93 ? 2 : 1, s > 0.93 ? 2 : 1);
    if (s > 0.985) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.6; ln(g, x - 4, y + 1, x + 6, y + 1); ln(g, x + 1, y - 4, x + 1, y + 6); } }
  g.globalCompositeOperation = 'source-over';
  // Sonnenstrahlen aus der Mitte
  g.save(); g.translate(cx, cy); for (let i = 0; i < 24; i++) { g.rotate(TAU / 24); const gr = g.createLinearGradient(0, 0, R0 * 0.5, 0); gr.addColorStop(0, 'rgba(160,230,255,.10)'); gr.addColorStop(1, 'rgba(160,230,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(R0 * 0.5, -6); g.lineTo(R0 * 0.5, 6); g.closePath(); g.fill(); } g.restore();
  // Ringe mit Runen
  g.strokeStyle = 'rgba(255,220,150,.12)'; g.lineWidth = 1; for (const f of [0.2, 0.31, 0.42]) { g.beginPath(); g.ellipse(cx, cy, f * w, f * h, 0, 0, TAU); g.stroke(); }
  g.strokeStyle = 'rgba(255,220,150,.22)'; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, cy, 0.475 * w, 0.475 * h, 0, 0, TAU); g.stroke(); g.lineWidth = 0.8; g.beginPath(); g.ellipse(cx, cy, 0.46 * w, 0.46 * h, 0, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(255,220,150,.3)'; g.lineWidth = 1.1; for (let i = 0; i < 32; i++) { const a = i * TAU / 32; drawRune(g, i, cx + Math.cos(a) * 0.4675 * w, cy + Math.sin(a) * 0.4675 * h, 0.9); }
}
function gpAnimate(cv, w, h, dpr) {
  const bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height; const bgc = bg.getContext('2d'); bgc.scale(dpr, dpr); gpDrawBg(bgc, w, h);
  const g = cv.getContext('2d'), cx = w / 2, cy = h / 2, R0 = Math.min(w, h);
  const P = k => { const [x, y] = gpPos(k); return [x / 100 * w, y / 100 * h]; };
  const edges = []; for (const k in GP) for (const q of GP[k].par) { const [x0, y0] = P(q), [x1, y1] = P(k); edges.push({ x0, y0, x1, y1, col: GP[k].col, on: gpL(k) > 0 && (q === 'root' || gpL(q) > 0), avail: q === 'root' || gpL(q) > 0, seed: Math.random() }); }
  let last = 0;
  const step = now => {
    if (!cv.isConnected || curTab !== 'power' || GP_VIEW !== 'gp') return;
    if (now - last < 33) { requestAnimationFrame(step); return; } last = now;
    const t = now / 1000;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.drawImage(bg, 0, 0, w, h);
    // Kanten
    for (const E of edges) {
      g.save(); g.lineCap = 'round';
      if (E.on) { g.strokeStyle = E.col; g.globalAlpha = 0.35; g.lineWidth = 9; g.beginPath(); g.moveTo(E.x0, E.y0); g.lineTo(E.x1, E.y1); g.stroke(); g.globalAlpha = 1; g.lineWidth = 3.5; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1; g.stroke();
        g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 2; k++) { const q = (t * 0.6 + E.seed + k * 0.5) % 1, x = E.x0 + (E.x1 - E.x0) * q, y = E.y0 + (E.y1 - E.y0) * q; g.drawImage(glowSpr(E.col), x - 10, y - 10, 20, 20); g.fillStyle = '#fff'; circ(g, x, y, 1.6); } }
      else { g.strokeStyle = E.avail ? 'rgba(255,225,150,.55)' : 'rgba(255,255,255,.14)'; g.lineWidth = E.avail ? 2 : 1.5; g.setLineDash(E.avail ? [6, 6] : [3, 6]); g.lineDashOffset = E.avail ? -t * 14 : 0; g.beginPath(); g.moveTo(E.x0, E.y0); g.lineTo(E.x1, E.y1); g.stroke(); }
      g.restore();
    }
    // Mitte: pulsierendes Licht und kreisende Runen
    g.save(); g.globalCompositeOperation = 'lighter';
    const pr = R0 * (0.15 + Math.sin(t * 1.6) * 0.01), gl = g.createRadialGradient(cx, cy, 0, cx, cy, pr); gl.addColorStop(0, 'rgba(150,230,255,.5)'); gl.addColorStop(1, 'rgba(150,230,255,0)'); g.fillStyle = gl; g.fillRect(cx - pr, cy - pr, pr * 2, pr * 2);
    g.strokeStyle = 'rgba(170,235,255,.55)'; g.lineWidth = 1.2; for (let i = 0; i < 12; i++) { const a = t * 0.35 + i * TAU / 12; drawRune(g, i, cx + Math.cos(a) * 54, cy + Math.sin(a) * 54, 0.8); }
    g.strokeStyle = 'rgba(170,235,255,.25)'; g.beginPath(); g.arc(cx, cy, 54, 0, TAU); g.stroke();
    g.restore();
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function gpOpenNode(k) {
  const n = GP[k], l = gpL(k), st = gpState(k), cost = gpCost(k), can = gpOpen() && (st === 'own' || st === 'open') && save.gf >= cost;
  const parN = n.par.map(q => q === 'root' ? 'Götterbaum' : GP[q].name).join(' oder ');
  const html = `<div class="center tdIc" style="color:${n.col}">${n.ic}</div>
    <div class="center"><b style="font-size:1rem;color:${n.col}">${n.name}</b> <span class="lv">Stufe ${l} / ${n.max}</span></div>
    <div class="lvbar"><i style="width:${l / n.max * 100}%"></i><span>${l} / ${n.max}</span></div>
    <div class="statgrid"><div><span>Jetzt</span><b class="small">${l ? n.desc(l) : '–'}</b></div><div><span>${l < n.max ? 'Nächste Stufe' : 'Maximal'}</span><b class="small">${n.desc(Math.min(n.max, l + 1))}</b></div></div>
    ${st === 'need' ? `<div class="hint center">{lock} Benötigt zuerst <b>${parN}</b>.</div>` : ''}
    ${st !== 'max' ? `<div class="costs"><span class="${save.gf >= cost ? '' : 'no'}">✦ ${fmt(save.gf)} / ${fmt(cost)}</span></div>` : ''}`;
  const btns = [];
  if (st === 'own' || st === 'open') btns.push({ label: `{up} Erwecken (✦ ${fmt(cost)})`, cls: can ? 'gold' : '', fn: () => {
    if (!can) { sfx('error'); return; } save.gf -= cost; save.gp[k] = l + 1; persist(); sfx('buy'); renderPage(); gpOpenNode(k); } });
  btns.push({ label: 'Schließen', fn: hidePanel });
  showPanel(n.name, html, btns);
}
{
  const _rp = renderPower;
  renderPower = function () {
    if (!GP_VIEW) GP_VIEW = gpOpen() ? 'gp' : 'ygg';
    if (GP_VIEW === 'gp') return gpRender();
    const r = _rp.apply(this, arguments);
    const pb = $('pageBody'); if (pb) { pb.insertAdjacentHTML('afterbegin', rich(`<div class="gpTabs"><button class="btn" data-gpv="gp">✦ Götterkräfte</button><button class="btn gold" data-gpv="ygg">{tree} Götterbaum</button></div>`));
      pb.querySelectorAll('[data-gpv]').forEach(b => b.onclick = () => { GP_VIEW = b.dataset.gpv; renderPage(); }); }
    return r;
  };
}
/* Ergebnis: gesammelte Funken anzeigen */
{
  const _sr = showResult;
  showResult = function () { const r = _sr.apply(this, arguments); try { if (run && run.gfGot) { const pb = $('panelBody'); if (pb) pb.insertAdjacentHTML('beforeend', `<div class="hint center">✦ ${run.gfGot} Götterfunken gesammelt</div>`); } } catch (e) { /* */ } return r; };
}

/* ---------- G4: Runen überarbeitet – schönere Animationen, nützlicher, aber nicht zu stark ---------- */
// 1) zwei aussortierte Runen kommen verbessert zurück
for (const id of ['speed', 'greed']) if (SKILL[id]) { SKILL[id].off = false; }
if (SKILL.speed) { SKILL.speed.rar = 0; SKILL.speed.max = 2; SKILL.speed.desc = '+15 % Laufen und +5 % Ausweichen'; }
if (SKILL.greed) { SKILL.greed.rar = 1; SKILL.greed.desc = '+30 % Gold, Besiegte lassen manchmal Juwelen fallen'; }
Object.assign(SKDESC, {
  speed: m => `+${pc(0.15 * m)} Laufgeschwindigkeit und +${pc(0.05 * m)} Ausweichen`,
  greed: m => `+${pc(0.3 * m)} Gold, 8 % Chance auf 1 Juwel pro Besiegtem`,
  shield: m => `Fängt einen Treffer ab, lädt in ${(6.5 / m).toFixed(1)} s neu`,
  execute: m => `Richtet Gegner unter ${pc(0.15 * m)} Leben sofort hin (keine Bosse)`,
});
{
  const _as = applySkill;
  applySkill = function (id) {
    const r = _as.apply(this, arguments);
    if (id === 'speed' && p) p.dodge = Math.min(0.6, (p.dodge || 0) + 0.05 * RM('speed'));
    if (p && SKILL[id] && state !== 'menu') G4.fx.push({ k: 'awake', id, rar: SKILL[id].rar || 0, t: 0, life: 1.1, g: g4Glyph(id) });
    return r;
  };
  // Schildwall lädt schneller nach
  const _oh = runeOnHurt;
  runeOnHurt = function (d) { const r = _oh.apply(this, arguments); if (r && p.skills.shield) { p.shieldT = 6.5 / RM('shield'); G4.fx.push({ k: 'shieldPop', t: 0, life: 0.5 }); } return r; };
  // Walkürenurteil: Schwelle 15 % statt 12 %
  const _oh2 = runeOnHit;
  runeOnHit = function (e, d) {
    _oh2.apply(this, arguments);
    if (p.skills.execute && e && e.hp > 0 && !e.boss && e.hp < e.maxHp * 0.15 * RM('execute')) { addText(e.x, e.y - e.r - 20, 'Urteil!', '#fff3b0', true); G4.fx.push({ k: 'judge', x: e.x, y: e.y, t: 0, life: 0.5 }); damageEnemy(e, e.hp + 1, false, true); }
  };
  // Niflheims Atem: Eissplitter fliegen
  const _ah = runeAfterHurt;
  runeAfterHurt = function () { _ah.apply(this, arguments); if (p.skills.frostnova) for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + Math.random() * 0.3; G4.fx.push({ k: 'shard', x: p.x, y: p.y - 6, a, t: 0, life: 0.5 }); } };
}
const G4 = { fx: [] };
function g4Glyph(id) { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h) % 6; }
{
  const _sr = startRun;
  startRun = function () { G4.fx = []; return _sr.apply(this, arguments); };
  const _up = update;
  update = function (dt) { const r = _up.apply(this, arguments); if (dt > 0 && G4.fx.length) for (let i = G4.fx.length - 1; i >= 0; i--) { const f = G4.fx[i]; f.t += dt; if (f.t >= f.life) G4.fx.splice(i, 1); } return r; };
  const _rd = runeDraw;
  runeDraw = function () {
    _rd.apply(this, arguments);
    if (!p || state === 'menu') return;
    ctx.save();
    try {
      // Schildwall: schimmernde Runenkugel mit kreisenden Zeichen
      if (p.skills.shield && (p.shieldT || 0) <= 0) {
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 3; i++) { const a = time * 1.6 + i * TAU / 3; ctx.strokeStyle = 'rgba(200,235,255,.8)'; ctx.lineWidth = 1.2; drawRune(ctx, i * 2, p.x + Math.cos(a) * 30, p.y - 4 + Math.sin(a) * 30, 0.7); }
        ctx.strokeStyle = `rgba(220,245,255,${0.25 + Math.sin(time * 6) * 0.15})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(p.x, p.y - 4, 22, time * 2, time * 2 + 2); ctx.stroke();
        ctx.globalCompositeOperation = 'source-over';
      } else if (p.skills.shield && p.shieldT > 0) { // Ladebalken als feiner Ring
        const k = 1 - p.shieldT / (6.5 / RM('shield')); ctx.strokeStyle = 'rgba(170,220,255,.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y - 4, 26, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0, k)); ctx.stroke();
      }
      // Meteore mit Flammenschweif
      if (p.meteors) for (const m of p.meteors) { const k = clamp(1 - m.t / m.t0, 0, 1), yy = m.y - (1 - k) * 300, xx = m.x + (1 - k) * 90;
        ctx.globalCompositeOperation = 'lighter'; for (let j = 1; j <= 5; j++) { const q = j * 0.04; ctx.fillStyle = `rgba(255,${140 - j * 15},40,${0.32 - j * 0.05})`; circ(ctx, xx + 90 * q, yy - 300 * q, 9 - j); } ctx.globalCompositeOperation = 'source-over'; }
      for (const f of G4.fx) {
        const k = f.t / f.life;
        if (f.k === 'awake') { // Rune erwacht: Zeichen sinkt in den Zwerg, Ring in Seltenheitsfarbe
          const col = (RUNE_RAR[f.rar] || RUNE_RAR[0]).col, y = p.y - 70 + Math.min(1, k * 1.6) * 50, a = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
          ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.55;
          if (f.rar >= 3) { const gr = ctx.createLinearGradient(0, p.y - 200, 0, p.y - 20); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, col + '55'); ctx.fillStyle = gr; ctx.fillRect(p.x - 14, p.y - 200, 28, 180); }
          ctx.drawImage(glowSpr(col), p.x - 26, y - 26, 52, 52);
          ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a; ctx.lineCap = 'round';
          ctx.strokeStyle = '#1a0f08'; ctx.lineWidth = 4.5; drawRune(ctx, f.g, p.x, y, 2.2); ctx.strokeStyle = col; ctx.lineWidth = 2.6; drawRune(ctx, f.g, p.x, y, 2.2); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.9; drawRune(ctx, f.g, p.x, y, 2.2);
          ctx.globalCompositeOperation = 'lighter';
          if (k > 0.5) { const q = (k - 0.5) / 0.5; ctx.strokeStyle = col; ctx.lineWidth = 3 * (1 - q); ctx.beginPath(); ctx.arc(p.x, p.y - 4, 20 + q * 70, 0, TAU); ctx.stroke(); }
          ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        } else if (f.k === 'shieldPop') { ctx.strokeStyle = `rgba(200,235,255,${1 - k})`; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { const a = i * TAU / 6, r = 26 + k * 30; ln(ctx, p.x + Math.cos(a) * 26, p.y - 4 + Math.sin(a) * 26, p.x + Math.cos(a) * r, p.y - 4 + Math.sin(a) * r); } }
        else if (f.k === 'shard') { const d = 20 + k * 130, x = f.x + Math.cos(f.a) * d, y = f.y + Math.sin(f.a) * d; ctx.save(); ctx.translate(x, y); ctx.rotate(f.a); ctx.globalAlpha = 1 - k; ctx.fillStyle = '#e8faff'; ctx.strokeStyle = '#7ac8f0'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(0, -3); ctx.lineTo(-6, 0); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
        else if (f.k === 'judge') { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,243,176,${1 - k})`; ctx.lineWidth = 4; ln(ctx, f.x - 18 + k * 6, f.y - 18, f.x + 18 - k * 6, f.y + 18); ln(ctx, f.x + 18 - k * 6, f.y - 18, f.x - 18 + k * 6, f.y + 18); ctx.globalCompositeOperation = 'source-over'; }
      }
    } finally { ctx.restore(); }
  };
}
