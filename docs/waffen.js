/* ===== Tiefenzwerg v2.2 – Kapitel-Waffen, neue Kapitel, weniger Duplikate, neues Waffenlager ===== */

/* ---------- Neue Kapitel 13–16 ---------- */
CHAPTERS.push(
  { name: 'Vanaheim', desc: 'Die blühenden Gärten der Wanen – wunderschön, aber voller Dornen und Fallen.',
    floor: '#2e3f2c', wall: '#101a0e', rock: '#5a6e48', pit: 'water', accent: '#ffd86a', slime: '#9ad84a',
    dark: 'rgba(4,8,3,0.5)', boss: 'Gartenwyrm Vanagor', bossCol: '#5a6a2a', glow: '#ffe08a', bullet: 'thorn',
    critter: 'beetle', mush: '#ffd86a', props: ['roots', 'mushroom', 'runestone', 'lantern', 'roots', 'crate'],
    enemies: ['spider', 'shaman', 'wolf', 'valkyrie', 'slime', 'worm', 'golem', 'eye'], golemCol: '#6a7a40', gb: 'thorn', cb: 'thorn', crys: ['#ffd86a', '#fff6c0'], summon: 'spider',
    wolf: '#a89a5a', ghost: '#e8ffa0', chest: { name: 'Blütentruhe der Wanen', types: [] } },
  { name: 'Alfheim', desc: 'Das Reich der Lichtalben. Gleißendes Licht verbirgt scharfe Klingen.',
    floor: '#3c3f52', wall: '#161828', rock: '#7a7e9e', pit: 'abyss', accent: '#fff4a0', slime: '#c8b0ff',
    dark: 'rgba(6,6,14,0.42)', boss: 'Lichtalb-Königin Sólrun', bossCol: '#b0a8c8', glow: '#fff8d0', bullet: 'rainbow',
    critter: 'beetle', mush: '#fff4a0', props: ['crystals', 'runestone', 'lantern', 'crystals', 'mushroom'],
    enemies: ['valkyrie', 'eye', 'crystal', 'wraith', 'bat', 'shaman', 'golem', 'archer'], golemCol: '#9a9ec0', gb: 'crystal', cb: 'rainbow', crys: ['#fff4a0', '#ffffff'], summon: 'eye',
    wolf: '#f0ecff', ghost: '#fff4c0', chest: { name: 'Lichtschrein von Alfheim', types: [] } },
  { name: 'Svartalfheim', desc: 'Die finsteren Schmieden der Dunkelalben – Ruß, Funken und Schatten.',
    floor: '#2a2630', wall: '#0c0a10', rock: '#4a4452', pit: 'lava', lava: ['#d8a0ff', '#3a0a6a'], accent: '#c27bff', slime: '#8a5ad8',
    dark: 'rgba(4,2,8,0.6)', boss: 'Schattenschmied Dvalin', bossCol: '#3a3046', glow: '#b07aff', bullet: 'rune',
    critter: 'rat', mush: '#c27bff', props: ['anvil', 'obsidian', 'runestone', 'barrel', 'anvil', 'lantern', 'cart'],
    enemies: ['draugr', 'archer', 'goblin', 'imp', 'wraith', 'golem', 'spider', 'troll'], golemCol: '#3e3448', gb: 'rune', cb: 'loki', crys: ['#c27bff', '#f0d8ff'], summon: 'draugr',
    wolf: '#3a3044', ghost: '#d0a8ff', chest: { name: 'Rußtruhe der Dunkelalben', types: [] } },
  { name: 'Ginnungagap', desc: 'Die Urkluft vor aller Zeit. Feuer und Eis prallen im Nichts aufeinander.',
    floor: '#24243a', wall: '#08081a', rock: '#4a4a70', pit: 'abyss', accent: '#9ad8ff', slime: '#7a6aff',
    dark: 'rgba(2,2,10,0.58)', boss: 'Urriese Aurgelmir', bossCol: '#3a3a5a', glow: '#a8c8ff', bullet: 'ice',
    critter: 'beetle', mush: '#9ad8ff', props: ['crystals', 'obsidian', 'runestone', 'bones', 'crystals'],
    enemies: ['wraith', 'troll', 'salamander', 'wolf', 'valkyrie', 'crystal', 'imp', 'golem', 'eye'], golemCol: '#4a4a6e', gb: 'ice', cb: 'fire', crys: ['#9ad8ff', '#ffb070'], summon: 'wraith',
    wolf: '#6a6a90', ghost: '#a8c8ff', chest: { name: 'Truhe der Urkluft', types: [] } },
);
LORDS[13] = { look: 'wyrm', hue: 45, pats: ['roots', 'spiral', 'fan', 'charge', 'summon', 'meteor'], hz: '255,220,110', champ: ['valkyrie', 'Wanen-Schildmaid Eydis'] };
LORDS[14] = { look: 'queen', hue: 200, pats: ['spiral', 'teleport', 'fan', 'meteor', 'ring', 'summon'], hz: '255,245,180', champ: ['crystal', 'Lichtwächter Glóri'] };
LORDS[15] = { look: 'smith', hue: 245, pats: ['slam', 'fan', 'meteor', 'summon', 'ring', 'charge'], hz: '200,130,255', champ: ['troll', 'Rußtroll Kolbrand'] };
LORDS[16] = { look: 'giant', skin: '#4a4a7a', beard: '#e8f0ff', armor: '#1e1e3a', eye: '#ff9a4a', deco: 'ice', pats: ['meteor', 'beam', 'slam', 'spiral', 'ring', 'charge', 'summon'], hz: '160,190,255', champ: ['salamander', 'Glutfunke aus Muspel'] };
CHEST_STYLE[17] = CHEST_STYLE[17] || { body: '#2c2834', body2: '#0f0c14', band: '#7affc8', trim: '#e0fff0', lock: '#7affc8', glow: '110,255,190', emblem: 4, skull: true };
CHEST_STYLE[23] = { body: '#6a8a3a', body2: '#2e4416', band: '#ffd86a', trim: '#fff6c0', lock: '#ffd86a', glow: '255,220,110', emblem: 5, leaves: true };
CHEST_STYLE[24] = { body: '#e8e4f4', body2: '#9a96b4', band: '#ffe9a0', trim: '#ffffff', lock: '#fff4a0', glow: '255,245,190', emblem: 1, spikes: '#fff8d8' };
CHEST_STYLE[25] = { body: '#2e2836', body2: '#0c0810', band: '#c27bff', trim: '#f0d8ff', lock: '#b07aff', glow: '190,120,255', emblem: 3, spikes: '#1a1420' };
CHEST_STYLE[26] = { body: '#2a2a48', body2: '#0a0a1c', band: '#9ad8ff', trim: '#ffb070', lock: '#9ad8ff', glow: '150,200,255', emblem: 4, rainbow: false, spikes: '#c8e6ff' };

