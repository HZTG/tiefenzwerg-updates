'use strict';
/* ================= v3.7: Glücksautomaten – seltenere Top-Gewinne, Nieten & neue Preise ================= */

/* ---------- neue Gewinn-Tabelle (Prozent, Summe 100) ---------- */
const GM_TABLE2 = [
  ['jack', 0.15], ['chest', 0.3], ['helm', 0.55], ['rune', 0.9], ['gem', 1.6], ['key', 2.5], ['axe', 3],
  ['clover', 3.5], ['anvil', 4], ['mead', 6], ['coin', 9], ['pair', 26], ['stone', 6], ['rat', 4], ['none', 32.5],
];
GM_TABLE.length = 0; GM_TABLE2.forEach(r => GM_TABLE.push(r));
for (const k of Object.keys(GM_CH)) delete GM_CH[k];
Object.assign(GM_CH, Object.fromEntries(GM_TABLE));
const GM_NIETE = ['stone', 'rat', 'none'];
const GM_GOOD = ['coin', 'mead', 'helm', 'axe', 'gem', 'rune', 'chest', 'key', 'clover', 'anvil'];

gmSyms = function (m) { return ['coin', 'mead', 'helm', 'axe', 'gem', 'rune', MACH[m].jack, 'chest', 'key', 'clover', 'anvil', 'stone', 'rat']; };
GM_SYM_NAME = function (s) {
  return { coin: 'Münzen', mead: 'Methörner', helm: 'Helme', axe: 'Äxte', gem: 'Juwelen', rune: 'Runensteine', wolf: 'Wölfe', raven: 'Raben', sun: 'Sonnen', sword: 'Schwerter',
    chest: 'Truhen', key: 'Schlüssel', clover: 'Glücksklee', anvil: 'Ambosse', stone: 'Geröll', rat: 'Ratten' }[s] || s;
};
Object.assign(SYM_NAME, { key: 'Truhenschlüssel', clover: 'Glücksklee', anvil: 'Amboss', stone: 'Geröll', rat: 'Minenratte' });

