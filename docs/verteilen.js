/* =====================================================================
   Tiefenzwerg v2.9 – Automatisch verteilen: Weltenbaum-Talente & Runen
   ===================================================================== */
UI.auto = g => {
  g.save(); g.rotate(-0.75);
  rr(g, -2.6, -4, 5.2, 21, 1.5); g.lineWidth = 2; fs(g, '#5a3a1a', OL);
  g.fillStyle = '#f4efe0'; g.fillRect(-2, 12, 4, 3);
  g.restore();
  const star = (x, y, r, c) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, q = i % 2 ? r * 0.38 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.lineWidth = 1.6; fs(g, c, OL); };
  star(5, -6, 10, '#ffe07a'); star(-10, -11, 4.5, '#bfe8ff'); star(12, 9, 4, '#9be070');
};

const AUTO = { tree: { mode: 'bal', keep: 0 }, rune: { mode: 'even', keep: 0 } };
const TREE_FOCUS = {
  off: ['atk', 'crit', 'critdmg', 'spd', 'boss', 'ullr', 'vali', 'hel', 'surtr', 'hodr', 'gungnir', 'megin', 'move'],
  def: ['hp', 'armor', 'dodge', 'regen', 'sif', 'baldr', 'idun', 'eir', 'vidar', 'walhall', 'megin'],
  loot: ['gold', 'xp', 'njord', 'gerd', 'draupnir', 'bragi', 'frigg'],
};
const TREE_MODES = [['bal', '{tree} Ausgewogen'], ['off', '{sword} Angriff'], ['def', '{heart} Verteidigung'], ['loot', '{gold} Beute']];
const RUNE_MODES = [['even', '{rune} Gleichmäßig'], ['rare', '{star} Seltene zuerst']];
const KEEP = [[0, 'Alles nutzen'], [0.25, '25 % behalten'], [0.5, '50 % behalten']];

/* ---------- Planung (nur simuliert, erst „Verteilen!“ gibt aus) ---------- */
function autoTreePlan(mode, keep) {
  const budget = Math.floor(save.gold * (1 - keep)), up = Object.assign({}, save.up), steps = {};
  const lv = k => k === 'root' ? 1 : up[k] || 0, focus = TREE_FOCUS[mode] || [];
  let spent = 0;
  for (let guard = 0; guard < 3000; guard++) {
    let best = null, bp = Infinity, bc = 0;
    for (const k of Object.keys(TREE)) {
      const u = UPG[k]; if (k === 'root' || !u) continue;
      const l = lv(k);
      if ((u.tier || 1) > save.mineLv || l >= u.max || lv(TREE[k].par) <= 0) continue;
      const c = upgCost(k, l); if (c > budget - spent) continue;
      const pr = c / (focus.includes(k) ? 4 : 1);
      if (pr < bp) { bp = pr; best = k; bc = c; }
    }
    if (!best) break;
    up[best] = lv(best) + 1; steps[best] = (steps[best] || 0) + 1; spent += bc;
  }
  return { steps, spent, n: Object.values(steps).reduce((a, b) => a + b, 0) };
}
function autoRuneList() { return SKILLS.filter(s => !s.off && (s.fusion || skillUnlocked(s))); }
function autoRunePlan(mode, keep) {
  const gB = Math.floor(save.gold * (1 - keep)), rB = Math.floor(save.runes * (1 - keep)), lv = {}, steps = {};
  let g = 0, r = 0;
  const list = autoRuneList();
  for (const s of list) lv[s.id] = runeLv(s.id);
  for (let guard = 0; guard < 1000; guard++) {
    let best = null;
    for (const s of list) {
      const L = lv[s.id]; if (L >= RUNE_MAX) continue;
      const cr = RUNE_COST.runes[L - 1], cg = RUNE_COST.gold[L - 1];
      if (r + cr > rB || g + cg > gB) continue;
      const rr = s.fusion ? -1 : (s.rar || 0), key = mode === 'rare' ? [s.fusion ? 9 : -rr, L] : [L + (s.fusion ? 10 : 0), rr];
      if (!best || key[0] < best.key[0] || (key[0] === best.key[0] && key[1] < best.key[1])) best = { s, key, cr, cg };
    }
    if (!best) break;
    lv[best.s.id]++; steps[best.s.id] = (steps[best.s.id] || 0) + 1; r += best.cr; g += best.cg;
  }
  return { steps, gold: g, runes: r, n: Object.values(steps).reduce((a, b) => a + b, 0) };
}

