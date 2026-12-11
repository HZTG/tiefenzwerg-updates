/* ===== Tiefenzwerg 3.4 – Blutpentagramm, Blutkammer, Kult-Gegner, Ritual-Waffen ===== */
const RIT_COL = '#ff2a44', RIT_RGB = '255,42,68';
const RIT_CX = W / 2, RIT_CY = R.y + 300, RIT_PR = 150;          // großes Pentagramm in der Blutkammer
let ritZone = null;      // { x, y, t, act, used }
const ritPts = (cx, cy, r, rot = 0) => { const a = []; for (let k = 0; k < 5; k++) { const ang = -Math.PI / 2 + rot + k * TAU / 5; a.push([cx + Math.cos(ang) * r, cy + Math.sin(ang) * r]); } return a; };
const RIT_ORDER = [0, 2, 4, 1, 3, 0];

/* ---------- Kult-Gegner ---------- */
Object.assign(EN, {
  cultist:    { name: 'Kultist',            r: 15, hp: 85,   dmg: 50, speed: 80, xp: 16,  gold: 7 },
  cultpriest: { name: 'Blutpriester',       r: 16, hp: 135,  dmg: 55, speed: 52, xp: 24,  gold: 10 },
  cultlord:   { name: 'Hohepriester Skarn', r: 30, hp: 1300, dmg: 70, speed: 58, xp: 160, gold: 70, boss: true, jewels: 6 },
});
{
  const _bc = bulletCol;
  bulletCol = function (k) { return k === 'blood' ? '#ff2a44' : _bc(k); };
  const _deb = drawEBullet;
  drawEBullet = function (b) {
    if (b.kind !== 'blood') return _deb(b);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let k = 3; k >= 1; k--) { ctx.fillStyle = `rgba(255,30,60,${0.13 * (4 - k)})`; circ(ctx, b.x - b.vx * 0.022 * k, b.y - b.vy * 0.022 * k, b.r * (1 - k * 0.12)); }
    ctx.drawImage(glowSpr('#ff2a44'), b.x - b.r * 2.4, b.y - b.r * 2.4, b.r * 4.8, b.r * 4.8); ctx.restore();
    ctx.fillStyle = '#7a0010'; circ(ctx, b.x, b.y, b.r); ctx.fillStyle = '#ff3a50'; circ(ctx, b.x, b.y, b.r * 0.72); ctx.fillStyle = '#ffd0d8'; circ(ctx, b.x - b.r * 0.25, b.y - b.r * 0.25, b.r * 0.3);
  };
}
const cultMove = (e, a, want, side, sm, dt) => { const s = a + Math.PI / 2 * (e.seed > 50 ? 1 : -1); mv(e, (Math.cos(a) * want + Math.cos(s) * side) * e.speed * sm * dt, (Math.sin(a) * want + Math.sin(s) * side) * e.speed * sm * dt); };
AI.cultist = function (e, dt, sm) {
  const d = dist(e, p), a = angTo(e, p); e.t -= dt;
  if (e.state === 'cast') { if (e.t <= 0) { shootE(e, a, 235, 8, 'blood'); e.state = 'idle'; e.t = rand(1.5, 2.3); } return; }
  if (e.state === 'aim') { if (e.t <= 0) { e.state = 'lunge'; e.t = 0.3; e.vx = Math.cos(e.ang) * 340; e.vy = Math.sin(e.ang) * 340; sfx('shoot'); } return; }
  if (e.state === 'lunge') { mv(e, e.vx * sm * dt, e.vy * sm * dt); if (e.t <= 0) { e.state = 'idle'; e.t = rand(0.9, 1.4); } return; }
  cultMove(e, a, d > 170 ? 1 : d < 105 ? -0.7 : 0, 0.5, sm, dt);
  if (e.t <= 0) { if (d < 150) { e.state = 'aim'; e.t = 0.5; e.ang = a; } else { e.state = 'cast'; e.t = 0.55; } }
};
AI.cultpriest = function (e, dt, sm) {
  const d = dist(e, p), a = angTo(e, p); e.t -= dt;
  if (e.state === 'cast') {
    if (e.t <= 0) {
      if (e.spell === 'circle') for (let k = 0; k < 3; k++) addHz({ type: 'circle', x: clamp(p.x + (k ? rand(-80, 80) : 0), R.x + 30, R.x + R.w - 30), y: clamp(p.y + (k ? rand(-60, 60) : 0), R.y + 30, R.y + R.h - 30), r: 40, t: 1.0 + k * 0.18, dmg: e.dmg * 1.1, rgb: RIT_RGB });
      else for (let i = -2; i <= 2; i++) shootE(e, a + i * 0.2, 200, 8, 'blood');
      e.state = 'idle'; e.t = rand(2.2, 3.0);
    }
    return;
  }
  cultMove(e, a, d < 220 ? -1 : d > 330 ? 1 : 0, 0.35, sm, dt);
  if (e.t <= 0) { e.state = 'cast'; e.t = 0.8; e.spell = Math.random() < 0.5 ? 'circle' : 'fan'; }
};
AI.cultlord = function (e, dt, sm) {
  const d = dist(e, p), a = angTo(e, p), rage = e.hp < e.maxHp * 0.5; e.t -= dt;
  if (e.state === 'cast') {
    e.st -= dt; if (e.st <= 0 && e.onTick) e.onTick();
    if (e.t <= 0) { e.state = 'idle'; e.onTick = null; e.t = rage ? 0.8 : 1.3; }
    return;
  }
  cultMove(e, a, d > 280 ? 1 : d < 170 ? -0.8 : 0, 0.3, sm, dt);
  if (e.t > 0) return;
  const pat = ['ring', 'circles', 'fan', 'summon', 'blink'][(e.n++) % 5];
  const cast = (t, st, fn) => { e.state = 'cast'; e.t = t; e.st = st; e.onTick = fn; e.pat = pat; };
  if (pat === 'ring') { let w = 0; cast(1.5, 0.35, () => { const n = rage ? 18 : 13; for (let i = 0; i < n; i++) shootE(e, i * TAU / n + w * 0.22, 170, 9, 'blood'); w++; e.st = 0.5; }); }
  else if (pat === 'fan') cast(1.3, 0.3, () => { const n = rage ? 7 : 5, aa = angTo(e, p); for (let i = 0; i < n; i++) shootE(e, aa + (i - (n - 1) / 2) * 0.16, 230, 9, 'blood'); e.st = 0.45; });
  else if (pat === 'circles') cast(1.2, 0.2, () => {
    for (const [x, y] of ritPts(RIT_CX, RIT_CY, RIT_PR, time)) addHz({ type: 'circle', x, y, r: 46, t: 1.1, dmg: e.dmg, rgb: RIT_RGB });
    addHz({ type: 'circle', x: p.x, y: p.y, r: 50, t: 1.2, dmg: e.dmg * 1.2, rgb: RIT_RGB }); e.st = 99;
  });
  else if (pat === 'summon') cast(1.0, 0.5, () => {
    if (enemies.filter(x => x.hp > 0).length < 5) for (const [x, y] of ritPts(RIT_CX, RIT_CY, RIT_PR).slice(0, rage ? 3 : 2)) ritSpawn('cultist', x, y);
    toast('{skull} Skarn ruft seine Jünger!', RIT_COL); e.st = 99;
  });
  else cast(0.9, 0.35, () => {
    const [x, y] = pick(ritPts(RIT_CX, RIT_CY, RIT_PR));
    ritBurst(e.x, e.y, 0.6); e.x = x; e.y = y; ritBurst(x, y, 0.8); sfx('boom');
    const aa = angTo(e, p); for (let i = -1; i <= 1; i++) shootE(e, aa + i * 0.22, 240, 9, 'blood'); e.st = 99;
  });
};

