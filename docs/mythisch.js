'use strict';
/* ===== Tiefenzwerg 3.5 – mythische Waffen: eigene Flug- und Treffer-Animationen =====
   Jede mythische Grundwaffe (und die Ritual-Waffen) bekommt ein eigenes Effekt-Thema.
   Rein optisch – der Schaden bleibt wie er ist. Passt sich an Grafik-/Partikelstufe an. */
const MFX = [];
const MY_THEME = {
  pick: { col: '#ffd27a', name: 'Erzsplitter' },
  axe: { col: '#ff4a3a', name: 'Wolfsbiss' },
  dagger: { col: '#7dff6a', name: 'Trugbilder' },
  hammer: { col: '#9ad8ff', name: 'Himmelsblitz' },
  disc: { col: '#ffffff', name: 'Bifröst-Spur' },
  spear: { col: '#ffd84a', name: 'Allvater-Runen' },
  crossbow: { col: '#8a7ab8', name: 'Rabenschwarm' },
  bomb: { col: '#ff7a2a', name: 'Feuersäule' },
  firestaff: { col: '#ff8a3a', name: 'Flammenblüte' },
  froststaff: { col: '#bff0ff', name: 'Froststern' },
  stormstaff: { col: '#fff17a', name: 'Kettengewitter' },
  grimoire: { col: '#d8a0ff', name: 'Mimirs Auge' },
  ritual: { col: '#ff2a44', name: 'Blutsiegel' },
};
function myOn() { return run && p && p.rar === 4; }
function myKey(kind) { if (typeof BW !== 'undefined' && BW[kind] && BW[kind].ritual) return 'ritual'; return bk(kind); }
function myCap() { return GFX.particles === 0 ? 50 : GFX.particles === 1 ? 130 : 260; }
function myAdd(f) { if (MFX.length >= myCap()) MFX.shift(); f.t = 0; MFX.push(f); return f; }
function myRainbow(h, a = 1) { return `hsla(${h % 360},100%,65%,${a})`; }
function myJag(x1, y1, x2, y2, n, amp) {
  const pts = [[x1, y1]], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  for (let i = 1; i < n; i++) { const k = i / n, o = rand(-amp, amp); pts.push([x1 + dx * k + nx * o, y1 + dy * k + ny * o]); }
  pts.push([x2, y2]); return pts;
}
function myPoly(g, pts) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); }

