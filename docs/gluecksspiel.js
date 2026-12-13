'use strict';
/* ================= v2.5: Glücksspiel – Lokis Runenwalzen ================= */

/* ---------- Icons: Automat & Glücksmünze ---------- */
UI.slot = g => {
  rr(g, -15, -13, 30, 26, 4); g.lineWidth = 2.4; fs(g, lgrad(g, '#a0683a', '#5a3418'), OL);
  rr(g, -11, -8, 22, 12, 2); fs(g, '#f4ead4', OL);
  g.strokeStyle = OL; g.lineWidth = 1.2; ln(g, -3.7, -8, -3.7, 4); ln(g, 3.7, -8, 3.7, 4);
  g.fillStyle = '#d93a30'; g.beginPath(); g.arc(-7.3, -2, 2, 0, TAU); g.fill(); g.fillStyle = '#ffcf3a'; g.beginPath(); g.arc(0, -2, 2, 0, TAU); g.fill(); g.fillStyle = '#5fd8ff'; g.beginPath(); g.arc(7.3, -2, 2, 0, TAU); g.fill();
  g.fillStyle = '#c9a24a'; g.fillRect(-12, 7, 24, 3);
  g.strokeStyle = OL; g.lineWidth = 2.2; ln(g, 15, 2, 19, -2); ln(g, 19, -2, 19, -14); g.beginPath(); g.arc(19, -16, 3.5, 0, TAU); fs(g, '#d93a30', OL);
  g.beginPath(); g.moveTo(-9, -13); g.lineTo(-6, -18); g.lineTo(6, -18); g.lineTo(9, -13); g.closePath(); fs(g, '#c9a24a', OL);
};
UI.lcoin = g => {
  g.beginPath(); g.arc(0, 0, 15, 0, TAU); g.lineWidth = 2.5; fs(g, lgrad(g, '#d8ffb0', '#3a9a2a'), OL);
  g.strokeStyle = '#ffd84a'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 10.5, 0, TAU); g.stroke();
  g.strokeStyle = '#1a4a12'; g.lineWidth = 2.6; g.lineCap = 'round'; ln(g, -3, -7, -3, 7); ln(g, -3, 7, 5, 7);
  g.fillStyle = 'rgba(255,255,255,.55)'; ell(g, -5, -8, 4, 2.2);
};

/* ---------- exklusive Outfits ---------- */
const SLOT_OUTFITS = [
  { id: 'wuerfel', rar: 2, slot: true, name: 'Würfelknecht', cost: 0, crit: 0.06, gold: 0.15, bonusTxt: '+6 % Krit, +15 % Gold', helmet: 'miner', helm: '#e8e0d0', body: '#a82a2a', body2: '#6a1414',
    trim: '#f0e6d0', beard: '#3a2a1a', beard2: '#1a120a', beardStyle: 'forked', ring: '#f0e6d0', skin: '#eeb98f', boots: '#2a1a12', cuff: '#f0e6d0', cape: '#2a1a12', capeTrim: '#f0e6d0', pauldron: '#d8d0c0', detail: 'rune', glow: '#ffffff' },
  { id: 'goldrausch', rar: 3, slot: true, name: 'Goldrausch-Jarl', cost: 0, atk: 0.15, gold: 0.3, bonusTxt: '+15 % Angriff, +30 % Gold', helmet: 'horned', helm: '#ffd84a', body: '#c8902a', body2: '#7a5410',
    trim: '#3a2a12', beard: '#ffe8a0', beard2: '#c8a040', beardStyle: 'braided', ring: '#ffe84a', skin: '#f0c39a', boots: '#3a2410', cuff: '#ffe84a', cape: '#1a3a2a', capeTrim: '#ffd84a', pauldron: '#ffe07a', detail: 'king', glow: '#ffd84a' },
  { id: 'nornen', rar: 3, slot: true, name: 'Nornenweber', cost: 0, hp: 0.2, aspd: 0.12, bonusTxt: '+20 % Leben, +12 % Tempo', helmet: 'hood', helm: '#3a2a5a', body: '#4a3470', body2: '#241838',
    trim: '#d8c8ff', beard: '#e8e8f0', beard2: '#a8a0c0', beardStyle: 'long', skin: '#ecc8b0', boots: '#1a1428', cape: '#2a1a44', capeTrim: '#c8a8ff', detail: 'crystal', glow: '#c8a8ff' },
  { id: 'loki', rar: 4, slot: true, name: 'Lokis Gestaltwandler', cost: 0, atk: 0.3, aspd: 0.15, crit: 0.1, move: 0.06, bonusTxt: '+30 % Angriff, +15 % Tempo, +10 % Krit, +6 % Laufen', helmet: 'antler', helm: '#1a2a1a',
    body: '#1e4a2a', body2: '#0a2010', trim: '#ffd84a', beard: '#b8321e', beard2: '#6a1408', beardStyle: 'forked', ring: '#7dff6a', skin: '#e8c09a', boots: '#0e140e', cuff: '#ffd84a', cape: '#0e2a14', capeTrim: '#7dff6a', pauldron: '#2a4a2a', detail: 'shadow', glow: '#7dff6a' },
];
for (const o of SLOT_OUTFITS) { OUTFITS.push(o); OUTFIT[o.id] = o; }

