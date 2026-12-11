/* ===== Tiefenzwerg v2.3 – Legendäre & Mythische Truhe mit Runenwalzen-Öffnung ===== */

const PREMIUM = {
  6: { name: 'Legendäre Truhe', rolls: 5, price: 900, col: '#ffc23a', rc: 3, minRar: 2, luck: 0.5, odds: [0, 0, 0.68, 0.29, 0.03], unlock: 3 },
  7: { name: 'Mythische Truhe', rolls: 6, price: 2400, col: '#ff4a5a', rc: 4, minRar: 3, luck: 0.8, odds: [0, 0, 0, 0.8, 0.2], unlock: 6 },
};
CHEST_STYLE[6] = { body: '#e8b440', body2: '#8a5a10', band: '#fff0b0', trim: '#ffffff', lock: '#ff9a3a', glow: '255,200,80', emblem: 3, spikes: '#fff0b0' };
CHEST_STYLE[7] = { body: '#5a1420', body2: '#1a0408', band: '#ff6a7a', trim: '#ffd0d8', lock: '#ff4a5a', glow: '255,80,100', emblem: 4, spikes: '#ffb0ba' };

const _t_validChest = validChest;
validChest = function (id) { if (typeof id === 'number' && PREMIUM[id % 1000]) return true; return _t_validChest(id); };
const _t_chestDef = chestDef;
chestDef = function (id) {
  const b = id % 1000, P = PREMIUM[b];
  if (P) return Object.assign({ id: b, tier: 3, cur: 'gems', guaranteed: true, reel: true, lootCh: Math.floor(id / 1000) || (run ? run.ch : Math.max(1, save.unlocked)) }, P);
  return _t_chestDef(id);
};
const _t_rollChest = rollChest;
rollChest = function (id) {
  const D = chestDef(id); if (!D.reel) return _t_rollChest(id);
  const loot = _t_rollChest(id), i = loot.findIndex(l => l.k === 'weapon'); if (i >= 0) loot.splice(i, 1);
  const rar = rollTier(D.odds), it = rollWeapon(0, 0, Object.keys(WTYPES).filter(k => !WTYPES[k].slot), 16);
  it.rar = rar; if (rar >= 3) it.elem = it.elem || pick(['fire', 'ice', 'bolt']); else delete it.elem;
  loot.unshift({ k: 'weapon', item: it, reel: true });
  return loot;
};
/* Truhen-Zeichnung: Legendär mit Flügeln & Krone, Mythisch mit Kristallen & Runenring */
const _t_drawChest = drawChest;
drawChest = function (g, tier, x, y, s, open, t) {
  if (tier !== 6 && tier !== 7) return _t_drawChest(g, tier, x, y, s, open, t);
  t = t || time || 0;
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round';
  if (tier === 6) for (const sd of [-1, 1]) { // goldene Flügel
    for (let k = 0; k < 4; k++) { g.save(); g.translate(sd * 17, -2); g.rotate(sd * (0.4 + k * 0.28 + Math.sin(t * 2) * 0.05));
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(sd * 10, -8, sd * 6, -22 + k * 3); g.quadraticCurveTo(sd * 2, -10, 0, 0); g.lineWidth = 1.2; fs(g, k % 2 ? '#fff0b0' : '#ffd24a', OL); g.restore(); }
  } else { // Runenring + Kristalle
    g.save(); g.rotate(t * 0.6); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,90,110,.55)'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 2, 30, 0, TAU); g.stroke();
    for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * TAU / 8); drawRune(g, i, 0, -30, 4); g.restore(); } g.restore();
    for (const [cx, h, r] of [[-20, 14, -0.5], [20, 12, 0.5], [-24, 9, -0.9], [24, 9, 0.9]]) crystalSpike(g, cx, 12, '#ff6a7a', h, r);
  }
  g.restore();
  const saved = CHEST_STYLE[3]; CHEST_STYLE[3] = CHEST_STYLE[tier];
  _t_drawChest(g, 3, x, y, s, open, t);
  CHEST_STYLE[3] = saved;
  if (!open) { // Krone / Juwel oben
    g.save(); g.translate(x, y); g.scale(s, s);
    if (tier === 6) { g.beginPath(); g.moveTo(-8, -9); g.lineTo(-8, -15); g.lineTo(-4, -11); g.lineTo(0, -17); g.lineTo(4, -11); g.lineTo(8, -15); g.lineTo(8, -9); g.closePath(); g.lineWidth = 1.2; fs(g, '#ffe07a', OL); }
    else { g.save(); g.shadowColor = '#ff4a5a'; g.shadowBlur = 10; g.beginPath(); g.moveTo(0, -20); g.lineTo(5, -12); g.lineTo(0, -6); g.lineTo(-5, -12); g.closePath(); g.lineWidth = 1.2; fs(g, '#ff8a9a', OL); g.restore(); }
    g.restore();
  }
};