/* Boss-Farbvarianten (Farbton verschoben) */
const _w_drawLord = drawLord;
drawLord = function (e, fl) {
  if (e.L && e.L.hue && !fl) { ctx.save(); ctx.filter = `hue-rotate(${e.L.hue}deg) saturate(1.15)`; _w_drawLord(e, fl); ctx.restore(); }
  else _w_drawLord(e, fl);
};

/* ---------- Kapitel-Waffen ---------- */
const BASE_TYPES = Object.keys(WTYPES);
function bk(k) { const w = WTYPES[k]; return (w && w.base) || k; }
// [key, Kapitel, Basis, Name, Beschreibung, Farbe, Änderungen, Legendär-Name, Mythisch-Name]
const CHW = [
  ['kupferhacke', 1, 'pick', 'Kupferhacke', 'Flinke Kupferhacke: schneller und +5 % Krit', '#e08a4a', { crit: 0.05, aspd: 1.1 }, 'Kupferkönigin', 'Brokks Erbstück'],
  ['grubenlunte', 1, 'bomb', 'Grubenlunte', 'Kleinere, aber schnellere Sprengladungen', '#d8b060', { aspd: 0.68, atk: 1.35, aoe: { r: 62, mul: 0.85 } }, 'Stollensprenger', 'Funke der Urmine'],
  ['kristalldolch', 2, 'dagger', 'Kristalldolche', 'Schnelle Dolche – zersplittern beim Kill', '#7fe3ff', { shatter: true }, 'Splitterflüstern', 'Herz der Grotte'],
  ['prismastab', 2, 'froststaff', 'Prismastab', 'Lichtbrechende Kugeln springen auf 2 Gegner', '#c8f6ff', { chain: 2, shatter: null, elem: null, col: '#c8f6ff' }, 'Regenbogenbrecher', 'Prisma der Tiefe'],
  ['glutbeil', 3, 'axe', 'Glutbeil', 'Glühende Axt – setzt Gegner in Brand', '#ff7a2a', { elem: 'fire' }, 'Schlackenspalter', 'Glutfausts Zorn'],
  ['magmaschleuder', 3, 'bomb', 'Magmaschleuder', 'Feuerbomben mit großem Brandkrater', '#ff5a1a', { elem: 'fire', aoe: { r: 85, mul: 0.95 }, atk: 1.65 }, 'Vulkanspucker', 'Schlund des Berges'],
  ['ahnenhammer', 4, 'hammer', 'Ahnenhammer', 'Schwerer Runenhammer, +6 % Krit', '#ffcf6b', { atk: 2.2, crit: 0.06 }, 'Amboss der Ahnen', 'Durgrims Meisterstück'],
  ['runenarmbrust', 4, 'crossbow', 'Runenarmbrust', 'Runenbolzen durchbohren alle Gegner', '#ffd86a', { pierce: true, atk: 0.85 }, 'Runenauge', 'Bolzen von Nidavellir'],
  ['eisspeer', 5, 'spear', 'Eisdornspeer', 'Durchbohrt und verlangsamt', '#bfe8ff', { elem: 'ice' }, 'Reifzahn', 'Hrimgars Eiszapfen'],
  ['nebelzepter', 5, 'froststaff', 'Nebelzepter', '2 Eissplitter pro Wurf', '#e0f4ff', { count: 2, atk: 0.62, col: '#d8f0ff' }, 'Hauch des Nebels', 'Kälte der Urquelle'],
  ['dornenrad', 6, 'disc', 'Dornenrad', 'Bumerang-Rad mit +8 % Krit', '#a8e06a', { crit: 0.08 }, 'Wurzelkreis', 'Rad des Weltenbaums'],
  ['wurzelfoliant', 6, 'grimoire', 'Wurzelfoliant', '4 zielsuchende Dornengeschosse', '#b6ff7a', { count: 4, atk: 0.4, col: '#b6ff7a' }, 'Buch der Ranken', 'Nidgrims Chronik'],
  ['seelendolche', 7, 'dagger', 'Seelendolche', 'Zielsuchende Geisterklingen', '#7affc8', { homing: true, atk: 0.6 }, 'Seelenfänger', 'Klingen der Totenkönigin'],
  ['totenstab', 7, 'stormstaff', 'Totenstab', 'Geisterblitze springen auf 4 Gegner', '#6affc0', { col: '#6affc0', chain: 4, atk: 0.7 }, 'Ruf der Toten', 'Helheims Laterne'],
  ['riesenhacke', 8, 'pick', 'Riesenhacke', 'Langsam, aber mit Schockwelle', '#cfd8e0', { atk: 1.6, aspd: 0.72, shock: true }, 'Bergbrecher', 'Thrymgars Hacke'],
  ['gletscherspeer', 8, 'spear', 'Gletscherspeer', 'Wuchtiger Eisspeer, +8 % Krit', '#dfe8f0', { atk: 1.95, elem: 'ice', crit: 0.08 }, 'Gipfelstoß', 'Speer des Frostgipfels'],
  ['flammenaxt', 9, 'axe', 'Flammenaxt', 'Brennende Axt mit kleiner Explosion', '#ff5a1a', { elem: 'fire', aoe: { r: 45, mul: 0.5 }, col: '#ff7a2a' }, 'Feuerzahn', 'Klinge des Feuerfürsten'],
  ['funkenstab', 9, 'firestaff', 'Funkenstab', 'Riesige Feuerbälle mit großem Radius', '#ffb040', { aoe: { r: 80, mul: 0.75 }, atk: 1.2, aspd: 0.7, col: '#ffa030' }, 'Muspels Glut', 'Herz von Muspelheim'],
  ['trugklingen', 10, 'dagger', 'Trugklingen', 'Wirft 2 Dolche auf einmal', '#7aff9a', { count: 2, atk: 0.42 }, 'Doppelzunge', 'Spiegel des Wandlers'],
  ['spiegelrad', 10, 'disc', 'Spiegelrad', 'Zwei Runenräder pro Wurf', '#9affb0', { count: 2, atk: 0.6 }, 'Zerrbild', 'Kreisel des Trugs'],
  ['regenbogenspeer', 11, 'spear', 'Regenbogenspeer', 'Blitzschnell, +10 % Krit', '#ffe9a0', { spd: 820, crit: 0.1 }, 'Brückenschlag', 'Heimdalls Wacht'],
  ['brueckenbogen', 11, 'crossbow', 'Brückenarmbrust', 'Strahlenbolzen springen auf 2 Gegner', '#c8a8ff', { chain: 2, col: '#ffe9a0' }, 'Strahlenschütze', 'Gjallar-Bolzen'],
  ['wolfsaxt', 12, 'axe', 'Wolfsaxt', 'Brutale Axt, +15 % Krit', '#ff5a3a', { atk: 1.6, crit: 0.15 }, 'Kettenbrecher', 'Fang des Weltenwolfs'],
  ['daemmerstab', 12, 'stormstaff', 'Dämmerungsstab', 'Feuerblitze springen auf 3 Gegner', '#ff6a3a', { col: '#ff6a3a', elem: 'fire' }, 'Letztes Licht', 'Ende aller Tage'],
  ['wanenbogen', 13, 'crossbow', 'Wanenarmbrust', 'Zielsuchende Dornenbolzen', '#ffd86a', { homing: true }, 'Gartenwächter', 'Vanagors Dorn'],
  ['bluetenfoliant', 13, 'grimoire', 'Blütenfoliant', '3 Blütengeschosse mit Explosion', '#ffe08a', { col: '#ffe08a', aoe: { r: 40, mul: 0.4 } }, 'Buch der Saat', 'Gesang der Wanen'],
  ['lichtspeer', 14, 'spear', 'Lichtspeer', 'Schneller Lichtstrahl, +8 % Krit', '#fff4a0', { spd: 860, crit: 0.08, aspd: 0.7 }, 'Sonnenstrahl', 'Sólruns Strahl'],
  ['sonnenzepter', 14, 'firestaff', 'Sonnenzepter', 'Sonnenkugeln mit Kettenlicht', '#fff0a0', { col: '#fff0a0', chain: 2, elem: null, aoe: { r: 45, mul: 0.5 } }, 'Morgenröte', 'Licht von Alfheim'],
  ['schattenhammer', 15, 'hammer', 'Schattenhammer', 'Schockwelle + Schattenexplosion', '#b07aff', { aoe: { r: 55, mul: 0.5 }, col: '#b07aff' }, 'Rußfaust', 'Dvalins Hammer'],
  ['russbombe', 15, 'bomb', 'Rußbombe', 'Riesige Explosion mit Schockwelle', '#8a5ad8', { aoe: { r: 95, mul: 1 }, shock: true, atk: 1.7, aspd: 0.45 }, 'Schattenschlag', 'Herz der Dunkelschmiede'],
  ['leerenrad', 16, 'disc', 'Leerenrad', 'Zielsuchendes Rad aus dem Nichts', '#a8c8ff', { homing: true }, 'Ewiger Kreis', 'Rad von Ginnungagap'],
  ['urfoliant', 16, 'grimoire', 'Urfoliant', '5 zielsuchende Frost-Geschosse', '#9ad8ff', { count: 5, atk: 0.38, col: '#9ad8ff', elem: 'ice' }, 'Buch vor der Zeit', 'Aurgelmirs Gedächtnis'],
];
const CH_WEAPONS = {};
for (const [k, ch, base, name, desc, tint, mods, L, M] of CHW) {
  const w = Object.assign({}, WTYPES[base], mods, { name, desc, ic: `{w_${k}}`, base, tint, ch });
  for (const m in mods) if (mods[m] === null) delete w[m];
  w.atk = +(w.atk * (1 + ch * 0.015)).toFixed(3); // spätere Kapitel etwas stärker
  WTYPES[k] = w; LEGEND_NAMES[k] = L; MYTHIC_NAMES[k] = M;
  (CH_WEAPONS[ch] = CH_WEAPONS[ch] || []).push(k);
}
CHAPTERS.forEach((C, i) => { if (CH_WEAPONS[i + 1]) C.chest.types = CH_WEAPONS[i + 1].slice(); });