/* ---------- Zeichnen der Kult-Gegner ---------- */
function cultEyes(g, x, y, col, s = 1) {
  g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(col), x - 9 * s, y - 7 * s, 22 * s, 14 * s); g.restore();
  g.fillStyle = col; g.beginPath(); g.ellipse(x, y, 1.6 * s, 1 * s, 0.2, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x + 5 * s, y + 0.4 * s, 1.6 * s, 1 * s, -0.2, 0, TAU); g.fill();
}
function cultRobe(g, fl, c1, c2, w, top, bot, sway) {
  const gr = g.createLinearGradient(0, top, 0, bot); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
  g.beginPath(); g.moveTo(-w * 0.45, top); g.quadraticCurveTo(-w * 0.75, bot * 0.4, -w + sway, bot);
  for (let k = 0; k <= 6; k++) g.lineTo(-w + sway + k * (2 * w / 6), bot + (k % 2 ? -3 : 1));
  g.quadraticCurveTo(w * 0.75, bot * 0.4, w * 0.45, top); g.closePath(); g.lineWidth = 1.4; fs(g, fl ? '#fff' : gr, OL);
}
function cultFace(e) { const a = e.state === 'aim' || e.state === 'lunge' ? e.ang : angTo(e, p); return Math.cos(a) >= 0 ? 1 : -1; }
XDRAW.cultist = (e, fl) => {
  const g = ctx, dir = cultFace(e), t = time + e.seed, sway = Math.sin(t * 6) * 1.5;
  g.save(); g.scale(dir, 1); g.lineJoin = 'round'; g.lineCap = 'round';
  cultRobe(g, fl, '#c02a3e', '#5a0a1a', 13, -6, 16, sway);
  g.fillStyle = '#c8a04a'; g.fillRect(-7, 3, 14, 2.2);
  g.strokeStyle = '#ff3a50'; g.lineWidth = 1; g.globalAlpha = 0.7; g.beginPath(); for (const [x, y] of ritPts(0, 9, 4.2).concat()) g.lineTo(x, y); g.closePath(); g.stroke(); g.globalAlpha = 1;
  // Kapuze
  g.beginPath(); g.moveTo(-10, -2); g.quadraticCurveTo(-12, -16, -2, -24); g.quadraticCurveTo(-4, -18, 2, -18); g.quadraticCurveTo(11, -16, 10, -2); g.closePath(); fs(g, fl ? '#fff' : '#9a1a2e', OL);
  g.strokeStyle = '#ff8a9a'; g.lineWidth = 1; g.beginPath(); g.moveTo(-8, -4); g.quadraticCurveTo(-10, -15, -2, -22); g.stroke();
  g.fillStyle = '#0a0204'; g.beginPath(); g.ellipse(1.5, -8, 6.5, 6.5, 0, 0, TAU); g.fill();
  cultEyes(g, -1.2, -9, e.state === 'aim' ? '#ffffff' : '#ff2a44');
  // Arm + Opferdolch
  const raise = e.state === 'cast' ? -8 : e.state === 'aim' || e.state === 'lunge' ? -2 : 0;
  g.strokeStyle = OL; g.lineWidth = 4.5; ln(g, 6, -1, 13, 2 + raise); g.strokeStyle = '#4a0814'; g.lineWidth = 3; ln(g, 6, -1, 13, 2 + raise);
  if (e.state === 'cast') { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ff2a44'), 5, -16 + raise * 0.3, 18, 18); g.restore(); g.fillStyle = '#ff3a50'; circ(g, 14, -7 + raise * 0.3, 3.2 + Math.sin(t * 20)); }
  else { g.save(); g.translate(14, 2 + raise); g.rotate(-0.5); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(7, -2, 12, 2); g.quadraticCurveTo(6, 0, 0, 2); g.closePath(); g.lineWidth = 1; fs(g, fl ? '#fff' : '#d8dce4', OL); g.fillStyle = '#3a2410'; g.fillRect(-3, -0.4, 3, 2.8); g.restore(); }
  if (e.state === 'aim') { g.strokeStyle = `rgba(255,40,60,${0.35 + Math.sin(time * 30) * 0.15})`; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(170 * Math.cos(e.ang) * dir, 170 * Math.sin(e.ang)); g.stroke(); }
  g.restore();
};
XDRAW.cultpriest = (e, fl) => {
  const g = ctx, dir = cultFace(e), t = time + e.seed, sway = Math.sin(t * 5) * 1.2, cast = e.state === 'cast';
  g.save(); g.scale(dir, 1); g.lineJoin = 'round'; g.lineCap = 'round';
  // Stab
  g.strokeStyle = OL; g.lineWidth = 3.6; ln(g, 12, 16, 12, -24); g.strokeStyle = '#3a2418'; g.lineWidth = 2.2; ln(g, 12, 16, 12, -24);
  g.fillStyle = '#e8e0cc'; g.beginPath(); g.moveTo(8, -24); g.lineTo(12, -30); g.lineTo(16, -24); g.lineTo(12, -21); g.closePath(); g.fill(); g.strokeStyle = OL; g.lineWidth = 1; g.stroke();
  const orb = cast ? 5 + Math.sin(t * 18) * 1.2 : 3.4;
  g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ff2a44'), 12 - orb * 4, -32 - orb * 4, orb * 8, orb * 8); g.restore();
  g.fillStyle = '#ff3a50'; circ(g, 12, -32, orb); g.fillStyle = '#ffd0d8'; circ(g, 11, -33, orb * 0.35);
  cultRobe(g, fl, '#8a1a5a', '#3a0624', 14, -8, 17, sway);
  g.strokeStyle = '#d8b04a'; g.lineWidth = 1.2; ln(g, 0, -6, 0, 15);
  g.save(); g.strokeStyle = '#ff3a50'; g.lineWidth = 1.1; g.globalAlpha = 0.85; g.beginPath(); for (const i of RIT_ORDER) { const [x, y] = ritPts(0, 4, 5)[i]; g.lineTo(x, y); } g.stroke(); g.restore();
  // hohe Spitzkapuze + Knochenmaske
  g.beginPath(); g.moveTo(-10, -4); g.quadraticCurveTo(-11, -20, -3, -34); g.lineTo(-1, -26); g.quadraticCurveTo(10, -20, 10, -4); g.closePath(); fs(g, fl ? '#fff' : '#6a103e', OL);
  g.beginPath(); g.moveTo(-6, -16); g.quadraticCurveTo(1, -21, 7, -16); g.lineTo(6, -6); g.quadraticCurveTo(1, -2, -5, -6); g.closePath(); fs(g, fl ? '#fff' : '#ece4d0', OL);
  g.fillStyle = '#1a0408'; g.beginPath(); g.ellipse(-2, -12, 2.2, 1.8, 0.2, 0, TAU); g.fill(); g.beginPath(); g.ellipse(4, -12, 2.2, 1.8, -0.2, 0, TAU); g.fill();
  cultEyes(g, -2, -12, '#ff2a44', 0.7);
  g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 0.8; for (let k = -2; k <= 3; k += 1.6) ln(g, k, -7, k, -5);
  if (cast) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${RIT_RGB},.7)`; g.lineWidth = 1.5; const k = t * 3; g.beginPath(); g.arc(0, 4, 22, k, k + 1.6); g.stroke(); g.beginPath(); g.arc(0, 4, 22, k + Math.PI, k + Math.PI + 1.6); g.stroke(); g.restore(); }
  g.restore();
};
XDRAW.cultlord = (e, fl) => {
  const g = ctx, dir = cultFace(e), t = time + e.seed, cast = e.state === 'cast', rage = e.hp < e.maxHp * 0.5;
  // schwebendes Siegel hinter ihm
  g.save(); g.translate(0, -18); g.rotate(t * 0.6); g.globalCompositeOperation = 'lighter';
  g.strokeStyle = `rgba(${RIT_RGB},${0.45 + Math.sin(t * 3) * 0.15 + (cast ? 0.3 : 0)})`; g.lineWidth = 2.2;
  g.beginPath(); g.arc(0, 0, 44, 0, TAU); g.stroke(); g.beginPath(); for (const i of RIT_ORDER) { const [x, y] = ritPts(0, 0, 42)[i]; g.lineTo(x, y); } g.stroke();
  g.restore();
  g.save(); g.scale(dir, 1); g.scale(1.9, 1.9); g.lineJoin = 'round'; g.lineCap = 'round';
  const sway = Math.sin(t * 4) * 1.2;
  // Blutkugeln im Orbit
  for (let k = 0; k < 5; k++) { const a = t * (rage ? 2.4 : 1.4) + k * TAU / 5, x = Math.cos(a) * 20, y = -4 + Math.sin(a) * 7; if (Math.sin(a) < 0) { g.fillStyle = '#ff3a50'; circ(g, x, y, 2.2); } }
  cultRobe(g, fl, '#3a0a18', '#140208', 15, -8, 17, sway);
  g.strokeStyle = '#ff3a50'; g.lineWidth = 1; g.globalAlpha = 0.8; g.beginPath(); g.moveTo(-14, 16); g.lineTo(14, 16); g.stroke(); g.globalAlpha = 1;
  g.strokeStyle = '#e0b84a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-7, -6); g.lineTo(0, 15); g.lineTo(7, -6); g.stroke();
  g.fillStyle = '#e0b84a'; for (const y of [0, 6, 12]) circ(g, 0, y, 0.9);
  // Arme
  const up = cast ? -12 : 0;
  for (const s of [-1, 1]) { g.strokeStyle = OL; g.lineWidth = 4.5; ln(g, s * 7, -3, s * 15, 4 + up); g.strokeStyle = '#30061a'; g.lineWidth = 3; ln(g, s * 7, -3, s * 15, 4 + up); g.fillStyle = '#c8b8a8'; circ(g, s * 15, 4 + up, 1.8); }
  if (cast) { g.save(); g.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) g.drawImage(glowSpr('#ff2a44'), s * 15 - 9, up - 5, 18, 18); g.restore(); }
  // Kapuze, Schädelmaske, Hörnerkrone
  g.beginPath(); g.moveTo(-11, -4); g.quadraticCurveTo(-13, -20, 0, -25); g.quadraticCurveTo(13, -20, 11, -4); g.closePath(); fs(g, fl ? '#fff' : '#5a0c20', OL);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 5, -22); g.quadraticCurveTo(s * 16, -28, s * 15, -40); g.quadraticCurveTo(s * 11, -30, s * 2, -25); g.closePath(); fs(g, fl ? '#fff' : '#e8dcc0', OL); }
  g.beginPath(); g.moveTo(-6.5, -17); g.quadraticCurveTo(0, -22, 6.5, -17); g.lineTo(5.5, -6); g.quadraticCurveTo(0, -2, -5.5, -6); g.closePath(); fs(g, fl ? '#fff' : '#f0e8d4', OL);
  g.fillStyle = '#100204'; g.beginPath(); g.ellipse(-2.6, -12.5, 2.4, 2, 0.2, 0, TAU); g.fill(); g.beginPath(); g.ellipse(2.6, -12.5, 2.4, 2, -0.2, 0, TAU); g.fill();
  cultEyes(g, -2.6, -12.5, rage ? '#ffd040' : '#ff2a44', 0.75);
  g.fillStyle = '#ff2a44'; g.beginPath(); g.moveTo(0, -20); g.lineTo(1.5, -17.5); g.lineTo(0, -15.5); g.lineTo(-1.5, -17.5); g.closePath(); g.fill();
  for (let k = 0; k < 5; k++) { const a = t * (rage ? 2.4 : 1.4) + k * TAU / 5, x = Math.cos(a) * 20, y = -4 + Math.sin(a) * 7; if (Math.sin(a) >= 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ff2a44'), x - 6, y - 6, 12, 12); g.restore(); g.fillStyle = '#ff3a50'; circ(g, x, y, 2.4); } }
  g.restore();
};

/* ---------- Effekte ---------- */
function ritBurst(x, y, s = 1) {
  effects.push({ type: 'ring', x, y, r: 70 * s, life: 0.5, max: 0.5, col: RIT_RGB });
  effects.push({ type: 'ring', x, y, r: 40 * s, life: 0.35, max: 0.35, col: '255,220,220' });
  spark(x, y, RIT_COL, Math.round(18 * s), 240, 3.5, 0.55);
  for (let i = 0; i < 14 * s; i++) amb.push({ k: 'ember', x: x + rand(-14, 14), y: y + rand(-6, 6), vx: rand(-25, 25), vy: rand(-110, -50), life: rand(0.6, 1.1), max: 1.1 });
}
function ritSpawn(type, x, y) {
  const e = spawnEnemy(type, x, y, 0.75); ritBurst(x, y, type === 'cultlord' ? 1.6 : 0.8);
  run.secret.pillars.push({ x, y, t: 0, big: type === 'cultlord' });
  return e;
}

/* ---------- Pentagramm im normalen Raum ---------- */
function ritAllowed() {
  if (!run || run.daily || run.secret) return false;
  const k = rk(); if (k === 5 || k === ROOMS || run.room < 3) return false;
  if (run.endless) return run.room - (run.ritRoom || -99) >= 10;
  return !run.ritDone;
}
{
  const _rf = renderFloor;
  renderFloor = function () {
    const c = _rf.apply(this, arguments);
    ritZone = null;
    try {
      if (run && !run.secretBuild && ritAllowed() && (Math.random() < 0.045 || run.forceRit)) {
        run.forceRit = false;
        const s = rmSpot(Math.random, 58, R.y + 160, R.y + R.h - 200);
        if (s) {
          ritZone = { x: s.x, y: s.y, t: 0, act: -1, used: false, lit: 0 };
          const g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); ritFloorMark(g, s.x, s.y, 44, false);
          if (run.endless) run.ritRoom = run.room;
        }
      }
    } catch (err) { console.error(err); }
    return c;
  };
}
function ritFloorMark(g, x, y, r, big) {
  g.save();
  const bg = g.createRadialGradient(x, y, 4, x, y, r * 1.35); bg.addColorStop(0, 'rgba(60,0,8,.75)'); bg.addColorStop(0.7, 'rgba(40,0,6,.45)'); bg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = bg; g.beginPath(); g.arc(x, y, r * 1.35, 0, TAU); g.fill();
  g.strokeStyle = '#4a0610'; g.lineWidth = big ? 7 : 4; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
  g.strokeStyle = '#8a1020'; g.lineWidth = big ? 2.5 : 1.6; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.beginPath(); g.arc(x, y, r * 0.86, 0, TAU); g.stroke();
  const P = ritPts(x, y, r * 0.86);
  g.strokeStyle = '#3a040c'; g.lineWidth = big ? 6 : 3.5; g.beginPath(); for (const i of RIT_ORDER) g.lineTo(P[i][0], P[i][1]); g.stroke();
  g.strokeStyle = '#a01428'; g.lineWidth = big ? 2.2 : 1.4; g.stroke();
  g.lineCap = 'round'; g.strokeStyle = '#a01428'; g.lineWidth = big ? 2 : 1.2;
  const n = big ? 16 : 10; for (let k = 0; k < n; k++) { const a = k * TAU / n + 0.2; drawRune(g, k, x + Math.cos(a) * r * 0.93, y + Math.sin(a) * r * 0.93, big ? 1.1 : 0.55); }
  // Blutspritzer
  for (let k = 0; k < (big ? 22 : 7); k++) { const a = rand(0, TAU), d = rand(r * 0.3, r * 1.3); g.fillStyle = `rgba(${90 + rand(0, 60) | 0},0,10,${rand(0.35, 0.7)})`; ell(g, x + Math.cos(a) * d, y + Math.sin(a) * d, rand(2, big ? 9 : 5), rand(1.5, 4)); }
  // Kerzenstumpen an den Spitzen
  for (const [px, py] of ritPts(x, y, r * 1.08)) { g.fillStyle = 'rgba(0,0,0,.4)'; ell(g, px, py + 3, 5, 2); g.fillStyle = '#e8dcc0'; rr(g, px - 2.6, py - 7, 5.2, 9, 1.5); g.fill(); g.strokeStyle = OL; g.lineWidth = 0.8; g.stroke(); g.fillStyle = 'rgba(200,180,150,.9)'; ell(g, px + 1.6, py + 1, 1.2, 2.6); }
  if (big) for (let k = 0; k < 6; k++) { const a = rand(0, TAU), d = rand(r * 1.15, r * 1.45); g.save(); g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); g.scale(0.9, 0.9); g.fillStyle = '#e8e0cc'; circ(g, 0, 0, 5); g.fillRect(-3, 2, 6, 4); g.fillStyle = '#1a0a0a'; circ(g, -2, -0.5, 1.4); circ(g, 2, -0.5, 1.4); g.restore(); }
  g.restore();
}
function ritCandles(x, y, r, lit, k0) {
  const P = ritPts(x, y, r * 1.08);
  for (let i = 0; i < 5; i++) {
    if (lit <= i) continue;
    const [px, py] = P[i], f = Math.sin(time * 13 + i * 2.1) * 0.8;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glowSpr('#ff6a3a'), px - 16, py - 26, 32, 32); ctx.restore();
    ctx.fillStyle = '#ffb040'; ctx.beginPath(); ctx.moveTo(px - 2.2, py - 7); ctx.quadraticCurveTo(px + f, py - 16, px + 0.5 + f, py - 15); ctx.quadraticCurveTo(px + 2.4, py - 10, px + 2.2, py - 7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff2c0'; ell(ctx, px + f * 0.3, py - 9, 0.9, 2);
  }
}
/* Lebendiger Teil: Linien glühen, Ring dreht sich, Ritual-Animation */
function drawRitual(z) {
  const r = 44, f = clamp(z.t / RIT_TIME, 0, 1), awake = roomCleared;
  z.lit = awake ? Math.min(5, z.lit + 0.06) : 0;
  ritCandles(z.x, z.y, r, Math.floor(z.lit), 0);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const pulse = 0.5 + Math.sin(time * 3) * 0.25;
  if (awake) {
    ctx.globalAlpha = 0.35 + pulse * 0.4; ctx.drawImage(glowSpr('#ff2a44'), z.x - r * 1.6, z.y - r * 1.6, r * 3.2, r * 3.2);
    ctx.globalAlpha = 1; ctx.strokeStyle = `rgba(${RIT_RGB},${0.35 + pulse * 0.4})`; ctx.lineWidth = 2;
    const P = ritPts(z.x, z.y, r * 0.86, z.act >= 0 ? z.act * 3 : 0);
    ctx.beginPath(); for (const i of RIT_ORDER) ctx.lineTo(P[i][0], P[i][1]); ctx.stroke();
    // Fortschritt: Linien zeichnen sich nacheinander hell nach
    if (f > 0) {
      const segs = f * 5; ctx.strokeStyle = '#ffd0d8'; ctx.lineWidth = 3.5; ctx.shadowColor = RIT_COL;
      ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]);
      for (let s = 0; s < 5; s++) { const a = P[RIT_ORDER[s]], b = P[RIT_ORDER[s + 1]], q = clamp(segs - s, 0, 1); if (q <= 0) break; const x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q; ctx.lineTo(x, y); if (q < 1) { ctx.stroke(); ctx.drawImage(glowSpr('#ffffff'), x - 12, y - 12, 24, 24); ctx.beginPath(); ctx.moveTo(x, y); } }
      ctx.stroke();
    }
    // Runenring dreht sich
    const sp = z.act >= 0 ? 6 + z.act * 10 : 0.6 + f * 4; ctx.strokeStyle = `rgba(255,120,140,${0.5 + f * 0.5})`; ctx.lineWidth = 1.4;
    for (let k = 0; k < 10; k++) { const a = k * TAU / 10 + time * sp * 0.2; drawRune(ctx, k, z.x + Math.cos(a) * (r + 12), z.y + Math.sin(a) * (r + 12) * 0.9, 0.6); }
  }
  if (z.act >= 0) {
    const k = z.act, up = clamp(k / 0.5, 0, 1);
    // fünf Strahlen von den Spitzen zur Mitte
    for (const [px, py] of ritPts(z.x, z.y, r * 1.08)) { ctx.strokeStyle = `rgba(255,60,80,${0.8 * up})`; ctx.lineWidth = 3; ln(ctx, px, py - 10, z.x + (px - z.x) * (1 - up), z.y + (py - z.y) * (1 - up)); }
    // Blutsäule
    if (k > 0.4) {
      const h = (k - 0.4) * 900, w = 22 + Math.sin(k * 30) * 4 + (k - 0.4) * 30;
      const cg = ctx.createLinearGradient(z.x - w, 0, z.x + w, 0); cg.addColorStop(0, 'rgba(255,0,40,0)'); cg.addColorStop(0.5, 'rgba(255,40,70,.85)'); cg.addColorStop(1, 'rgba(255,0,40,0)');
      ctx.fillStyle = cg; ctx.fillRect(z.x - w, z.y - h, w * 2, h); ctx.fillStyle = 'rgba(255,220,225,.85)'; ctx.fillRect(z.x - 4, z.y - h, 8, h);
      for (let i = 0; i < 3; i++) { const rr_ = ((k * 160 + i * 50) % 150) + 20; ctx.strokeStyle = `rgba(${RIT_RGB},${1 - rr_ / 170})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(z.x, z.y, rr_, rr_ * 0.45, 0, 0, TAU); ctx.stroke(); }
    }
    if (k > 1.0) { ctx.globalAlpha = clamp((k - 1.0) * 1.6, 0, 0.75); ctx.fillStyle = '#5a0010'; ctx.fillRect(0, 0, W, H); }
  }
  ctx.restore();
  if (f > 0 && f < 1 && z.act < 0) hudText('Das Ritual beginnt…', z.x, z.y - r - 20, '800 11px system-ui, sans-serif', '#ffb0bc', 'center');
}
const RIT_TIME = 1.8;