/* ---------- Runenwalze ---------- */
const REEL_TW = 104; // Kachelbreite inkl. Abstand
function reelFiller(D) { // Schau-Gewichtung: viele Episch, einige Legendär, selten Mythisch
  const show = D.id === 7 ? [0, 0, 0.35, 0.5, 0.15] : [0, 0.25, 0.5, 0.2, 0.05];
  const keys = Object.keys(WTYPES).filter(k => !WTYPES[k].slot), rar = rollTier(show);
  return { type: pick(keys), rar, elem: rar >= 3 ? pick(['fire', 'ice', 'bolt']) : '' };
}
function showReel(D, prize, done) {
  const N = 52, WIN = 44, items = Array.from({ length: N }, (_, i) => i === WIN ? prize : reelFiller(D));
  // kleine Spannung: Nachbarn des Gewinns oft höher
  if (prize.rar < 4) items[WIN + 1] = Object.assign(reelFiller(D), { rar: Math.min(4, prize.rar + 1) });
  const ov = document.createElement('div'); ov.className = `reelOv rt${D.id}`; ov.id = 'reelOv';
  ov.innerHTML = `<div class="reelBox">
    <div class="reelHead"><canvas class="ccv" width="150" height="110" data-tier="${D.id}"></canvas><b style="color:${D.col}">${D.name}</b><span class="small">Die Runenwalze entscheidet …</span></div>
    <div class="reelWin"><div class="reelStrip">${items.map((it, i) => `<div class="rtile r${it.rar}" data-i="${i}">${weaponCanvas(it, 72)}<b>${weaponName(it)}</b><i></i></div>`).join('')}</div>
      <div class="reelNeedle top"></div><div class="reelNeedle bot"></div><div class="reelFadeL"></div><div class="reelFadeR"></div></div>
    <div class="reelOdds">${RARITY.map((R, r) => D.odds[r] ? `<span style="color:${R.col}">${R.name} ${(D.odds[r] * 100).toFixed(0)} %</span>` : '').join('')}</div>
    <button class="btn" id="reelSkip">{skip} Überspringen</button></div>`;
  document.body.appendChild(ov);
  paintCanvases(ov, true);
  const cc = ov.querySelector('canvas.ccv');
  const strip = ov.querySelector('.reelStrip'), winW = ov.querySelector('.reelWin').clientWidth;
  const target = WIN * REEL_TW + REEL_TW / 2 - winW / 2 + rand(-34, 34);
  const T = 6200, t0 = performance.now(); let lastTile = -1, finished = false, raf = 0;
  const ease = k => 1 - Math.pow(1 - k, 4.2);
  const step = now => {
    const k = Math.min(1, (now - t0) / T), x = target * ease(k);
    strip.style.transform = `translateX(${-x}px)`;
    const tile = Math.floor((x + winW / 2) / REEL_TW);
    if (tile !== lastTile) { lastTile = tile; reelTick(k); }
    const g = cc.getContext('2d'); g.clearRect(0, 0, cc.width, cc.height); drawChest(g, D.id, cc.width / 2, cc.height * 0.7, cc.width / 70, Math.min(1, k * 3), now / 1000);
    if (k < 1) raf = requestAnimationFrame(step); else finish();
  };
  const finish = () => {
    if (finished) return; finished = true; cancelAnimationFrame(raf);
    strip.style.transition = 'transform .25s ease-out'; strip.style.transform = `translateX(${-(WIN * REEL_TW + REEL_TW / 2 - winW / 2)}px)`;
    const w = strip.querySelector(`[data-i="${WIN}"]`); w.classList.add('win');
    ov.classList.add('won', 'wr' + prize.rar); sfx(prize.rar >= 3 ? 'level' : 'loot'); if (prize.rar >= 3) setTimeout(() => sfx('chest'), 200);
    const sk = $('reelSkip'); sk.textContent = 'Weiter'; sk.className = 'btn green'; sk.onclick = close;
    ov.querySelector('.reelHead .small').innerHTML = `<span style="color:${RARITY[prize.rar].col};font-weight:900">${RARITY[prize.rar].name}!</span> ${weaponName(prize)}`;
    paintCanvases(ov.querySelector('.reelHead'), true);
    setTimeout(close, prize.rar >= 3 ? 2600 : 1700);
  };
  let closed = false;
  const close = () => { if (closed) return; closed = true; ov.classList.add('out'); setTimeout(() => { ov.remove(); done(); }, 250); };
  $('reelSkip').onclick = () => finish();
  sfx('chest');
  raf = requestAnimationFrame(step);
}
function reelTick(k) {
  initAudio(); if (!actx || !save.sound) return;
  const o = actx.createOscillator(), g = actx.createGain(); o.type = 'square'; o.frequency.value = 900 + k * 500;
  g.gain.setValueAtTime(0.05, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + 0.04);
  o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.05);
}
const _t_openChest = openChest;
openChest = function (id, onClose, extraBtns) {
  const D = chestDef(id);
  if (!D.reel) return _t_openChest(id, onClose, extraBtns);
  const loot = rollChest(id); applyLoot(loot); persist();
  const prize = (loot.find(l => l.reel) || {}).item;
  if (!prize) return showLootPanel(`{chest} ${D.name}`, [id], loot, onClose, extraBtns);
  showReel(D, prize, () => showLootPanel(`{chest} ${D.name}`, [id], loot, onClose, extraBtns));
};