/* Zeichnung: Basisform, eingefärbt + Edelstein, zwischengespeichert */
const W_HEAD = { pick: [0, -13], axe: [3, -12], dagger: [0, -9], hammer: [0, -14], disc: [0, 0], spear: [0, -19], crossbow: [0, -4], bomb: [0, 2], firestaff: [0, -15], froststaff: [0, -15], stormstaff: [0, -15], grimoire: [0, 0] };
const _w_dws = drawWeaponShape, W_CACHE = {};
drawWeaponShape = function (g, type, metal, elemCol) {
  const w = WTYPES[type];
  if (!w || !w.base) return _w_dws(g, type, metal, elemCol);
  const key = type + '|' + metal + '|' + (elemCol || '');
  let c = W_CACHE[key];
  if (!c) {
    c = W_CACHE[key] = document.createElement('canvas'); c.width = c.height = 320;
    const x = c.getContext('2d'); x.scale(4, 4); x.translate(40, 40);
    // 3.5: Metall wird eingefärbt statt überdeckt – Holz, Leder und Gold bleiben erhalten
    const rar0 = typeof W_RAR_OF !== 'undefined' ? (W_RAR_OF[metal] ?? 0) : 0;
    if (typeof drawWeaponRaw === 'function') drawWeaponRaw(x, w.base, wMix(metal, w.tint, 0.5), elemCol, rar0); else _w_dws(x, w.base, metal, elemCol);
    x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 0.12; x.fillStyle = w.tint; x.fillRect(-40, -40, 80, 80);
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    const [hx, hy] = W_HEAD[w.base] || [0, -10];
    x.save(); x.shadowColor = w.tint; x.shadowBlur = 5;
    x.beginPath(); x.moveTo(hx, hy - 4); x.lineTo(hx + 3, hy); x.lineTo(hx, hy + 4); x.lineTo(hx - 3, hy); x.closePath();
    x.fillStyle = w.tint; x.fill(); x.restore();
    x.lineWidth = 1; x.strokeStyle = OL; x.stroke();
    x.fillStyle = 'rgba(255,255,255,.85)'; x.fillRect(hx - 1, hy - 2.2, 1.2, 1.6);
  }
  g.drawImage(c, -40, -40, 80, 80);
};