/* ---------- exklusive Waffen (mittelalterlich, auf Grundformen aufgebaut) ---------- */
const SLOT_W = [
  ['trugdolch', 'dagger', 'Lokis Trugdolche', 'Listige Dolche: +12 % Krit und schneller', '#7dff6a', { crit: 0.12, aspd: 1.15 }, 'Gauklerklinge', 'Lokis Zunge'],
  ['wuerfelhammer', 'hammer', 'Würfelhammer', 'Ein Glückswurf: +8 % Krit und mehr Wucht', '#ffd84a', { crit: 0.08, atk: 1.12 }, 'Sechserschlag', 'Hammer des Schicksals'],
  ['nornenspindel', 'froststaff', 'Nornenspindel', 'Schicksalsfäden springen auf 3 Gegner', '#d68aff', { chain: 3, shatter: null, elem: null, col: '#d68aff' }, 'Fadenreißerin', 'Spindel der Nornen'],
];
const SLOT_WEAPONS = [];
for (const [k, base, name, desc, tint, mods, L, M] of SLOT_W) {
  const w = Object.assign({}, WTYPES[base], mods, { name, desc, ic: `{w_${k}}`, base, tint, slot: true });
  for (const m in mods) if (mods[m] === null) delete w[m];
  w.atk = +(w.atk * 1.12).toFixed(3);
  WTYPES[k] = w; LEGEND_NAMES[k] = L; MYTHIC_NAMES[k] = M; SLOT_WEAPONS.push(k);
}
function nonSlotTypes() { return Object.keys(WTYPES).filter(k => !WTYPES[k].slot); }

/* Sammlung: eigener Abschnitt */
const _gs_armCollection = armCollection;
armCollection = function () {
  let html = _gs_armCollection();
  const best = {}; for (const i of save.inv) best[i.type] = Math.max(best[i.type] ?? -1, i.rar);
  const cell = k => { const wt = WTYPES[k], r = best[k], own = r !== undefined;
    return `<div class="ctile${own ? ' r' + r : ' miss'}">${weaponCanvas({ type: k, rar: own ? r : 0 }, 52)}<div><b>${own ? wt.name : '???'}</b><span class="small">${own ? RARITY[r].name : wt.cls}</span></div></div>`; };
  html += `<div class="collSec ch" style="--ac:#7dff6a"><div class="collT"><span class="slotIcSm" style="--sc:#7dff6a">ᛚᛟ</span><span><b>Glücksspiel · Lokis Runenwalzen</b><br><span class="small">nur aus dem Glücksautomaten</span></span></div><div class="collGrid">${SLOT_WEAPONS.map(cell).join('')}</div></div>`;
  return html;
};
/* Garderobe: Hinweis für Glücksspiel-Outfits */
const _gs_renderWardrobe = renderWardrobe;
renderWardrobe = function () {
  _gs_renderWardrobe();
  $('pageBody').querySelectorAll('.ocard').forEach(card => {
    const cv = card.querySelector('canvas[data-o]'), o = cv && OUTFIT[cv.dataset.o];
    if (!o || !o.slot || save.outfits.includes(o.id)) return;
    const btn = card.querySelector('[data-buyo]'), dq = card.querySelector('.dq');
    const tag = document.createElement('span'); tag.className = 'small dq slotDq'; tag.textContent = '{slot} Nur aus Lokis Runenwalzen';
    tag.onclick = () => setTab('slots');
    if (btn) btn.replaceWith(tag); else if (dq) dq.replaceWith(tag);
  });
};

