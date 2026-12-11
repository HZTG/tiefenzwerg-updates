'use strict';
/* ================= v2.5: Lager – Held auf dem Podest, Tagesboss-Reiter, Navigation ================= */

/* ---------- Held: größer, auf einem Runenpodest, Waffe schwebt daneben ---------- */
const HERO = { x: 300, y: 354, sc: 4.4 };
drawHomeHero = function () {
  const eq = equippedItem(), o = outfitObj(), ra = RARITY[eq.rar], t = time;
  const { x, y, sc } = HERO, glow = o.glow || '#ffcf6b';
  ctx.save();
  // Lichtkegel von oben
  ctx.globalCompositeOperation = 'lighter';
  const cone = ctx.createLinearGradient(0, 120, 0, y + 50);
  cone.addColorStop(0, 'rgba(255,220,150,0)'); cone.addColorStop(1, `rgba(255,220,150,${0.13 + Math.sin(t * 1.3) * 0.02})`);
  ctx.fillStyle = cone; ctx.beginPath(); ctx.moveTo(x - 40, 120); ctx.lineTo(x + 40, 120); ctx.lineTo(x + 130, y + 50); ctx.lineTo(x - 130, y + 50); ctx.closePath(); ctx.fill();
  // Aura in Outfit-Farbe
  const au = ctx.createRadialGradient(x, y - 60, 10, x, y - 60, 170);
  au.addColorStop(0, `rgba(${hexRgb(glow)},${0.2 + Math.sin(t * 2) * 0.04})`); au.addColorStop(1, `rgba(${hexRgb(glow)},0)`);
  ctx.fillStyle = au; ctx.fillRect(x - 180, y - 240, 360, 340);
  ctx.restore();

  // Banner hinter dem Helden in Outfit-Farben
  const banner = (bx, flip) => {
    const sway = Math.sin(t * 1.4 + bx) * 3;
    ctx.save(); ctx.translate(bx, 162 + (y - 354) * 0.45);
    ctx.fillStyle = '#4a3020'; ctx.fillRect(-34, -6, 68, 7); ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.strokeRect(-34, -6, 68, 7);
    ctx.beginPath(); ctx.moveTo(-28, 1); ctx.lineTo(28, 1); ctx.lineTo(28 + sway, 112); ctx.lineTo(sway, 96); ctx.lineTo(-28 + sway, 112); ctx.closePath();
    const bg = ctx.createLinearGradient(0, 0, 0, 112); bg.addColorStop(0, o.body || '#7a2020'); bg.addColorStop(1, o.body2 || '#3a1010');
    ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OL; ctx.stroke();
    ctx.strokeStyle = o.capeTrim || o.trim || '#c9a24a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-22, 8); ctx.lineTo(22, 8); ctx.lineTo(22 + sway * 0.9, 100); ctx.lineTo(sway * 0.9, 86); ctx.lineTo(-22 + sway * 0.9, 100); ctx.closePath(); ctx.stroke();
    ctx.save(); ctx.shadowColor = glow; ctx.shadowBlur = 8; ctx.strokeStyle = glow; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    drawRune(ctx, flip ? 5 : 2, sway * 0.5, 48, 3.4); ctx.restore();
    ctx.restore();
  };
  banner(x - 118, false); banner(x + 118, true);

  // Podest
  ctx.save(); ctx.translate(x, y + 40);
  ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(0, 30, 128, 22, 0, 0, TAU); ctx.fill();
  const side = ctx.createLinearGradient(0, 0, 0, 34); side.addColorStop(0, '#6e6258'); side.addColorStop(1, '#3a322c');
  ctx.beginPath(); ctx.ellipse(0, 0, 112, 24, 0, 0, Math.PI); ctx.lineTo(-112, 22); ctx.ellipse(0, 22, 112, 24, 0, Math.PI, 0, true); ctx.closePath();
  ctx.fillStyle = side; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OL; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, 112, 24, 0, 0, TAU); const top = ctx.createLinearGradient(0, -24, 0, 24); top.addColorStop(0, '#9a8c80'); top.addColorStop(1, '#6a5e54');
  ctx.fillStyle = top; ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 0, 98, 19, 0, 0, TAU); ctx.stroke();
  ctx.save(); ctx.shadowColor = ra.col; ctx.shadowBlur = 10; ctx.strokeStyle = ra.col; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.globalAlpha = 0.75 + Math.sin(t * 3) * 0.2;
  for (let i = 0; i < 7; i++) { const a = Math.PI * (0.12 + i * 0.127); drawRune(ctx, i, Math.cos(a) * 112 * 0.93, 11 + Math.sin(a) * 14, 1.3); }
  ctx.restore();
  ctx.restore();

  // Zwerg
  drawDwarf(ctx, x, y + 22, -1, sc, o, { t, weapon: eq.type, metal: ra.metal, elem: eq.elem });

  // Ausgerüstete Waffe schwebt groß daneben
  const wx = x + 150, wy = y - 70 + Math.sin(t * 1.8) * 7;
  ctx.save(); ctx.translate(wx, wy);
  ctx.globalCompositeOperation = 'lighter';
  const wg = ctx.createRadialGradient(0, 0, 4, 0, 0, 62); wg.addColorStop(0, ra.col + '88'); wg.addColorStop(1, ra.col + '00');
  ctx.fillStyle = wg; ctx.fillRect(-64, -64, 128, 128);
  ctx.globalCompositeOperation = 'source-over';
  if (eq.rar === 4) drawMythicAura(ctx, t, 46);
  ctx.strokeStyle = `rgba(${hexRgb(ra.col)},.6)`; ctx.lineWidth = 2; ctx.setLineDash([6, 8]); ctx.lineDashOffset = -t * 20;
  ctx.beginPath(); ctx.ellipse(0, 0, 50, 50, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  ctx.rotate(0.55 + Math.sin(t * 1.2) * 0.08); ctx.scale(2.7, 2.7);
  drawWeaponShape(ctx, eq.type, ra.metal, eq.elem ? ELEM[eq.elem].col : null);
  ctx.restore();
  // Sockel unter der Waffe
  ctx.fillStyle = `rgba(${hexRgb(ra.col)},${0.25 + Math.sin(t * 1.8) * 0.08})`; ctx.beginPath(); ctx.ellipse(wx, y - 4, 26, 6, 0, 0, TAU); ctx.fill();
};
if (typeof hexRgb !== 'function') window.hexRgb = h => { const n = parseInt(h.slice(1), 16); return `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`; };