/* ---------- Logik ---------- */
let ritLock = false;
{
  const _gi = getInput;
  getInput = function () { const i = _gi.apply(this, arguments); return ritLock ? { x: 0, y: 0 } : i; };
  const _mr = moreRooms;
  moreRooms = function () { if (run && run.secret) return false; return _mr(); };
  const _br = buildRoom;
  buildRoom = function () { ritLock = false; _br.apply(this, arguments); };
}
{
  const _ru = runeUpdate;
  runeUpdate = function (dt) {
    _ru(dt);
    if (!run || !p || state !== 'play') return;
    const z = ritZone;
    if (z && !z.used && !run.secret) {
      const inside = Math.hypot(p.x - z.x, (p.y - z.y) * 1.1) < 42;
      if (z.act >= 0) {
        z.act += dt; p.inv = Math.max(p.inv, 0.5);
        if (Math.random() < dt * 40) amb.push({ k: 'ember', x: z.x + rand(-30, 30), y: z.y + rand(-12, 12), vx: rand(-20, 20), vy: rand(-160, -60), life: 0.9, max: 0.9 });
        if (z.act > 0.45 && !z.boom) { z.boom = true; shake = Math.max(shake, 14); hitStop = 0.06; sfx('boom'); ritBurst(z.x, z.y, 1.6); }
        if (z.act > 1.35 && !fadeDir) { z.used = true; fadeDir = 1; fadeCb = () => enterSecret(z); }
        return;
      }
      if (!roomCleared) { if (inside && !z.warned) { z.warned = true; toast('{skull} Ein Blutpentagramm… es schläft, solange hier noch Gegner leben.', '#ff8a9a'); } return; }
      if (!z.woke) { z.woke = true; sfx('alarm'); toast('{skull} Das Blutpentagramm glüht auf! Stell dich hinein …', RIT_COL); }
      if (inside) {
        z.t += dt;
        if (Math.random() < dt * 14) amb.push({ k: 'sparkle', x: z.x + rand(-34, 34), y: z.y + rand(-30, 30), vx: 0, vy: -40, life: 0.8, max: 0.8, col: '#ff4a5a' });
        if (z.t >= RIT_TIME) { z.act = 0; ritLock = true; p.x = z.x; p.y = z.y + 4; sfx('level'); toast('{skull} Das Ritual ist vollzogen – die Blutkammer öffnet sich!', RIT_COL); }
      } else z.t = Math.max(0, z.t - dt * 2);
    }
    if (run.secret) secretUpdate(dt);
  };
  const _rd = runeDraw;
  runeDraw = function () {
    if (run && run.secret) drawSecret();
    else if (ritZone && !ritZone.used) drawRitual(ritZone);
    _rd();
  };
}

