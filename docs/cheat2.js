'use strict';
/* ===== Tiefenzwerg 7.7 – Cheat-Menü neu: Reiter, Suche, Sammlung, Geschenke =====
   Das alte Menü wird wie bisher aufgebaut (alle Knöpfe und „Übernehmen“ funktionieren unverändert)
   und danach in Reiter einsortiert. Dazu kommen „Sammlung“ (alles einzeln freischalten) und „Geschenke“. */
const CH2 = { tab: 'wallet' };
const CH2_TABS = [
  ['wallet', '{gold}', 'Währung'], ['chest', '{chest}', 'Truhen'], ['gear', '{blade}', 'Ausrüstung'],
  ['coll', '{star}', 'Sammlung'], ['game', '{cheat}', 'Spiel'], ['run', '{heart}', 'Lauf'],
  ['gift', '{gift}', 'Geschenke'], ['acct', '{warn}', 'Konto'],
];
const CH2_MAP = { 'Währung': 'wallet', 'Freischalten': 'coll', 'Truhe öffnen': 'chest', 'Talente & Ausrüstung': 'gear', 'Waffe erschaffen': 'gear',
  'Spiel-Cheats': 'game', 'Aktueller Lauf – Werte': 'run', 'Fähigkeiten': 'run' };

function ch2CollHtml() {
  const chip = (kind, id, name, own, col) => `<button class="c2chip${own ? ' on' : ''}" data-c2k="${kind}" data-c2id="${id}" data-n="${String(name).replace(/"/g, '&quot;')}" ${col ? `style="--rc:${col}"` : ''}>${own ? '{check} ' : ''}${name}</button>`;
  const outs = OUTFITS.slice().sort((a, b) => b.rar - a.rar || a.name.localeCompare(b.name));
  const cos = typeof COSM !== 'undefined' ? Object.entries(COSM).sort((a, b) => String(a[1].name).localeCompare(String(b[1].name))) : [];
  const pets = typeof PETS !== 'undefined' ? Object.entries(PETS) : [];
  const sh = save.bshards || {};
  return `<div class="hint small">Antippen = besitzen an/aus. Wirkt sofort.</div>
  <div class="c2sub"><span>{helmet} Outfits</span> <button class="btn mini" data-c2all="outfit">alle</button></div>
  <div class="c2chips">${outs.map(o => chip('outfit', o.id, o.name, save.outfits.includes(o.id), RARITY[Math.min(4, o.rar)].col)).join('')}</div>
  <div class="c2sub"><span>{star} Kosmetik</span> <button class="btn mini" data-c2all="cosm">alle</button></div>
  <div class="c2chips">${cos.map(([k, c]) => chip('cosm', k, c.name || k, (save.cosm || []).includes(k), c.rar != null ? RARITY[Math.min(4, c.rar)].col : '')).join('')}</div>
  <div class="c2sub"><span>{heart} Begleiter</span> <button class="btn mini" data-c2all="pet">alle</button></div>
  <div class="c2chips">${pets.map(([k, c]) => chip('pet', k, c.name, save.pets.includes(k), c.rar != null ? RARITY[Math.min(4, c.rar)].col : '')).join('')}</div>
  <div class="c2sub"><span>{bshard} Boss-Splitter</span></div>
  ${typeof BW_KEYS !== 'undefined' ? BW_KEYS.map(k => `<div class="row"><span class="grow">${WTYPES[k].name} <span class="small">(${bwBossName(BW[k].ref)})</span></span><input type="number" min="0" step="1" data-c2sh="${k}" value="${sh[k] || 0}"></div>`).join('') : ''}
  <div class="c2sub"><span>{dice} Sonstiges</span></div>
  <div class="row"><span class="grow">{lcoin} Glücksmünzen</span><input type="number" min="0" id="c2_coins" value="${save.slotCoins || 0}"></div>
  <div class="row"><span class="grow">{forge} Minenstufe (max ${typeof MINE_MAX !== 'undefined' ? MINE_MAX : '?'})</span><input type="number" min="1" id="c2_mine" value="${save.mineLv || 1}"></div>
  ${typeof RAT_NEED !== 'undefined' ? `<div class="row"><span class="grow">🌰 Goldeicheln</span><input type="number" min="0" id="c2_nuts" value="${save.ratNuts || 0}"></div>` : ''}
  <div class="row"><span class="grow">{rune} Alle Runen auf Stufe</span><input type="number" min="0" id="c2_runeLv" value="${typeof RUNE_MAX !== 'undefined' ? RUNE_MAX : 5}"><button class="btn mini blue" id="c2_runeSet">Setzen</button></div>
  <div class="row"><span class="grow">{chest} Wartende Truhen</span><b>${save.pending.length}</b><button class="btn mini red" id="c2_pendClr">Leeren</button></div>`;
}
function ch2BindColl(root) {
  root.querySelectorAll('[data-c2k]').forEach(b => b.onclick = () => {
    const k = b.dataset.c2k, id = b.dataset.c2id;
    const list = k === 'outfit' ? save.outfits : k === 'pet' ? save.pets : (save.cosm = save.cosm || []);
    const i = list.indexOf(id);
    if (i >= 0) { if (k === 'outfit' && (id === 'miner' || save.outfit === id)) { toast('Das getragene Outfit bleibt', '#ffcf6b'); return; } list.splice(i, 1); }
    else list.push(id);
    if (k === 'pet' && i >= 0 && save.petOn === id) save.petOn = null;
    persist(); sfx('coin'); b.classList.toggle('on', i < 0); b.innerHTML = (i < 0 ? '{check} ' : '') + b.dataset.n;
  });
  root.querySelectorAll('[data-c2all]').forEach(b => b.onclick = () => {
    const k = b.dataset.c2all;
    if (k === 'outfit') save.outfits = [...new Set(save.outfits.concat(OUTFITS.map(o => o.id)))];
    if (k === 'cosm') save.cosm = [...new Set((save.cosm || []).concat(Object.keys(COSM)))];
    if (k === 'pet') for (const id of Object.keys(PETS)) petGive(id);
    persist(); sfx('loot'); ch2Rebuild('coll');
  });
  root.querySelectorAll('[data-c2sh]').forEach(inp => inp.onchange = () => { save.bshards = save.bshards || {}; save.bshards[inp.dataset.c2sh] = Math.max(0, Math.floor(+inp.value || 0)); persist(); });
  const num = (id, fn) => { const el = $(id); if (el) el.onchange = () => { fn(Math.max(0, Math.floor(+el.value || 0))); persist(); updateMenu(); }; };
  num('c2_coins', v => { save.slotCoins = v; });
  num('c2_mine', v => { save.mineLv = clamp(v, 1, typeof MINE_MAX !== 'undefined' ? MINE_MAX : 99); });
  num('c2_nuts', v => { save.ratNuts = v; if (typeof ratGive === 'function' && v >= RAT_NEED) ratGive(); });
  if ($('c2_runeSet')) $('c2_runeSet').onclick = () => { const v = Math.max(0, Math.floor(+$('c2_runeLv').value || 0)); save.runeLv = save.runeLv || {}; for (const s of SKILLS) save.runeLv[s.id] = Math.min(v, typeof RUNE_MAX !== 'undefined' ? RUNE_MAX : v); persist(); sfx('level'); $('c2_runeSet').textContent = '{check} Gesetzt'; };
  if ($('c2_pendClr')) $('c2_pendClr').onclick = () => { save.pending = []; persist(); ch2Rebuild('coll'); };
}
function ch2Rebuild(tab) {
  const panel = document.querySelector(`#cheatBox .c2panel[data-tab="${tab}"]`); if (!panel) return;
  if (tab === 'coll') { const keep = panel.querySelector('.c2keep'); panel.innerHTML = ''; if (keep) panel.appendChild(keep); panel.insertAdjacentHTML('beforeend', ch2CollHtml()); ch2BindColl(panel); }
}
function ch2Show(tab) {
  CH2.tab = tab;
  const box = $('cheatBox');
  box.querySelectorAll('.c2tab').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  box.querySelectorAll('.c2panel').forEach(p => p.classList.toggle('hidden', p.dataset.tab !== tab));
  const q = $('c2_q'); if (q && q.value) { q.value = ''; ch2Filter(''); }
  box.querySelector('.c2body').scrollTop = 0;
}
function ch2Filter(q) {
  const box = $('cheatBox'), s = q.trim().toLowerCase();
  const panels = box.querySelectorAll('.c2panel');
  if (!s) { panels.forEach(p => { p.classList.toggle('hidden', p.dataset.tab !== CH2.tab); p.querySelectorAll('.c2hide').forEach(e => e.classList.remove('c2hide')); }); box.querySelector('.c2tabs').classList.remove('dim'); return; }
  box.querySelector('.c2tabs').classList.add('dim');
  panels.forEach(p => {
    let any = false;
    p.querySelectorAll('.row, .btnrow > button, .c2chip, .gsIt').forEach(el => { const hit = el.textContent.toLowerCase().includes(s) || [...el.querySelectorAll('option:checked')].some(o => o.textContent.toLowerCase().includes(s)); el.classList.toggle('c2hide', !hit); if (hit) any = true; });
    p.querySelectorAll('.btnrow').forEach(r => r.classList.toggle('c2hide', ![...r.children].some(c => !c.classList.contains('c2hide'))));
    p.classList.toggle('hidden', !any || p.dataset.tab === 'gift');
  });
}
{
  const _oc = openCheat;
  openCheat = function () {
    _oc.apply(this, arguments);
    const box = $('cheatBox'); if (!box || $('cheat').classList.contains('hidden') || box.querySelector('.c2tabs')) return;
    const inRun = !!(run && p);
    // vorhandene Teile einsammeln
    const kids = [...box.children], groups = {}, put = (tab, el) => (groups[tab] = groups[tab] || []).push(el);
    const applyRow = $('c_apply') && $('c_apply').closest('.btnrow');
    const resetEls = kids.filter(el => el.querySelector && (el.querySelector('#c_reset1, #c_reset, #c_reset2') || el.classList.contains('cResetNote')));
    let cur = 'wallet';
    for (const el of kids) {
      if (el.tagName === 'H2' || el === applyRow || resetEls.includes(el)) continue;
      if (el.classList.contains('sec')) { const t = el.textContent.trim(); cur = CH2_MAP[t] || cur; if (t === 'Freischalten') { put('coll', el); continue; } }
      put(cur, el);
    }
    box.innerHTML = `<div class="c2head"><h2>{cheat} Cheat-Menü</h2><input id="c2_q" class="c2q" placeholder="Suchen …" autocomplete="off"></div>
      <div class="c2tabs">${CH2_TABS.filter(([k]) => k !== 'run' || inRun).map(([k, ic, n]) => `<button class="c2tab" data-tab="${k}"><span>${ic}</span>${n}</button>`).join('')}</div>
      <div class="c2body">${CH2_TABS.map(([k]) => `<div class="c2panel hidden" data-tab="${k}"></div>`).join('')}</div>
      <div class="c2foot"></div>`;
    const P = k => box.querySelector(`.c2panel[data-tab="${k}"]`);
    for (const [k, els] of Object.entries(groups)) { const pn = P(k); if (pn) for (const el of els) pn.appendChild(el); }
    // Sammlung: alter „Alles freischalten“-Block oben, neue Einzelteile darunter
    const coll = P('coll'), keep = document.createElement('div'); keep.className = 'c2keep';
    while (coll.firstChild) keep.appendChild(coll.firstChild);
    coll.appendChild(keep); coll.insertAdjacentHTML('beforeend', ch2CollHtml()); ch2BindColl(coll);
    // Konto
    const acct = P('acct');
    acct.insertAdjacentHTML('beforeend', `<div class="hint small">Spielstand sichern, übertragen oder zurücksetzen.</div><div class="btnrow"><button class="btn gold" id="c2_saveio">{disk} Spielstand-Code</button></div>`);
    for (const el of resetEls) acct.appendChild(el);
    $('c2_saveio').onclick = () => { closeCheat(); openSaveIO(); };
    // Geschenke
    P('gift').innerHTML = gsHtml(); gsBind();
    // Fußleiste
    if (applyRow) box.querySelector('.c2foot').appendChild(applyRow);
    // leere Reiter ausblenden
    box.querySelectorAll('.c2tab').forEach(b => { if (!P(b.dataset.tab).children.length) b.remove(); });
    box.querySelectorAll('.c2tab').forEach(b => b.onclick = () => { sfx('coin'); ch2Show(b.dataset.tab); });
    $('c2_q').oninput = e => ch2Filter(e.target.value);
    ch2Show(box.querySelector(`.c2tab[data-tab="${CH2.tab}"]`) ? CH2.tab : 'wallet');
    box.scrollTop = 0; paintCanvases(box);
  };
}