/* ---------- Symbole ---------- */
const SYM = ['coin', 'mead', 'helm', 'axe', 'gem', 'rune', 'wolf'];
const SYM_NAME = { coin: 'Goldmünze', mead: 'Methorn', helm: 'Hörnerhelm', axe: 'Streitaxt', gem: 'Juwel', rune: 'Runenstein', wolf: 'Fenris-Wolf' };
const SYM_IMG = {};
function drawSym(g, k) {
  g.save(); g.translate(48, 48); g.lineJoin = 'round'; g.lineCap = 'round';
  const ol = '#1a0f08';
  switch (k) {
    case 'coin': {
      const gr = g.createRadialGradient(-10, -12, 4, 0, 0, 34); gr.addColorStop(0, '#fff3a8'); gr.addColorStop(0.5, '#ffcf3a'); gr.addColorStop(1, '#a8740c');
      g.beginPath(); g.arc(0, 0, 32, 0, TAU); g.fillStyle = gr; g.fill(); g.lineWidth = 4; g.strokeStyle = ol; g.stroke();
      g.beginPath(); g.arc(0, 0, 24, 0, TAU); g.lineWidth = 2.5; g.strokeStyle = '#a8740c'; g.stroke();
      g.strokeStyle = '#7a520a'; g.lineWidth = 4; drawRune(g, 0, 0, 0, 3.6);
      g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-12, -14, 6, 3, -0.7, 0, TAU); g.fill();
      break;
    }
    case 'mead': {
      g.rotate(-0.25);
      g.beginPath(); g.moveTo(-30, -22); g.quadraticCurveTo(-18, 30, 22, 30); g.quadraticCurveTo(30, 28, 30, 18); g.quadraticCurveTo(0, 14, -10, -24); g.closePath();
      const gr = g.createLinearGradient(-30, -20, 30, 30); gr.addColorStop(0, '#f4e2bc'); gr.addColorStop(1, '#9a7448'); g.fillStyle = gr; g.fill(); g.lineWidth = 4; g.strokeStyle = ol; g.stroke();
      g.beginPath(); g.ellipse(-20, -23, 11, 5, 0.1, 0, TAU); g.fillStyle = '#ffe9a8'; g.fill(); g.lineWidth = 3; g.stroke();
      g.fillStyle = '#ffd24a'; g.beginPath(); g.ellipse(-20, -23, 7, 2.6, 0.1, 0, TAU); g.fill();
      g.strokeStyle = '#c9a24a'; g.lineWidth = 4;
      for (const t of [0.35, 0.7]) { g.beginPath(); g.moveTo(-26 + t * 20, -10 + t * 30); g.lineTo(-6 + t * 30, -18 + t * 36); g.stroke(); }
      break;
    }
    case 'helm': {
      g.translate(0, 8);
      g.fillStyle = '#efe6d2';
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 20, -10); g.quadraticCurveTo(s * 40, -16, s * 36, -40); g.quadraticCurveTo(s * 30, -22, s * 14, -18); g.closePath(); g.fill(); g.lineWidth = 3.5; g.strokeStyle = ol; g.stroke(); }
      g.beginPath(); g.arc(0, 0, 25, Math.PI, 0); g.lineTo(25, 10); g.lineTo(-25, 10); g.closePath();
      const gr = g.createLinearGradient(0, -25, 0, 10); gr.addColorStop(0, '#dfe6ee'); gr.addColorStop(1, '#7c8894'); g.fillStyle = gr; g.fill(); g.lineWidth = 4; g.strokeStyle = ol; g.stroke();
      g.fillStyle = '#c9a24a'; g.fillRect(-27, 4, 54, 9); g.strokeRect(-27, 4, 54, 9);
      g.fillStyle = '#c9a24a'; g.fillRect(-4, -25, 8, 30); g.lineWidth = 2.5; g.strokeRect(-4, -25, 8, 30);
      break;
    }
    case 'axe': { g.rotate(0.55); g.scale(2.4, 2.4); drawWeaponShape(g, 'axe', '#d8e0e8', null); break; }
    case 'gem': {
      const pts = [[0, -32], [26, -12], [18, 28], [-18, 28], [-26, -12]];
      g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath();
      const gr = g.createLinearGradient(-20, -30, 20, 30); gr.addColorStop(0, '#c8f8ff'); gr.addColorStop(0.5, '#3ac8f0'); gr.addColorStop(1, '#1a5aa8'); g.fillStyle = gr; g.fill();
      g.lineWidth = 4; g.strokeStyle = ol; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-26, -12); g.lineTo(0, -2); g.lineTo(26, -12); g.moveTo(0, -2); g.lineTo(0, 28); g.moveTo(0, -32); g.lineTo(0, -2); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.moveTo(-10, -22); g.lineTo(-4, -18); g.lineTo(-12, -10); g.closePath(); g.fill();
      break;
    }
    case 'rune': {
      g.beginPath(); g.moveTo(-22, 32); g.lineTo(-26, -14); g.quadraticCurveTo(-24, -34, 0, -36); g.quadraticCurveTo(24, -34, 26, -14); g.lineTo(22, 32); g.closePath();
      const gr = g.createLinearGradient(0, -36, 0, 32); gr.addColorStop(0, '#9aa0a8'); gr.addColorStop(1, '#4a5058'); g.fillStyle = gr; g.fill(); g.lineWidth = 4; g.strokeStyle = ol; g.stroke();
      g.shadowColor = '#7ad8ff'; g.shadowBlur = 12; g.strokeStyle = '#8ae8ff'; g.lineWidth = 4.5; drawRune(g, 3, 0, -2, 4.4);
      g.shadowBlur = 0; g.fillStyle = 'rgba(30,60,30,.5)'; g.beginPath(); g.ellipse(-12, 24, 9, 4, 0, 0, TAU); g.fill();
      break;
    }
    case 'wolf': {
      g.translate(0, 4);
      const gr = g.createLinearGradient(0, -34, 0, 34); gr.addColorStop(0, '#6a7480'); gr.addColorStop(1, '#2a2e36');
      g.beginPath(); g.moveTo(-26, -30); g.lineTo(-14, -12); g.lineTo(14, -12); g.lineTo(26, -30); g.lineTo(30, 0); g.lineTo(16, 18); g.lineTo(8, 34); g.lineTo(-8, 34); g.lineTo(-16, 18); g.lineTo(-30, 0); g.closePath();
      g.fillStyle = gr; g.fill(); g.lineWidth = 4; g.strokeStyle = ol; g.stroke();
      g.fillStyle = '#c8ccd2'; g.beginPath(); g.moveTo(-10, 6); g.lineTo(10, 6); g.lineTo(6, 30); g.lineTo(-6, 30); g.closePath(); g.fill();
      g.fillStyle = '#111'; g.beginPath(); g.ellipse(0, 28, 5, 3.5, 0, 0, TAU); g.fill();
      g.shadowColor = '#ff3a1a'; g.shadowBlur = 10; g.fillStyle = '#ffb02a';
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 6, -2); g.lineTo(s * 18, -6); g.lineTo(s * 15, 2); g.closePath(); g.fill(); }
      g.shadowBlur = 0; g.fillStyle = '#e8b0a0'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 20, -22); g.lineTo(s * 16, -14); g.lineTo(s * 24, -12); g.closePath(); g.fill(); }
      break;
    }
  }
  g.restore();
}
function symImg(k) {
  if (!SYM_IMG[k]) { const c = document.createElement('canvas'); c.width = c.height = 96; drawSym(c.getContext('2d'), k); SYM_IMG[k] = tzBlobUrl(c.toDataURL()); }
  return SYM_IMG[k];
}
function symTag(k, cls = '') { return `<img class="sym ${cls}" src="${symImg(k)}" alt="${SYM_NAME[k]}">`; }