/* ---------- Blutkammer ---------- */
const CULT_THEME = { name: 'Blutkammer', floor: '#4a2228', wall: '#1a080c', rock: '#4a2a30', accent: '#ff3048', dark: 'rgba(16,0,4,0.42)', glow: '#ff2a3a', bullet: 'blood', mush: '#ff4a5a', critter: 'rat', props: ['bones', 'lantern', 'bones', 'crate'] };
function enterSecret(z) {
  ritLock = false;
  const snap = { CH, obstacles, torches, floorCanvas, hazards, roomZones, glowProps, emitters, lights, decals, critters, pickups, roomCleared, z, px: z.x, py: z.y + 50 };
  run.ritDone = true; save.ritRuns = (save.ritRuns || 0) + 1; persist();
  CH = Object.assign({}, CH, CULT_THEME);
  enemies = []; pshots = []; ebullets = []; pickups = []; parts = []; texts = []; effects = []; pendingVolleys = []; critters = []; amb = []; decals = []; hazards = [];
  obstacles = [];
  run.secretBuild = true; try { floorCanvas = renderFloor(); } finally { run.secretBuild = false; }
  roomZones = []; ritZone = null;
  const g = floorCanvas.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); ritFloorMark(g, RIT_CX, RIT_CY, RIT_PR + 20, true);
  for (const [x, y] of ritPts(RIT_CX, RIT_CY, (RIT_PR + 20) * 1.08)) glowProps.push({ x, y: y - 10, r: 46, col: '255,90,60', sp: 3 });
  glowProps.push({ x: RIT_CX, y: RIT_CY, r: 120, col: RIT_RGB, sp: 1.2 });
  run.secret = { snap, wave: 0, t: 1.4, done: false, ret: null, pillars: [], lootT: 0 };
  roomCleared = true; roomTime = 0;
  p.x = W / 2; p.y = R.y + R.h - 70; p.inv = 1.5;
  shake = 10; sfx('boom');
  toast('{skull} Die Blutkammer! Zerschlage den Kult, um zurückzukehren.', RIT_COL);
  for (let i = 0; i < 34; i++) amb.push({ k: 'dust', x: rand(R.x, R.x + R.w), y: rand(R.y, R.y + R.h), vx: rand(-6, 6), vy: rand(-8, 2), ph: rand(0, TAU), s: rand(0.8, 2) });
}
{
  const _rk = rk;
  rk = function () { return run && run.secretBuild ? 5 : _rk(); };
}
const CULT_WAVES = [
  ['cultist', 'cultist', 'cultist', 'cultist', 'cultist'],
  ['cultist', 'cultpriest', 'cultist', 'cultpriest', 'cultist'],
  ['cultlord', 'cultist', 'cultist'],
];
function secretUpdate(dt) {
  const S = run.secret;
  for (const pl of S.pillars) pl.t += dt; S.pillars = S.pillars.filter(pl => pl.t < 0.9);
  if (Math.random() < dt * 6) amb.push({ k: 'ember', x: RIT_CX + rand(-RIT_PR, RIT_PR), y: RIT_CY + rand(-RIT_PR, RIT_PR) * 0.8, vx: rand(-8, 8), vy: rand(-50, -20), life: 1.2, max: 1.2 });
  if (S.done) {
    if (S.ret) {
      const R_ = S.ret; R_.age += dt;
      const inside = Math.hypot(p.x - RIT_CX, p.y - RIT_CY) < 40 && R_.age > 1;
      if (inside) { R_.t += dt; if (R_.t > 1.1 && !fadeDir) { fadeDir = 1; fadeCb = leaveSecret; R_.t = -99; } } else if (R_.t > 0) R_.t = Math.max(0, R_.t - dt * 2);
    } else if ((S.lootT += dt) > 2.2) { S.ret = { t: 0, age: 0 }; sfx('door'); toast('{check} Das Pentagramm führt dich zurück – stell dich in die Mitte.', '#ffb0bc'); }
    return;
  }
  if (enemies.some(e => !e.passive && e.hp > 0)) return;
  S.t -= dt; if (S.t > 0) return;
  if (S.wave >= CULT_WAVES.length) { secretReward(); S.done = true; return; }
  const wv = CULT_WAVES[S.wave++], P = ritPts(RIT_CX, RIT_CY, RIT_PR);
  wv.forEach((type, i) => { const [x, y] = type === 'cultlord' ? [RIT_CX, RIT_CY] : P[(i + S.wave) % 5]; const e = ritSpawn(type, x, y); if (type === 'cultlord') e.n = 0; });
  sfx('alarm'); shake = Math.max(shake, 6);
  toast(S.wave === CULT_WAVES.length ? '{skull} Hohepriester Skarn erhebt sich aus dem Blut!' : `{skull} Welle ${S.wave}/${CULT_WAVES.length}: Der Kult greift an!`, RIT_COL);
  S.t = 1.2;
}
const RIT_KEYS = [];
function secretReward() {
  const ch = run.ch, cx = RIT_CX, cy = RIT_CY;
  ritBurst(cx, cy, 2); shake = 12; sfx('chest'); sfx('level');
  for (let i = 0; i < 18; i++) dropPickup('gold', cx + rand(-30, 30), cy + rand(-20, 20), Math.round((5 + ch * 3) * (p.goldMul || 1)));
  const gems = 8 + ch * 3; run.gems += gems; addText(cx, cy - 60, `+${gems} {gem}`, '#8fe6ff', true);
  dropPickup('chest', cx - 40, cy, rollTier([0, 45, 42, 13]));
  if (Math.random() < 0.5) dropPickup('chest', cx + 40, cy, rollTier([30, 50, 20, 0]));
  save.slotCoins = (save.slotCoins || 0) + 1; addText(cx, cy - 84, '+1 {lcoin} Glücksmünze', '#ffd34d', true);
  // Ritual-Waffe: 1 zu 5, spätestens beim 7. Ritual ohne
  save.ritPity = (save.ritPity || 0) + 1;
  if (Math.random() < 0.2 || save.ritPity >= 7) {
    save.ritPity = 0;
    const k = pick(RIT_KEYS), it = makeBossItem(k); dropWeapon(cx, cy - 20, it);
    effects.push({ type: 'ring', x: cx, y: cy, r: 200, life: 1, max: 1, col: RIT_RGB });
    toast(`{skull} RITUAL-WAFFE: ${WTYPES[k].name}!`, RIT_COL);
  }
  // Charakter: Blutpriester-Outfit
  if (!save.outfits.includes('blutpriester') && (Math.random() < 0.25 || save.ritRuns >= 4)) {
    save.outfits.push('blutpriester');
    effects.push({ type: 'ring', x: p.x, y: p.y, r: 160, life: 1, max: 1, col: '255,200,90' });
    toast('{helmet} NEUES OUTFIT: Blutpriester! (Set mit Ritual-Waffen)', '#ffcf6b');
  }
  toast('{check} Der Kult ist zerschlagen! Beute der Blutkammer …', '#9be070');
  persist();
}
function leaveSecret() {
  const S = run.secret, s = S.snap;
  // liegengebliebene Beute einsammeln
  for (const k of pickups) { if (k.type === 'gold') run.gold += k.val; else if (k.type === 'weapon' && k.item) collectWeapon(k.item); else if (k.type === 'chest') s.pickups.push(Object.assign(k, { x: s.px, y: s.py - 30, t: 0 })); }
  CH = s.CH; obstacles = s.obstacles; torches = s.torches; floorCanvas = s.floorCanvas; hazards = []; roomZones = s.roomZones; glowProps = s.glowProps; emitters = s.emitters; lights = s.lights; decals = s.decals; critters = s.critters;
  enemies = []; pshots = []; ebullets = []; pickups = s.pickups; parts = []; texts = []; effects = []; amb = [];
  roomCleared = s.roomCleared; ritZone = s.z; ritZone.used = true;
  run.secret = null;
  p.x = s.px; p.y = s.py; p.inv = 1.2;
  ritBurst(p.x, p.y, 1.2); sfx('level');
  toast('{door} Zurück aus der Blutkammer – weiter geht\'s!', '#ffb0bc');
  persist();
}
function drawSecret() {
  const S = run.secret, pulse = 0.5 + Math.sin(time * 2.2) * 0.25;
  ritCandles(RIT_CX, RIT_CY, RIT_PR + 20, 5);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const P = ritPts(RIT_CX, RIT_CY, (RIT_PR + 20) * 0.86);
  ctx.strokeStyle = `rgba(${RIT_RGB},${0.25 + pulse * 0.35})`; ctx.lineWidth = 3; ctx.beginPath(); for (const i of RIT_ORDER) ctx.lineTo(P[i][0], P[i][1]); ctx.stroke();
  // wandernde Lichtfunken entlang der Linien
  for (let k = 0; k < 3; k++) { const q = ((time * 0.35 + k / 3) % 1) * 5, s = Math.floor(q), f = q - s, a = P[RIT_ORDER[s]], b = P[RIT_ORDER[s + 1]]; const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f; ctx.drawImage(glowSpr('#ff6a7a'), x - 14, y - 14, 28, 28); }
  ctx.strokeStyle = `rgba(255,120,140,${0.3 + pulse * 0.3})`; ctx.lineWidth = 1.6;
  for (let k = 0; k < 16; k++) { const a = k * TAU / 16 + time * 0.15; drawRune(ctx, k, RIT_CX + Math.cos(a) * (RIT_PR + 36), RIT_CY + Math.sin(a) * (RIT_PR + 36), 0.9); }
  for (const pl of S.pillars) { const f = 1 - pl.t / 0.9, w = (pl.big ? 40 : 18) * f; const gr = ctx.createLinearGradient(pl.x - w, 0, pl.x + w, 0); gr.addColorStop(0, 'rgba(255,0,40,0)'); gr.addColorStop(0.5, `rgba(255,60,90,${0.85 * f})`); gr.addColorStop(1, 'rgba(255,0,40,0)'); ctx.fillStyle = gr; ctx.fillRect(pl.x - w, pl.y - 320, w * 2, 320); }
  if (S.ret) {
    const R_ = S.ret, f = clamp(R_.age / 0.8, 0, 1), prog = clamp(R_.t / 1.1, 0, 1);
    ctx.globalAlpha = f; ctx.drawImage(glowSpr('#ffffff'), RIT_CX - 70, RIT_CY - 70, 140, 140); ctx.drawImage(glowSpr('#ff2a44'), RIT_CX - 110, RIT_CY - 110, 220, 220);
    for (let i = 0; i < 3; i++) { ctx.strokeStyle = i === 1 ? '#ffffff' : RIT_COL; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(RIT_CX, RIT_CY, 30 + i * 9, time * (2 + i) + i, time * (2 + i) + i + 4.2); ctx.stroke(); }
    if (prog > 0) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(RIT_CX, RIT_CY, 56, -Math.PI / 2, -Math.PI / 2 + TAU * prog); ctx.stroke(); }
  }
  ctx.restore();
  if (S.ret) hudText(S.ret.t > 0 ? 'Rückkehr…' : '↓ Zurück durchs Pentagramm ↓', RIT_CX, RIT_CY - 72 + Math.sin(time * 4) * 3, '900 12px system-ui, sans-serif', '#ffd0d8', 'center');
}
/* Lauf endet in der Blutkammer: nichts weiter zu tun, run wird verworfen */

