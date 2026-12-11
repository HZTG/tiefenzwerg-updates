'use strict';
/* ================= v2.6: Login-Belohnungen – 30-Tage-Ahnenkalender ================= */
save.slotCoins = save.slotCoins || 0;
CUR.slotCoins = { ic: '{lcoin}', name: 'Glücksmünzen', r: 2 };

/* ---------- eigene Login-Truhen ---------- */
const LOGIN_CHESTS = {
  8:  { name: 'Ahnenkiste', tier: 2, rolls: 4, col: '#7ad0ff', rc: 2, minRar: 1, luck: 0.25, gems: 25 },
  9:  { name: 'Mondtruhe', tier: 3, rolls: 5, col: '#c8d8ff', rc: 3, minRar: 2, luck: 0.4, reel: true, odds: [0, 0, 0.6, 0.35, 0.05], gems: 100, coins: 2, outfit: 'mondwanderer' },
  10: { name: 'Ahnenthron-Truhe', tier: 3, rolls: 6, col: '#ffe07a', rc: 4, minRar: 3, luck: 0.8, reel: true, odds: [0, 0, 0, 0.75, 0.25], gems: 250, coins: 5, outfit: 'ahnenwaechter' },
};
CHEST_STYLE[8] = { body: '#3a6a8a', body2: '#163044', band: '#c8ecff', trim: '#ffffff', lock: '#7ad0ff', glow: '122,208,255', emblem: 1 };
CHEST_STYLE[9] = { body: '#2a2e5a', body2: '#0c0e24', band: '#dfe6ff', trim: '#ffffff', lock: '#c8d8ff', glow: '200,216,255', emblem: 3, spikes: '#dfe6ff' };
CHEST_STYLE[10] = { body: '#f0f0f4', body2: '#9a8a6a', band: '#ffd24a', trim: '#fff6d0', lock: '#ffb02a', glow: '255,220,120', emblem: 4, spikes: '#ffd24a' };

const _lg2_validChest = validChest;
validChest = function (id) { if (typeof id === 'number' && LOGIN_CHESTS[id % 1000]) return true; return _lg2_validChest(id); };
const _lg2_chestDef = chestDef;
chestDef = function (id) {
  const b = id % 1000, L = LOGIN_CHESTS[b];
  if (L) return Object.assign({ id: b, price: 0, cur: 'gems', guaranteed: true, login: true, lootCh: Math.max(1, save.unlocked) }, L);
  return _lg2_chestDef(id);
};
const _lg2_rollChest = rollChest;
rollChest = function (id) {
  const D = chestDef(id); let loot = _lg2_rollChest(id);
  if (!D.login) return loot;
  if (D.outfit && OUTFIT[D.outfit] && !save.outfits.includes(D.outfit)) loot.unshift({ k: 'outfit', id: D.outfit });
  if (D.gems) loot.push({ k: 'gems', n: D.gems });
  if (D.coins) loot.push({ k: 'slotCoins', n: D.coins });
  return mergeLoot(loot);
};
/* Zeichnung: Mondtruhe mit Sichelmond & Sternen, Ahnenthron mit Flügelhelm & Lorbeer */
const _lg2_drawChest = drawChest;
drawChest = function (g, tier, x, y, s, open, t) {
  if (tier < 8 || tier > 10) return _lg2_drawChest(g, tier, x, y, s, open, t);
  t = t || time || 0;
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round';
  if (tier === 9) {
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) { const a = t * 0.8 + i * TAU / 6, r = 30; g.fillStyle = `rgba(220,230,255,${0.5 + Math.sin(t * 3 + i) * 0.3})`; star(g, Math.cos(a) * r, Math.sin(a) * r * 0.55 - 2, 2.4); }
    g.restore();
  }
  if (tier === 10) {
    g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(0, 0, 4, 0, 0, 40); gr.addColorStop(0, `rgba(255,220,120,${0.45 + Math.sin(t * 2.5) * 0.1})`); gr.addColorStop(1, 'rgba(255,220,120,0)');
    g.fillStyle = gr; g.fillRect(-40, -40, 80, 80); g.restore();
    for (const sd of [-1, 1]) for (let k = 0; k < 5; k++) { // Lorbeer
      g.save(); g.translate(sd * (18 + k * 1.5), 12 - k * 6); g.rotate(sd * (0.9 - k * 0.15)); g.beginPath(); g.ellipse(0, 0, 2.4, 5, 0, 0, TAU); g.lineWidth = 1; fs(g, k % 2 ? '#9be070' : '#6ab84a', OL); g.restore(); }
  }
  g.restore();
  const base = tier === 8 ? 2 : 3, saved = CHEST_STYLE[base]; CHEST_STYLE[base] = CHEST_STYLE[tier];
  _lg2_drawChest(g, base, x, y, s, open, t);
  CHEST_STYLE[base] = saved;
  if (!open && tier >= 9) {
    g.save(); g.translate(x, y); g.scale(s, s);
    if (tier === 9) { g.save(); g.shadowColor = '#c8d8ff'; g.shadowBlur = 8; g.beginPath(); g.arc(0, -14, 6, 0, TAU); g.arc(2.6, -15.5, 5, 0, TAU, true); g.fillStyle = '#f4f6ff'; g.fill('evenodd'); g.restore(); }
    else { g.beginPath(); g.arc(0, -10, 6, Math.PI, 0); g.lineTo(6, -8); g.lineTo(-6, -8); g.closePath(); g.lineWidth = 1.2; fs(g, '#ffe07a', OL);
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 5, -12); g.quadraticCurveTo(sd * 14, -18, sd * 13, -24); g.quadraticCurveTo(sd * 9, -16, sd * 4, -15); g.closePath(); fs(g, '#ffffff', OL); } }
    g.restore();
  }
};
function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr_ = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr_, y + Math.sin(a) * rr_); } g.closePath(); g.fill(); }