/* ---------- Fenster ---------- */
function autoChips(list, cur, attr) { return `<div class="auChips">${list.map(([v, l]) => `<button data-${attr}="${v}" class="${v === cur ? 'on' : ''}">${l}</button>`).join('')}</div>`; }
function openAutoTree() {
  const A = AUTO.tree, P = autoTreePlan(A.mode, A.keep);
  const items = Object.entries(P.steps).sort((a, b) => b[1] - a[1]).map(([k, n]) => {
    const l = save.up[k] || 0;
    return `<div class="auItem" style="--rc:${RARITY[treeRar(k)].col}"><span class="auIc">{t_${k}}</span><span class="auNm"><b>${UPG[k].name}</b><small>Stufe ${l} → ${l + n} / ${UPG[k].max}</small></span><b class="auPlus">+${n}</b></div>`;
  }).join('');
  const html = `<div class="auHero">{auto}<div><b>Yggdrasil wächst von selbst</b><span class="small">Das Gold wird nach deiner Wahl auf die Talente verteilt – die günstigsten bzw. passenden Äste zuerst.</span></div></div>
    <div class="auLbl">Schwerpunkt</div>${autoChips(TREE_MODES, A.mode, 'aum')}
    <div class="auLbl">Gold-Reserve</div>${autoChips(KEEP, A.keep, 'auk')}
    <div class="auSum ${P.n ? '' : 'none'}">${P.n ? `<span><b>+${P.n}</b> Talentstufen</span><span>{gold} <b>${fmt(P.spent)}</b> von ${fmt(save.gold)}</span>` : `{lock} Mit deinem Gold ist gerade keine Talentstufe bezahlbar.`}</div>
    <div class="auList">${items}</div>`;
  const btns = [];
  if (P.n) btns.push({ label: `{auto} Verteilen! (+${P.n})`, cls: 'gold', fn: () => applyAutoTree(P) });
  btns.push({ label: 'Abbrechen', fn: hidePanel });
  showPanel('{auto} Talente automatisch verteilen', html, btns);
  $('panel').querySelector('.box').className = 'box auBox';
  autoWire(openAutoTree, A);
}
function openAutoRunes() {
  const A = AUTO.rune, P = autoRunePlan(A.mode, A.keep);
  const items = Object.entries(P.steps).sort((a, b) => b[1] - a[1]).map(([id, n]) => {
    const s = SKILL[id], L = runeLv(id), col = RUNE_RAR[s.rar] ? RUNE_RAR[s.rar].col : '#ccc';
    return `<div class="auItem" style="--rc:${col}"><canvas class="rcv auRc" width="96" height="104" data-rn="${id}" data-lv="${L + n}"></canvas><span class="auNm"><b>${s.name}</b><small>Stufe ${L} → ${L + n} / ${RUNE_MAX}</small></span><b class="auPlus">+${n}</b></div>`;
  }).join('');
  const html = `<div class="auHero">{auto}<div><b>Runen von selbst verbessern</b><span class="small">Runensteine und Gold werden auf deine freigeschalteten Runen verteilt.</span></div></div>
    <div class="auLbl">Reihenfolge</div>${autoChips(RUNE_MODES, A.mode, 'aum')}
    <div class="auLbl">Reserve (Gold & Runensteine)</div>${autoChips(KEEP, A.keep, 'auk')}
    <div class="auSum ${P.n ? '' : 'none'}">${P.n ? `<span><b>+${P.n}</b> Runenstufen</span><span>{rune} <b>${fmt(P.runes)}</b>/${fmt(save.runes)} · {gold} <b>${fmt(P.gold)}</b></span>` : `{lock} Dafür reichen deine Runensteine oder dein Gold gerade nicht.`}</div>
    <div class="auList">${items}</div>`;
  const btns = [];
  if (P.n) btns.push({ label: `{auto} Verbessern! (+${P.n})`, cls: 'gold', fn: () => applyAutoRunes(P) });
  btns.push({ label: 'Abbrechen', fn: hidePanel });
  showPanel('{auto} Runen automatisch verbessern', html, btns);
  $('panel').querySelector('.box').className = 'box auBox';
  paintRunes($('panelBody'));
  autoWire(openAutoRunes, A);
}
function autoWire(reopen, A) {
  const b = $('panelBody');
  b.querySelectorAll('[data-aum]').forEach(x => x.onclick = () => { sfx('coin'); A.mode = x.dataset.aum; reopen(); });
  b.querySelectorAll('[data-auk]').forEach(x => x.onclick = () => { sfx('coin'); A.keep = +x.dataset.auk; reopen(); });
}
function applyAutoTree(P) {
  let cost = 0;
  for (const [k, n] of Object.entries(P.steps)) for (let i = 0; i < n; i++) cost += upgCost(k, (save.up[k] || 0) + i);
  if (cost > save.gold) { openAutoTree(); return; }
  save.gold -= cost;
  for (const [k, n] of Object.entries(P.steps)) save.up[k] = (save.up[k] || 0) + n;
  persist(); sfx('loot'); hidePanel(); updateMenu(); renderPage();
  requestAnimationFrame(() => Object.keys(P.steps).forEach((k, i) => setTimeout(() => { const el = document.querySelector(`[data-tn="${k}"]`); if (el) el.classList.add('grow', 'auGlow'); }, i * 70)));
  autoToast(`+${P.n} Talentstufen für ${fmt(cost)} Gold`);
}
function applyAutoRunes(P) {
  let g = 0, r = 0;
  for (const [id, n] of Object.entries(P.steps)) for (let i = 0; i < n; i++) { const L = runeLv(id) + i; g += RUNE_COST.gold[L - 1]; r += RUNE_COST.runes[L - 1]; }
  if (g > save.gold || r > save.runes) { openAutoRunes(); return; }
  save.gold -= g; save.runes -= r;
  if (!save.runeLv) save.runeLv = {};
  for (const [id, n] of Object.entries(P.steps)) { save.runeLv[id] = runeLv(id) + n; delete _runeCache[id]; }
  persist(); sfx('loot'); hidePanel(); updateMenu(); renderPage();
  requestAnimationFrame(() => Object.keys(P.steps).forEach((id, i) => setTimeout(() => { const el = document.querySelector(`.runeCard[data-rune="${id}"]`); if (el) el.classList.add('auGlow'); }, i * 70)));
  autoToast(`+${P.n} Runenstufen verbessert`);
}
function autoToast(txt) {
  const t = document.createElement('div'); t.className = 'auToast'; t.textContent = '{auto} ' + txt;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
}

