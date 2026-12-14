'use strict';
/* =====================================================================
   Tiefenzwerg 7.1 – Geheimlevel in Kapitel 2: „Das Pyramidenschiff“
   In manchen Räumen von Kapitel 2 liegt ein Kornkreis mit einem kleinen
   Pyramidenstein. Ist der Raum leer, erwacht der Stein – wer sich
   hineinstellt, wird von einer fliegenden Untertasse entführt.
   An Bord des Pyramidenschiffs warten Graulinge, Spähsonden und der
   Sternpharao Zeth'ka. Wer sie besiegt, kehrt per Strahl zurück –
   mit Alien-Waffen und der Sternwanderer-Rüstung als Set.
   (Aufbau wie die Blutkammer aus ritual.js, eigenes Thema.)
   ===================================================================== */
const ALN_COL = '#5affb0', ALN_RGB = '90,255,176', ALN_GOLD = '#ffd86a';
const ALN_CX = W / 2, ALN_CY = R.y + 300, ALN_PR = 150;
let alnZone = null;   // { x, y, t, act, used, lit }
let alnLock = false;

/* ---------- Gegner ---------- */
Object.assign(EN, {
  grauling:    { name: 'Grauling',            r: 14, hp: 90,   dmg: 50, speed: 85, xp: 18,  gold: 8 },
  sonde:       { name: 'Spähsonde',           r: 13, hp: 72,   dmg: 46, speed: 95, xp: 16,  gold: 7, fly: true },
  sternpharao: { name: "Sternpharao Zeth'ka", r: 30, hp: 1400, dmg: 72, speed: 55, xp: 170, gold: 75, boss: true, jewels: 6 },
});
{
  const _bc = bulletCol;
  bulletCol = function (k) { return k === 'plasma' ? ALN_COL : _bc(k); };
  const _deb = drawEBullet;
  drawEBullet = function (b) {
    if (b.kind !== 'plasma') return _deb(b);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let k = 3; k >= 1; k--) { ctx.fillStyle = `rgba(${ALN_RGB},${0.12 * (4 - k)})`; circ(ctx, b.x - b.vx * 0.02 * k, b.y - b.vy * 0.02 * k, b.r * (1 - k * 0.12)); }
    ctx.drawImage(glowSpr(ALN_COL), b.x - b.r * 2.4, b.y - b.r * 2.4, b.r * 4.8, b.r * 4.8); ctx.restore();
    ctx.fillStyle = '#0a5a3a'; circ(ctx, b.x, b.y, b.r); ctx.fillStyle = '#6affc0'; circ(ctx, b.x, b.y, b.r * 0.72); ctx.fillStyle = '#eafff4'; circ(ctx, b.x - b.r * 0.2, b.y - b.r * 0.2, b.r * 0.34);
  };
}
const alnFree = (x, y, r) => x > R.x + r + 10 && x < R.x + R.w - r - 10 && y > R.y + r + 20 && y < R.y + R.h - r - 10 && !blockedAt(x, y, r, true);
function alnBlink(e, d) {
  for (let i = 0; i < 8; i++) {
    const a = rand(0, TAU), x = e.x + Math.cos(a) * d, y = e.y + Math.sin(a) * d;
    if (alnFree(x, y, e.r)) { alnPuff(e.x, e.y, 0.5); e.x = x; e.y = y; alnPuff(x, y, 0.6); return true; }
  }
  return false;
}
AI.grauling = function (e, dt, sm) {
  const d = dist(e, p), a = angTo(e, p); e.t -= dt;
  if (e.state === 'burst') {
    e.st -= dt;
    if (e.st <= 0 && e.shots > 0) { shootE(e, angTo(e, p) + rand(-0.06, 0.06), 250, 7, 'plasma'); e.shots--; e.st = 0.14; }
    if (e.shots <= 0 && e.st <= 0) { e.state = 'idle'; e.t = rand(1.2, 1.9); }
    return;
  }
  const want = d > 260 ? 1 : d < 150 ? -0.8 : 0, s = a + Math.PI / 2 * (e.seed > 50 ? 1 : -1);
  mv(e, (Math.cos(a) * want + Math.cos(s) * 0.55) * e.speed * sm * dt, (Math.sin(a) * want + Math.sin(s) * 0.55) * e.speed * sm * dt);
  if (e.t <= 0) {
    if (d < 110 && Math.random() < 0.6 && alnBlink(e, 150)) { e.t = 0.5; return; }
    e.state = 'burst'; e.shots = 3; e.st = 0.35;
  }
};
AI.sonde = function (e, dt, sm) {
  const a = angTo(e, p); e.t -= dt; e.orb = (e.orb || rand(0, TAU)) + dt * 0.7 * (e.seed > 50 ? 1 : -1);
  if (e.state === 'aim') {
    e.ang = angTo(e, p);
    if (e.t <= 0) { shootE(e, e.ang, 430, 6, 'plasma', 1.2); e.state = 'idle'; e.t = rand(2.0, 2.8); }
    return;
  }
  const tx = p.x + Math.cos(e.orb) * 190, ty = p.y + Math.sin(e.orb) * 150, ta = Math.atan2(ty - e.y, tx - e.x), td = Math.hypot(tx - e.x, ty - e.y);
  if (td > 8) mv(e, Math.cos(ta) * e.speed * sm * dt, Math.sin(ta) * e.speed * sm * dt);
  if (e.t <= 0) { e.state = 'aim'; e.t = 0.75; e.ang = a; }
};
AI.sternpharao = function (e, dt, sm) {
  const d = dist(e, p), a = angTo(e, p), rage = e.hp < e.maxHp * 0.5; e.t -= dt;
  if (e.state === 'cast') {
    e.st -= dt; if (e.st <= 0 && e.onTick) e.onTick(dt);
    if (e.pull) { // Traktorstrahl: zieht den Zwerg heran
      const pa = angTo(p, e), f = (rage ? 120 : 95) * dt;
      if (d > e.r + 40 && state === 'play') try { mv(p, Math.cos(pa) * f, Math.sin(pa) * f); } catch (err) { }
    }
    if (e.t <= 0) { e.state = 'idle'; e.onTick = null; e.pull = false; e.t = rage ? 0.8 : 1.3; }
    return;
  }
  const s = a + Math.PI / 2;
  mv(e, (Math.cos(a) * (d > 280 ? 1 : d < 170 ? -0.8 : 0) + Math.cos(s) * 0.3) * e.speed * sm * dt, (Math.sin(a) * (d > 280 ? 1 : d < 170 ? -0.8 : 0) + Math.sin(s) * 0.3) * e.speed * sm * dt);
  if (e.t > 0) return;
  const pat = ['ring', 'pyramid', 'fan', 'tractor', 'summon'][(e.n++) % 5];
  const cast = (t, st, fn) => { e.state = 'cast'; e.t = t; e.st = st; e.onTick = fn; e.pat = pat; };
  if (pat === 'ring') { let w = 0; cast(1.5, 0.35, () => { const n = rage ? 16 : 12; for (let i = 0; i < n; i++) shootE(e, i * TAU / n + w * 0.26, 165, 8, 'plasma'); w++; e.st = 0.5; }); }
  else if (pat === 'fan') cast(1.3, 0.3, () => { const n = rage ? 7 : 5, aa = angTo(e, p); for (let i = 0; i < n; i++) shootE(e, aa + (i - (n - 1) / 2) * 0.15, 235, 8, 'plasma'); e.st = 0.45; });
  else if (pat === 'pyramid') cast(1.2, 0.2, () => { // Pyramiden-Einschläge: vier Ecken + Mitte um den Zwerg
    const r = 70; for (const [dx, dy] of [[-r, -r * 0.8], [r, -r * 0.8], [-r, r * 0.8], [r, r * 0.8]]) addHz({ type: 'circle', x: clamp(p.x + dx, R.x + 30, R.x + R.w - 30), y: clamp(p.y + dy, R.y + 30, R.y + R.h - 30), r: 42, t: 1.1, dmg: e.dmg, rgb: ALN_RGB });
    addHz({ type: 'circle', x: p.x, y: p.y, r: 48, t: 1.25, dmg: e.dmg * 1.2, rgb: ALN_RGB }); e.st = 99;
  });
  else if (pat === 'tractor') { e.pull = true; toast('{skull} Traktorstrahl! Lauf dagegen an!', ALN_COL); cast(rage ? 1.9 : 1.6, 0.6, () => { const n = rage ? 10 : 8; for (let i = 0; i < n; i++) shootE(e, i * TAU / n + time, 140, 8, 'plasma'); e.st = 0.7; }); }
  else cast(1.0, 0.5, () => {
    if (enemies.filter(x => x.hp > 0).length < 5) for (const [x, y] of alnPts().slice(0, rage ? 3 : 2)) alnSpawn(Math.random() < 0.6 ? 'grauling' : 'sonde', x, y);
    toast("{skull} Zeth'ka ruft Verstärkung vom Mutterschiff!", ALN_COL); e.st = 99;
  });
};

