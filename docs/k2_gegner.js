'use strict';
/* =====================================================================
   Kapitel 2 – neue Gegner (je Region vier)
   ===================================================================== */
Object.assign(EN, {
  krabbe:         { name: 'Scherenkrebs',    r: 15, hp: 80,  dmg: 50, speed: 72,  xp: 16, gold: 6 },
  qualle:         { name: 'Glimmqualle',     r: 14, hp: 62,  dmg: 46, speed: 42,  xp: 15, gold: 6, fly: true },
  aal:            { name: 'Lauer-Aal',       r: 13, hp: 72,  dmg: 56, speed: 80,  xp: 16, gold: 6 },
  kugelfisch:     { name: 'Stachelkugler',   r: 15, hp: 92,  dmg: 50, speed: 46,  xp: 17, gold: 7, fly: true },
  eber:           { name: 'Wildkeiler',      r: 17, hp: 112, dmg: 60, speed: 68,  xp: 18, gold: 7 },
  kraehe:         { name: 'Ratskrähe',       r: 12, hp: 46,  dmg: 45, speed: 130, xp: 14, gold: 5, fly: true },
  spielstein:     { name: 'Goldener Spielstein', r: 16, hp: 125, dmg: 55, speed: 0, xp: 18, gold: 8 },
  halmling:       { name: 'Halmling',        r: 12, hp: 56,  dmg: 46, speed: 88,  xp: 14, gold: 5 },
  moosling:       { name: 'Moosling',        r: 16, hp: 92,  dmg: 50, speed: 52,  xp: 16, gold: 6 },
  irrlicht:       { name: 'Irrlicht',        r: 11, hp: 52,  dmg: 50, speed: 70,  xp: 15, gold: 6, fly: true },
  rindenwicht:    { name: 'Rindenwicht',     r: 13, hp: 66,  dmg: 50, speed: 66,  xp: 15, gold: 6 },
  dornhirsch:     { name: 'Dornhirsch',      r: 20, hp: 155, dmg: 66, speed: 76,  xp: 22, gold: 9 },
  sonnenwaechter: { name: 'Sonnenwächter',   r: 17, hp: 145, dmg: 60, speed: 50,  xp: 20, gold: 8 },
  lichtfalter:    { name: 'Lichtfalter',     r: 12, hp: 50,  dmg: 50, speed: 100, xp: 14, gold: 6, fly: true },
  wolkenwidder:   { name: 'Wolkenwidder',    r: 18, hp: 122, dmg: 66, speed: 70,  xp: 19, gold: 8 },
  hornblaeser:    { name: 'Hornbläser',      r: 15, hp: 92,  dmg: 56, speed: 54,  xp: 17, gold: 7 },
});
const k2Fr = (x, y, r) => x > R.x + r + 10 && x < R.x + R.w - r - 10 && y > R.y + r + 20 && y < R.y + R.h - r - 10 && !blockedAt(x, y, r, true);
function k2Charge(e, dt, sm, spd, len, onEnd) { // gemeinsamer Sturmangriff
  if (e.state === 'aim') { if (e.t > 0.15) e.ang = angTo(e, p); if (e.t <= 0) { e.state = 'rush'; e.t = len; sfx('zap'); } return true; }
  if (e.state === 'rush') {
    const m = mv(e, Math.cos(e.ang) * spd * sm * dt, Math.sin(e.ang) * spd * sm * dt);
    if (Math.random() < dt * 20) spark(e.x, e.y + e.r * 0.6, '#c8b090', 1, 40, 2, 0.3);
    if (e.t <= 0 || m < spd * dt * 0.3) { e.state = m < spd * dt * 0.3 ? 'dizzy' : 'idle'; e.t = m < spd * dt * 0.3 ? 0.9 : rand(1.4, 2.2); if (onEnd) onEnd(); shake = Math.max(shake, 2); }
    return true;
  }
  if (e.state === 'dizzy') { if (e.t <= 0) { e.state = 'idle'; e.t = rand(0.8, 1.4); } return true; }
  return false;
}

