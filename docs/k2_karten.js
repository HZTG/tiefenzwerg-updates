'use strict';
/* =====================================================================
   Kapitel 2 – eigener Kartenstil je Region (statt Minen-Stollen)
   see   : Sandgrund, Korallenriffe, Tiefseegräben, Lichtnetz (Kaustik)
   wiese : Graswiese, Trampelpfad, Findlinge & Ruinen, Teiche, Wolkenschatten
   hain  : Moosboden, Baumstämme, Moorlöcher, Lichtstrahlen & Glühwürmchen
   gimle : Goldfliesen, Säulen, Wolkenlöcher, Sonnenglanz
   ===================================================================== */
function k2On() { return !!(typeof CH !== 'undefined' && CH && CH.k2); }

/* ---------- kleine Zeichenhelfer ---------- */
function k2Blade(g, x, y, h, col, lean) { g.strokeStyle = col; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + lean * 0.4, y - h * 0.6, x + lean, y - h); g.stroke(); }
function k2Shell(g, x, y, s, rng) {
  g.save(); g.translate(x, y); g.rotate((rng() - 0.5) * 1.2); g.fillStyle = shade('#f0d8c0', rng() * 20 - 10);
  g.beginPath(); g.moveTo(0, 2 * s); for (let i = 0; i <= 6; i++) { const a = Math.PI + i * Math.PI / 6; g.lineTo(Math.cos(a) * 4 * s, Math.sin(a) * 4 * s); } g.closePath(); g.fill();
  g.strokeStyle = 'rgba(120,80,60,.6)'; g.lineWidth = 0.6; for (let i = 1; i < 6; i++) { const a = Math.PI + i * Math.PI / 6; ln(g, 0, 2 * s, Math.cos(a) * 3.8 * s, Math.sin(a) * 3.8 * s); }
  g.restore();
}
function k2Star(g, x, y, s, col, rot) {
  g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = col; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? s * 0.42 : s; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; circ(g, Math.cos(a) * s * 0.5, Math.sin(a) * s * 0.5, s * 0.08); }
  g.restore();
}
function k2Coral(g, x, y, s, col, rng) {
  g.strokeStyle = shade(col, -40); g.lineCap = 'round';
  const br = (x0, y0, a, l, w, d) => { const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; g.lineWidth = w + 1.6; g.strokeStyle = shade(col, -45); ln(g, x0, y0, x1, y1); g.lineWidth = w; g.strokeStyle = col; ln(g, x0, y0, x1, y1);
    if (d > 0) { br(x1, y1, a - 0.5 - rng() * 0.3, l * 0.7, w * 0.72, d - 1); br(x1, y1, a + 0.4 + rng() * 0.3, l * 0.68, w * 0.72, d - 1); } else { g.fillStyle = shade(col, 40); circ(g, x1, y1, w * 0.6); } };
  br(x, y, -Math.PI / 2 + (rng() - 0.5) * 0.4, 10 * s, 3.6 * s, 2);
}
function k2Kelp(g, x, y, h, rng, col) {
  g.lineCap = 'round';
  for (const [w, c] of [[5, shade(col, -40)], [3, col]]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(x, y); for (let k = 1; k <= 8; k++) g.lineTo(x + Math.sin(k * 0.9 + x) * 5, y - h * k / 8); g.stroke(); }
  g.fillStyle = shade(col, 15); for (let k = 2; k < 8; k += 2) { const yy = y - h * k / 8, xx = x + Math.sin(k * 0.9 + x) * 5; g.beginPath(); g.ellipse(xx + 4, yy, 5, 2, 0.5, 0, TAU); g.fill(); }
}
function k2Flower(g, x, y, col, s) {
  g.fillStyle = col; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; circ(g, x + Math.cos(a) * 1.8 * s, y + Math.sin(a) * 1.8 * s, 1.4 * s); }
  g.fillStyle = '#ffe070'; circ(g, x, y, 1.1 * s);
}
function k2Mush(g, x, y, s, col) {
  g.fillStyle = '#efe4cc'; g.fillRect(x - 1.2 * s, y - 4 * s, 2.4 * s, 4 * s);
  g.fillStyle = col; g.beginPath(); g.ellipse(x, y - 4 * s, 4 * s, 2.6 * s, 0, Math.PI, 0); g.fill();
  g.fillStyle = 'rgba(255,255,255,.75)'; circ(g, x - 1.5 * s, y - 5 * s, 0.6 * s); circ(g, x + 1.4 * s, y - 5.6 * s, 0.5 * s);
}
function k2Cloud(g, x, y, s, col) {
  g.fillStyle = col; for (const [dx, dy, r] of [[-1, 0.2, 0.75], [-0.35, -0.35, 0.95], [0.4, -0.2, 0.85], [1, 0.25, 0.65], [0, 0.35, 0.9]]) circ(g, x + dx * 20 * s, y + dy * 14 * s, r * 16 * s);
}