/* ---------- Effekte zeichnen ---------- */
const MY_DRAW = {
  dot(g, f, k) { // leuchtender Funke
    const a = 1 - k, r = f.r * (f.grow ? 1 + k : 1 - k * 0.5);
    g.globalAlpha = a; g.drawImage(glowSpr(f.col), f.x - r * 2.2, f.y - r * 2.2, r * 4.4, r * 4.4);
    if (f.core) { g.fillStyle = '#ffffff'; g.globalAlpha = a * 0.9; circ(g, f.x, f.y, r * 0.35); }
  },
  shard(g, f, k) { // Erzkristall bricht aus dem Boden
    const grow = Math.min(1, k * 5), a = k > 0.6 ? (1 - k) / 0.4 : 1;
    g.globalAlpha = a; g.save(); g.translate(f.x, f.y); g.rotate(f.a);
    const h = f.h * grow;
    g.beginPath(); g.moveTo(-f.w, 0); g.lineTo(0, -h); g.lineTo(f.w, 0); g.closePath();
    const gr = g.createLinearGradient(0, -h, 0, 0); gr.addColorStop(0, '#fff6c8'); gr.addColorStop(0.5, f.col); gr.addColorStop(1, '#7a4a10');
    g.fillStyle = gr; g.fill(); g.lineWidth = 1; g.strokeStyle = OL; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -h); g.lineTo(f.w, 0); g.closePath(); g.fill();
    g.restore();
  },
  jaw(g, f, k) { // Geisterwolf schnappt zu
    const a = k < 0.7 ? 1 : (1 - k) / 0.3, close = Math.min(1, k * 3.2), gap = 20 * (1 - close) + 2;
    g.save(); g.translate(f.x, f.y); g.rotate(f.a); g.globalAlpha = a; g.scale(1.45, 1.45);
    g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ff2a1a'), -40, -40, 80, 80); g.globalCompositeOperation = 'source-over';
    for (const s of [-1, 1]) {
      g.save(); g.translate(0, s * gap);
      g.beginPath(); g.moveTo(-26, 0); g.quadraticCurveTo(0, -s * 14, 26, 0); g.lineWidth = 4; g.strokeStyle = 'rgba(30,10,14,.85)'; g.stroke();
      g.lineWidth = 2; g.strokeStyle = '#ff6a5a'; g.stroke();
      g.fillStyle = '#fff4ea';
      for (let i = -3; i <= 3; i++) { const x = i * 6.5, y = -s * (14 - Math.abs(i) * 2.6) * 0.45; g.beginPath(); g.moveTo(x - 2.4, y); g.lineTo(x, y + s * 7); g.lineTo(x + 2.4, y); g.closePath(); g.fill(); }
      g.restore();
    }
    if (k < 0.5) { g.globalAlpha = a * (1 - k * 2); g.fillStyle = '#ffd04a'; circ(g, -14, -gap - 9, 2.4); circ(g, 14, -gap - 9, 2.4); }
    g.restore();
  },
  ghost(g, f, k) { // grünes Trugbild einer Klinge
    g.save(); g.globalAlpha = (1 - k) * 0.55; g.translate(f.x, f.y); g.rotate(f.a); g.scale(f.sc, f.sc);
    g.drawImage(glowSpr('#7dff6a'), -14, -20, 28, 28);
    g.globalCompositeOperation = 'lighter'; drawWeaponShape(g, f.kind, '#7dff6a', null); g.restore();
  },
  skybolt(g, f, k) { // Blitz aus dem Himmel
    const a = k < 0.25 ? 1 : (1 - k) / 0.75;
    g.globalAlpha = a; g.lineJoin = 'miter';
    myPoly(g, f.pts); g.strokeStyle = 'rgba(120,190,255,.5)'; g.lineWidth = 9; g.stroke();
    myPoly(g, f.pts); g.strokeStyle = '#bfe6ff'; g.lineWidth = 4; g.stroke();
    myPoly(g, f.pts); g.strokeStyle = '#ffffff'; g.lineWidth = 1.6; g.stroke();
    for (const b of f.br) { myPoly(g, b); g.strokeStyle = '#bfe6ff'; g.lineWidth = 1.4; g.stroke(); }
    g.drawImage(glowSpr('#9ad8ff'), f.x - 46, f.y - 46, 92, 92);
    if (k < 0.15) { g.globalAlpha = (0.15 - k) * 2.5; g.fillStyle = '#e8f6ff'; g.fillRect(R.x, R.y, R.w, R.h); }
  },
  ring(g, f, k) { // Ring (einfarbig oder Regenbogen)
    const r = f.r0 + (f.r1 - f.r0) * (1 - Math.pow(1 - k, 2)), a = 1 - k;
    g.globalAlpha = a; g.lineWidth = f.lw * (1 - k * 0.6);
    if (f.rainbow) { for (let i = 0; i < 6; i++) { g.strokeStyle = myRainbow(f.h + i * 60); g.beginPath(); g.arc(f.x, f.y, r, i * TAU / 6 + k * 2, (i + 1) * TAU / 6 + k * 2); g.stroke(); } }
    else { g.strokeStyle = f.col; g.beginPath(); g.arc(f.x, f.y, r, 0, TAU); g.stroke(); }
  },
  runes(g, f, k) { // goldener Runenkreis + Lichtsäule
    const a = k < 0.7 ? 1 : (1 - k) / 0.3, r = f.r * Math.min(1, k * 4);
    g.save(); g.translate(f.x, f.y); g.globalAlpha = a;
    // Lichtsäule
    const ph = 120 * Math.min(1, k * 3);
    const lg = g.createLinearGradient(0, -ph, 0, 0); lg.addColorStop(0, 'rgba(255,230,120,0)'); lg.addColorStop(1, 'rgba(255,230,120,.55)');
    g.fillStyle = lg; g.fillRect(-9 * (1 - k * 0.5), -ph, 18 * (1 - k * 0.5), ph);
    g.scale(1, 0.55); g.rotate(k * 2.4);
    g.strokeStyle = f.col; g.lineWidth = 2.4; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke();
    g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, r * 0.72, 0, TAU); g.stroke();
    g.lineWidth = 1.8; for (let i = 0; i < 8; i++) { const an = i * TAU / 8; drawRune(g, i, Math.cos(an) * r * 0.86, Math.sin(an) * r * 0.86, 1.1); }
    g.restore();
  },
  feather(g, f, k) { // Rabenfeder
    g.save(); g.translate(f.x, f.y); g.rotate(f.a + Math.sin(f.t * 6 + f.seed) * 0.6); g.globalAlpha = 1 - k;
    g.beginPath(); g.moveTo(0, -6); g.quadraticCurveTo(3.4, -1, 0, 6); g.quadraticCurveTo(-3.4, -1, 0, -6); g.fillStyle = '#2a2438'; g.fill();
    g.strokeStyle = '#8a7ab8'; g.lineWidth = 0.8; ln(g, 0, -5, 0, 6.5); g.restore();
  },
  raven(g, f, k) { // Rabe fliegt davon
    const fl = Math.sin(f.t * 22) * 0.9;
    g.save(); g.translate(f.x, f.y); g.rotate(f.a); g.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; g.scale(f.sc * 1.3, f.sc * 1.3);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.8; g.drawImage(glowSpr('#9a6aff'), -18, -18, 36, 36); g.restore();
    g.fillStyle = '#161220';
    g.beginPath(); g.ellipse(0, 0, 7, 3, 0, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(6, -1); g.lineTo(11, 0); g.lineTo(6, 1.5); g.fill();
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-2, 0); g.quadraticCurveTo(-1, s * (8 + fl * 6), -8, s * (10 + fl * 5)); g.quadraticCurveTo(-3, s * 4, -2, 0); g.fill(); }
    g.beginPath(); g.moveTo(-6, 0); g.lineTo(-12, -3); g.lineTo(-11, 3); g.fill();
    g.fillStyle = '#c8a8ff'; circ(g, 5, -1, 0.9);
    g.restore();
  },
  eye(g, f, k) { // Mimirs Auge öffnet sich über dem Ziel
    const open = Math.sin(Math.min(1, k * 1.6) * Math.PI), a = k < 0.7 ? 1 : (1 - k) / 0.3;
    g.save(); g.translate(f.x, f.y - 6); g.globalAlpha = a;
    g.drawImage(glowSpr('#c27bff'), -36, -36, 72, 72);
    g.rotate(k * 1.5); g.strokeStyle = '#e8c4ff'; g.lineWidth = 1.2; for (let i = 0; i < 6; i++) { const an = i * TAU / 6; drawRune(g, i, Math.cos(an) * 26, Math.sin(an) * 26, 0.9); }
    g.rotate(-k * 1.5);
    g.beginPath(); g.moveTo(-18, 0); g.quadraticCurveTo(0, -18 * open, 18, 0); g.quadraticCurveTo(0, 18 * open, -18, 0); g.closePath();
    g.fillStyle = '#f8ecff'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#3a1a5a'; g.stroke();
    if (open > 0.2) { g.save(); g.clip(); g.fillStyle = '#9a4ae8'; circ(g, 0, 0, 7); g.fillStyle = '#1a0a2a'; circ(g, 0, 0, 3.4); g.fillStyle = '#fff'; circ(g, -2, -2, 1.3); g.restore(); }
    g.restore();
  },
  fork(g, f, k) { // verzweigter Blitz
    g.globalAlpha = 1 - k; g.lineJoin = 'miter';
    for (const b of f.br) { myPoly(g, b.p); g.strokeStyle = 'rgba(255,240,120,.45)'; g.lineWidth = b.w * 3; g.stroke(); myPoly(g, b.p); g.strokeStyle = '#fffbe0'; g.lineWidth = b.w; g.stroke(); }
    g.drawImage(glowSpr('#fff17a'), f.x - 30, f.y - 30, 60, 60);
  },
  petal(g, f, k) { // Flammenblüte
    const a = 1 - k, R0 = 8 + k * 30;
    g.save(); g.translate(f.x, f.y); g.rotate(f.a + k * 1.2); g.globalAlpha = a;
    g.drawImage(glowSpr('#ff6a1a'), -R0 * 1.6, -R0 * 1.6, R0 * 3.2, R0 * 3.2);
    for (let i = 0; i < 6; i++) {
      g.save(); g.rotate(i * TAU / 6);
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(R0 * 0.45, -R0 * 0.5, 0, -R0); g.quadraticCurveTo(-R0 * 0.45, -R0 * 0.5, 0, 0);
      const gr = g.createLinearGradient(0, 0, 0, -R0); gr.addColorStop(0, '#fff2b0'); gr.addColorStop(0.5, '#ff9a2a'); gr.addColorStop(1, 'rgba(200,30,10,0)');
      g.fillStyle = gr; g.fill(); g.restore();
    }
    g.restore();
  },
  flake(g, f, k) { // Schneeflocke / Froststern
    const r = f.r * (f.big ? 0.3 + Math.min(1, k * 3) * 0.7 : 1), a = 1 - k;
    g.save(); g.translate(f.x, f.y); g.rotate(f.a + k * (f.big ? 0.8 : 3)); g.globalAlpha = a;
    if (f.big) g.drawImage(glowSpr('#9be7ff'), -r * 1.8, -r * 1.8, r * 3.6, r * 3.6);
    g.strokeStyle = f.big ? '#e8faff' : '#ffffff'; g.lineWidth = f.big ? 2.2 : 1;
    for (let i = 0; i < 6; i++) {
      g.save(); g.rotate(i * TAU / 6); ln(g, 0, 0, 0, -r);
      ln(g, 0, -r * 0.5, r * 0.22, -r * 0.72); ln(g, 0, -r * 0.5, -r * 0.22, -r * 0.72);
      if (f.big) { ln(g, 0, -r * 0.78, r * 0.14, -r * 0.92); ln(g, 0, -r * 0.78, -r * 0.14, -r * 0.92); }
      g.restore();
    }
    g.restore();
  },
  pillar(g, f, k) { // Surtrs Feuersäule
    const a = k < 0.6 ? 1 : (1 - k) / 0.4, h = 150 * Math.min(1, k * 4), w = f.w * (1 - k * 0.4);
    g.save(); g.translate(f.x, f.y); g.globalAlpha = a; g.globalCompositeOperation = 'lighter';
    const gr = g.createLinearGradient(0, -h, 0, 0); gr.addColorStop(0, 'rgba(255,60,10,0)'); gr.addColorStop(0.4, 'rgba(255,120,30,.6)'); gr.addColorStop(1, 'rgba(255,230,150,.95)');
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(-w, 0);
    for (let i = 0; i <= 8; i++) { const y = -h * i / 8, x = -w * (1 - i / 9) + Math.sin(f.t * 18 + i) * 3; g.lineTo(x, y); }
    for (let i = 8; i >= 0; i--) { const y = -h * i / 8, x = w * (1 - i / 9) + Math.sin(f.t * 16 + i * 1.7) * 3; g.lineTo(x, y); }
    g.closePath(); g.fill();
    g.drawImage(glowSpr('#ff7a2a'), -w * 2.5, -w * 2.5, w * 5, w * 5);
    g.restore();
  },
  blood(g, f, k) { // Blutsiegel
    const a = 1 - k;
    g.save(); g.translate(f.x, f.y); g.globalAlpha = a; g.scale(1, 0.6); g.rotate(k * 2);
    g.strokeStyle = '#ff2a44'; g.lineWidth = 2; const r = 10 + k * 22;
    g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke();
    g.beginPath(); for (const i of [0, 2, 4, 1, 3, 0]) { const an = -Math.PI / 2 + i * TAU / 5; g.lineTo(Math.cos(an) * r, Math.sin(an) * r); } g.stroke();
    g.restore();
  },
  drop(g, f, k) { // Blutstropfen
    g.save(); g.translate(f.x, f.y); g.globalAlpha = 1 - k; g.rotate(Math.atan2(f.vy, f.vx) + Math.PI / 2);
    g.fillStyle = '#d01a30'; g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(2.6, 1, 0, 2.6); g.quadraticCurveTo(-2.6, 1, 0, -4); g.fill(); g.restore();
  },
  cast(g, f, k) { // Wurf-Siegel am Zwerg
    g.save(); g.translate(f.x, f.y + 12); g.scale(1, 0.5); g.rotate(k * 3); g.globalAlpha = (1 - k) * 0.85;
    g.strokeStyle = f.col; g.lineWidth = 1.6; const r = 16 + k * 14; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke();
    for (let i = 0; i < 6; i++) { const an = i * TAU / 6; drawRune(g, i, Math.cos(an) * r, Math.sin(an) * r, 0.8); }
    g.restore();
  },
};

