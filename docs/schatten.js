'use strict';
/* =====================================================================
   Tiefenzwerg 8.3 – Paket L: Die Schattenwelt (extrem selten, geheim)
   In seltenen Räumen liegt ein Pfuhl aus flüssigem Schatten. Ist der Raum
   leer, greifen Schattenhände nach dem Zwerg und ziehen ihn hinab.
   In der Schattenwelt ist es stockdunkel – nur die Laterne leuchtet.
   Dort hausen Seelenzehrer, Nachtkriecher und Irrseelen, am Ende
   der Nachtschlund. Beute: Schattenschwert (Schattenwelle, Schattenmal,
   Schatten-Runen), Schattenmantel (Aura) und der Begleiter Schemen.
   Eigene Entwürfe – keine Figuren aus anderen Spielen oder Filmen.
   ===================================================================== */
const SDW_COL = '#9a6aff', SDW_RGB = '154,106,255', SDW_PALE = '#d8ccff', SDW_K = 'schattenklinge';
const SDW_CX = W / 2, SDW_CY = R.y + 300, SDW_PR = 150;
let sdwZone = null;   // Pfuhl im normalen Raum
let sdwLock = false;
const SDW_POOLS = [], SDW_WAVES_FX = [], SDW_FX = [];
function sdwInWorld() { return !!(run && run.secret && run.secret.shadow); }
function sdwOn() { if (!p || !save || !save.inv) return false; const it = equippedItem(); return !!(it && it.type === SDW_K); }
function sdwSet() { const B = typeof activeSet === 'function' && activeSet(); return !!(B && B.shadow); }
function sdwMark(e, s) { if (e && e.hp > 0) e.sdwM = Math.max(e.sdwM || 0, time + (s || 3)); }

/* ---------- Gegner ---------- */
Object.assign(EN, {
  zehrer:      { name: 'Seelenzehrer', r: 15, hp: 120,  dmg: 52, speed: 62,  xp: 20,  gold: 9, fly: true },
  kriecher:    { name: 'Nachtkriecher', r: 15, hp: 100, dmg: 56, speed: 78,  xp: 18,  gold: 8 },
  irrseele:    { name: 'Irrseele',     r: 11, hp: 58,   dmg: 46, speed: 90,  xp: 14,  gold: 6, fly: true },
  nachtschlund:{ name: 'Der Nachtschlund', r: 32, hp: 1750, dmg: 74, speed: 50, xp: 200, gold: 90, boss: true, jewels: 8 },
});
{
  const _bc = bulletCol;
  bulletCol = function (k) { return k === 'shadow' ? SDW_COL : _bc(k); };
  const _deb = drawEBullet;
  drawEBullet = function (b) {
    if (b.kind !== 'shadow') return _deb(b);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(glowSpr(SDW_COL), b.x - b.r * 2.6, b.y - b.r * 2.6, b.r * 5.2, b.r * 5.2);
    for (let k = 1; k <= 3; k++) { ctx.fillStyle = `rgba(${SDW_RGB},${0.22 - k * 0.05})`; circ(ctx, b.x - b.vx * 0.025 * k, b.y - b.vy * 0.025 * k, b.r * (1 - k * 0.18)); }
    ctx.restore();
    ctx.fillStyle = '#05020a'; circ(ctx, b.x, b.y, b.r); ctx.strokeStyle = '#c8b0ff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(b.x, b.y, b.r - 0.6, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#e8e0ff'; circ(ctx, b.x - b.r * 0.25, b.y - b.r * 0.25, b.r * 0.28);
  };
}
const sdwFree = (x, y, r) => x > R.x + r + 10 && x < R.x + R.w - r - 10 && y > R.y + r + 20 && y < R.y + R.h - r - 10 && !blockedAt(x, y, r, true);
AI.zehrer = function (e, dt, sm) {
  const d = dist(e, p), a = angTo(e, p); e.t -= dt;
  if (e.state === 'charge') { if (e.t <= 0) { e.state = 'drain'; e.t = 1.8; e.tick = 0; sfx('zap'); } return; }
  if (e.state === 'drain') {
    e.tick -= dt;
    if (d > 300) { e.state = 'idle'; e.t = rand(1.6, 2.4); return; }
    if (e.tick <= 0) { e.tick = 0.3; hurtPlayer(e.dmg * 0.22); e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.025); if (Math.random() < 0.6) spark(p.x, p.y - 10, SDW_PALE, 3, 80, 2, 0.4); }
    if (state === 'play') try { const pa = angTo(p, e); mv(p, Math.cos(pa) * 38 * dt, Math.sin(pa) * 38 * dt); } catch (err) { }
    if (e.t <= 0) { e.state = 'idle'; e.t = rand(2.2, 3.0); }
    return;
  }
  const want = d > 210 ? 1 : d < 140 ? -0.7 : 0, s = a + Math.PI / 2 * (e.seed > 50 ? 1 : -1);
  mv(e, (Math.cos(a) * want + Math.cos(s) * 0.5) * e.speed * sm * dt, (Math.sin(a) * want + Math.sin(s) * 0.5) * e.speed * sm * dt);
  if (e.t <= 0) {
    if (d < 250) { e.state = 'charge'; e.t = 0.65; }
    else { for (const o of [-0.16, 0, 0.16]) shootE(e, a + o, 175, 7, 'shadow'); e.t = rand(1.8, 2.5); }
  }
};
AI.kriecher = function (e, dt, sm) {
  e.t -= dt; if (k2Charge(e, dt, sm, 440, 0.55, () => sdwInk(e.x, e.y + 6, 0.5))) return;
  const a = angTo(e, p), d = dist(e, p), wig = Math.sin(time * 6 + e.seed) * 0.5;
  mv(e, Math.cos(a + wig) * e.speed * sm * dt, Math.sin(a + wig) * e.speed * sm * dt);
  if (e.t <= 0 && d < 300) { e.state = 'aim'; e.t = 0.6; e.ang = a; addHz({ type: 'beam', x: e.x, y: e.y, a, w: 30, t: 0.55, dmg: 0, rgb: SDW_RGB, warn: true }); }
  else if (e.t <= 0) e.t = 0.4;
};
AI.irrseele = function (e, dt, sm) {
  e.t -= dt; e.orb = (e.orb || rand(0, TAU)) + dt * 0.9 * (e.seed > 50 ? 1 : -1);
  const tx = p.x + Math.cos(e.orb) * 150, ty = p.y + Math.sin(e.orb) * 120, ta = Math.atan2(ty - e.y, tx - e.x), td = Math.hypot(tx - e.x, ty - e.y);
  if (td > 8) mv(e, Math.cos(ta) * e.speed * sm * dt, Math.sin(ta) * e.speed * sm * dt);
  if (e.t <= 0) { shootE(e, angTo(e, p), 200, 7, 'shadow'); e.t = rand(2.0, 2.8); }
};
AI.nachtschlund = function (e, dt, sm) {
  const d = dist(e, p), a = angTo(e, p), rage = e.hp < e.maxHp * 0.5, S = run.secret; e.t -= dt;
  if (e.state === 'cast') {
    e.st -= dt; if (e.st <= 0 && e.onTick) e.onTick(dt);
    if (e.pull && d > e.r + 40 && state === 'play') try { const pa = angTo(p, e), f = (rage ? 115 : 90) * dt; mv(p, Math.cos(pa) * f, Math.sin(pa) * f); } catch (err) { }
    if (e.t <= 0) { e.state = 'idle'; e.onTick = null; e.pull = false; e.t = rage ? 0.8 : 1.3; }
    return;
  }
  const s = a + Math.PI / 2, k = d > 260 ? 1 : d < 160 ? -0.8 : 0;
  mv(e, (Math.cos(a) * k + Math.cos(s) * 0.3) * e.speed * sm * dt, (Math.sin(a) * k + Math.sin(s) * 0.3) * e.speed * sm * dt);
  if (e.t > 0) return;
  const pat = ['ring', 'haende', 'fan', 'sog', 'dunkel', 'haende', 'ruf'][(e.n++) % 7];
  const cast = (t, st, fn) => { e.state = 'cast'; e.t = t; e.st = st; e.onTick = fn; e.pat = pat; };
  if (pat === 'ring') { let w = 0; cast(1.6, 0.35, () => { const n = rage ? 16 : 12; for (let i = 0; i < n; i++) shootE(e, i * TAU / n + w * 0.27, 160, 8, 'shadow'); w++; e.st = 0.5; }); }
  else if (pat === 'fan') cast(1.3, 0.3, () => { const n = rage ? 7 : 5, aa = angTo(e, p); for (let i = 0; i < n; i++) shootE(e, aa + (i - (n - 1) / 2) * 0.16, 230, 8, 'shadow'); e.st = 0.45; });
  else if (pat === 'haende') cast(1.4, 0.15, () => { // Hände greifen aus dem Boden: um den Zwerg herum, dann direkt unter ihm
    const r = 78, pts = [[0, 0], [-r, -r * 0.6], [r, -r * 0.6], [-r, r * 0.6], [r, r * 0.6]].slice(0, rage ? 5 : 4);
    for (const [dx, dy] of pts) { const x = clamp(p.x + dx, R.x + 30, R.x + R.w - 30), y = clamp(p.y + dy, R.y + 30, R.y + R.h - 30); addHz({ type: 'circle', x, y, r: 40, t: 1.05, dmg: e.dmg * 1.1, rgb: SDW_RGB }); S.hands.push({ x, y, t: 0 }); }
    toast('{skull} Hände greifen aus dem Boden!', SDW_PALE); e.st = 99;
  });
  else if (pat === 'sog') { e.pull = true; toast('{skull} Der Schlund saugt dich an! Lauf dagegen an!', SDW_PALE); cast(rage ? 1.9 : 1.6, 0.6, () => { const n = rage ? 10 : 8; for (let i = 0; i < n; i++) shootE(e, i * TAU / n + time, 135, 8, 'shadow'); e.st = 0.7; }); }
  else if (pat === 'dunkel') cast(1.0, 0.4, () => { S.darkT = 3.6; toast('{skull} Der Nachtschlund verschlingt das Licht!', SDW_PALE); sfx('boom'); shake = Math.max(shake, 6); e.st = 99; });
  else cast(1.0, 0.5, () => {
    if (enemies.filter(x => x.hp > 0).length < 6) for (const [x, y] of sdwPts().slice(0, rage ? 3 : 2)) sdwSpawn(Math.random() < 0.5 ? 'irrseele' : 'zehrer', x, y);
    toast('{skull} Der Nachtschlund ruft verlorene Seelen!', SDW_PALE); e.st = 99;
  });
};