/* ---------- Beute: Kapitel-Waffen & weniger Duplikate ---------- */
const _w_rollWeapon = rollWeapon;
rollWeapon = function (minRar = 0, luck = 0, types = null, chOv = 0) {
  let pool = types;
  if (!pool || !pool.length) {
    pool = BASE_TYPES;
    // seltene Chance auf die Waffen des aktuellen Kapitels auch außerhalb von Truhen
    if (run && state !== 'menu' && !run.endless && CH_WEAPONS[run.ch] && Math.random() < 0.1) pool = CH_WEAPONS[run.ch];
  }
  const owned = new Set(save.inv.map(i => i.type));
  const fresh = pool.filter(t => !owned.has(t));
  if (fresh.length && Math.random() < 0.65) pool = fresh;
  return _w_rollWeapon(minRar, luck, pool, chOv);
};
function wTwinKey(i) { return `${i.type}|${i.rar}|${i.elem || ''}`; }
let wNoteQ = [];
function wNote(t) {
  if (!(state === 'menu' || !run)) { toast(t, '#9be070'); return; }
  wNoteQ.push(t);
  if (wNoteQ.length === 1) setTimeout(() => { toastMenu(wNoteQ.length === 1 ? wNoteQ[0] : `${wNoteQ.length} doppelte Waffen verschmolzen`); wNoteQ = []; }, 60);
}
/* Gleiche Waffe (Art + Seltenheit + Element) schon vorhanden → verschmilzt: +1 Stufe, bei Maximalstufe → Teile & Gold */
function absorbDuplicate(item) {
  const k = wTwinKey(item), twins = save.inv.filter(i => i !== item && wTwinKey(i) === k);
  if (!twins.length) return false;
  const open = twins.filter(i => wLvl(i) < WMAX[i.rar]);
  const t = open.find(i => i.uid === save.equip) || open.sort((a, b) => wLvl(b) - wLvl(a))[0];
  if (t) { t.lvl = wLvl(t) + 1; item.dup = 'lvl'; item.dupLvl = t.lvl; wNote(`${weaponName(item)}: doppelt → verschmolzen (Lv ${t.lvl})`); }
  else { const v = salvageValue(item); save.parts += v.parts; save.gold += v.gold; item.dup = 'salv'; item.dupParts = v.parts; wNote(`${weaponName(item)}: doppelt → +${v.parts} Teile`); }
  return true;
}
const _w_addToInv = addToInv;
addToInv = function (item) {
  if (save.dupMerge !== false && absorbDuplicate(item)) {
    const s = ST(); s.weapons[item.rar] = (s.weapons[item.rar] || 0) + 1; if (run) run.found++;
    return;
  }
  item.isNew = true;
  _w_addToInv(item);
};
const _w_lootCard = lootCard;
lootCard = function (l, i) {
  let h = _w_lootCard(l, i);
  if (l.k === 'weapon' && l.item.dup) {
    const tag = l.item.dup === 'lvl' ? `<span class="dupTag">{up} Verschmolzen · Lv ${l.item.dupLvl}</span>` : `<span class="dupTag">{parts} +${l.item.dupParts} Teile</span>`;
    h = h.replace(/<button class="btn green mini" data-eqw="\d+">Ausrüsten<\/button>/, tag);
  } else if (l.k === 'weapon' && WTYPES[l.item.type].ch) h = h.replace('<span class="small">', `<span class="chTag">Kapitel ${WTYPES[l.item.type].ch}</span><span class="small">`);
  return h;
};
/* vorhandene Duplikate auf einmal verschmelzen */
function mergeAllDuplicates() {
  const groups = {};
  for (const it of save.inv) (groups[wTwinKey(it)] = groups[wTwinKey(it)] || []).push(it);
  let lv = 0, parts = 0, gold = 0; const drop = new Set();
  for (const g of Object.values(groups)) {
    if (g.length < 2) continue;
    g.sort((a, b) => (b.uid === save.equip) - (a.uid === save.equip) || wLvl(b) - wLvl(a));
    const keep = g[0];
    for (const d of g.slice(1)) {
      drop.add(d.uid);
      const steps = wLvl(d); // jede Stufe der doppelten Waffe zählt
      for (let s = 0; s < steps; s++) {
        if (wLvl(keep) < WMAX[keep.rar]) { keep.lvl = wLvl(keep) + 1; lv++; }
        else { const v = salvageValue({ rar: d.rar, lvl: 1 }); parts += Math.round(v.parts / steps); gold += Math.round(v.gold / steps); }
      }
    }
  }
  save.inv = save.inv.filter(i => !drop.has(i.uid));
  save.parts += parts; save.gold += gold;
  return { n: drop.size, lv, parts, gold };
}