/* ---------- exklusive Login-Outfits ---------- */
const LOGIN_OUTFITS = [
  { id: 'mondwanderer', rar: 2, login: true, name: 'Mondwanderer', cost: 0, hp: 0.12, move: 0.06, aspd: 0.05, bonusTxt: '+12 % Leben, +6 % Laufen, +5 % Tempo', helmet: 'hood', helm: '#2a3460', body: '#3a4a80', body2: '#1a2246',
    trim: '#dfe6ff', beard: '#e8ecf8', beard2: '#9aa4c8', beardStyle: 'long', skin: '#ecd0b8', boots: '#141830', cape: '#1a2050', capeTrim: '#dfe6ff', detail: 'crystal', glow: '#c8d8ff' },
  { id: 'ahnenwaechter', rar: 3, login: true, name: 'Ahnenwächter', cost: 0, atk: 0.16, hp: 0.16, gold: 0.12, bonusTxt: '+16 % Angriff & Leben, +12 % Gold', helmet: 'winged', helm: '#f4f0e4', body: '#e8e2d0', body2: '#a89a78',
    trim: '#ffd24a', beard: '#fff8e8', beard2: '#d8ccb0', beardStyle: 'braided', ring: '#ffd24a', skin: '#f0c39a', boots: '#5a4a2a', cuff: '#ffd24a', cape: '#8a1a1a', capeTrim: '#ffd24a', pauldron: '#f8f4ea', detail: 'king', glow: '#ffe07a' },
];
for (const o of LOGIN_OUTFITS) { OUTFITS.push(o); OUTFIT[o.id] = o; }
const _lg2_renderWardrobe = renderWardrobe;
renderWardrobe = function () {
  _lg2_renderWardrobe();
  $('pageBody').querySelectorAll('.ocard').forEach(card => {
    const cv = card.querySelector('canvas[data-o]'), o = cv && OUTFIT[cv.dataset.o];
    if (!o || !o.login || save.outfits.includes(o.id)) return;
    const btn = card.querySelector('[data-buyo]'), dq = card.querySelector('.dq');
    const tag = document.createElement('span'); tag.className = 'small dq loginDq'; tag.textContent = `{cal} Login-Belohnung Tag ${o.id === 'mondwanderer' ? 15 : 30}`;
    tag.onclick = () => openLogin();
    if (btn) btn.replaceWith(tag); else if (dq) dq.replaceWith(tag);
  });
};

