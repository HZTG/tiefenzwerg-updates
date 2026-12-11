'use strict';
/* ================= v3.2: Komfort, Tagesboss, Mimics, Balance ================= */

/* ---------- Lager: Zwerg und Waffe auf dem Podest sind anklickbar ---------- */
function heroHit(e) {
  if (state !== 'menu' || curTab !== 'home' || !$('panel').classList.contains('hidden')) return null;
  if (e.target.closest && e.target.closest('button, input, select, a, .eqPlate, .rail, .navbar, .topbar, .box')) return null;
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / scale, y = (e.clientY - r.top) / scale;
  if (x < 0 || y < 0 || x > W || y > H) return null;
  const wx = HERO.x + 150, wy = HERO.y - 70;
  if (Math.hypot(x - wx, y - wy) < 62) return 'armory';
  if (Math.abs(x - HERO.x) < 78 && y > HERO.y - 150 && y < HERO.y + 70) return 'wardrobe';
  return null;
}
let heroTapFx = null;
document.addEventListener('click', e => {
  const t = heroHit(e); if (!t) return;
  const r = cv.getBoundingClientRect();
  heroTapFx = { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale, t: time };
  sfx('coin'); setTimeout(() => setTab(t), 140);
});
{
  const _hh = drawHomeHero;
  drawHomeHero = function () {
    _hh();
    // kleine Hinweise „antippen“ an Zwerg und Waffe
    const a = 0.55 + Math.sin(time * 2.4) * 0.25;
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center';
    drawRich(ctx, '{edit} Outfit', HERO.x, HERO.y + 104, '800 12px system-ui, sans-serif', '#ffe9b0', 'center');
    drawRich(ctx, '{edit} Waffe', HERO.x + 150, HERO.y - 4, '800 12px system-ui, sans-serif', '#ffe9b0', 'center');
    ctx.restore();
    if (heroTapFx && time - heroTapFx.t < 0.4) {
      const k = (time - heroTapFx.t) / 0.4;
      ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(heroTapFx.x, heroTapFx.y, 12 + k * 40, 0, TAU); ctx.stroke(); ctx.restore();
    }
  };
}

/* ---------- Nach einem geschafften Kapitel zeigt das Lager gleich das nächste ---------- */
{
  const _er = endRun;
  endRun = function (win) {
    const R0 = run;
    const res = _er.apply(this, arguments);
    if (win && R0 && !R0.endless && !R0.daily && R0.ch < CHAPTERS.length && save.unlocked > R0.ch && selCh === R0.ch) {
      selCh = R0.ch + 1; save.chapter = selCh; persist();
    }
    return res;
  };
}

/* ---------- Start-Countdown mit Abbrechen ---------- */
if (GFX.startCd === undefined) GFX.startCd = true;
let cdTimer = null;
function cdLabel() {
  if (homeMode === 'day') { const D = dbState(); return `{skull} Tagesboss: ${CHAPTERS[D.boss - 1].boss}`; }
  if (homeMode === 'end') return '{tree} Endlose Tiefe';
  const C = CHAPTERS[selCh - 1]; return `{map} Kapitel ${selCh}: ${C.name}`;
}
function startCountdown(go) {
  if (cdTimer) return;
  let n = 3;
  const paint = () => {
    const el = $('cdNum'); if (!el) return;
    el.textContent = n; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  };
  const stop = () => { clearInterval(cdTimer); cdTimer = null; };
  showPanel('Abtauchen', `<div class="cdWrap"><div class="cdLbl">${cdLabel()}</div><div id="cdNum" class="cdNum pop">3</div><div class="small center">Bereit machen …</div></div>`, [
    { label: 'Abbrechen', cls: 'red', fn: () => { stop(); hidePanel(); sfx('error'); } },
    { label: '{check} Sofort los', cls: 'green', fn: () => { stop(); hidePanel(); go(); } },
  ]);
  $('panel').querySelector('.box').classList.add('cdBox');
  sfx('coin');
  cdTimer = setInterval(() => {
    if ($('panel').classList.contains('hidden')) { stop(); return; }
    n--;
    if (n <= 0) { stop(); hidePanel(); go(); return; }
    paint(); sfx('coin');
  }, 1000);
}
{
  const _play = $('btnPlay').onclick;
  $('btnPlay').onclick = () => {
    if ($('btnPlay').disabled) return;
    if (homeMode === 'ch' && selCh > save.unlocked) return _play();
    if (!GFX.startCd) return _play();
    startCountdown(_play);
  };
  const _gph = gfxPanelHtml;
  gfxPanelHtml = function () {
    const row = `<div class="grow2"><div><b>Start-Countdown</b><br><span class="small">3 Sekunden vor jedem Lauf, mit Abbrechen</span></div><div class="seg"><button class="${GFX.startCd ? 'on' : ''}" data-g="startCd" data-v='true'>An</button><button class="${!GFX.startCd ? 'on' : ''}" data-g="startCd" data-v='false'>Aus</button></div></div>`;
    return _gph().replace('<div class="sec">Barrierefreiheit</div>', row + '<div class="sec">Barrierefreiheit</div>');
  };
}