/* ---------- Zeichnen ---------- */
function alnFace(e) { const a = e.state === 'aim' ? e.ang : angTo(e, p); return Math.cos(a) >= 0 ? 1 : -1; }
function alnHead(g, fl, w, h, col, col2, eyeCol) { // großer Alien-Kopf mit Mandelaugen
  const gr = g.createRadialGradient(-w * 0.3, -h * 0.4, 1, 0, 0, w * 1.2); gr.addColorStop(0, col); gr.addColorStop(1, col2);
  g.beginPath(); g.moveTo(0, h * 0.95); g.quadraticCurveTo(-w * 0.55, h * 0.6, -w, -h * 0.1); g.quadraticCurveTo(-w * 1.02, -h, 0, -h); g.quadraticCurveTo(w * 1.02, -h, w, -h * 0.1); g.quadraticCurveTo(w * 0.55, h * 0.6, 0, h * 0.95); g.closePath();
  g.lineWidth = 1.4; fs(g, fl ? '#fff' : gr, OL);
  for (const s of [-1, 1]) {
    g.save(); g.translate(s * w * 0.42, h * 0.05); g.rotate(s * 0.45);
    g.fillStyle = '#05080a'; g.beginPath(); g.ellipse(0, 0, w * 0.34, h * 0.2, 0, 0, TAU); g.fill();
    g.fillStyle = eyeCol || 'rgba(120,255,200,.55)'; g.beginPath(); g.ellipse(-w * 0.08, -h * 0.06, w * 0.1, h * 0.06, 0, 0, TAU); g.fill();
    g.restore();
  }
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 0.8; ln(g, -1.2, h * 0.55, 1.2, h * 0.55);
}
XDRAW.grauling = (e, fl) => {
  const g = ctx, dir = alnFace(e), t = time + e.seed, bob = Math.sin(t * 7) * 1.2;
  g.save(); g.scale(dir, 1); g.lineJoin = 'round'; g.lineCap = 'round';
  // dünne Beinchen
  g.strokeStyle = OL; g.lineWidth = 3.4; for (const s of [-1, 1]) ln(g, s * 3, 8, s * 4 + Math.sin(t * 12) * s * 1.5, 16);
  g.strokeStyle = '#8a9aa0'; g.lineWidth = 2; for (const s of [-1, 1]) ln(g, s * 3, 8, s * 4 + Math.sin(t * 12) * s * 1.5, 16);
  // Anzug
  g.beginPath(); g.moveTo(-6, -2 + bob); g.quadraticCurveTo(-8, 6, -5, 10); g.lineTo(5, 10); g.quadraticCurveTo(8, 6, 6, -2 + bob); g.closePath(); g.lineWidth = 1.3; fs(g, fl ? '#fff' : '#3a4a5a', OL);
  g.fillStyle = ALN_COL; g.beginPath(); g.moveTo(0, 1 + bob); g.lineTo(2.4, 5 + bob); g.lineTo(-2.4, 5 + bob); g.closePath(); g.fill();
  // Arm mit Strahlenpistole
  const aim = e.state === 'burst' ? -3 : 0;
  g.strokeStyle = OL; g.lineWidth = 3.6; ln(g, 4, 0 + bob, 11, 2 + aim); g.strokeStyle = '#8a9aa0'; g.lineWidth = 2.2; ln(g, 4, 0 + bob, 11, 2 + aim);
  rr(g, 10, -0.5 + aim, 9, 4, 1.5); g.lineWidth = 1; fs(g, fl ? '#fff' : '#c8d0d8', OL);
  g.fillStyle = ALN_COL; circ(g, 19, 1.5 + aim, 1.6);
  if (e.state === 'burst') { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(ALN_COL), 12, -7 + aim, 16, 16); g.restore(); }
  g.save(); g.translate(0, -12 + bob); alnHead(g, fl, 10, 11, '#c8d4d8', '#7a8a90'); g.restore();
  g.restore();
};
XDRAW.sonde = (e, fl) => {
  const g = ctx, t = time + e.seed, hov = Math.sin(t * 4) * 2.5;
  g.save(); g.fillStyle = 'rgba(0,0,0,.25)'; ell(g, 0, 16, 11, 3.5); g.restore();
  g.save(); g.translate(0, hov - 6);
  // drei Antennen
  g.strokeStyle = OL; g.lineWidth = 2.4; for (let k = 0; k < 3; k++) { ln(g, 0, 0, Math.cos(-Math.PI / 2 + (k - 1) * 0.7) * 16, Math.sin(-Math.PI / 2 + (k - 1) * 0.7) * 16); }
  g.strokeStyle = '#aab4c0'; g.lineWidth = 1.2; for (let k = 0; k < 3; k++) ln(g, 0, 0, Math.cos(-Math.PI / 2 + (k - 1) * 0.7) * 16, Math.sin(-Math.PI / 2 + (k - 1) * 0.7) * 16);
  for (let k = 0; k < 3; k++) { const x = Math.cos(-Math.PI / 2 + (k - 1) * 0.7) * 16, y = Math.sin(-Math.PI / 2 + (k - 1) * 0.7) * 16; g.fillStyle = (Math.floor(t * 4) + k) % 3 ? '#3a5a4a' : ALN_COL; circ(g, x, y, 1.8); }
  // Kugelkörper
  const gr = g.createRadialGradient(-4, -4, 1, 0, 0, 12); gr.addColorStop(0, '#e8f0f4'); gr.addColorStop(1, '#5a6a78');
  g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.lineWidth = 1.4; fs(g, fl ? '#fff' : gr, OL);
  g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, 10, 3, 0, 0, TAU); g.stroke();
  // Linse
  const la = e.state === 'aim' ? e.ang : angTo(e, p), lx = Math.cos(la) * 4, ly = Math.sin(la) * 3;
  g.fillStyle = '#0a1418'; circ(g, lx, ly, 4.2);
  const lc = e.state === 'aim' ? '#ff5a6a' : ALN_COL;
  g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(lc), lx - 9, ly - 9, 18, 18); g.restore();
  g.fillStyle = lc; circ(g, lx, ly, 2.2); g.fillStyle = '#fff'; circ(g, lx - 0.8, ly - 0.8, 0.8);
  g.restore();
  if (e.state === 'aim') { const k = 1 - clamp(e.t / 0.75, 0, 1); g.strokeStyle = `rgba(255,80,100,${0.25 + k * 0.5})`; g.lineWidth = 1 + k * 2.5; g.beginPath(); g.moveTo(0, hov - 6); g.lineTo(Math.cos(e.ang) * 380, hov - 6 + Math.sin(e.ang) * 380); g.stroke(); }
};
XDRAW.sternpharao = (e, fl) => {
  const g = ctx, dir = alnFace(e), t = time + e.seed, cast = e.state === 'cast', rage = e.hp < e.maxHp * 0.5;
  // schwebende Pyramide über dem Kopf
  g.save(); g.translate(0, -86 + Math.sin(t * 2) * 4);
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + (cast ? 0.35 : 0); g.drawImage(glowSpr(rage ? '#ffd040' : ALN_COL), -34, -34, 68, 68); g.restore();
  alnPyr(g, 0, 0, 18, fl, t);
  g.restore();
  if (e.pull) { // Traktorstrahl sichtbar
    const pa = angTo(e, p), L = dist(e, p);
    g.save(); g.rotate(pa); g.globalCompositeOperation = 'lighter';
    const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, `rgba(${ALN_RGB},.55)`); gr.addColorStop(1, `rgba(${ALN_RGB},.12)`);
    g.fillStyle = gr; g.beginPath(); g.moveTo(10, -6); g.lineTo(L, -26); g.lineTo(L, 26); g.lineTo(10, 6); g.closePath(); g.fill();
    for (let k = 0; k < 4; k++) { const x = ((t * 140 + k * L / 4) % L); g.strokeStyle = `rgba(200,255,230,${0.5 - x / L * 0.4})`; g.lineWidth = 1.5; g.beginPath(); g.ellipse(L - x, 0, 3, 6 + (L - x) / L * 18, 0, 0, TAU); g.stroke(); }
    g.restore();
  }
  g.save(); g.scale(dir, 1); g.scale(1.85, 1.85); g.lineJoin = 'round'; g.lineCap = 'round';
  const sway = Math.sin(t * 3) * 1;
  // langer Umhang / Gewand
  g.beginPath(); g.moveTo(-8, -6); g.quadraticCurveTo(-14, 6, -15 + sway, 17); g.lineTo(15 + sway, 17); g.quadraticCurveTo(14, 6, 8, -6); g.closePath();
  const rg = g.createLinearGradient(0, -6, 0, 17); rg.addColorStop(0, '#2a3a4a'); rg.addColorStop(1, '#0e161e'); g.lineWidth = 1.3; fs(g, fl ? '#fff' : rg, OL);
  g.strokeStyle = ALN_GOLD; g.lineWidth = 1.2; for (const x of [-9, 0, 9]) ln(g, x * 0.6, -2, x + sway * 0.5, 16);
  // goldener Brustkragen
  g.beginPath(); g.ellipse(0, -5, 9.5, 4.5, 0, 0, Math.PI); g.lineWidth = 1.1; fs(g, fl ? '#fff' : ALN_GOLD, OL);
  g.strokeStyle = '#2a7a5a'; g.lineWidth = 1; g.beginPath(); g.ellipse(0, -5, 7, 3, 0, 0.2, Math.PI - 0.2); g.stroke();
  g.fillStyle = ALN_COL; circ(g, 0, -1.4, 1.5);
  // Arme mit Zepter
  const up = cast ? -10 : 0;
  for (const s of [-1, 1]) { g.strokeStyle = OL; g.lineWidth = 4; ln(g, s * 7, -4, s * 14, 3 + up); g.strokeStyle = '#8a9aa0'; g.lineWidth = 2.5; ln(g, s * 7, -4, s * 14, 3 + up); }
  g.strokeStyle = OL; g.lineWidth = 3; ln(g, 14, 16, 14, -20 + up * 0.4); g.strokeStyle = ALN_GOLD; g.lineWidth = 1.8; ln(g, 14, 16, 14, -20 + up * 0.4);
  g.save(); g.translate(14, -23 + up * 0.4); alnPyr(g, 0, 0, 4.5, fl, t); g.restore();
  if (cast) { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(ALN_COL), 4, -34 + up * 0.4, 20, 20); g.drawImage(glowSpr(ALN_COL), -23, -5 + up, 18, 18); g.restore(); }
  // Kopf mit gestreiftem Kopftuch
  g.save(); g.translate(0, -17);
  g.beginPath(); g.moveTo(-9, -6); g.lineTo(-13, 10); g.lineTo(-7, 10); g.lineTo(-6, 0); g.lineTo(6, 0); g.lineTo(7, 10); g.lineTo(13, 10); g.lineTo(9, -6); g.closePath(); g.lineWidth = 1.2; fs(g, fl ? '#fff' : ALN_GOLD, OL);
  g.strokeStyle = '#1a6a5a'; g.lineWidth = 1.1; for (const y of [2, 5, 8]) { ln(g, -12 + (y - 2) * -0.1, y, -7, y); ln(g, 7, y, 12, y); }
  alnHead(g, fl, 9, 10, '#a8c8c0', '#4a6a68', rage ? 'rgba(255,220,80,.8)' : null);
  g.beginPath(); g.moveTo(-9, -6); g.quadraticCurveTo(0, -14, 9, -6); g.lineTo(6, -4); g.quadraticCurveTo(0, -9, -6, -4); g.closePath(); g.lineWidth = 1; fs(g, fl ? '#fff' : ALN_GOLD, OL);
  g.fillStyle = ALN_COL; g.beginPath(); g.moveTo(0, -12); g.lineTo(2, -9); g.lineTo(-2, -9); g.closePath(); g.fill();
  g.restore();
  g.restore();
};
/* Pyramide (Seitenansicht mit Goldspitze) */
function alnPyr(g, x, y, s, fl, t) {
  g.save(); g.translate(x, y);
  g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 1.1, s * 0.7); g.lineTo(-s * 1.1, s * 0.7); g.closePath(); g.lineWidth = Math.max(0.8, s * 0.08); fs(g, fl ? '#fff' : '#c8a060', OL);
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 1.1, s * 0.7); g.lineTo(s * 0.15, s * 0.7); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(90,60,20,.55)'; g.lineWidth = Math.max(0.5, s * 0.05); for (let k = 1; k < 4; k++) { const yy = -s + k * s * 0.42, hw = (yy + s) / (1.7 * s) * s * 1.1; ln(g, -hw, yy, hw, yy); }
  g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.3, -s * 0.55); g.lineTo(-s * 0.3, -s * 0.55); g.closePath(); g.fillStyle = '#fff2a0'; g.fill();
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 + Math.sin((t || time) * 4) * 0.3; g.drawImage(glowSpr(ALN_COL), -s * 0.7, -s * 1.5, s * 1.4, s * 1.4); g.restore();
  g.restore();
}
/* Untertasse */
function alnSaucer(g, x, y, s, t) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(ALN_COL), -60, -30, 120, 60); g.restore();
  const dg = g.createLinearGradient(0, -22, 0, -4); dg.addColorStop(0, 'rgba(200,255,240,.85)'); dg.addColorStop(1, 'rgba(60,160,140,.6)');
  g.beginPath(); g.ellipse(0, -6, 16, 15, 0, Math.PI, TAU); g.lineWidth = 2; fs(g, dg, OL);
  g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-6, -14, 4, 2.2, -0.5, 0, TAU); g.fill();
  g.save(); g.translate(0, -9); alnHead(g, false, 5, 5.5, '#c8d4d8', '#7a8a90'); g.restore();
  const mg = g.createLinearGradient(0, -8, 0, 8); mg.addColorStop(0, '#e8eef2'); mg.addColorStop(0.5, '#8a96a2'); mg.addColorStop(1, '#3a424c');
  g.beginPath(); g.ellipse(0, 0, 44, 10, 0, 0, TAU); g.lineWidth = 2; fs(g, mg, OL);
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, 30, 6, 0, 0, TAU); g.stroke();
  for (let k = 0; k < 10; k++) { const a = k * TAU / 10 + t * 2, c = Math.cos(a); if (Math.sin(a) < 0) continue; const on = (Math.floor(t * 6) + k) % 2;
    g.fillStyle = on ? ALN_COL : '#ffd86a'; circ(g, c * 38, Math.sin(a) * 7.5, 2.2); if (on) { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(ALN_COL), c * 38 - 6, Math.sin(a) * 7.5 - 6, 12, 12); g.restore(); } }
  g.restore();
}
/* Sternglyphen (eigene Zeichen: Kreise, Dreiecke, Punkte) */
function alnGlyph(g, k, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s); g.beginPath();
  switch (k % 6) {
    case 0: g.arc(0, 0, 4, 0, TAU); g.moveTo(-6, 0); g.lineTo(6, 0); break;
    case 1: g.moveTo(0, -5); g.lineTo(4.5, 3.5); g.lineTo(-4.5, 3.5); g.closePath(); g.moveTo(0, -1); g.arc(0, 0.6, 1.2, 0, TAU); break;
    case 2: g.moveTo(-5, -4); g.lineTo(5, -4); g.moveTo(0, -4); g.lineTo(0, 5); g.moveTo(-3, 5); g.arc(0, 5, 3, Math.PI, TAU); break;
    case 3: g.arc(-2.5, 0, 2.5, 0, TAU); g.moveTo(5, 0); g.arc(2.5, 0, 2.5, 0, TAU); g.moveTo(0, -5); g.lineTo(0, 5); break;
    case 4: g.moveTo(-5, 4); g.lineTo(0, -5); g.lineTo(5, 4); g.moveTo(-2.5, 0); g.lineTo(2.5, 0); g.moveTo(0, 5); g.arc(0, 5, 0.8, 0, TAU); break;
    default: g.moveTo(-5, 0); g.quadraticCurveTo(0, -6, 5, 0); g.quadraticCurveTo(0, 6, -5, 0); g.moveTo(1.5, 0); g.arc(0, 0, 1.5, 0, TAU);
  }
  g.stroke(); g.restore();
}