/* ---------- Entscheidung ---------- */
gmDecide = function (m) {
  const M = MACH[m], miss = M.outfits.filter(id => !save.outfits.includes(id)), done = gmComplete(m);
  gmSetPity(m, gmPity(m) + 1);
  let res;
  if (gmPity(m) >= SLOT_PITY && (miss.length || gmCosmMissing(m).length)) res = miss.length ? (Math.random() < 0.1 ? 'jack' : 'helm') : 'chest';
  else res = GM_TABLE[rollTier(GM_TABLE.map(t => t[1]))][0];
  const syms = gmSyms(m), sym = r => r === 'jack' ? M.jack : r;
  let reels;
  if (res === 'pair') { // zwei Gleiche – immer ein wertvolles Symbol
    const a = pick(GM_GOOD.concat([M.jack])), b = pick(syms.filter(s => s !== a)), pos = randi(0, 2); reels = [a, a, a]; reels[pos] = b;
  } else if (res === 'none') {
    // manchmal „knapp daneben“: zwei Jackpot-Symbole, das dritte rutscht durch
    if (Math.random() < 0.12) { const b = pick(syms.filter(s => s !== M.jack)); reels = [M.jack, M.jack, b]; if (Math.random() < 0.5) [reels[1], reels[2]] = [reels[2], reels[1]]; }
    else { const a = pick(syms), b = pick(syms.filter(s => s !== a)), c = pick(syms.filter(s => s !== a && s !== b)); reels = [a, b, c]; }
  } else reels = [sym(res), sym(res), sym(res)];
  const loot = []; let big = false, msg = '', great = false, near = false;
  switch (res) {
    case 'jack': {
      big = true;
      if (done) {
        great = true;
        const cm = gmCosmMissing(m), ca = gmCosmMissing();
        if (cm.length) loot.push({ k: 'cosm', id: pick(cm) }); else if (ca.length) loot.push({ k: 'cosm', id: pick(ca) });
        loot.push({ k: 'weapon', item: gmWeapon(m, 4, 1) }); loot.push({ k: 'gems', n: 400 }); loot.push({ k: 'runes', n: 6 }); loot.push({ k: 'slotCoins', n: 3 });
        msg = `Die große ${M.god}-Truhe öffnet sich!`;
      } else {
        const top = miss.find(id => OUTFIT[id].rar === 4) || (miss.length ? pick(miss) : null);
        if (top) loot.push({ k: 'outfit', id: top });
        if (m === 'loki' || !top) loot.push({ k: 'weapon', item: gmWeapon(m, 4, 1) });
        loot.push({ k: 'gems', n: 200 });
        msg = `JACKPOT! ${m === 'loki' ? 'Der Fenris-Wolf heult!' : m === 'odin' ? 'Die Raben kreisen!' : m === 'baldur' ? 'Die Sonne bricht durch!' : 'Tyrs Schwert erhebt sich!'}`;
      }
      break;
    }
    case 'chest': {
      big = true; const cm = gmCosmMissing(m);
      if (cm.length) loot.push({ k: 'cosm', id: pick(cm) }); else { loot.push({ k: 'gems', n: 150 }); loot.push({ k: 'slotCoins', n: 2 }); }
      loot.push({ k: 'weapon', item: gmWeapon(m, 3, 0.8) });
      msg = `Drei Truhen – die ${M.god}-Truhe!`; break;
    }
    case 'helm': {
      const m2 = miss.filter(id => OUTFIT[id].rar < 4), o = m2.length ? pick(m2) : miss.length ? miss[0] : null;
      if (o) loot.push({ k: 'outfit', id: o }); else { loot.push({ k: 'gems', n: 250 }); loot.push({ k: 'runes', n: 4 }); }
      big = true; msg = 'Drei Helme – ein neues Outfit!'; break;
    }
    case 'rune': {
      const myth = m === 'loki' && Math.random() < 0.15;
      loot.push({ k: 'weapon', item: gmWeapon(m, myth ? 4 : 3) }); big = true; msg = myth ? 'Lokis Trick – eine MYTHISCHE Waffe!' : 'Drei Runensteine – legendär!'; break;
    }
    case 'gem': loot.push({ k: 'gems', n: 200 }); big = true; msg = 'Drei Juwelen!'; break;
    case 'key': {
      const tier = Math.random() < 0.25 ? 3 : 2;
      loot.push({ k: 'chest', tier }); msg = `Drei Schlüssel – eine ${CHESTS[tier].name}!`; if (tier === 3) big = true; break;
    }
    case 'axe': loot.push({ k: 'weapon', item: gmWeapon(m, 2) }); msg = 'Drei Äxte – eine epische Waffe!'; break;
    case 'clover': loot.push({ k: 'slotCoins', n: 2 }); loot.push({ k: 'gems', n: 20 }); msg = 'Glücksklee! Zwei Glücksmünzen für neue Drehs.'; break;
    case 'anvil': loot.push({ k: 'parts', n: 45 }); loot.push({ k: 'runes', n: 1 }); msg = 'Drei Ambosse – Schmiedematerial!'; break;
    case 'mead': loot.push({ k: 'gold', n: Math.round(1200 * goldScale()) }); loot.push({ k: 'runes', n: 2 }); msg = 'Met für alle!'; break;
    case 'coin': loot.push({ k: 'gold', n: Math.round(500 * goldScale()) }); msg = 'Klingende Münzen!'; break;
    case 'pair': {
      const s = reels.find((x, i) => reels.indexOf(x) !== i);
      const P = { gem: { k: 'gems', n: 20 }, rune: { k: 'runes', n: 1 }, axe: { k: 'parts', n: 12 }, helm: { k: 'parts', n: 8 }, chest: { k: 'gems', n: 30 },
        key: { k: 'parts', n: 10 }, clover: { k: 'gems', n: 15 }, anvil: { k: 'parts', n: 15 },
        mead: { k: 'gold', n: Math.round(250 * goldScale()) }, coin: { k: 'gold', n: Math.round(150 * goldScale()) } };
      loot.push(P[s] || { k: 'gems', n: 45 }); msg = `Zwei ${GM_SYM_NAME(s)} – ein kleiner Gewinn`; break;
    }
    case 'stone': msg = 'Drei Mal Geröll – nur Staub in der Lore. Niete!'; break;
    case 'rat': msg = 'Minenratten! Sie knabbern den Gewinn weg. Niete!'; break;
    default:
      near = reels.filter(r => r === M.jack).length === 2;
      msg = near ? `Knapp daneben! Zwei ${GM_SYM_NAME(M.jack)}…` : M.laugh;
  }
  // Gunst setzt nur zurück, wenn das Garantierte kam (Outfit – oder Skin, wenn alle Outfits da sind)
  if (loot.some(l => l.k === 'outfit') || (!miss.length && loot.some(l => l.k === 'cosm'))) gmSetPity(m, 0);
  else if (GM_NIETE.includes(res)) gmSetPity(m, gmPity(m) + 1); // Nieten füllen die Gunst doppelt
  return { res, reels, loot, big, great, msg, m, niete: GM_NIETE.includes(res), near };
};