/* ---------- Ægirs Grund ---------- */
AI.krabbe = function (e, dt, sm) {
  e.t -= dt;
  if (e.state === 'snap') { if (e.t <= 0) { e.state = 'idle'; e.t = rand(1.6, 2.4); } return; }
  const d = dist(e, p), a = angTo(e, p), side = a + (e.seed > 50 ? 1 : -1) * Math.PI / 2, k = d > 140 ? 0.7 : 0.15;
  const m = mv(e, (Math.cos(side) * 0.85 + Math.cos(a) * k) * e.speed * sm * dt, (Math.sin(side) * 0.85 + Math.sin(a) * k) * e.speed * sm * dt);
  if (m < e.speed * dt * 0.2 || Math.random() < dt * 0.4) e.seed = 100 - e.seed;
  if (e.t <= 0) {
    if (d < 95) { e.state = 'snap'; e.t = 0.6; addHz({ type: 'circle', x: e.x + Math.cos(a) * 30, y: e.y + Math.sin(a) * 30, r: 46, t: 0.55, dmg: e.dmg, rgb: '255,140,110' }); }
    else { for (const o of [-0.18, 0.18]) ebq(e, a + o, 170, 7, 'bubble', 0.9, 4); sfx('shoot'); e.t = rand(1.8, 2.6); }
  }
};
AI.qualle = function (e, dt, sm) {
  e.t -= dt;
  const a = angTo(e, p) + Math.sin(time * 1.3 + e.seed) * 0.8, pul = 0.6 + Math.max(0, Math.sin(time * 3 + e.seed)) * 0.8;
  mv(e, Math.cos(a) * e.speed * pul * sm * dt, Math.sin(a) * e.speed * pul * sm * dt);
  if (e.t <= 0) { addHz({ type: 'circle', x: e.x, y: e.y, r: 70, t: 0.85, dmg: e.dmg, rgb: '150,240,255' }); e.zap = 0.85; e.t = rand(2.8, 3.6); }
  if (e.zap > 0) e.zap -= dt;
};
AI.aal = function (e, dt, sm) {
  e.t -= dt;
  if (e.state === 'aim') { e.ang = e.t > 0.2 ? angTo(e, p) : e.ang; if (e.t <= 0) { e.state = 'dash'; e.t = 0.42; sfx('zap'); } return; }
  if (e.state === 'dash') {
    const m = mv(e, Math.cos(e.ang) * 540 * sm * dt, Math.sin(e.ang) * 540 * sm * dt);
    e.bt = (e.bt || 0) - dt; if (e.bt <= 0) { e.bt = 0.07; ebq(e, e.ang + Math.PI + rand(-0.5, 0.5), 50, 5, 'bubble', 0.6, 2); }
    if (e.t <= 0 || m < 540 * dt * 0.3) { e.state = 'idle'; e.t = rand(1.8, 2.6); }
    return;
  }
  const a = angTo(e, p) + Math.sin(time * 4 + e.seed) * 0.9; mv(e, Math.cos(a) * e.speed * sm * dt, Math.sin(a) * e.speed * sm * dt);
  if (e.t <= 0 && dist(e, p) < 330) { e.state = 'aim'; e.t = 0.7; e.ang = angTo(e, p); addHz({ type: 'beam', x: e.x, y: e.y, a: e.ang, w: 22, t: 0.6, dmg: 0, rgb: '150,240,255', warn: true }); }
};
AI.kugelfisch = function (e, dt, sm) {
  e.t -= dt; e.inf = e.inf || 0;
  if (e.state === 'puff') { e.inf = Math.min(1, e.inf + dt * 1.6); if (e.t <= 0) { const n = 12, o = rand(0, TAU); for (let i = 0; i < n; i++) ebq(e, o + i * TAU / n, 160, 6, 'thorn', 0.8, 3); sfx('shoot'); e.state = 'idle'; e.t = rand(2.4, 3.2); } return; }
  e.inf = Math.max(0, e.inf - dt * 0.8);
  const a = angTo(e, p) + Math.sin(time + e.seed) * 0.6; mv(e, Math.cos(a) * e.speed * sm * dt, Math.sin(a) * e.speed * sm * dt);
  if (e.t <= 0 && dist(e, p) < 170) { e.state = 'puff'; e.t = 0.7; }
};
/* ---------- Iðavöllr ---------- */
AI.eber = function (e, dt, sm) {
  e.t -= dt; if (k2Charge(e, dt, sm, 470, 0.7)) return;
  const a = angTo(e, p); mv(e, Math.cos(a) * e.speed * 0.6 * sm * dt, Math.sin(a) * e.speed * 0.6 * sm * dt);
  if (e.t <= 0) { e.state = 'aim'; e.t = 0.75; e.ang = a; addHz({ type: 'beam', x: e.x, y: e.y, a, w: 30, t: 0.7, dmg: 0, rgb: '255,210,140', warn: true }); }
};
AI.kraehe = function (e, dt, sm) {
  e.t -= dt;
  if (e.state === 'aim') { if (e.t > 0.15) e.ang = angTo(e, p); if (e.t <= 0) { e.state = 'dive'; e.t = 0.38; } return; }
  if (e.state === 'dive') { mv(e, Math.cos(e.ang) * 560 * sm * dt, Math.sin(e.ang) * 560 * sm * dt); if (e.t <= 0) { e.state = 'idle'; e.t = rand(1.6, 2.6); ebq(e, angTo(e, p), 180, 6, 'feather', 0.8, 3); } return; }
  const d = dist(e, p), a = angTo(e, p), tang = a + (e.seed > 50 ? 1 : -1) * Math.PI / 2, rad = clamp((d - 150) / 100, -1, 1);
  const vx = Math.cos(tang) + Math.cos(a) * rad, vy = Math.sin(tang) + Math.sin(a) * rad, n = Math.hypot(vx, vy) || 1;
  mv(e, vx / n * e.speed * sm * dt, vy / n * e.speed * sm * dt);
  if (e.t <= 0) { e.state = 'aim'; e.t = 0.5; }
};
AI.spielstein = function (e, dt, sm) { // zieht wie ein Turm: nur gerade, dann schießt er in vier Richtungen
  e.t -= dt;
  if (e.state === 'slide') {
    const m = mv(e, e.dx * 300 * sm * dt, e.dy * 300 * sm * dt); e.left -= 300 * dt;
    if (e.left <= 0 || m < 300 * dt * 0.3) { e.state = 'idle'; e.t = 0.9; shake = Math.max(shake, 1.5); spark(e.x, e.y + 12, '#ffe08a', 6, 90, 2, 0.3);
      const o = e.n++ % 2 ? Math.PI / 4 : 0; for (let i = 0; i < 4; i++) ebq(e, o + i * Math.PI / 2, 190, 8, 'tafl', 0.9, 4); sfx('shoot'); }
    return;
  }
  if (e.t <= 0) {
    const dx = p.x - e.x, dy = p.y - e.y, hor = Math.abs(dx) > Math.abs(dy) ? Math.random() < 0.7 : Math.random() < 0.3;
    e.dx = hor ? Math.sign(dx) || 1 : 0; e.dy = hor ? 0 : Math.sign(dy) || 1; e.left = clamp(Math.abs(hor ? dx : dy), 60, 220); e.state = 'slide';
  }
};
AI.halmling = function (e, dt, sm) {
  e.t -= dt; e.hide = e.hide === undefined ? 1 : e.hide;
  if (e.state === 'pop') { e.hide = Math.max(0, e.hide - dt * 5); if (e.t <= 0) { const a = angTo(e, p); for (const o of [-0.28, 0, 0.28]) ebq(e, a + o, 200, 5, 'seed', 0.85, 3); sfx('shoot'); e.state = 'idle'; e.t = rand(1.6, 2.4); } return; }
  e.hide = Math.min(1, e.hide + dt * 2);
  keepDist(e, dt, sm, 120, 230, 1);
  if (e.t <= 0) { e.state = 'pop'; e.t = 0.45; }
};
/* ---------- Hoddmímis Holt ---------- */
AI.moosling = function (e, dt, sm) {
  e.t -= dt; const a = angTo(e, p); mv(e, Math.cos(a) * e.speed * sm * dt, Math.sin(a) * e.speed * sm * dt);
  if (e.t <= 0 && !e.small) { const o = rand(0, TAU); for (let i = 0; i < 6; i++) ebq(e, o + i * TAU / 6, 120, 6, 'spore', 0.7, 3); e.t = rand(2.6, 3.4); }
  if (e.t <= 0) e.t = 3;
};
AI.irrlicht = function (e, dt, sm) {
  e.t -= dt;
  if (e.state === 'blink') { e.fa = clamp(e.t / 0.3, 0, 1); if (e.t <= 0) { for (let k = 0; k < 12; k++) { const a = rand(0, TAU), d = rand(110, 180), x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; if (k2Fr(x, y, e.r)) { e.x = x; e.y = y; break; } } e.state = 'back'; e.t = 0.3; } return; }
  if (e.state === 'back') { e.fa = 1 - clamp(e.t / 0.3, 0, 1); if (e.t <= 0) { e.fa = 1; const o = rand(0, TAU); for (let i = 0; i < 6; i++) ebq(e, o + i * TAU / 6, 110, 7, 'wisp', 0.9, 4.5); e.state = 'idle'; e.t = rand(2.2, 3); } return; }
  keepDist(e, dt, sm, 140, 240, 0.8);
  if (e.t <= 0) { e.state = 'blink'; e.t = 0.3; }
};
AI.rindenwicht = function (e, dt, sm) {
  e.t -= dt; keepDist(e, dt, sm, 160, 260, 0.7);
  if (e.t <= 0) { const a = angTo(e, p), d = dist(e, p), b = ebq(e, a, 200, 9, 'acorn', 1, clamp(d / 200, 0.4, 2)); b.split = 4; sfx('shoot'); e.t = rand(2, 2.8); e.throwT = 0.3; }
  if (e.throwT > 0) e.throwT -= dt;
};
AI.dornhirsch = function (e, dt, sm) {
  e.t -= dt;
  if (k2Charge(e, dt, sm, 500, 0.65, () => { const a = e.ang; for (let i = -2; i <= 2; i++) ebq(e, a + Math.PI + i * 0.35, 150, 6, 'thorn', 0.8, 3); })) return;
  keepDist(e, dt, sm, 150, 260, 0.6);
  if (e.t <= 0) { e.state = 'aim'; e.t = 0.8; e.ang = angTo(e, p); addHz({ type: 'beam', x: e.x, y: e.y, a: e.ang, w: 34, t: 0.75, dmg: 0, rgb: '200,230,120', warn: true }); }
};
/* ---------- Gimlé ---------- */
AI.sonnenwaechter = function (e, dt, sm) { // Schild oben = wenig Schaden; dann Schildschlag
  e.t -= dt;
  if (e.state === 'strike') { if (e.t <= 0) { e.state = 'guard'; e.t = rand(2.2, 2.8); } return; }
  e.state = 'guard'; const a = angTo(e, p); mv(e, Math.cos(a) * e.speed * sm * dt, Math.sin(a) * e.speed * sm * dt);
  if (e.t <= 0) { e.state = 'strike'; e.t = 1.1; addHz({ type: 'circle', x: e.x + Math.cos(a) * 26, y: e.y + Math.sin(a) * 26, r: 62, t: 0.75, dmg: e.dmg * 1.2, rgb: '255,230,140' }); for (const o of [-0.4, 0, 0.4]) ebq(e, a + o, 160, 7, 'sun', 0.8, 3); }
};
AI.lichtfalter = function (e, dt, sm) {
  e.t -= dt; const a = angTo(e, p) + Math.sin(time * 3 + e.seed) * 1.3;
  mv(e, Math.cos(a) * e.speed * sm * dt, Math.sin(a) * e.speed * sm * dt);
  e.dust = (e.dust || 0) - dt; if (e.dust <= 0) { e.dust = 1.1; addHz({ type: 'circle', x: e.x, y: e.y, r: 26, t: 1.0, dmg: e.dmg * 0.8, rgb: '255,240,170' }); }
  if (e.t <= 0) { ebq(e, angTo(e, p), 210, 6, 'sun', 0.8, 3); e.t = rand(1.6, 2.4); }
};
AI.wolkenwidder = function (e, dt, sm) {
  e.t -= dt;
  if (k2Charge(e, dt, sm, 480, 0.7, () => { const o = rand(0, TAU); for (let i = 0; i < 8; i++) ebq(e, o + i * TAU / 8, 150, 9, 'gust', 0.8, 2.5); })) return;
  const a = angTo(e, p); mv(e, Math.cos(a) * e.speed * 0.6 * sm * dt, Math.sin(a) * e.speed * 0.6 * sm * dt);
  if (e.t <= 0) { e.state = 'aim'; e.t = 0.8; e.ang = a; addHz({ type: 'beam', x: e.x, y: e.y, a, w: 34, t: 0.75, dmg: 0, rgb: '230,240,255', warn: true }); }
};
AI.hornblaeser = function (e, dt, sm) {
  e.t -= dt; if (e.blow > 0) e.blow -= dt;
  keepDist(e, dt, sm, 200, 300, 0.6);
  if (e.t <= 0) { const a = angTo(e, p); addHz({ type: 'wave', x: e.x, y: e.y, r: e.r, spd: 210, w: 16, t: 0.05, dmg: e.dmg, rgb: '255,220,140', gap: a + Math.PI + rand(-0.6, 0.6), gw: 1.1 }); e.blow = 0.6; sfx('alarm'); e.t = rand(3, 3.8); }
};

/* Moosling teilt sich, Sonnenwächter blockt mit dem Schild */
{
  const _ke = killEnemy;
  killEnemy = function (e) {
    const r = _ke.apply(this, arguments);
    if (e.type === 'moosling' && !e.small && !e.boss) for (let i = 0; i < 2; i++) { const s = spawnEnemy('moosling', e.x + rand(-14, 14), e.y + rand(-10, 10), 0.15); s.small = true; s.sc = 0.62; s.r *= 0.62; s.maxHp = s.hp = s.maxHp * 0.3; s.xp *= 0.3; s.gold *= 0.3; s.speed *= 1.35; s.t = rand(0.5, 1); }
    return r;
  };
  const _de = damageEnemy;
  damageEnemy = function (e, d, crit, silent) {
    if (e && e.type === 'sonnenwaechter' && e.state === 'guard' && !e.boss) { d *= 0.45; if (Math.random() < 0.25) spark(e.x, e.y - 6, '#ffe9a0', 3, 90, 2, 0.2); }
    return _de.call(this, e, d, crit, silent);
  };
}