/* ---------- Neues Waffenlager ---------- */
let armView = 'inv', armFilter = 'all', armSort = 'rar';
const ARM_FILTERS = [['all', 'Alle'], ['Wurfwaffe', 'Wurf'], ['Fernkampf', 'Fern'], ['Magie', 'Magie'], ['ch', 'Kapitel']];
const ARM_SORTS = { rar: 'Seltenheit', lvl: 'Stufe', new: 'Neueste' };
function armTile(g) {
  const it = g[0], wt = WTYPES[it.type], eq = it.uid === save.equip, nw = g.some(i => i.isNew);
  return `<button class="wtile r${it.rar}${eq ? ' eq' : ''}" data-det="${it.uid}">
    ${weaponCanvas(it, 60)}
    ${g.length > 1 ? `<i class="cnt">×${g.length}</i>` : ''}${nw ? '<i class="newb">NEU</i>' : ''}${eq ? '<i class="eqb">{check}</i>' : ''}
    ${wt.ch ? `<i class="chb">K${wt.ch}</i>` : ''}
    <b style="color:${RARITY[it.rar].col}">${weaponName(it)}</b>
    <span class="tlv"><i style="width:${wLvl(it) / WMAX[it.rar] * 100}%"></i><em>Lv ${wLvl(it)}</em></span>
  </button>`;
}
function armHero() {
  const it = equippedItem(), wt = WTYPES[it.type], b = baseStats();
  return `<div class="armHero r${it.rar}">
    <div class="ahL">${weaponCanvas(it, 96)}</div>
    <div class="ahR">
      <div class="ahTag">AUSGERÜSTET${wt.ch ? ` · Kapitel ${wt.ch}` : ''}</div>
      <div class="ahName" style="color:${RARITY[it.rar].col}">${weaponName(it)}</div>
      <div class="small">${RARITY[it.rar].name} · ${wt.cls} · ${wt.desc}</div>
      ${lvBar(it)}
      <div class="ahStats"><span>{sword} ${Math.round(b.atk)}</span><span>{speed} ×${wt.aspd.toFixed(2)}</span><span>{crit} +${Math.round((wt.crit + RARITY[it.rar].crit) * 100)} %</span></div>
    </div>
    <button class="btn gold mini ahBtn" data-det="${it.uid}">{up} Details</button>
  </div>`;
}
function armCollection() {
  const best = {}; for (const i of save.inv) best[i.type] = Math.max(best[i.type] ?? -1, i.rar);
  const all = Object.keys(WTYPES), have = all.filter(k => best[k] !== undefined).length;
  const cell = k => {
    const wt = WTYPES[k], r = best[k], own = r !== undefined;
    return `<div class="ctile${own ? ' r' + r : ' miss'}">${weaponCanvas({ type: k, rar: own ? r : 0 }, 52)}<div><b>${own ? wt.name : '???'}</b><span class="small">${own ? RARITY[r].name : wt.cls}</span></div></div>`;
  };
  let html = `<div class="collHead"><b>{scroll} Sammlung</b><span>${have} / ${all.length} Waffenarten</span><div class="collBar"><i style="width:${have / all.length * 100}%"></i></div></div>`;
  html += `<div class="collSec"><div class="collT">Grundwaffen <span class="small">– überall zu finden</span></div><div class="collGrid">${BASE_TYPES.map(cell).join('')}</div></div>`;
  CHAPTERS.forEach((C, i) => {
    const ch = i + 1, ks = CH_WEAPONS[ch] || [], lock = ch > save.unlocked;
    html += `<div class="collSec ch" style="--ac:${C.accent}"><div class="collT">${chestCanvas(10 + ch, 46, 36)}<span><b>Kapitel ${ch} · ${C.short || C.name}</b><br><span class="small">${lock ? '{lock} noch gesperrt' : C.chest.name + ' · Endboss'}</span></span></div>
      <div class="collGrid two">${ks.map(cell).join('')}</div></div>`;
  });
  return html;
}
renderArmory = function () {
  if (detailUid !== null && save.inv.find(i => i.uid === detailUid)) { renderWeaponDetail(detailUid); return; }
  const tabs = `<div class="armSeg"><button data-av="inv" class="${armView === 'inv' ? 'on' : ''}">{blade} Lager</button><button data-av="coll" class="${armView === 'coll' ? 'on' : ''}">{scroll} Sammlung</button></div>`;
  let body = '';
  if (armView === 'coll') body = armCollection();
  else {
    const groups = new Map();
    for (const it of save.inv) {
      if (it.uid === save.equip) continue;
      const wt = WTYPES[it.type];
      if (armFilter === 'ch' ? !wt.ch : armFilter !== 'all' && wt.cls !== armFilter) continue;
      const k = wKey(it); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(it);
    }
    const S = { rar: (a, b) => b[0].rar - a[0].rar || wLvl(b[0]) - wLvl(a[0]) || a[0].type.localeCompare(b[0].type),
      lvl: (a, b) => wLvl(b[0]) - wLvl(a[0]) || b[0].rar - a[0].rar,
      new: (a, b) => Math.max(...b.map(i => i.uid)) - Math.max(...a.map(i => i.uid)) };
    const list = [...groups.values()].sort(S[armSort]);
    const cnt = r => save.inv.filter(i => i.rar === r && i.uid !== save.equip).length;
    const dupN = save.inv.length - new Set(save.inv.map(wTwinKey)).size;
    const rarBar = RARITY.map((R, r) => `<span style="--c:${R.col}"><i></i>${cnt(r) + (equippedItem().rar === r ? 1 : 0)}</span>`).join('');
    body = `${armHero()}
      <div class="armBar"><div class="rarSum">${rarBar}</div><button class="btn mini" id="armSort">⇅ ${ARM_SORTS[armSort]}</button></div>
      <div class="armChips">${ARM_FILTERS.map(([k, n]) => `<button data-af="${k}" class="${armFilter === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      ${list.length ? `<div class="wgrid">${list.map(armTile).join('')}</div>` : '<div class="hint center">Keine Waffen in dieser Kategorie.</div>'}
      <div class="armTools">
        ${dupN ? `<button class="btn green" id="armMerge">{up} ${dupN} Duplikate verschmelzen</button>` : ''}
        ${cnt(0) ? `<button class="btn" data-salv="0">{recycle} ${cnt(0)}× Gewöhnliche</button>` : ''}${cnt(1) ? `<button class="btn blue" data-salv="1">{recycle} ${cnt(1)}× Seltene</button>` : ''}
      </div>
      <div class="hint center small">Doppelte Waffen verschmelzen automatisch: +1 Stufe für deine vorhandene Waffe.</div>`;
  }
  pageSet('{blade} Waffenlager', tabs + body);
  const PB = $('pageBody');
  PB.querySelectorAll('[data-av]').forEach(b => b.onclick = () => { armView = b.dataset.av; sfx('coin'); renderPage(); });
  PB.querySelectorAll('[data-af]').forEach(b => b.onclick = () => { armFilter = b.dataset.af; sfx('coin'); const st = PB.scrollTop; renderPage(); PB.scrollTop = st; });
  if ($('armSort')) $('armSort').onclick = () => { const ks = Object.keys(ARM_SORTS); armSort = ks[(ks.indexOf(armSort) + 1) % ks.length]; const st = PB.scrollTop; renderPage(); PB.scrollTop = st; };
  PB.querySelectorAll('[data-det]').forEach(b => b.onclick = () => {
    detailUid = +b.dataset.det; const it = save.inv.find(i => i.uid === detailUid);
    for (const i of save.inv) if (it && wKey(i) === wKey(it)) delete i.isNew;
    persist(); sfx('coin'); renderPage(); PB.scrollTop = 0;
  });
  if ($('armMerge')) $('armMerge').onclick = () => {
    const r = mergeAllDuplicates(); persist(); sfx('upg');
    toastMenu(`${r.n} Duplikate verschmolzen: +${r.lv} Stufen${r.parts ? `, +${r.parts} Teile` : ''}`); renderPage();
  };
  PB.querySelectorAll('[data-salv]').forEach(b => b.onclick = () => {
    const r = +b.dataset.salv; let pp = 0, gg = 0;
    if (r >= 1 && !confirm('Alle seltenen Waffen (außer der ausgerüsteten) zerlegen?')) return;
    save.inv = save.inv.filter(i => { if (i.rar === r && i.uid !== save.equip) { const v = salvageValue(i); pp += v.parts; gg += v.gold; return false; } return true; });
    save.parts += pp; save.gold += gg; persist(); sfx('loot'); toastMenu(`+${pp} Teile  +${gg} Gold`); renderPage();
  });
};
/* Detailansicht: Kapitel-Herkunft anzeigen */
const _w_renderWeaponDetail = renderWeaponDetail;
renderWeaponDetail = function (uid) {
  _w_renderWeaponDetail(uid);
  const it = save.inv.find(i => i.uid === uid), wt = it && WTYPES[it.type];
  if (wt && wt.ch) {
    const d = $('pageBody').querySelector('.wdetail .desc');
    if (d) d.insertAdjacentHTML('afterend', `<div class="chOrigin" style="--ac:${CHAPTERS[wt.ch - 1].accent}">Kapitel-Waffe aus <b>${CHAPTERS[wt.ch - 1].name}</b> · ${CHAPTERS[wt.ch - 1].chest.name}</div>`);
  }
};