/* ---------- Update & Zeichnen ---------- */
function mfxUpdate(dt) {
  for (let i = MFX.length - 1; i >= 0; i--) {
    const f = MFX[i]; f.t += dt;
    if (f.vx !== undefined) { f.x += f.vx * dt; f.y += f.vy * dt; const d = f.drag || 0; if (d) { f.vx *= 1 - d * dt; f.vy *= 1 - d * dt; } if (f.grav) f.vy += f.grav * dt; }
    if (f.t >= f.life) MFX.splice(i, 1);
  }
}
function mfxDraw() {
  if (!MFX.length) return;
  const g = ctx; g.save();
  for (const f of MFX) {
    const fn = MY_DRAW[f.k]; if (!fn) continue;
    g.save(); g.globalCompositeOperation = f.add ? 'lighter' : 'source-over';
    try { fn(g, f, Math.min(1, f.t / f.life)); } catch (e) { }
    g.restore();
  }
  g.restore();
}
{
  const _ru = runeUpdate; runeUpdate = function (dt) { _ru(dt); mfxUpdate(dt); };
  const _dt = drawTexts; drawTexts = function () { if (run && state !== 'menu') mfxDraw(); _dt(); };
  const _br = buildRoom; buildRoom = function () { MFX.length = 0; return _br.apply(this, arguments); };
}