/* ---------- Gewinne ---------- */
const SLOT_COST = 60, SLOT_PITY = 150;
const SLOT_TABLE = [ // Gewichte in Prozent (Summe 100)
  ['wolf', 0.4], ['helm', 1.2], ['rune', 1.8], ['gem', 3], ['axe', 5], ['mead', 8], ['coin', 12], ['pair', 30], ['none', 38.6],
];
const SLOT_CH = Object.fromEntries(SLOT_TABLE);
function pctTxt(v) { return (v < 1 ? v.toFixed(1) : String(Math.round(v * 10) / 10)).replace('.', ',') + ' %'; }
const SLOT_PAY = {
  wolf: 'Jackpot: Mythisches Outfit „Lokis Gestaltwandler“ + 200 {gem}',
  helm: 'Exklusives Outfit aus dem Automaten',
  rune: 'Legendäre Waffe',
  gem: '250 Juwelen',
  axe: 'Epische Waffe',
  mead: 'Viel Gold + 3 Runensteine',
  coin: 'Gold',
};
function goldScale() { return 1 + (save.unlocked - 1) * 0.3; }
function slotWeapon(rar) {
  const pool = Math.random() < 0.55 ? SLOT_WEAPONS : nonSlotTypes();
  const it = { uid: save.nextUid++, type: pick(pool), rar, lvl: 1 };
  if (rar >= 3) it.elem = pick(['fire', 'ice', 'bolt']);
  return it;
}
function slotDecide() {
  save.slotPity = (save.slotPity || 0) + 1;
  let res;
  if (save.slotPity >= SLOT_PITY && SLOT_OUTFITS.some(o => !save.outfits.includes(o.id))) res = Math.random() < 0.1 ? 'wolf' : 'helm';
  else { const w = SLOT_TABLE.map(t => t[1]); res = SLOT_TABLE[rollTier(w)][0]; }
  // Walzen bestimmen
  let reels;
  const syms = SYM.slice();
  if (res === 'pair') {
    const a = pick(syms), b = pick(syms.filter(s => s !== a)), pos = randi(0, 2);
    reels = [a, a, a]; reels[pos] = b;
  } else if (res === 'none') {
    const a = pick(syms), b = pick(syms.filter(s => s !== a)), c = pick(syms.filter(s => s !== a && s !== b)); reels = [a, b, c];
  } else reels = [res, res, res];
  // Belohnung
  const loot = []; let big = false, msg = '';
  const miss = SLOT_OUTFITS.filter(o => !save.outfits.includes(o.id));
  switch (res) {
    case 'wolf': {
      const o = OUTFIT.loki && !save.outfits.includes('loki') ? 'loki' : miss.length ? pick(miss).id : null;
      if (o) loot.push({ k: 'outfit', id: o }); else loot.push({ k: 'weapon', item: slotWeapon(4) });
      loot.push({ k: 'gems', n: 200 }); big = true; msg = 'JACKPOT! Der Fenris-Wolf heult!'; break;
    }
    case 'helm': {
      const m2 = miss.filter(o => o.rar < 4), o = m2.length ? pick(m2) : miss.length ? miss[0] : null;
      if (o) loot.push({ k: 'outfit', id: o.id }); else { loot.push({ k: 'gems', n: 300 }); loot.push({ k: 'runes', n: 5 }); }
      big = true; msg = 'Drei Helme – ein neues Outfit!'; break;
    }
    case 'rune': loot.push({ k: 'weapon', item: slotWeapon(3) }); big = true; msg = 'Drei Runensteine – legendär!'; break;
    case 'axe': loot.push({ k: 'weapon', item: slotWeapon(2) }); msg = 'Drei Äxte – eine epische Waffe!'; break;
    case 'gem': loot.push({ k: 'gems', n: 250 }); big = true; msg = 'Drei Juwelen!'; break;
    case 'mead': loot.push({ k: 'gold', n: Math.round(1500 * goldScale()) }); loot.push({ k: 'runes', n: 3 }); msg = 'Met für alle!'; break;
    case 'coin': loot.push({ k: 'gold', n: Math.round(600 * goldScale()) }); msg = 'Klingende Münzen!'; break;
    case 'pair': {
      const s = reels.find((x, i) => reels.indexOf(x) !== i);
      const P = { wolf: { k: 'gems', n: 60 }, gem: { k: 'gems', n: 25 }, rune: { k: 'runes', n: 2 }, axe: { k: 'parts', n: 15 }, helm: { k: 'parts', n: 10 },
        mead: { k: 'gold', n: Math.round(300 * goldScale()) }, coin: { k: 'gold', n: Math.round(200 * goldScale()) } };
      loot.push(P[s]); msg = `Zwei ${SYM_NAME[s]}${s === 'axe' ? 'e' : ''} – ein kleiner Gewinn`; break;
    }
    default: msg = 'Loki lacht… diesmal nichts.';
  }
  if (loot.some(l => l.k === 'outfit')) save.slotPity = 0;
  for (const l of loot) if (l.k === 'weapon') l.item.fresh = true;
  return { res, reels, loot, big, msg };
}
function slotApply(loot) {
  const plain = loot.filter(l => l.k !== 'weapon' && l.k !== 'outfit');
  if (plain.length) applyLoot(plain);
  for (const l of loot) {
    if (l.k === 'outfit' && !save.outfits.includes(l.id)) { save.outfits.push(l.id); ST().outfitsFound++; }
    if (l.k === 'weapon') addToInv(l.item);
  }
  ST().slotSpins = (ST().slotSpins || 0) + 1;
  persist();
}