/* ---------- Zeichnen: Schattenwesen ---------- */
function sdwMask(g, fl, w, h, eye, crack, three) { // Knochenmaske mit schmalen Augenschlitzen
  const gr = g.createLinearGradient(-w, -h, w, h); gr.addColorStop(0, '#fbf6ec'); gr.addColorStop(0.6, '#d8d0c2'); gr.addColorStop(1, '#9a9286');
  g.beginPath(); g.moveTo(0, -h); g.bezierCurveTo(w * 1.1, -h, w * 1.05, h * 0.3, w * 0.45, h); g.quadraticCurveTo(0, h * 1.15, -w * 0.45, h); g.bezierCurveTo(-w * 1.05, h * 0.3, -w * 1.1, -h, 0, -h); g.closePath();
  g.lineWidth = 1.3; fs(g, fl ? '#fff' : gr, OL);
  g.fillStyle = '#05020a';
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * w * 0.15, -h * 0.12); g.quadraticCurveTo(s * w * 0.55, -h * 0.42, s * w * 0.8, -h * 0.2); g.quadraticCurveTo(s * w * 0.5, h * 0.12, s * w * 0.15, -h * 0.12); g.fill(); }
  if (three) { g.beginPath(); g.ellipse(0, -h * 0.55, w * 0.13, h * 0.22, 0, 0, TAU); g.fill(); }
  g.save(); g.globalCompositeOperation = 'lighter';
  const ec = eye || SDW_COL;
  for (const s of [-1, 1]) g.drawImage(glowSpr(ec), s * w * 0.5 - 4, -h * 0.25 - 4, 8, 8);
  if (three) g.drawImage(glowSpr(ec), -4, -h * 0.55 - 4, 8, 8);
  g.restore();
  g.fillStyle = '#f4eeff'; for (const s of [-1, 1]) circ(g, s * w * 0.5, -h * 0.24, 0.9); if (three) circ(g, 0, -h * 0.55, 0.9);
  if (crack) { g.strokeStyle = 'rgba(40,30,30,.75)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(w * 0.2, -h); g.lineTo(w * 0.35, -h * 0.6); g.lineTo(w * 0.22, -h * 0.4); g.moveTo(w * 0.35, -h * 0.6); g.lineTo(w * 0.62, -h * 0.55); g.stroke(); }
  g.strokeStyle = 'rgba(60,50,50,.55)'; g.lineWidth = 0.7; for (const x of [-w * 0.2, 0, w * 0.2]) ln(g, x, h * 0.45, x, h * 0.75);
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-w * 0.45, -h * 0.62, w * 0.22, h * 0.1, -0.5, 0, TAU); g.fill();
}
XDRAW.zehrer = (e, fl) => {
  const g = ctx, t = time * 2 + e.seed, dr = e.state === 'drain', ch = e.state === 'charge';
  g.fillStyle = 'rgba(0,0,0,.35)'; ell(g, 0, 24, 12, 4);
  if (dr) { // Seelensog: geisterhafter Strom zum Zwerg
    const pa = angTo(e, p), L = dist(e, p);
    g.save(); g.rotate(pa); g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) { g.strokeStyle = `rgba(216,204,255,${0.35 - k * 0.09})`; g.lineWidth = 6 - k * 1.6; g.beginPath(); g.moveTo(8, 0); for (let x = 8; x <= L; x += 10) g.lineTo(x, Math.sin(x * 0.08 - time * 12 + k * 2) * (4 + k * 2)); g.stroke(); }
    for (let k = 0; k < 4; k++) { const q = ((time * 1.6 + k / 4) % 1), x = L - q * (L - 10); g.drawImage(glowSpr(SDW_PALE), x - 6, -6, 12, 12); }
    g.restore();
  }
  g.save(); g.translate(0, Math.sin(t * 0.8) * 3);
  // Rauchschwaden hinten
  g.save(); g.globalAlpha *= 0.55; g.strokeStyle = 'rgba(70,40,110,.8)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath();
  for (let k = 0; k < 3; k++) { const x0 = -6 + k * 6; g.moveTo(x0, -16); g.bezierCurveTo(x0 - 6 + Math.sin(t + k) * 4, -26, x0 + 6, -30, x0 + Math.sin(t * 1.3 + k) * 6, -38); } g.stroke(); g.restore();
  // zerfetzter Schattenleib, unten verblassend
  const gr = g.createLinearGradient(0, -18, 0, 26); gr.addColorStop(0, '#2c2040'); gr.addColorStop(0.45, '#140c22'); gr.addColorStop(1, 'rgba(10,6,18,0)');
  g.beginPath(); g.moveTo(-9, -14); g.quadraticCurveTo(0, -22, 9, -14); g.quadraticCurveTo(14, 2, 15, 12);
  for (let i = 0; i <= 6; i++) { const x = 15 - i * 5, y = (i % 2 ? 14 : 24) + Math.sin(t * 2 + i) * 3; g.lineTo(x, y); }
  g.quadraticCurveTo(-14, 2, -9, -14); g.closePath(); g.fillStyle = fl ? '#fff' : gr; g.fill();
  g.strokeStyle = 'rgba(0,0,0,.85)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-13, 6); g.quadraticCurveTo(-13, -12, 0, -18); g.quadraticCurveTo(13, -12, 13, 6); g.stroke();
  g.strokeStyle = 'rgba(154,106,255,.35)'; g.lineWidth = 0.9; g.beginPath(); for (const x of [-6, 0, 6]) { g.moveTo(x, -6); g.quadraticCurveTo(x + Math.sin(t + x) * 3, 6, x + Math.sin(t * 1.5 + x) * 4, 18); } g.stroke();
  // Seelenkern in der Brust
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.7 + Math.sin(t * 3) * 0.2; g.drawImage(glowSpr(SDW_COL), -10, -8, 20, 20); g.restore();
  g.fillStyle = '#efe8ff'; circ(g, 0, 2, 1.8);
  // lange Rauch-Arme mit Krallen
  const reach = dr ? 1 : ch ? 0.6 : 0.2 + Math.sin(t) * 0.1, fa = dr || ch ? angTo(e, p) : Math.PI / 2;
  for (const s of [-1, 1]) {
    const sx = s * 10, sy = -6, ex = sx + Math.cos(fa) * 18 * reach + s * 6, ey = sy + Math.sin(fa) * 18 * reach + 10 * (1 - reach);
    g.strokeStyle = '#05020a'; g.lineWidth = 4.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(sx + s * 8, sy + 4, ex, ey); g.stroke();
    g.strokeStyle = fl ? '#fff' : '#2a1e3c'; g.lineWidth = 2.6; g.stroke();
    g.strokeStyle = fl ? '#fff' : '#cfc6e0'; g.lineWidth = 1; g.beginPath(); for (let f = -1; f <= 1; f++) { const fa2 = fa + f * 0.45; g.moveTo(ex, ey); g.lineTo(ex + Math.cos(fa2) * 6, ey + Math.sin(fa2) * 6); } g.stroke();
  }
  // Haarsträhnen aus Schatten um die Maske
  g.strokeStyle = fl ? '#fff' : '#0a0612'; g.lineWidth = 2; g.beginPath();
  for (let k = 0; k < 5; k++) { const x0 = -7 + k * 3.5; g.moveTo(x0, -20); g.quadraticCurveTo(x0 + Math.sin(t + k) * 4, -12, x0 * 1.4 + Math.sin(t * 1.4 + k) * 2, -4); } g.stroke();
  g.save(); g.translate(0, -12); sdwMask(g, fl, 7, 8.5, ch || dr ? '#ffffff' : SDW_COL, true, false); g.restore();
  g.restore();
};
XDRAW.kriecher = (e, fl) => {
  const g = ctx, rush = e.state === 'rush', aim = e.state === 'aim', T = time * (rush ? 22 : 9) + e.seed, ang = rush || aim ? e.ang : angTo(e, p), dir = Math.cos(ang) >= 0 ? 1 : -1;
  g.save(); g.scale(dir, aim ? 0.86 : 1); g.translate(0, aim ? 3 : 0);
  g.fillStyle = 'rgba(0,0,0,.4)'; ell(g, 0, 13, 22, 5);
  // Rauchschweif
  g.save(); g.globalAlpha *= 0.6; g.strokeStyle = '#1a1028'; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.lineWidth = 6 - k * 1.8; g.beginPath(); g.moveTo(-14, -1); g.quadraticCurveTo(-24, -6 + Math.sin(T * 0.4 + k) * 4, -32 - k * 3, -2 + Math.sin(T * 0.3 + k) * 6); g.stroke(); } g.restore();
  // lange Spinnenbeine (zwei pro Seite)
  const legs = [[-8, 0, 1], [-2, 2, -1], [5, 0, 1], [10, 2, -1]];
  for (const [lw, c] of [[3.6, '#000'], [2, fl ? '#fff' : '#2a1e3c']]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath();
    for (const [x, ph, s] of legs) { const k = Math.sin(T + ph) * 4; g.moveTo(x, 2); g.lineTo(x + s * 5 + k * 0.4, -10 + Math.abs(k) * 0.3); g.lineTo(x + s * 9 + k, 13); } g.stroke(); }
  // Körper mit Stachelkamm
  g.beginPath(); g.moveTo(-14, 2); for (let i = 0; i <= 7; i++) { const x = -13 + i * 3.8; g.lineTo(x, -6 - (i % 2 ? 7 + Math.sin(T * 0.3 + i) : 2)); } g.lineTo(14, -2); g.quadraticCurveTo(10, 8, -6, 7); g.closePath();
  const bg = g.createLinearGradient(0, -12, 0, 8); bg.addColorStop(0, '#3a2a54'); bg.addColorStop(1, '#0a0612'); g.lineWidth = 1.3; fs(g, fl ? '#fff' : bg, OL);
  g.strokeStyle = 'rgba(154,106,255,.45)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-10, -2); g.quadraticCurveTo(0, -6, 10, -2); g.stroke();
  // tropfender Schatten
  g.fillStyle = '#0a0612'; for (const x of [-6, 2]) { const dy = (T * 0.5 + x) % 6; g.beginPath(); g.ellipse(x, 8 + dy, 1.2, 2, 0, 0, TAU); g.fill(); }
  // Kopf mit Augenhaufen und Nadelzähnen
  g.save(); g.translate(16, -1);
  g.beginPath(); g.ellipse(0, 0, 8, 7, 0.15, 0, TAU); g.lineWidth = 1.3; fs(g, fl ? '#fff' : '#1e1430', OL);
  const open = rush ? 1 : aim ? 0.7 : 0.25 + Math.sin(T * 0.25) * 0.1;
  g.beginPath(); g.moveTo(-2, 2); g.quadraticCurveTo(5, 2 + open * 2, 9, 1); g.quadraticCurveTo(5, 4 + open * 5, -2, 3); g.closePath(); g.fillStyle = '#3a0a2a'; g.fill(); g.strokeStyle = OL; g.lineWidth = 0.9; g.stroke();
  g.fillStyle = '#f0eaff'; g.beginPath(); for (let i = 0; i < 4; i++) { const x = -0.5 + i * 2.3; g.moveTo(x, 2.2); g.lineTo(x + 0.7, 3.8 + open * 1.5); g.lineTo(x + 1.4, 2.2); } g.fill();
  g.save(); g.globalCompositeOperation = 'lighter';
  const ec = aim || rush ? '#ff6ad8' : SDW_COL;
  for (const [x, y, r] of [[2, -3.5, 1.6], [5.5, -2.5, 1.3], [-1.5, -2, 1.1], [4, -5.5, 1], [0.5, -6, 0.9]]) { g.drawImage(glowSpr(ec), x - r * 3, y - r * 3, r * 6, r * 6); }
  g.restore();
  for (const [x, y, r] of [[2, -3.5, 1.6], [5.5, -2.5, 1.3], [-1.5, -2, 1.1], [4, -5.5, 1], [0.5, -6, 0.9]]) { g.fillStyle = '#fff'; circ(g, x, y, r * 0.7); }
  g.restore();
  g.restore();
};
XDRAW.irrseele = (e, fl) => {
  const g = ctx, t = time * 4 + e.seed, mvA = Math.atan2(p.y - e.y, p.x - e.x);
  g.save(); g.globalCompositeOperation = 'lighter';
  g.drawImage(glowSpr('#b8c8ff'), -22, -22, 44, 44);
  for (let k = 0; k < 3; k++) { const a = t * 0.9 + k * TAU / 3; g.fillStyle = 'rgba(200,210,255,.7)'; circ(g, Math.cos(a) * 13, Math.sin(a) * 7 - 2, 1.3); }
  // Schweif nach hinten
  g.fillStyle = 'rgba(170,190,255,.45)'; g.beginPath(); g.moveTo(-7, -2); g.quadraticCurveTo(-4, 10, Math.sin(t) * 5, 20); g.quadraticCurveTo(4, 10, 7, -2); g.fill();
  g.fillStyle = fl ? '#fff' : 'rgba(225,232,255,.95)'; g.beginPath(); g.arc(0, -3, 8, 0, TAU); g.fill();
  g.restore();
  g.strokeStyle = 'rgba(120,130,200,.8)'; g.lineWidth = 0.9; g.beginPath(); g.arc(0, -3, 8, Math.PI * 0.1, Math.PI * 0.9); g.stroke();
  // klagendes Gesicht
  g.fillStyle = '#2a2a4a'; g.beginPath(); g.ellipse(-2.8, -4.5, 1.4, 2.2, 0.2, 0, TAU); g.fill(); g.beginPath(); g.ellipse(2.8, -4.5, 1.4, 2.2, -0.2, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(0, 0.6, 1.6, 2.4 + Math.sin(t * 2) * 0.6, 0, 0, TAU); g.fill();
  void mvA;
};
XDRAW.nachtschlund = (e, fl) => {
  const g = ctx, t = time + e.seed, cast = e.state === 'cast', rage = e.hp < e.maxHp * 0.5, S = 1.9;
  g.save(); g.scale(S, S); g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = 'rgba(0,0,0,.45)'; ell(g, 0, 20, 26, 7);
  // Wut-Aura aus violettem Feuer
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= (rage ? 0.7 : 0.35) + Math.sin(t * 4) * 0.1; g.drawImage(glowSpr(rage ? '#d05aff' : SDW_COL), -46, -54, 92, 92); g.restore();
  // gefangene Seelen kreisen
  for (let k = 0; k < 5; k++) { const a = t * 0.9 + k * TAU / 5, x = Math.cos(a) * 30, y = Math.sin(a) * 12 - 6; g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#c8d4ff'), x - 5, y - 5, 10, 10); g.restore(); g.fillStyle = '#eef0ff'; circ(g, x, y, 1.6); }
  // Krone aus Schattenranken
  for (let k = 0; k < 6; k++) { const s = k < 3 ? -1 : 1, i = k % 3, bx = s * (4 + i * 5), sway = Math.sin(t * 1.6 + k) * 2.5;
    g.strokeStyle = '#000'; g.lineWidth = 4.6 - i; g.beginPath(); g.moveTo(bx, -22); g.quadraticCurveTo(bx + s * (4 + i * 3), -34 - i * 2, bx + s * (6 + i * 5) + sway, -44 + i * 5); g.stroke();
    g.strokeStyle = fl ? '#fff' : '#2a1e3c'; g.lineWidth = 2.8 - i * 0.6; g.stroke();
    g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(SDW_COL), bx + s * (6 + i * 5) + sway - 4, -48 + i * 5, 8, 8); g.restore(); }
  // gewaltiger Schattenleib mit wogendem Rand
  g.beginPath(); for (let i = 0; i <= 28; i++) { const a = Math.PI * 1.05 + i / 28 * Math.PI * 0.9 * 2.2, rr_ = 24 + Math.sin(i * 1.7 + t * 2.4) * 2.2 + (i % 3 === 0 ? 2 : 0); g.lineTo(Math.cos(a) * rr_ * 1.05, Math.sin(a) * rr_ * 0.95 - 4); }
  g.closePath();
  const bg = g.createRadialGradient(-6, -14, 2, 0, -2, 30); bg.addColorStop(0, '#3e2c5c'); bg.addColorStop(0.6, '#160e24'); bg.addColorStop(1, '#05020a');
  g.lineWidth = 1.6; fs(g, fl ? '#fff' : bg, OL);
  g.strokeStyle = 'rgba(154,106,255,.3)'; g.lineWidth = 1; g.beginPath(); for (let k = 0; k < 5; k++) { const x = -16 + k * 8; g.moveTo(x, 4); g.quadraticCurveTo(x + Math.sin(t + k) * 4, 12, x + Math.sin(t * 1.3 + k) * 3, 19); } g.stroke();
  // Arme mit Krallenhänden
  const up = cast ? -12 : 0;
  for (const sd of [-1, 1]) {
    const sx = sd * 20, sy = -4, hx = sd * 34, hy = 6 + up + Math.sin(t * 2 + sd) * 2;
    g.strokeStyle = '#000'; g.lineWidth = 7.5; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(sd * 32, -10 + up * 0.5, hx, hy); g.stroke();
    g.strokeStyle = fl ? '#fff' : '#22182f'; g.lineWidth = 5.4; g.stroke();
    g.strokeStyle = '#000'; g.lineWidth = 2.6; g.beginPath(); for (let f = 0; f < 4; f++) { const fa = Math.PI / 2 + sd * (0.3 - f * 0.35) + (cast ? -sd * 0.5 : 0); g.moveTo(hx, hy); g.quadraticCurveTo(hx + Math.cos(fa) * 5, hy + Math.sin(fa) * 5, hx + Math.cos(fa + sd * 0.4) * 9, hy + Math.sin(fa + sd * 0.4) * 9); } g.stroke();
    g.strokeStyle = fl ? '#fff' : '#e8e0f4'; g.lineWidth = 1.2; g.stroke();
    if (cast) { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(SDW_COL), hx - 9, hy - 9, 18, 18); g.restore(); }
  }
  // Schlund unter der Maske
  const op = cast ? 1 : 0.3 + Math.sin(t * 1.5) * 0.1;
  g.beginPath(); g.ellipse(0, 2, 11, 3 + op * 6, 0, 0, TAU); g.fillStyle = '#2a0620'; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.2; g.stroke();
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.5 + op * 0.4; g.drawImage(glowSpr('#ff4ab8'), -10, -6 + op, 20, 16); g.restore();
  g.fillStyle = fl ? '#fff' : '#f4eefc'; g.beginPath();
  for (let i = 0; i < 6; i++) { const x = -9 + i * 3.6; g.moveTo(x, 2 - (3 + op * 6)); g.lineTo(x + 1.2, 2 - (3 + op * 6) + 3.2); g.lineTo(x + 2.4, 2 - (3 + op * 6)); g.moveTo(x, 2 + 3 + op * 6); g.lineTo(x + 1.2, 2 + 3 + op * 6 - 3.2); g.lineTo(x + 2.4, 2 + 3 + op * 6); } g.fill();
  // große Maske mit drittem Auge
  g.save(); g.translate(0, -15); sdwMask(g, fl, 11, 12, rage ? '#ff6ad8' : cast ? '#ffffff' : SDW_COL, true, true); g.restore();
  g.restore();
};
/* Augen leuchten durch die Dunkelheit */
const SDW_EYES = { zehrer: [[-3.5, -15], [3.5, -15]], kriecher: [[19, -4], [21, -3.5]], nachtschlund: [[-10.5, -34], [10.5, -34], [0, -40]] };
function sdwEyeGlow() {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const e of enemies) {
    if (!(e.hp > 0) || e.under) continue;
    const es = e.sc || (e.elite ? 1.25 : 1);
    if (e.type === 'irrseele') { ctx.globalAlpha = 0.55; ctx.drawImage(glowSpr('#b8c8ff'), e.x - 26, e.y - 30, 52, 52); continue; }
    const P = SDW_EYES[e.type]; if (!P) { ctx.globalAlpha = 0.35; ctx.drawImage(glowSpr(SDW_COL), e.x - 16, e.y - 22, 32, 32); continue; }
    const dir = e.type === 'kriecher' ? (Math.cos(e.state === 'rush' || e.state === 'aim' ? e.ang : angTo(e, p)) >= 0 ? 1 : -1) : 1;
    const hot = e.state === 'charge' || e.state === 'drain' || e.state === 'aim' || e.state === 'rush' || e.state === 'cast';
    ctx.globalAlpha = hot ? 1 : 0.75;
    for (const [dx, dy] of P) { const x = e.x + dx * dir * es, y = e.y + dy * es; ctx.drawImage(glowSpr(hot ? '#ff8ae8' : SDW_COL), x - 7, y - 7, 14, 14); }
  }
  ctx.restore();
}