/* ---------- Flug: Spuren & Auren ---------- */
const MY_FLY = {
  pick(s, va, g) {
    for (let i = 0; i < 2; i++) { const a = time * 9 + i * Math.PI; g.drawImage(glowSpr('#ffd27a'), s.x + Math.cos(a) * 13 - 5, s.y + Math.sin(a) * 13 - 5, 10, 10); }
    return { every: 0.05, emit: () => myAdd({ k: 'dot', x: s.x + rand(-5, 5), y: s.y + rand(-5, 5), vx: rand(-30, 30), vy: rand(-30, 30), r: rand(2, 3.4), col: '#ffcf4a', life: 0.4, add: true, core: true }) };
  },
  axe(s, va, g) { // Geisterwolf jagt hinter der Axt her
    const back = 18; g.save(); g.translate(s.x - Math.cos(va) * back, s.y - Math.sin(va) * back); g.rotate(va); g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.5; g.drawImage(glowSpr('#ff3a1a'), -22, -22, 44, 44);
    g.globalAlpha = 0.55; g.fillStyle = '#5a1010';
    g.beginPath(); g.moveTo(14, 0); g.lineTo(2, -6); g.lineTo(-4, -14); g.lineTo(-6, -6); g.lineTo(-16, -4); g.lineTo(-16, 4); g.lineTo(-6, 6); g.lineTo(-4, 14); g.lineTo(2, 6); g.closePath(); g.fill();
    g.globalAlpha = 0.95; g.fillStyle = '#ffd04a'; circ(g, 3, -3, 1.6); circ(g, 3, 3, 1.6);
    g.restore();
    return { every: 0.06, emit: () => myAdd({ k: 'dot', x: s.x - Math.cos(va) * 26 + rand(-4, 4), y: s.y - Math.sin(va) * 26 + rand(-4, 4), vx: 0, vy: -20, r: 3, col: '#ff3a1a', life: 0.35, add: true }) };
  },
  dagger(s, va) {
    return { every: 0.035, emit: () => myAdd({ k: 'ghost', x: s.x, y: s.y, a: va + Math.PI / 2, sc: 0.8, kind: s.kind, life: 0.22 }) };
  },
  hammer(s, va, g) {
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#cfeaff'; g.lineWidth = 1.2;
    for (let i = 0; i < 3; i++) { const a = rand(0, TAU), r1 = 8, r2 = rand(16, 24); myPoly(g, myJag(s.x + Math.cos(a) * r1, s.y + Math.sin(a) * r1, s.x + Math.cos(a) * r2, s.y + Math.sin(a) * r2, 3, 3)); g.stroke(); }
    g.drawImage(glowSpr('#9ad8ff'), s.x - 20, s.y - 20, 40, 40); g.restore();
    return null;
  },
  disc(s) {
    return { every: 0.02, emit: () => myAdd({ k: 'dot', x: s.x, y: s.y, vx: 0, vy: 0, r: 5, col: myRainbow(time * 600), life: 0.35, add: true }) };
  },
  spear(s, va, g) {
    g.save(); g.globalCompositeOperation = 'lighter';
    const L = 70, gr = g.createLinearGradient(s.x, s.y, s.x - Math.cos(va) * L, s.y - Math.sin(va) * L); gr.addColorStop(0, 'rgba(255,220,100,.75)'); gr.addColorStop(1, 'rgba(255,220,100,0)');
    g.strokeStyle = gr; g.lineWidth = 6; ln(g, s.x, s.y, s.x - Math.cos(va) * L, s.y - Math.sin(va) * L);
    g.restore();
    return { every: 0.07, emit: () => myAdd({ k: 'dot', x: s.x + rand(-6, 6), y: s.y + rand(-6, 6), vx: 0, vy: -30, r: 2.6, col: '#ffe07a', life: 0.5, add: true, core: true }) };
  },
  crossbow(s, va) {
    return { every: 0.05, emit: () => myAdd({ k: 'feather', x: s.x, y: s.y, vx: rand(-40, 40), vy: rand(10, 50), drag: 2, a: va + rand(-1, 1), seed: rand(0, 9), life: 0.7 }) };
  },
  bomb(s, va, g) {
    const k = clamp(s.t / s.life0, 0, 1), hgt = Math.sin(k * Math.PI) * 46;
    g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ff7a2a'), s.x - 24, s.y - hgt - 24, 48, 48); g.restore();
    return { every: 0.025, emit: () => myAdd({ k: 'dot', x: s.x + rand(-4, 4), y: s.y - hgt + rand(-4, 4), vx: rand(-20, 20), vy: rand(-50, -10), r: rand(3, 5.5), col: Math.random() < 0.5 ? '#ff7a2a' : '#ffd04a', life: 0.45, add: true }) };
  },
  firestaff(s, va, g) {
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 2; i++) { const a = time * 14 + i * Math.PI, x = s.x + Math.cos(a) * 11, y = s.y + Math.sin(a) * 11; g.drawImage(glowSpr('#ff6a1a'), x - 8, y - 8, 16, 16); g.fillStyle = '#fff0b0'; circ(g, x, y, 1.8); }
    g.restore();
    return { every: 0.04, emit: () => myAdd({ k: 'dot', x: s.x + rand(-6, 6), y: s.y + rand(-6, 6), vx: rand(-20, 20), vy: rand(-60, -20), r: rand(2.4, 4), col: '#ff8a2a', life: 0.45, add: true }) };
  },
  froststaff(s) {
    return { every: 0.06, emit: () => myAdd({ k: 'flake', x: s.x + rand(-5, 5), y: s.y + rand(-5, 5), vx: rand(-15, 15), vy: rand(-15, 15), r: rand(3.5, 5.5), a: rand(0, TAU), life: 0.6 }) };
  },
  stormstaff(s, va, g) {
    if (Math.random() < 0.6) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#fff6a0'; g.lineWidth = 1.3; const a = rand(0, TAU), r = rand(22, 36); myPoly(g, myJag(s.x, s.y, s.x + Math.cos(a) * r, s.y + Math.sin(a) * r, 4, 5)); g.stroke(); g.restore(); }
    return null;
  },
  grimoire(s, va, g) {
    g.save(); g.strokeStyle = '#f0d8ff'; g.lineWidth = 1.1; g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const a = time * 5 + i * TAU / 3; drawRune(g, i + 2, s.x + Math.cos(a) * 14, s.y + Math.sin(a) * 14, 0.7); }
    g.restore();
    return null;
  },
  ritual(s, va) {
    return { every: 0.05, emit: () => myAdd({ k: 'drop', x: s.x, y: s.y, vx: rand(-30, 30), vy: rand(-20, 20), grav: 220, life: 0.45 }) };
  },
};
{
  const _ds = drawShot;
  drawShot = function (s) {
    if (!myOn() || s.shard) return _ds(s);
    const key = myKey(s.kind), f = MY_FLY[key];
    let em = null;
    if (f) { ctx.save(); try { em = f(s, Math.atan2(s.vy, s.vx), ctx); } catch (e) { } ctx.restore(); }
    _ds(s);
    if (em && GFX.particles > 0 && state === 'play') {
      const every = em.every * (GFX.particles === 1 ? 1.8 : 1);
      if (time - (s._myT || 0) >= every) { s._myT = time; em.emit(); }
    }
  };
}

