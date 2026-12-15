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

/* ---------- Zeichnungen ---------- */
const k2Lg = (x0, y0, x1, y1, ...cs) => { const gr = ctx.createLinearGradient(x0, y0, x1, y1); cs.forEach((c, i) => gr.addColorStop(i / (cs.length - 1), c)); return gr; };
function k2Eyes(x, y, s, col, look) { for (const dx of [-s, s]) { ctx.fillStyle = '#fff'; circ(ctx, x + dx, y, 2.2); ctx.fillStyle = col || '#1a1a1a'; circ(ctx, x + dx + (look || 0.6), y + 0.3, 1.2); } }
XDRAW.krabbe = (e, fl) => {
  const F = c => fl ? '#fff' : c, T = time * 10 + e.seed, snap = e.state === 'snap';
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ell(ctx, 0, 14, 18, 5);
  ctx.strokeStyle = F('#a83a2a'); ctx.lineWidth = 2.4; ctx.beginPath(); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const lx = s * (8 + i * 3), k = Math.sin(T + i * 2 + s) * 2; ctx.moveTo(s * 6, 4 + i * 2); ctx.lineTo(lx + s * 6, 6 + i * 2 + k); ctx.lineTo(lx + s * 8, 13 + k); } ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 2, 14, 10, 0, 0, TAU); fs(ctx, F(k2Lg(0, -8, 0, 12, '#ff7a5a', '#c84a32')), OL);
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ell(ctx, -4, -2, 6, 3); ctx.fillStyle = 'rgba(120,30,20,.4)'; for (const x of [-6, 0, 6]) circ(ctx, x, 5, 1.3);
  for (const s of [-1, 1]) { const op = snap ? 0.9 : 0.25 + Math.sin(T * 0.5) * 0.15; ctx.save(); ctx.translate(s * 15, -3); ctx.rotate(s * -0.5);
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 5, 0, 0, TAU); fs(ctx, F('#e85a3a'), OL);
    ctx.beginPath(); ctx.moveTo(2, -1); ctx.lineTo(s * 0 + 9, -5 - op * 4); ctx.lineTo(6, 0); ctx.closePath(); fs(ctx, F('#ff8a6a'), OL); ctx.restore(); }
  ctx.strokeStyle = OL; ctx.lineWidth = 1.4; ln(ctx, -4, -6, -5, -12); ln(ctx, 4, -6, 5, -12); k2Eyes(0, -12, 5, '#1a1a1a', 0);
};
XDRAW.qualle = (e, fl) => {
  const F = c => fl ? '#fff' : c, T = time * 3 + e.seed, pu = 1 + Math.sin(T) * 0.08, z = e.zap > 0;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(150,240,255,${z ? 0.4 : 0.15})`; circ(ctx, 0, -2, 22); ctx.restore();
  ctx.strokeStyle = F('rgba(170,230,255,.8)'); ctx.lineWidth = 1.4;
  ctx.beginPath(); for (let i = 0; i < 6; i++) { const x = -9 + i * 3.6; ctx.moveTo(x, 2); for (let k = 1; k <= 5; k++) ctx.lineTo(x + Math.sin(T * 1.5 + i + k) * 2.5, 2 + k * 4); } ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -2, 13 * pu, 11 / pu, 0, Math.PI, 0); ctx.quadraticCurveTo(0, 6, -13 * pu, -2); fs(ctx, F('rgba(140,220,255,.75)'), 'rgba(40,90,130,.9)');
  ctx.fillStyle = 'rgba(255,255,255,.4)'; ell(ctx, -4, -7, 4, 2.5); ctx.fillStyle = z ? '#ffffff' : '#c8f8ff'; circ(ctx, 0, -4, 3);
  if (z) { ctx.strokeStyle = '#e8ffff'; ctx.lineWidth = 1.2; for (let i = 0; i < 3; i++) { const a = T * 4 + i * 2; ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(Math.cos(a) * 10, Math.sin(a) * 10 - 3); ctx.lineTo(Math.cos(a + 0.3) * 18, Math.sin(a + 0.3) * 18 - 3); ctx.stroke(); } }
};
XDRAW.aal = (e, fl) => {
  const F = c => fl ? '#fff' : c, T = time * 8 + e.seed, a = e.state === 'dash' || e.state === 'aim' ? e.ang : angTo(e, p);
  ctx.rotate(a); ctx.fillStyle = 'rgba(0,0,0,.2)'; ell(ctx, -6, 10, 18, 4);
  ctx.lineCap = 'round';
  for (const [w, c] of [[11, OL], [8.5, '#3a6a5a'], [4, '#7ab8a0']]) { ctx.strokeStyle = fl ? '#fff' : c; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= 8; i++) { const x = 12 - i * 4.4, y = Math.sin(T - i * 0.8) * (1 + i * 0.5); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  ctx.fillStyle = F('#5a9a80'); ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(-2, -9); ctx.lineTo(4, -4); ctx.fill();
  ctx.fillStyle = '#ffe070'; circ(ctx, 12, -2, 2); ctx.fillStyle = '#1a1a1a'; circ(ctx, 12.6, -2, 1);
  ctx.strokeStyle = OL; ctx.lineWidth = 1; ln(ctx, 16, 1, 11, 2);
};
XDRAW.kugelfisch = (e, fl) => {
  const F = c => fl ? '#fff' : c, inf = e.inf || 0, r = 10 + inf * 6, T = time * 4 + e.seed;
  ctx.scale(p.x >= e.x ? 1 : -1, 1); ctx.translate(0, Math.sin(T) * 2);
  ctx.fillStyle = F('#e8c860'); ctx.beginPath(); ctx.moveTo(-r + 1, 0); ctx.lineTo(-r - 7, -5 + Math.sin(T * 3) * 2); ctx.lineTo(-r - 7, 5 + Math.sin(T * 3) * 2); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.strokeStyle = F('#8a6a20'); ctx.lineWidth = 1.3; ctx.beginPath(); for (let i = 0; i < 14; i++) { const a = i * TAU / 14, c = Math.cos(a), sn = Math.sin(a); ctx.moveTo(c * r, sn * r); ctx.lineTo(c * (r + 3 + inf * 4), sn * (r + 3 + inf * 4)); } ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); fs(ctx, F(k2Lg(0, -r, 0, r, '#ffe890', '#d8b040')), OL);
  ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(0, 2, r * 0.75, 0.2, Math.PI - 0.2); ctx.fill();
  ctx.fillStyle = 'rgba(140,100,30,.6)'; for (const [x, y] of [[-3, -5], [2, -7], [5, -3]]) circ(ctx, x, y, 1.3);
  ctx.fillStyle = '#fff'; circ(ctx, r * 0.45, -2, 3); ctx.fillStyle = '#1a1a1a'; circ(ctx, r * 0.55, -2, 1.6);
  ctx.fillStyle = '#c84a3a'; ell(ctx, r * 0.85, 3, 2, 1.4);
};
XDRAW.eber = (e, fl) => {
  const F = c => fl ? '#fff' : c, T = time * (e.state === 'rush' ? 18 : 7) + e.seed, ang = e.state === 'rush' || e.state === 'aim' ? e.ang : angTo(e, p);
  ctx.scale(Math.cos(ang) >= 0 ? 1 : -1, 1);
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ell(ctx, 0, 14, 19, 5);
  ctx.strokeStyle = OL; ctx.lineWidth = 4; ctx.beginPath(); for (const [x, k] of [[-9, 0], [-4, 2], [6, 1], [10, 3]]) { ctx.moveTo(x, 6); ctx.lineTo(x + Math.sin(T + k) * 3, 14); } ctx.stroke();
  ctx.strokeStyle = F('#3a2618'); ctx.lineWidth = 2.6; ctx.beginPath(); for (const [x, k] of [[-9, 0], [-4, 2], [6, 1], [10, 3]]) { ctx.moveTo(x, 6); ctx.lineTo(x + Math.sin(T + k) * 3, 13); } ctx.stroke(); ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(0, 0, 16, 10, 0, 0, TAU); fs(ctx, F(k2Lg(0, -10, 0, 10, '#7a5a3a', '#4a3020')), OL);
  ctx.strokeStyle = F('#2a1a0a'); ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < 7; i++) { ctx.moveTo(-10 + i * 3, -9); ctx.lineTo(-12 + i * 3, -14 + Math.sin(i) * 1.5); } ctx.stroke();
  ctx.beginPath(); ctx.ellipse(14, 2, 8, 6.5, 0.2, 0, TAU); fs(ctx, F('#6a4a2e'), OL);
  ctx.fillStyle = F('#c88a6a'); ell(ctx, 21, 4, 3.2, 3); ctx.fillStyle = '#3a2010'; circ(ctx, 21.6, 3, 0.7); circ(ctx, 21.6, 5, 0.7);
  ctx.fillStyle = '#fff6e0'; ctx.beginPath(); ctx.moveTo(18, 6); ctx.quadraticCurveTo(22, 8, 23, 2); ctx.lineTo(20, 6.5); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.fillStyle = e.state === 'aim' ? '#ff3a2a' : '#1a1a1a'; circ(ctx, 15, -1, 1.5);
  ctx.beginPath(); ctx.moveTo(9, -4); ctx.lineTo(10, -10); ctx.lineTo(13, -5); ctx.closePath(); fs(ctx, F('#5a3a22'), OL);
};
XDRAW.kraehe = (e, fl) => {
  const F = c => fl ? '#fff' : c, f = Math.sin(time * 16 + e.seed) * 0.7, dive = e.state === 'dive';
  ctx.scale(p.x >= e.x ? 1 : -1, 1); ctx.fillStyle = 'rgba(0,0,0,.2)'; ell(ctx, 0, 20, 9, 3);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-2, -2); ctx.quadraticCurveTo(-6, -10 - f * 8 * s, -18, -4 - f * 10 * s); ctx.lineTo(-10, 0); ctx.closePath(); fs(ctx, F(s > 0 ? '#2a2a34' : '#1a1a22'), OL); }
  ctx.beginPath(); ctx.ellipse(0, 0, 10, 6.5, dive ? 0.3 : 0, 0, TAU); fs(ctx, F('#24242e'), OL);
  ctx.beginPath(); ctx.moveTo(-9, -1); ctx.lineTo(-16, -3); ctx.lineTo(-15, 3); ctx.closePath(); fs(ctx, F('#1a1a22'), OL);
  ctx.beginPath(); ctx.arc(8, -3, 5, 0, TAU); fs(ctx, F('#2a2a36'), OL);
  ctx.beginPath(); ctx.moveTo(12, -4); ctx.lineTo(18, -2); ctx.lineTo(12, -0.5); ctx.closePath(); fs(ctx, F('#4a4a50'), OL);
  ctx.fillStyle = '#d8e0ff'; circ(ctx, 9.5, -4.5, 1.4); ctx.fillStyle = '#000'; circ(ctx, 9.8, -4.5, 0.7);
};
XDRAW.spielstein = (e, fl) => {
  const F = c => fl ? '#fff' : c, sl = e.state === 'slide', bob = sl ? 0 : Math.sin(time * 2 + e.seed) * 1;
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ell(ctx, 0, 15, 15, 5);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,220,100,${0.12 + Math.sin(time * 3 + e.seed) * 0.06})`; circ(ctx, 0, -2, 22); ctx.restore();
  ctx.translate(0, bob);
  ctx.beginPath(); ctx.ellipse(0, 11, 13, 5, 0, 0, TAU); fs(ctx, F('#c8a030'), OL);
  ctx.beginPath(); ctx.moveTo(-10, 10); ctx.lineTo(-7, -8); ctx.lineTo(7, -8); ctx.lineTo(10, 10); ctx.closePath(); fs(ctx, F(k2Lg(-10, 0, 10, 0, '#b8902a', '#ffe070', '#c8a030')), OL);
  ctx.beginPath(); ctx.ellipse(0, -9, 9, 4, 0, 0, TAU); fs(ctx, F('#ffd850'), OL);
  ctx.beginPath(); ctx.arc(0, -16, 6, 0, TAU); fs(ctx, F('#ffe070'), OL);
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(-4, -6, 2, 14);
  ctx.save(); ctx.strokeStyle = '#7a5008'; ctx.lineWidth = 1.1; drawRune(ctx, (e.seed | 0) % 8, 0, 2, 0.55); ctx.restore();
  ctx.fillStyle = '#3a2a08'; circ(ctx, -2, -16, 1); circ(ctx, 2, -16, 1);
};
XDRAW.halmling = (e, fl) => {
  const F = c => fl ? '#fff' : c, h = e.hide === undefined ? 1 : e.hide, pop = 1 - h, T = time * 5 + e.seed;
  ctx.strokeStyle = F('#6aaa3a'); ctx.lineWidth = 1.6; for (let i = 0; i < 9; i++) { const x = -10 + i * 2.5; k2Blade(ctx, x, 12, 12 + (i % 3) * 4, F(i % 2 ? '#7aba4a' : '#5a9a2a'), Math.sin(T + i) * 3); }
  ctx.globalAlpha *= 0.35 + pop * 0.65; ctx.translate(0, 6 - pop * 10);
  ctx.beginPath(); ctx.ellipse(0, 0, 8, 9, 0, 0, TAU); fs(ctx, F('#9acc5a'), OL);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 3, -7); ctx.quadraticCurveTo(s * 8, -18, s * 4, -22 + Math.sin(T) * 2); ctx.lineTo(s * 1, -8); ctx.closePath(); fs(ctx, F('#c8e070'), OL); }
  k2Eyes(0, -1, 3, '#2a3a0a', 0); ctx.fillStyle = '#4a6a1a'; ctx.beginPath(); ctx.arc(0, 3, 2.4, 0, Math.PI); ctx.fill();
};
XDRAW.moosling = (e, fl) => {
  const F = c => fl ? '#fff' : c, T = time * 4 + e.seed, sq = 1 + Math.sin(T) * 0.06;
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ell(ctx, 0, 14, 16, 5);
  ctx.beginPath(); for (let i = 0; i <= 14; i++) { const a = Math.PI + i * Math.PI / 14, r = 15 + Math.sin(i * 2.3 + e.seed) * 2; ctx.lineTo(Math.cos(a) * r * sq, Math.sin(a) * r / sq + 4); } ctx.quadraticCurveTo(0, 18, -15 * sq, 4); fs(ctx, F(k2Lg(0, -12, 0, 14, '#7ab040', '#3a6a1a')), OL);
  ctx.fillStyle = 'rgba(200,255,140,.35)'; for (let i = 0; i < 6; i++) circ(ctx, -9 + (i * 3.7) % 18, -6 + (i * 5.3) % 10, 1.6 + (i % 2));
  k2Mush(ctx, 6, -9, 0.8, '#c84a3a'); ctx.strokeStyle = '#3a5a1a'; ctx.lineWidth = 1.2; k2Blade(ctx, -6, -9, 7, '#5a8a2a', -3);
  ctx.fillStyle = '#ffe070'; circ(ctx, -4, 1, 2.4); circ(ctx, 4, 1, 2.4); ctx.fillStyle = '#1a2a0a'; circ(ctx, -4, 1.3, 1.2); circ(ctx, 4, 1.3, 1.2);
};
XDRAW.irrlicht = (e, fl) => {
  const fa = e.fa === undefined ? 1 : e.fa, T = time * 5 + e.seed;
  ctx.globalAlpha *= fa; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.drawImage(glowSpr('#d8ff9a'), -24, -24, 48, 48);
  for (let i = 0; i < 4; i++) { const a = T * 0.8 + i * TAU / 4; ctx.fillStyle = 'rgba(220,255,160,.6)'; circ(ctx, Math.cos(a) * 12, Math.sin(a) * 6 - 2, 1.4); }
  ctx.fillStyle = fl ? '#fff' : '#eaffc0'; ctx.beginPath(); ctx.moveTo(0, -14 - Math.sin(T * 2) * 2); ctx.quadraticCurveTo(8, -2, 0, 6); ctx.quadraticCurveTo(-8, -2, 0, -14 - Math.sin(T * 2) * 2); ctx.fill();
  ctx.restore(); ctx.fillStyle = '#3a5a1a'; circ(ctx, -2, -1, 1.1); circ(ctx, 2, -1, 1.1);
};
XDRAW.rindenwicht = (e, fl) => {
  const F = c => fl ? '#fff' : c, th = e.throwT > 0, T = time * 6 + e.seed;
  ctx.scale(p.x >= e.x ? 1 : -1, 1); ctx.fillStyle = 'rgba(0,0,0,.28)'; ell(ctx, 0, 14, 11, 4);
  ctx.strokeStyle = OL; ctx.lineWidth = 3.4; ln(ctx, -4, 8, -5 + Math.sin(T) * 2, 14); ln(ctx, 4, 8, 5 - Math.sin(T) * 2, 14);
  ctx.strokeStyle = F('#4a3420'); ctx.lineWidth = 2; ln(ctx, -4, 8, -5 + Math.sin(T) * 2, 14); ln(ctx, 4, 8, 5 - Math.sin(T) * 2, 14); ctx.lineWidth = 1.6;
  rr(ctx, -8, -12, 16, 22, 6); fs(ctx, F(k2Lg(-8, 0, 8, 0, '#4a3420', '#7a5a34', '#4a3420')), OL);
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; for (const x of [-4, 0, 4]) ln(ctx, x, -10, x + 1, 8);
  ctx.fillStyle = '#ffd040'; circ(ctx, -3, -4, 1.8); circ(ctx, 3, -4, 1.8); ctx.fillStyle = '#2a1a0a'; ctx.fillRect(-3, 1, 6, 1.6);
  ctx.strokeStyle = OL; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(6, -2); ctx.lineTo(th ? 13 : 10, th ? -12 : 2); ctx.stroke(); ctx.strokeStyle = F('#4a3420'); ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = F('#6aaa3a'); for (const [x, y] of [[-6, -13], [-1, -15], [4, -13]]) { ctx.beginPath(); ctx.ellipse(x, y, 3, 1.6, -0.6, 0, TAU); ctx.fill(); }
  if (!th) { ctx.fillStyle = '#b8803a'; ell(ctx, 10, 3, 3, 2.4); }
};
XDRAW.dornhirsch = (e, fl) => {
  const F = c => fl ? '#fff' : c, rush = e.state === 'rush', T = time * (rush ? 16 : 6) + e.seed, ang = rush || e.state === 'aim' ? e.ang : angTo(e, p);
  ctx.scale(Math.cos(ang) >= 0 ? 1 : -1, 1); ctx.fillStyle = 'rgba(0,0,0,.28)'; ell(ctx, 0, 18, 20, 5);
  for (const [lw, c, yy] of [[3.6, OL, 18], [2.2, F('#6a4a2a'), 17]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); for (const [x, k] of [[-10, 0], [-6, 2], [8, 1], [12, 3]]) { ctx.moveTo(x, 6); ctx.lineTo(x + Math.sin(T + k) * 3, yy); } ctx.stroke(); } ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(0, 0, 16, 9, 0, 0, TAU); fs(ctx, F(k2Lg(0, -9, 0, 9, '#9a6a3a', '#6a4422')), OL);
  ctx.fillStyle = 'rgba(255,240,210,.35)'; for (const x of [-8, -3, 2]) circ(ctx, x, -3, 1.4);
  const hy = rush ? 2 : -6; ctx.beginPath(); ctx.ellipse(16, hy, 7, 5.5, 0.3, 0, TAU); fs(ctx, F('#8a5a30'), OL);
  ctx.fillStyle = '#1a1a1a'; circ(ctx, 18, hy - 1, 1.3);
  ctx.strokeStyle = F('#4a5a2a'); ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (const s of [0, 1]) { const bx = 13 + s * 3, by = hy - 4; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - 4, by - 10); ctx.lineTo(bx - 9, by - 15); ctx.moveTo(bx - 4, by - 10); ctx.lineTo(bx + 1, by - 16); ctx.moveTo(bx - 2, by - 6); ctx.lineTo(bx - 8, by - 7); ctx.stroke(); }
  ctx.fillStyle = '#c8e070'; for (const [x, y] of [[4, hy - 19], [8, hy - 20], [6, hy - 13]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 2, y - 3); ctx.lineTo(x + 3, y); ctx.fill(); }
};
XDRAW.sonnenwaechter = (e, fl) => {
  const F = c => fl ? '#fff' : c, st = e.state === 'strike', T = time * 5 + e.seed;
  ctx.scale(p.x >= e.x ? 1 : -1, 1); ctx.fillStyle = 'rgba(0,0,0,.28)'; ell(ctx, 0, 16, 14, 4);
  ctx.strokeStyle = OL; ctx.lineWidth = 4; ln(ctx, -4, 8, -4, 16); ln(ctx, 4, 8, 4, 16); ctx.strokeStyle = F('#c8a050'); ctx.lineWidth = 2.6; ln(ctx, -4, 8, -4, 15); ln(ctx, 4, 8, 4, 15); ctx.lineWidth = 1.6;
  rr(ctx, -9, -8, 18, 18, 5); fs(ctx, F(k2Lg(-9, 0, 9, 0, '#c89a3a', '#ffe9a0', '#c89a3a')), OL);
  ctx.beginPath(); ctx.arc(0, -13, 7, 0, TAU); fs(ctx, F('#f0d8b0'), OL);
  ctx.beginPath(); ctx.arc(0, -14, 7.6, Math.PI, 0); ctx.lineTo(7.6, -12); ctx.lineTo(-7.6, -12); ctx.closePath(); fs(ctx, F('#ffd860'), OL);
  ctx.fillStyle = '#fff4c0'; ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(2, -28); ctx.lineTo(-2, -28); ctx.fill();
  ctx.fillStyle = '#3a2a10'; circ(ctx, 2.5, -12, 1);
  // Sonnenschild vorne
  ctx.save(); ctx.translate(st ? 14 : 9, st ? -4 : 0); ctx.rotate(st ? -0.4 : 0);
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, TAU); fs(ctx, F(k2Lg(-11, -11, 11, 11, '#fff4c0', '#e8b840', '#a87a20')), OL);
  ctx.strokeStyle = '#8a5a10'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + T * 0.1, c = Math.cos(a), sn = Math.sin(a); ctx.moveTo(c * 4, sn * 4); ctx.lineTo(c * 9, sn * 9); } ctx.stroke();
  ctx.fillStyle = '#fff8d8'; circ(ctx, 0, 0, 3.4); ctx.restore();
};
XDRAW.lichtfalter = (e, fl) => {
  const F = c => fl ? '#fff' : c, f = Math.abs(Math.sin(time * 14 + e.seed));
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glowSpr('#ffe08a'), -20, -20, 40, 40); ctx.restore();
  for (const s of [-1, 1]) { ctx.save(); ctx.scale(s * (0.35 + f * 0.65), 1);
    ctx.beginPath(); ctx.moveTo(0, -2); ctx.quadraticCurveTo(14, -18, 18, -6); ctx.quadraticCurveTo(14, 0, 0, 0); fs(ctx, F('rgba(255,236,170,.9)'), '#a87a20');
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(12, 4, 12, 12); ctx.quadraticCurveTo(4, 10, 0, 2); fs(ctx, F('rgba(255,210,120,.9)'), '#a87a20');
    ctx.fillStyle = '#ffffff'; circ(ctx, 11, -7, 2); ctx.restore(); }
  ctx.fillStyle = F('#6a4a20'); ell(ctx, 0, 1, 2.2, 7); ctx.strokeStyle = '#6a4a20'; ctx.lineWidth = 0.8; ln(ctx, -1, -5, -4, -11); ln(ctx, 1, -5, 4, -11);
};
XDRAW.wolkenwidder = (e, fl) => {
  const F = c => fl ? '#fff' : c, rush = e.state === 'rush', T = time * (rush ? 16 : 6) + e.seed, ang = rush || e.state === 'aim' ? e.ang : angTo(e, p);
  ctx.scale(Math.cos(ang) >= 0 ? 1 : -1, 1); ctx.fillStyle = 'rgba(0,0,0,.2)'; ell(ctx, 0, 17, 18, 5);
  for (const [lw, c, yy] of [[3.4, OL, 16], [2, F('#5a5a6a'), 15]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); for (const [x, k] of [[-9, 0], [-4, 2], [6, 1], [10, 3]]) { ctx.moveTo(x, 6); ctx.lineTo(x + Math.sin(T + k) * 3, yy); } ctx.stroke(); } ctx.lineWidth = 1.6;
  ctx.fillStyle = F('#f4f6ff'); ctx.strokeStyle = OL; ctx.lineWidth = 1.3;
  ctx.beginPath(); for (const [x, y, r] of [[-9, -2, 8], [-2, -5, 9], [6, -3, 8], [-5, 4, 8], [4, 4, 8]]) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); } ctx.lineWidth = 2.6; ctx.stroke(); ctx.fill(); ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.ellipse(15, -2, 7, 6, 0.2, 0, TAU); fs(ctx, F('#5a5a6a'), OL);
  ctx.strokeStyle = F('#c8a870'); ctx.lineWidth = 3.2; ctx.beginPath(); ctx.arc(12, -6, 5.5, Math.PI * 1.1, Math.PI * 2.6); ctx.stroke(); ctx.strokeStyle = OL; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.fillStyle = e.state === 'aim' ? '#ff4a2a' : '#ffe070'; circ(ctx, 18, -3, 1.4);
};
XDRAW.hornblaeser = (e, fl) => {
  const F = c => fl ? '#fff' : c, bl = e.blow > 0;
  ctx.scale(p.x >= e.x ? 1 : -1, 1); ctx.fillStyle = 'rgba(0,0,0,.28)'; ell(ctx, 0, 15, 12, 4);
  ctx.strokeStyle = OL; ctx.lineWidth = 3.6; ln(ctx, -3, 7, -4, 15); ln(ctx, 3, 7, 4, 15); ctx.strokeStyle = F('#8a6a3a'); ctx.lineWidth = 2.2; ln(ctx, -3, 7, -4, 14); ln(ctx, 3, 7, 4, 14); ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(-9, 10); ctx.lineTo(-7, -8); ctx.lineTo(7, -8); ctx.lineTo(9, 10); ctx.closePath(); fs(ctx, F(k2Lg(0, -8, 0, 10, '#f0e6d0', '#c8b890')), OL);
  ctx.fillStyle = F('#c89a3a'); ctx.fillRect(-8, 0, 16, 2.4);
  ctx.beginPath(); ctx.arc(0, -13, 6.5, 0, TAU); fs(ctx, F('#f0d8b0'), OL); ctx.fillStyle = F('#e8e0d0'); ctx.beginPath(); ctx.moveTo(-6, -11); ctx.quadraticCurveTo(0, -2, 6, -11); ctx.lineTo(5, -8); ctx.quadraticCurveTo(0, 1, -5, -8); ctx.fill();
  ctx.fillStyle = '#3a2a10'; circ(ctx, 2.6, -14, 1);
  ctx.save(); ctx.translate(5, -11); ctx.rotate(bl ? -0.5 : 0.2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, 2, 18, -6); ctx.lineTo(19, 2); ctx.quadraticCurveTo(10, 6, 0, 3); ctx.closePath(); fs(ctx, F(k2Lg(0, 0, 18, 0, '#e8d8a8', '#c8a050')), OL);
  ctx.strokeStyle = '#8a6a20'; ctx.lineWidth = 1; ln(ctx, 7, 0, 7, 4); ln(ctx, 12, -1, 12, 4);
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
