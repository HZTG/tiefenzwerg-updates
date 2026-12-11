'use strict';
/* ================= v3.3: Die Schmiede – eigene Seite, leicht zu finden, mit neuen Rezepten ================= */

/* neue Stufen für Veredelung und Rüstung (brauchen Minenstufe) */
WEAPONS.push({ name: 'Uru-Schliff', pct: 1.5, cost: 800, mine: 12 }, { name: 'Sternenstahl-Schliff', pct: 2.1, cost: 1400, mine: 20 }, { name: 'Ymir-Runenschliff', pct: 2.8, cost: 2200, mine: 28 });
ARMORS.push({ name: 'Uru-Panzer', pct: 1.5, cost: 800, mine: 12 }, { name: 'Sternenharnisch', pct: 2.1, cost: 1400, mine: 20 }, { name: 'Rüstung der Einherjer', pct: 2.8, cost: 2200, mine: 28 });

const FORGE_CASTS = [
  { id: 'simple', name: 'Einfacher Guss', txt: 'Zufällige Waffe, mindestens Selten', min: 1, luck: 0.2, cost: { parts: 40 } },
  { id: 'master', name: 'Meisterguss', txt: 'Zufällige Waffe, mindestens Episch', min: 2, luck: 0.45, cost: { parts: 120, runes: 10 } },
  { id: 'ancestor', name: 'Ahnenguss', txt: 'Mindestens Legendär, kleine Chance auf Mythisch', min: 3, luck: 0.9, cost: { parts: 350, runes: 40, gems: 150 }, ch: 5 },
];
function bwCost(B) { return B.rar === 2 ? { gold: 3000, parts: 60 } : B.rar === 3 ? { gold: 8000, parts: 150, runes: 30 } : { gold: 20000, parts: 300, runes: 80 }; }
const RES_IC = { gold: '{gold}', parts: '{parts}', runes: '{rune}', gems: '{gem}' };
function canPay(c) { return Object.entries(c).every(([k, v]) => (save[k] || 0) >= v); }
function pay(c) { for (const [k, v] of Object.entries(c)) save[k] -= v; }
function costHtml(c) { return Object.entries(c).map(([k, v]) => `<span class="cost${(save[k] || 0) < v ? ' no' : ''}">${RES_IC[k]} ${fmt(v)}</span>`).join(''); }