/* ---------- Effekte ---------- */
function alnPuff(x, y, s = 1) {
  effects.push({ type: 'ring', x, y, r: 60 * s, life: 0.45, max: 0.45, col: ALN_RGB });
  effects.push({ type: 'ring', x, y, r: 34 * s, life: 0.3, max: 0.3, col: '230,255,245' });
  spark(x, y, ALN_COL, Math.round(16 * s), 220, 3, 0.5);
}
function alnPts() { return [[ALN_CX - ALN_PR, ALN_CY - ALN_PR * 0.75], [ALN_CX + ALN_PR, ALN_CY - ALN_PR * 0.75], [ALN_CX + ALN_PR, ALN_CY + ALN_PR * 0.75], [ALN_CX - ALN_PR, ALN_CY + ALN_PR * 0.75], [ALN_CX, ALN_CY - ALN_PR]]; }
function alnSpawn(type, x, y) {
  const e = spawnEnemy(type, x, y, 0.75); alnPuff(x, y, type === 'sternpharao' ? 1.6 : 0.8);
  run.secret.pillars.push({ x, y, t: 0, big: type === 'sternpharao' });
  return e;
}

/* ---------- Kornkreis im normalen Raum (nur Kapitel 2) ---------- */
function alnAllowed() {
  if (!run || run.daily || run.secret || typeof K2_FIRST === 'undefined' || run.ch < K2_FIRST) return false;
  const k = rk(); if (k === 5 || k === ROOMS || run.room < 3) return false;
  if (run.endless) return run.room - (run.alnRoom || -99) >= 10;
  return !run.alnDone;
}
{
  const _rf = renderFloor;
  renderFloor = function () {
    const c = _rf.apply(this, arguments);
    if (!run || !run.secretBuild) alnZone = null;
    try {
      if (run && !run.secretBuild && !ritZone && alnAllowed() && (Math.random() < 0.05 || run.forceAln)) {
        run.forceAln = false;
        const s = rmSpot(Math.random, 58, R.y + 160, R.y + R.h - 200);
        if (s) {
          alnZone = { x: s.x, y: s.y, t: 0, act: -1, used: false, lit: 0 };
          const g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); alnCropMark(g, s.x, s.y, 46);
          if (run.endless) run.alnRoom = run.room;
        }
      }
    } catch (err) { console.error(err); }
    return c;
  };
}
function alnCropMark(g, x, y, r) { // Kornkreis + kleiner Pyramidenstein
  g.save();
  const bg = g.createRadialGradient(x, y, 4, x, y, r * 1.5); bg.addColorStop(0, 'rgba(30,60,40,.5)'); bg.addColorStop(0.7, 'rgba(20,40,30,.3)'); bg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = bg; g.beginPath(); g.arc(x, y, r * 1.5, 0, TAU); g.fill();
  // flachgedrückte Halme in Ringen
  g.lineCap = 'round';
  for (let k = 0; k < 70; k++) { const a = k * TAU / 70, rr_ = r * (0.55 + (k % 3) * 0.15); g.strokeStyle = `rgba(${170 + (k % 4) * 15},${190 + (k % 3) * 12},120,.42)`; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, rr_, a, a + 0.09); g.stroke(); }
  g.strokeStyle = 'rgba(200,230,150,.55)'; g.lineWidth = 2.4; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
  g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, r * 0.4, 0, TAU); g.stroke();
  // Satellitenkreise (typisches Kornkreis-Muster)
  for (const [dx, rr_] of [[r * 1.45, 9], [r * 1.85, 5], [-r * 1.4, 7]]) { g.strokeStyle = 'rgba(200,230,150,.5)'; g.lineWidth = 1.6; g.beginPath(); g.arc(x + dx, y + dx * 0.12, rr_, 0, TAU); g.stroke(); g.fillStyle = 'rgba(150,190,110,.25)'; g.fill(); }
  g.strokeStyle = 'rgba(200,230,150,.4)'; g.lineWidth = 1; ln(g, x + r, y + r * 0.12, x + r * 1.45 - 9, y + r * 1.45 * 0.12);
  // Glyphen im Ring
  g.strokeStyle = 'rgba(160,220,170,.5)'; g.lineWidth = 1.1; for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + 0.3; alnGlyph(g, k, x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, 0.55); }
  // Pyramidenstein mit Schatten
  g.fillStyle = 'rgba(0,0,0,.35)'; ell(g, x + 3, y + 7, 15, 4.5);
  alnPyr(g, x, y - 2, 11, false, 0);
  g.restore();
}
function drawAlnZone(z) {
  const r = 46, f = clamp(z.t / ALN_TIME, 0, 1), awake = roomCleared;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  const pulse = 0.5 + Math.sin(time * 3) * 0.25;
  if (awake) {
    ctx.globalAlpha = 0.3 + pulse * 0.4; ctx.drawImage(glowSpr(ALN_COL), z.x - r * 1.5, z.y - r * 1.5, r * 3, r * 3);
    ctx.globalAlpha = 1; ctx.drawImage(glowSpr('#ffffff'), z.x - 10, z.y - 22, 20, 20);
    const sp = z.act >= 0 ? 4 + z.act * 8 : 0.5 + f * 4;
    ctx.strokeStyle = `rgba(${ALN_RGB},${0.45 + f * 0.5})`; ctx.lineWidth = 1.4;
    for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + time * sp * 0.2; alnGlyph(ctx, k, z.x + Math.cos(a) * (r + 10), z.y + Math.sin(a) * (r + 10) * 0.85, 0.7); }
    if (f > 0) { ctx.strokeStyle = '#eafff4'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(z.x, z.y, r, -Math.PI / 2, -Math.PI / 2 + TAU * f); ctx.stroke(); }
  }
  ctx.restore();
  if (z.act >= 0) {
    const k = z.act, down = clamp(k / 0.55, 0, 1), ez = 1 - Math.pow(1 - down, 3);
    const uy = z.y - 330 + ez * 190, beam = clamp((k - 0.45) / 0.25, 0, 1);
    if (beam > 0) { // Traktorstrahl-Kegel
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const gr = ctx.createLinearGradient(0, uy, 0, z.y + 20); gr.addColorStop(0, `rgba(${ALN_RGB},${0.75 * beam})`); gr.addColorStop(1, `rgba(${ALN_RGB},${0.25 * beam})`);
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(z.x - 16, uy + 6); ctx.lineTo(z.x + 16, uy + 6); ctx.lineTo(z.x + 52, z.y + 16); ctx.lineTo(z.x - 52, z.y + 16); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 4; i++) { const q = ((k * 1.4 + i / 4) % 1), yy = z.y + 14 - q * (z.y + 14 - uy - 6), w = 52 - q * 36; ctx.strokeStyle = `rgba(220,255,240,${(1 - q) * 0.6 * beam})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(z.x, yy, w, w * 0.22, 0, 0, TAU); ctx.stroke(); }
      ctx.restore();
    }
    alnSaucer(ctx, z.x, uy, 1, time);
    if (k > 1.25) { ctx.save(); ctx.globalAlpha = clamp((k - 1.25) * 1.8, 0, 0.85); ctx.fillStyle = '#d8fff0'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  }
  if (f > 0 && f < 1 && z.act < 0) hudText('Etwas kommt näher…', z.x, z.y - r - 22, '800 11px system-ui, sans-serif', '#b8ffd8', 'center');
}
const ALN_TIME = 1.8;

/* ---------- Logik ---------- */
{
  const _gi = getInput;
  getInput = function () { const i = _gi.apply(this, arguments); return alnLock ? { x: 0, y: 0 } : i; };
  const _br = buildRoom;
  buildRoom = function () { alnLock = false; _br.apply(this, arguments); };
  const _ru = runeUpdate;
  runeUpdate = function (dt) {
    _ru(dt);
    if (!run || !p || state !== 'play') return;
    const z = alnZone;
    if (!z || z.used || run.secret) return;
    const inside = Math.hypot(p.x - z.x, (p.y - z.y) * 1.1) < 44;
    if (z.act >= 0) {
      z.act += dt; p.inv = Math.max(p.inv, 0.5);
      if (z.act > 0.6) { const lift = clamp((z.act - 0.6) / 0.7, 0, 1); p.x = z.x + Math.sin(z.act * 9) * 2; p.y = z.y + 4 - lift * 120; }
      if (z.act > 0.5 && !z.hum) { z.hum = true; shake = Math.max(shake, 8); sfx('level'); }
      if (Math.random() < dt * 30) amb.push({ k: 'sparkle', x: z.x + rand(-40, 40), y: z.y + rand(-10, 10), vx: 0, vy: rand(-140, -60), life: 0.9, max: 0.9, col: ALN_COL });
      if (z.act > 1.55 && !fadeDir) { z.used = true; fadeDir = 1; fadeCb = () => enterAlien(z); }
      return;
    }
    if (!roomCleared) { if (inside && !z.warned) { z.warned = true; toast('{gem} Ein Kornkreis mit einer kleinen Pyramide… er schläft, solange hier noch Gegner leben.', '#b8ffd8'); } return; }
    if (!z.woke) { z.woke = true; sfx('alarm'); toast('{gem} Die Pyramide im Kornkreis leuchtet! Stell dich hinein …', ALN_COL); }
    if (inside) {
      z.t += dt;
      if (Math.random() < dt * 14) amb.push({ k: 'sparkle', x: z.x + rand(-34, 34), y: z.y + rand(-30, 30), vx: 0, vy: -40, life: 0.8, max: 0.8, col: ALN_COL });
      if (z.t >= ALN_TIME) { z.act = 0; alnLock = true; p.x = z.x; p.y = z.y + 4; sfx('alarm'); toast('{skull} Eine fliegende Untertasse! Du wirst entführt!', ALN_COL); }
    } else z.t = Math.max(0, z.t - dt * 2);
  };
  const _rd = runeDraw;
  runeDraw = function () {
    _rd();
    if (alnZone && !alnZone.used && !(run && run.secret)) drawAlnZone(alnZone);
  };
}

/* ---------- Das Pyramidenschiff ---------- */
const ALN_THEME = { k2: null, name: 'Pyramidenschiff', floor: '#2c3a44', wall: '#0a1218', rock: '#4a5a66', accent: '#5affb0', dark: 'rgba(0,8,10,0.38)', glow: '#7affc8', bullet: 'plasma', mush: '#5affb0', critter: 'beetle', props: ['crystals', 'lantern', 'crystals', 'crate'] };
function enterAlien(z) {
  alnLock = false;
  const snap = { CH, obstacles, torches, floorCanvas, hazards, roomZones, glowProps, emitters, lights, decals, critters, pickups, roomCleared, z, px: z.x, py: z.y + 50 };
  run.alnDone = true; save.alnRuns = (save.alnRuns || 0) + 1; persist();
  CH = Object.assign({}, CH, ALN_THEME);
  enemies = []; pshots = []; ebullets = []; pickups = []; parts = []; texts = []; effects = []; pendingVolleys = []; critters = []; amb = []; decals = []; hazards = [];
  obstacles = [];
  run.secretBuild = true; try { floorCanvas = renderFloor(); } finally { run.secretBuild = false; }
  roomZones = []; ritZone = null; alnZone = null; torches = [];
  const g = floorCanvas.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); alnShipFloor(g);
  for (const [x, y] of alnPts().slice(0, 4)) glowProps.push({ x, y, r: 44, col: ALN_RGB, sp: 2.4 });
  glowProps.push({ x: ALN_CX, y: ALN_CY, r: 130, col: '255,216,106', sp: 1.1 });
  run.secret = { alien: true, snap, wave: 0, t: 1.4, done: false, ret: null, pillars: [], lootT: 0 };
  roomCleared = true; roomTime = 0;
  p.x = W / 2; p.y = R.y + R.h - 70; p.inv = 1.5;
  shake = 8; sfx('boom');
  toast('{skull} Entführt ins Pyramidenschiff! Besiege die Aliens, um zurückzukehren.', ALN_COL);
  for (let i = 0; i < 30; i++) amb.push({ k: 'dust', x: rand(R.x, R.x + R.w), y: rand(R.y, R.y + R.h), vx: rand(-6, 6), vy: rand(-8, 2), ph: rand(0, TAU), s: rand(0.8, 2) });
}
function alnShipFloor(g) {
  g.save();
  // Wände: dunkle Metallpaneele mit Lichtleisten
  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.rect(R.x, R.y, R.w, R.h); g.clip('evenodd');
  g.fillStyle = '#0c141a'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(120,170,170,.18)'; g.lineWidth = 1.2;
  for (let y = 0; y < H; y += 46) for (let x = (y / 46 % 2) * 23 - 23; x < W; x += 46) g.strokeRect(x + 2, y + 2, 42, 42);
  g.fillStyle = 'rgba(90,255,176,.5)'; for (let y = 60; y < H; y += 92) { g.fillRect(4, y, 3, 22); g.fillRect(W - 7, y, 3, 22); }
  g.restore();
  // Boden: gebürstete Metallplatten
  const fg = g.createLinearGradient(0, R.y, 0, R.y + R.h); fg.addColorStop(0, '#26323c'); fg.addColorStop(0.5, '#2e3c48'); fg.addColorStop(1, '#222c36');
  g.fillStyle = fg; g.fillRect(R.x, R.y, R.w, R.h);
  for (let x = R.x; x < R.x + R.w; x += 40) for (let y = R.y; y < R.y + R.h; y += 40) { g.fillStyle = `rgba(255,255,255,${((x * 7 + y * 13) % 5) * 0.008})`; g.fillRect(x + 1, y + 1, 38, 38); }
  const vg = g.createRadialGradient(W / 2, R.y + R.h / 2, R.h * 0.3, W / 2, R.y + R.h / 2, R.h * 0.8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = vg; g.fillRect(R.x, R.y, R.w, R.h);
  // Metallplatten-Raster
  g.strokeStyle = 'rgba(140,200,190,.12)'; g.lineWidth = 1;
  for (let x = R.x; x <= R.x + R.w; x += 40) ln(g, x, R.y, x, R.y + R.h);
  for (let y = R.y; y <= R.y + R.h; y += 40) ln(g, R.x, y, R.x + R.w, y);
  g.fillStyle = 'rgba(90,255,176,.18)'; for (let x = R.x; x <= R.x + R.w; x += 40) for (let y = R.y; y <= R.y + R.h; y += 40) circ(g, x, y, 1.3);
  // Leuchtbahnen zum Zentrum
  g.strokeStyle = 'rgba(90,255,176,.22)'; g.lineWidth = 3; for (const [x, y] of alnPts().slice(0, 4)) ln(g, x, y, ALN_CX, ALN_CY);
  // große Pyramide von oben (Mitte)
  const s = 110, cx = ALN_CX, cy = ALN_CY;
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(cx - s - 6, cy - s * 0.8 - 2, s * 2 + 12, s * 1.6 + 12);
  const C = [[cx - s, cy - s * 0.8], [cx + s, cy - s * 0.8], [cx + s, cy + s * 0.8], [cx - s, cy + s * 0.8]], sh = ['#d8b070', '#b08850', '#8a6838', '#c09a5a'];
  for (let i = 0; i < 4; i++) { const a = C[i], b = C[(i + 1) % 4]; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(cx, cy); g.closePath(); g.fillStyle = sh[i]; g.fill(); g.strokeStyle = '#3a2a14'; g.lineWidth = 2; g.stroke(); }
  // Steinlagen
  g.strokeStyle = 'rgba(70,45,15,.45)'; g.lineWidth = 1; for (let k = 1; k < 6; k++) { const f = k / 6; g.strokeRect(cx - s * f, cy - s * 0.8 * f, s * 2 * f, s * 1.6 * f); }
  // goldene Spitze
  const cs = 20; g.fillStyle = '#ffe9a0'; g.beginPath(); g.moveTo(cx - cs, cy - cs * 0.8); g.lineTo(cx + cs, cy - cs * 0.8); g.lineTo(cx + cs, cy + cs * 0.8); g.lineTo(cx - cs, cy + cs * 0.8); g.closePath(); g.fill(); g.strokeStyle = '#8a6a20'; g.lineWidth = 1.5; g.stroke();
  g.strokeStyle = '#b08a30'; ln(g, cx - cs, cy - cs * 0.8, cx + cs, cy + cs * 0.8); ln(g, cx + cs, cy - cs * 0.8, cx - cs, cy + cs * 0.8);
  // Glyphenring
  g.strokeStyle = 'rgba(90,255,176,.55)'; g.lineWidth = 1.4; for (let k = 0; k < 18; k++) { const a = k * TAU / 18; alnGlyph(g, k, cx + Math.cos(a) * (ALN_PR + 30), cy + Math.sin(a) * (ALN_PR + 10), 1); }
  // Landeplatten an den Ecken
  for (const [x, y] of alnPts().slice(0, 4)) { g.fillStyle = '#1a242c'; g.beginPath(); g.ellipse(x, y, 22, 14, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(90,255,176,.6)'; g.lineWidth = 2; g.stroke(); g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 14, 8, 0, 0, TAU); g.stroke(); }
  g.restore();
}
const ALN_WAVES = [
  ['grauling', 'grauling', 'grauling', 'grauling', 'sonde'],
  ['grauling', 'sonde', 'grauling', 'sonde', 'grauling'],
  ['sternpharao', 'sonde', 'grauling'],
];
const ALN_KEYS = [];
function alnUpdate(dt) {
  const S = run.secret;
  for (const pl of S.pillars) pl.t += dt; S.pillars = S.pillars.filter(pl => pl.t < 0.9);
  if (Math.random() < dt * 5) amb.push({ k: 'sparkle', x: ALN_CX + rand(-ALN_PR, ALN_PR), y: ALN_CY + rand(-ALN_PR, ALN_PR) * 0.8, vx: 0, vy: rand(-40, -15), life: 1.2, max: 1.2, col: ALN_COL });
  if (S.done) {
    if (S.ret) {
      const R_ = S.ret; R_.age += dt;
      const inside = Math.hypot(p.x - ALN_CX, p.y - ALN_CY) < 40 && R_.age > 1;
      if (inside) { R_.t += dt; if (R_.t > 1.1 && !fadeDir) { fadeDir = 1; fadeCb = alnLeave; R_.t = -99; } } else if (R_.t > 0) R_.t = Math.max(0, R_.t - dt * 2);
    } else if ((S.lootT += dt) > 2.2) { S.ret = { t: 0, age: 0 }; sfx('door'); toast('{check} Der Rückholstrahl ist bereit – stell dich auf die Pyramidenspitze.', '#b8ffd8'); }
    return;
  }
  if (enemies.some(e => !e.passive && e.hp > 0)) return;
  S.t -= dt; if (S.t > 0) return;
  if (S.wave >= ALN_WAVES.length) { alnReward(); S.done = true; return; }
  const wv = ALN_WAVES[S.wave++], P = alnPts();
  wv.forEach((type, i) => { const [x, y] = type === 'sternpharao' ? [ALN_CX, ALN_CY - 40] : P[(i + S.wave) % 5]; const e = alnSpawn(type, x, y); if (type === 'sternpharao') e.n = 0; });
  sfx('alarm'); shake = Math.max(shake, 6);
  toast(S.wave === ALN_WAVES.length ? "{skull} Sternpharao Zeth'ka steigt aus der Pyramide!" : `{skull} Welle ${S.wave}/${ALN_WAVES.length}: Die Aliens greifen an!`, ALN_COL);
  S.t = 1.2;
}
function alnReward() {
  const ch = run.ch, cx = ALN_CX, cy = ALN_CY;
  alnPuff(cx, cy, 2); shake = 12; sfx('chest'); sfx('level');
  for (let i = 0; i < 18; i++) dropPickup('gold', cx + rand(-30, 30), cy + rand(-20, 20), Math.round((5 + ch * 3) * (p.goldMul || 1)));
  const gems = 8 + Math.min(ch, 30) * 3; run.gems += gems; addText(cx, cy - 60, `+${gems} {gem}`, '#8fe6ff', true);
  dropPickup('chest', cx - 40, cy, rollTier([0, 45, 42, 13]));
  if (Math.random() < 0.5) dropPickup('chest', cx + 40, cy, rollTier([30, 50, 20, 0]));
  save.slotCoins = (save.slotCoins || 0) + 1; addText(cx, cy - 84, '+1 {lcoin} Glücksmünze', '#ffd34d', true);
  // Alien-Waffe: 1 zu 5, spätestens beim 7. Besuch
  save.alnPity = (save.alnPity || 0) + 1;
  if (Math.random() < 0.2 || save.alnPity >= 7) {
    save.alnPity = 0;
    const k = pick(ALN_KEYS), it = makeBossItem(k); dropWeapon(cx, cy - 20, it);
    effects.push({ type: 'ring', x: cx, y: cy, r: 200, life: 1, max: 1, col: ALN_RGB });
    toast(`{skull} ALIEN-WAFFE: ${WTYPES[k].name}!`, ALN_COL);
  }
  // Rüstung: Sternwanderer
  if (!save.outfits.includes('sternwanderer') && (Math.random() < 0.25 || save.alnRuns >= 4)) {
    save.outfits.push('sternwanderer');
    effects.push({ type: 'ring', x: p.x, y: p.y, r: 160, life: 1, max: 1, col: '255,200,90' });
    toast('{helmet} NEUE RÜSTUNG: Sternwanderer! (Set mit Alien-Waffen)', '#ffcf6b');
  }
  toast('{check} Die Aliens sind besiegt! Beute aus dem Pyramidenschiff …', '#9be070');
  persist();
}
function alnLeave() {
  const S = run.secret, s = S.snap;
  for (const k of pickups) { if (k.type === 'gold') run.gold += k.val; else if (k.type === 'weapon' && k.item) collectWeapon(k.item); else if (k.type === 'chest') s.pickups.push(Object.assign(k, { x: s.px, y: s.py - 30, t: 0 })); }
  CH = s.CH; obstacles = s.obstacles; torches = s.torches; floorCanvas = s.floorCanvas; hazards = []; roomZones = s.roomZones; glowProps = s.glowProps; emitters = s.emitters; lights = s.lights; decals = s.decals; critters = s.critters;
  enemies = []; pshots = []; ebullets = []; pickups = s.pickups; parts = []; texts = []; effects = []; amb = [];
  roomCleared = s.roomCleared; alnZone = s.z; alnZone.used = true;
  run.secret = null;
  p.x = s.px; p.y = s.py; p.inv = 1.2;
  alnPuff(p.x, p.y, 1.2); sfx('level');
  toast('{door} Zurück auf dem Boden – die Untertasse verschwindet am Himmel!', '#b8ffd8');
  persist();
}
function drawAlnShip() {
  const S = run.secret, pulse = 0.5 + Math.sin(time * 2.2) * 0.25;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  // Lichtpunkte laufen über die Bahnen zur Spitze
  for (const [x, y] of alnPts().slice(0, 4)) for (let k = 0; k < 2; k++) { const q = (time * 0.4 + k / 2) % 1; ctx.drawImage(glowSpr(ALN_COL), x + (ALN_CX - x) * q - 10, y + (ALN_CY - y) * q - 10, 20, 20); }
  ctx.globalAlpha = 0.3 + pulse * 0.4; ctx.drawImage(glowSpr('#ffe08a'), ALN_CX - 40, ALN_CY - 40, 80, 80); ctx.globalAlpha = 1;
  ctx.strokeStyle = `rgba(${ALN_RGB},${0.25 + pulse * 0.3})`; ctx.lineWidth = 1.5;
  for (let k = 0; k < 12; k++) { const a = k * TAU / 12 - time * 0.12; alnGlyph(ctx, k + 3, ALN_CX + Math.cos(a) * (ALN_PR + 52), ALN_CY + Math.sin(a) * (ALN_PR + 26), 0.9); }
  for (const pl of S.pillars) { const f = 1 - pl.t / 0.9, w = (pl.big ? 40 : 18) * f; const gr = ctx.createLinearGradient(pl.x - w, 0, pl.x + w, 0); gr.addColorStop(0, `rgba(${ALN_RGB},0)`); gr.addColorStop(0.5, `rgba(180,255,220,${0.85 * f})`); gr.addColorStop(1, `rgba(${ALN_RGB},0)`); ctx.fillStyle = gr; ctx.fillRect(pl.x - w, pl.y - 320, w * 2, 320); }
  if (S.ret) {
    const R_ = S.ret, f = clamp(R_.age / 0.8, 0, 1), prog = clamp(R_.t / 1.1, 0, 1);
    ctx.globalAlpha = f;
    const gr = ctx.createLinearGradient(ALN_CX - 40, 0, ALN_CX + 40, 0); gr.addColorStop(0, `rgba(${ALN_RGB},0)`); gr.addColorStop(0.5, `rgba(200,255,230,.6)`); gr.addColorStop(1, `rgba(${ALN_RGB},0)`);
    ctx.fillStyle = gr; ctx.fillRect(ALN_CX - 40, R.y - 40, 80, ALN_CY - R.y + 50);
    ctx.drawImage(glowSpr('#ffffff'), ALN_CX - 70, ALN_CY - 70, 140, 140);
    for (let i = 0; i < 3; i++) { ctx.strokeStyle = i === 1 ? '#ffffff' : ALN_COL; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(ALN_CX, ALN_CY, 30 + i * 9, (30 + i * 9) * 0.6, 0, time * (2 + i) + i, time * (2 + i) + i + 4.2); ctx.stroke(); }
    if (prog > 0) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(ALN_CX, ALN_CY, 56, -Math.PI / 2, -Math.PI / 2 + TAU * prog); ctx.stroke(); }
  }
  ctx.restore();
  if (S.ret) hudText(S.ret.t > 0 ? 'Rückholstrahl…' : '↓ Zurück durch den Strahl ↓', ALN_CX, ALN_CY - 74 + Math.sin(time * 4) * 3, '900 12px system-ui, sans-serif', '#d8fff0', 'center');
}
/* Blutkammer in Kapitel 2 ebenfalls mit eigenem Höhlenboden statt Unterwasser-/Wiesenkarte */
try { if (typeof CULT_THEME !== 'undefined') CULT_THEME.k2 = null; } catch (err) { }
/* Blutkammer-Logik für das Schiff umleiten (gleiches run.secret-Gerüst) */
{
  const _su = secretUpdate; secretUpdate = function (dt) { return run.secret && run.secret.alien ? alnUpdate(dt) : _su(dt); };
  const _ds = drawSecret; drawSecret = function () { return run.secret && run.secret.alien ? drawAlnShip() : _ds(); };
  const _ls = leaveSecret; leaveSecret = function () { return run.secret && run.secret.alien ? alnLeave() : _ls(); };
  const _sr = startRun; startRun = function () { alnZone = null; alnLock = false; return _sr.apply(this, arguments); };
}

/* ---------- Alien-Waffen ---------- */
const ALN_DEF = [
  ['plasmaklinge', 'dagger', 'Plasmaklinge', 'Klinge aus gebündeltem Sternenlicht', '#5affb0'],
  ['pyramidenzepter', 'stormstaff', 'Zepter des Sternpharaos', 'Eine kleine Pyramide bündelt grüne Blitze', '#7affc8'],
  ['untertasse', 'disc', 'Mini-Untertasse', 'Kreist um Gegner und kehrt zum Werfer zurück', '#8affd8'],
];
for (const [k, base, name, desc, tint] of ALN_DEF) {
  const B = WTYPES[base];
  const w = Object.assign({}, B, { name, desc: desc + ' · Begleit-Untertasse feuert Traktorlaser · Antigrav: verlangsamt · Sternenstrahl: nach vielen Treffern schlägt das Mutterschiff in die größte Gegnergruppe ein', ic: `{w_${k}}`, base, tint, slot: true, bossW: true, alnW: true, bfx: 'bolt', col: tint });
  w.atk = +(B.atk * 1.45).toFixed(3); w.aspd = +(B.aspd * 1.0).toFixed(3); w.crit = (B.crit || 0) + 0.06;
  WTYPES[k] = w; LEGEND_NAMES[k] = name; MYTHIC_NAMES[k] = name;
  BW[k] = { key: k, ref: 'a', rar: 4, outfit: 'sternwanderer', setName: 'Sternenbund', fx: 'bolt', tint, elem: 'bolt', alien: true };
  ALN_KEYS.push(k);
}
{
  const P = (g, pts, fill, lw = 1.3) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.lineWidth = lw; fs(g, fill, OL); };
  const glow = (g, x, y, r, col) => { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(col), x - r, y - r, r * 2, r * 2); g.restore(); };
  const vg = (g, y1, y2, c1, c2) => { const gr = g.createLinearGradient(0, y1, 0, y2); gr.addColorStop(0, c1); gr.addColorStop(1, c2); return gr; };
  WF.plasmaklinge = g => { // leuchtende Energieklinge auf silbernem Griff
    glow(g, 0, -9, 15, ALN_COL);
    P(g, [[0, -20], [3, -15], [3, -3], [-3, -3], [-3, -15]], vg(g, -20, -3, '#eafff6', '#3ad890'), 1.2);
    g.strokeStyle = '#ffffff'; g.lineWidth = 1; ln(g, 0, -18, 0, -5);
    P(g, [[-7, -3], [7, -3], [5, 0], [-5, 0]], '#9aa6b2', 1);
    g.fillStyle = ALN_COL; circ(g, -4.5, -1.5, 0.9); circ(g, 4.5, -1.5, 0.9);
    rr(g, -1.8, 0, 3.6, 9, 1.2); g.lineWidth = 1; fs(g, '#5a6672', OL);
    g.strokeStyle = ALN_COL; g.lineWidth = 0.8; for (let y = 2; y < 9; y += 2.4) ln(g, -1.5, y, 1.5, y);
    g.beginPath(); g.arc(0, 10.5, 2.4, 0, TAU); g.lineWidth = 1; fs(g, '#c8d0d8', OL);
  };
  WF.pyramidenzepter = g => { // Stab mit schwebender Pyramide
    g.strokeStyle = OL; g.lineWidth = 4.4; ln(g, 0, 16, 0, -8); g.strokeStyle = '#b8c4cc'; g.lineWidth = 2.6; ln(g, 0, 16, 0, -8);
    g.strokeStyle = ALN_COL; g.lineWidth = 0.9; for (let y = 12; y > -6; y -= 4) ln(g, -1.2, y, 1.2, y - 1);
    P(g, [[-6, -8], [6, -8], [3, -5], [-3, -5]], ALN_GOLD, 1);
    glow(g, 0, -17, 14, ALN_COL);
    alnPyr(g, 0, -17, 7.5, false, 0);
  };
  WF.untertasse = g => { // kleine fliegende Untertasse
    glow(g, 0, 0, 17, ALN_COL);
    const dg = vg(g, -10, 0, 'rgba(210,255,240,.95)', 'rgba(60,170,140,.85)');
    g.beginPath(); g.ellipse(0, -2, 7, 7, 0, Math.PI, TAU); g.lineWidth = 1.2; fs(g, dg, OL);
    g.beginPath(); g.ellipse(0, 0, 16, 4.6, 0, 0, TAU); g.lineWidth = 1.3; fs(g, vg(g, -4, 4, '#eef2f6', '#56606c'), OL);
    for (let k = -2; k <= 2; k++) { g.fillStyle = k % 2 ? ALN_GOLD : ALN_COL; circ(g, k * 5.5, 1.4, 1.1); }
    g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-2.5, -6, 2, 1, -0.5, 0, TAU); g.fill();
  };
  const _dws = drawWeaponShape;
  drawWeaponShape = function (g, type, metal, elemCol) {
    const B = BW[type];
    if (!B || !B.alien) return _dws(g, type, metal, elemCol);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.5; g.drawImage(glowSpr(B.tint), -26, -26, 52, 52); g.restore();
    delete BW[type];
    try { _dws(g, type, metal, elemCol); } finally { BW[type] = B; }
    g.save(); g.translate(-11, 11); g.strokeStyle = OL; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 5.4, 0, TAU); g.stroke(); g.fillStyle = '#0a2a22'; g.fill();
    g.beginPath(); g.moveTo(0, -3.6); g.lineTo(3.6, 2.4); g.lineTo(-3.6, 2.4); g.closePath(); g.fillStyle = ALN_GOLD; g.fill(); g.fillStyle = ALN_COL; circ(g, 0, -2.2, 1); g.restore();
  };
}
const ALN_JUMP = { plasmaklinge: 6, pyramidenzepter: 3, untertasse: 3 };
function alnJumpN(k) { return ALN_JUMP[k] || 6; }
function alnWeaponOn() { const it = typeof equippedItem === 'function' && equippedItem(); return !!(it && BW[it.type] && BW[it.type].alien); }
/* Antigrav + Plasma-Sprung */
{
  const _he = hitEnemy;
  hitEnemy = function (e, s) {
    const r = _he.apply(this, arguments);
    try {
      if (s && BW[s.kind] && BW[s.kind].alien && p && e) {
        e.slow = Math.max(e.slow || 0, 1.1);
        p.alnHits = (p.alnHits || 0) + 1;
        if (p.alnHits >= alnJumpN(s.kind) && !s.alnJump) {
          p.alnHits = 0;
          const n = nearestTarget(e.x, e.y, new Set([e]), 320);
          if (n && n.hp > 0) {
            const dmg = (p.atk || 10) * 0.8 * (typeof cheats === 'function' ? cheats().dmgMul || 1 : 1);
            if (Number.isFinite(dmg)) damageEnemy(n, dmg, false);
            effects.push({ type: 'bolt', x1: e.x, y1: e.y, x2: n.x, y2: n.y, life: 0.22 });
            spark(n.x, n.y, ALN_COL, 8, 150, 2.5, 0.35);
          }
        }
      }
    } catch (err) { }
    return r;
  };
}
/* Mythische Animation: Herkunft „Pyramidenschiff“ */
try {
  MY_THEME.alien = { col: ALN_COL, name: 'Sternenstrahl' };
  MY_FLY.alien = (s) => ({ every: 0.05, emit: () => myAdd({ k: 'dot', x: s.x + rand(-3, 3), y: s.y + rand(-3, 3), vx: rand(-20, 20), vy: rand(-30, 10), r: rand(1.5, 2.8), col: ALN_COL, life: 0.4, add: true, core: true }) });
  MY_HIT.alien = (x, y) => { myAdd({ k: 'ring', x, y, r0: 6, r1: 40, lw: 3, col: ALN_COL, life: 0.32, add: true }); myAdd({ k: 'ring', x, y, r0: 2, r1: 22, lw: 2, col: '#ffe9a0', life: 0.24, add: true }); };
  MY_GAP.alien = 0.15;
  const _mk = myKey;
  myKey = function (kind) { return typeof BW !== 'undefined' && BW[kind] && BW[kind].alien ? 'alien' : _mk(kind); };
  const _ho = hkOrigin;
  hkOrigin = function (kind) { return typeof BW !== 'undefined' && BW[kind] && BW[kind].alien ? 'alien' : _ho(kind); };
} catch (err) { console.warn(err); }

/* ---------- Rüstung: Sternwanderer ---------- */
{
  const o = { id: 'sternwanderer', rar: 4, alien: true, name: 'Sternwanderer', cost: 0, atk: 0.18, hp: 0.18, crit: 0.06, aspd: 0.04,
    bonusTxt: '+18 % Angriff, +18 % Leben, +6 % Krit',
    helmet: 'circlet', helm: '#c8d4dc', body: '#5a6a78', body2: '#2a343e', trim: '#5affb0', beard: '#d8dce0', beard2: '#9aa4ac', beardStyle: 'braided',
    ring: '#5affb0', skin: '#f0c8a8', boots: '#1e262e', cuff: '#ffd86a', cape: '#18303a', capeTrim: '#5affb0', pauldron: '#9aa6b2', detail: 'shadow', glow: '#5affb0' };
  o.perk = 'Sternenstrahl: Kills treffen mit 15 % Chance den nächsten Gegner per Laser';
  o.bonusTxt += ' · ✦ ' + o.perk;
  OUTFITS.push(o); OUTFIT[o.id] = o;
  const _dd = drawDwarf;
  drawDwarf = function (g, x, y, face, sc, o_, st) {
    if (!o_ || o_.id !== 'sternwanderer') return _dd(g, x, y, face, sc, o_, st);
    const t = (st && st.t) || time;
    // schwebende Mini-Untertasse hinter dem Zwerg
    g.save(); g.translate(x, y); g.scale(sc, sc);
    g.save(); g.translate(-face * 18, -30 + Math.sin(t * 2.4) * 2.5); g.scale(0.32, 0.32); alnSaucer(g, 0, 0, 1, t); g.restore();
    g.restore();
    _dd(g, x, y, face, sc, o_, st);
    g.save(); g.translate(x, y); g.scale(face * sc, sc);
    // Glaskuppel-Helm mit Antenne
    g.save(); g.globalAlpha = 0.9;
    const dg = g.createRadialGradient(-4, -22, 1, 0, -15, 16); dg.addColorStop(0, 'rgba(230,255,248,.35)'); dg.addColorStop(1, 'rgba(90,255,176,.16)');
    g.beginPath(); g.ellipse(0.5, -14, 13.5, 13, 0, 0, TAU); g.fillStyle = dg; g.fill();
    g.strokeStyle = 'rgba(200,255,235,.85)'; g.lineWidth = 1.2; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.ellipse(-5, -21, 3.6, 1.8, -0.6, 0, TAU); g.fill();
    g.restore();
    g.strokeStyle = OL; g.lineWidth = 2.2; ln(g, 5, -26, 8, -33); g.strokeStyle = '#c8d0d8'; g.lineWidth = 1.1; ln(g, 5, -26, 8, -33);
    g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(ALN_COL), 3, -39, 10, 10); g.restore();
    g.fillStyle = ALN_COL; circ(g, 8, -34, 1.8);
    // Brustplatte mit Pyramidenzeichen
    g.beginPath(); g.moveTo(0, 0); g.lineTo(3, 5); g.lineTo(-3, 5); g.closePath(); g.fillStyle = ALN_GOLD; g.fill(); g.strokeStyle = OL; g.lineWidth = 0.6; g.stroke();
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + Math.sin(t * 4) * 0.3; g.drawImage(glowSpr(ALN_COL), -5, -3, 10, 10); g.restore();
    g.restore();
  };
}
{
  const _ke = killEnemy;
  killEnemy = function (e) {
    const r = _ke.apply(this, arguments);
    try {
      if (run && p && save.outfit === 'sternwanderer' && Math.random() < 0.15) {
        const n = nearestTarget(e.x, e.y, new Set([e]), 420);
        if (n && n.hp > 0) { const d = (p.atk || 10) * 1.6; if (Number.isFinite(d)) damageEnemy(n, d, true); effects.push({ type: 'bolt', x1: e.x, y1: e.y, x2: n.x, y2: n.y, life: 0.2 }); spark(n.x, n.y, ALN_COL, 10, 160, 3, 0.4); }
      }
    } catch (err) { }
    return r;
  };
}
/* Garderobe: Sternwanderer nur aus dem Pyramidenschiff */
{
  const _rw = renderWardrobe;
  renderWardrobe = function () {
    _rw();
    try {
      $('pageBody').querySelectorAll('.ocard').forEach(card => {
        const cv = card.querySelector('canvas[data-o]'), o = cv && OUTFIT[cv.dataset.o]; if (!o || o.id !== 'sternwanderer') return;
        const sm = card.querySelector('.small');
        const tag = document.createElement('div'); tag.className = 'setTag' + (activeSet() && activeSet().alien ? ' on' : ''); tag.innerHTML = rich('{set} Set mit Alien-Waffen');
        if (sm) sm.after(tag); else card.appendChild(tag);
        if (save.outfits.includes(o.id)) return;
        const btn = card.querySelector('[data-buyo]'); const t2 = document.createElement('span'); t2.className = 'small dq'; t2.innerHTML = rich('{skull} Nur aus dem Pyramidenschiff (Kornkreis, Kapitel 2)');
        if (btn) btn.replaceWith(t2);
      });
    } catch (err) { }
  };
}

/* ---------- 7.1: große Alien-Waffen-Animation ----------
   Treffer: Mini-Untertasse taucht über dem Gegner auf und feuert einen Traktorstrahl.
   Jeder 6. Treffer: großes Mutterschiff-Strahlgewitter mit Schockwelle.
   Im Flug: Plasma-Schweif mit kreisenden Ringen. */
let ALN_FX = [], alnFxT = 0, alnMkT = 0, alnMegaT = -99;
const ALN_MEGA = { plasmaklinge: 22, pyramidenzepter: 12, untertasse: 14 }, ALN_MEGA_CD = 6;
function alnMegaN(k) { return ALN_MEGA[k] || 16; }
// dichteste Gegnergruppe in der Nähe des getroffenen Gegners
function alnCluster(e) {
  let best = e, bn = -1;
  for (const a of enemies) {
    if (a.hp <= 0 || a.under || Math.hypot(a.x - e.x, a.y - e.y) > 300) continue;
    let n = 0; for (const b of enemies) if (b.hp > 0 && !b.under && Math.hypot(a.x - b.x, a.y - b.y) < 110) n++;
    if (n > bn || (n === bn && a === e)) { bn = n; best = a; }
  }
  return { x: best.x, y: best.y };
}
/* Begleit-Untertasse: schwebt über dem Zwerg, lädt sich sichtbar für das Mutterschiff auf */
const ALN_ESC = { on: false, x: 0, y: 0 };
function alnEscOwn() { return save.outfit === 'sternwanderer'; } // Sternwanderer trägt schon eine am Rücken
function alnEscTarget() { const f = p.face || 1; return alnEscOwn() ? { x: p.x - f * 18, y: p.y - 30 } : { x: p.x - f * 24, y: p.y - 58 }; }
function alnEscPos() { return ALN_ESC.on ? { x: ALN_ESC.x, y: ALN_ESC.y } : alnEscTarget(); }
function alnEscUpdate(dt) {
  if (state !== 'play' || !p || !alnWeaponOn()) { ALN_ESC.on = false; return; }
  const t = alnEscTarget();
  if (!ALN_ESC.on) { ALN_ESC.on = true; ALN_ESC.x = t.x; ALN_ESC.y = t.y; }
  const k = Math.min(1, dt * 6); ALN_ESC.x += (t.x - ALN_ESC.x) * k; ALN_ESC.y += (t.y - ALN_ESC.y) * k;
}
function alnEscDraw() {
  if (!ALN_ESC.on || !p) return;
  const it = equippedItem(), N = alnMegaN(it && it.type), ch = clamp((p.alnCh || 0) / N, 0, 1), ready = time - alnMegaT > ALN_MEGA_CD;
  const x = ALN_ESC.x, y = ALN_ESC.y + Math.sin(time * 2.4) * 2.5;
  if (!alnEscOwn()) {
    ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, p.y + 12, 9, 3, 0, 0, TAU); ctx.fill(); ctx.restore();
    ctx.save(); alnSaucer(ctx, x, y, 0.36, time); ctx.restore();
  }
  // Ladering: füllt sich bis zum Mutterschiff
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.25 + ch * 0.6; ctx.drawImage(glowSpr(ALN_COL), x - 16 - ch * 8, y - 16 - ch * 8, 32 + ch * 16, 32 + ch * 16);
  ctx.globalAlpha = 1; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(' + ALN_RGB + ',.25)'; ctx.beginPath(); ctx.arc(x, y + 1, 15, 0, TAU); ctx.stroke();
  ctx.strokeStyle = ready && ch >= 1 ? '#fff6c0' : 'rgba(' + ALN_RGB + ',.95)'; ctx.beginPath(); ctx.arc(x, y + 1, 15, -Math.PI / 2, -Math.PI / 2 + TAU * ch); ctx.stroke();
  ctx.restore();
}
function alnDrawZap(f) { // Begleit-Untertasse feuert einen kurzen Traktorlaser
  const k = f.t / f.life, a = k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8;
  const o = ALN_ESC.on ? { x: ALN_ESC.x, y: ALN_ESC.y + 4 } : { x: f.ox, y: f.oy };
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(' + ALN_RGB + ',' + (0.45 * a) + ')'; ctx.lineWidth = 7; ln(ctx, o.x, o.y, f.x, f.y);
  ctx.strokeStyle = 'rgba(235,255,248,' + (0.95 * a) + ')'; ctx.lineWidth = 2; ln(ctx, o.x, o.y, f.x, f.y);
  ctx.globalAlpha = a; ctx.drawImage(glowSpr(ALN_COL), f.x - 18, f.y - 18, 36, 36);
  const rr_ = 10 + k * 22; ctx.strokeStyle = 'rgba(' + ALN_RGB + ',' + (1 - k) + ')'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(f.x, f.y + 6, rr_, rr_ * 0.4, 0, 0, TAU); ctx.stroke();
  ctx.restore();
}
function alnFxAdd(f) { if (ALN_FX.length > 22) ALN_FX.shift(); f.t = 0; ALN_FX.push(f); return f; }
function alnFxLow() { return typeof GFX !== 'undefined' && GFX.particles === 0; }
{
  const _he = hitEnemy;
  hitEnemy = function (e, s) {
    const r = _he.apply(this, arguments);
    try {
      if (s && e && BW[s.kind] && BW[s.kind].alien && state === 'play' && p) {
        // 7.5.2: nur noch EINE Begleit-Untertasse; das Mutterschiff kommt selten, dafür gezielt in die dichteste Gruppe
        p.alnCh = (p.alnCh || 0) + 1;
        const N = alnMegaN(s.kind);
        if (p.alnCh >= N && time - alnMegaT > ALN_MEGA_CD) {
          p.alnCh = 0; alnMegaT = time;
          const c = alnCluster(e);
          alnFxAdd({ k: 'mega', x: c.x, y: c.y, life: 1.15 });
          shake = Math.max(shake, 5); sfx('boom');
          const A = (p.atk || 10) * 1.5 * (typeof cheats === 'function' ? cheats().dmgMul || 1 : 1);
          if (Number.isFinite(A)) for (const o of enemies) if (o.hp > 0 && !o.under && !o.passive && Math.hypot(o.x - c.x, o.y - c.y) < 120 + (o.r || 0)) { damageEnemy(o, A, false, true); o.slow = Math.max(o.slow || 0, 2); }
        } else if (p.alnCh % 4 === 0 && time - alnFxT > 0.3) {
          alnFxT = time; const o = alnEscPos();
          alnFxAdd({ k: 'zap', x: e.x, y: e.y, ox: o.x, oy: o.y, life: 0.32 });
          const Z = (p.atk || 10) * 0.5 * (typeof cheats === 'function' ? cheats().dmgMul || 1 : 1);
          if (Number.isFinite(Z) && e.hp > 0) damageEnemy(e, Z, false, true);
        } else if (!alnFxLow() && time - alnMkT > 0.12) {
          alnMkT = time; effects.push({ type: 'ring', x: e.x, y: e.y, r: (e.r || 14) + 8, life: 0.2, max: 0.2, col: ALN_RGB });
        }
      }
    } catch (err) { }
    return r;
  };
  const _ds = drawShot;
  drawShot = function (s) {
    const B = s && BW[s.kind];
    if (!B || !B.alien) return _ds(s);
    try { // Plasma-Schweif hinter dem Geschoss
      const sp = Math.hypot(s.vx || 0, s.vy || 0) || 1, ux = (s.vx || 0) / sp, uy = (s.vy || 0) / sp, L = 46;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const gr = ctx.createLinearGradient(s.x - ux * L, s.y - uy * L, s.x, s.y); gr.addColorStop(0, `rgba(${ALN_RGB},0)`); gr.addColorStop(1, `rgba(${ALN_RGB},.75)`);
      ctx.strokeStyle = gr; ctx.lineCap = 'round'; ctx.lineWidth = 9; ln(ctx, s.x - ux * L, s.y - uy * L, s.x, s.y);
      ctx.strokeStyle = 'rgba(230,255,245,.8)'; ctx.lineWidth = 2.5; ln(ctx, s.x - ux * L * 0.6, s.y - uy * L * 0.6, s.x, s.y);
      ctx.drawImage(glowSpr(ALN_COL), s.x - 22, s.y - 22, 44, 44);
      ctx.restore();
    } catch (err) { }
    _ds(s);
    try { // zwei kreisende Plasmaringe um das Geschoss
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 1.8;
      for (let i = 0; i < 2; i++) { const a = time * (i ? -7 : 9); ctx.strokeStyle = i ? 'rgba(255,233,160,.8)' : `rgba(${ALN_RGB},.9)`; ctx.beginPath(); ctx.ellipse(s.x, s.y, 15 + i * 4, 6 + i * 2, a, 0, TAU); ctx.stroke(); }
      ctx.restore();
    } catch (err) { }
  };
  const _ru = runeUpdate;
  runeUpdate = function (dt) {
    _ru(dt);
    try { alnEscUpdate(dt); } catch (err) { }
    if (!ALN_FX.length) return;
    for (const f of ALN_FX) f.t += dt;
    ALN_FX = ALN_FX.filter(f => f.t < f.life);
  };
  const _rd = runeDraw;
  runeDraw = function () {
    _rd();
    if (state === 'play') try { alnEscDraw(); } catch (err) { }
    if (!ALN_FX.length || state !== 'play') return;
    for (const f of ALN_FX) { try { f.k === 'mega' ? alnDrawMega(f) : f.k === 'zap' ? alnDrawZap(f) : alnDrawBeam(f); } catch (err) { } }
  };
  const _sr = startRun; startRun = function () { ALN_FX = []; ALN_ESC.on = false; alnMegaT = -99; const r_ = _sr.apply(this, arguments); if (p) p.alnCh = 0; return r_; };
}
function alnBeamCone(x, top, bot, w0, w1, a, core) {
  const gr = ctx.createLinearGradient(0, top, 0, bot); gr.addColorStop(0, `rgba(${ALN_RGB},${0.85 * a})`); gr.addColorStop(1, `rgba(${ALN_RGB},${0.3 * a})`);
  ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x - w0, top); ctx.lineTo(x + w0, top); ctx.lineTo(x + w1, bot); ctx.lineTo(x - w1, bot); ctx.closePath(); ctx.fill();
  if (core) { ctx.fillStyle = `rgba(235,255,248,${0.75 * a})`; ctx.fillRect(x - core / 2, top, core, bot - top); }
}
function alnDrawBeam(f) { // Treffer: Mini-Untertasse + Traktorstrahl
  const k = f.t / f.life, inK = clamp(f.t / 0.14, 0, 1), out = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1, a = inK * out;
  const uy = f.y - 120 + (1 - inK) * -30;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  alnBeamCone(f.x, uy + 4, f.y + 8, 7, 26, a, 3);
  for (let i = 0; i < 3; i++) { const q = (k * 2.2 + i / 3) % 1, yy = f.y + 6 - q * (f.y - uy), w = 26 - q * 18; ctx.strokeStyle = `rgba(220,255,240,${(1 - q) * 0.7 * a})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(f.x, yy, w, w * 0.25, 0, 0, TAU); ctx.stroke(); }
  // Bodenring + Glyphen
  const rr_ = 18 + k * 42; ctx.strokeStyle = `rgba(${ALN_RGB},${(1 - k) * 0.9})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(f.x, f.y + 8, rr_, rr_ * 0.4, 0, 0, TAU); ctx.stroke();
  if (!alnFxLow()) { ctx.strokeStyle = `rgba(255,233,160,${a * 0.8})`; ctx.lineWidth = 1.2; for (let i = 0; i < 4; i++) { const an = f.ph + i * TAU / 4 + k * 4; alnGlyph(ctx, i + 1, f.x + Math.cos(an) * 26, f.y + 4 + Math.sin(an) * 11, 0.6); } }
  ctx.drawImage(glowSpr('#ffffff'), f.x - 14, f.y - 14, 28, 28);
  ctx.restore();
  ctx.save(); ctx.globalAlpha = a; alnSaucer(ctx, f.x, uy, 0.42, time + f.ph); ctx.restore();
}
function alnDrawMega(f) { // jeder 6. Treffer: großes Schiff, Riesenstrahl, Schockwelle
  const k = f.t / f.life, inK = clamp(f.t / 0.2, 0, 1), ez = 1 - Math.pow(1 - inK, 3), out = k > 0.72 ? 1 - (k - 0.72) / 0.28 : 1, a = inK * out;
  const uy = f.y - 210 + (1 - ez) * -90;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  // Lichtsäule
  alnBeamCone(f.x, uy + 8, f.y + 14, 20, 74, a, 12 + Math.sin(f.t * 40) * 3);
  ctx.globalAlpha = a; ctx.drawImage(glowSpr(ALN_COL), f.x - 110, f.y - 90, 220, 180); ctx.drawImage(glowSpr('#ffffff'), f.x - 40, f.y - 40, 80, 80); ctx.globalAlpha = 1;
  // aufsteigende Lichtfunken im Strahl
  for (let i = 0; i < (alnFxLow() ? 6 : 14); i++) { const q = (k * 1.6 + i * 0.137) % 1, x = f.x + Math.sin(i * 2.3 + f.t * 5) * (60 - q * 45), y = f.y + 10 - q * (f.y - uy); ctx.fillStyle = `rgba(230,255,245,${(1 - q) * a})`; circ(ctx, x, y, 2.4 - q); }
  // drei Schockwellen am Boden
  for (let i = 0; i < 3; i++) { const q = clamp((f.t - 0.15 - i * 0.12) / 0.6, 0, 1); if (q <= 0 || q >= 1) continue; const r = 20 + q * 120; ctx.strokeStyle = i === 1 ? `rgba(255,233,160,${1 - q})` : `rgba(${ALN_RGB},${1 - q})`; ctx.lineWidth = 6 * (1 - q) + 1; ctx.beginPath(); ctx.ellipse(f.x, f.y + 10, r, r * 0.42, 0, 0, TAU); ctx.stroke(); }
  // Glyphenkreis dreht sich
  ctx.strokeStyle = `rgba(${ALN_RGB},${a})`; ctx.lineWidth = 1.6; for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + f.t * 3; alnGlyph(ctx, i, f.x + Math.cos(an) * 84, f.y + 10 + Math.sin(an) * 34, 0.9); }
  ctx.restore();
  // Blitzschlag-Flash zu Beginn
  if (f.t < 0.12) { ctx.save(); ctx.globalAlpha = (0.12 - f.t) / 0.12 * 0.16; ctx.fillStyle = '#d8fff0'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  ctx.save(); ctx.globalAlpha = a; alnSaucer(ctx, f.x, uy, 1.05, time); ctx.restore();
  if (f.t > 0.2 && f.t < 0.75) hudText('STERNENSTRAHL!', f.x, uy - 34, '900 14px system-ui, sans-serif', '#d8fff0', 'center');
}