/* ---------- Ausrüstungs-Tafeln (Outfit | Waffe) ---------- */
function equipPlates() {
  const it = equippedItem(), o = outfitObj(), b = baseStats(), Ro = RARITY[o.rar], Rw = RARITY[it.rar];
  return `<button class="eqPlate outP" id="eqOut" style="--rc:${Ro.col}"><canvas class="ocv" width="64" height="64" data-o="${o.id}"></canvas>
      <span class="epT"><small>{helmet} Outfit · ${Ro.name}</small><b style="color:${Ro.col}">${o.name}</b><em>${o.bonusTxt}</em></span></button>
    <button class="eqPlate wpnP" id="eqWpn" style="--rc:${Rw.col}">${weaponCanvas(it, 64)}
      <span class="epT"><small>{blade} Waffe · ${Rw.name}</small><b style="color:${Rw.col}">${weaponName(it)}</b><em>Lv ${wLvl(it)} · {sword} ${fmt(Math.round(b.atk))} · {heart} ${fmt(b.hp)}</em></span></button>`;
}

/* ---------- Tagesboss im Spielkasten ---------- */
if (save.homeMode === 'day') homeMode = 'day';
$('modeDay').onclick = () => setHomeMode('day');
function dbResetIn() { const n = new Date(), m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1); const s = (m - n) / 1000; return `${Math.floor(s / 3600)} h ${Math.floor(s / 60) % 60} min`; }
const _lg_updateMenu = updateMenu;
updateMenu = function () {
  _lg_updateMenu();
  const day = homeMode === 'day';
  $('modeCh').classList.toggle('on', homeMode === 'ch'); $('modeDay').classList.toggle('on', day);
  $('daySel').classList.toggle('hidden', !day);
  if (day) {
    $('chapterSel').classList.add('hidden'); $('endSel').classList.add('hidden');
    const D = dbState(), L = dbLevel(), C = CHAPTERS[D.boss - 1], rw = dbReward(L), bp = $('btnPlay');
    const M = dbMod();
    $('dayName').innerHTML = `{skull} ${C.boss} <span class="dbTitle">Heute: ${M.name} · ${M.txt}</span>`;
    const pips = Array.from({ length: DB_TRIES }, (_, i) => `<i class="${i < D.tries ? 'on' : ''}"></i>`).join('');
    $('dayInfo').innerHTML = D.won
      ? `<span class="dbLv">Stufe ${L}</span> <span style="color:#9be070">{check} Heute besiegt!</span><br>Neuer Tagesboss in ${dbResetIn()} – eine Stufe stärker.`
      : `<span class="dbLv">Stufe ${L}</span> Arena der Ahnen · 4 Runden<span class="dbTries">${pips}</span><br><span class="dbRwLine">{gem} ${rw.gems} · {gold} ${fmt(rw.gold)} · {lcoin} ${rw.coins} · Große Tagestruhe</span>`;
    $('dayChest').innerHTML = chestCanvas(5, 70, 56); paintCanvases($('dayChest'));
    bp.classList.remove('endPlay'); bp.classList.add('dayPlay');
    bp.disabled = D.won || D.tries <= 0;
    bp.textContent = D.won ? `{clock} Morgen wieder` : D.tries <= 0 ? '{lock} Keine Versuche mehr' : `{skull} Zum Tagesboss! (${D.tries}/${DB_TRIES})`;
  } else $('btnPlay').classList.remove('dayPlay');
  /* Ausrüstungs-Tafeln entfernt (Ausrüsten über Zwerg & Waffen-Blase) */
  // Glücksspiel-Badge
  const sb = document.querySelector('.navbar [data-tab=slots]');
  if (sb) { let d = sb.querySelector('.dot'); const n = (slotFreeReady() ? 1 : 0) + (save.slotCoins || 0);
    if (n) { if (!d) { d = document.createElement('i'); d.className = 'dot'; sb.appendChild(d); } d.textContent = n; } else if (d) d.remove(); }
  const hb = document.querySelector('.navbar [data-tab=home]');
  if (hb) { let d = hb.querySelector('.dot'); const on = (typeof loginReady === 'function' && loginReady()) || (typeof questsReady === 'function' && questsReady() > 0);
    if (on) { if (!d) { d = document.createElement('i'); d.className = 'dot boss'; hb.appendChild(d); } d.textContent = '!'; } else if (d) d.remove(); }
};
const _lg_play = $('btnPlay').onclick;
$('btnPlay').onclick = () => { if (homeMode === 'day') { startDaily(); return; } _lg_play(); };
$('mEquip').addEventListener('click', e => {
  if (e.target.closest('#eqOut')) { sfx('coin'); setTab('wardrobe'); }
  else if (e.target.closest('#eqWpn')) { sfx('coin'); setTab('armory'); }
});
if (!UI.clock) UI.clock = g => { g.beginPath(); g.arc(0, 0, 15, 0, TAU); g.lineWidth = 2.5; fs(g, lgrad(g, '#fff8e8', '#c8b898'), OL); g.strokeStyle = OL; g.lineWidth = 2.6; ln(g, 0, 0, 0, -9); ln(g, 0, 0, 7, 3); };