/* ---------- Kalender ---------- */
const LOGIN_DAYS = [
  ['gold', 400], ['gems', 15], ['parts', 15], ['runes', 2], ['chest', 8],
  ['gold', 600], ['slotCoins', 1], ['gems', 20], ['parts', 25], ['chest', 8],
  ['gold', 800], ['runes', 3], ['gems', 25], ['slotCoins', 1], ['chest', 9],
  ['gold', 1000], ['parts', 30], ['gems', 30], ['runes', 4], ['chest', 8],
  ['slotCoins', 1], ['gold', 1200], ['gems', 35], ['parts', 40], ['chest', 8],
  ['runes', 5], ['gems', 40], ['slotCoins', 2], ['gold', 1500], ['chest', 10],
];
function loginState() {
  if (!save.login) { save.login = { day: 0, last: '', cycle: 1 }; persist(); }
  return save.login;
}
function loginReady() { return loginState().last !== dayKey(); }
function loginAmount(k, n) { return k === 'gold' ? Math.round(n * (1 + (save.unlocked - 1) * 0.25)) : n; }
function loginTile(i, L) {
  const d = i + 1, [k, n] = LOGIN_DAYS[i], next = L.day + 1 > 30 ? 1 : L.day + 1;
  const done = d <= L.day && !(loginReady() && L.day >= 30), today = loginReady() && d === next, big = d === 15 || d === 30;
  const body = k === 'chest' ? `${chestCanvas(n, big ? 92 : 64, big ? 70 : 50)}<b>${chestDef(n).name}</b>`
    : `<span class="lic">${CUR[k].ic}</span><b>${fmt(loginAmount(k, n))}</b>`;
  return `<div class="lday${done ? ' done' : ''}${today ? ' today' : ''}${k === 'chest' ? ' chest' : ''}${big ? ' big d' + d : ''}"><i class="ln">${d}</i>${body}${done ? '<span class="lchk">{check}</span>' : ''}</div>`;
}
function loginRewardName(k, n) { return k === 'chest' ? chestDef(n).name : `${fmt(loginAmount(k, n))} ${k === 'slotCoins' && n === 1 ? 'Glücksmünze' : CUR[k].name}`; }
function loginRewardIcon(k, n, big) { return k === 'chest' ? chestCanvas(n, big ? 150 : 64, big ? 116 : 50) : `<span class="lic">${CUR[k].ic}</span>`; }
function openLogin() {
  const L = loginState(), ready = loginReady();
  if (ready && L.day >= 30) { L.day = 0; L.cycle++; persist(); }
  const cur = ready ? L.day + 1 : Math.max(1, L.day), [tk, tn] = LOGIN_DAYS[cur - 1];
  const tiles = LOGIN_DAYS.map((_, i) => loginTile(i, L)).join('');
  const nextChest = LOGIN_DAYS.findIndex((d, i) => i + 1 > cur && d[0] === 'chest'), wait = nextChest + 1 - cur;
  const nc = nextChest >= 0 ? `Nächste Truhe: <b>${chestDef(LOGIN_DAYS[nextChest][1]).name}</b> in ${wait} ${wait === 1 ? 'Tag' : 'Tagen'}` : '';
  const prog = Math.min(30, L.day) / 30 * 100;
  const marks = [5, 10, 15, 20, 25, 30].map(d => `<i class="lmk${d <= L.day ? ' got' : ''}${d === 15 || d === 30 ? ' big' : ''}" style="left:${d / 30 * 100}%">${chestCanvas(LOGIN_DAYS[d - 1][1], 44, 34)}<em>${d}</em></i>`).join('');
  const html = `<div class="lgHero${tk === 'chest' ? ' isChest' : ''}${ready ? ' ready' : ' taken'}">
      <div class="lgRays"></div>
      <div class="lgTag">${ready ? 'Heutige Belohnung' : 'Heute abgeholt'} · Tag ${cur}</div>
      <div class="lgBig">${loginRewardIcon(tk, tn, true)}</div>
      <div class="lgName">${loginRewardName(tk, tn)}</div>
      ${ready ? '' : '<div class="lgDone">{check} Komm morgen wieder!</div>'}
    </div>
    <div class="lgTrack"><div class="lgBar"><i style="width:${prog}%"></i></div>${marks}</div>
    <div class="lgInfo"><span>Runde ${L.cycle} · <b>${Math.min(30, L.day)}</b>/30 Tage</span><span>${nc}</span></div>
    <div class="lgrid">${tiles}</div>
    <div class="small center lnote">Ein verpasster Tag setzt nichts zurück. Alle 5 Tage gibt es eine Ahnenkiste, an Tag 15 die <b style="color:#c8d8ff">Mondtruhe</b> und an Tag 30 die <b style="color:#ffe07a">Ahnenthron-Truhe</b> – beide mit exklusiven Outfits.</div>`;
  const btns = ready ? [{ label: '{gift} Abholen!', cls: 'green', fn: claimLogin }, { label: 'Später', fn: hidePanel }] : [{ label: '{check} Schließen', cls: 'green', fn: hidePanel }];
  showPanel('Ahnenkalender', html, btns);
  $('panel').querySelector('.box').className = 'box loginBox';
  paintCanvases($('panelBody'));
  const t = $('panelBody').querySelector('.lday.today'); if (t) setTimeout(() => { const g = t.parentElement; g.scrollTop = t.offsetTop - g.offsetTop - 30; }, 30);
  // Truhe im Rampenlicht bewegt sich sanft
  const hc = $('panelBody').querySelector('.lgBig canvas.ccv');
  if (hc) { const g = hc.getContext('2d'), id = +hc.dataset.tier; const step = () => { if (!hc.isConnected) return; g.clearRect(0, 0, hc.width, hc.height); drawChest(g, id, hc.width / 2, hc.height * 0.7 + Math.sin(time * 2.4) * 3, hc.width / 62, false, time); requestAnimationFrame(step); }; requestAnimationFrame(step); }
}
function claimLogin() {
  const L = loginState(); if (!loginReady()) return;
  if (L.day >= 30) { L.day = 0; L.cycle++; }
  L.day++; L.last = dayKey();
  const [k, n] = LOGIN_DAYS[L.day - 1];
  ST().logins = (ST().logins || 0) + 1;
  persist(); initAudio();
  if (k === 'chest') { hidePanel(); openChest(n, () => { updateMenu(); loginBadge(); }); }
  else {
    applyLoot([{ k, n: loginAmount(k, n) }]); sfx('loot');
    openLogin();
    const t = $('panelBody').querySelector(`.lday:nth-child(${L.day})`); if (t) t.classList.add('justNow');
  }
  updateMenu(); loginBadge();
}