/* ---------- Truhen als Gewinn ---------- */
{
  const _sa = slotApply;
  slotApply = function (loot) {
    for (const l of loot) if (l.k === 'chest') save.pending.push(l.tier);
    _sa(loot.filter(l => l.k !== 'chest'));
  };
  const _sc = slotChip;
  slotChip = function (l) {
    if (l.k !== 'chest') return _sc(l);
    return `<span class="swChip r${l.tier}" style="--rc:${RARITY[l.tier].col}">${chestCanvas(l.tier, 56, 46)}<b>${CHESTS[l.tier].name}</b><button class="btn gold mini" data-gotoch="1">Öffnen</button></span>`;
  };
  const _wire = slotWireChips;
  slotWireChips = function () {
    _wire.apply(this, arguments);
    const pb = $('pageBody'); if (pb) pb.querySelectorAll('[data-gotoch]').forEach(b => b.onclick = () => { sfx('click'); setTab('chests'); });
  };
  if (typeof slotLootCard === 'function') {
    const _slc = slotLootCard;
    slotLootCard = function (l, i) {
      if (l.k !== 'chest') return _slc(l, i);
      return `<div class="slotLoot r${l.tier}">${chestCanvas(l.tier, 70, 56)}<b>${CHESTS[l.tier].name}</b></div>`;
    };
  }
}

/* ---------- Gewinntabelle ---------- */
gmPayRows = function (m) {
  const M = MACH[m], done = gmComplete(m), sy = k => k === 'jack' ? M.jack : k;
  const T = {
    jack: done ? `<b>Große ${M.god}-Truhe:</b> Skin + mythische Waffe + 400 {gem} + 6 Runen + 3 {lcoin}` : m === 'loki' ? 'Jackpot: Mythisches Outfit + mythische Waffe + 200 {gem}' : `Jackpot: Mythisches Outfit „${OUTFIT[M.outfits.find(id => OUTFIT[id].rar === 4) || M.outfits[0]].name}“ + 200 {gem}`,
    chest: `${M.god}-Truhe: Kosmetik-Skin + legendäre Waffe`,
    helm: 'Exklusives Outfit aus dem Automaten',
    rune: m === 'loki' ? 'Legendäre Waffe – 15 % Chance auf MYTHISCH' : 'Legendäre Waffe',
    gem: '200 Juwelen', key: 'Goldtruhe (25 %: Runentruhe)', axe: 'Epische Waffe', clover: '2 Glücksmünzen + 20 {gem}',
    anvil: '45 Waffenteile + 1 Runenstein', mead: 'Viel Gold + 2 Runensteine', coin: 'Gold',
  };
  const rows = ['jack', 'chest', 'helm', 'rune', 'gem', 'key', 'axe', 'clover', 'anvil', 'mead', 'coin'].map(k => `<div class="payRow${k === 'jack' ? ' jack' : k === 'chest' ? ' gchest' : ''}${['key', 'clover', 'anvil'].includes(k) ? ' neu' : ''}"><span class="p3">${symTag(sy(k))}${symTag(sy(k))}${symTag(sy(k))}</span><span class="grow">${T[k]}</span><span class="pct">${pctTxt(GM_CH[k])}</span></div>`).join('');
  return rows
    + `<div class="payRow"><span class="p3">${symTag('gem')}${symTag('gem')}<i class="anyS">?</i></span><span class="grow">Zwei Gleiche: kleiner Gewinn (Gold, Teile, Runen oder Juwelen)</span><span class="pct">${pctTxt(GM_CH.pair)}</span></div>
    <div class="payRow none niete"><span class="p3">${symTag('stone')}${symTag('stone')}${symTag('stone')}</span><span class="grow">Niete – nur Geröll</span><span class="pct">${pctTxt(GM_CH.stone)}</span></div>
    <div class="payRow none niete"><span class="p3">${symTag('rat')}${symTag('rat')}${symTag('rat')}</span><span class="grow">Niete – die Ratten fressen den Gewinn</span><span class="pct">${pctTxt(GM_CH.rat)}</span></div>
    <div class="payRow none"><span class="p3"><i class="anyS">–</i></span><span class="grow">Nichts – ${M.laugh.split('…')[0]}</span><span class="pct">${pctTxt(GM_CH.none)}</span></div>
    <div class="gmLuck">{star} <b>Kein Pech für immer:</b> Jeder Dreh füllt ${M.god}s Gunst, jede Niete sogar doppelt. Bei ${SLOT_PITY} ist ein Outfit garantiert${M.outfits.every(id => save.outfits.includes(id)) ? ' (bzw. die Truhe)' : ''}.</div>`;
};