/* ---------- Pfuhl im normalen Raum ---------- */
function sdwAllowed() {
  if (!run || run.daily || run.secret || state === 'menu') return false;
  if (!run.endless && run.ch < 3) return false;
  const k = rk(); if (k === 5 || k === ROOMS || run.room < 3) return false;
  if (run.endless) return run.room - (run.sdwRoom || -99) >= 25;
  return !run.sdwDone;
}
const SDW_CHANCE = 0.004; // extrem selten: etwa einmal in 250 Räumen
{
  const _rf = renderFloor;
  renderFloor = function () {
    const c = _rf.apply(this, arguments);
    if (!run || !run.secretBuild) sdwZone = null;
    try {
      const forced = save.sdwForce || run && run.forceSdw;
      if (run && !run.secretBuild && !(typeof ritZone !== 'undefined' && ritZone) && !(typeof alnZone !== 'undefined' && alnZone) && sdwAllowed() && (Math.random() < SDW_CHANCE || forced)) {
        let s = null; for (let i = 0; i < 8 && !s; i++) { const q = rmSpot(Math.random, 70, R.y + 170, R.y + R.h - 210); if (q && Math.abs(q.x - W / 2) > 70) s = q; }
        if (s) {
          save.sdwForce = false; if (run) run.forceSdw = false;
          sdwZone = { x: s.x, y: s.y, t: 0, act: -1, used: false, woke: 0, reach: 0 };
          const g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); sdwStain(g, s.x, s.y);
          if (run.endless) run.sdwRoom = run.room;
        }
      }
    } catch (err) { console.error(err); }
    return c;
  };
}
function sdwStain(g, x, y) { // dunkler Fleck mit Rissen um den Pfuhl
  g.save();
  const bg = g.createRadialGradient(x, y, 10, x, y, 95); bg.addColorStop(0, 'rgba(10,4,20,.75)'); bg.addColorStop(0.6, 'rgba(20,8,30,.35)'); bg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = bg; g.beginPath(); g.ellipse(x, y, 95, 62, 0, 0, TAU); g.fill();
  const rng = mulberry32((x * 7 + y * 13) | 0);
  g.strokeStyle = 'rgba(20,6,34,.8)'; g.lineWidth = 2; g.lineCap = 'round';
  for (let k = 0; k < 9; k++) { const a = rng() * TAU; let px = x + Math.cos(a) * 44, py = y + Math.sin(a) * 20; g.beginPath(); g.moveTo(px, py); for (let j = 0; j < 4; j++) { px += Math.cos(a + (rng() - 0.5)) * 12; py += Math.sin(a + (rng() - 0.5)) * 8; g.lineTo(px, py); } g.stroke(); }
  g.strokeStyle = 'rgba(154,106,255,.25)'; g.lineWidth = 0.8;
  for (let k = 0; k < 9; k++) { const a = k * 0.7; ln(g, x + Math.cos(a) * 46, y + Math.sin(a) * 21, x + Math.cos(a) * 60, y + Math.sin(a) * 28); }
  g.restore();
}
function sdwHand(g, x0, y0, x1, y1, w, fl, grab) { // Schattenarm mit Krallenhand
  const mx = (x0 + x1) / 2 + (y1 - y0) * 0.25, my = (y0 + y1) / 2 - Math.abs(x1 - x0) * 0.2 - 10;
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.55; g.drawImage(glowSpr(SDW_COL), x1 - 16, y1 - 16, 32, 32); g.restore();
  g.lineCap = 'round';
  g.strokeStyle = '#000'; g.lineWidth = w + 2.6; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, x1, y1); g.stroke();
  g.strokeStyle = fl ? '#fff' : '#1c1228'; g.lineWidth = w; g.stroke();
  g.strokeStyle = 'rgba(184,150,255,.55)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x0 - w * 0.25, y0); g.quadraticCurveTo(mx - w * 0.25, my, x1 - w * 0.2, y1); g.stroke();
  const a = Math.atan2(y1 - my, x1 - mx), sp = grab ? 0.3 : 0.5, cu = grab ? 1.0 : 0.35, L = w * 1.9;
  // Handfläche
  g.beginPath(); g.ellipse(x1, y1, w * 0.95, w * 0.75, a, 0, TAU); g.fillStyle = '#000'; g.fill(); g.beginPath(); g.ellipse(x1, y1, w * 0.75, w * 0.55, a, 0, TAU); g.fillStyle = fl ? '#fff' : '#22182f'; g.fill();
  // vier lange Finger + Daumen
  const F = []; for (let f = -1.5; f <= 1.5; f++) F.push([a + f * sp, L]); F.push([a + (grab ? 1.5 : 1.25), L * 0.6]);
  for (const [lw, c] of [[3.4, '#000'], [2, fl ? '#fff' : '#2a1e3c']]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath();
    for (const [fa, l] of F) { const kx = x1 + Math.cos(fa) * l * 0.55, ky = y1 + Math.sin(fa) * l * 0.55; g.moveTo(x1, y1); g.lineTo(kx, ky); g.lineTo(kx + Math.cos(fa + cu) * l * 0.5, ky + Math.sin(fa + cu) * l * 0.5); } g.stroke(); }
  g.fillStyle = '#efe8ff'; for (const [fa, l] of F) { const kx = x1 + Math.cos(fa) * l * 0.55, ky = y1 + Math.sin(fa) * l * 0.55; circ(g, kx + Math.cos(fa + cu) * l * 0.5, ky + Math.sin(fa + cu) * l * 0.5, 1.1); }
}
function drawSdwPool(z) {
  const g = ctx, awake = roomCleared, t = time, W2 = 46 + z.woke * 6, H2 = 20 + z.woke * 3;
  g.save();
  // Pfuhl
  const pg = g.createRadialGradient(z.x, z.y, 4, z.x, z.y, W2); pg.addColorStop(0, '#000000'); pg.addColorStop(0.75, '#0a0414'); pg.addColorStop(1, '#2a1640');
  g.fillStyle = pg; g.beginPath(); g.ellipse(z.x, z.y, W2, H2, 0, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.9)'; g.lineWidth = 2; g.stroke();
  g.save(); g.globalCompositeOperation = 'lighter';
  g.strokeStyle = `rgba(${SDW_RGB},${0.35 + Math.sin(t * 2) * 0.15 + z.woke * 0.3})`; g.lineWidth = 1.6; g.beginPath(); g.ellipse(z.x, z.y, W2 - 2, H2 - 1, 0, 0, TAU); g.stroke();
  for (let k = 0; k < 3; k++) { const q = (t * 0.35 + k / 3) % 1; g.strokeStyle = `rgba(${SDW_RGB},${(1 - q) * 0.4})`; g.lineWidth = 1.2; g.beginPath(); g.ellipse(z.x, z.y, W2 * q, H2 * q, 0, 0, TAU); g.stroke(); }
  // Glanz auf der Oberfläche
  g.strokeStyle = 'rgba(200,180,255,.25)'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(z.x - 6, z.y - 5, W2 * 0.5, H2 * 0.35, 0, Math.PI * 1.1 + Math.sin(t) * 0.2, Math.PI * 1.6 + Math.sin(t) * 0.2); g.stroke();
  if (awake) { g.globalAlpha = 0.45 + z.woke * 0.4; g.drawImage(glowSpr(SDW_COL), z.x - W2 * 1.6, z.y - W2 * 1.4, W2 * 3.2, W2 * 2.4); }
  g.restore();
  // Blasen
  for (let k = 0; k < 4; k++) { const q = (t * 0.6 + k * 0.27) % 1, bx = z.x + Math.cos(k * 2.1) * W2 * 0.5, by = z.y + Math.sin(k * 2.1) * H2 * 0.4; g.strokeStyle = `rgba(154,106,255,${0.6 * (1 - q)})`; g.lineWidth = 1; g.beginPath(); g.arc(bx, by - q * 4, 1.5 + q * 3, 0, TAU); g.stroke(); }
  // Ranken am Rand
  g.lineCap = 'round';
  for (let k = 0; k < 7; k++) { const a = k * TAU / 7 + 0.3, bx = z.x + Math.cos(a) * W2 * 0.92, by = z.y + Math.sin(a) * H2 * 0.92, h = 6 + z.woke * 10 + Math.sin(t * 3 + k) * 3;
    g.strokeStyle = '#05020a'; g.lineWidth = 3; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + Math.sin(t * 2 + k) * 5, by - h * 0.6, bx + Math.sin(t * 2.6 + k) * 4, by - h); g.stroke(); }
  // Hände, sobald der Raum leer ist
  if (awake && z.act < 0) {
    for (let k = 0; k < 3; k++) {
      const a = Math.PI + 0.5 + k * 0.9, bx = z.x + Math.cos(a) * W2 * 0.55, by = z.y + Math.sin(a) * H2 * 0.4 + 4;
      const rise = clamp(z.woke * 1.4 - k * 0.2, 0, 1), idle = Math.sin(t * 1.8 + k * 2);
      const tx = bx + idle * 10 + (p.x - bx) * z.reach * 0.6, ty = by - 26 - rise * 30 + (p.y - by) * z.reach * 0.6;
      if (rise > 0) sdwHand(g, bx, by, bx + (tx - bx) * rise, by + (ty - by) * rise, 7, false, z.reach > 0.6);
    }
  }
  g.restore();
  if (z.act >= 0) { // Zwerg wird hinabgezogen
    const k = z.act, sink = clamp((k - 0.35) / 0.9, 0, 1);
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.4, bx = z.x + Math.cos(a) * W2 * 0.7, by = z.y + Math.sin(a) * H2 * 0.7; sdwHand(g, bx, by, p.x + Math.cos(a) * 9, p.y - 6 + Math.sin(a) * 5 - (1 - sink) * 6, 6.5, false, true); }
    g.save(); g.globalAlpha = 0.6 + sink * 0.4; g.fillStyle = '#05020a'; g.beginPath(); g.ellipse(p.x, p.y + 14 - sink * 14, 16 + sink * 6, 6 + sink * 16, 0, 0, TAU); g.fill(); g.restore();
    if (k > 1.15) { g.save(); g.globalAlpha = clamp((k - 1.15) * 2.2, 0, 0.95); g.fillStyle = '#05020a'; g.fillRect(0, 0, W, H); g.restore(); }
  }
  if (!awake) { const d = Math.hypot(p.x - z.x, p.y - z.y); if (d < 120) hudText('…flüstert da etwas?', z.x, z.y - 40, '800 11px system-ui, sans-serif', '#c8b8ff', 'center'); }
}
{
  const _gi = getInput;
  getInput = function () { const i = _gi.apply(this, arguments); return sdwLock ? { x: 0, y: 0 } : i; };
  const _br = buildRoom;
  buildRoom = function () { sdwLock = false; _br.apply(this, arguments); };
  const _ru = runeUpdate;
  runeUpdate = function (dt) {
    _ru(dt);
    if (!run || !p || state !== 'play') return;
    const z = sdwZone;
    if (!z || z.used || run.secret) return;
    const d = Math.hypot(p.x - z.x, (p.y - z.y) * 1.2);
    if (z.act >= 0) {
      z.act += dt; p.inv = Math.max(p.inv, 0.5);
      const k = Math.min(1, dt * 5); p.x += (z.x - p.x) * k; p.y += (z.y - 2 - p.y) * k;
      if (Math.random() < dt * 24) amb.push({ k: 'sparkle', x: z.x + rand(-44, 44), y: z.y + rand(-14, 14), vx: 0, vy: rand(-70, -30), life: 0.8, max: 0.8, col: SDW_COL });
      if (z.act > 1.55 && !fadeDir) { z.used = true; fadeDir = 1; fadeCb = () => enterShadow(z); }
      return;
    }
    if (!roomCleared) { if (d < 70 && !z.warned) { z.warned = true; toast('{skull} Ein Pfuhl aus flüssigem Schatten… er ruht, solange hier noch Gegner leben.', SDW_PALE); } return; }
    if (!z.wokeT) { z.wokeT = 1; sfx('alarm'); toast('{skull} Der Schattenpfuhl erwacht – Hände tasten nach dir!', SDW_COL); }
    z.woke = Math.min(1, z.woke + dt * 0.8);
    z.reach = clamp(1 - (d - 100) / 140, 0, 1);
    if (Math.random() < dt * (4 + z.reach * 20)) amb.push({ k: 'sparkle', x: z.x + rand(-40, 40), y: z.y + rand(-12, 12), vx: 0, vy: rand(-50, -20), life: 0.9, max: 0.9, col: SDW_COL });
    if (d < 100 && z.woke > 0.6) { z.act = 0; sdwLock = true; shake = Math.max(shake, 8); sfx('boom'); toast('{skull} Schattenwesen packen dich und ziehen dich hinab!', SDW_COL); }
  };
  const _rd = runeDraw;
  runeDraw = function () {
    if (sdwZone && !sdwZone.used && !(run && run.secret)) try { drawSdwPool(sdwZone); } catch (err) { }
    _rd();
    try { sdwDrawTop(); } catch (err) { }
  };
}