/* ---------- Geschosse ---------- */
{
  const COL = { bubble: '#aef0ff', pearl: '#fff0f8', seed: '#c8a050', thorn: '#a8c860', sun: '#ffe08a', tafl: '#ffd040', acorn: '#a06a2a', spore: '#c8ff7a', wisp: '#d8ff9a', shadow: '#b070ff' };
  const _bc = bulletCol; bulletCol = function (k) { return COL[k] || _bc(k); };
  const _de = drawEBullet;
  drawEBullet = function (b) {
    const k = b.kind; if (!COL[k]) return _de(b);
    ctx.save(); ctx.translate(b.x, b.y); const r = b.r, va = Math.atan2(b.vy, b.vx);
    if (k === 'bubble' || k === 'pearl') {
      ctx.fillStyle = k === 'pearl' ? 'rgba(255,230,245,.35)' : 'rgba(160,240,255,.25)'; circ(ctx, 0, 0, r + 3);
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r); g.addColorStop(0, '#ffffff'); g.addColorStop(1, k === 'pearl' ? '#e8c8e0' : 'rgba(120,220,255,.6)');
      ctx.fillStyle = g; circ(ctx, 0, 0, r); ctx.strokeStyle = k === 'pearl' ? '#a07090' : '#e8ffff'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
      ctx.fillStyle = '#fff'; circ(ctx, -r * 0.35, -r * 0.35, r * 0.25);
    } else if (k === 'seed' || k === 'acorn') {
      ctx.rotate(va + (k === 'acorn' ? time * 8 : 0)); ctx.fillStyle = 'rgba(0,0,0,.25)'; ell(ctx, 1, r * 0.6, r, r * 0.4);
      ctx.fillStyle = k === 'acorn' ? '#b8803a' : '#d8b060'; ell(ctx, 0, 0, r * 1.25, r * 0.85); ctx.strokeStyle = OL; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.25, r * 0.85, 0, 0, TAU); ctx.stroke();
      if (k === 'acorn') { ctx.fillStyle = '#6a4a2a'; ctx.beginPath(); ctx.ellipse(-r * 0.6, 0, r * 0.7, r * 0.95, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
      else { ctx.strokeStyle = 'rgba(120,80,20,.7)'; ln(ctx, -r, 0, r, 0); }
    } else if (k === 'thorn') {
      ctx.rotate(va); ctx.fillStyle = 'rgba(160,200,90,.3)'; ell(ctx, -r, 0, r * 1.6, r * 0.7);
      ctx.beginPath(); ctx.moveTo(r * 1.5, 0); ctx.lineTo(-r, -r * 0.55); ctx.lineTo(-r * 0.6, 0); ctx.lineTo(-r, r * 0.55); ctx.closePath(); ctx.lineWidth = 1; fs(ctx, '#a8c860', OL);
    } else if (k === 'sun') {
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,220,120,.35)'; circ(ctx, 0, 0, r + 5); ctx.rotate(time * 6);
      ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16, q = i % 2 ? r * 0.55 : r * 1.15; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff'; circ(ctx, 0, 0, r * 0.4);
    } else if (k === 'tafl') {
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ell(ctx, 0, r * 0.7, r, r * 0.35); ctx.rotate(time * 5);
      ctx.fillStyle = '#ffd040'; circ(ctx, 0, 0, r); ctx.strokeStyle = '#6a4a08'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
      ctx.strokeStyle = '#fff4b0'; ctx.lineWidth = 1.2; ln(ctx, -r * 0.5, 0, r * 0.5, 0); ln(ctx, 0, -r * 0.5, 0, r * 0.5);
    } else if (k === 'shadow') { // Níðhöggrs Schattenfeuer
      ctx.rotate(va); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(150,80,255,.28)'; ell(ctx, -r * 0.8, 0, r * 2.2, r * 1.1);
      ctx.fillStyle = 'rgba(190,120,255,.85)'; ctx.beginPath(); ctx.moveTo(r * 1.2, 0); ctx.quadraticCurveTo(0, -r * 1.1, -r * 2, Math.sin(time * 20 + b.x) * r * 0.4); ctx.quadraticCurveTo(0, r * 1.1, r * 1.2, 0); ctx.fill();
      ctx.fillStyle = '#f0e0ff'; circ(ctx, r * 0.3, 0, r * 0.45);
    } else { // spore / wisp
      ctx.globalCompositeOperation = 'lighter'; const c = k === 'wisp' ? '216,255,154' : '200,255,122';
      ctx.fillStyle = `rgba(${c},.3)`; circ(ctx, 0, 0, r + 4 + Math.sin(time * 9) * 1.5); ctx.fillStyle = `rgba(${c},.9)`; circ(ctx, 0, 0, r * 0.7); ctx.fillStyle = '#ffffff'; circ(ctx, 0, 0, r * 0.3);
    }
    ctx.restore();
  };
}

/* ---------- Zeichnungen (8.2: mehr Details, Schattierung, Glanz) ---------- */
const k2Lg = (x0, y0, x1, y1, ...cs) => { const gr = ctx.createLinearGradient(x0, y0, x1, y1); cs.forEach((c, i) => gr.addColorStop(i / (cs.length - 1), c)); return gr; };
// Kugel-Verlauf: Licht kommt von oben links
const k2Rg = (x, y, r, ...cs) => { const gr = ctx.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.08, x, y, r * 1.08); cs.forEach((c, i) => gr.addColorStop(i / (cs.length - 1), c)); return gr; };
function k2Eye(x, y, r, iris, look) {
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 0.9; ctx.stroke();
  const lx = x + (look || 0) * r * 0.3; ctx.fillStyle = iris || '#3a2a1a'; circ(ctx, lx, y + r * 0.08, r * 0.62);
  ctx.fillStyle = '#080808'; circ(ctx, lx, y + r * 0.08, r * 0.32); ctx.fillStyle = '#fff'; circ(ctx, lx - r * 0.26, y - r * 0.22, r * 0.24);
}
function k2Brow(x, y, w, s) { ctx.strokeStyle = OL; ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ln(ctx, x - w * s, y - w * 0.55, x + w * s * 0.6, y); }
function k2Eyes(x, y, s, col, look) { for (const dx of [-s, s]) k2Eye(x + dx, y, 2.7, col || '#2a2a2a', look || 0.4); }
function k2Shine(x, y, rx, ry, a, rot) { ctx.fillStyle = `rgba(255,255,255,${a || 0.45})`; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || -0.5, 0, TAU); ctx.fill(); }
function k2Legs(pts, w, col) { for (const [lw, c] of [[w + 1.6, OL], [w, col]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); for (const q of pts) { ctx.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); } ctx.stroke(); } ctx.lineWidth = 1.6; }