function openForge() { sfx('coin'); setTab('forge'); }
function forgeAnim(it, title) {
  showPanel(title, `<div class="forgeWin r${it.rar}">${weaponCanvas(it, 140)}<div class="wname" style="color:${RARITY[it.rar].col}">${weaponName(it)}</div><div class="small">${RARITY[it.rar].name} · ${WTYPES[it.type].name}</div></div>`,
    [{ label: '{check} Ausrüsten', cls: 'green', fn: () => { save.equip = it.uid; persist(); hidePanel(); renderPage(); } }, { label: 'Weiter', fn: () => { hidePanel(); renderPage(); } }]);
  $('panel').querySelector('.box').classList.add('tier' + Math.min(3, it.rar));
  paintCanvases($('panelBody'));
  sfx('loot');
}
function renderForge() {
  const sh = save.bshards || {}, eq = equippedItem(), mine = save.mineLv || 1;
  const tier = (key, list, label, stat) => {
    const l = save.forge[key], cur = list[l], next = list[l + 1], lock = next && next.mine && mine < next.mine;
    const pips = list.map((t, i) => `<i class="${i <= l ? 'on' : ''}${t.mine ? ' hi' : ''}"></i>`).join('');
    return `<div class="fgTier"><span class="ic">${key === 'weapon' ? '{forge}' : '{shield}'}</span><div class="grow"><b>${label}: ${cur.name}</b><div class="fgPips">${pips}</div>
      <span class="small">+${Math.round(cur.pct * 100)} % ${stat}${next ? ` → <b>+${Math.round(next.pct * 100)} %</b> (${next.name})` : ''}</span></div>
      ${!next ? '<b class="fgMax">MAX</b>' : lock ? `<b class="small">{lock} Minenstufe ${next.mine}</b>` : `<button class="btn blue" data-fg="${key}" ${save.gems < next.cost ? 'disabled' : ''}>{gem} ${next.cost}</button>`}</div>`;
  };
  const bossRows = BW_KEYS.map(k => {
    const B = BW[k], n = sh[k] || 0, need = bwNeed(B.ref), own = save.inv.some(i => i.type === k), c = bwCost(B), ready = n >= need && canPay(c);
    return `<div class="fgBoss${ready ? ' ready' : ''}" style="--rc:${RARITY[B.rar].col}">${weaponCanvas({ type: k, rar: B.rar }, 56)}
      <div class="grow"><b style="color:${RARITY[B.rar].col}">${WTYPES[k].name}</b>${own ? ' <span class="small">{check} besessen</span>' : ''}<br>
        <span class="small">${bwBossName(B.ref)} · Set mit ${OUTFIT[B.outfit].name}</span>
        <div class="fgBar"><i style="width:${Math.min(100, n / need * 100)}%"></i><span>{bshard} ${Math.min(n, need)} / ${need}</span></div>
        ${n >= need ? `<div class="costs">${costHtml(c)}</div>` : ''}</div>
      <button class="btn ${ready ? 'gold' : ''}" data-bw="${k}" ${ready ? '' : 'disabled'}>{forge} Schmieden</button></div>`;
  }).join('');
  const casts = FORGE_CASTS.map(F => {
    const lock = F.ch && save.unlocked < F.ch;
    return `<div class="fgCast"><div class="grow"><b>${F.name}</b><br><span class="small">${F.txt}</span><div class="costs">${costHtml(F.cost)}</div></div>
      ${lock ? `<b class="small">{lock} ab Kapitel ${F.ch}</b>` : `<button class="btn gold" data-cast="${F.id}" ${canPay(F.cost) ? '' : 'disabled'}>{forge} Gießen</button>`}</div>`;
  }).join('');
  const reCost = { parts: 150, runes: 20 };
  const reforge = eq.rar >= 3 ? `<div class="fgCast"><div class="grow"><b>${weaponName(eq)}</b><br><span class="small">Element: ${eq.elem ? ELEM[eq.elem].name : '–'}</span><div class="costs">${costHtml(reCost)}</div></div>
      <div class="fgEl">${['fire', 'ice', 'bolt'].map(el => `<button class="btn mini" data-el="${el}" ${eq.elem === el || !canPay(reCost) ? 'disabled' : ''}>${ELEM[el].name}</button>`).join('')}</div></div>`
    : `<div class="hint">Nur legendäre und mythische Waffen haben ein Element zum Umschmieden.</div>`;
  pageSet('{forge} Schmiede von Nidavellir', `
    <div class="fgHero"><canvas id="fgAnvil" width="300" height="120"></canvas><div class="fgRes">{gold} ${fmt(save.gold)} · {gem} ${fmt(save.gems)} · {parts} ${fmt(save.parts)} · {rune} ${fmt(save.runes)}</div></div>
    <div class="hint">Hier wird geschmiedet: Boss-Waffen aus Boss-Splittern, neue Waffen aus Teilen und dauerhafte Verbesserungen für alle Waffen.</div>
    <div class="sec">{crown} Boss-Waffen</div>
    <div class="hint small">Jeder Boss lässt einen Boss-Splitter {bshard} fallen. Mit genug Splittern schmiedest du seine Waffe – sie bildet mit dem passenden Outfit ein Set. <button class="btn mini gold" id="fgSets">{set} Sets ansehen</button></div>
    ${bossRows}
    <div class="sec">{forge} Waffe gießen</div>${casts}
    <div class="sec">{up} Veredelung & Rüstung</div>
    ${tier('weapon', WEAPONS, 'Veredelung', 'Angriff (alle Waffen)')}${tier('armor', ARMORS, 'Rüstung', 'Leben')}
    <div class="sec">{fire} Element umschmieden</div>${reforge}`);
  const body = $('pageBody');
  body.querySelectorAll('[data-fg]').forEach(bt => bt.onclick = () => {
    const k = bt.dataset.fg, list = k === 'weapon' ? WEAPONS : ARMORS, next = list[save.forge[k] + 1];
    if (next && save.gems >= next.cost && !(next.mine && mine < next.mine)) { save.gems -= next.cost; save.forge[k]++; persist(); sfx('buy'); forgeFlash(); renderPage(); }
  });
  body.querySelectorAll('[data-bw]').forEach(bt => bt.onclick = () => {
    const k = bt.dataset.bw, B = BW[k], c = bwCost(B), need = bwNeed(B.ref);
    if ((sh[k] || 0) < need || !canPay(c)) return;
    pay(c); save.bshards[k] -= need; const it = makeBossItem(k); addToInv(it); persist(); forgeAnim(it, '{crown} Boss-Waffe geschmiedet!');
  });
  body.querySelectorAll('[data-cast]').forEach(bt => bt.onclick = () => {
    const F = FORGE_CASTS.find(f => f.id === bt.dataset.cast); if (!canPay(F.cost)) return;
    pay(F.cost); const it = rollWeapon(F.min, F.luck, null, Math.max(F.ch || 1, save.unlocked)); addToInv(it); persist();
    const got = save.inv.find(i => i.uid === it.uid) || it; forgeAnim(got, '{forge} Frisch gegossen!');
  });
  body.querySelectorAll('[data-el]').forEach(bt => bt.onclick = () => {
    if (!canPay(reCost) || eq.rar < 3) return; pay(reCost); eq.elem = bt.dataset.el; persist(); sfx('buy'); forgeFlash(); renderPage();
  });
  const sb = $('fgSets'); if (sb) sb.onclick = () => { sfx('coin'); openSets(); };
  forgeAnvil();
}
let forgeFlashT = 0;
function forgeFlash() { forgeFlashT = performance.now(); }
function forgeAnvil() {
  const c = $('fgAnvil'); if (!c) return;
  const g = c.getContext('2d'), loop = () => {
    if (!c.isConnected) return;
    const t = performance.now() / 1000, hit = (t * 1.2) % 1, fl = Math.max(0, 1 - (performance.now() - forgeFlashT) / 600);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
    // Esse
    const gl = g.createRadialGradient(70, 90, 5, 70, 90, 70); gl.addColorStop(0, `rgba(255,140,40,${0.55 + Math.sin(t * 7) * 0.1 + fl * 0.4})`); gl.addColorStop(1, 'rgba(255,90,20,0)');
    g.fillStyle = gl; g.fillRect(0, 0, 160, 120);
    rr(g, 30, 70, 80, 40, 8); g.lineWidth = 3; fs(g, '#3a2a22', OL); g.fillStyle = `rgba(255,${150 + Math.sin(t * 9) * 50 | 0},40,.9)`; rr(g, 40, 78, 60, 14, 5); g.fill();
    // Amboss
    g.save(); g.translate(205, 92);
    g.beginPath(); g.moveTo(-48, -16); g.lineTo(42, -16); g.quadraticCurveTo(58, -16, 62, -26); g.lineTo(30, -6); g.lineTo(18, -6); g.lineTo(22, 10); g.lineTo(-24, 10); g.lineTo(-20, -6); g.lineTo(-40, -6); g.closePath();
    g.lineWidth = 3; fs(g, lgrad(g, '#9aa4b0', '#3a4048', -26, 10), OL);
    rr(g, -30, 10, 56, 10, 3); fs(g, '#4a3a2a', OL);
    // glühendes Werkstück
    rr(g, -12, -22, 30, 6, 3); fs(g, `rgb(255,${140 + Math.sin(t * 5) * 40 | 0},60)`, OL);
    // Hammer schwingt
    const a = hit < 0.25 ? -1.2 + hit * 4 * 1.2 : -1.2 * Math.min(1, (hit - 0.25) / 0.75);
    g.save(); g.translate(30, -60); g.rotate(a); rr(g, -3, 0, 6, 44, 2); g.lineWidth = 2.2; fs(g, '#7a5232', OL); rr(g, -14, 36, 28, 14, 3); fs(g, '#5a6068', OL); g.restore();
    if (hit < 0.3) { const k = hit / 0.3; for (let i = 0; i < 8; i++) { const an = -Math.PI / 2 + (i - 3.5) * 0.35; g.fillStyle = `rgba(255,${200 - i * 10},80,${1 - k})`; g.beginPath(); g.arc(3 + Math.cos(an) * k * 40, -22 + Math.sin(an) * k * 34 + k * k * 20, 2, 0, TAU); g.fill(); } }
    g.restore();
    requestAnimationFrame(loop);
  };
  loop();
}
/* Seite einhängen */
{
  const _rp = renderPage;
  renderPage = function () {
    if (curTab !== 'forge') return _rp();
    renderForge(); paintCanvases($('pageBody')); updateMenu();
  };
}
/* leicht zu finden: Knopf in der linken Leiste, in der Waffenkammer und im Götterbaum */
(function addForgeBtn() {
  const after = $('btnRank') || $('btnQuests'); if (!after || $('btnForge')) return;
  after.insertAdjacentHTML('afterend', '<button id="btnForge" class="railBtn forge"><span class="ri">{forge}</span><small>Schmiede</small></button>');
  $('btnForge').onclick = openForge;
  if (typeof dsFitRail === 'function') requestAnimationFrame(dsFitRail);
})();
{
  const _ra = renderArmory;
  renderArmory = function () {
    _ra();
    if (detailUid !== null) return;
    const b = document.createElement('div'); b.className = 'fgLinks';
    b.innerHTML = `<button class="btn gold" id="toForge">{forge} Schmiede</button><button class="btn" id="toSets">{set} Sets</button>`;
    $('pageBody').prepend(b);
    $('toForge').onclick = openForge; $('toSets').onclick = () => { sfx('coin'); openSets(); };
  };
  const _rpw = renderPower;
  renderPower = function () {
    _rpw();
    const secs = [...$('pageBody').querySelectorAll('.sec')], s = secs.find(x => /Schmiede/.test(x.textContent));
    if (s) { let n = s.nextElementSibling; while (n && !n.classList.contains('sec')) { const nx = n.nextElementSibling; if (n.classList.contains('row')) n.remove(); n = nx; }
      s.insertAdjacentHTML('afterend', '<div class="fgLinks"><button class="btn gold" id="toForge2">{forge} Veredelung & Rüstung jetzt in der Schmiede</button></div>');
      $('toForge2').onclick = openForge; }
  };
}