/* ---------- Treffer ---------- */
let myHitT = 0;
const MY_HIT = {
  pick(x, y) { const n = GFX.particles ? 5 : 3; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.55; myAdd({ k: 'shard', x: x + Math.cos(a + Math.PI / 2) * 6 * (i - 2), y: y + 10, a: a + Math.PI / 2, h: rand(16, 26), w: rand(3.5, 5), col: '#ffcf4a', life: 0.6 }); } myAdd({ k: 'ring', x, y, r0: 6, r1: 34, lw: 3, col: '#ffd27a', life: 0.3, add: true }); },
  axe(x, y, s) { myAdd({ k: 'jaw', x, y, a: s ? Math.atan2(s.vy, s.vx) : 0, life: 0.45 }); },
  dagger(x, y, s) { for (let i = 0; i < 4; i++) { const a = rand(0, TAU); myAdd({ k: 'ghost', x, y, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, drag: 4, a: a + Math.PI / 2, sc: 0.7, kind: s ? s.kind : 'dagger', life: 0.3 }); } myAdd({ k: 'ring', x, y, r0: 4, r1: 26, lw: 2.5, col: '#7dff6a', life: 0.25, add: true }); },
  hammer(x, y) {
    const top = R.y - 20, pts = myJag(x + rand(-30, 30), top, x, y, 9, 14), br = [];
    for (let i = 0; i < 2; i++) { const j = randi(2, 6), [bx, by] = pts[j]; br.push(myJag(bx, by, bx + rand(-50, 50), by + rand(30, 70), 4, 8)); }
    myAdd({ k: 'skybolt', x, y, pts, br, life: 0.35, add: true }); myAdd({ k: 'ring', x, y, r0: 8, r1: 60, lw: 4, col: '#bfe6ff', life: 0.35, add: true });
    shake = Math.max(shake, 4);
  },
  disc(x, y) { myAdd({ k: 'ring', x, y, r0: 6, r1: 44, lw: 5, rainbow: true, h: time * 300, life: 0.4, add: true }); },
  spear(x, y) { myAdd({ k: 'runes', x, y: y + 8, r: 30, col: '#ffd84a', life: 0.6, add: true }); },
  crossbow(x, y) { const n = GFX.particles ? 3 : 1; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + rand(-1.1, 1.1); myAdd({ k: 'raven', x, y, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, a, sc: rand(0.9, 1.25), life: 0.75 }); } for (let i = 0; i < 4; i++) myAdd({ k: 'feather', x, y, vx: rand(-70, 70), vy: rand(-70, 30), drag: 3, a: rand(0, TAU), seed: rand(0, 9), life: 0.8 }); },
  bomb(x, y) { myAdd({ k: 'pillar', x, y, w: 24, life: 0.7 }); for (let i = 0; i < 10; i++) myAdd({ k: 'dot', x: x + rand(-14, 14), y, vx: rand(-60, 60), vy: rand(-220, -90), grav: 260, r: rand(2, 4), col: '#ffb04a', life: 0.8, add: true, core: true }); },
  firestaff(x, y) { myAdd({ k: 'petal', x, y, a: rand(0, TAU), life: 0.45 }); },
  froststaff(x, y) { myAdd({ k: 'flake', x, y, r: 30, big: true, a: rand(0, TAU), life: 0.55, add: true }); },
  stormstaff(x, y) {
    const br = []; const n = GFX.particles ? 5 : 3;
    for (let i = 0; i < n; i++) { const a = rand(0, TAU), L = rand(30, 60), p1 = myJag(x, y, x + Math.cos(a) * L, y + Math.sin(a) * L, 5, 7); br.push({ p: p1, w: 1.8 }); const [mx, my] = p1[3]; br.push({ p: myJag(mx, my, mx + Math.cos(a + 0.8) * 20, my + Math.sin(a + 0.8) * 20, 3, 4), w: 1 }); }
    myAdd({ k: 'fork', x, y, br, life: 0.25, add: true });
  },
  grimoire(x, y) { myAdd({ k: 'eye', x, y: y - 14, life: 0.6 }); },
  ritual(x, y) { myAdd({ k: 'blood', x, y: y + 6, life: 0.5 }); for (let i = 0; i < 6; i++) myAdd({ k: 'drop', x, y, vx: rand(-90, 90), vy: rand(-140, -40), grav: 380, life: 0.55 }); },
};
const MY_GAP = { pick: 0.25, axe: 0.18, dagger: 0.12, hammer: 0.3, disc: 0.15, spear: 0.2, crossbow: 0.2, bomb: 0, firestaff: 0.15, froststaff: 0.2, stormstaff: 0.15, grimoire: 0.3, ritual: 0.15 };
function myHit(key, x, y, s) {
  const f = MY_HIT[key]; if (!f) return;
  const gap = (MY_GAP[key] || 0.2) * (GFX.particles === 0 ? 2.5 : GFX.particles === 1 ? 1.5 : 1);
  if (time - myHitT < gap) return; myHitT = time;
  try { f(x, y, s); } catch (e) { }
}
{
  const _he = hitEnemy;
  hitEnemy = function (e, s) {
    const x = e.x, y = e.y;
    _he(e, s);
    if (myOn() && s && !s.shard && s.kind && !s.bomb) myHit(myKey(s.kind), x, y, s);
  };
  const _det = detonate;
  detonate = function (s) {
    _det(s);
    if (myOn()) { const prev = myHitT; myHitT = -1; myHit(myKey(s.kind), s.x, s.y, s); if (myKey(s.kind) !== 'bomb') myHitT = prev; }
  };
  const _fv = fireVolley;
  fireVolley = function (t) {
    _fv(t);
    if (myOn() && !fireVolley.mir && GFX.particles > 0 && time - (fireVolley._myC || 0) > 0.5) {
      fireVolley._myC = time; const th = MY_THEME[myKey(p.wtype)] || MY_THEME.pick;
      myAdd({ k: 'cast', x: p.x, y: p.y, col: th.col === '#ffffff' ? myRainbow(time * 300) : th.col, life: 0.45, add: true });
    }
  };
}
/* Waffen-Info: Effekt anzeigen */
{
  const _rwd = renderWeaponDetail;
  renderWeaponDetail = function (uid) {
    _rwd(uid);
    try {
      const it = save.inv.find(i => i.uid === uid); if (!it || it.rar !== 4) return;
      const th = MY_THEME[myKey(it.type)]; if (!th) return;
      const box = $('pageBody').querySelector('.wdetail'); if (!box) return;
      let fx = box.querySelector('.fx'); if (!fx) { fx = document.createElement('div'); fx.className = 'fx'; const d = box.querySelector('.desc'); if (d) d.after(fx); else box.appendChild(fx); }
      const sp = document.createElement('span'); sp.className = 'myFx'; sp.textContent = '✦ Mythische Animation: ' + th.name; fx.appendChild(sp);
    } catch (e) { }
  };
}