/* Gewinn-Anzeige: Nieten und „knapp daneben“ sichtbar machen */
{
  const _rs = renderSlots;
  renderSlots = function () {
    _rs();
    const R_ = slotLastRes, pb = $('pageBody'); if (!R_ || !pb) return;
    const w = pb.querySelector('.smWin'); if (!w) return;
    if (R_.niete) { w.classList.add('niete'); w.innerHTML = `${symTag(R_.res === 'rat' ? 'rat' : 'stone', 'nieteIc')}<span class="small"><b>Niete!</b> Dafür wächst ${MACH[R_.m || gmCur()].god}s Gunst doppelt.</span>`; }
    if (R_.near) w.classList.add('near');
    const odds = pb.querySelector('.smOdds');
    if (odds && !odds.querySelector('.oddN')) odds.insertAdjacentHTML('beforeend', `<span class="oddN">${symTag('stone')} Niete ${pctTxt(GM_CH.stone + GM_CH.rat + GM_CH.none)}</span>`);
  };
}

/* ---------- neue Symbole ---------- */
{
  const _dsym = drawSym;
  drawSym = function (g, k) {
    if (!['key', 'clover', 'anvil', 'stone', 'rat'].includes(k)) return _dsym(g, k);
    g.save(); g.translate(48, 48); g.lineJoin = 'round'; g.lineCap = 'round';
    const ol = '#1a0f08', lin = (x0, y0, x1, y1, a, b) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; };
    if (k === 'key') {
      g.rotate(-0.7);
      g.beginPath(); g.arc(0, -20, 15, 0, TAU); g.arc(0, -20, 6, 0, TAU, true);
      g.fillStyle = lin(-15, -35, 15, -5, '#fff0a0', '#c8901a'); g.fill('evenodd'); g.lineWidth = 4; g.strokeStyle = ol; g.stroke();
      g.beginPath(); g.rect(-4.5, -6, 9, 40); g.fillStyle = lin(-5, 0, 5, 0, '#ffe07a', '#b8801a'); g.fill(); g.stroke();
      for (const [y, w] of [[22, 12], [30, 9]]) { g.beginPath(); g.rect(4, y - 3, w, 6); g.fill(); g.stroke(); }
      g.strokeStyle = '#8a5a0a'; g.lineWidth = 2; drawRune(g, 1, 0, -20, 1.2);
      g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-8, -27, 4, 2, -0.7, 0, TAU); g.fill();
    } else if (k === 'clover') {
      g.shadowColor = '#7dff6a'; g.shadowBlur = 12;
      for (let i = 0; i < 4; i++) {
        g.save(); g.rotate(i * Math.PI / 2 + Math.PI / 4);
        g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-20, -6, -20, -30, -4, -28); g.quadraticCurveTo(0, -24, 0, -20); g.quadraticCurveTo(0, -24, 4, -28); g.bezierCurveTo(20, -30, 20, -6, 0, 0); g.closePath();
        g.fillStyle = lin(0, -30, 0, 0, '#9cf06a', '#2a8a2a'); g.fill(); g.lineWidth = 3.5; g.strokeStyle = ol; g.stroke();
        g.strokeStyle = 'rgba(220,255,200,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -4); g.lineTo(0, -18); g.stroke();
        g.restore();
      }
      g.shadowBlur = 0;
      g.strokeStyle = ol; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(8, 22, 4, 38); g.stroke();
      g.strokeStyle = '#3a9a2a'; g.lineWidth = 3.5; g.stroke();
      g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fillStyle = '#ffe07a'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = ol; g.stroke();
    } else if (k === 'anvil') {
      g.translate(0, 4);
      g.beginPath(); g.moveTo(-36, -18); g.lineTo(22, -18); g.lineTo(34, -12); g.lineTo(22, -4); g.lineTo(12, -4); g.lineTo(8, 10); g.lineTo(18, 22); g.lineTo(-18, 22); g.lineTo(-8, 10); g.lineTo(-12, -4); g.lineTo(-22, -4); g.quadraticCurveTo(-34, -6, -36, -18); g.closePath();
      g.fillStyle = lin(0, -18, 0, 22, '#8a96a4', '#2e343c'); g.fill(); g.lineWidth = 4; g.strokeStyle = ol; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(-30, -16, 50, 3);
      g.fillStyle = '#5a3a1a'; g.fillRect(-24, 22, 48, 10); g.strokeRect(-24, 22, 48, 10);
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ffb02a';
      for (const [x, y, r] of [[-6, -28, 3], [6, -34, 2.2], [16, -26, 2.6], [-18, -30, 1.8]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
      g.restore();
    } else if (k === 'stone') {
      for (const [x, y, r, c] of [[-14, 8, 17, '#7a7068'], [14, 12, 14, '#6a6058'], [0, -12, 15, '#8a8078']]) {
        g.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, rr2 = r * (0.82 + ((i * 37 + x) % 5) * 0.06); g.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2 * 0.85); } g.closePath();
        g.fillStyle = lin(x - r, y - r, x + r, y + r, c, '#3a342e'); g.fill(); g.lineWidth = 3.5; g.strokeStyle = ol; g.stroke();
      }
      g.strokeStyle = 'rgba(30,24,20,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-4, -16); g.lineTo(4, -8); g.moveTo(-18, 6); g.lineTo(-10, 12); g.stroke();
      g.fillStyle = 'rgba(200,190,170,.5)'; for (const [x, y] of [[-28, 26], [24, 28], [30, -4], [-30, -6]]) { g.beginPath(); g.arc(x, y, 2.5, 0, TAU); g.fill(); }
    } else if (k === 'rat') {
      g.translate(0, 6);
      g.strokeStyle = ol; g.lineWidth = 6; g.beginPath(); g.moveTo(22, 10); g.quadraticCurveTo(42, 14, 36, -10); g.stroke();
      g.strokeStyle = '#d8a0a0'; g.lineWidth = 3; g.stroke();
      g.beginPath(); g.ellipse(4, 6, 24, 17, 0, 0, TAU); g.fillStyle = lin(0, -12, 0, 24, '#8a8088', '#4a4048'); g.fill(); g.lineWidth = 4; g.strokeStyle = ol; g.stroke();
      g.beginPath(); g.moveTo(-14, -6); g.quadraticCurveTo(-30, -6, -38, 6); g.quadraticCurveTo(-26, 14, -12, 12); g.closePath(); g.fillStyle = '#7a7078'; g.fill(); g.stroke();
      g.beginPath(); g.arc(-38, 6, 3, 0, TAU); g.fillStyle = '#e89aa0'; g.fill();
      for (const [x, y] of [[-14, -14], [-4, -16]]) { g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fillStyle = '#9a8a92'; g.fill(); g.lineWidth = 3; g.stroke(); g.beginPath(); g.arc(x, y, 3.5, 0, TAU); g.fillStyle = '#e8a8b0'; g.fill(); }
      g.shadowColor = '#ff3a2a'; g.shadowBlur = 8; g.fillStyle = '#ff5a3a'; g.beginPath(); g.arc(-24, 0, 3, 0, TAU); g.fill(); g.shadowBlur = 0;
      g.fillStyle = '#fff'; g.fillRect(-36, 9, 3, 4); g.fillRect(-32, 9, 3, 4);
      g.fillStyle = '#ffcf3a'; g.beginPath(); g.arc(-30, 18, 6, 0, TAU); g.fill(); g.lineWidth = 2.5; g.strokeStyle = ol; g.stroke(); // geklaute Münze
    }
    g.restore();
  };
}