/* Garderobe: Tagesoutfits gibt es jetzt auch über den Tagesboss */
const _lg_renderWardrobe = renderWardrobe;
renderWardrobe = function () {
  _lg_renderWardrobe();
  $('pageBody').querySelectorAll('.dq').forEach(d => { if (/Großen Tagestruhen/.test(d.textContent)) d.textContent = '{quest} Große Tagestruhe (Aufgaben & Tagesboss)'; });
};

/* Kapitel-Erstabschluss: späte Kapitel belohnen mehr Juwelen */
const _lg_endRun = endRun;
endRun = function (win) {
  const first = win && run && !run.endless && !run.daily && !save.cleared[run.ch], ch = run && run.ch;
  _lg_endRun(win);
  if (first && ch > 1) { const extra = 5 * (ch - 1); save.gems += extra; lastReward.gems += extra; persist(); }
};

updateMenu();

/* 3.6.1: Ohne Ausrüstungs-Tafeln rückt der Held nach unten bis kurz über die Spielkarte und wird etwas größer */
function heroFit() {
  const pc = document.querySelector('#home .playCard');
  if (!pc || $('home').classList.contains('hidden') || !cv) return;
  const r = cv.getBoundingClientRect(), top = (pc.getBoundingClientRect().top - r.top) / scale;
  if (!isFinite(top) || top <= 0) return;
  const y = clamp(top - 116, 354, 480);
  HERO.y = Math.round(y); HERO.sc = +(4.4 + (y - 354) * 0.006).toFixed(2);
}
{ const _hf_updateMenu = updateMenu; updateMenu = function () { _hf_updateMenu(); requestAnimationFrame(heroFit); }; }
{ const _hf_setTab = setTab; setTab = function (t) { _hf_setTab(t); if (t === 'home') requestAnimationFrame(heroFit); }; }
window.addEventListener('resize', () => setTimeout(heroFit, 80));
setTimeout(heroFit, 300);