/* ---------- Medaillon am Lager + automatisches Aufpoppen ---------- */
UI.cal = g => {
  rr(g, -14, -12, 28, 26, 4); g.lineWidth = 2.4; fs(g, '#f4ead4', OL);
  rr(g, -14, -12, 28, 8, 3); fs(g, '#c8402a', OL);
  g.strokeStyle = OL; g.lineWidth = 2.4; ln(g, -7, -16, -7, -9); ln(g, 7, -16, 7, -9);
  g.fillStyle = '#6a4a2a'; for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) g.fillRect(-10 + c * 6, 0 + r * 6, 3.6, 3.6);
  g.fillStyle = '#ffcf3a'; g.fillRect(8, 6, 3.6, 3.6);
};
if (!UI.gift) UI.gift = g => {
  rr(g, -13, -4, 26, 18, 2); g.lineWidth = 2.4; fs(g, '#c8402a', OL); rr(g, -15, -10, 30, 7, 2); fs(g, '#e0503a', OL);
  g.fillStyle = '#ffcf3a'; g.fillRect(-3, -10, 6, 24); g.strokeStyle = OL; g.lineWidth = 1.2; g.strokeRect(-3, -10, 6, 24);
  g.lineWidth = 2.2; g.beginPath(); g.ellipse(-6, -13, 6, 3.5, -0.4, 0, TAU); g.moveTo(12, -13); g.ellipse(6, -13, 6, 3.5, 0.4, 0, TAU); g.fillStyle = '#ffcf3a'; g.fill(); g.stroke();
};
(function () {
  const rail = document.querySelector('.rail'); if (!rail || $('btnLogin')) return;
  rail.insertAdjacentHTML('afterbegin', '<button id="btnLogin" class="railBtn"><span class="ri">{cal}</span><small>Login</small></button>');
  $('btnLogin').onclick = () => { initAudio(); sfx('coin'); openLogin(); };
})();
function loginBadge() {
  const b = $('btnLogin'); if (!b) return;
  let d = b.querySelector('.dot'); const r = loginReady();
  if (r) { if (!d) { d = document.createElement('i'); d.className = 'dot'; b.appendChild(d); } d.textContent = '!'; } else if (d) d.remove();
  b.classList.toggle('glow', r);
}
loginBadge(); updateMenu();
setTimeout(() => { if (state === 'menu' && loginReady() && $('panel').classList.contains('hidden')) openLogin(); }, 1100);