XDRAW.krabbe = (e, fl) => {
  const F = c => fl ? '#fff' : c, T = time * 10 + e.seed, snap = e.state === 'snap';
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ell(ctx, 0, 14, 18, 5);
  const L = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const lx = s * (8 + i * 3), k = Math.sin(T + i * 2 + s) * 2; L.push([s * 6, 4 + i * 2, lx + s * 6, 6 + i * 2 + k, lx + s * 8, 13 + k]); }
  k2Legs(L, 2.2, F('#c84a32'));
  ctx.beginPath(); ctx.ellipse(0, 2, 14, 10, 0, 0, TAU); fs(ctx, F(k2Rg(0, 2, 14, '#ffb08a', '#f0603e', '#a8301e')), OL);
  // Panzerrillen und Punkte
  ctx.strokeStyle = 'rgba(120,25,10,.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 8, 10, -2.6, -0.54); ctx.moveTo(-8, 7); ctx.arc(0, 12, 8, -2.6, -0.54); ctx.stroke();
  ctx.fillStyle = 'rgba(255,220,190,.55)'; for (const [x, y] of [[-7, 0], [6, -1], [-2, 4], [3, 6], [9, 4]]) circ(ctx, x, y, 1);
  k2Shine(-5, -3, 5, 2.4, 0.5);
  ctx.strokeStyle = OL; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-3, 8); ctx.quadraticCurveTo(0, 6, 3, 8); ctx.stroke();
  for (const s of [-1, 1]) { const op = snap ? 0.9 : 0.25 + Math.sin(T * 0.5) * 0.15; ctx.save(); ctx.translate(s * 15, -3); ctx.rotate(s * -0.5);
    ctx.beginPath(); ctx.ellipse(0, 0, 7.5, 5.5, 0, 0, TAU); fs(ctx, F(k2Rg(0, 0, 7.5, '#ffa080', '#e85a3a', '#a83020')), OL);
    ctx.beginPath(); ctx.moveTo(2, -1); ctx.lineTo(9, -5 - op * 4); ctx.lineTo(6, 0); ctx.closePath(); fs(ctx, F('#ff9a7a'), OL);
    ctx.fillStyle = '#fff0e0'; for (const k of [0.3, 0.6]) circ(ctx, 2 + 7 * k, -1 - (4 + op * 4) * k, 0.6);
    k2Shine(-2, -2, 2.6, 1.2, 0.45); ctx.restore(); }
  ctx.strokeStyle = OL; ctx.lineWidth = 1.6; ln(ctx, -4, -6, -5, -11); ln(ctx, 4, -6, 5, -11);
  k2Eye(-5, -13, 3, '#2a1a10', 0); k2Eye(5, -13, 3, '#2a1a10', 0); k2Brow(-5, -16.5, 3, 1); k2Brow(5, -16.5, 3, -1);
};
XDRAW.qualle = (e, fl) => {
  const F = c => fl ? '#fff' : c, T = time * 3 + e.seed, pu = 1 + Math.sin(T) * 0.08, z = e.zap > 0;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(150,240,255,${z ? 0.4 : 0.15})`; circ(ctx, 0, -2, 22); ctx.restore();
  ctx.lineCap = 'round';
  for (const [lw, c] of [[3, 'rgba(120,200,255,.25)'], [1.3, F('rgba(200,245,255,.9)')]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i < 6; i++) { const x = -9 + i * 3.6; ctx.moveTo(x, 2); for (let k = 1; k <= 5; k++) ctx.lineTo(x + Math.sin(T * 1.5 + i + k) * 2.5, 2 + k * 4); } ctx.stroke(); }
  ctx.strokeStyle = F('rgba(255,170,220,.85)'); ctx.lineWidth = 2.2; ctx.beginPath(); for (const x of [-3, 3]) { ctx.moveTo(x, 2); for (let k = 1; k <= 4; k++) ctx.lineTo(x + Math.sin(T * 1.2 + k + x) * 3, 2 + k * 3.5); } ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -2, 13 * pu, 11 / pu, 0, Math.PI, 0); ctx.quadraticCurveTo(0, 6, -13 * pu, -2); fs(ctx, F(k2Rg(0, -4, 13, 'rgba(230,250,255,.9)', 'rgba(140,220,255,.75)', 'rgba(90,150,230,.8)')), 'rgba(40,90,130,.9)');
  // Rüschen am Rand
  ctx.fillStyle = F('rgba(180,235,255,.9)'); ctx.beginPath(); for (let i = 0; i < 7; i++) { const x = (-12 + i * 4) * pu; ctx.moveTo(x + 2, -1); ctx.arc(x, -1, 2, 0, Math.PI); } ctx.fill();
  // innere Organe
  ctx.strokeStyle = 'rgba(255,150,210,.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < 4; i++) { const a = -2.6 + i * 0.55; ctx.moveTo(0, -3); ctx.quadraticCurveTo(Math.cos(a) * 9, Math.sin(a) * 8 - 3, Math.cos(a + 0.3) * 4, Math.sin(a + 0.3) * 4 - 3); } ctx.stroke();
  ctx.fillStyle = z ? '#ffffff' : 'rgba(220,255,255,.95)'; circ(ctx, 0, -6, 2.6);
  for (const [x, y] of [[-8, -6], [7, -7], [-3, -11]]) { ctx.fillStyle = 'rgba(255,255,255,.7)'; circ(ctx, x, y, 0.9); }
  k2Shine(-5, -8, 4.5, 2.2, 0.6);
  k2Eye(-4, -2, 1.9, '#1a3a5a', 0); k2Eye(4, -2, 1.9, '#1a3a5a', 0);
  if (z) { ctx.strokeStyle = '#e8ffff'; ctx.lineWidth = 1.2; for (let i = 0; i < 3; i++) { const a = T * 4 + i * 2; ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(Math.cos(a) * 10, Math.sin(a) * 10 - 3); ctx.lineTo(Math.cos(a + 0.3) * 18, Math.sin(a + 0.3) * 18 - 3); ctx.stroke(); } }
};
XDRAW.aal = (e, fl) => {
  const F = c => fl ? '#fff' : c, T = time * 8 + e.seed, a = e.state === 'dash' || e.state === 'aim' ? e.ang : angTo(e, p);
  ctx.rotate(a); ctx.fillStyle = 'rgba(0,0,0,.2)'; ell(ctx, -6, 10, 18, 4);
  ctx.lineCap = 'round'; const Y = i => Math.sin(T - i * 0.8) * (1 + i * 0.5);
  for (const [w, c] of [[11.5, OL], [9, '#2e5a4c'], [5.5, '#4a8a72'], [2.4, '#a8e0c8']]) { ctx.strokeStyle = fl ? '#fff' : c; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= 8; i++) { const x = 12 - i * 4.4, y = Y(i) - (w < 3 ? 1.5 : 0); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  // Leuchtpunkte entlang des Körpers
  ctx.fillStyle = fl ? '#fff' : '#c8ffe0'; for (let i = 1; i < 8; i += 1.5) circ(ctx, 12 - i * 4.4, Y(i) + 2.4, 0.9);
  ctx.beginPath(); ctx.moveTo(-10, Y(5) - 4); ctx.quadraticCurveTo(-4, -12, 6, -4); ctx.lineTo(-2, -3); ctx.closePath(); fs(ctx, F(k2Lg(0, -10, 0, -3, '#8ad0b0', '#3a7a62')), OL);
  ctx.strokeStyle = 'rgba(20,60,40,.6)'; ctx.lineWidth = 0.8; ln(ctx, -4, -4, -3, -8); ln(ctx, 1, -4, 1, -7);
  ctx.beginPath(); ctx.moveTo(-36, Y(8)); ctx.lineTo(-42, Y(8) - 5); ctx.lineTo(-41, Y(8) + 5); ctx.closePath(); fs(ctx, F('#4a8a72'), OL);
  ctx.beginPath(); ctx.ellipse(13, -0.5, 6.5, 5, 0, 0, TAU); fs(ctx, F(k2Rg(13, -0.5, 6.5, '#8ad0b0', '#3a7a62', '#24483c')), OL);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(15, 2); ctx.lineTo(16, 4); ctx.lineTo(17, 2); ctx.moveTo(17.5, 1.8); ctx.lineTo(18.4, 3.6); ctx.lineTo(19.2, 1.5); ctx.fill();
  ctx.strokeStyle = OL; ctx.lineWidth = 1; ln(ctx, 19.5, 1.4, 13, 2);
  ctx.fillStyle = '#ffe070'; circ(ctx, 13.5, -2, 2.4); ctx.fillStyle = '#1a1a1a'; ell(ctx, 14, -2, 0.6, 1.8); ctx.fillStyle = '#fff'; circ(ctx, 12.8, -2.8, 0.6);
  k2Shine(11, -3.5, 2.5, 1, 0.4, 0);
};
XDRAW.kugelfisch = (e, fl) => {
  const F = c => fl ? '#fff' : c, inf = e.inf || 0, r = 10 + inf * 6, T = time * 4 + e.seed;
  ctx.scale(p.x >= e.x ? 1 : -1, 1); ctx.translate(0, Math.sin(T) * 2);
  ctx.fillStyle = F('#e8c860'); ctx.beginPath(); ctx.moveTo(-r + 1, 0); ctx.lineTo(-r - 7, -5 + Math.sin(T * 3) * 2); ctx.quadraticCurveTo(-r - 5, 0, -r - 7, 5 + Math.sin(T * 3) * 2); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 1.2; ctx.stroke();
  // Stacheln als kleine Dreiecke
  const sl = 3 + inf * 4; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + 0.1, c = Math.cos(a), sn = Math.sin(a), c2 = Math.cos(a + 0.12), s2 = Math.sin(a + 0.12), c1 = Math.cos(a - 0.12), s1 = Math.sin(a - 0.12); ctx.moveTo(c1 * r, s1 * r); ctx.lineTo(c * (r + sl), sn * (r + sl)); ctx.lineTo(c2 * r, s2 * r); }
  ctx.fillStyle = F('#f4e4b0'); ctx.fill(); ctx.strokeStyle = F('#8a6a20'); ctx.lineWidth = 0.9; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); fs(ctx, F(k2Rg(0, 0, r, '#fff4b0', '#f0c850', '#b88a28')), OL);
  ctx.fillStyle = 'rgba(255,250,230,.85)'; ctx.beginPath(); ctx.arc(0, 2, r * 0.75, 0.2, Math.PI - 0.2); ctx.fill();
  ctx.fillStyle = 'rgba(130,90,20,.55)'; for (const [x, y, s] of [[-4, -5, 1.5], [1, -7.5, 1.3], [5, -4, 1.1], [-7, -1, 1.1], [-1, -3, 0.9]]) circ(ctx, x * r / 10, y * r / 10, s);
  ctx.beginPath(); ctx.ellipse(-1, 3, 3.5, 2, -0.6 + Math.sin(T * 2) * 0.3, 0, TAU); fs(ctx, F('#f4d070'), OL);
  k2Shine(-r * 0.35, -r * 0.5, r * 0.32, r * 0.15, 0.6);
  k2Eye(r * 0.45, -2.5, 3.4, '#2a5a2a', 0.6);
  ctx.fillStyle = '#c84a3a'; ctx.beginPath(); ctx.ellipse(r * 0.88, 3, 2.2, 1.7, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 0.8; ctx.stroke();
};
XDRAW.eber = (e, fl) => {
  const F = c => fl ? '#fff' : c, T = time * (e.state === 'rush' ? 18 : 7) + e.seed, ang = e.state === 'rush' || e.state === 'aim' ? e.ang : angTo(e, p);
  ctx.scale(Math.cos(ang) >= 0 ? 1 : -1, 1);
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ell(ctx, 0, 14, 19, 5);
  k2Legs([[-9, 6, -9 + Math.sin(T) * 3, 13], [-4, 6, -4 + Math.sin(T + 2) * 3, 13], [6, 6, 6 + Math.sin(T + 1) * 3, 13], [10, 6, 10 + Math.sin(T + 3) * 3, 13]], 2.8, F('#3a2618'));
  ctx.fillStyle = '#1a1008'; for (const [x, k] of [[-9, 0], [-4, 2], [6, 1], [10, 3]]) ctx.fillRect(x + Math.sin(T + k) * 3 - 1.6, 12.5, 3.2, 1.8);
  ctx.beginPath(); ctx.ellipse(0, 0, 16, 10, 0, 0, TAU); fs(ctx, F(k2Rg(0, 0, 16, '#a07a52', '#6a4a2e', '#3a2616')), OL);
  // Fellstriche
  ctx.strokeStyle = 'rgba(40,24,10,.5)'; ctx.lineWidth = 0.9; ctx.beginPath(); for (let i = 0; i < 12; i++) { const x = -12 + (i * 7.3) % 22, y = -5 + (i * 4.1) % 11; ctx.moveTo(x, y); ctx.lineTo(x - 2.5, y + 1.5); } ctx.stroke();
  ctx.fillStyle = 'rgba(230,200,160,.35)'; ell(ctx, 0, 6, 10, 2.6);
  ctx.strokeStyle = F('#2a1a0a'); ctx.lineWidth = 1.7; ctx.beginPath(); for (let i = 0; i < 9; i++) { ctx.moveTo(-12 + i * 3, -8 + Math.abs(i - 4) * 0.3); ctx.lineTo(-14 + i * 3, -14.5 + Math.sin(i * 1.7) * 1.5); } ctx.stroke();
  k2Shine(-5, -5, 6, 2, 0.22);
  ctx.beginPath(); ctx.ellipse(14, 2, 8, 6.5, 0.2, 0, TAU); fs(ctx, F(k2Rg(14, 2, 8, '#94704a', '#5e4028', '#3a2616')), OL);
  ctx.beginPath(); ctx.ellipse(21, 4, 3.4, 3.2, 0, 0, TAU); fs(ctx, F('#d89a7a'), OL); ctx.fillStyle = '#3a2010'; ell(ctx, 21.8, 3, 0.7, 1); ell(ctx, 21.8, 5.2, 0.7, 1);
  ctx.fillStyle = '#fff6e0'; ctx.beginPath(); ctx.moveTo(17.5, 6); ctx.quadraticCurveTo(23, 9, 24, 1); ctx.lineTo(20, 6.8); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 0.8; ctx.stroke();
  const ag = e.state === 'aim' || e.state === 'rush'; if (ag) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,60,30,.5)'; circ(ctx, 15, -1, 3.5); ctx.restore(); }
  ctx.fillStyle = ag ? '#ff3a2a' : '#1a1a1a'; circ(ctx, 15, -1, 1.6); ctx.fillStyle = '#fff'; circ(ctx, 14.5, -1.6, 0.5);
  k2Brow(15, -3.5, 2.6, -1);
  ctx.beginPath(); ctx.moveTo(8.5, -4); ctx.lineTo(9.5, -11); ctx.lineTo(13, -5); ctx.closePath(); fs(ctx, F('#5a3a22'), OL); ctx.fillStyle = '#c88a6a'; ctx.beginPath(); ctx.moveTo(9.8, -5); ctx.lineTo(10.2, -8.5); ctx.lineTo(11.8, -5.4); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,200,.6)'; ctx.lineWidth = 0.8; ln(ctx, -6, -3, -2, 1); ln(ctx, -5, 0, -3, -2.5);
};
XDRAW.kraehe = (e, fl) => {
  const F = c => fl ? '#fff' : c, f = Math.sin(time * 16 + e.seed) * 0.7, dive = e.state === 'dive';
  ctx.scale(p.x >= e.x ? 1 : -1, 1); ctx.fillStyle = 'rgba(0,0,0,.2)'; ell(ctx, 0, 20, 9, 3);
  for (const s of [-1, 1]) { const ty = -4 - f * 10 * s;
    ctx.beginPath(); ctx.moveTo(-2, -2); ctx.quadraticCurveTo(-6, -10 - f * 8 * s, -18, ty); ctx.lineTo(-15, ty + 2.5); ctx.lineTo(-17, ty + 4); ctx.lineTo(-13, ty + 4.5); ctx.lineTo(-14, ty + 6.5); ctx.lineTo(-10, 0); ctx.closePath(); fs(ctx, F(s > 0 ? '#30303e' : '#1c1c26'), OL);
    ctx.strokeStyle = 'rgba(120,140,220,.35)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-4, -2); ctx.quadraticCurveTo(-8, -7 - f * 6 * s, -15, ty + 2); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-9, -1); ctx.lineTo(-17, -5); ctx.lineTo(-15.5, -1); ctx.lineTo(-18, 1); ctx.lineTo(-15, 3.5); ctx.lineTo(-16, 5.5); ctx.closePath(); fs(ctx, F('#1a1a22'), OL);
  ctx.beginPath(); ctx.ellipse(0, 0, 10, 6.5, dive ? 0.3 : 0, 0, TAU); fs(ctx, F(k2Rg(0, 0, 10, '#4a4a64', '#24242e', '#121218')), OL);
  ctx.strokeStyle = 'rgba(140,160,255,.4)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(-1, 3, 6, -2.6, -1.2); ctx.arc(-1, 6, 6, -2.4, -1.0); ctx.stroke();
  ctx.beginPath(); ctx.arc(8, -3, 5.2, 0, TAU); fs(ctx, F(k2Rg(8, -3, 5.2, '#4a4a60', '#2a2a36', '#15151c')), OL);
  ctx.beginPath(); ctx.moveTo(12, -4.5); ctx.lineTo(19, -2); ctx.lineTo(12, -1.8); ctx.closePath(); fs(ctx, F('#5a5a62'), OL); ctx.beginPath(); ctx.moveTo(12, -1.8); ctx.lineTo(18, -1.6); ctx.lineTo(12, 0); ctx.closePath(); fs(ctx, F('#3a3a40'), OL);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,60,40,.45)'; circ(ctx, 9.5, -4.5, 2.8); ctx.restore();
  ctx.fillStyle = '#ffd040'; circ(ctx, 9.5, -4.5, 1.7); ctx.fillStyle = '#000'; circ(ctx, 9.9, -4.5, 0.8); ctx.fillStyle = '#fff'; circ(ctx, 9, -5.1, 0.5);
  k2Brow(9.5, -7, 2.4, -1); k2Shine(5.5, -5.5, 2, 1, 0.3);
  ctx.strokeStyle = '#c8a040'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(1, 5.5, 1.5, 0, TAU); ctx.stroke();
};
XDRAW.spielstein = (e, fl) => {
  const F = c => fl ? '#fff' : c, sl = e.state === 'slide', bob = sl ? 0 : Math.sin(time * 2 + e.seed) * 1;
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ell(ctx, 0, 15, 15, 5);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,220,100,${0.12 + Math.sin(time * 3 + e.seed) * 0.06})`; circ(ctx, 0, -2, 22); ctx.restore();
  ctx.translate(0, bob);
  ctx.beginPath(); ctx.ellipse(0, 11, 13, 5, 0, 0, TAU); fs(ctx, F(k2Lg(-13, 0, 13, 0, '#8a6418', '#ffe070', '#a87a20')), OL);
  ctx.strokeStyle = 'rgba(90,60,10,.6)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.ellipse(0, 10, 11, 3.6, 0, 0, Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-10, 10); ctx.lineTo(-7, -8); ctx.lineTo(7, -8); ctx.lineTo(10, 10); ctx.closePath(); fs(ctx, F(k2Lg(-10, 0, 10, 0, '#9a7418', '#ffe070', '#fff4c0', '#c8a030', '#8a6418')), OL);
  ctx.strokeStyle = 'rgba(120,80,10,.7)'; ctx.lineWidth = 1; ln(ctx, -8.6, 0, 8.6, 0); ln(ctx, -9.4, 5, 9.4, 5);
  ctx.beginPath(); ctx.ellipse(0, -9, 9, 4, 0, 0, TAU); fs(ctx, F(k2Lg(-9, 0, 9, 0, '#c8a030', '#fff0a0', '#c8a030')), OL);
  ctx.beginPath(); ctx.arc(0, -16, 6.4, 0, TAU); fs(ctx, F(k2Rg(0, -16, 6.4, '#fffbe0', '#ffe070', '#b8901e')), OL);
  ctx.beginPath(); ctx.moveTo(-3, -22); ctx.lineTo(-2, -25.5); ctx.lineTo(0, -23); ctx.lineTo(2, -25.5); ctx.lineTo(3, -22); ctx.closePath(); fs(ctx, F('#ffd850'), OL);
  ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.fillRect(-4.6, -6, 1.8, 15); k2Shine(-2.2, -18, 2, 1.1, 0.8);
  ctx.save(); ctx.strokeStyle = '#7a5008'; ctx.lineWidth = 1.1; drawRune(ctx, (e.seed | 0) % 8, 1, 2.5, 0.5); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = sl ? 'rgba(255,80,40,.9)' : 'rgba(255,200,80,.7)'; circ(ctx, -2.2, -16, 1.6); circ(ctx, 2.2, -16, 1.6); ctx.restore();
  ctx.fillStyle = '#3a2a08'; circ(ctx, -2.2, -16, 0.9); circ(ctx, 2.2, -16, 0.9);
  ctx.fillStyle = '#c83a5a'; ctx.beginPath(); ctx.moveTo(0, -5.5); ctx.lineTo(2, -3.5); ctx.lineTo(0, -1.5); ctx.lineTo(-2, -3.5); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 0.7; ctx.stroke(); ctx.fillStyle = '#fff'; circ(ctx, -0.6, -4.2, 0.5);
};
XDRAW.halmling = (e, fl) => {
  const F = c => fl ? '#fff' : c, h = e.hide === undefined ? 1 : e.hide, pop = 1 - h, T = time * 5 + e.seed;
  ctx.strokeStyle = F('#6aaa3a'); ctx.lineWidth = 1.6; for (let i = 0; i < 9; i++) { const x = -10 + i * 2.5; k2Blade(ctx, x, 12, 12 + (i % 3) * 4, F(i % 2 ? '#7aba4a' : '#5a9a2a'), Math.sin(T + i) * 3); }
  ctx.globalAlpha *= 0.35 + pop * 0.65; ctx.translate(0, 6 - pop * 10);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 3, -7); ctx.quadraticCurveTo(s * 9, -18, s * 4, -23 + Math.sin(T) * 2); ctx.quadraticCurveTo(s * 2, -14, s * 1, -8); ctx.closePath(); fs(ctx, F(k2Lg(0, -22, 0, -7, '#e8f890', '#a8d050')), OL);
    ctx.strokeStyle = 'rgba(70,110,20,.6)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(s * 2, -8); ctx.quadraticCurveTo(s * 5, -15, s * 4, -21 + Math.sin(T) * 2); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0, 0, 8.5, 9, 0, 0, TAU); fs(ctx, F(k2Rg(0, 0, 9, '#d8f4a0', '#9acc5a', '#5a8a2a')), OL);
  ctx.strokeStyle = 'rgba(60,100,20,.35)'; ctx.lineWidth = 0.8; ctx.beginPath(); for (const x of [-5, 5]) { ctx.moveTo(x, 4); ctx.lineTo(x * 0.8, 8); } ctx.stroke();
  ctx.fillStyle = 'rgba(255,140,140,.45)'; ell(ctx, -5.5, 2.5, 1.8, 1.1); ell(ctx, 5.5, 2.5, 1.8, 1.1);
  k2Eye(-3, -1.5, 2.6, '#3a5a0a', 0.3); k2Eye(3, -1.5, 2.6, '#3a5a0a', 0.3);
  ctx.fillStyle = '#4a6a1a'; ctx.beginPath(); ctx.arc(0, 3, 2.4, 0, Math.PI); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(-1.4, 3, 1, 1); ctx.fillRect(0.4, 3, 1, 1);
  k2Shine(-3.5, -6, 2.6, 1.2, 0.45);
};
XDRAW.moosling = (e, fl) => {
  const F = c => fl ? '#fff' : c, T = time * 4 + e.seed, sq = 1 + Math.sin(T) * 0.06;
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ell(ctx, 0, 14, 16, 5);
  ctx.beginPath(); for (let i = 0; i <= 14; i++) { const a = Math.PI + i * Math.PI / 14, r = 15 + Math.sin(i * 2.3 + e.seed) * 2; ctx.lineTo(Math.cos(a) * r * sq, Math.sin(a) * r / sq + 4); } ctx.quadraticCurveTo(0, 18, -15 * sq, 4); fs(ctx, F(k2Rg(0, 0, 16, '#a8d860', '#6a9a30', '#2a4a10')), OL);
  // Moosbüschel
  ctx.strokeStyle = 'rgba(30,60,10,.5)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < 9; i++) { const x = -11 + (i * 5.9) % 22, y = -7 + (i * 4.7) % 14; ctx.moveTo(x - 2, y + 1); ctx.quadraticCurveTo(x, y - 1.5, x + 2, y + 1); } ctx.stroke();
  ctx.fillStyle = 'rgba(210,255,150,.45)'; for (let i = 0; i < 8; i++) circ(ctx, -10 + (i * 3.7) % 20, -7 + (i * 5.3) % 11, 1.1 + (i % 2) * 0.7);
  ctx.fillStyle = F('#8a8478'); ctx.beginPath(); ctx.ellipse(-9, 8, 3.2, 2.2, 0.3, 0, TAU); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 0.9; ctx.stroke();
  k2Mush(ctx, 6, -9, 0.85, '#c84a3a'); k2Mush(ctx, 10, -5, 0.55, '#e8a040'); ctx.strokeStyle = '#3a5a1a'; ctx.lineWidth = 1.2; k2Blade(ctx, -6, -9, 7, '#5a8a2a', -3); k2Blade(ctx, -3, -11, 6, '#7aaa3a', 2);
  ctx.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; circ(ctx, -9 + Math.cos(a) * 1.6, -3 + Math.sin(a) * 1.6, 1); } ctx.fillStyle = '#ffd040'; circ(ctx, -9, -3, 0.8);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,230,100,.35)'; circ(ctx, -4, 1, 3.6); circ(ctx, 4, 1, 3.6); ctx.restore();
  k2Eye(-4, 1, 2.6, '#c8a010', 0.3); k2Eye(4, 1, 2.6, '#c8a010', 0.3); k2Brow(-4, -2, 2.4, 1); k2Brow(4, -2, 2.4, -1);
  ctx.strokeStyle = OL; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-3, 6); ctx.quadraticCurveTo(0, 4.5, 3, 6); ctx.stroke();
};
XDRAW.irrlicht = (e, fl) => {
  const fa = e.fa === undefined ? 1 : e.fa, T = time * 5 + e.seed, tip = -14 - Math.sin(T * 2) * 2;
  ctx.globalAlpha *= fa; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.drawImage(glowSpr('#d8ff9a'), -26, -26, 52, 52);
  for (let i = 0; i < 6; i++) { const a = T * 0.8 + i * TAU / 6, rr2 = 11 + Math.sin(T + i) * 2; ctx.fillStyle = i % 2 ? 'rgba(220,255,160,.7)' : 'rgba(160,255,230,.6)'; circ(ctx, Math.cos(a) * rr2, Math.sin(a) * rr2 * 0.55 - 2, 1.1 + (i % 2) * 0.6); }
  ctx.fillStyle = fl ? '#fff' : 'rgba(170,255,140,.55)'; ctx.beginPath(); ctx.moveTo(0, tip - 3); ctx.quadraticCurveTo(10, -2, 0, 8); ctx.quadraticCurveTo(-10, -2, 0, tip - 3); ctx.fill();
  ctx.fillStyle = fl ? '#fff' : '#eaffc0'; ctx.beginPath(); ctx.moveTo(0, tip); ctx.quadraticCurveTo(7.5, -2, 0, 6); ctx.quadraticCurveTo(-7.5, -2, 0, tip); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(Math.sin(T * 3) * 1.5, tip + 6); ctx.quadraticCurveTo(4, 0, 0, 4); ctx.quadraticCurveTo(-4, 0, Math.sin(T * 3) * 1.5, tip + 6); ctx.fill();
  ctx.restore(); ctx.fillStyle = '#2a4a10'; ell(ctx, -2.2, -1, 1.1, 1.6); ell(ctx, 2.2, -1, 1.1, 1.6); ctx.fillStyle = '#fff'; circ(ctx, -2.5, -1.6, 0.45); circ(ctx, 1.9, -1.6, 0.45);
  ctx.strokeStyle = '#2a4a10'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(0, 1.6, 1.4, 0.3, Math.PI - 0.3); ctx.stroke();
};
XDRAW.rindenwicht = (e, fl) => {
  const F = c => fl ? '#fff' : c, th = e.throwT > 0, T = time * 6 + e.seed;
  ctx.scale(p.x >= e.x ? 1 : -1, 1); ctx.fillStyle = 'rgba(0,0,0,.28)'; ell(ctx, 0, 14, 11, 4);
  k2Legs([[-4, 8, -5 + Math.sin(T) * 2, 14], [4, 8, 5 - Math.sin(T) * 2, 14]], 2, F('#4a3420'));
  ctx.strokeStyle = F('#4a3420'); ctx.lineWidth = 1; ctx.beginPath(); for (const s of [-1, 1]) { const fx = s * 4.5 + s * Math.sin(T) * 2 * -s * s; ctx.moveTo(fx, 14); ctx.lineTo(fx - 2.5, 15.5); ctx.moveTo(fx, 14); ctx.lineTo(fx + 2.5, 15.5); } ctx.stroke();
  rr(ctx, -8, -12, 16, 22, 6); fs(ctx, F(k2Lg(-8, 0, 8, 0, '#3a2614', '#8a6a40', '#6a4a2a', '#3a2614')), OL);
  ctx.strokeStyle = 'rgba(20,10,0,.45)'; ctx.lineWidth = 1; ctx.beginPath(); for (const [x, w] of [[-5, 1.2], [-1.5, -0.8], [2, 1], [5.2, -0.6]]) { ctx.moveTo(x, -10); ctx.quadraticCurveTo(x + w * 2, -1, x + w, 8); } ctx.stroke();
  ctx.fillStyle = 'rgba(20,10,0,.55)'; ell(ctx, -3.5, 5, 1.6, 2.2); ctx.strokeStyle = 'rgba(200,160,100,.35)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.ellipse(-3.5, 5, 2.4, 3, 0, 0, TAU); ctx.stroke();
  ctx.fillStyle = 'rgba(120,180,60,.55)'; ell(ctx, 4, 7, 3, 1.6); ell(ctx, -6, -8, 2.2, 1.4);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,190,40,.45)'; circ(ctx, -3, -4, 3.6); circ(ctx, 3, -4, 3.6); ctx.restore();
  ctx.fillStyle = '#1a0e04'; ell(ctx, -3, -4, 2.6, 2.2); ell(ctx, 3, -4, 2.6, 2.2); ctx.fillStyle = '#ffd040'; circ(ctx, -3, -4, 1.7); circ(ctx, 3, -4, 1.7); ctx.fillStyle = '#fff8c0'; circ(ctx, -3.4, -4.5, 0.6); circ(ctx, 2.6, -4.5, 0.6);
  ctx.fillStyle = '#1a0e04'; ctx.beginPath(); ctx.moveTo(-3.5, 1); ctx.lineTo(-1.5, 2.6); ctx.lineTo(0, 1.2); ctx.lineTo(1.5, 2.8); ctx.lineTo(3.5, 1); ctx.lineTo(0, 0.4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = OL; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(6, -2); ctx.lineTo(th ? 13 : 10, th ? -12 : 2); ctx.stroke(); ctx.strokeStyle = F('#5a3e22'); ctx.lineWidth = 1.8; ctx.stroke();
  ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(th ? 11 : 9, th ? -9 : 0); ctx.lineTo(th ? 14 : 12, th ? -8 : -1); ctx.stroke();
  for (const [x, y, c] of [[-6, -13, '#5a9a2a'], [-1, -15.5, '#7aba3a'], [4, -13, '#6aaa3a'], [1.5, -13, '#9ad050']]) { ctx.beginPath(); ctx.ellipse(x, y, 3.2, 1.7, -0.6 + x * 0.05, 0, TAU); fs(ctx, F(c), OL); }
  if (!th) { ctx.beginPath(); ctx.ellipse(10, 3.6, 2.8, 3.2, 0, 0, TAU); fs(ctx, F('#c88a3a'), OL); ctx.beginPath(); ctx.ellipse(10, 1, 3.2, 1.6, 0, Math.PI, 0); ctx.closePath(); fs(ctx, F('#6a4a22'), OL); }
};
XDRAW.dornhirsch = (e, fl) => {
  const F = c => fl ? '#fff' : c, rush = e.state === 'rush', T = time * (rush ? 16 : 6) + e.seed, ang = rush || e.state === 'aim' ? e.ang : angTo(e, p);
  ctx.scale(Math.cos(ang) >= 0 ? 1 : -1, 1); ctx.fillStyle = 'rgba(0,0,0,.28)'; ell(ctx, 0, 18, 20, 5);
  k2Legs([[-10, 6, -10 + Math.sin(T) * 3, 17], [-6, 6, -6 + Math.sin(T + 2) * 3, 17], [8, 6, 8 + Math.sin(T + 1) * 3, 17], [12, 6, 12 + Math.sin(T + 3) * 3, 17]], 2.2, F('#7a5430'));
  ctx.fillStyle = '#1a1008'; for (const [x, k] of [[-10, 0], [-6, 2], [8, 1], [12, 3]]) circ(ctx, x + Math.sin(T + k) * 3, 17, 1.6);
  ctx.beginPath(); ctx.ellipse(0, 0, 16, 9, 0, 0, TAU); fs(ctx, F(k2Rg(0, 0, 16, '#c8925a', '#9a6a3a', '#5a3a1c')), OL);
  ctx.fillStyle = 'rgba(255,240,210,.55)'; ell(ctx, 0, 5, 11, 2.6); for (const [x, y] of [[-9, -3], [-4, -4.5], [1, -3], [-6, 0], [5, -4]]) circ(ctx, x, y, 1.2);
  ctx.beginPath(); ctx.moveTo(-15, -2); ctx.lineTo(-20, -5); ctx.lineTo(-16, 1); ctx.closePath(); fs(ctx, F('#fff4e0'), OL);
  k2Shine(-6, -5, 6, 1.8, 0.25);
  const hy = rush ? 2 : -6;
  ctx.beginPath(); ctx.moveTo(10, -3); ctx.lineTo(13, hy - 1); ctx.lineTo(17, hy + 3); ctx.lineTo(14, 3); ctx.closePath(); fs(ctx, F('#8a5a30'), OL);
  ctx.beginPath(); ctx.ellipse(16, hy, 7, 5.5, 0.3, 0, TAU); fs(ctx, F(k2Rg(16, hy, 7, '#c08a52', '#8a5a30', '#5a3a1c')), OL);
  ctx.fillStyle = '#2a1a0a'; ell(ctx, 22, hy + 2.5, 1.6, 1.3); ctx.fillStyle = 'rgba(255,240,210,.6)'; ell(ctx, 19, hy + 3, 2.4, 1.2);
  ctx.beginPath(); ctx.ellipse(11.5, hy - 4, 3.6, 1.8, -0.7, 0, TAU); fs(ctx, F('#a87040'), OL);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(160,255,100,.5)'; circ(ctx, 17.5, hy - 1, 2.8); ctx.restore();
  ctx.fillStyle = '#c8ff80'; circ(ctx, 17.5, hy - 1, 1.5); ctx.fillStyle = '#102a08'; circ(ctx, 17.9, hy - 1, 0.8);
  ctx.lineCap = 'round';
  for (const [lw, c] of [[3.6, OL], [2.2, F('#5a6a2a')]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); for (const s of [0, 1]) { const bx = 13 + s * 3, by = hy - 4; ctx.moveTo(bx, by); ctx.lineTo(bx - 4, by - 10); ctx.lineTo(bx - 9, by - 15); ctx.moveTo(bx - 4, by - 10); ctx.lineTo(bx + 1, by - 16); ctx.moveTo(bx - 2, by - 6); ctx.lineTo(bx - 8, by - 7); } ctx.stroke(); }
  ctx.fillStyle = '#e8f8c0'; ctx.beginPath(); for (const [x, y] of [[4, hy - 19], [8, hy - 20], [6, hy - 13], [14, hy - 20], [2, hy - 11]]) { ctx.moveTo(x, y); ctx.lineTo(x + 1.5, y - 3.2); ctx.lineTo(x + 3, y); } ctx.fill();
  ctx.fillStyle = '#ff9ac8'; for (const [x, y] of [[8, hy - 13], [15, hy - 17]]) { for (let i = 0; i < 4; i++) circ(ctx, x + Math.cos(i * 1.57) * 1.2, y + Math.sin(i * 1.57) * 1.2, 0.9); } ctx.fillStyle = '#fff4a0'; circ(ctx, 8, hy - 13, 0.6); circ(ctx, 15, hy - 17, 0.6);
};
XDRAW.sonnenwaechter = (e, fl) => {
  const F = c => fl ? '#fff' : c, st = e.state === 'strike', T = time * 5 + e.seed;
  ctx.scale(p.x >= e.x ? 1 : -1, 1); ctx.fillStyle = 'rgba(0,0,0,.28)'; ell(ctx, 0, 16, 14, 4);
  // Umhang
  ctx.beginPath(); ctx.moveTo(-7, -8); ctx.quadraticCurveTo(-14 - Math.sin(T * 0.6) * 2, 4, -11, 14); ctx.lineTo(-2, 12); ctx.closePath(); fs(ctx, F(k2Lg(0, -8, 0, 14, '#c83a2a', '#7a1a14')), OL);
  k2Legs([[-4, 8, -4, 15], [4, 8, 4, 15]], 2.6, F('#c8a050'));
  ctx.fillStyle = '#5a3a10'; ctx.fillRect(-6.5, 14, 5, 2.4); ctx.fillRect(1.5, 14, 5, 2.4);
  rr(ctx, -9, -8, 18, 18, 5); fs(ctx, F(k2Lg(-9, 0, 9, 0, '#a07a28', '#ffe9a0', '#fff8d8', '#d8a840', '#8a6418')), OL);
  ctx.strokeStyle = 'rgba(110,70,10,.7)'; ctx.lineWidth = 1; ln(ctx, -8, -1, 8, -1); ln(ctx, 0, -8, 0, 10);
  ctx.fillStyle = '#fff4c0'; for (const [x, y] of [[-6, -5], [6, -5], [-6, 7], [6, 7]]) circ(ctx, x, y, 0.8);
  ctx.fillStyle = F('#7a1a14'); ctx.fillRect(-9, 3, 18, 2.6); ctx.fillStyle = '#ffd860'; ctx.fillRect(-1.6, 2.6, 3.2, 3.4);
  ctx.beginPath(); ctx.arc(0, -13, 7, 0, TAU); fs(ctx, F('#f0d8b0'), OL);
  ctx.beginPath(); ctx.arc(0, -14, 7.8, Math.PI, 0); ctx.lineTo(7.8, -11); ctx.lineTo(-7.8, -11); ctx.closePath(); fs(ctx, F(k2Rg(0, -16, 8, '#fff8d0', '#ffd860', '#b88a20')), OL);
  ctx.fillStyle = '#2a1a08'; ctx.fillRect(-1, -14, 8, 2); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,220,120,.8)'; ctx.fillRect(1, -13.6, 5, 1.2); ctx.restore();
  ctx.strokeStyle = OL; ctx.lineWidth = 0.9; ln(ctx, 0, -21.5, 0, -11);
  ctx.fillStyle = F('#c83a2a'); ctx.beginPath(); ctx.moveTo(-1, -21); ctx.quadraticCurveTo(-8, -28 - Math.sin(T) * 1.5, -12, -22); ctx.quadraticCurveTo(-6, -24, -1, -19); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 0.9; ctx.stroke();
  ctx.fillStyle = '#fff4c0'; ctx.beginPath(); ctx.moveTo(0, -21.5); ctx.lineTo(2, -28); ctx.lineTo(-2, -28); ctx.fill();
  k2Shine(-4, -17, 2.4, 1.2, 0.6);
  // Sonnenschild vorne
  ctx.save(); ctx.translate(st ? 14 : 9, st ? -4 : 0); ctx.rotate(st ? -0.4 : 0);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= st ? 0.7 : 0.35; ctx.drawImage(glowSpr('#ffe08a'), -18, -18, 36, 36); ctx.restore();
  ctx.fillStyle = F('#ffd860'); ctx.beginPath(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + T * 0.1; ctx.moveTo(Math.cos(a - 0.12) * 10.5, Math.sin(a - 0.12) * 10.5); ctx.lineTo(Math.cos(a) * 14, Math.sin(a) * 14); ctx.lineTo(Math.cos(a + 0.12) * 10.5, Math.sin(a + 0.12) * 10.5); } ctx.fill(); ctx.strokeStyle = '#8a5a10'; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, TAU); fs(ctx, F(k2Rg(0, 0, 11, '#fffbe0', '#f0c040', '#a87a20')), OL);
  ctx.strokeStyle = 'rgba(140,90,10,.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#fff8d8'; circ(ctx, 0, 0, 4.4); ctx.fillStyle = '#8a5a10'; circ(ctx, -1.5, -0.8, 0.7); circ(ctx, 1.5, -0.8, 0.7); ctx.strokeStyle = '#8a5a10'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(0, 0.6, 1.8, 0.3, Math.PI - 0.3); ctx.stroke();
  k2Shine(-4, -5, 3, 1.4, 0.55); ctx.restore();
};
XDRAW.lichtfalter = (e, fl) => {
  const F = c => fl ? '#fff' : c, f = Math.abs(Math.sin(time * 14 + e.seed));
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glowSpr('#ffe08a'), -22, -22, 44, 44); ctx.restore();
  for (const s of [-1, 1]) { ctx.save(); ctx.scale(s * (0.35 + f * 0.65), 1);
    ctx.beginPath(); ctx.moveTo(0, -2); ctx.quadraticCurveTo(14, -19, 19, -6); ctx.quadraticCurveTo(14, 0, 0, 0); fs(ctx, F(k2Lg(0, -2, 18, -10, 'rgba(255,250,210,.95)', 'rgba(255,210,110,.95)', 'rgba(240,140,60,.95)')), '#a87a20');
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(13, 4, 12, 13); ctx.quadraticCurveTo(4, 11, 0, 2); fs(ctx, F(k2Lg(0, 0, 12, 12, 'rgba(255,240,180,.95)', 'rgba(250,170,80,.95)')), '#a87a20');
    ctx.strokeStyle = 'rgba(160,100,20,.55)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(1, -1); ctx.quadraticCurveTo(9, -10, 15, -8); ctx.moveTo(1, -1); ctx.lineTo(13, -3); ctx.moveTo(1, 1); ctx.quadraticCurveTo(7, 4, 10, 10); ctx.stroke();
    ctx.fillStyle = '#6a3a10'; circ(ctx, 12, -7, 2.8); ctx.fillStyle = '#fff'; circ(ctx, 12, -7, 1.8); ctx.fillStyle = '#5ab8ff'; circ(ctx, 12, -7, 1);
    ctx.fillStyle = 'rgba(255,255,255,.8)'; circ(ctx, 8, 6, 1.2); circ(ctx, 16.5, -4, 0.8); ctx.restore(); }
  ctx.beginPath(); ctx.ellipse(0, 1, 2.4, 7, 0, 0, TAU); fs(ctx, F(k2Lg(-2, 0, 2, 0, '#8a5a20', '#c88a40', '#6a4a20')), OL);
  ctx.strokeStyle = 'rgba(40,20,0,.6)'; ctx.lineWidth = 0.6; ctx.beginPath(); for (const y of [1, 3.5, 6]) { ctx.moveTo(-2, y); ctx.lineTo(2, y); } ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -6.5, 2.6, 0, TAU); fs(ctx, F('#8a5a20'), OL); ctx.fillStyle = '#1a1a1a'; circ(ctx, -1.1, -6.8, 0.8); circ(ctx, 1.1, -6.8, 0.8);
  ctx.strokeStyle = '#6a4a20'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-1, -8.5); ctx.quadraticCurveTo(-3, -12, -5, -12.5); ctx.moveTo(1, -8.5); ctx.quadraticCurveTo(3, -12, 5, -12.5); ctx.stroke();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,240,160,.9)'; circ(ctx, -5, -12.5, 1.3); circ(ctx, 5, -12.5, 1.3); ctx.restore();
};
XDRAW.wolkenwidder = (e, fl) => {
  const F = c => fl ? '#fff' : c, rush = e.state === 'rush', T = time * (rush ? 16 : 6) + e.seed, ang = rush || e.state === 'aim' ? e.ang : angTo(e, p);
  ctx.scale(Math.cos(ang) >= 0 ? 1 : -1, 1); ctx.fillStyle = 'rgba(0,0,0,.2)'; ell(ctx, 0, 17, 18, 5);
  k2Legs([[-9, 6, -9 + Math.sin(T) * 3, 15], [-4, 6, -4 + Math.sin(T + 2) * 3, 15], [6, 6, 6 + Math.sin(T + 1) * 3, 15], [10, 6, 10 + Math.sin(T + 3) * 3, 15]], 2, F('#5a5a6a'));
  ctx.fillStyle = '#2a2a34'; for (const [x, k] of [[-9, 0], [-4, 2], [6, 1], [10, 3]]) ctx.fillRect(x + Math.sin(T + k) * 3 - 1.4, 14.5, 2.8, 1.8);
  const P = [[-9, -2, 8], [-2, -5, 9], [6, -3, 8], [-5, 4, 8], [4, 4, 8], [-13, 3, 5.5], [10, 3, 6]];
  ctx.fillStyle = F(k2Rg(-2, -2, 18, '#ffffff', '#eef0ff', '#b8bcd8')); ctx.strokeStyle = OL;
  ctx.beginPath(); for (const [x, y, r] of P) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); } ctx.lineWidth = 2.6; ctx.stroke(); ctx.fill(); ctx.lineWidth = 1.3;
  ctx.strokeStyle = 'rgba(120,130,170,.45)'; ctx.lineWidth = 1; ctx.beginPath(); for (const [x, y, r] of P) { ctx.moveTo(x + r * 0.7, y + r * 0.45); ctx.arc(x, y, r * 0.85, 0.5, 2.2); } ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.95)'; for (const [x, y, r] of P.slice(0, 5)) ell(ctx, x - r * 0.3, y - r * 0.45, r * 0.32, r * 0.18);
  if (rush || e.state === 'aim') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(160,220,255,.9)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < 2; i++) { const x = -10 + i * 9 + Math.sin(time * 20 + i) * 2; ctx.moveTo(x, -12); ctx.lineTo(x + 2, -8); ctx.lineTo(x - 1, -6); ctx.lineTo(x + 1.5, -2); } ctx.stroke(); ctx.restore(); }
  ctx.beginPath(); ctx.ellipse(15, -2, 7, 6, 0.2, 0, TAU); fs(ctx, F(k2Rg(15, -2, 7, '#8a8a9c', '#5a5a6a', '#34343e')), OL);
  ctx.fillStyle = '#2a2a34'; ell(ctx, 21, 0.5, 1, 0.8); ctx.strokeStyle = OL; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(19, 2.5); ctx.quadraticCurveTo(20, 3.4, 21.5, 2.5); ctx.stroke();
  for (const [lw, c] of [[4.6, OL], [3.2, F('#d8b880')]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(12, -6, 5.5, Math.PI * 1.1, Math.PI * 2.6); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(120,80,30,.7)'; ctx.lineWidth = 0.8; ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI * 1.2 + i * 0.4, c = Math.cos(a), s = Math.sin(a); ctx.moveTo(12 + c * 4, -6 + s * 4); ctx.lineTo(12 + c * 7, -6 + s * 7); } ctx.stroke();
  ctx.fillStyle = e.state === 'aim' ? '#ff4a2a' : '#ffe070'; circ(ctx, 18, -3, 1.6); ctx.fillStyle = '#1a1a1a'; ell(ctx, 18.3, -3, 1, 0.5); ctx.fillStyle = '#fff'; circ(ctx, 17.6, -3.6, 0.45);
  k2Brow(18, -5.2, 2, -1);
};
XDRAW.hornblaeser = (e, fl) => {
  const F = c => fl ? '#fff' : c, bl = e.blow > 0, T = time * 4 + e.seed;
  ctx.scale(p.x >= e.x ? 1 : -1, 1); ctx.fillStyle = 'rgba(0,0,0,.28)'; ell(ctx, 0, 15, 12, 4);
  k2Legs([[-3, 7, -4, 14], [3, 7, 4, 14]], 2.2, F('#8a6a3a')); ctx.lineWidth = 1.3;
  ctx.fillStyle = '#4a2a10'; ctx.fillRect(-6.5, 13.5, 4.5, 2.4); ctx.fillRect(2, 13.5, 4.5, 2.4);
  ctx.beginPath(); ctx.moveTo(-9, 10); ctx.lineTo(-7, -8); ctx.lineTo(7, -8); ctx.lineTo(9, 10); ctx.closePath(); fs(ctx, F(k2Lg(-9, 0, 9, 0, '#b8a880', '#fff8e8', '#e0d4b0', '#a89870')), OL);
  ctx.strokeStyle = F('#3a7ac8'); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-8.6, 8.4); ctx.lineTo(8.6, 8.4); ctx.stroke();
  ctx.fillStyle = '#ffd860'; for (let i = 0; i < 5; i++) { const x = -6.4 + i * 3.2; ctx.beginPath(); ctx.moveTo(x, 6.6); ctx.lineTo(x + 0.9, 7.6); ctx.lineTo(x, 8.6); ctx.lineTo(x - 0.9, 7.6); ctx.fill(); }
  ctx.fillStyle = F('#8a5a20'); ctx.fillRect(-8, 0, 16, 2.6); ctx.beginPath(); ctx.rect(-2, -0.4, 4, 3.4); fs(ctx, F('#ffd860'), OL);
  ctx.beginPath(); ctx.arc(0, -13, 6.5, 0, TAU); fs(ctx, F(k2Rg(0, -13, 6.5, '#fff0d8', '#f0d0a0', '#c8a070')), OL);
  // Bart mit Strähnen und Zopfring
  ctx.beginPath(); ctx.moveTo(-6, -11); ctx.quadraticCurveTo(-4, -1, 0, 2); ctx.quadraticCurveTo(4, -1, 6, -11); ctx.quadraticCurveTo(0, -7, -6, -11); fs(ctx, F(k2Lg(0, -11, 0, 2, '#f8f4ec', '#d8d0c0')), OL);
  ctx.strokeStyle = 'rgba(140,130,110,.6)'; ctx.lineWidth = 0.7; ctx.beginPath(); for (const x of [-3, 0, 3]) { ctx.moveTo(x, -8); ctx.quadraticCurveTo(x * 0.6, -4, x * 0.3, 0); } ctx.stroke();
  ctx.fillStyle = '#ffd860'; ctx.fillRect(-1.8, -2.4, 3.6, 1.6);
  ctx.fillStyle = '#3a2a10'; circ(ctx, 2.6, -14, 1.1); ctx.fillStyle = '#fff'; circ(ctx, 2.3, -14.4, 0.4); k2Brow(2.6, -16.2, 2, -1);
  // Kapuze mit Hörnern
  ctx.beginPath(); ctx.arc(0, -14, 7.4, Math.PI * 1.05, Math.PI * 1.95); ctx.quadraticCurveTo(0, -18, -7.1, -16); fs(ctx, F(k2Lg(0, -22, 0, -15, '#4a8ad8', '#2a5aa0')), OL);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 5, -19); ctx.quadraticCurveTo(s * 11, -22, s * 10, -28); ctx.quadraticCurveTo(s * 8, -23, s * 3, -20.5); ctx.closePath(); fs(ctx, F(k2Lg(0, -28, 0, -19, '#fff8e0', '#d8c090')), OL); }
  ctx.save(); ctx.translate(5, -11); ctx.rotate(bl ? -0.5 : 0.2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, 2, 18, -6); ctx.lineTo(19, 2); ctx.quadraticCurveTo(10, 6, 0, 3); ctx.closePath(); fs(ctx, F(k2Lg(0, 0, 18, 0, '#f4e8c0', '#e0c070', '#b88a30')), OL);
  ctx.strokeStyle = '#ffd860'; ctx.lineWidth = 1.6; ln(ctx, 7, 0.6, 7, 3.8); ln(ctx, 12, -0.8, 12.4, 3.8); ctx.strokeStyle = '#8a6a20'; ctx.lineWidth = 0.6; ln(ctx, 7.8, 0.6, 7.8, 3.8); ln(ctx, 12.8, -0.8, 13.2, 3.8);
  ctx.beginPath(); ctx.ellipse(18.6, -2, 1.6, 4.2, 0.1, 0, TAU); fs(ctx, F('#6a4a10'), OL);
  if (bl) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,230,150,.8)'; ctx.lineWidth = 1.5; for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(19, -2, i * 4 + (time * 30 % 4), -0.8, 0.8); ctx.stroke(); } }
  ctx.restore();
};
/* reine Warn-Linien (Anlauf eines Sturmangriffs) verschwinden ohne Schaden */
{
  const _uh = updateHazards;
  updateHazards = function (dt) {
    for (let i = hazards.length - 1; i >= 0; i--) { const h = hazards[i]; if (h.warn && h.t - dt <= 0) hazards.splice(i, 1); }
    return _uh.apply(this, arguments);
  };
}
