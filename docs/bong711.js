'use strict';
/* ===== Tiefenzwerg 7.1.1 – Blubber-Bong pustet richtige Nebelwolken =====
   Jeder Zug: ein dicker Schwall Qualm aus der Bong in Schussrichtung.
   Jede platzende Blase: ein flächiges Nebelfeld, das ein paar Sekunden wabert, langsam aufquillt,
   Gegner darin verlangsamt und mit leichtem Regenbogen-Schimmer leuchtet. Wolken liegen am Boden UND
   als dünner Schleier über den Gegnern – wie echter Nebel. */
const BN = { puffs: [], fields: [] };
const BN_MAX = 120;
function bnPuff(x, y, vx, vy, r0, r1, life, col) {
  if (BN.puffs.length >= BN_MAX) BN.puffs.splice(0, BN.puffs.length - BN_MAX + 1);
  BN.puffs.push({ x, y, vx, vy, r0, r1, life, t: 0, col: col || QM_SMOKE[(Math.random() * 4) | 0], rot: Math.random() * TAU, sp: rand(-0.6, 0.6), sq: rand(0.55, 0.8), psy: Math.random() < 0.3 ? (Math.random() * 6) | 0 : -1 });
}
function bnExhale(a) { // Schwall aus dem Mundstück
  const lo = typeof GFX !== 'undefined' && GFX.particles === 0;
  const hx = p.x + Math.cos(a) * 14, hy = p.y - 8 + Math.sin(a) * 10, n = lo ? 5 : 10;
  for (let i = 0; i < n; i++) {
    const aa = a + rand(-0.6, 0.6), v = rand(60, 190);
    bnPuff(hx + rand(-4, 4), hy + rand(-4, 4), Math.cos(aa) * v, Math.sin(aa) * v - rand(4, 18), rand(5, 8), rand(20, 34), rand(1.3, 2));
  }
  bnPuff(hx, hy, Math.cos(a) * 40, Math.sin(a) * 40 - 10, 8, 38, 1.6, '#e6f6ea'); // Kern
}
function bnField(x, y, R) { // flächiges Nebelfeld beim Platzen
  for (const f of BN.fields) if (f.t < 0.35 && Math.hypot(f.x - x, f.y - y) < R * 0.6) return; // Flächen-Treffer: nicht stapeln
  if (BN.fields.length > 10) BN.fields.shift();
  R *= 1.15; BN.fields.push({ x, y, R, t: 0, life: 3.4 });
  const lo = typeof GFX !== 'undefined' && GFX.particles === 0, n = lo ? 7 : 14;
  for (let i = 0; i < n; i++) {
    const a = i * TAU / n + rand(-0.3, 0.3), d = rand(0.15, 0.85) * R, v = rand(14, 34);
    bnPuff(x + Math.cos(a) * d * 0.4, y + Math.sin(a) * d * 0.3, Math.cos(a) * v * 1.4, Math.sin(a) * v * 0.8 - 4, rand(8, 12), rand(26, 42), rand(2.8, 3.4));
  }
  bnPuff(x, y, 0, -6, 12, R * 0.8, 3.2, '#d8efdc');
}
function bnAlpha(q) { const k = q.t / q.life; return Math.min(1, q.t / 0.18) * (k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45); }
function bnDraw(top) {
  if (!BN.puffs.length) return;
  ctx.save();
  for (const q of BN.puffs) {
    const k = q.t / q.life, r = q.r0 + (q.r1 - q.r0) * (1 - Math.pow(1 - Math.min(1, k * 1.4), 2)), a = bnAlpha(q);
    if (a <= 0.01) continue;
    ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot + q.t * q.sp);
    ctx.globalAlpha = a * (top ? 0.12 : 0.42); // 7.4.5: durchsichtiger – Gegner bleiben gut zu sehen
    ctx.drawImage(qmPuffSpr(q.col), -r, -r * q.sq, r * 2, r * 2 * q.sq);
    if (q.psy >= 0 && !top) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.14; ctx.drawImage(qmPuffSpr(QM_PSY[(q.psy + Math.floor(q.t * 2)) % 6]), -r * 0.7, -r * 0.7 * q.sq, r * 1.4, r * 1.4 * q.sq); }
    ctx.restore();
  }
  ctx.restore();
}
{
  const _fv = fireVolley;
  fireVolley = function (t) {
    const r = _fv.apply(this, arguments);
    try { const WT = WTYPES[p.wtype]; if (WT && WT.blub && t) bnExhale(Math.atan2(t.y - p.y, t.x - p.x)); } catch (e) { }
    return r;
  };
  const _he = hitEnemy;
  hitEnemy = function (e, s) {
    const ex = e.x, ey = e.y, r = _he.apply(this, arguments);
    const wt = s && WTYPES[s.kind];
    if (wt && wt.blub) bnField(ex, ey, (wt.aoe && wt.aoe.r) || 62);
    return r;
  };
  const _u = update;
  update = function (dt) {
    _u.apply(this, arguments);
    if (state !== 'play') { if (state === 'menu') { BN.puffs.length = 0; BN.fields.length = 0; } return; }
    for (let i = BN.puffs.length - 1; i >= 0; i--) { const q = BN.puffs[i]; q.t += dt; if (q.t >= q.life) { BN.puffs.splice(i, 1); continue; }
      const dr = Math.exp(-2.2 * dt); q.vx *= dr; q.vy = q.vy * dr - 6 * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
    for (let i = BN.fields.length - 1; i >= 0; i--) { const f = BN.fields[i]; f.t += dt; if (f.t >= f.life) { BN.fields.splice(i, 1); continue; }
      const R = f.R * (0.7 + Math.min(1, f.t / 0.6) * 0.3);
      for (const e of enemies) { if (!(e.hp > 0) || Math.hypot(e.x - f.x, e.y - f.y) >= R) continue;
        if (!e.boss) e.slow = Math.max(e.slow || 0, 0.35); // im Nebel: verlangsamt
        e.bnHit = 1; }
    }
    // 7.4.5: der Nebel brennt ein bisschen in den Augen – leichter Schaden, höchstens 2× pro Sekunde je Gegner (Wolken stapeln sich nicht)
    for (const e of enemies) { if (!e.bnHit) continue; e.bnHit = 0; if ((e.bnT = (e.bnT || 0) - dt) > 0) continue; e.bnT = 0.5;
      if (e.hp > 0) damageEnemy(e, p.atk * 0.05 * cheats().dmgMul, false, true); }
  };
  const _dlf = drawLiveFloor;
  drawLiveFloor = function () { _dlf.apply(this, arguments); try { bnDraw(false); } catch (e) { } };
  const _dorb = drawOrbs;
  drawOrbs = function () { _dorb.apply(this, arguments); try { bnDraw(true); } catch (e) { } };
}
/* 7.1.2: Nebel auch in der Wurf-Vorschau im Waffen-Detail */
const BNW = { puffs: [], last: 0 };
function bnwPuff(x, y, vx, vy, r0, r1, life, col) { if (BNW.puffs.length > 60) BNW.puffs.shift(); BNW.puffs.push({ x, y, vx, vy, r0, r1, life, t: 0, col: col || QM_SMOKE[(Math.random() * 4) | 0], rot: Math.random() * TAU, sp: rand(-0.6, 0.6), sq: rand(0.55, 0.8), psy: Math.random() < 0.3 ? (Math.random() * 6) | 0 : -1 }); }
if (typeof whFire === 'function') {
  const _wf = whFire;
  whFire = function () { const r = _wf.apply(this, arguments);
    try { if (WH.it && WTYPES[WH.it.type].blub) { const a = Math.atan2(WH_TG.y - WH_DW.y, WH_TG.x - WH_DW.x), hx = WH_DW.x + 12, hy = WH_DW.y - 18;
      for (let i = 0; i < 7; i++) { const aa = a + rand(-0.6, 0.6), v = rand(40, 110); bnwPuff(hx, hy, Math.cos(aa) * v, Math.sin(aa) * v - rand(4, 14), rand(4, 7), rand(16, 26), rand(1.2, 1.9)); }
      bnwPuff(hx, hy, Math.cos(a) * 30, -8, 6, 30, 1.6, '#e6f6ea'); } } catch (e) { }
    return r; };
  const _wh = whHit;
  whHit = function (s) { const r = _wh.apply(this, arguments);
    try { if (WTYPES[s.kind].blub) { const x = WH_TG.x, y = WH_TG.y - 10;
      for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + rand(-0.3, 0.3), v = rand(14, 36); bnwPuff(x + Math.cos(a) * 6, y + Math.sin(a) * 4, Math.cos(a) * v * 1.3, Math.sin(a) * v * 0.7 - 4, rand(6, 10), rand(24, 38), rand(2.2, 3)); }
      bnwPuff(x, y, 0, -5, 10, 44, 2.8, '#d8efdc'); } } catch (e) { }
    return r; };
  const _wd = whDraw;
  whDraw = function () {
    _wd.apply(this, arguments);
    if (!BNW.puffs.length || !WH.cv) return;
    const now = performance.now() / 1000, dt = Math.min(0.05, now - (BNW.last || now)); BNW.last = now;
    const c = WH.cv, g = c.getContext('2d'), k = c.width / WH_W;
    g.save(); g.scale(k, k); g.beginPath(); g.rect(0, 0, WH_W, WH_H); g.clip();
    for (let i = BNW.puffs.length - 1; i >= 0; i--) { const q = BNW.puffs[i]; q.t += dt; if (q.t >= q.life) { BNW.puffs.splice(i, 1); continue; }
      const dr = Math.exp(-2.2 * dt); q.vx *= dr; q.vy = q.vy * dr - 6 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      const kk = q.t / q.life, r = q.r0 + (q.r1 - q.r0) * (1 - Math.pow(1 - Math.min(1, kk * 1.4), 2)), a = bnAlpha(q);
      g.save(); g.translate(q.x, q.y); g.rotate(q.rot + q.t * q.sp); g.globalAlpha = a * 0.55; g.drawImage(qmPuffSpr(q.col), -r, -r * q.sq, r * 2, r * 2 * q.sq);
      if (q.psy >= 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.22; g.drawImage(qmPuffSpr(QM_PSY[(q.psy + Math.floor(q.t * 2)) % 6]), -r * 0.7, -r * 0.7 * q.sq, r * 1.4, r * 1.4 * q.sq); }
      g.restore(); }
    g.restore();
  };
}