/* ---------- Ritual-Waffen ---------- */
const RIT_DEF = [
  ['opferdolch', 'dagger', 'Opferdolch des Blutmonds', 'Gekrümmte Klinge aus dem Pentagramm', '#ff2a44', 'flame'],
  ['blutsichel', 'axe', 'Blutsichel', 'Kreisende Sichel, die nach Blut dürstet', '#d01438', 'flame'],
  ['blutstern', 'disc', 'Blutstern', 'Fünfzackiger Wurfstern, der zum Werfer zurückkehrt', '#ff4a6a', 'flame'],
];
for (const [k, base, name, desc, tint, fx] of RIT_DEF) {
  const B = WTYPES[base];
  const w = Object.assign({}, B, { name, desc: desc + ' · Blutpakt: Treffer heilen dich · Blutrausch: jeder Kill +4 % Schaden (bis 10×)', ic: `{w_${k}}`, base, tint, slot: true, bossW: true, ritW: true, bfx: fx, col: tint });
  w.atk = +(B.atk * 1.45).toFixed(3); w.aspd = +(B.aspd * 1.0).toFixed(3); w.crit = (B.crit || 0) + 0.06;
  WTYPES[k] = w; LEGEND_NAMES[k] = name; MYTHIC_NAMES[k] = name;
  BW[k] = { key: k, ref: 'r', rar: 4, outfit: 'blutpriester', setName: 'Blutpakt', fx, tint, elem: 'fire', ritual: true };
  RIT_KEYS.push(k);
}
/* Blutpakt-Lebensraub: höchstens alle 0,4 s */
{
  const _he = hitEnemy;
  hitEnemy = function (e, s) {
    const r = _he.apply(this, arguments);
    try {
      if (s && BW[s.kind] && BW[s.kind].ritual && p && p.hp < p.maxHp && time - (p.ritHeal || 0) > 0.3) {
        p.ritHeal = time; const h = Math.round(p.maxHp * 0.02 * (p.healMul || 1)); p.hp = Math.min(p.maxHp, p.hp + h);
        if (Math.random() < 0.3) addText(p.x, p.y - 34, `+${h}`, '#ff7a8a');
      }
    } catch (err) { }
    return r;
  };
  const _dws = drawWeaponShape;
  drawWeaponShape = function (g, type, metal, elemCol) {
    const B = BW[type];
    if (!B || !B.ritual) return _dws(g, type, metal, elemCol);
    // Boss-Krone übermalen wir mit einem Pentagramm-Siegel
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.55; g.drawImage(glowSpr(B.tint), -26, -26, 52, 52); g.restore();
    const bw = BW[type]; delete BW[type];
    try { _dws(g, type, metal, elemCol); } finally { BW[type] = bw; }
    g.save(); g.translate(-11, 11); g.strokeStyle = OL; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 5.2, 0, TAU); g.stroke(); g.fillStyle = '#3a0610'; g.fill();
    g.strokeStyle = '#ff3a50'; g.lineWidth = 1.1; g.beginPath(); for (const i of RIT_ORDER) { const [x, y] = ritPts(0, 0, 4.3)[i]; g.lineTo(x, y); } g.stroke(); g.restore();
  };
}