/* ---------- Knöpfe auf den Seiten ---------- */
function autoBar(id, n, label) {
  return `<div class="auBar"><button class="btn ${n ? 'gold' : ''}" id="${id}">{auto} ${label}</button><span class="auCnt ${n ? 'on' : ''}">${n ? `+${n} möglich` : 'nichts bezahlbar'}</span></div>`;
}
{
  const _au_renderRunes = renderRunes;
  renderRunes = function () {
    _au_renderRunes();
    const body = $('pageBody'), anchor = body.querySelector('.hint');
    if (!anchor || $('autoRunes')) return;
    anchor.insertAdjacentHTML('afterend', autoBar('autoRunes', autoRunePlan('even', 0).n, 'Runen automatisch verbessern'));
    $('autoRunes').onclick = () => { initAudio(); sfx('coin'); openAutoRunes(); };
  };
  const _au_renderPower = renderPower;
  renderPower = function () {
    _au_renderPower();
    const body = $('pageBody'), anchor = $('treeWrap');
    if (!anchor || $('autoTree')) return;
    anchor.insertAdjacentHTML('afterend', autoBar('autoTree', autoTreePlan('bal', 0).n, 'Talente automatisch verteilen'));
    $('autoTree').parentElement.classList.add('stick');
    $('autoTree').onclick = () => { initAudio(); sfx('coin'); openAutoTree(); };
  };
}