/* ---------- Tagesboss: weniger Gratis-Stufen, eine Runde mehr, stärkerer Boss ---------- */
{
  const DB_ROUNDS = 4, RK = [0, 2, 4, 5, 10];
  rk = function () { if (run && run.daily) return RK[run.room] || 10; return _tb_rk(); };
  moreRooms = function () { if (run && run.daily) return run.room < DB_ROUNDS; return _tb_moreRooms(); };
  diffMult = function () {
    if (!run || !run.daily) return _tb_diffMult();
    const c = run.daily.c, pf = run.daily.pf || { hp: 1, dmg: 1 }, rf = [1, 1.1, 1.3, 1.5, 1.9][run.room] || 1.9;
    const lvl = 1 + Math.min(30, (dbState().wins || 0)) * 0.03;
    return { hp: (1 + c * 0.85) * rf * 1.35 * pf.hp * lvl, dmg: (1 + c * 0.4) * (1 + run.room * 0.08) * 1.3 * pf.dmg * (1 + (lvl - 1) * 0.5) };
  };
  const _sl = spawnLord;
  spawnLord = function () { const e = _sl(); if (run && run.daily) { e.maxHp *= 1.2; e.hp = e.maxHp; e.dmg *= 1.08; } return e; };
  // statt 2 Gratis-Stufen nur 1
  const _sd = startDaily;
  startDaily = function () { _sd(); if (run && run.daily && levelQueue >= 2) levelQueue--; };
  // Erfahrung im Tagesboss etwas knapper
  const _ax = addXp;
  addXp = function (v) { return _ax(run && run.daily ? Math.max(1, Math.round(v * 0.7)) : v); };
}

/* ---------- Truhenschnapper: halb so oft, dafür deutlich bessere Beute ---------- */
mimicLoot = function (e) {
  for (let i = 0; i < 14; i++) dropPickup('gold', e.x, e.y, Math.round((6 + run.ch * 4) * p.goldMul));
  dropPickup('chest', e.x, e.y, rollTier([0, 30, 50, 20]));
  if (Math.random() < 0.3) dropPickup('chest', e.x, e.y, rollTier([0, 40, 45, 15]));
  dropWeapon(e.x, e.y, rollWeapon(Math.random() < 0.5 ? 2 : 1, 0.5));
  const gm = Math.round(4 + run.ch * 1.5); run.gems += gm; addText(e.x, e.y - 40, `{gem} +${gm}`, '#8fe6ff', true);
  effects.push({ type: 'ring', x: e.x, y: e.y, r: 110, life: 0.7, max: 0.7, col: '255,210,90' });
  toast('{chest} Der Truhenschnapper spuckt seltene Beute aus!', '#ffcf6b');
};

/* ---------- Balance: Fortschritt etwas langsamer ---------- */
{
  const _dm = diffMult;
  diffMult = function () {
    const m = _dm();
    if (run && !run.daily && !run.endless && run.ch >= 2) { const k = Math.min(1, (run.ch - 1) / 4); m.hp *= 1 + 0.18 * k; m.dmg *= 1 + 0.1 * k; }
    return m;
  };
  const _bs = baseStats;
  baseStats = function () { const b = _bs.apply(this, arguments); if (b && typeof b.gold === 'number') b.gold *= 0.85; return b; };
}