/* ---------- Charakter: Blutpriester ---------- */
{
  const o = { id: 'blutpriester', rar: 4, ritual: true, name: 'Blutpriester', cost: 0, atk: 0.2, hp: 0.15, crit: 0.08, bonusTxt: '+20 % Angriff, +15 % Leben, +8 % Krit', helmet: 'hood', helm: '#5a0a1a', body: '#6a0e1e', body2: '#2a040c',
    trim: '#d8b04a', beard: '#1a1a1e', beard2: '#08080a', beardStyle: 'forked', ring: '#ff3a50', skin: '#e0c0b0', boots: '#140406', cuff: '#d8b04a', cape: '#1a0208', capeTrim: '#ff3a50', pauldron: '#3a0610', detail: 'shadow', glow: '#ff3a50' };
  OUTFITS.push(o); OUTFIT[o.id] = o;
  const _dd = drawDwarf;
  drawDwarf = function (g, x, y, face, sc, o_, st) {
    if (!o_ || o_.id !== 'blutpriester') return _dd(g, x, y, face, sc, o_, st);
    const t = (st && st.t) || time;
    g.save(); g.translate(x, y); g.scale(sc, sc);
    // schwebendes Siegel hinter dem Zwerg
    g.save(); g.translate(0, -8); g.rotate(t * 0.5); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,50,70,${0.45 + Math.sin(t * 3) * 0.15})`; g.lineWidth = 1.4;
    g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.stroke(); g.beginPath(); for (const i of RIT_ORDER) { const [px, py] = ritPts(0, 0, 24)[i]; g.lineTo(px, py); } g.stroke(); g.restore();
    g.restore();
    _dd(g, x, y, face, sc, o_, st);
    g.save(); g.translate(x, y); g.scale(face * sc, sc);
    // glühende Augen unter der Kapuze + Blutstropfen-Orbit
    g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ff2a44'), -9, -17, 22, 12); g.restore();
    for (let k = 0; k < 3; k++) { const a = t * 1.8 + k * TAU / 3; const px = Math.cos(a) * 17, py = -2 + Math.sin(a) * 6; if (Math.sin(a) > -0.2) { g.fillStyle = '#ff3a50'; g.beginPath(); g.moveTo(px, py - 3); g.quadraticCurveTo(px + 2.2, py + 0.5, px, py + 1.8); g.quadraticCurveTo(px - 2.2, py + 0.5, px, py - 3); g.fill(); } }
    g.restore();
  };
}
/* Garderobe: Blutpriester nur aus der Blutkammer */
{
  const _rw = renderWardrobe;
  renderWardrobe = function () {
    _rw();
    $('pageBody').querySelectorAll('.ocard').forEach(card => {
      const cv = card.querySelector('canvas[data-o]'), o = cv && OUTFIT[cv.dataset.o]; if (!o || o.id !== 'blutpriester') return;
      const tag = document.createElement('div'); tag.className = 'setTag' + (activeSet() && activeSet().ritual ? ' on' : ''); tag.innerHTML = '{set} Set mit Ritual-Waffen'; card.querySelector('.small').after(tag);
      if (save.outfits.includes(o.id)) return;
      const btn = card.querySelector('[data-buyo]'); const t2 = document.createElement('span'); t2.className = 'small dq'; t2.textContent = '{skull} Nur aus der Blutkammer (Pentagramm)';
      if (btn) btn.replaceWith(t2);
    });
  };
}

/* ---------- 3.4.1: Ritual-Waffen sind mythisch + Blutrausch ---------- */
for (const it of save.inv || []) if (BW[it.type] && BW[it.type].ritual && it.rar < 4) { it.rar = 4; it.elem = it.elem || 'fire'; }
persist();
function ritWeaponOn() { const it = typeof equippedItem === 'function' && equippedItem(); return !!(it && BW[it.type] && BW[it.type].ritual); }
{
  const _ke = killEnemy;
  killEnemy = function (e) {
    const r = _ke.apply(this, arguments);
    try {
      if (run && p && ritWeaponOn()) {
        const before = p.ritStacks || 0; p.ritStacks = Math.min(10, before + 1); p.ritT = 5;
        if (p.ritStacks !== before) addText(p.x, p.y - 44, `Blutrausch ×${p.ritStacks}`, '#ff4a5a');
        if (p.ritStacks === 10 && before === 9) { effects.push({ type: 'ring', x: p.x, y: p.y, r: 80, life: 0.5, max: 0.5, col: RIT_RGB }); sfx('level'); }
      }
    } catch (err) { }
    return r;
  };
  const _pd = playerDamage;
  playerDamage = function () { const r = _pd.apply(this, arguments); if (p && p.ritStacks && r && typeof r.d === 'number') r.d *= 1 + p.ritStacks * 0.04; return r; };
  const _ru = runeUpdate;
  runeUpdate = function (dt) {
    _ru(dt);
    if (p && p.ritStacks) { p.ritT -= dt; if (p.ritT <= 0) { p.ritStacks--; p.ritT = p.ritStacks ? 0.8 : 0; } }
  };
  const _rd = runeDraw;
  runeDraw = function () {
    _rd();
    if (p && p.ritStacks && state === 'play') {
      const k = p.ritStacks / 10, pu = 0.6 + Math.sin(time * 8) * 0.3;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.35 + k * 0.4; ctx.drawImage(glowSpr('#ff2a44'), p.x - 26 - k * 14, p.y - 10 - k * 8, 52 + k * 28, 40 + k * 16);
      ctx.strokeStyle = `rgba(${RIT_RGB},${pu})`; ctx.lineWidth = 2; ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 14, 20 + k * 6, 7 + k * 2, 0, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke();
      ctx.restore();
    }
  };
}
