'use strict';
/* ===== Tiefenzwerg 7.8 – Wunschliste Paket B: Balance =====
   B2: Heilung gedrosselt (Blutpakt schwächer, allgemeines Heil-Tempolimit)
   B3: Kein „Godmode“ mehr: Gegner halten mindestens kurz durch und treffen spürbar,
       egal wie stark man ist – wer schwächer ist, merkt davon nichts
   B4: Legendär erst ab Level 7, Mythisch ab Level 14 aus Truhen und Drops
   B5: Shop-Outfits teurer, starke brauchen Runensteine und Minenstufe
   B6: Thors Donnerwalzen: „Herr des Donners“, „Donnerknappe“ und Mjölnir deutlich seltener */

/* ---------- B2: Heilung ---------- */
const HB = { last: -1, bucket: 0, run: null };
// sanfte Bremse: pro Sekunde 25 % Leben nachfüllbar, höchstens 50 % auf einmal, Heilung wirkt voll
const HBC = { rate: 0.25, max: 0.5, eff: 1, rit: 0.4, ritMul: 0.8 };
{
  const _up = update;
  update = function (dt) {
    const on = p && run && state === 'play';
    if (on && HB.run !== run) { HB.run = run; HB.bucket = p.maxHp * HBC.max; HB.last = p.hp; }
    if (on) { HB.bucket = Math.min(p.maxHp * HBC.max, HB.bucket + p.maxHp * HBC.rate * dt); hbCheck(p.hp - HB.last); }
    const pre = on ? p.hp : -1;
    const r = _up.apply(this, arguments);
    if (on && p && run === HB.run) { if (state === 'play') hbCheck(p.hp - pre); HB.last = p.hp; }
    return r;
  };
}
function hbCheck(gain) {
  if (!(gain > 0) || !p || p.hp <= 0) return;
  if (gain >= p.maxHp * 0.45 || (typeof cheats === 'function' && cheats().god)) return; // Wiederbelebung, große Heil-Rune usw. bleiben voll
  const want = gain * HBC.eff, ok = Math.min(want, HB.bucket);
  HB.bucket -= ok; p.hp -= gain - ok;
}
// Blutpakt (Ritual-Waffen): etwas seltener (alle 0,4 s) und zu 80 %
{
  const _he = hitEnemy;
  hitEnemy = function (e, s) {
    const lim = p && s && typeof BW !== 'undefined' && BW[s.kind] && BW[s.kind].ritual;
    const before = lim ? p.hp : 0, t0 = lim ? p.ritHeal || 0 : 0;
    const r = _he.apply(this, arguments);
    if (lim && p.hp > before) {
      if (time - t0 < HBC.rit) { p.hp = before; p.ritHeal = t0; }
      else p.hp = before + (p.hp - before) * HBC.ritMul;
    }
    return r;
  };
}

/* ---------- B3: Mindest-Widerstand der Gegner ---------- */
function b3Dps() {
  if (!p) return 0;
  const crit = clamp(p.crit || 0, 0, 1), cm = p.critMul || 2;
  return Math.max(1, p.atk) * Math.max(0.1, p.atkSpd || 1) * (1 + crit * (cm - 1));
}
function b3Apply(e) {
  if (e.b3 || !(e.maxHp > 0) || e.hp <= 0) return;
  e.b3 = true;
  if (!run || run.daily || !p) return;
  const deep = run.endless ? 1 + Math.min(3, (run.room || 0) / 60) : 1 + Math.min(1, (run.ch || 1) / 40);
  const boss = e.boss || (typeof EN !== 'undefined' && EN[e.type] && EN[e.type].boss);
  const ttk = (boss ? 12 : e.elite ? 1.5 : 0.3) * deep; // so viele Sekunden muss man mindestens draufhauen
  const minHp = b3Dps() * ttk;
  if (e.maxHp < minHp) { const k = minHp / e.maxHp; e.maxHp = minHp; e.hp = Math.min(e.maxHp, e.hp * k); }
  const minDmg = p.maxHp * (boss ? 0.07 : e.elite ? 0.05 : 0.03) * Math.min(1.6, deep);
  if (typeof e.dmg === 'number' && e.dmg < minDmg) { e.b3dmg = minDmg / Math.max(0.01, e.dmg); e.dmg = minDmg; }
}
{
  const _up = update;
  update = function (dt) {
    if (run && p && state === 'play') for (const e of enemies) if (!e.b3) b3Apply(e);
    return _up.apply(this, arguments);
  };
}

/* ---------- B4: Seltenheit nach Fortschritt ---------- */
rarCap = (cap => function (ch) { const c = cap(ch); const lim = ch >= 14 ? 4 : ch >= 7 ? 3 : 2; return Math.min(c, lim); })(rarCap);

/* ---------- B5: Outfit-Preise ---------- */
{
  const MUL = [1, 1.5, 1.8, 2.2, 2.6], RUN = [0, 0, 0, 30, 90], MINE = [0, 0, 0, 8, 15];
  for (const o of OUTFITS) {
    if (!(o.cost > 0) || o.b5) continue;
    o.b5 = true; const r = Math.min(4, o.rar | 0);
    o.cost = Math.round(o.cost * MUL[r] / 10) * 10;
    o.runes = Math.max(o.runes || 0, RUN[r]); if (MINE[r]) o.mine = Math.max(o.mine || 0, MINE[r]);
  }
}

/* ---------- B6: Thors Donnerwalzen ---------- */
{
  const row = k => GM_TABLE.find(t => t[0] === k);
  const _gd = gmDecide;
  gmDecide = function (m) {
    if (m !== 'thor') return _gd.apply(this, arguments);
    const J = row('jack'), H = row('helm'), j0 = J && J[1], h0 = H && H[1];
    if (J) J[1] = j0 * 0.35; if (H) H[1] = h0 * 0.5;
    try { return _gd.apply(this, arguments); } finally { if (J) J[1] = j0; if (H) H[1] = h0; }
  };
  const _gw = gmWeapon;
  gmWeapon = function (m, rar, own) {
    const it = _gw.apply(this, arguments);
    if (m === 'thor' && it && it.type === 'donnerkeil' && Math.random() < 0.65) {
      const alt = MACH.thor.weapons.filter(k => k !== 'donnerkeil');
      if (alt.length) { it.type = pick(alt); if (it.rar >= 3) it.elem = WTYPES[it.type].elem || it.elem; }
    }
    return it;
  };
}