/* ---------- Boden je Region ---------- */
function k2FloorSee(g, rng) {
  const gr = g.createLinearGradient(0, R.y, 0, R.y + R.h); gr.addColorStop(0, shade(CH.floor, -18)); gr.addColorStop(0.5, CH.floor); gr.addColorStop(1, shade(CH.floor, 12));
  g.fillStyle = gr; g.fillRect(R.x, R.y, R.w, R.h);
  // Sandrippeln
  g.lineWidth = 1.4;
  for (let y = R.y + 10; y < R.y + R.h; y += 13 + rng() * 6) {
    g.strokeStyle = `rgba(255,240,210,${0.05 + rng() * 0.06})`; g.beginPath(); const ph = rng() * 6;
    for (let x = R.x; x <= R.x + R.w; x += 8) g.lineTo(x, y + Math.sin(x * 0.045 + ph) * 3); g.stroke();
    g.strokeStyle = 'rgba(0,20,30,.12)'; g.beginPath(); for (let x = R.x; x <= R.x + R.w; x += 8) g.lineTo(x, y + 2 + Math.sin(x * 0.045 + ph) * 3); g.stroke();
  }
  // Sandflecken & Kiesel
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${rng() < 0.5 ? '255,235,200' : '20,40,50'},${0.05 + rng() * 0.06})`; ell(g, R.x + rng() * R.w, R.y + rng() * R.h, 14 + rng() * 30, 6 + rng() * 10); }
  for (let i = 0; i < 70; i++) { g.fillStyle = shade(CH.rock, rng() * 30 - 10); ell(g, R.x + rng() * R.w, R.y + rng() * R.h, 1 + rng() * 2, 0.8 + rng()); }
  for (let i = 0; i < 14; i++) k2Shell(g, R.x + 20 + rng() * (R.w - 40), R.y + 30 + rng() * (R.h - 60), 0.9 + rng() * 0.8, rng);
  for (let i = 0; i < 4; i++) k2Star(g, R.x + 30 + rng() * (R.w - 60), R.y + 60 + rng() * (R.h - 120), 5 + rng() * 4, pick2(['#ff8a6a', '#ffb05a', '#e86a9a'], rng), rng() * 3);
  // Seegras-Büschel am Boden
  for (let i = 0; i < 10; i++) { const x = R.x + 20 + rng() * (R.w - 40), y = R.y + 40 + rng() * (R.h - 80); g.lineWidth = 1.6;
    for (let k = 0; k < 6; k++) k2Blade(g, x + (rng() - 0.5) * 10, y, 8 + rng() * 10, `rgba(${90 + rng() * 40 | 0},${170 + rng() * 50 | 0},${120 + rng() * 40 | 0},.75)`, (rng() - 0.5) * 8); }
}
function k2FloorWiese(g, rng) {
  g.fillStyle = CH.floor; g.fillRect(R.x, R.y, R.w, R.h);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${rng() < 0.5 ? '160,200,80' : '30,50,10'},${0.06 + rng() * 0.08})`; ell(g, R.x + rng() * R.w, R.y + rng() * R.h, 20 + rng() * 40, 10 + rng() * 20); }
  // Trampelpfad vom Eingang zum Tor
  const pts = []; for (let k = 0; k <= 10; k++) pts.push([W / 2 + Math.sin(k * 0.7 + rng() * 0.6) * 60 * (k > 0 && k < 10 ? 1 : 0.2), R.y + R.h - k * R.h / 10]);
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [w, c] of [[64, 'rgba(60,40,20,.25)'], [50, shade('#8a6a40', -10)], [40, '#9a7a4a']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
  for (let i = 0; i < 80; i++) { const k = rng() * 10 | 0, [x, y] = pts[k], [x2, y2] = pts[k + 1] || pts[k], t = rng(); g.fillStyle = shade('#9a7a4a', rng() * 30 - 15); ell(g, x + (x2 - x) * t + (rng() - 0.5) * 30, y + (y2 - y) * t, 1.5 + rng() * 2.5, 1 + rng() * 1.5); }
  for (let k = 1; k < 10; k += 2) { const [x, y] = pts[k]; g.fillStyle = shade(CH.rock, 10); rr(g, x - 13, y - 7, 26, 14, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; rr(g, x - 11, y - 6, 22, 4, 2); g.fill(); }
  // Grashalme
  g.lineWidth = 1.2;
  for (let i = 0; i < 1500; i++) {
    const x = R.x + rng() * R.w, y = R.y + rng() * R.h;
    let near = false; for (const [px, py] of pts) if (Math.abs(px - x) < 24 && Math.abs(py - y) < R.h / 20 + 4) { near = true; break; } if (near && rng() < 0.85) continue;
    k2Blade(g, x, y, 4 + rng() * 6, `rgba(${110 + rng() * 70 | 0},${160 + rng() * 60 | 0},${50 + rng() * 40 | 0},${0.5 + rng() * 0.4})`, (rng() - 0.5) * 4);
  }
  for (let i = 0; i < 60; i++) k2Flower(g, R.x + rng() * R.w, R.y + rng() * R.h, pick2(['#ffffff', '#ffd86a', '#ff9ac0', '#a8c8ff', '#ff7a5a'], rng), 0.8 + rng() * 0.5);
}
function k2FloorHain(g, rng) {
  g.fillStyle = CH.floor; g.fillRect(R.x, R.y, R.w, R.h);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${rng() < 0.5 ? '120,170,60' : '10,20,5'},${0.08 + rng() * 0.1})`; const x = R.x + rng() * R.w, y = R.y + rng() * R.h, r = 10 + rng() * 26;
    g.beginPath(); for (let k = 0; k < 9; k++) { const a = k * TAU / 9, q = r * (0.7 + rng() * 0.4); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.7); } g.closePath(); g.fill(); }
  // Laub
  for (let i = 0; i < 160; i++) { g.save(); g.translate(R.x + rng() * R.w, R.y + rng() * R.h); g.rotate(rng() * TAU); g.fillStyle = pick2(['#6a5a2a', '#8a6a2a', '#4a5a20', '#7a4a1a'], rng); g.globalAlpha = 0.45 + rng() * 0.4;
    g.beginPath(); g.ellipse(0, 0, 3.6, 1.6, 0, 0, TAU); g.fill(); g.restore(); }
  g.globalAlpha = 1;
  // Wurzeln, die über den Boden kriechen
  for (let i = 0; i < 4; i++) {
    const sx = rng() < 0.5 ? R.x : R.x + R.w, sy = R.y + 80 + rng() * (R.h - 160), dir = sx < W / 2 ? 1 : -1, len = 80 + rng() * 120;
    for (const [w, c] of [[9, '#1a140a'], [6, '#4a3a22'], [2, 'rgba(255,230,180,.15)']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(sx, sy); g.bezierCurveTo(sx + dir * len * 0.3, sy - 20, sx + dir * len * 0.6, sy + 25, sx + dir * len, sy + (rng() - 0.5) * 30); g.stroke(); }
  }
  for (let i = 0; i < 12; i++) { const x = R.x + 20 + rng() * (R.w - 40), y = R.y + 40 + rng() * (R.h - 80), n = 1 + (rng() * 3 | 0);
    for (let k = 0; k < n; k++) k2Mush(g, x + k * 6 + rng() * 3, y + rng() * 3, 0.9 + rng() * 0.6, pick2(['#c84a3a', '#d8a050', '#e8e0c8', '#9a5ad8'], rng)); }
  // Farn
  for (let i = 0; i < 8; i++) { const x = R.x + 15 + rng() * (R.w - 30), y = R.y + 40 + rng() * (R.h - 80); g.lineWidth = 1.2;
    for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.45, l = 14 + rng() * 6; g.strokeStyle = '#5a8a2a'; ln(g, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l);
      for (let j = 2; j < 7; j++) { const t = j / 7, px = x + Math.cos(a) * l * t, py = y + Math.sin(a) * l * t; g.strokeStyle = '#7aaa3a'; ln(g, px, py, px + Math.cos(a - 1.1) * 4 * (1 - t), py + Math.sin(a - 1.1) * 4 * (1 - t)); ln(g, px, py, px + Math.cos(a + 1.1) * 4 * (1 - t), py + Math.sin(a + 1.1) * 4 * (1 - t)); } } }
}
function k2FloorGimle(g, rng) {
  g.fillStyle = shade(CH.floor, -10); g.fillRect(R.x, R.y, R.w, R.h);
  // Goldfliesen im Rautenmuster
  const s = 34;
  for (let y = R.y - s; y < R.y + R.h + s; y += s / 2) for (let x = R.x - s; x < R.x + R.w + s; x += s) {
    const ox = ((y - R.y) / (s / 2)) % 2 ? s / 2 : 0, cx = x + ox, cy = y;
    g.beginPath(); g.moveTo(cx, cy - s / 2 + 1); g.lineTo(cx + s / 2 - 1, cy); g.lineTo(cx, cy + s / 2 - 1); g.lineTo(cx - s / 2 + 1, cy); g.closePath();
    const gg = g.createLinearGradient(cx - s / 2, cy - s / 2, cx + s / 2, cy + s / 2); gg.addColorStop(0, shade(CH.floor, 40 + rng() * 12)); gg.addColorStop(1, shade(CH.floor, -4 + rng() * 10));
    g.fillStyle = gg; g.fill(); g.strokeStyle = 'rgba(60,40,10,.5)'; g.lineWidth = 1; g.stroke();
    if (rng() < 0.08) { g.fillStyle = 'rgba(255,255,230,.35)'; g.beginPath(); g.moveTo(cx - 6, cy - 3); g.lineTo(cx, cy - 9); g.lineTo(cx + 2, cy - 7); g.lineTo(cx - 4, cy - 1); g.fill(); }
  }
  // Sonnenmosaik in der Mitte
  const mx = W / 2, my = R.y + R.h * 0.45;
  g.save(); g.globalAlpha = 0.5; g.strokeStyle = '#fff0b0'; g.lineWidth = 3; g.beginPath(); g.arc(mx, my, 70, 0, TAU); g.stroke();
  g.lineWidth = 1.5; g.beginPath(); g.arc(mx, my, 40, 0, TAU); g.stroke();
  for (let i = 0; i < 16; i++) { const a = i * TAU / 16; g.beginPath(); g.moveTo(mx + Math.cos(a) * 44, my + Math.sin(a) * 44); g.lineTo(mx + Math.cos(a) * (i % 2 ? 58 : 66), my + Math.sin(a) * (i % 2 ? 58 : 66)); g.stroke(); }
  g.restore();
  glowProps.push({ x: mx, y: my, r: 80, col: '255,230,150', sp: 1.5 });
  // weiche Wolkenfetzen am Rand
  for (let i = 0; i < 10; i++) { const left = rng() < 0.5; k2Cloud(g, left ? R.x + rng() * 30 : R.x + R.w - rng() * 30, R.y + rng() * R.h, 0.7 + rng() * 0.6, 'rgba(255,250,240,.16)'); }
}

/* ---------- Hindernisse je Region ---------- */
function k2Rock(g, o, rng) {
  const reg = CH.k2, cx = o.x + o.w / 2, cy = o.y + o.h / 2;
  if (reg === 'see') { // Riffstein mit Korallen & Anemonen
    const cells = Math.max(1, Math.round(o.w / 50)) * Math.max(1, Math.round(o.h / 50));
    for (let y = o.y; y < o.y + o.h - 1; y += Math.min(50, o.h)) for (let x = o.x; x < o.x + o.w - 1; x += Math.min(50, o.w)) {
      const w = Math.min(50, o.w), h = Math.min(50, o.h), r = Math.min(w, h) / 2 + 2;
      kgPebble(g, x + w / 2, y + h / 2, r, rng);
      g.fillStyle = 'rgba(255,255,255,.08)'; for (let k = 0; k < 4; k++) circ(g, x + w / 2 + (rng() - 0.5) * r, y + h / 2 + (rng() - 0.7) * r * 0.6, 1 + rng() * 1.6);
      if (rng() < 0.8) k2Coral(g, x + w / 2 + (rng() - 0.5) * r, y + h / 2 - r * 0.3, 0.6 + rng() * 0.5, pick2(['#ff7a8a', '#ffa05a', '#c86aff', '#ff6ac0'], rng), rng);
      if (rng() < 0.5) { const ax = x + w / 2 + (rng() - 0.5) * r, ay = y + h / 2 + r * 0.2; g.strokeStyle = '#ff9ad0'; g.lineWidth = 1.6; for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.3; ln(g, ax, ay, ax + Math.cos(a) * 6, ay + Math.sin(a) * 6); } g.fillStyle = '#c84a8a'; ell(g, ax, ay, 4, 2); }
    }
    if (cells > 1) for (let k = 0; k < cells; k++) k2Coral(g, o.x + rng() * o.w, o.y + rng() * o.h, 0.5, pick2(['#ff7a8a', '#ffa05a'], rng), rng);
  } else if (reg === 'wiese') { // Findlinge & Ruinenblöcke mit Moos und Runen
    const ruin = rng() < 0.45;
    for (let y = o.y; y < o.y + o.h - 1; y += Math.min(50, o.h)) for (let x = o.x; x < o.x + o.w - 1; x += Math.min(50, o.w)) {
      const w = Math.min(50, o.w), h = Math.min(50, o.h);
      if (ruin) {
        g.fillStyle = 'rgba(0,0,0,.25)'; rr(g, x + 3, y + h * 0.35 + 4, w - 4, h * 0.65, 4); g.fill();
        g.fillStyle = shade(CH.rock, -30); rr(g, x + 2, y + h * 0.3, w - 4, h * 0.68, 4); g.fill();
        g.fillStyle = shade(CH.rock, 14); rr(g, x + 2, y + 2, w - 4, h * 0.4, 4); g.fill(); g.strokeStyle = '#2a2418'; g.lineWidth = 1.4; rr(g, x + 2, y + 2, w - 4, h - 4, 4); g.stroke();
        g.strokeStyle = 'rgba(0,0,0,.3)'; ln(g, x + w * 0.5, y + h * 0.42, x + w * 0.5, y + h - 4);
        if (rng() < 0.6) { g.save(); g.strokeStyle = 'rgba(255,220,120,.55)'; g.lineWidth = 1.2; drawRune(g, rng() * 8 | 0, x + w / 2, y + h * 0.68, 0.8); g.restore(); }
      } else kgPebble(g, x + w / 2, y + h / 2, Math.min(w, h) / 2 + 2, rng);
      g.fillStyle = 'rgba(110,170,60,.75)'; for (let k = 0; k < 5; k++) circ(g, x + 8 + rng() * (w - 16), y + 6 + rng() * 6, 2 + rng() * 2.5);
      g.lineWidth = 1.2; for (let k = 0; k < 6; k++) k2Blade(g, x + rng() * w, y + h - 2, 4 + rng() * 5, 'rgba(120,180,60,.8)', (rng() - 0.5) * 4);
    }
  } else if (reg === 'hain') { // Baumstämme mit Wurzeln (Draufsicht schräg)
    for (let y = o.y; y < o.y + o.h - 1; y += Math.min(50, o.h)) for (let x = o.x; x < o.x + o.w - 1; x += Math.min(50, o.w)) {
      const w = Math.min(50, o.w), h = Math.min(50, o.h), r = Math.min(w, h) / 2, tx = x + w / 2, ty = y + h / 2;
      g.fillStyle = 'rgba(0,0,0,.35)'; ell(g, tx + 3, ty + r * 0.6, r * 1.15, r * 0.45);
      g.strokeStyle = '#2a1e10'; g.lineWidth = 5; for (let k = 0; k < 5; k++) { const a = Math.PI * 0.1 + k * Math.PI * 0.2; g.beginPath(); g.moveTo(tx, ty + r * 0.2); g.quadraticCurveTo(tx + Math.cos(a) * r * 0.9, ty + r * 0.5, tx + Math.cos(a) * r * 1.25, ty + Math.sin(a) * r * 0.65 + r * 0.2); g.stroke(); }
      const bark = g.createLinearGradient(tx - r, 0, tx + r, 0); bark.addColorStop(0, '#2a1e12'); bark.addColorStop(0.4, '#5a4428'); bark.addColorStop(1, '#2a1e12');
      g.fillStyle = bark; rr(g, tx - r * 0.78, ty - r * 1.1, r * 1.56, r * 1.5, r * 0.3); g.fill(); g.strokeStyle = '#120c06'; g.lineWidth = 1.4; g.stroke();
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; for (let k = 0; k < 4; k++) { const xx = tx - r * 0.6 + k * r * 0.4 + (rng() - 0.5) * 3; ln(g, xx, ty - r * 1.0, xx + (rng() - 0.5) * 4, ty + r * 0.3); }
      g.fillStyle = '#8a7044'; ell(g, tx, ty - r * 1.1, r * 0.78, r * 0.32); g.strokeStyle = '#5a4428'; g.lineWidth = 0.8; for (let k = 1; k < 4; k++) { g.beginPath(); g.ellipse(tx, ty - r * 1.1, r * 0.78 * k / 4, r * 0.32 * k / 4, 0, 0, TAU); g.stroke(); }
      g.fillStyle = 'rgba(120,180,60,.8)'; for (let k = 0; k < 4; k++) circ(g, tx - r * 0.6 + rng() * r * 1.2, ty - r * 0.2 + rng() * r * 0.5, 1.5 + rng() * 2);
      if (rng() < 0.4) k2Mush(g, tx + r * 0.6, ty + r * 0.35, 0.9, '#d8a050');
    }
  } else { // gimle: goldene Säulen
    for (let y = o.y; y < o.y + o.h - 1; y += Math.min(50, o.h)) for (let x = o.x; x < o.x + o.w - 1; x += Math.min(50, o.w)) {
      const w = Math.min(50, o.w), h = Math.min(50, o.h), r = Math.min(w, h) / 2, tx = x + w / 2, ty = y + h / 2;
      g.fillStyle = 'rgba(60,30,0,.3)'; ell(g, tx + 2, ty + r * 0.75, r * 1.05, r * 0.36);
      g.fillStyle = shade(CH.rock, -20); rr(g, tx - r * 0.95, ty + r * 0.35, r * 1.9, r * 0.5, 3); g.fill();
      const sh = g.createLinearGradient(tx - r * 0.6, 0, tx + r * 0.6, 0); sh.addColorStop(0, shade(CH.rock, -30)); sh.addColorStop(0.35, shade(CH.rock, 40)); sh.addColorStop(0.6, shade(CH.rock, 10)); sh.addColorStop(1, shade(CH.rock, -35));
      g.fillStyle = sh; g.fillRect(tx - r * 0.6, ty - r * 1.15, r * 1.2, r * 1.55);
      g.strokeStyle = 'rgba(80,50,10,.45)'; g.lineWidth = 1; for (let k = 1; k < 4; k++) ln(g, tx - r * 0.6 + k * r * 0.3, ty - r * 1.1, tx - r * 0.6 + k * r * 0.3, ty + r * 0.35);
      g.fillStyle = shade(CH.rock, 25); rr(g, tx - r * 0.85, ty - r * 1.3, r * 1.7, r * 0.3, 3); g.fill(); g.strokeStyle = '#4a3010'; g.lineWidth = 1.2; g.stroke();
      g.fillStyle = '#fff6c8'; circ(g, tx - r * 0.25, ty - r * 0.6, 1.3);
      glowProps.push({ x: tx, y: ty - r * 1.2, r: r * 1.2, col: '255,220,130', sp: 1 + rng() });
    }
  }
}
function k2Pit(g, o, rng) {
  const reg = CH.k2;
  if (reg === 'see') { // Tiefseegraben
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, o.x - 5, o.y - 3, o.w + 10, o.h + 8, 14); g.fill();
    const gr = g.createLinearGradient(0, o.y, 0, o.y + o.h); gr.addColorStop(0, '#0a2a3a'); gr.addColorStop(1, '#020a12'); g.fillStyle = gr; rr(g, o.x, o.y, o.w, o.h, 12); g.fill();
    g.strokeStyle = 'rgba(140,230,255,.35)'; g.lineWidth = 1.5; rr(g, o.x + 2, o.y + 2, o.w - 4, o.h - 4, 10); g.stroke();
    for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(160,240,255,.35)'; circ(g, o.x + 8 + rng() * (o.w - 16), o.y + 8 + rng() * (o.h - 16), 1 + rng() * 2); }
    emitters.push({ x: o.x + o.w / 2, y: o.y + o.h / 2, k: 'bubble' });
  } else if (reg === 'wiese') { // Teich mit Seerosen
    g.fillStyle = '#3a4a20'; rr(g, o.x - 4, o.y - 4, o.w + 8, o.h + 8, 16); g.fill();
    const gr = g.createLinearGradient(0, o.y, 0, o.y + o.h); gr.addColorStop(0, '#5a9ab0'); gr.addColorStop(1, '#2a5a70'); g.fillStyle = gr; rr(g, o.x, o.y, o.w, o.h, 14); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.2; for (let i = 0; i < 4; i++) { const x = o.x + 10 + rng() * (o.w - 20), y = o.y + 6 + rng() * (o.h - 12); ln(g, x, y, x + 8 + rng() * 10, y); }
    for (let i = 0; i < Math.max(1, o.w * o.h / 2500); i++) { const x = o.x + 10 + rng() * (o.w - 20), y = o.y + 8 + rng() * (o.h - 16); g.fillStyle = '#5a9a3a'; g.beginPath(); g.arc(x, y, 6, 0.4, TAU - 0.1); g.lineTo(x, y); g.fill(); if (rng() < 0.5) k2Flower(g, x + 2, y - 1, '#ffb0d0', 0.9); }
    g.lineWidth = 1.3; for (let i = 0; i < 14; i++) k2Blade(g, o.x + rng() * o.w, rng() < 0.5 ? o.y + 2 : o.y + o.h + 2, 6 + rng() * 6, '#4a7a2a', (rng() - 0.5) * 5);
  } else if (reg === 'hain') { // Moorloch
    g.fillStyle = '#141a08'; rr(g, o.x - 4, o.y - 4, o.w + 8, o.h + 8, 16); g.fill();
    const gr = g.createRadialGradient(o.x + o.w / 2, o.y + o.h / 2, 4, o.x + o.w / 2, o.y + o.h / 2, Math.max(o.w, o.h) / 2); gr.addColorStop(0, '#2a3a14'); gr.addColorStop(1, '#0e1406');
    g.fillStyle = gr; rr(g, o.x, o.y, o.w, o.h, 14); g.fill();
    for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(160,200,80,.25)'; circ(g, o.x + 6 + rng() * (o.w - 12), o.y + 6 + rng() * (o.h - 12), 1.5 + rng() * 3); }
    emitters.push({ x: o.x + o.w / 2, y: o.y + o.h / 2, k: 'bogbubble' });
  } else { // Wolkenloch: man sieht den Himmel unter Gimlé
    g.fillStyle = 'rgba(255,250,235,.9)'; rr(g, o.x - 6, o.y - 6, o.w + 12, o.h + 12, 18); g.fill();
    const gr = g.createLinearGradient(0, o.y, 0, o.y + o.h); gr.addColorStop(0, '#6aa8e0'); gr.addColorStop(1, '#c8e4ff'); g.fillStyle = gr; rr(g, o.x, o.y, o.w, o.h, 16); g.fill();
    for (let i = 0; i < 3; i++) k2Cloud(g, o.x + rng() * o.w, o.y + rng() * o.h, 0.35, 'rgba(255,255,255,.6)');
    for (let i = 0; i < 12; i++) k2Cloud(g, o.x + rng() * o.w, rng() < 0.5 ? o.y : o.y + o.h, 0.3 + rng() * 0.2, 'rgba(255,252,245,.95)');
  }
}

/* ---------- Ränder, Rückwand & Deko außerhalb ---------- */
function k2Outside(g, rng) {
  const reg = CH.k2;
  const outside = (x, y, m = 4) => !(x > R.x - m && x < R.x + R.w + m && y > R.y - m && y < R.y + R.h + m);
  if (reg === 'see') {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#04141c'); gr.addColorStop(1, '#0a2028'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 380; i++) { const x = rng() * W, y = rng() * H; if (!outside(x, y, 6)) continue; stoneBlob(g, x, y, 5 + rng() * 14, shade(CH.wall, rng() * 26), rng); }
    for (let i = 0; i < 26; i++) { const left = i % 2, x = left ? 4 + rng() * 12 : W - 4 - rng() * 12; k2Kelp(g, x, R.y + 60 + rng() * (R.h - 40), 60 + rng() * 80, rng, pick2(['#3a8a5a', '#2a7a6a', '#5a9a4a'], rng)); }
    for (let i = 0; i < 40; i++) { const x = rng() * W, y = rng() * H; if (!outside(x, y)) continue; g.fillStyle = 'rgba(180,240,255,.25)'; circ(g, x, y, 1 + rng() * 2); }
  } else if (reg === 'wiese') {
    g.fillStyle = '#2a3a14'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 300; i++) { const x = rng() * W, y = rng() * H; if (!outside(x, y, 2)) continue; g.fillStyle = shade('#3a5a1a', rng() * 40 - 10); circ(g, x, y, 6 + rng() * 12); } // Hecke
    for (let i = 0; i < 80; i++) { const x = rng() * W, y = rng() * H; if (!outside(x, y)) continue; k2Flower(g, x, y, pick2(['#ffffff', '#ff9ac0', '#ffd86a'], rng), 0.9); }
    // Holzzaun an den Seiten
    for (const fx of [R.x - 8, R.x + R.w + 8]) { g.fillStyle = '#6a4a2a'; g.fillRect(fx - 2, R.y, 4, R.h); for (let y = R.y + 10; y < R.y + R.h; y += 40) { g.fillStyle = '#7a5a34'; rr(g, fx - 4, y, 8, 22, 2); g.fill(); g.strokeStyle = '#2a1a0a'; g.lineWidth = 1; g.stroke(); } }
  } else if (reg === 'hain') {
    g.fillStyle = '#0a1006'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 18; i++) { const left = i % 2, x = left ? rng() * 16 : W - rng() * 16, w = 18 + rng() * 16; const gr = g.createLinearGradient(x - w, 0, x + w, 0); gr.addColorStop(0, '#120c06'); gr.addColorStop(0.5, '#3a2a18'); gr.addColorStop(1, '#120c06'); g.fillStyle = gr; g.fillRect(x - w / 2, 0, w, H); }
    for (let i = 0; i < 260; i++) { const x = rng() * W, y = rng() * H; if (!outside(x, y, 2)) continue; g.fillStyle = `rgba(${40 + rng() * 40 | 0},${70 + rng() * 60 | 0},${20 + rng() * 20 | 0},.7)`; ell(g, x, y, 6 + rng() * 10, 4 + rng() * 6); }
  } else {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#8ac0f0'); gr.addColorStop(0.5, '#d8ecff'); gr.addColorStop(1, '#ffe8c0'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { const x = rng() * W, y = rng() * H; if (!outside(x, y, 20)) continue; k2Cloud(g, x, y, 0.8 + rng() * 0.8, `rgba(255,${245 + rng() * 10 | 0},${230 + rng() * 25 | 0},.9)`); }
    // goldene Balustrade
    for (const bx of [R.x - 10, R.x + R.w + 10]) { g.fillStyle = '#c8a040'; g.fillRect(bx - 4, R.y - 10, 8, R.h + 10); for (let y = R.y; y < R.y + R.h; y += 26) { g.fillStyle = '#e8c860'; rr(g, bx - 5, y, 10, 18, 4); g.fill(); g.strokeStyle = '#6a4a10'; g.lineWidth = 1; g.stroke(); } }
  }
}
function k2TopWall(g, rng) {
  const reg = CH.k2, y0 = R.y - 58, y1 = R.y - 2;
  if (reg === 'see') { // Schiffsplanken mit Netzen und Muscheln
    for (let y = y0; y < y1; y += 11) { g.fillStyle = shade('#3a3024', rng() * 20 - 10); g.fillRect(R.x - 18, y, R.w + 36, 10); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(R.x - 18, y, R.w + 36, 1.5); }
    g.strokeStyle = 'rgba(200,190,150,.45)'; g.lineWidth = 1; for (let x = R.x - 10; x < R.x + R.w + 10; x += 12) { ln(g, x, y0, x + 12, y1); ln(g, x + 12, y0, x, y1); }
    for (let i = 0; i < 18; i++) k2Shell(g, R.x + rng() * R.w, y0 + 6 + rng() * (y1 - y0 - 10), 1, rng);
    for (const lx of [R.x + 90, R.x + R.w - 90]) { g.fillStyle = 'rgba(120,240,255,.9)'; ell(g, lx, y0 + 30, 7, 5); lights.push({ x: lx, y: y0 + 30, r: 130, a: 0.7 }); glowProps.push({ x: lx, y: y0 + 30, r: 30, col: '120,240,255', sp: 2 }); }
  } else if (reg === 'wiese') { // Palisade mit Ranken
    for (let x = R.x - 18; x < R.x + R.w + 18; x += 13) { g.fillStyle = shade('#7a5a34', rng() * 24 - 12); g.beginPath(); g.moveTo(x, y1); g.lineTo(x, y0 + 8); g.lineTo(x + 6, y0); g.lineTo(x + 12, y0 + 8); g.lineTo(x + 12, y1); g.fill(); g.strokeStyle = '#2a1a0a'; g.lineWidth = 1; g.stroke(); }
    g.strokeStyle = '#5a8a2a'; g.lineWidth = 2; g.beginPath(); for (let x = R.x - 18; x < R.x + R.w + 18; x += 6) g.lineTo(x, y0 + 26 + Math.sin(x * 0.08) * 8); g.stroke();
    for (let x = R.x; x < R.x + R.w; x += 14) { g.fillStyle = '#6aaa3a'; ell(g, x, y0 + 26 + Math.sin(x * 0.08) * 8, 3.5, 2); }
  } else if (reg === 'hain') { // dichtes Geäst
    for (let i = 0; i < 60; i++) { const x = R.x - 18 + rng() * (R.w + 36), y = y0 + rng() * (y1 - y0); g.fillStyle = `rgba(${30 + rng() * 40 | 0},${60 + rng() * 60 | 0},${15 + rng() * 15 | 0},.9)`; ell(g, x, y, 10 + rng() * 14, 6 + rng() * 8); }
    g.strokeStyle = '#2a1e10'; g.lineWidth = 6; g.beginPath(); g.moveTo(R.x - 18, y1 - 10); g.bezierCurveTo(R.x + 120, y0 + 10, R.x + 300, y1, R.x + R.w + 18, y0 + 20); g.stroke();
  } else { // Goldmauer mit Sonnenreliefs
    const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, '#e8c860'); gr.addColorStop(1, '#a87a2a'); g.fillStyle = gr; g.fillRect(R.x - 18, y0, R.w + 36, y1 - y0);
    for (let x = R.x + 30; x < R.x + R.w; x += 80) { g.save(); g.strokeStyle = 'rgba(120,70,10,.6)'; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y0 + 28, 10, 0, TAU); g.stroke(); for (let k = 0; k < 8; k++) { const a = k * TAU / 8; ln(g, x + Math.cos(a) * 13, y0 + 28 + Math.sin(a) * 13, x + Math.cos(a) * 17, y0 + 28 + Math.sin(a) * 17); } g.restore(); }
    g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(R.x - 18, y0 + 2, R.w + 36, 2);
  }
  const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, 'rgba(0,0,0,.4)'); gr.addColorStop(0.4, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(R.x - 18, y0, R.w + 36, y1 - y0);
}

/* ---------- Raum-Merkmale & besondere Zonen ---------- */
function k2Features(g, rng) {
  const reg = CH.k2, boss = rk() === 5 || rk() === ROOMS;
  if (boss) return;
  if (typeof k2AddZone === 'function' && run.room > 1 && rng() < 0.55) k2AddZone(reg, rng);
  if (reg === 'see' && rng() < 0.5) { // versunkenes Wrackteil
    const s = rmSpot(rng, 40); if (s) { g.save(); g.translate(s.x, s.y); g.rotate((rng() - 0.5) * 0.8); for (let k = 0; k < 4; k++) { g.fillStyle = shade('#5a4430', rng() * 20 - 10); g.fillRect(-34, -12 + k * 7, 68, 6); } g.fillStyle = '#2a2a2a'; for (const x of [-28, 0, 28]) for (let k = 0; k < 4; k++) circ(g, x, -9 + k * 7, 1); g.restore(); }
  }
  if (reg === 'wiese' && rng() < 0.45) { // Steinkreis
    const s = rmSpot(rng, 50); if (s) for (let k = 0; k < 7; k++) { const a = k * TAU / 7; kgPebble(g, s.x + Math.cos(a) * 34, s.y + Math.sin(a) * 22, 5, rng); }
  }
  if (reg === 'hain' && rng() < 0.5) { // Hexenring aus Pilzen – nur Deko
    const s = rmSpot(rng, 40); if (s) for (let k = 0; k < 10; k++) { const a = k * TAU / 10; k2Mush(g, s.x + Math.cos(a) * 26, s.y + Math.sin(a) * 16, 0.8, '#e8e0c8'); }
  }
}

/* ---------- renderFloor für Kapitel 2 ---------- */
{
  const _rf = renderFloor;
  renderFloor = function () {
    if (!k2On()) return _rf.apply(this, arguments);
    const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2;
    const g = c.getContext('2d'); g.scale(2, 2); g.lineJoin = 'round';
    const rng = mulberry32(run.ch * 1000 + run.room * 17 + run.seed);
    lights = []; glowProps = []; emitters = []; roomZones = [];
    k2Outside(g, rng);
    g.save(); g.beginPath(); g.rect(R.x, R.y, R.w, R.h); g.clip();
    ({ see: k2FloorSee, wiese: k2FloorWiese, hain: k2FloorHain, gimle: k2FloorGimle })[CH.k2](g, rng);
    k2Features(g, rng);
    // Rand-Schatten
    const sh = (x, y, w, h, x0, y0, x1, y1, a) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x, y, w, h); };
    const sa = CH.k2 === 'gimle' ? 0.25 : CH.k2 === 'wiese' ? 0.35 : 0.6;
    sh(R.x, R.y, R.w, 50, 0, R.y, 0, R.y + 50, sa); sh(R.x, R.y, 30, R.h, R.x, 0, R.x + 30, 0, sa * 0.7); sh(R.x + R.w - 30, R.y, 30, R.h, R.x + R.w, 0, R.x + R.w - 30, 0, sa * 0.7);
    for (const o of obstacles) if (o.kind === 'pit') k2Pit(g, o, rng);
    for (const o of obstacles) if (o.kind === 'rock') k2Rock(g, o, rng);
    g.restore();
    k2TopWall(g, rng);
    if (CH.k2 !== 'gimle' && CH.k2 !== 'wiese') { const vg = g.createRadialGradient(W / 2, R.y + R.h / 2, R.h * 0.3, W / 2, R.y + R.h / 2, R.h * 0.8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); }
    return c;
  };
}

/* ---------- lebendige Ebene: Lichtnetz, Wolkenschatten, Lichtstrahlen, Glanz ---------- */
{
  const _lf = drawLiveFloor;
  drawLiveFloor = function () {
    _lf.apply(this, arguments);
    if (!k2On()) return;
    const reg = CH.k2, q = GFX.quality;
    ctx.save(); ctx.beginPath(); ctx.rect(R.x, R.y, R.w, R.h); ctx.clip();
    if (reg === 'see') { // Kaustik: wandernde Lichtlinien
      ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 2;
      const n = q ? 9 : 5;
      for (let i = 0; i < n; i++) { const yb = R.y + (i + 0.5) * R.h / n; ctx.strokeStyle = `rgba(150,240,255,${0.05 + 0.03 * Math.sin(time * 1.3 + i)})`; ctx.beginPath();
        for (let x = R.x; x <= R.x + R.w; x += 14) ctx.lineTo(x, yb + Math.sin(x * 0.03 + time * 1.1 + i * 1.7) * 18 + Math.sin(x * 0.07 - time * 0.8 + i) * 6); ctx.stroke(); }
      for (let i = 0; i < n; i++) { const xb = R.x + (i + 0.5) * R.w / n; ctx.strokeStyle = `rgba(150,240,255,${0.04 + 0.03 * Math.sin(time * 1.1 + i * 2)})`; ctx.beginPath();
        for (let y = R.y; y <= R.y + R.h; y += 16) ctx.lineTo(xb + Math.sin(y * 0.025 + time * 0.9 + i * 1.3) * 22, y); ctx.stroke(); }
      // aufsteigende Bläschen
      ctx.fillStyle = 'rgba(200,250,255,.35)'; ctx.strokeStyle = 'rgba(230,255,255,.55)'; ctx.lineWidth = 0.8;
      for (let i = 0; i < (q ? 26 : 12); i++) { const sp = 30 + (i * 37 % 40), x = R.x + ((i * 97.3) % R.w) + Math.sin(time * 2 + i) * 4, y = R.y + R.h - ((time * sp + i * 131) % (R.h + 40)); ctx.beginPath(); ctx.arc(x, y, 1.5 + (i % 3), 0, TAU); ctx.stroke(); }
    } else if (reg === 'wiese') { // ziehende Wolkenschatten & Falter
      ctx.fillStyle = 'rgba(20,40,10,.12)';
      for (let i = 0; i < 3; i++) { const x = R.x + ((time * (12 + i * 5) + i * 230) % (R.w + 300)) - 150, y = R.y + 120 + i * 250; ctx.beginPath(); ctx.ellipse(x, y, 110, 60, 0.2, 0, TAU); ctx.fill(); }
      for (let i = 0; i < (q ? 5 : 2); i++) { const x = R.x + 60 + ((i * 131 + time * 25) % (R.w - 120)), y = R.y + 120 + i * 140 + Math.sin(time * 2 + i) * 20, f = Math.abs(Math.sin(time * 14 + i));
        ctx.fillStyle = ['#ffe070', '#ffffff', '#ffa0c0', '#a0c8ff', '#ffb050'][i]; ctx.beginPath(); ctx.ellipse(x - 3 * f, y, 3 * f + 0.5, 2.4, 0.3, 0, TAU); ctx.ellipse(x + 3 * f, y, 3 * f + 0.5, 2.4, -0.3, 0, TAU); ctx.fill(); }
    } else if (reg === 'hain') { // Lichtstrahlen & Glühwürmchen
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) { const x = R.x + 60 + i * 120 + Math.sin(time * 0.2 + i) * 20, a = 0.05 + 0.03 * Math.sin(time * 0.7 + i * 2);
        const gr = ctx.createLinearGradient(x, R.y, x - 120, R.y + R.h); gr.addColorStop(0, `rgba(255,250,200,${a})`); gr.addColorStop(1, 'rgba(255,250,200,0)'); ctx.fillStyle = gr;
        ctx.beginPath(); ctx.moveTo(x - 18, R.y); ctx.lineTo(x + 18, R.y); ctx.lineTo(x - 90, R.y + R.h); ctx.lineTo(x - 150, R.y + R.h); ctx.closePath(); ctx.fill(); }
      for (let i = 0; i < (q ? 18 : 8); i++) { const x = R.x + 20 + ((i * 89.7 + Math.sin(time * 0.6 + i) * 40) % (R.w - 40)), y = R.y + 40 + ((i * 151.3 + Math.cos(time * 0.5 + i * 2) * 30) % (R.h - 80)), b = 0.4 + 0.6 * Math.max(0, Math.sin(time * 3 + i * 1.7));
        ctx.fillStyle = `rgba(220,255,120,${0.8 * b})`; circ(ctx, x, y, 1.6); ctx.fillStyle = `rgba(200,255,100,${0.15 * b})`; circ(ctx, x, y, 6); }
    } else { // Gimlé: Glanz über die Goldfliesen
      ctx.globalCompositeOperation = 'lighter';
      const sx = R.x + ((time * 60) % (R.w + 400)) - 200, gr = ctx.createLinearGradient(sx - 80, 0, sx + 80, 0);
      gr.addColorStop(0, 'rgba(255,250,220,0)'); gr.addColorStop(0.5, 'rgba(255,250,220,.08)'); gr.addColorStop(1, 'rgba(255,250,220,0)'); ctx.fillStyle = gr; ctx.fillRect(sx - 80, R.y, 160, R.h);
      for (let i = 0; i < (q ? 14 : 6); i++) { const x = R.x + (i * 137.1 % R.w), y = R.y + (i * 211.7 % R.h), b = Math.max(0, Math.sin(time * 2.4 + i * 1.3)); if (b < 0.6) continue;
        ctx.strokeStyle = `rgba(255,255,230,${(b - 0.6) * 2})`; ctx.lineWidth = 1; const s = 3 + b * 3; ln(ctx, x - s, y, x + s, y); ln(ctx, x, y - s, x, y + s); }
      ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(255,255,255,.08)';
      for (let i = 0; i < 2; i++) { const x = R.x + ((time * (8 + i * 4) + i * 300) % (R.w + 200)) - 100; k2Cloud(ctx, x, R.y + 200 + i * 360, 1.4, 'rgba(255,255,255,.07)'); }
    }
    ctx.restore();
  };
}
/* Blasen aus Gräben & Moorlöchern */
{
  const _up = update;
  update = function (dt) {
    const r = _up.apply(this, arguments);
    if (k2On() && state === 'play' && emitters.length) for (const em of emitters) {
      if (em.k === 'bubble' && Math.random() < dt * 3) amb.push({ k: 'k2bub', x: em.x + rand(-14, 14), y: em.y, vx: rand(-6, 6), vy: rand(-45, -25), life: rand(1, 1.8), max: 1.8 });
      if (em.k === 'bogbubble' && Math.random() < dt * 1.5) amb.push({ k: 'k2bub', x: em.x + rand(-14, 14), y: em.y + rand(-8, 8), vx: 0, vy: -6, life: 0.8, max: 0.8, bog: true });
    }
    return r;
  };
  const _da = drawAmbient;
  drawAmbient = function () {
    _da.apply(this, arguments);
    if (!k2On()) return;
    ctx.save(); ctx.lineWidth = 1;
    for (const a of amb) if (a.k === 'k2bub') { const f = clamp(a.life / a.max, 0, 1); ctx.strokeStyle = a.bog ? `rgba(180,220,100,${f})` : `rgba(210,250,255,${f})`; ctx.beginPath(); ctx.arc(a.x, a.y, a.bog ? 2 + (1 - f) * 4 : 1.5 + (1 - f) * 2, 0, TAU); ctx.stroke(); }
    ctx.restore();
  };
}

/* ---------- Tor & Lichter im Stil der Region ---------- */
{
  const _dd = drawDoor;
  drawDoor = function () {
    if (!k2On()) return _dd.apply(this, arguments);
    const reg = CH.k2, x = W / 2 - DOOR_W / 2, y = R.y - 50, open = roomCleared && moreRooms();
    ctx.save();
    ctx.fillStyle = reg === 'gimle' ? '#fff4d0' : reg === 'wiese' ? '#1a2a0a' : '#050302'; ctx.fillRect(x, y, DOOR_W, 54);
    if (open) {
      const g = ctx.createLinearGradient(0, y, 0, y + 54); g.addColorStop(0, `rgba(255,230,160,${0.45 + Math.sin(time * 3) * 0.1})`); g.addColorStop(1, 'rgba(255,230,160,0)'); ctx.fillStyle = g; ctx.fillRect(x, y, DOOR_W, 54);
      const by = R.y + 34 + Math.sin(time * 5) * 6; ctx.fillStyle = '#ffd36b'; ctx.strokeStyle = OL; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(W / 2, by - 15); ctx.lineTo(W / 2 + 15, by + 2); ctx.lineTo(W / 2 + 6, by + 2); ctx.lineTo(W / 2 + 6, by + 12); ctx.lineTo(W / 2 - 6, by + 12); ctx.lineTo(W / 2 - 6, by + 2); ctx.lineTo(W / 2 - 15, by + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (reg === 'see') { // Netz
      ctx.strokeStyle = '#c8b890'; ctx.lineWidth = 1.4; for (let i = 0; i <= DOOR_W; i += 12) { ln(ctx, x + i, y, x + i + 6, y + 54); ln(ctx, x + i + 6, y, x + i, y + 54); }
      ctx.fillStyle = '#e8d8b0'; for (let i = 6; i < DOOR_W; i += 24) circ(ctx, x + i, y + 50, 3);
    } else if (reg === 'wiese') { // Holzgatter
      ctx.fillStyle = '#7a5a34'; for (let i = 0; i < 5; i++) ctx.fillRect(x + 6 + i * 20, y + 4, 8, 50); ctx.fillRect(x, y + 14, DOOR_W, 6); ctx.fillRect(x, y + 36, DOOR_W, 6);
      ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 4; ln(ctx, x + 4, y + 40, x + DOOR_W - 4, y + 16);
    } else if (reg === 'hain') { // Dornenranken
      ctx.strokeStyle = '#3a4a1a'; ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x, y + 6 + i * 11); for (let k = 0; k <= DOOR_W; k += 10) ctx.lineTo(x + k, y + 6 + i * 11 + Math.sin(k * 0.3 + i) * 4); ctx.stroke(); }
      ctx.fillStyle = '#c8d870'; for (let i = 0; i < 14; i++) circ(ctx, x + (i * 37 % DOOR_W), y + 6 + (i * 13 % 46), 1.4);
    } else { // goldenes Lichtgitter
      ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(255,220,120,${0.4 + Math.sin(time * 4 + i) * 0.2})`; ctx.fillRect(x + 8 + i * 15, y, 4, 54); }
    }
    ctx.restore();
    // Rahmen je Region
    ctx.save();
    if (reg === 'see') { ctx.fillStyle = '#4a3c2c'; ctx.fillRect(x - 14, y - 8, 14, 62); ctx.fillRect(x + DOOR_W, y - 8, 14, 62); ctx.fillStyle = '#5a4a36'; rr(ctx, x - 20, y - 18, DOOR_W + 40, 14, 6); ctx.fill(); for (let i = 0; i < 6; i++) k2Shell(ctx, x - 12 + i * 26, y - 11, 1.1, () => 0.5); }
    else if (reg === 'wiese') { for (const bx of [x - 10, x + DOOR_W + 10]) { ctx.fillStyle = '#4a7a2a'; circ(ctx, bx, y + 30, 14); circ(ctx, bx, y + 6, 12); ctx.fillStyle = '#5a9a3a'; circ(ctx, bx - 3, y + 2, 7); } ctx.strokeStyle = '#5a9a3a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(W / 2, y + 6, DOOR_W / 2 + 8, Math.PI, 0); ctx.stroke(); for (let i = 0; i < 8; i++) k2Flower(ctx, W / 2 + Math.cos(Math.PI + i * Math.PI / 7) * (DOOR_W / 2 + 8), y + 6 + Math.sin(Math.PI + i * Math.PI / 7) * (DOOR_W / 2 + 8), ['#ffffff', '#ff9ac0', '#ffd86a'][i % 3], 1.1); }
    else if (reg === 'hain') { for (const [bx, s] of [[x - 8, -1], [x + DOOR_W + 8, 1]]) { ctx.fillStyle = '#3a2a18'; ctx.fillRect(bx - 8, y - 20, 16, 74); ctx.strokeStyle = '#2a1e10'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(bx, y - 14); ctx.quadraticCurveTo(W / 2 + s * 10, y - 46, W / 2 - s * 20, y - 20); ctx.stroke(); } ctx.fillStyle = 'rgba(70,110,30,.9)'; for (let i = 0; i < 10; i++) ell(ctx, x - 10 + i * 13, y - 26 + Math.sin(i) * 6, 10, 6); }
    else { ctx.fillStyle = '#e8c860'; ctx.fillRect(x - 14, y - 8, 14, 62); ctx.fillRect(x + DOOR_W, y - 8, 14, 62); ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(W / 2, y + 4, DOOR_W / 2 + 7, Math.PI, 0); ctx.stroke(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,240,170,${0.25 + Math.sin(time * 2) * 0.1})`; circ(ctx, W / 2, y - 22, 16); }
    ctx.restore();
    ctx.fillStyle = reg === 'gimle' ? '#6a4a10' : '#ffcf6b'; ctx.font = '900 9px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`${run.room}`, W / 2, y - 7);
  };
  const _dt = drawTorch;
  drawTorch = function (t) {
    if (!k2On()) return _dt.apply(this, arguments);
    const reg = CH.k2, f = 1 + Math.sin(time * 6 + t.y) * 0.12;
    ctx.save();
    if (reg === 'see') { // leuchtende Anemonen-Laterne
      ctx.fillStyle = '#3a5a5a'; ctx.fillRect(t.x - 2, t.y, 4, 12); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(120,240,255,${0.5 * f})`; circ(ctx, t.x, t.y - 2, 7 * f); ctx.fillStyle = 'rgba(220,255,255,.9)'; circ(ctx, t.x, t.y - 2, 2.5);
    } else if (reg === 'wiese') { // Laterne am Pfahl
      ctx.fillStyle = '#5a3a1a'; ctx.fillRect(t.x - 1.5, t.y - 6, 3, 18); ctx.fillStyle = '#2a2a2a'; rr(ctx, t.x - 5, t.y - 16, 10, 11, 2); ctx.fill(); ctx.fillStyle = `rgba(255,220,130,${0.8 * f})`; ctx.fillRect(t.x - 3, t.y - 14, 6, 7);
    } else if (reg === 'hain') { // Glühwurm-Glas
      ctx.fillStyle = 'rgba(200,230,255,.25)'; rr(ctx, t.x - 5, t.y - 12, 10, 13, 4); ctx.fill(); ctx.strokeStyle = '#4a3a22'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(220,255,120,.9)'; circ(ctx, t.x + Math.sin(time * 3 + i * 2) * 3, t.y - 6 + Math.cos(time * 2.4 + i) * 3, 1.2); }
    } else { // goldene Schale mit Sonnenfeuer
      ctx.fillStyle = '#c8a040'; ctx.beginPath(); ctx.moveTo(t.x - 7, t.y - 4); ctx.lineTo(t.x + 7, t.y - 4); ctx.lineTo(t.x + 3, t.y + 4); ctx.lineTo(t.x - 3, t.y + 4); ctx.closePath(); ctx.fill(); ctx.fillRect(t.x - 1.5, t.y + 4, 3, 8);
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,230,150,${0.7 * f})`; ell(ctx, t.x, t.y - 9, 4 * f, 7 * f); ctx.fillStyle = 'rgba(255,255,230,.9)'; ell(ctx, t.x, t.y - 7, 2, 3.4);
    }
    ctx.restore();
  };
}