/* ---------- Seite ---------- */
let slotBusy = false;
function slotFreeReady() { return save.slotFree !== dayKey(); }
function renderSlots() {
  const coins = save.slotCoins || 0, free = slotFreeReady(), pity = Math.min(SLOT_PITY, save.slotPity || 0);
  const reel = i => `<div class="reel" id="reel${i}"><div class="strip">${[pick(SYM), save.slotLast ? save.slotLast[i] : pick(SYM), pick(SYM)].map(k => `<div class="cell">${symTag(k)}</div>`).join('')}</div></div>`;
  const pay = ['wolf', 'helm', 'rune', 'gem', 'axe', 'mead', 'coin'].map(k => `<div class="payRow${k === 'wolf' ? ' jack' : ''}"><span class="p3">${symTag(k)}${symTag(k)}${symTag(k)}</span><span class="grow">${SLOT_PAY[k]}</span><span class="pct">${pctTxt(SLOT_CH[k])}</span></div>`).join('')
    + `<div class="payRow"><span class="p3">${symTag('wolf')}${symTag('wolf')}<i class="anyS">?</i></span><span class="grow">Zwei Gleiche: kleiner Gewinn (Gold, Teile, Runen oder Juwelen)</span><span class="pct">${pctTxt(SLOT_CH.pair)}</span></div>
    <div class="payRow none"><span class="p3"><i class="anyS">–</i></span><span class="grow">Nichts – Loki lacht</span><span class="pct">${pctTxt(SLOT_CH.none)}</span></div>`;
  const outs = SLOT_OUTFITS.map(o => { const own = save.outfits.includes(o.id);
    return `<div class="soCard r${o.rar}${own ? ' own' : ''}" style="--rc:${RARITY[o.rar].col}"><canvas class="ocv" width="96" height="96" data-o="${o.id}"></canvas><b style="color:${RARITY[o.rar].col}">${o.name}</b><span class="small">${o.bonusTxt}</span>${own ? '<span class="badge">{check} Besitzt du</span>' : `<span class="small dq">${o.rar === 4 ? '3× Wolf' : '3× Helm'}</span>`}</div>`; }).join('');
  const ws = SLOT_WEAPONS.map(k => `<div class="swCard">${weaponCanvas({ type: k, rar: 3 }, 64)}<b>${WTYPES[k].name}</b><span class="small">${WTYPES[k].desc}</span></div>`).join('');
  pageSet('{slot} Glücksspiel', `
    <div class="slotHud"><span class="chip c-coin">${slotCoinIc()}<b>${coins}</b><small>Glücksmünzen</small></span>
      <span class="pity"><small>Lokis Gunst – Outfit garantiert</small><span class="pbar"><i style="width:${pity / SLOT_PITY * 100}%"></i></span><b>${pity}/${SLOT_PITY}</b></span></div>
    <div class="slotMachine${slotBusy ? ' busy' : ''}">
      <div class="smTop"><i class="gear g1"></i><div class="smPlaque"><small>ᛚᛟᚲᛁ</small>Lokis Runenwalzen</div><i class="gear g2"></i>
        <i class="torch t1"><b></b></i><i class="torch t2"><b></b></i></div>
      <div class="smBody">
        <div class="smWindow">${reel(0)}${reel(1)}${reel(2)}<div class="payline"></div><div class="smShade"></div></div>
        <div class="smLever" id="smLever"><i class="slotBase"></i><i class="rod"></i><i class="knob"></i></div>
      </div>
      <div class="smMsg" id="smMsg">${slotBusy ? 'Die Walzen drehen sich…' : 'Zieh am Hebel – oder tippe auf Drehen!'}</div>
      <div class="smBtns">
        ${free ? `<button class="btn green" data-spin="free">{star} Gratis-Dreh</button>` : ''}
        <button class="btn gold" data-spin="coin" ${coins > 0 ? '' : 'disabled'}>${slotCoinIc()} 1 Münze</button>
        <button class="btn blue" data-spin="gems" ${save.gems >= SLOT_COST ? '' : 'disabled'}>{gem} ${SLOT_COST}</button>
      </div>
      <div class="smOdds"><span>${symTag('wolf')} Jackpot ${pctTxt(SLOT_CH.wolf)}</span><span>${symTag('helm')} Outfit ${pctTxt(SLOT_CH.helm + SLOT_CH.wolf)}</span><span>${symTag('rune')} Legendär ${pctTxt(SLOT_CH.rune)}</span><span>${symTag('axe')} Episch ${pctTxt(SLOT_CH.axe)}</span></div>
      <div class="small center smNote">${free ? 'Heute wartet noch ein Gratis-Dreh auf dich.' : 'Gratis-Dreh morgen wieder.'} Glücksmünzen gibt es beim Tagesboss.</div>
    </div>
    <div class="sec">{scroll} Gewinntabelle</div><div class="payTab">${pay}</div>
    <div class="sec">{helmet} Exklusive Outfits</div><div class="soGrid">${outs}</div>
    <div class="sec">{blade} Exklusive Waffen</div><div class="swGrid">${ws}</div>`);
  $('pageBody').querySelectorAll('[data-spin]').forEach(b => b.onclick = () => slotSpin(b.dataset.spin));
  $('smLever').onclick = () => slotSpin(slotFreeReady() ? 'free' : (save.slotCoins || 0) > 0 ? 'coin' : 'gems');
}
function slotSpin(how) {
  if (slotBusy) return;
  if (how === 'free' && !slotFreeReady()) return;
  if (how === 'coin' && !(save.slotCoins > 0)) return;
  if (how === 'gems' && save.gems < SLOT_COST) { toastMenu('Nicht genug Juwelen'); return; }
  initAudio();
  if (how === 'free') save.slotFree = dayKey(); else if (how === 'coin') save.slotCoins--; else save.gems -= SLOT_COST;
  const R_ = slotDecide(); save.slotLast = R_.reels; slotApply(R_.loot);
  slotBusy = true; updateMenu();
  const lever = $('smLever'); lever.classList.remove('pull'); void lever.offsetWidth; lever.classList.add('pull'); slotSound('lever');
  $('pageBody').querySelectorAll('[data-spin]').forEach(b => b.disabled = true);
  const m = $('smMsg'); if (m) m.textContent = 'Die Walzen drehen sich…';
  $('pageBody').querySelector('.slotMachine').classList.add('busy');
  const durs = [1.5, 2.1, 2.7], CELL = () => { const c = $('pageBody').querySelector('.reel .cell'); return c ? c.offsetHeight : 80; };
  const ch = CELL();
  for (let i = 0; i < 3; i++) {
    const el = $('reel' + i); if (!el) continue;
    const st = el.querySelector('.strip'), n = 22 + i * 7, list = [];
    const cur = st.querySelectorAll('.cell'); const keep = [...cur].slice(0, 3).map(c => c.innerHTML);
    for (let j = 0; j < n; j++) list.push(symTag(pick(SYM)));
    // Ende: [oben, Gewinnlinie, unten]
    list.push(symTag(pick(SYM)), symTag(R_.reels[i]), symTag(pick(SYM)));
    st.style.transition = 'none'; st.style.transform = 'translateY(0)';
    st.innerHTML = keep.concat(list).map(h => `<div class="cell">${h}</div>`).join('');
    void st.offsetHeight;
    st.style.transition = `transform ${durs[i]}s cubic-bezier(.18,.7,.22,1.02)`;
    st.style.transform = `translateY(${-(keep.length + n) * ch}px)`;
    setTimeout(() => { slotSound('stop'); el.classList.add('stopped'); setTimeout(() => el.classList.remove('stopped'), 300); }, durs[i] * 1000);
  }
  let ticks = 0; const tk = setInterval(() => { if (++ticks > 26) { clearInterval(tk); return; } slotSound('tick'); }, 95);
  setTimeout(() => { slotBusy = false; slotResult(R_); }, durs[2] * 1000 + 350);
}
function slotSound(k) {
  if (!save.sound || !actx) return;
  try {
    const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain(); o.connect(g); g.connect(actx.destination);
    const P = { tick: [900, 600, 0.03, 'square', 0.025], stop: [220, 90, 0.12, 'triangle', 0.12], lever: [160, 60, 0.25, 'sawtooth', 0.06] }[k];
    o.type = P[3]; o.frequency.setValueAtTime(P[0], t); o.frequency.exponentialRampToValueAtTime(P[1], t + P[2]);
    g.gain.setValueAtTime(P[4], t); g.gain.exponentialRampToValueAtTime(0.0001, t + P[2]); o.start(t); o.stop(t + P[2] + 0.02);
  } catch (e) { /* ignore */ }
}
function slotLootCard(l, i) {
  if (l.k === 'outfit') { const o = OUTFIT[l.id];
    return `<div class="loot r${o.rar} slotOut" style="animation-delay:${0.2 + i * 0.12}s"><canvas class="ocv" width="110" height="110" data-o="${o.id}"></canvas><b style="color:${RARITY[o.rar].col}">${o.name}</b><span class="small">Outfit · ${o.bonusTxt}</span><button class="btn green mini" data-wearo="${o.id}">Anziehen</button></div>`; }
  return lootCard(l, i).replace(/animation-delay:[\d.]+s/, `animation-delay:${0.2 + i * 0.12}s`);
}
function slotResult(R_) {
  if (curTab === 'slots') {
    const m = $('smMsg'); if (m) m.innerHTML = R_.msg;
    const mc = $('pageBody').querySelector('.slotMachine'); if (mc) { mc.classList.remove('busy'); mc.classList.toggle('win', R_.loot.length > 0); mc.classList.toggle('jack', R_.big); }
  }
  if (R_.big) sfx('level'); else if (R_.loot.length) sfx('loot'); else sfx('click');
  if (!R_.loot.length) { if (curTab === 'slots') setTimeout(() => { if (!slotBusy && curTab === 'slots') renderPage(); }, 900); return; }
  const html = `<div class="slotRes${R_.big ? ' big' : ''}"><div class="srReels">${R_.reels.map(k => symTag(k)).join('')}</div><div class="srMsg">${R_.msg}</div></div><div class="lootGrid">${R_.loot.map(slotLootCard).join('')}</div>`;
  showPanel(R_.big ? 'Großer Gewinn!' : 'Gewonnen!', html, [{ label: '{check} Einsammeln', cls: 'green', fn: () => { hidePanel(); renderPage(); } }]);
  $('panel').querySelector('.box').className = 'box tier' + (R_.big ? 3 : 2);
  paintCanvases($('panelBody'));
  $('panelBody').querySelectorAll('[data-eqw]').forEach(b => b.onclick = () => { save.equip = +b.dataset.eqw; persist(); sfx('buy'); b.textContent = 'Ausgerüstet'; b.disabled = true; updateMenu(); });
  $('panelBody').querySelectorAll('[data-wearo]').forEach(b => b.onclick = () => { save.outfit = b.dataset.wearo; persist(); sfx('buy'); b.textContent = 'Angezogen'; b.disabled = true; updateMenu(); });
}

/* Seite einhängen */
const _gs_renderPage = renderPage;
renderPage = function () {
  if (curTab !== 'slots') return _gs_renderPage();
  renderSlots(); paintCanvases($('pageBody')); updateMenu();
};