/* ---------- Händler: Premium-Truhen ---------- */
const _t_renderChests = renderChests;
renderChests = function () {
  _t_renderChests();
  const card = id => {
    const D = chestDef(id), lock = save.unlocked < D.unlock;
    return `<div class="premCard p${id}" style="--pc:${D.col}">${chestCanvas(id, 150, 120)}
      <div class="pcR"><b style="color:${D.col}">${D.name}</b>
      <span class="small">Runenwalze mit garantierter Waffe:</span>
      <div class="pOdds">${RARITY.map((R, r) => D.odds[r] ? `<span><i style="background:${R.col}"></i>${R.name} ${(D.odds[r] * 100).toFixed(0)} %</span>` : '').join('')}</div>
      <span class="small">+ ${D.rolls - 1} weitere Belohnungen</span>
      ${lock ? `<button class="btn" disabled>{lock} ab Kapitel ${D.unlock}</button>` : `<button class="btn ${id === 7 ? 'red' : 'gold'}" data-pbuy="${id}" ${save.gems < D.price ? 'disabled' : ''}>{gem} ${fmt(D.price)}</button>`}</div></div>`;
  };
  const html = `<div class="sec">{star} Premium-Truhen</div><div class="premGrid">${card(6)}${card(7)}</div>`;
  const first = $('pageBody').querySelector('.sec');
  if (first) first.insertAdjacentHTML('beforebegin', html); else $('pageBody').insertAdjacentHTML('afterbegin', html);
  paintCanvases($('pageBody').querySelector('.premGrid'));
  $('pageBody').querySelectorAll('[data-pbuy]').forEach(b => b.onclick = () => {
    const D = chestDef(+b.dataset.pbuy); if (save.gems < D.price) return;
    save.gems -= D.price; persist(); updateMenu(); openChest(D.id, () => renderPage());
  });
};
/* Inhalt-Info für Premium-Truhen */
const _t_showChestInfo = showChestInfo;
showChestInfo = function (id) {
  const D = chestDef(id); if (!D.reel) return _t_showChestInfo(id);
  showPanel(`{scroll} ${D.name}`, `<div class="center">${chestCanvas(id, 200, 140)}</div><div class="sec">Runenwalze – Hauptgewinn</div>
    <div class="infoList">${RARITY.map((r, i) => `<div><span style="color:${r.col}">${r.name}</span><i style="width:${D.odds[i] * 100}%;background:${r.col}"></i><b>${D.odds[i] ? (D.odds[i] * 100).toFixed(0) + ' %' : '–'}</b></div>`).join('')}</div>
    <div class="hint">Alle Waffenarten möglich – auch Kapitel-Waffen. Waffen, die du noch nicht besitzt, sind wahrscheinlicher.</div>`, [{ label: '{check} Verstanden', cls: 'green', fn: () => { hidePanel(); renderPage(); } }]);
  paintCanvases($('panelBody'));
};
/* Endbosse lassen selten Premium-Truhen fallen */
const _t_killEnemy = killEnemy;
killEnemy = function (e) {
  _t_killEnemy(e);
  if (run && (e.type === 'king' || e.type === 'lord') && !run.endless) {
    if (run.ch >= 8 && Math.random() < 0.03) dropPickup('chest', e.x + 30, e.y, 7);
    else if (run.ch >= 3 && Math.random() < 0.1) dropPickup('chest', e.x + 30, e.y, 6);
  }
};