/* ---------- Die Schattenwelt ---------- */
const SDW_THEME = { k2: null, name: 'Schattenwelt', floor: '#16121e', wall: '#05030a', rock: '#2a2236', accent: SDW_COL, dark: 'rgba(3,0,8,0.94)', glow: '#b89aff', bullet: 'shadow', mush: SDW_COL, critter: 'beetle', props: ['crystals', 'lantern', 'crystals', 'crate'] };
function sdwPts() { const P = []; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * TAU / 6; P.push([SDW_CX + Math.cos(a) * SDW_PR * 1.1, SDW_CY + Math.sin(a) * SDW_PR * 0.85]); } return P; }
function sdwInk(x, y, s = 1) {
  effects.push({ type: 'ring', x, y, r: 50 * s, life: 0.45, max: 0.45, col: SDW_RGB });
  spark(x, y, '#2a1e3c', Math.round(12 * s), 160, 3.5, 0.6); spark(x, y, SDW_COL, Math.round(6 * s), 120, 2.5, 0.4);
}
function sdwSpawn(type, x, y) {
  const e = spawnEnemy(type, x, y, 0.75); sdwInk(x, y, type === 'nachtschlund' ? 1.8 : 0.8);
  if (type === 'nachtschlund') e.n = 0;
  run.secret.pillars.push({ x, y, t: 0, big: type === 'nachtschlund' });
  return e;
}
function enterShadow(z) {
  sdwLock = false;
  const snap = { CH, obstacles, torches, floorCanvas, hazards, roomZones, glowProps, emitters, lights, decals, critters, pickups, roomCleared, z, px: z.x, py: z.y + 60 };
  run.sdwDone = true; save.sdwRuns = (save.sdwRuns || 0) + 1; persist();
  CH = Object.assign({}, CH, SDW_THEME);
  enemies = []; pshots = []; ebullets = []; pickups = []; parts = []; texts = []; effects = []; pendingVolleys = []; critters = []; amb = []; decals = []; hazards = [];
  obstacles = [];
  run.secretBuild = true; try { floorCanvas = renderFloor(); } finally { run.secretBuild = false; }
  roomZones = []; if (typeof ritZone !== 'undefined') ritZone = null; if (typeof alnZone !== 'undefined') alnZone = null; sdwZone = null; torches = []; lights = []; glowProps = [];
  const g = floorCanvas.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); sdwFloor(g);
  run.secret = { shadow: true, snap, wave: 0, t: 2.0, done: false, ret: null, pillars: [], lootT: 0, lr: 1, darkT: 0, hands: [] };
  roomCleared = true; roomTime = 0;
  p.x = W / 2; p.y = R.y + R.h - 80; p.inv = 1.6;
  shake = 8; sfx('boom');
  toast('{skull} Du bist in der Schattenwelt! Nur deine Laterne leuchtet …', SDW_COL);
  for (let i = 0; i < 40; i++) amb.push({ k: 'dust', x: rand(R.x, R.x + R.w), y: rand(R.y, R.y + R.h), vx: rand(-6, 6), vy: rand(-8, 2), ph: rand(0, TAU), s: rand(0.8, 2) });
}
function sdwFloor(g) {
  g.save();
  const rng = mulberry32(4242);
  // Wände: schwarzer Fels mit violetten Adern
  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.rect(R.x, R.y, R.w, R.h); g.clip('evenodd');
  g.fillStyle = '#06040a'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(154,106,255,.14)'; g.lineWidth = 1.2;
  for (let k = 0; k < 40; k++) { let x = rng() * W, y = rng() * H; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (rng() - 0.5) * 30; y += rng() * 26; g.lineTo(x, y); } g.stroke(); }
  g.restore();
  // Boden: unregelmäßige Steinplatten
  const fg = g.createRadialGradient(W / 2, SDW_CY, 40, W / 2, SDW_CY, R.h * 0.8); fg.addColorStop(0, '#221c2e'); fg.addColorStop(1, '#0c0a12');
  g.fillStyle = fg; g.fillRect(R.x, R.y, R.w, R.h);
  for (let y = R.y; y < R.y + R.h; y += 34) for (let x = R.x - (y / 34 % 2) * 20; x < R.x + R.w; x += 40) {
    const w = 36 + rng() * 6, h = 30 + rng() * 4, sh = rng();
    g.fillStyle = `rgba(${40 + sh * 20},${32 + sh * 16},${56 + sh * 24},${0.35 + rng() * 0.25})`; rr(g, x + 2, y + 2, w - 4, h - 4, 5); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1.4; g.stroke();
  }
  // leuchtende Risse
  g.lineCap = 'round';
  for (let k = 0; k < 16; k++) { let x = R.x + rng() * R.w, y = R.y + rng() * R.h; g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 2.2; const pts = [[x, y]]; for (let j = 0; j < 5; j++) { x += (rng() - 0.5) * 40; y += (rng() - 0.5) * 30; pts.push([x, y]); }
    g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.stroke(); g.strokeStyle = 'rgba(154,106,255,.35)'; g.lineWidth = 0.9; g.stroke(); }
  // Knochen und Schädel
  for (let k = 0; k < 10; k++) { const x = R.x + 30 + rng() * (R.w - 60), y = R.y + 30 + rng() * (R.h - 60), a = rng() * TAU;
    if (Math.hypot(x - SDW_CX, y - SDW_CY) < SDW_PR + 20) continue;
    g.save(); g.translate(x, y); g.rotate(a);
    if (k % 3) { g.strokeStyle = '#8a8478'; g.lineWidth = 2.4; ln(g, -6, 0, 6, 0); g.fillStyle = '#9a9488'; for (const s of [-1, 1]) { circ(g, s * 6.5, -1.2, 1.6); circ(g, s * 6.5, 1.2, 1.6); } }
    else { g.fillStyle = '#9a9488'; g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fill(); g.fillRect(-3, 3, 6, 3); g.fillStyle = '#16121e'; circ(g, -1.8, -0.5, 1.3); circ(g, 1.8, -0.5, 1.3); }
    g.restore(); }
  // blasse Seelenblumen
  for (let k = 0; k < 14; k++) { const x = R.x + 20 + rng() * (R.w - 40), y = R.y + 20 + rng() * (R.h - 40); if (Math.hypot(x - SDW_CX, y - SDW_CY) < SDW_PR) continue;
    g.strokeStyle = '#2a3a3a'; g.lineWidth = 1; ln(g, x, y + 6, x, y); g.fillStyle = 'rgba(180,210,255,.75)'; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; circ(g, x + Math.cos(a) * 2.2, y + Math.sin(a) * 2.2, 1.4); } g.fillStyle = '#eef4ff'; circ(g, x, y, 1); }
  // Siegel in der Mitte: Mondsicheln um ein geschlossenes Auge
  const cx = SDW_CX, cy = SDW_CY;
  g.strokeStyle = 'rgba(154,106,255,.55)'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(cx, cy, SDW_PR, SDW_PR * 0.72, 0, 0, TAU); g.stroke();
  g.lineWidth = 1; g.beginPath(); g.ellipse(cx, cy, SDW_PR - 14, SDW_PR * 0.72 - 10, 0, 0, TAU); g.stroke();
  for (let k = 0; k < 8; k++) { const a = k * TAU / 8, x = cx + Math.cos(a) * (SDW_PR - 7), y = cy + Math.sin(a) * (SDW_PR * 0.72 - 5);
    g.fillStyle = 'rgba(154,106,255,.55)'; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); g.fillStyle = '#0c0a12'; g.beginPath(); g.arc(x + 2.5, y - 1, 5, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(154,106,255,.5)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx - 40, cy); g.quadraticCurveTo(cx, cy - 26, cx + 40, cy); g.quadraticCurveTo(cx, cy + 26, cx - 40, cy); g.stroke();
  g.beginPath(); g.moveTo(cx - 30, cy + 2); g.quadraticCurveTo(cx, cy + 14, cx + 30, cy + 2); g.stroke();
  for (let k = -3; k <= 3; k++) ln(g, cx + k * 8, cy + 8 - Math.abs(k) * 1.4, cx + k * 9.5, cy + 14 - Math.abs(k) * 1.2);
  for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + 0.3; ln(g, cx + Math.cos(a) * 52, cy + Math.sin(a) * 38, cx + Math.cos(a) * (SDW_PR - 26), cy + Math.sin(a) * (SDW_PR * 0.72 - 20)); }
  g.restore();
}
const SDW_WAVES = [
  ['kriecher', 'zehrer', 'kriecher', 'irrseele', 'irrseele'],
  ['zehrer', 'kriecher', 'zehrer', 'irrseele', 'kriecher', 'irrseele'],
  ['kriecher', 'zehrer', 'irrseele', 'zehrer', 'kriecher', 'irrseele'],
  ['nachtschlund', 'irrseele', 'irrseele'],
];
function sdwUpdate(dt) {
  const S = run.secret;
  for (const pl of S.pillars) pl.t += dt; S.pillars = S.pillars.filter(pl => pl.t < 1);
  for (const h of S.hands) h.t += dt; S.hands = S.hands.filter(h => h.t < 1.5);
  S.darkT = Math.max(0, S.darkT - dt); S.lr += ((S.darkT > 0 ? 0.55 : 1) - S.lr) * Math.min(1, dt * 3);
  if (Math.random() < dt * 4) amb.push({ k: 'sparkle', x: SDW_CX + rand(-SDW_PR, SDW_PR), y: SDW_CY + rand(-SDW_PR, SDW_PR) * 0.7, vx: 0, vy: rand(-30, -10), life: 1.4, max: 1.4, col: SDW_COL });
  if (S.done) {
    if (S.ret) {
      const R_ = S.ret; R_.age += dt;
      const inside = Math.hypot(p.x - SDW_CX, p.y - SDW_CY) < 40 && R_.age > 1;
      if (inside) { R_.t += dt; if (R_.t > 1.1 && !fadeDir) { fadeDir = 1; fadeCb = sdwLeave; R_.t = -99; } } else if (R_.t > 0) R_.t = Math.max(0, R_.t - dt * 2);
    } else if ((S.lootT += dt) > 2.4) { S.ret = { t: 0, age: 0 }; sfx('door'); toast('{check} Ein Riss aus Licht öffnet sich in der Mitte – stell dich hinein.', '#ffe9a0'); }
    return;
  }
  if (enemies.some(e => !e.passive && e.hp > 0)) return;
  S.t -= dt; if (S.t > 0) return;
  if (S.wave >= SDW_WAVES.length) { sdwReward(); S.done = true; return; }
  const wv = SDW_WAVES[S.wave++], P = sdwPts();
  wv.forEach((type, i) => { const [x, y] = type === 'nachtschlund' ? [SDW_CX, SDW_CY - 40] : P[(i * 2 + S.wave) % 6]; sdwSpawn(type, x, y); });
  sfx('alarm'); shake = Math.max(shake, 6);
  toast(S.wave === SDW_WAVES.length ? '{skull} Der Nachtschlund erhebt sich aus dem Siegel!' : `{skull} Welle ${S.wave}/${SDW_WAVES.length}: Schatten kriechen aus der Dunkelheit!`, SDW_COL);
  S.t = 1.3;
}
const SDW_LOOT = ['schwert', 'ruestung', 'begleiter'];
function sdwHas(k) { return k === 'schwert' ? !!(save.sdwSword || save.inv.some(i => i.type === SDW_K)) : k === 'ruestung' ? save.outfits.includes('schattenmantel') : petOwned('schemen'); }
function sdwReward() {
  const ch = run.endless ? 20 : run.ch, cx = SDW_CX, cy = SDW_CY;
  sdwInk(cx, cy, 2.2); shake = 12; sfx('chest'); sfx('level');
  for (let i = 0; i < 20; i++) dropPickup('gold', cx + rand(-34, 34), cy + rand(-22, 22), Math.round((6 + ch * 3) * (p.goldMul || 1)));
  const gems = 12 + Math.min(ch, 30) * 3; run.gems += gems; addText(cx, cy - 60, `+${gems} {gem}`, '#8fe6ff', true);
  dropPickup('chest', cx - 44, cy, rollTier([0, 30, 50, 20]));
  dropPickup('chest', cx + 44, cy, rollTier([20, 50, 30, 0]));
  save.slotCoins = (save.slotCoins || 0) + 2; addText(cx, cy - 84, '+2 {lcoin} Glücksmünzen', '#ffd34d', true);
  // seltene Beute: 40 % Chance auf ein fehlendes Teil (Schwert 50, Mantel 30, Schemen 20), mit komplettem Set 15 % auf ein weiteres Schwert
  const miss = SDW_LOOT.filter(k => !sdwHas(k)), W8 = { schwert: 50, ruestung: 30, begleiter: 20 };
  let next = null;
  if (miss.length && Math.random() < 0.4) { let r = Math.random() * miss.reduce((a, k) => a + W8[k], 0); for (const k of miss) { r -= W8[k]; if (r <= 0) { next = k; break; } } next = next || miss[0]; }
  if (!miss.length && Math.random() < 0.15) next = 'schwert';
  if (miss.length && !next) toast('{skull} Diesmal hat der Nachtschlund nichts Besonderes hinterlassen …', SDW_PALE);
  if (next === 'schwert') {
    save.sdwSword = true; const it = makeBossItem(SDW_K); dropWeapon(cx, cy - 24, it);
    effects.push({ type: 'ring', x: cx, y: cy, r: 200, life: 1, max: 1, col: SDW_RGB });
    toast('{skull} SCHATTENSCHWERT! Schattenwelle, Schattenmal und Schatten-Runen.', SDW_COL);
  } else if (next === 'ruestung') {
    save.outfits.push('schattenmantel'); effects.push({ type: 'ring', x: p.x, y: p.y, r: 160, life: 1, max: 1, col: SDW_RGB });
    toast('{helmet} NEUE RÜSTUNG: Schattenmantel mit Schattenaura! (Set mit dem Schattenschwert)', SDW_COL);
  } else if (next === 'begleiter') {
    petGive('schemen'); effects.push({ type: 'ring', x: p.x, y: p.y, r: 160, life: 1, max: 1, col: SDW_RGB });
    toast('{paw} NEUER BEGLEITER: Schemen, ein kleiner Schatten, folgt dir jetzt!', SDW_COL);
  }
  toast('{check} Der Nachtschlund ist besiegt! Die Schatten weichen …', '#d8ccff');
  persist();
}
function sdwLeave() {
  const S = run.secret, s = S.snap;
  for (const k of pickups) { if (k.type === 'gold') run.gold += k.val; else if (k.type === 'weapon' && k.item) collectWeapon(k.item); else if (k.type === 'chest') s.pickups.push(Object.assign(k, { x: s.px, y: s.py - 30, t: 0 })); }
  CH = s.CH; obstacles = s.obstacles; torches = s.torches; floorCanvas = s.floorCanvas; hazards = []; roomZones = s.roomZones; glowProps = s.glowProps; emitters = s.emitters; lights = s.lights; decals = s.decals; critters = s.critters;
  enemies = []; pshots = []; ebullets = []; pickups = s.pickups; parts = []; texts = []; effects = []; amb = [];
  roomCleared = s.roomCleared; sdwZone = s.z; sdwZone.used = true;
  run.secret = null;
  p.x = s.px; p.y = s.py; p.inv = 1.2;
  sdwInk(p.x, p.y, 1.2); sfx('level');
  toast('{door} Zurück im Licht – der Pfuhl versickert im Boden.', '#ffe9a0');
  persist();
}
function drawSdwFloorFx() { // unter den Figuren
  const S = run.secret, g = ctx, pulse = 0.5 + Math.sin(time * 1.6) * 0.3;
  g.save(); g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.25 + pulse * 0.25; g.drawImage(glowSpr(SDW_COL), SDW_CX - 70, SDW_CY - 52, 140, 104); g.globalAlpha = 1;
  g.strokeStyle = `rgba(${SDW_RGB},${0.2 + pulse * 0.25})`; g.lineWidth = 1.4;
  for (let k = 0; k < 12; k++) { const a = k * TAU / 12 + time * 0.1; drawRune(g, k, SDW_CX + Math.cos(a) * (SDW_PR + 30), SDW_CY + Math.sin(a) * (SDW_PR * 0.72 + 22), 0.8); }
  g.restore();
  for (const pl of S.pillars) { // Tinte quillt aus dem Boden
    const f = 1 - pl.t, w = (pl.big ? 50 : 22) * (0.4 + f * 0.6);
    g.fillStyle = `rgba(5,2,10,${0.8 * f})`; g.beginPath(); g.ellipse(pl.x, pl.y + 10, w, w * 0.4, 0, 0, TAU); g.fill();
    g.strokeStyle = `rgba(${SDW_RGB},${0.6 * f})`; g.lineWidth = 1.5; g.stroke();
    for (let i = 0; i < 5; i++) { const x = pl.x + (i - 2) * w * 0.35, h = (pl.big ? 70 : 34) * Math.sin(Math.min(1, pl.t * 2) * Math.PI) ; g.strokeStyle = `rgba(10,4,20,${f})`; g.lineWidth = 4; g.beginPath(); g.moveTo(x, pl.y + 10); g.quadraticCurveTo(x + Math.sin(time * 4 + i) * 6, pl.y + 10 - h * 0.6, x + Math.sin(time * 3 + i) * 4, pl.y + 10 - h); g.stroke(); }
  }
  for (const h of S.hands) { // Boss-Hände greifen aus dem Boden
    const k = h.t, rise = k < 1.05 ? clamp(k / 1.05, 0, 1) : clamp(1 - (k - 1.05) / 0.45, 0, 1), grab = k > 0.95;
    g.fillStyle = 'rgba(5,2,10,.75)'; g.beginPath(); g.ellipse(h.x, h.y + 4, 22, 9, 0, 0, TAU); g.fill();
    if (rise > 0.05) for (const s of [-1, 1]) sdwHand(g, h.x + s * 9, h.y + 4, h.x + s * (14 - rise * 7), h.y + 4 - rise * 38, 6.5, false, grab);
  }
}
function drawSdwWorld() { // über den Figuren
  const S = run.secret;
  if (!S.ret) return;
  const R_ = S.ret, f = clamp(R_.age / 0.8, 0, 1), prog = clamp(R_.t / 1.1, 0, 1), g = ctx;
  g.save(); g.globalAlpha = f; g.globalCompositeOperation = 'lighter';
  g.drawImage(glowSpr('#ffe9a0'), SDW_CX - 80, SDW_CY - 110, 160, 160);
  g.fillStyle = 'rgba(255,240,200,.85)'; g.beginPath(); g.moveTo(SDW_CX, SDW_CY - 90);
  for (let k = 1; k <= 8; k++) g.lineTo(SDW_CX + (k % 2 ? 11 : -6) + Math.sin(time * 6 + k) * 2, SDW_CY - 90 + k * 11);
  for (let k = 8; k >= 1; k--) g.lineTo(SDW_CX + (k % 2 ? -4 : 7) + Math.sin(time * 6 + k) * 2, SDW_CY - 90 + k * 11);
  g.closePath(); g.fill();
  g.fillStyle = '#ffffff'; g.fillRect(SDW_CX - 1.5, SDW_CY - 84, 3, 82); g.drawImage(glowSpr('#ffffff'), SDW_CX - 40, SDW_CY - 30, 80, 60);
  for (let i = 0; i < 6; i++) { const q = (time * 0.6 + i / 6) % 1; g.fillStyle = `rgba(255,240,190,${1 - q})`; circ(g, SDW_CX + Math.sin(i * 2 + time) * 18, SDW_CY - q * 90, 1.6); }
  if (prog > 0) { g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); g.arc(SDW_CX, SDW_CY, 50, -Math.PI / 2, -Math.PI / 2 + TAU * prog); g.stroke(); }
  g.restore();
}
function sdwDrawLanternAt(g, x, y, t) {
  g.save(); g.translate(x, y + Math.sin(t * 3) * 1);
  g.strokeStyle = OL; g.lineWidth = 1; ln(g, 0, -11, 0, -8);
  g.beginPath(); g.arc(0, -12, 2, 0, TAU); g.strokeStyle = '#c89a3a'; g.lineWidth = 1.2; g.stroke();
  g.beginPath(); g.moveTo(-4.5, -8); g.lineTo(4.5, -8); g.lineTo(3.5, -6); g.lineTo(-3.5, -6); g.closePath(); g.lineWidth = 1; fs(g, '#8a6420', OL);
  g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ffd07a'), -14, -14, 28, 28); g.restore();
  rr(g, -3.5, -6, 7, 9, 1.5); g.lineWidth = 1; fs(g, 'rgba(255,220,140,.85)', OL);
  g.fillStyle = '#fff4c0'; g.beginPath(); g.moveTo(0, -4.5 - Math.sin(t * 12) * 0.6); g.quadraticCurveTo(1.8, -1, 0, 1.5); g.quadraticCurveTo(-1.8, -1, 0, -4.5 - Math.sin(t * 12) * 0.6); g.fill();
  g.strokeStyle = '#6a4a18'; g.lineWidth = 0.8; ln(g, -3.5, -1.5, 3.5, -1.5);
  g.beginPath(); g.moveTo(-4.5, 3); g.lineTo(4.5, 3); g.lineTo(3.5, 5); g.lineTo(-3.5, 5); g.closePath(); g.lineWidth = 1; fs(g, '#8a6420', OL);
  g.restore();
}
/* Dunkelheit mit Laterne */
{
  const _dl = drawLighting;
  drawLighting = function () {
    if (!sdwInWorld()) return _dl.apply(this, arguments);
    const S = run.secret, lr = 190 * S.lr;
    if (GFX.light) {
      dctx.setTransform(DPR * scale * LR, 0, 0, DPR * scale * LR, 0, 0);
      dctx.globalCompositeOperation = 'source-over'; dctx.clearRect(0, 0, W, H);
      dctx.fillStyle = 'rgba(3,0,8,0.95)'; dctx.fillRect(0, 0, W, H);
      dctx.globalCompositeOperation = 'destination-out';
      const hole = (x, y, r, a = 1) => { dctx.globalAlpha = a; dctx.drawImage(holeSpr, x - r, y - r, r * 2, r * 2); };
      hole(p.x, p.y - 6, lr * (1 + Math.sin(time * 9) * 0.015));
      hole(SDW_CX, SDW_CY, 150, 0.22);
      for (const k of pickups) if (k.type === 'weapon' || k.type === 'chest') hole(k.x, k.y, 80, 0.85);
      if (S.ret) hole(SDW_CX, SDW_CY - 30, 170, clamp(S.ret.age, 0, 1));
      for (const w of SDW_WAVES_FX) hole(w.x, w.y, 70, 0.5);
      dctx.globalAlpha = 1;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(dark, 0, 0, cv.width, cv.height); ctx.restore();
    } else {
      const g0 = ctx.createRadialGradient(p.x, p.y, lr * 0.35, p.x, p.y, lr * 1.2); g0.addColorStop(0, 'rgba(3,0,8,0)'); g0.addColorStop(1, 'rgba(3,0,8,.93)');
      ctx.fillStyle = g0; ctx.fillRect(0, 0, W, H);
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(p.x + p.face * 13, p.y - 8, 0, p.x + p.face * 13, p.y - 8, lr);
    g.addColorStop(0, 'rgba(255,200,120,0.22)'); g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = g; ctx.fillRect(p.x - lr - 20, p.y - lr - 20, lr * 2 + 40, lr * 2 + 40);
    ctx.restore();
    sdwEyeGlow();
  };
  const _dp = drawPlayer;
  drawPlayer = function () { _dp.apply(this, arguments); if (sdwInWorld() && state !== 'menu') try { sdwDrawLanternAt(ctx, p.x + (p.face || 1) * 14, p.y - 2, time); } catch (err) { } };
  const _dlf = drawLiveFloor;
  drawLiveFloor = function () {
    _dlf.apply(this, arguments);
    try { if (sdwInWorld()) drawSdwFloorFx(); sdwDrawPools(); } catch (err) { }
  };
}
/* Anbindung an das Geheimraum-Gerüst der Blutkammer */
{
  const _su = secretUpdate; secretUpdate = function (dt) { return run.secret && run.secret.shadow ? sdwUpdate(dt) : _su(dt); };
  const _ds = drawSecret; drawSecret = function () { return run.secret && run.secret.shadow ? drawSdwWorld() : _ds(); };
  const _ls = leaveSecret; leaveSecret = function () { return run.secret && run.secret.shadow ? sdwLeave() : _ls(); };
  const _sr = startRun; startRun = function () { sdwZone = null; sdwLock = false; SDW_POOLS.length = 0; SDW_WAVES_FX.length = 0; SDW_FX.length = 0; return _sr.apply(this, arguments); };
}

/* ---------- Schattenschwert ---------- */
{
  const B = WTYPES.axe;
  const w = Object.assign({}, B, { name: 'Schattenschwert', desc: 'Klinge aus erstarrtem Schatten · Schattenwelle: jeder 4. Wurf (im Set jeder 3.) schickt eine Welle los, die alles durchdringt und Geschosse frisst · Schattenmal: Getroffene nehmen 3 s lang 15 % mehr Schaden · Runen werden zu Schatten-Runen', ic: `{w_${SDW_K}}`, base: 'axe', tint: SDW_COL, slot: true, bossW: true, sdwW: true, bfx: 'bolt', col: SDW_COL });
  w.atk = +(B.atk * 1.5).toFixed(3); w.aspd = +(B.aspd * 1.05).toFixed(3); w.crit = (B.crit || 0) + 0.06;
  WTYPES[SDW_K] = w; LEGEND_NAMES[SDW_K] = w.name; MYTHIC_NAMES[SDW_K] = w.name;
  BW[SDW_K] = { key: SDW_K, ref: 's', rar: 4, outfit: 'schattenmantel', setName: 'Schattenpakt', fx: 'bolt', tint: SDW_COL, elem: 'ice', shadow: true };
  { const _bn = bwBossName; bwBossName = function (ref) { return ref === 's' ? 'dem Nachtschlund aus der Schattenwelt' : _bn(ref); }; }
  WF[SDW_K] = g => {
    g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(SDW_COL), -15, -27, 30, 30); g.restore();
    // Klinge: schwarz mit violetter Schneide
    g.beginPath(); g.moveTo(0, -22); g.lineTo(3.6, -16); g.lineTo(3, -3); g.lineTo(-3, -3); g.lineTo(-3.6, -16); g.closePath();
    const bl = g.createLinearGradient(-4, 0, 4, 0); bl.addColorStop(0, '#2a1e3c'); bl.addColorStop(0.5, '#0a0612'); bl.addColorStop(1, '#3a2a54'); g.lineWidth = 1.3; fs(g, bl, OL);
    g.strokeStyle = '#c8a8ff'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(0, -21); g.lineTo(3, -16); g.lineTo(2.5, -4); g.stroke();
    g.strokeStyle = 'rgba(154,106,255,.8)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(-1.5, -13, 0.5, -9); g.quadraticCurveTo(1.8, -6, -0.5, -4); g.stroke();
    g.strokeStyle = 'rgba(60,40,100,.7)'; g.lineWidth = 1.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-3, -12); g.quadraticCurveTo(-7, -15, -6, -20); g.moveTo(3, -8); g.quadraticCurveTo(7, -11, 6.5, -15); g.stroke();
    // Parierstange aus Knochen mit Auge
    g.beginPath(); g.moveTo(-8, -4.5); g.quadraticCurveTo(-4, -2, 0, -3); g.quadraticCurveTo(4, -2, 8, -4.5); g.lineTo(6, -0.5); g.quadraticCurveTo(0, 0.5, -6, -0.5); g.closePath(); g.lineWidth = 1; fs(g, '#d8d0c2', OL);
    g.beginPath(); g.ellipse(0, -2, 2.2, 1.6, 0, 0, TAU); g.fillStyle = '#05020a'; g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(SDW_COL), -4, -6, 8, 8); g.restore(); g.fillStyle = '#efe8ff'; circ(g, 0, -2, 0.7);
    rr(g, -1.8, 0, 3.6, 9, 1.2); g.lineWidth = 1; fs(g, '#1a1028', OL);
    g.strokeStyle = SDW_COL; g.lineWidth = 0.8; for (let y = 1.6; y < 9; y += 2.2) ln(g, -1.5, y, 1.5, y + 0.8);
    g.beginPath(); g.moveTo(0, 9); g.lineTo(2.6, 11.5); g.lineTo(0, 14); g.lineTo(-2.6, 11.5); g.closePath(); g.lineWidth = 1; fs(g, '#3a2a54', OL); g.fillStyle = '#c8a8ff'; circ(g, -0.5, 11, 0.6);
  };
  const _dws = drawWeaponShape;
  drawWeaponShape = function (g, type, metal, elemCol) {
    const Bs = BW[type];
    if (!Bs || !Bs.shadow) return _dws(g, type, metal, elemCol);
    delete BW[type];
    try { _dws(g, type, metal, elemCol); } finally { BW[type] = Bs; }
    g.save(); g.translate(-10, 10); g.strokeStyle = OL; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 3.8, 0, TAU); g.stroke(); g.fillStyle = '#0a0612'; g.fill();
    g.fillStyle = SDW_COL; g.beginPath(); g.arc(0, 0, 2.6, 0, TAU); g.fill(); g.fillStyle = '#0a0612'; g.beginPath(); g.arc(1.2, -0.6, 2.3, 0, TAU); g.fill(); g.restore();
  };
}
/* Schattenwelle + Schattenmal */
{
  const _fv = fireVolley;
  fireVolley = function (t) {
    const r = _fv.apply(this, arguments);
    try {
      if (!fireVolley.mir && sdwOn() && t && state === 'play') {
        p.sdwN = (p.sdwN || 0) + 1;
        if (p.sdwN >= (sdwSet() ? 3 : 4)) { p.sdwN = 0; const a = Math.atan2(t.y - p.y, t.x - p.x); SDW_WAVES_FX.push({ x: p.x + Math.cos(a) * 14, y: p.y + Math.sin(a) * 14 - 6, a, t: 0, hit: new Set(), seed: Math.random() * 9 }); sfx('magic'); }
      }
    } catch (err) { }
    return r;
  };
  const _he = hitEnemy;
  hitEnemy = function (e, s) {
    const r = _he.apply(this, arguments);
    try { if (s && s.kind === SDW_K && e) sdwMark(e, 3); } catch (err) { }
    return r;
  };
  const _de = damageEnemy;
  damageEnemy = function (e, d, crit, silent) {
    if (e && e.sdwM > time && Number.isFinite(d)) d *= 1.15;
    return _de.call(this, e, d, crit, silent);
  };
}
function sdwDmg(mul) { const d = (p.atk || 10) * mul * (typeof cheats === 'function' ? cheats().dmgMul || 1 : 1); return Number.isFinite(d) ? d : 0; }
function sdwPool(x, y, r, life) { if (SDW_POOLS.length > 12) SDW_POOLS.shift(); SDW_POOLS.push({ x, y, r: r || 46, t: 0, life: life || 3.2, tick: 0 }); }
function sdwDrawPools() {
  if (!SDW_POOLS.length) return;
  const g = ctx;
  for (const q of SDW_POOLS) {
    const f = Math.min(1, q.t * 4) * Math.min(1, (q.life - q.t) * 2);
    g.fillStyle = `rgba(8,3,16,${0.7 * f})`; g.beginPath(); g.ellipse(q.x, q.y, q.r, q.r * 0.5, 0, 0, TAU); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${SDW_RGB},${0.55 * f})`; g.lineWidth = 1.6; g.beginPath(); g.ellipse(q.x, q.y, q.r * (0.9 + Math.sin(time * 4) * 0.05), q.r * 0.45, 0, 0, TAU); g.stroke();
    for (let k = 0; k < 3; k++) { const a = time * 1.5 + k * 2.1; g.fillStyle = `rgba(${SDW_RGB},${0.5 * f})`; circ(g, q.x + Math.cos(a) * q.r * 0.6, q.y + Math.sin(a) * q.r * 0.25, 1.5); }
    g.restore();
  }
}
function sdwDrawTop() {
  const g = ctx;
  for (const w of SDW_WAVES_FX) { // Sichel aus Schatten
    if (typeof sw2DrawWave === 'function') { try { sw2DrawWave(w); } catch (err) { } continue; }
    const f = 1 - w.t / 0.85;
    g.save(); g.translate(w.x, w.y); g.rotate(w.a);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * f; g.drawImage(glowSpr(SDW_COL), -40, -46, 80, 92); g.restore();
    g.globalAlpha = Math.min(1, f * 1.6);
    g.beginPath(); g.arc(-14, 0, 38, -1.05, 1.05); g.arc(-26, 0, 30, 0.95, -0.95, true); g.closePath();
    g.fillStyle = '#0a0612'; g.fill(); g.strokeStyle = '#c8a8ff'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = 'rgba(154,106,255,.7)'; g.lineWidth = 1.2; g.beginPath(); g.arc(-18, 0, 33, -0.8, 0.8); g.stroke();
    for (let k = 0; k < 4; k++) { const yy = -22 + k * 14; g.strokeStyle = `rgba(40,20,70,${0.6 * f})`; g.lineWidth = 3; g.beginPath(); g.moveTo(-6, yy); g.quadraticCurveTo(-20, yy + Math.sin(time * 9 + k) * 4, -34 - k * 2, yy + 2); g.stroke(); }
    g.restore();
  }
  for (const fx of SDW_FX) { // Griff des Schemens
    const k = fx.t / fx.life;
    if (fx.k === 'hand') { g.save(); g.globalAlpha = 1 - Math.max(0, k - 0.6) * 2.5; sdwHand(g, fx.x + 10, fx.y + 14, fx.x, fx.y - 2 - Math.sin(Math.min(1, k * 3) * Math.PI / 2) * 8, 4, false, k > 0.3); g.restore(); }
  }
  // Schattenmal über markierten Gegnern
  for (const e of enemies) if (e.sdwM > time && e.hp > 0 && !e.under) {
    const y = e.y - e.r - 16, a = Math.min(1, (e.sdwM - time) * 2);
    g.save(); g.globalAlpha = 0.85 * a; g.strokeStyle = SDW_COL; g.lineWidth = 1.4; g.beginPath(); g.arc(e.x, y, 4.5, 0, TAU); g.stroke();
    g.fillStyle = SDW_COL; g.beginPath(); g.arc(e.x, y, 3, 0.6, Math.PI * 1.6); g.fill(); g.restore();
  }
}
{
  const _up = update;
  update = function (dt) {
    const r = _up.apply(this, arguments);
    if (!(dt > 0) || !p) return r;
    if (state !== 'play') { if (state === 'menu') { SDW_WAVES_FX.length = 0; SDW_POOLS.length = 0; } return r; }
    try {
      for (let i = SDW_WAVES_FX.length - 1; i >= 0; i--) {
        const w = SDW_WAVES_FX[i]; w.t += dt; w.x += Math.cos(w.a) * 600 * dt; w.y += Math.sin(w.a) * 600 * dt;
        for (const e of enemies) { if (!(e.hp > 0) || e.under || w.hit.has(e)) continue; if (typeof sw2WaveHit === 'function' ? sw2WaveHit(w, e) : Math.hypot(e.x - w.x, e.y - w.y) < 34 + e.r) { w.hit.add(e); sdwMark(e, 3); damageEnemy(e, sdwDmg((w.dm || 1) * (sdwSet() ? 1.7 : 1.4)), false, true); if (e.hp > 0 && !e.boss) { e.x += Math.cos(w.a) * 10; e.y += Math.sin(w.a) * 10; clampRoom(e, false); } spark(e.x, e.y, SDW_COL, 5, 140, 2.5, 0.35); } }
        for (let j = ebullets.length - 1; j >= 0; j--) { const b = ebullets[j]; if (typeof sw2WaveHit === 'function' ? sw2WaveHit(w, b) : Math.hypot(b.x - w.x, b.y - w.y) < 34) ebullets.splice(j, 1); }
        if (w.t > 0.9 || w.x < R.x - 40 || w.x > R.x + R.w + 40 || w.y < R.y - 60 || w.y > R.y + R.h + 40) SDW_WAVES_FX.splice(i, 1);
      }
      for (let i = SDW_POOLS.length - 1; i >= 0; i--) {
        const q = SDW_POOLS[i]; q.t += dt; q.tick -= dt;
        if (q.tick <= 0) { q.tick = 0.5; for (const e of enemies) if (e.hp > 0 && !e.under && Math.hypot(e.x - q.x, (e.y - q.y) * 1.6) < q.r + e.r * 0.5) { e.slow = Math.max(e.slow || 0, 0.8); sdwMark(e, 1.5); damageEnemy(e, sdwDmg(0.18), false, true); } }
        if (q.t >= q.life) SDW_POOLS.splice(i, 1);
      }
      for (let i = SDW_FX.length - 1; i >= 0; i--) { SDW_FX[i].t += dt; if (SDW_FX[i].t >= SDW_FX[i].life) SDW_FX.splice(i, 1); }
      // Schattenmantel: Aura
      if (save.outfit === 'schattenmantel') {
        p.sdwAura = (p.sdwAura || 0) - dt;
        if (p.sdwAura <= 0) { p.sdwAura = 0.5; const rad = sdwSet() ? 105 : 80;
          for (const e of enemies) if (e.hp > 0 && !e.under && !e.passive && Math.hypot(e.x - p.x, e.y - p.y) < rad + e.r) { e.slow = Math.max(e.slow || 0, 0.6); if (sdwSet()) sdwMark(e, 1); damageEnemy(e, sdwDmg(0.22), false, true); if (Math.random() < 0.4) spark(e.x, e.y, SDW_COL, 2, 60, 2, 0.3); } }
      }
      // Schemen: Schattenschlund (schatten2.js)
      if (typeof petAb === 'function' && petAb() === 'schemen' && typeof sw2PetTick === 'function') sw2PetTick(dt);
      if (sdwOn() && p.skills && p.skills.poison) for (const e of enemies) if (e.pois > 0 && e.hp > 0) sdwMark(e, 0.6);
    } catch (err) { console.warn(err); }
    return r;
  };
}

/* ---------- Schatten-Runen (mit Schattenschwert) ---------- */
const SDW_RV = {
  thunder: 'Schattenblitz: hinterlässt einen Schattenpfuhl, der verlangsamt und Schaden macht',
  meteor: 'Schattenmeteore: violette Einschläge mit Schattenpfuhl',
  frostnova: 'Schattenstoß: stößt Gegner zurück und markiert sie',
  shield: 'Schattenschleier: jeder Block löst eine Schattenexplosion aus',
  execute: 'Seelenernte: jedes Urteil heilt dich um 3 % Leben',
  ravens: 'Schattenraben: ihre Treffer setzen das Schattenmal',
  poison: 'Nachtgift: vergiftete Gegner tragen das Schattenmal',
};
{
  const _sd = skillDesc;
  skillDesc = function (id) { const s = _sd.apply(this, arguments); return sdwOn() && SDW_RV[id] ? s + ` · <span class="sdwRv">☾ ${SDW_RV[id]}</span>` : s; };
  const _ru = runeUpdate;
  runeUpdate = function (dt) {
    if (!sdwOn() || !p || !p.skills) return _ru(dt);
    const n0 = effects.length, rv = p.ravens ? p.ravens.map(r => r.tgt) : null;
    _ru(dt);
    try {
      for (let i = n0; i < effects.length; i++) { const f = effects[i]; if (f && f.type === 'skybolt') { sdwPool(f.x, f.y, 44, 3); effects.push({ type: 'ring', x: f.x, y: f.y, r: 60, life: 0.4, max: 0.4, col: SDW_RGB }); for (const e of enemies) if (e.hp > 0 && Math.hypot(e.x - f.x, e.y - f.y) < 70) sdwMark(e, 3); } }
      if (rv && p.ravens) p.ravens.forEach((r, i) => { const t0 = rv[i]; if (t0 && !r.tgt && Math.hypot(r.x - t0.x, r.y - t0.y) < (t0.r || 14) + 12) sdwMark(t0, 3); });
    } catch (err) { }
  };
  const _ex = explode;
  explode = function (x, y, r, d, col, except, crit) {
    if (col === '255,130,40' && sdwOn()) { col = SDW_RGB; try { sdwPool(x, y, 40, 2.6); } catch (err) { } }
    return _ex.call(this, x, y, r, d, col, except, crit);
  };
  const _ah = runeAfterHurt;
  runeAfterHurt = function () {
    const n0 = effects.length, r = _ah.apply(this, arguments);
    try {
      if (sdwOn() && p.skills.frostnova) {
        for (let i = n0; i < effects.length; i++) if (effects[i].type === 'ring') effects[i].col = SDW_RGB;
        for (const e of enemies) if (e.hp > 0 && !e.under && Math.hypot(e.x - p.x, e.y - p.y) < 130 + e.r) { sdwMark(e, 3); if (!e.boss) { const a = angTo(p, e); e.x += Math.cos(a) * 40; e.y += Math.sin(a) * 40; clampRoom(e, false); } }
      }
    } catch (err) { }
    return r;
  };
  const _oh = runeOnHurt;
  runeOnHurt = function (d) {
    const r = _oh.apply(this, arguments);
    try {
      if (r && sdwOn()) {
        effects.push({ type: 'ring', x: p.x, y: p.y, r: 95, life: 0.4, max: 0.4, col: SDW_RGB }); spark(p.x, p.y, SDW_COL, 14, 220, 3, 0.4);
        for (const e of enemies) if (e.hp > 0 && !e.under && Math.hypot(e.x - p.x, e.y - p.y) < 95 + e.r) { sdwMark(e, 3); damageEnemy(e, sdwDmg(1.2), false, true); }
      }
    } catch (err) { }
    return r;
  };
  const _oh2 = runeOnHit;
  runeOnHit = function (e, d) {
    const h0 = e ? e.hp : 0, r = _oh2.apply(this, arguments);
    try {
      if (sdwOn() && p.skills.execute && h0 > 0 && e.hp <= 0 && p.hp < p.maxHp) { const h = Math.round(p.maxHp * 0.03 * (p.healMul || 1)); p.hp = Math.min(p.maxHp, p.hp + h); addText(p.x, p.y - 34, `+${h} Seelenernte`, SDW_PALE); spark(e.x, e.y, SDW_PALE, 6, 120, 2, 0.4); }
    } catch (err) { }
    return r;
  };
  const _rd = runeDraw;
  runeDraw = function () {
    _rd();
    try {
      if (sdwOn() && p && p.ravens && p.skills && p.skills.ravens) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const r of p.ravens) ctx.drawImage(glowSpr(SDW_COL), r.x - 12, r.y - 12, 24, 24); ctx.restore(); }
    } catch (err) { }
  };
}

/* ---------- Mythische Flug- und Trefferanimation ---------- */
try {
  MY_THEME.shadow = { col: SDW_COL, name: 'Schattenwelle' };
  MY_FLY.shadow = (s) => ({ every: 0.05, emit: () => myAdd({ k: 'dot', x: s.x + rand(-3, 3), y: s.y + rand(-3, 3), vx: rand(-20, 20), vy: rand(-30, 10), r: rand(1.5, 3), col: Math.random() < 0.5 ? '#2a1e3c' : SDW_COL, life: 0.45, add: Math.random() < 0.5, core: false }) });
  MY_HIT.shadow = (x, y) => { myAdd({ k: 'ring', x, y, r0: 6, r1: 40, lw: 3, col: SDW_COL, life: 0.32, add: true }); myAdd({ k: 'ring', x, y, r0: 2, r1: 22, lw: 2, col: '#d8ccff', life: 0.24, add: true }); };
  MY_GAP.shadow = 0.15;
  const _mk = myKey; myKey = function (kind) { return kind === SDW_K ? 'shadow' : _mk(kind); };
  const _ho = hkOrigin; hkOrigin = function (kind) { return kind === SDW_K ? 'shadow' : _ho(kind); };
} catch (err) { console.warn(err); }

/* ---------- Rüstung: Schattenmantel ---------- */
{
  const o = { id: 'schattenmantel', rar: 4, shadow: true, name: 'Schattenmantel', cost: 0, atk: 0.18, hp: 0.2, crit: 0.06, aspd: 0.04,
    bonusTxt: '+18 % Angriff, +20 % Leben, +6 % Krit', helmet: 'hood', helm: '#1a1028', body: '#2a1e3c', body2: '#0e0818',
    trim: '#9a6aff', beard: '#2a2a32', beard2: '#121218', beardStyle: 'forked', ring: '#9a6aff', skin: '#d8ccd0', boots: '#0a0612', cuff: '#c8a8ff', cape: '#0a0612', capeTrim: '#9a6aff', pauldron: '#3a2a54', detail: 'shadow', glow: '#9a6aff' };
  o.perk = 'Schattenaura: Gegner in deiner Nähe werden verlangsamt und erleiden alle 0,5 s Schattenschaden (im Set größer und mit Schattenmal)';
  o.bonusTxt += ' · ✦ ' + o.perk;
  OUTFITS.push(o); OUTFIT[o.id] = o;
  const _dd = drawDwarf;
  drawDwarf = function (g, x, y, face, sc, o_, st) {
    if (!o_ || o_.id !== 'schattenmantel') return _dd(g, x, y, face, sc, o_, st);
    const t = (st && st.t) || time;
    // Aura am Boden (hinter dem Zwerg)
    g.save(); g.translate(x, y); g.scale(sc, sc);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.35 + Math.sin(t * 2) * 0.1; g.drawImage(glowSpr(SDW_COL), -30, -14, 60, 40); g.restore();
    g.strokeStyle = 'rgba(154,106,255,.55)'; g.lineWidth = 1.4; g.setLineDash([5, 4]); g.lineDashOffset = -t * 18; g.beginPath(); g.ellipse(0, 15, 24, 7, 0, 0, TAU); g.stroke(); g.setLineDash([]);
    g.fillStyle = 'rgba(10,4,20,.55)'; g.beginPath(); g.ellipse(0, 15, 19, 5.5, 0, 0, TAU); g.fill();
    for (let k = 0; k < 5; k++) { const a = t * 0.8 + k * TAU / 5, bx = Math.cos(a) * 18, by = 15 + Math.sin(a) * 5, h = 10 + Math.sin(t * 3 + k) * 4;
      g.strokeStyle = 'rgba(20,8,34,.8)'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + Math.sin(t * 2 + k) * 4, by - h * 0.6, bx + Math.sin(t * 3 + k) * 3, by - h); g.stroke(); }
    g.restore();
    _dd(g, x, y, face, sc, o_, st);
    g.save(); g.translate(x, y); g.scale(face * sc, sc);
    // leuchtende Augen unter der Kapuze
    g.save(); g.globalCompositeOperation = 'lighter'; for (const ex of [1.5, 5.5]) g.drawImage(glowSpr(SDW_COL), ex - 3.5, -18.5, 7, 7); g.restore();
    g.fillStyle = '#efe8ff'; circ(g, 1.5, -15, 0.8); circ(g, 5.5, -15, 0.8);
    // Rauchschwaden am Mantel
    g.save(); g.globalAlpha *= 0.7; g.strokeStyle = 'rgba(30,14,50,.9)'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath();
    for (let k = 0; k < 3; k++) { const bx = -8 + k * 3; g.moveTo(bx, 6); g.quadraticCurveTo(bx - 4 + Math.sin(t * 2 + k) * 3, -2, bx - 6 + Math.sin(t * 2.5 + k) * 3, -12 - k * 2); } g.stroke(); g.restore();
    // Mondsichel-Brosche
    g.fillStyle = SDW_COL; g.beginPath(); g.arc(0, 0, 2.6, 0, TAU); g.fill(); g.fillStyle = '#1a1028'; g.beginPath(); g.arc(1.2, -0.6, 2.3, 0, TAU); g.fill();
    g.restore();
  };
}
/* Garderobe + Sets: Fundort Schattenwelt */
{
  const _rw = renderWardrobe;
  renderWardrobe = function () {
    _rw();
    try {
      $('pageBody').querySelectorAll('.ocard').forEach(card => {
        const cvs = card.querySelector('canvas[data-o]'), o = cvs && OUTFIT[cvs.dataset.o]; if (!o || o.id !== 'schattenmantel') return;
        const sm = card.querySelector('.small');
        const tag = document.createElement('div'); tag.className = 'setTag' + (sdwSet() ? ' on' : ''); tag.innerHTML = rich('{set} Set mit dem Schattenschwert');
        if (sm) sm.after(tag); else card.appendChild(tag);
        if (save.outfits.includes(o.id)) return;
        const btn = card.querySelector('[data-buyo]'); const t2 = document.createElement('span'); t2.className = 'small dq'; t2.innerHTML = rich('{skull} Nur aus der Schattenwelt (geheim)');
        if (btn) btn.replaceWith(t2);
      });
    } catch (err) { }
  };
  if (typeof openSets === 'function' && typeof ALN_KEYS !== 'undefined') {
    const _os = openSets;
    openSets = function () {
      const B = BW[SDW_K]; ALN_KEYS.push(SDW_K); B.alien = true;
      try { _os.apply(this, arguments); } finally { ALN_KEYS.pop(); delete B.alien; }
      try { $('panelBody').querySelectorAll('.setLine').forEach(l => { if (!l.textContent.includes(B.setName)) return; l.querySelectorAll('.small').forEach(s => { if (s.textContent.includes('Pyramidenschiff')) s.textContent = 'Fundort: Schattenwelt (geheimer Schattenpfuhl, extrem selten)'; }); if (typeof SW2D_TXT === 'string' && !l.querySelector('.sdwFx')) { const d = document.createElement('div'); d.className = 'small sdwFx'; d.style.color = SDW_PALE; d.innerHTML = rich(SW2D_TXT); (l.querySelector('.setTxt') || l).parentNode.appendChild(d); } }); } catch (err) { }
    };
  }
}

/* ---------- Begleiter: Schemen ---------- */
function petSchemen(g, t, f, mv) {
  g.save(); g.translate(0, -26 + Math.sin(t * 3) * 3); g.scale(f, 1);
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.55; g.drawImage(glowSpr(SDW_COL), -16, -16, 32, 32); g.restore();
  // Rauchschweif
  g.fillStyle = '#120a1e'; g.beginPath(); g.moveTo(-6, 2); g.quadraticCurveTo(-8, 10, -14 + Math.sin(t * 4) * 3, 14); g.quadraticCurveTo(-4, 12, 4, 4); g.closePath(); g.fill();
  // Körper: runder Tintenklecks mit Hörnchen
  g.beginPath(); for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU, r = 8 + Math.sin(i * 2.7 + t * 4) * 0.9; g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.92); } g.closePath();
  const bg = g.createRadialGradient(-3, -4, 1, 0, 0, 10); bg.addColorStop(0, '#3e2c5c'); bg.addColorStop(1, '#0a0612'); g.lineWidth = 1.2; fs(g, bg, OL);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 3, -6.5); g.quadraticCurveTo(s * 6, -12, s * 4 + Math.sin(t * 3) * 0.8, -14); g.quadraticCurveTo(s * 4.5, -10, s * 6, -6); g.closePath(); g.lineWidth = 1; fs(g, '#1e1430', OL); }
  // große Laternenaugen
  g.save(); g.globalCompositeOperation = 'lighter'; for (const x of [-3, 3.4]) g.drawImage(glowSpr('#ffd07a'), x - 4, -5, 8, 8); g.restore();
  g.fillStyle = '#ffe9a0'; g.beginPath(); g.ellipse(-3, -1, 2.2, 2.6, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(3.4, -1, 2.2, 2.6, 0, 0, TAU); g.fill();
  g.fillStyle = '#1a0e04'; circ(g, -2.6, -0.6, 1); circ(g, 3.8, -0.6, 1); g.fillStyle = '#fff'; circ(g, -3.4, -1.8, 0.6); circ(g, 2.6, -1.8, 0.6);
  g.strokeStyle = '#c8a8ff'; g.lineWidth = 0.8; g.beginPath(); g.arc(0.4, 3, 1.6, 0.2, Math.PI - 0.2); g.stroke();
  // kleine Krallenarme
  g.strokeStyle = '#0a0612'; g.lineWidth = 1.6; const sw = mv ? Math.sin(t * 10) * 2 : 0; ln(g, -7, 2, -10, 6 + sw); ln(g, 7, 2, 10, 6 - sw);
  g.restore();
}
PETS.schemen = { name: 'Schemen', rar: 4, fly: true, cs: 2.6, desc: 'Ein kleiner Schatten aus der Schattenwelt. Hat sich an deine Laterne gewöhnt.', price: { gems: 1e15 }, draw: petSchemen, sdwOnly: true };
if (!PET_ORDER.includes('schemen')) PET_ORDER.push('schemen');
PET_AB.schemen = { n: 'Schattengriff', d: 'Alle 4 s packt eine Schattenhand den nächsten Gegner (70&nbsp;% Angriff), hält ihn fest und setzt das Schattenmal (+15&nbsp;% Schaden)', ic: '{skull}' };
{
  const _pc = petCard;
  petCard = function (id) {
    const h = _pc.apply(this, arguments); if (id !== 'schemen' || petOwned(id)) return h;
    return h.replace(/<button class="btn blue" data-buypet="schemen"[\s\S]*?<\/button>/, rich('<span class="small dq">{skull} Nur aus der Schattenwelt (geheim)</span>'));
  };
}

/* ---------- Cheat-Menü: Schattenpfuhl erzwingen ---------- */
if (typeof ch2CollHtml === 'function') {
  const _ch = ch2CollHtml;
  ch2CollHtml = function () { return _ch.apply(this, arguments) + `<div class="row"><span class="grow">☾ Schattenpfuhl im nächsten passenden Raum</span><button class="btn mini ${save.sdwForce ? 'gold' : 'blue'}" id="c2_sdw">${save.sdwForce ? 'Aktiv' : 'Erzwingen'}</button></div>`; };
  const _cb = ch2BindColl;
  ch2BindColl = function (root) { _cb.apply(this, arguments); const b = $('c2_sdw'); if (b) b.onclick = () => { save.sdwForce = !save.sdwForce; persist(); sfx('coin'); b.textContent = save.sdwForce ? 'Aktiv' : 'Erzwingen'; b.className = 'btn mini ' + (save.sdwForce ? 'gold' : 'blue'); }; };
}
