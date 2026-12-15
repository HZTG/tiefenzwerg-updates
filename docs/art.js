'use strict';
/* =====================================================================
   TIEFENZWERG – Grafik: Zwerge, Outfits, Waffen
   ===================================================================== */
const OUTFITS = [
  { id: 'miner', rar: 0, name: 'Grubenarbeiter', cost: 0, bonusTxt: 'Kein Bonus', helmet: 'miner', helm: '#d8b23a', body: '#2f6fb3', body2: '#1f4f86',
    trim: '#5a3a1f', beard: '#d9772b', beard2: '#a8541a', beardStyle: 'full', skin: '#f0c39a', boots: '#3b2a1e', detail: 'miner' },
  { id: 'rune', rar: 1, name: 'Runenkrieger', cost: 80, atk: 0.08, bonusTxt: '+8 % Angriff', helmet: 'horned', helm: '#a9b4bf', body: '#8d98a5', body2: '#535d68',
    trim: '#6b4526', beard: '#ecd27a', beard2: '#b8973e', beardStyle: 'braided', ring: '#c9a24a', skin: '#eeb98f', boots: '#4a3424', cuff: '#d8cbb0',
    cape: '#a32626', capeTrim: '#e0c060', pauldron: '#b9c3cc', detail: 'rune', glow: '#6fd3ff' },
  { id: 'shadow', rar: 1, name: 'Schattenschmied', cost: 150, aspd: 0.10, bonusTxt: '+10 % Wurftempo', helmet: 'hood', helm: '#2b2633', body: '#3b3442', body2: '#1d1922',
    trim: '#5a3a22', beard: '#2e2522', beard2: '#120e0d', beardStyle: 'forked', skin: '#d9a27a', boots: '#1e1a20', cape: '#1f1a26', detail: 'shadow', glow: '#ff8a2a' },
  { id: 'crystal', rar: 1, name: 'Kristallwächter', cost: 250, hp: 0.15, bonusTxt: '+15 % Leben', helmet: 'crystal', helm: '#c9d3dc', body: '#3f6a8f', body2: '#22405b',
    trim: '#2a3f55', beard: '#e9eef2', beard2: '#9aa8b4', beardStyle: 'long', skin: '#f0c7a6', boots: '#2a3a4a', cuff: '#9fd8f0',
    cape: '#2b4f7a', capeTrim: '#8ff0ff', pauldron: '#9fc6dc', detail: 'crystal', glow: '#8ff0ff' },
  { id: 'magma', rar: 2, name: 'Glutlord', cost: 400, atk: 0.10, hp: 0.06, bonusTxt: '+10 % Angriff, +6 % Leben', helmet: 'obsidian', helm: '#2a2224', body: '#2e2426', body2: '#120d0e',
    trim: '#3a2a20', beard: '#ffb02a', beard2: '#d03a10', beardStyle: 'flame', skin: '#c98d6a', boots: '#1a1314', cape: '#3a120a', capeTrim: '#ff6a1a',
    pauldron: '#3a3032', detail: 'magma', glow: '#ff6a1a' },
  { id: 'king', rar: 2, name: 'Goldkönig', cost: 700, atk: 0.12, hp: 0.12, gold: 0.2, bonusTxt: '+12 % Angriff & Leben, +20 % Gold', helmet: 'crown', helm: '#ffcf3a',
    body: '#e2b23a', body2: '#94680f', trim: '#7a1f1f', beard: '#f4f4f4', beard2: '#b9b9b9', beardStyle: 'braided', ring: '#ffcf3a', skin: '#f0c39a',
    boots: '#5a2a1a', cuff: '#f8f4ec', cape: '#5d2a8f', capeTrim: '#f8f4ec', pauldron: '#ffd75a', detail: 'king', glow: '#ffe58a' },
  { id: 'berserk', rar: 2, name: 'Berserker', cost: 900, atk: 0.15, bonusTxt: '+15 % Angriff', helmet: 'pelt', helm: '#7a6450', body: '#7a2a1a', body2: '#4a160c',
    trim: '#3a2414', beard: '#c0501c', beard2: '#7a2a0c', beardStyle: 'braided', ring: '#c9a24a', skin: '#e8b088', boots: '#3a2414', cuff: '#8a7050',
    cape: '#5a4430', capeTrim: '#9a8060', pauldron: '#6a5440', detail: 'rune', glow: '#ff4a2a' },
  { id: 'jarl', rar: 3, name: 'Runenjarl', cost: 1200, atk: 0.1, hp: 0.1, aspd: 0.05, bonusTxt: '+10 % Angriff & Leben, +5 % Tempo', helmet: 'winged', helm: '#c9d3dc',
    body: '#2a4a8a', body2: '#162a54', trim: '#c9a24a', beard: '#f0e6d0', beard2: '#b8ab90', beardStyle: 'long', ring: '#e0c060', skin: '#f0c39a', boots: '#2a2030',
    cuff: '#e0c060', cape: '#1a2a5a', capeTrim: '#e0c060', pauldron: '#d8dee6', detail: 'rune', glow: '#7fd0ff' },
  { id: 'frost', rar: 3, name: 'Reifwächter', cost: 1500, hp: 0.25, aspd: 0.05, bonusTxt: '+25 % Leben, +5 % Tempo', helmet: 'horned', helm: '#d8ecf8', body: '#5a8ab0', body2: '#2a4a6a',
    trim: '#2a3f55', beard: '#ffffff', beard2: '#b8d8ea', beardStyle: 'forked', skin: '#ecd6c8', boots: '#2a3a4a', cuff: '#ffffff',
    cape: '#3a6a90', capeTrim: '#ffffff', pauldron: '#cfe8f6', detail: 'crystal', glow: '#bff4ff' },
  { id: 'helwalker', rar: 3, name: 'Hel-Wanderer', cost: 2000, atk: 0.18, aspd: 0.12, bonusTxt: '+18 % Angriff, +12 % Tempo', helmet: 'hood', helm: '#1c2420', body: '#2a3430', body2: '#121816',
    trim: '#3a4a44', beard: '#a8b8b0', beard2: '#5a6660', beardStyle: 'long', skin: '#c8d0c4', boots: '#141a18', cape: '#0e1412', capeTrim: '#6affc0',
    detail: 'shadow', glow: '#6affc0' },
  { id: 'scout', rar: 1, name: 'Tunnelspäher', cost: 120, aspd: 0.05, move: 0.06, bonusTxt: '+5 % Tempo, +6 % Laufen', helmet: 'hood', helm: '#3a5a2a', body: '#4a6a3a', body2: '#2a4020',
    trim: '#5a3a1f', beard: '#8a5a2a', beard2: '#5a3a1a', beardStyle: 'forked', skin: '#eeb98f', boots: '#3a2a1a', cape: '#2a4a24', detail: 'miner', glow: '#b6ff7a' },
  { id: 'smith', rar: 2, name: 'Essenmeister', cost: 1000, atk: 0.12, crit: 0.05, bonusTxt: '+12 % Angriff, +5 % Krit', helmet: 'miner', helm: '#8a8a92', body: '#6a3a22', body2: '#3a1e10',
    trim: '#2a2a2a', beard: '#3a2a22', beard2: '#1a120e', beardStyle: 'braided', ring: '#ff8a3a', skin: '#d99a72', boots: '#2a1a14', cuff: '#8a8a92', pauldron: '#7a7a82', detail: 'magma', glow: '#ff8a3a' },
  { id: 'dawn', rar: 2, daily: true, name: 'Morgenröte-Wächter', cost: 0, hp: 0.15, gold: 0.15, bonusTxt: '+15 % Leben, +15 % Gold', helmet: 'winged', helm: '#ffd8a0', body: '#e07a4a', body2: '#a04a2a',
    trim: '#ffe0a0', beard: '#ffe8c0', beard2: '#d8b080', beardStyle: 'long', ring: '#ffd86a', skin: '#f0c39a', boots: '#5a2a1a', cuff: '#ffe0a0', cape: '#ffb85a', capeTrim: '#fff0c0', pauldron: '#ffd8a0', detail: 'king', glow: '#ffd86a' },
  { id: 'thunder', rar: 3, name: 'Donnerrufer', cost: 2600, atk: 0.2, aspd: 0.1, crit: 0.05, bonusTxt: '+20 % Angriff, +10 % Tempo, +5 % Krit', helmet: 'winged', helm: '#9aa8c0', body: '#2a3a6a', body2: '#141e3a',
    trim: '#ffd84a', beard: '#e8c060', beard2: '#a88a30', beardStyle: 'braided', ring: '#ffe84a', skin: '#f0c39a', boots: '#1a1a2a', cuff: '#ffd84a', cape: '#3a2a6a', capeTrim: '#ffe84a', pauldron: '#b8c4d8', detail: 'rune', glow: '#ffe84a' },
  { id: 'dusk', rar: 3, daily: true, name: 'Abendstern-Jarl', cost: 0, atk: 0.18, hp: 0.18, gold: 0.1, bonusTxt: '+18 % Angriff & Leben, +10 % Gold', helmet: 'horned', helm: '#4a3a7a', body: '#3a2a5a', body2: '#1a1230',
    trim: '#c27bff', beard: '#d8d0f0', beard2: '#8a80b0', beardStyle: 'forked', ring: '#c27bff', skin: '#e8c0a0', boots: '#1a1424', cuff: '#c27bff', cape: '#2a1a4a', capeTrim: '#ffb0f0', pauldron: '#6a5a9a', detail: 'crystal', glow: '#ff9ae8' },
  { id: 'yggdrasil', rar: 4, name: 'Weltenbaum-Hüter', cost: 5000, runes: 40, mine: 12, atk: 0.2, hp: 0.35, aspd: 0.1, bonusTxt: '+20 % Angriff, +35 % Leben, +10 % Tempo', helmet: 'antler', helm: '#6a4a2a', body: '#3a6a2a', body2: '#1a3a14',
    trim: '#c9a24a', beard: '#c8e0a0', beard2: '#7a9a4a', beardStyle: 'long', ring: '#9be070', skin: '#e8c09a', boots: '#3a2a1a', cuff: '#c9a24a', cape: '#2a4a1a', capeTrim: '#9be070', pauldron: '#8a6a3a', detail: 'rune', glow: '#9be070' },
  { id: 'ragnarok', rar: 4, name: 'Ragnarök-Fürst', cost: 6500, runes: 60, mine: 18, atk: 0.32, aspd: 0.12, crit: 0.1, bonusTxt: '+32 % Angriff, +12 % Tempo, +10 % Krit', helmet: 'obsidian', helm: '#1a1012', body: '#2a0e0e', body2: '#0e0404',
    trim: '#ff4a1a', beard: '#ff6a2a', beard2: '#a01a0a', beardStyle: 'flame', skin: '#b87a5a', boots: '#120808', cape: '#3a0606', capeTrim: '#ff4a1a', pauldron: '#2a1a1a', detail: 'magma', glow: '#ff3a1a' },
  { id: 'starforged', rar: 4, name: 'Sternengeschmiedeter', cost: 8000, runes: 80, mine: 24, atk: 0.25, hp: 0.25, aspd: 0.15, crit: 0.08, gold: 0.25, move: 0.05, bonusTxt: '+25 % Angriff & Leben, +15 % Tempo, +8 % Krit, +25 % Gold', helmet: 'star', helm: '#2a1a4a', body: '#1e1640', body2: '#0a0620',
    trim: '#ff7ae0', beard: '#e8e0ff', beard2: '#9a8ad8', beardStyle: 'braided', ring: '#ff7ae0', skin: '#f0c8b0', boots: '#120a24', cuff: '#ff7ae0', cape: '#1a0e3a', capeTrim: '#8ad8ff', pauldron: '#4a3a8a', detail: 'crystal', glow: '#ff7ae0' },
];
const OUTFIT = Object.fromEntries(OUTFITS.map(o => [o.id, o]));

const WTYPES = {
  pick:       { name: 'Spitzhacke',      cls: 'Wurfwaffe', ic: '{w_pick}', atk: 1.0,  aspd: 1.0,  spd: 540, crit: 0,    desc: 'Ausgewogen', proj: 'spin' },
  axe:        { name: 'Wurfaxt',         cls: 'Wurfwaffe', ic: '{w_axe}', atk: 1.45, aspd: 0.72, spd: 470, crit: 0.08, desc: 'Hoher Schaden, +8 % Krit', proj: 'spin' },
  dagger:     { name: 'Wurfdolche',      cls: 'Wurfwaffe', ic: '{w_dagger}', atk: 0.55, aspd: 1.75, spd: 720, crit: 0,    desc: 'Sehr schnelle Würfe', proj: 'point' },
  hammer:     { name: 'Kriegshammer',    cls: 'Wurfwaffe', ic: '{w_hammer}', atk: 2.0,  aspd: 0.55, spd: 420, crit: 0,    desc: 'Schockwelle & Rückstoß', proj: 'spin', shock: true },
  disc:       { name: 'Runenrad',        cls: 'Wurfwaffe', ic: '{w_disc}', atk: 0.85, aspd: 0.85, spd: 500, crit: 0,    desc: 'Kehrt zurück, durchdringt alles', proj: 'spin', boomer: true, pierce: true },
  spear:      { name: 'Wurfspeer',       cls: 'Wurfwaffe', ic: '{w_spear}', atk: 1.7,  aspd: 0.6,  spd: 640, crit: 0.05, desc: 'Durchbohrt alle Gegner in einer Linie', proj: 'point', pierce: true },
  crossbow:   { name: 'Zwergenarmbrust', cls: 'Fernkampf', ic: '{w_crossbow}', atk: 0.8,  aspd: 1.35, spd: 900, crit: 0.1,  desc: 'Blitzschnelle Bolzen, +10 % Krit', proj: 'bolt' },
  bomb:       { name: 'Sprengbeutel',    cls: 'Fernkampf', ic: '{w_bomb}', atk: 1.6,  aspd: 0.5,  spd: 360, crit: 0,    desc: 'Bomben mit großem Flächenschaden', proj: 'bomb', aoe: { r: 75, mul: 0.9 } },
  firestaff:  { name: 'Glutstab',        cls: 'Magie',     ic: '{w_firestaff}', atk: 1.1,  aspd: 0.8,  spd: 430, crit: 0,    desc: 'Feuerbälle: Explosion + Brand', proj: 'orb', col: '#ff7a2a', aoe: { r: 55, mul: 0.6 }, elem: 'fire' },
  froststaff: { name: 'Frostzepter',     cls: 'Magie',     ic: '{w_froststaff}', atk: 0.9,  aspd: 0.95, spd: 520, crit: 0,    desc: 'Eissplitter: verlangsamt, zersplittert beim Kill', proj: 'orb', col: '#9be7ff', elem: 'ice', shatter: true },
  stormstaff: { name: 'Sturmstab',       cls: 'Magie',     ic: '{w_stormstaff}', atk: 0.75, aspd: 1.1,  spd: 800, crit: 0,    desc: 'Blitze springen auf 3 weitere Gegner', proj: 'orb', col: '#fff17a', chain: 3 },
  grimoire:   { name: 'Runenfoliant',    cls: 'Magie',     ic: '{w_grimoire}', atk: 0.45, aspd: 0.9,  spd: 380, crit: 0,    desc: '3 zielsuchende Arkangeschosse', proj: 'orb', col: '#c27bff', homing: true, count: 3 },
};
const WMAX = [10, 15, 20, 30, 40];
const RARITY = [
  { name: 'Gewöhnlich', col: '#cfd6dc', metal: '#cfd6dc', mult: 1.0,  crit: 0,    sell: 20 },
  { name: 'Selten',     col: '#5fb0ff', metal: '#a4d0ff', mult: 1.2,  crit: 0,    sell: 60 },
  { name: 'Episch',     col: '#9a6bff', metal: '#bba6ff', mult: 1.45, crit: 0.05, sell: 180 },
  { name: 'Legendär',   col: '#ffc23a', metal: '#ffd86a', mult: 1.8,  crit: 0.1,  sell: 600 },
  { name: 'Mythisch',   col: '#ff4a5a', metal: '#ffc4b8', mult: 2.3,  crit: 0.15, sell: 2000 },
];
const MYTHIC_NAMES = { pick: 'Ymirs Erzbrecher', axe: 'Fenrisbiss', dagger: 'Lokis Zungen', hammer: 'Donnerer der Ahnen', disc: 'Rad von Asgard',
  spear: 'Speer des Allvaters', crossbow: 'Hugins Blick', bomb: 'Surtrs Funke', firestaff: 'Muspels Flamme', froststaff: 'Atem von Niflheim',
  stormstaff: 'Zorn des Donnerers', grimoire: 'Mimirs Weisheit' };
const LEGEND_NAMES = { pick: 'Erzbrecher', axe: 'Ahnenspalter', dagger: 'Schattenzähne', hammer: 'Donnerfaust', disc: 'Runenkreis', spear: 'Bergspalter', crossbow: 'Adlerauge',
  bomb: 'Donnergroll', firestaff: 'Herz des Vulkans', froststaff: 'Ewiger Winter', stormstaff: 'Zorn der Ahnen', grimoire: 'Codex der Tiefe' };
const ELEM = { fire: { name: 'Feuer', col: '#ff8a3a', ic: '{fire}' }, ice: { name: 'Frost', col: '#9be7ff', ic: '{ice}' }, bolt: { name: 'Blitz', col: '#fff17a', ic: '{bolt}' } };
function weaponName(it) { return it.rar === 4 ? MYTHIC_NAMES[it.type] : it.rar === 3 ? LEGEND_NAMES[it.type] : WTYPES[it.type].name; }
/* Runen-Aura für mythische Waffen */
const RUNE_GLYPHS = [[[0, -4, 0, 4], [0, -4, 3, -1], [0, -1, 3, 2]], [[-2, -4, -2, 4], [-2, -4, 2, 0], [2, 0, -2, 4]], [[0, -4, 0, 4], [-3, -1, 0, -4], [3, -1, 0, -4]],
  [[-2, -4, -2, 4], [2, -4, 2, 4], [-2, -1, 2, 1]], [[0, -4, 0, 4], [-3, -2, 3, 2]], [[-3, -4, 3, 4], [3, -4, -3, 4]]];
function drawRune(g, idx, x, y, sz) {
  const gl = RUNE_GLYPHS[idx % RUNE_GLYPHS.length]; g.beginPath();
  for (const [a, b, c, d] of gl) { g.moveTo(x + a * sz, y + b * sz); g.lineTo(x + c * sz, y + d * sz); }
  g.stroke();
}
function drawMythicAura(g, t, r) {
  g.save(); g.globalCompositeOperation = 'lighter';
  const gr = g.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.3); gr.addColorStop(0, 'rgba(255,60,80,.45)'); gr.addColorStop(1, 'rgba(255,60,80,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r * 1.3, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(255,120,110,.85)'; g.lineWidth = r * 0.05; g.lineCap = 'round';
  for (let i = 0; i < 6; i++) { const a = t * 0.8 + i * TAU / 6; drawRune(g, i, Math.cos(a) * r, Math.sin(a) * r, r * 0.045); }
  g.strokeStyle = 'rgba(255,90,90,.35)'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke();
  g.restore();
}

const OL = '#1a110a';
function ln(g, x1, y1, x2, y2) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
function fs(g, fill, stroke) { g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.stroke(); } }
function pulse(t, sp = 4, lo = 0.55) { return lo + (1 - lo) * (0.5 + 0.5 * Math.sin(t * sp)); }

function crystalSpike(g, x, y, col, h, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.beginPath(); g.moveTo(-h * 0.35, 0); g.lineTo(0, -h); g.lineTo(h * 0.35, 0); g.closePath();
  g.lineWidth = 0.8; fs(g, col, OL);
  g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -h); g.lineTo(h * 0.35, 0); g.closePath(); g.fill();
  g.restore();
}

/* ---------------- Waffen (3.5: überarbeitet – Verläufe, Wicklungen, Nieten, Gravuren je Seltenheit) ---------------- */
const W_RAR_OF = { '#cfd6dc': 0, '#a4d0ff': 1, '#bba6ff': 2, '#ffd86a': 3, '#ffc4b8': 4 };
const W_GEM = [null, '#5fb0ff', '#9a6bff', '#ffc23a', '#ff4a5a'];
function wMix(a, b, k) {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const r = Math.round((A >> 16) * (1 - k) + (B >> 16) * k), gg = Math.round((A >> 8 & 255) * (1 - k) + (B >> 8 & 255) * k), bb = Math.round((A & 255) * (1 - k) + (B & 255) * k);
  return '#' + ((1 << 24) | (r << 16) | (gg << 8) | bb).toString(16).slice(1);
}
function wShade(hex, v) {
  if (!hex || hex[0] !== '#' || hex.length !== 7) return hex;
  const n = parseInt(hex.slice(1), 16), c = x => Math.max(0, Math.min(255, x + v));
  return '#' + ((1 << 24) | (c(n >> 16) << 16) | (c(n >> 8 & 255) << 8) | c(n & 255)).toString(16).slice(1);
}
function drawWeaponRaw(g, type, metal, elemCol, rarO) {
  g.lineJoin = 'round'; g.lineCap = 'round';
  const rar = rarO ?? W_RAR_OF[metal] ?? 0, gemCol = W_GEM[rar];
  const ML = wShade(metal, 60), MD = wShade(metal, -70), MDD = wShade(metal, -120);
  const gold = rar >= 3 ? '#ffe07a' : '#c9a24a', gold2 = rar >= 3 ? '#b07a1a' : '#7a5a20';
  const wood = '#8a5a2e', wood2 = '#4f2f15', leather = rar >= 2 ? '#5a2a1e' : '#4a3020', strap = rar >= 3 ? '#e8c060' : '#a07a4a';
  const lg = (x1, y1, x2, y2, stops) => { const gr = g.createLinearGradient(x1, y1, x2, y2); stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c)); return gr; };
  const mg = (x1, y1, x2, y2) => lg(x1, y1, x2, y2, [ML, metal, MD]);
  const rivet = (x, y, r = 1.1, col = gold) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.lineWidth = 0.6; fs(g, col, OL); g.fillStyle = 'rgba(255,255,255,.75)'; circ(g, x - r * 0.3, y - r * 0.35, r * 0.38); };
  const gem = (x, y, r, col = gemCol) => {
    if (!col) return;
    if (rar >= 3) { g.save(); g.globalAlpha *= 0.55; g.drawImage(glowSpr(col), x - r * 3, y - r * 3, r * 6, r * 6); g.restore(); }
    g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * 0.85, y); g.lineTo(x, y + r); g.lineTo(x - r * 0.85, y); g.closePath(); g.lineWidth = 0.7;
    fs(g, lg(x - r, y - r, x + r, y + r, ['#ffffff', col, wShade(col, -80)]), OL);
    g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(x - r * 0.35, y - r * 0.55, r * 0.3, r * 0.45);
  };
  const engrave = (x, y, idx, sz, col) => { g.save(); g.strokeStyle = col || (rar >= 4 ? '#ff6a6a' : rar >= 3 ? gold2 : MD); g.lineWidth = 0.7; drawRune(g, idx, x, y, sz); g.restore(); };
  const glowRune = (x, y, idx, sz) => { if (rar < 4) return; g.save(); g.globalAlpha *= 0.6; g.drawImage(glowSpr('#ff4a5a'), x - sz * 9, y - sz * 9, sz * 18, sz * 18); g.restore(); g.strokeStyle = '#ffe0d8'; g.lineWidth = 0.6; drawRune(g, idx, x, y, sz); };
  // Holzstiel mit Lederwicklung und Knauf (y1 = unten, y2 = oben)
  const haft = (y1, y2, w = 3, wrapLen = 7) => {
    g.strokeStyle = OL; g.lineWidth = w + 2; ln(g, 0, y1, 0, y2);
    g.strokeStyle = lg(-w / 2, 0, w / 2, 0, ['#b07a44', wood, wood2]); g.lineWidth = w; ln(g, 0, y1, 0, y2);
    g.strokeStyle = 'rgba(40,20,8,.55)'; g.lineWidth = 0.5; ln(g, 0.6, y1 - 2, 0.6, y2 + 2);
    // Wicklung
    const a = y1 - 1.5, b = y1 - 1.5 - wrapLen;
    rr(g, -w / 2 - 0.5, b, w + 1, wrapLen, 0.8); g.lineWidth = 0.8; fs(g, leather, OL);
    g.strokeStyle = strap; g.lineWidth = 0.7; for (let y = b + 1.2; y < a - 0.5; y += 1.7) ln(g, -w / 2 - 0.3, y + 0.9, w / 2 + 0.3, y);
    // Knauf
    rr(g, -w / 2 - 0.8, y1 - 1.6, w + 1.6, 3, 1); g.lineWidth = 0.8; fs(g, lg(0, y1 - 1.6, 0, y1 + 1.4, [ML, MD]), OL);
    if (rar >= 2) gem(0, y1 + 2.6, 1.6);
  };
  // Elementschein
  if (elemCol) { g.save(); g.globalAlpha = 0.5; g.drawImage(glowSpr(elemCol), -16, -22, 32, 32); g.restore(); }
  g.lineWidth = 1.3;
  switch (type) {
    case 'pick': {
      haft(12, -8, 3.2, 7);
      // Kopf: gebogene Doppelspitze als Fläche
      g.beginPath(); g.moveTo(-15, -1.5); g.quadraticCurveTo(-8, -14.5, 0, -15.5); g.quadraticCurveTo(8, -14.5, 15, -1.5);
      g.quadraticCurveTo(7, -9, 0, -9.5); g.quadraticCurveTo(-7, -9, -15, -1.5); g.closePath();
      g.lineWidth = 1.3; fs(g, mg(0, -16, 0, -7), OL);
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-11, -6.5); g.quadraticCurveTo(-5, -13.6, 0, -14.2); g.quadraticCurveTo(5, -13.6, 11, -6.5); g.stroke();
      g.strokeStyle = MDD; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-12, -3.6); g.quadraticCurveTo(-6, -10, 0, -10.6); g.quadraticCurveTo(6, -10, 12, -3.6); g.stroke();
      // Spitzenglanz
      g.fillStyle = '#ffffff'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 14.2, -2.2, 0.8, 0, TAU); g.fill(); }
      // Tülle
      rr(g, -3, -14, 6, 7, 1.3); g.lineWidth = 1; fs(g, lg(-3, 0, 3, 0, [wShade(gold, 20), gold, gold2]), OL);
      rivet(0, -12, 0.9, ML); rivet(0, -8.8, 0.9, ML);
      if (rar >= 2) engrave(-7.5, -10.5, 1, 0.45); if (rar >= 2) engrave(7.5, -10.5, 4, 0.45);
      if (rar >= 1) gem(0, -16.8, 1.5);
      break;
    }
    case 'axe': {
      haft(13, -13, 3, 8);
      for (const s of [-1, 1]) {
        // Bartaxt-Blatt
        g.beginPath(); g.moveTo(s * 1.5, -12); g.lineTo(s * 5, -13.2); g.quadraticCurveTo(s * 13, -17.5, s * 16, -10.5);
        g.quadraticCurveTo(s * 17, -3, s * 13.5, 1.5); g.quadraticCurveTo(s * 9, -1.5, s * 5, -3.2); g.lineTo(s * 1.5, -3.5); g.closePath();
        g.lineWidth = 1.3; fs(g, mg(s * 2, -17, s * 14, 2), OL);
        // geschliffene Schneide
        g.beginPath(); g.moveTo(s * 13.3, -14.6); g.quadraticCurveTo(s * 16.6, -7, s * 13.5, 1.5); g.quadraticCurveTo(s * 14.8, -6, s * 12.2, -13.6); g.closePath();
        g.fillStyle = 'rgba(255,255,255,.65)'; g.fill();
        // Gravur
        g.strokeStyle = rar >= 3 ? gold2 : MDD; g.lineWidth = 0.6; g.beginPath(); g.moveTo(s * 5, -10.5); g.quadraticCurveTo(s * 10, -12.5, s * 11.5, -7.5); g.quadraticCurveTo(s * 10.5, -3.5, s * 6, -5.5); g.stroke();
        if (rar >= 2) engrave(s * 9, -8.2, s > 0 ? 2 : 5, 0.42);
      }
      rr(g, -2.6, -14.5, 5.2, 12, 1.2); g.lineWidth = 1; fs(g, lg(-2.6, 0, 2.6, 0, [wShade(gold, 25), gold, gold2]), OL);
      rivet(0, -12.3, 0.85, ML); rivet(0, -5, 0.85, ML);
      if (rar >= 1) gem(0, -8.7, 1.6);
      glowRune(0, -17.5, 3, 0.5);
      break;
    }
    case 'dagger': {
      // Klinge mit Hohlkehle
      g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(3.4, -11, 3.6, -3.2); g.lineTo(-3.6, -3.2); g.quadraticCurveTo(-3.4, -11, 0, -18); g.closePath();
      g.lineWidth = 1.2; fs(g, mg(-4, 0, 4, 0), OL);
      g.fillStyle = MD; g.beginPath(); g.moveTo(0, -15); g.lineTo(0.9, -4); g.lineTo(-0.9, -4); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 0.8; ln(g, -1.6, -13, -2.3, -4.2);
      if (rar >= 2) engrave(0, -8, 4, 0.38, rar >= 3 ? '#fff0b0' : ML);
      // Parierstange (geschwungen, Kugelenden)
      g.beginPath(); g.moveTo(-7.5, -4.6); g.quadraticCurveTo(0, -1.6, 7.5, -4.6); g.quadraticCurveTo(0, 0.6, -7.5, -4.6); g.closePath();
      g.lineWidth = 2.6; g.strokeStyle = OL; g.stroke(); g.lineWidth = 1.6; g.strokeStyle = lg(0, -5, 0, 0, [wShade(gold, 30), gold2]); g.stroke();
      for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 7.8, -4.8, 1.5, 0, TAU); g.lineWidth = 0.7; fs(g, gold, OL); }
      // Griff mit Wicklung
      rr(g, -1.8, -1.6, 3.6, 8.6, 1); g.lineWidth = 0.9; fs(g, leather, OL);
      g.strokeStyle = strap; g.lineWidth = 0.6; for (let y = -0.8; y < 6.5; y += 1.5) ln(g, -1.9, y + 0.8, 1.9, y);
      // Knauf
      g.beginPath(); g.arc(0, 9, 2.4, 0, TAU); g.lineWidth = 0.9; fs(g, lg(0, 6.6, 0, 11.4, [wShade(gold, 30), gold, gold2]), OL);
      if (rar >= 1) gem(0, 9, 1.3);
      glowRune(0, -10, 0, 0.35);
      break;
    }
    case 'hammer': {
      haft(14, -6, 3.4, 8);
      // Kopf mit abgeschrägten Schlagflächen
      g.beginPath(); g.moveTo(-12.5, -14); g.lineTo(-10.5, -16); g.lineTo(10.5, -16); g.lineTo(12.5, -14); g.lineTo(12.5, -5); g.lineTo(10.5, -3); g.lineTo(-10.5, -3); g.lineTo(-12.5, -5); g.closePath();
      g.lineWidth = 1.4; fs(g, mg(0, -16, 0, -3), OL);
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 12.5, -14); g.lineTo(s * 10.5, -16); g.lineTo(s * 10.5, -3); g.lineTo(s * 12.5, -5); g.closePath(); g.fillStyle = 'rgba(0,0,0,.22)'; g.fill(); }
      g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-10, -15.2, 20, 1.6);
      // Bänder
      for (const x of [-7.5, 7.5]) { rr(g, x - 1.4, -16.4, 2.8, 13.8, 0.6); g.lineWidth = 0.8; fs(g, lg(0, -16, 0, -3, [wShade(gold, 30), gold2]), OL); rivet(x, -13.5, 0.7, ML); rivet(x, -6, 0.7, ML); }
      // Runenplatte
      g.beginPath(); g.arc(0, -9.5, 3.8, 0, TAU); g.lineWidth = 1; fs(g, MDD, OL);
      g.save(); if (rar >= 3 || elemCol) { g.shadowColor = elemCol || gemCol; g.shadowBlur = 4; }
      g.strokeStyle = elemCol || (rar >= 2 ? gemCol : '#c9a24a'); g.lineWidth = 0.9; drawRune(g, 3, 0, -9.5, 0.55); g.restore();
      if (rar >= 3) { g.beginPath(); g.moveTo(-3, -16); g.lineTo(0, -20.5); g.lineTo(3, -16); g.closePath(); g.lineWidth = 1; fs(g, mg(0, -20, 0, -16), OL); }
      break;
    }
    case 'disc': {
      // Zähne
      for (let i = 0; i < 8; i++) {
        g.save(); g.rotate(i / 8 * TAU + 0.2);
        g.beginPath(); g.moveTo(-3, -10.5); g.quadraticCurveTo(-1, -14, 1.5, -16); g.quadraticCurveTo(1.6, -13, 3, -10.5); g.closePath(); g.lineWidth = 0.9; fs(g, mg(-3, -16, 3, -10), OL);
        g.restore();
      }
      // Ring
      g.beginPath(); g.arc(0, 0, 11.5, 0, TAU); g.arc(0, 0, 6.2, 0, TAU, true); g.lineWidth = 1.2; fs(g, mg(-10, -10, 10, 10), OL);
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 0.9; g.beginPath(); g.arc(0, 0, 10.3, Math.PI * 1.05, Math.PI * 1.6); g.stroke();
      g.strokeStyle = MDD; g.lineWidth = 0.5; g.beginPath(); g.arc(0, 0, 8.9, 0, TAU); g.stroke();
      // Runen auf dem Ring
      if (rar >= 1) for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.4; engrave(Math.cos(a) * 8.9, Math.sin(a) * 8.9, i, 0.32, rar >= 4 ? '#ff6a6a' : rar >= 2 ? (elemCol || gemCol) : MDD); }
      // Speichen
      g.strokeStyle = OL; g.lineWidth = 2.4; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU - Math.PI / 2; ln(g, 0, 0, Math.cos(a) * 6.4, Math.sin(a) * 6.4); }
      g.strokeStyle = elemCol || wShade(gold, 0); g.lineWidth = 1.2; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU - Math.PI / 2; ln(g, 0, 0, Math.cos(a) * 6.2, Math.sin(a) * 6.2); }
      // Nabe
      g.beginPath(); g.arc(0, 0, 3, 0, TAU); g.lineWidth = 1; fs(g, lg(-3, -3, 3, 3, [wShade(gold, 30), gold, gold2]), OL);
      if (rar >= 1) gem(0, 0, 1.6); else rivet(0, 0, 1);
      break;
    }
    case 'spear': {
      haft(16, -9, 2.7, 6);
      // Quaste
      g.save(); g.strokeStyle = rar >= 4 ? '#ff4a5a' : rar >= 3 ? '#ffd84a' : '#b32a2a'; g.lineWidth = 1.1;
      for (const [dx, dy] of [[-4, 5], [-2.5, 6], [-5.2, 3.6]]) { g.beginPath(); g.moveTo(-0.5, -6.6); g.quadraticCurveTo(dx * 0.6, -3, dx, -6.6 + dy); g.stroke(); }
      g.restore();
      // Blatt mit Mittelgrat
      g.beginPath(); g.moveTo(0, -22); g.quadraticCurveTo(5.6, -15, 3, -8.6); g.lineTo(-3, -8.6); g.quadraticCurveTo(-5.6, -15, 0, -22); g.closePath();
      g.lineWidth = 1.2; fs(g, mg(-5, 0, 5, 0), OL);
      g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.moveTo(0, -21); g.lineTo(0, -9); g.quadraticCurveTo(4.6, -14, 0, -21); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 0.8; ln(g, -0.3, -20, -0.3, -9.5);
      if (rar >= 2) engrave(-2, -13, 2, 0.32, rar >= 3 ? '#fff0b0' : MDD);
      // Tülle mit Bindung
      rr(g, -2.4, -9.2, 4.8, 4.4, 1); g.lineWidth = 0.9; fs(g, lg(-2.4, 0, 2.4, 0, [wShade(gold, 30), gold, gold2]), OL);
      g.strokeStyle = OL; g.lineWidth = 0.5; ln(g, -2.4, -7.7, 2.4, -7.7); ln(g, -2.4, -6.3, 2.4, -6.3);
      if (rar >= 1) gem(0, -11, 1.1);
      glowRune(0, -14, 5, 0.35);
      break;
    }
    case 'crossbow': {
      // Schaft
      g.beginPath(); g.moveTo(-2.6, -9); g.lineTo(2.6, -9); g.lineTo(3, 8); g.quadraticCurveTo(3.6, 12, 1.5, 13.5); g.lineTo(-1.5, 13.5); g.quadraticCurveTo(-3.6, 12, -3, 8); g.closePath();
      g.lineWidth = 1.2; fs(g, lg(-3, 0, 3, 0, ['#b07a44', wood, wood2]), OL);
      g.strokeStyle = 'rgba(40,20,8,.5)'; g.lineWidth = 0.5; ln(g, 0.8, -8, 1.1, 12);
      // Beschläge
      rr(g, -3.1, 4, 6.2, 2.2, 0.6); g.lineWidth = 0.7; fs(g, gold, OL); rivet(0, 5.1, 0.6, ML);
      g.strokeStyle = OL; g.lineWidth = 1.1; g.beginPath(); g.moveTo(1.4, 7.5); g.quadraticCurveTo(4.2, 9, 2.6, 10.8); g.stroke();
      // Bogen (Reflexbogen)
      const bow = () => { g.beginPath(); g.moveTo(-15.5, 0.5); g.quadraticCurveTo(-13, -3, -8, -4.2); g.quadraticCurveTo(0, -8, 8, -4.2); g.quadraticCurveTo(13, -3, 15.5, 0.5); };
      bow(); g.strokeStyle = OL; g.lineWidth = 4.6; g.stroke();
      bow(); g.strokeStyle = mg(0, -8, 0, 1); g.lineWidth = 3; g.stroke();
      bow(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 0.7; g.stroke();
      for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 15.5, 0.5, 1.2, 0, TAU); g.lineWidth = 0.6; fs(g, gold, OL); }
      // Sehne
      g.strokeStyle = '#f0e8d0'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-15.2, 0.6); g.lineTo(0, 3.2); g.lineTo(15.2, 0.6); g.stroke();
      // Bolzen
      g.strokeStyle = OL; g.lineWidth = 2; ln(g, 0, 3.4, 0, -14); g.strokeStyle = '#7a4a22'; g.lineWidth = 1.1; ln(g, 0, 3.4, 0, -14);
      g.fillStyle = rar >= 3 ? gemCol : '#c83a3a'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 1); g.lineTo(s * 2.3, 3.6); g.lineTo(0, 3.2); g.closePath(); g.fill(); }
      g.beginPath(); g.moveTo(0, -18); g.lineTo(2.3, -13.4); g.lineTo(-2.3, -13.4); g.closePath(); g.lineWidth = 0.9; fs(g, mg(-2, -18, 2, -13), OL);
      if (rar >= 1) gem(0, -2.6, 1.3);
      break;
    }
    case 'bomb': {
      // Lunte
      g.strokeStyle = OL; g.lineWidth = 2.2; g.beginPath(); g.moveTo(0, -10); g.quadraticCurveTo(4.5, -14, 2.4, -17.5); g.stroke();
      g.strokeStyle = '#a07a4a'; g.lineWidth = 1.2; g.stroke();
      g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ffb04a'), -3.6, -23.6, 12, 12); g.fillStyle = '#fff6c0'; circ(g, 2.4, -17.8, 1.3); g.restore();
      // Kugel
      g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.lineWidth = 1.4;
      const sg = g.createRadialGradient(-3.5, -4, 1, 0, 0, 11); sg.addColorStop(0, '#6a6a74'); sg.addColorStop(0.55, '#2e2e36'); sg.addColorStop(1, '#141418'); fs(g, sg, OL);
      // Bänder
      g.save(); g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.clip();
      g.strokeStyle = OL; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, 10, 3.2, 0, 0, TAU); g.stroke();
      g.strokeStyle = metal; g.lineWidth = 1.8; g.beginPath(); g.ellipse(0, 0, 10, 3.2, 0, 0, Math.PI); g.stroke();
      g.restore();
      for (const x of [-6, 0, 6]) rivet(x, x === 0 ? 3.2 : 2.6, 0.75, ML);
      // Runensiegel
      g.save(); if (rar >= 2) { g.shadowColor = elemCol || gemCol; g.shadowBlur = 3; }
      g.strokeStyle = elemCol || (rar >= 2 ? gemCol : '#c94a2a'); g.lineWidth = 0.9; drawRune(g, 5, 0, -4.2, 0.45); g.restore();
      // Kappe
      rr(g, -3.4, -12, 6.8, 3.6, 1); g.lineWidth = 1; fs(g, mg(-3, -12, 3, -8), OL);
      g.fillStyle = 'rgba(255,255,255,.4)'; ell(g, -4, -5, 2.6, 1.6);
      break;
    }
    case 'firestaff': case 'froststaff': case 'stormstaff': {
      const col = WTYPES[type].col;
      haft(16, -6, 2.8, 7);
      // geschnitzte Spirale am Stab
      g.strokeStyle = 'rgba(30,14,4,.55)'; g.lineWidth = 0.6; for (let y = -4; y < 6; y += 2.4) ln(g, -1.5, y, 1.5, y - 1.2);
      // Klauen-Fassung
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6; g.drawImage(glowSpr(col), -12, -25, 24, 24); g.restore();
      for (const s of [-1, 1]) {
        const claw = () => { g.beginPath(); g.moveTo(s * 1.5, -5.5); g.quadraticCurveTo(s * 8.5, -9, s * 6.5, -16); g.quadraticCurveTo(s * 5.8, -19.5, s * 2.6, -20.5); };
        claw(); g.strokeStyle = OL; g.lineWidth = 3.4; g.stroke(); claw(); g.strokeStyle = mg(0, -20, 0, -5); g.lineWidth = 2; g.stroke();
        g.beginPath(); g.arc(s * 2.6, -20.5, 1, 0, TAU); g.lineWidth = 0.6; fs(g, ML, OL);
      }
      rr(g, -3, -7.2, 6, 2.6, 1); g.lineWidth = 0.8; fs(g, lg(0, -7, 0, -4.6, [wShade(gold, 30), gold2]), OL);
      if (type === 'froststaff') {
        crystalSpike(g, -3.2, -8.5, wShade(col, -20), 9, -0.45); crystalSpike(g, 3.2, -8.5, wShade(col, -20), 9, 0.45);
        crystalSpike(g, 0, -7.5, col, 14.5, 0);
        g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, -24); g.lineTo(0.7, -21.6); g.lineTo(0, -19.2); g.lineTo(-0.7, -21.6); g.fill();
      } else {
        const og = g.createRadialGradient(-1.6, -15, 0.4, 0, -13, 5.8); og.addColorStop(0, '#ffffff'); og.addColorStop(0.45, wShade(col, 40)); og.addColorStop(1, wShade(col, -40));
        g.beginPath(); g.arc(0, -13, 5.4, 0, TAU); g.lineWidth = 1; fs(g, og, OL);
        if (type === 'stormstaff') {
          g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.beginPath(); g.moveTo(-2.6, -16.6); g.lineTo(0.6, -13.8); g.lineTo(-1, -12.4); g.lineTo(2.6, -9.6); g.stroke();
          g.strokeStyle = 'rgba(255,255,180,.75)'; g.lineWidth = 0.6; g.beginPath(); g.arc(0, -13, 7.2, -0.6, 0.5); g.stroke(); g.beginPath(); g.arc(0, -13, 7.2, 2.5, 3.5); g.stroke();
        } else {
          // Flammenzungen im Kern
          g.fillStyle = '#fff2b0'; g.beginPath(); g.moveTo(0, -17); g.quadraticCurveTo(2.6, -13.5, 0.4, -10.4); g.quadraticCurveTo(-2.4, -12.5, 0, -17); g.fill();
          g.fillStyle = 'rgba(255,90,20,.85)'; g.beginPath(); g.moveTo(-2.4, -15.6); g.quadraticCurveTo(-3.4, -12.6, -1.6, -10.8); g.quadraticCurveTo(-1, -13, -2.4, -15.6); g.fill();
        }
        g.fillStyle = 'rgba(255,255,255,.9)'; ell(g, -2, -15.4, 1.3, 0.9);
      }
      if (rar >= 1) gem(0, 4, 1.3);
      glowRune(0, 9, 2, 0.32);
      break;
    }
    case 'grimoire': {
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(glowSpr('#c27bff'), -16, -18, 32, 32); g.restore();
      // Seiten (Schnitt)
      rr(g, -9, -12.4, 19.5, 23.5, 2); g.lineWidth = 1; fs(g, '#f4ead0', OL);
      g.strokeStyle = 'rgba(120,90,50,.5)'; g.lineWidth = 0.4; for (let y = -10.5; y < 10; y += 1.6) ln(g, 8.4, y, 10.2, y);
      // Einband
      rr(g, -10.5, -13.5, 19, 24, 2.4); g.lineWidth = 1.4; fs(g, lg(-10, -13, 9, 11, ['#7a4aa0', '#4a2a6a', '#2a1440']), OL);
      // Rücken mit Bünden
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-10.5, -13.5, 3, 24);
      g.strokeStyle = OL; g.lineWidth = 0.7; for (const y of [-8, -1, 6]) ln(g, -10.5, y, -7.5, y);
      // Ecken
      for (const [cx, cy, sx, sy] of [[-10.5, -13.5, 1, 1], [8.5, -13.5, -1, 1], [-10.5, 10.5, 1, -1], [8.5, 10.5, -1, -1]]) {
        g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + sx * 5, cy); g.lineTo(cx, cy + sy * 5); g.closePath(); g.lineWidth = 0.8; fs(g, mg(cx, cy, cx + sx * 5, cy + sy * 5), OL);
      }
      // Schließe
      rr(g, 6.6, -3.4, 5, 4.4, 1); g.lineWidth = 0.8; fs(g, lg(0, -3.4, 0, 1, [wShade(gold, 30), gold2]), OL); rivet(9, -1.2, 0.7, ML);
      // Runenkreis
      g.save(); g.shadowColor = rar >= 2 ? (elemCol || '#e0b0ff') : 'transparent'; g.shadowBlur = rar >= 2 ? 4 : 0;
      g.strokeStyle = '#e8c4ff'; g.lineWidth = 1; g.beginPath(); g.arc(-0.5, -1.5, 5.4, 0, TAU); g.stroke();
      g.beginPath(); for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * TAU / 3; g.lineTo(-0.5 + Math.cos(a) * 5.4, -1.5 + Math.sin(a) * 5.4); } g.closePath(); g.stroke();
      g.restore();
      if (rar >= 1) gem(-0.5, -1.5, 1.6); else { g.fillStyle = '#e8c4ff'; circ(g, -0.5, -1.5, 1); }
      break;
    }
  }
  // Mythisch: kleiner Glanzstern
  if (rar >= 4) { g.save(); g.translate(7, -15); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, -3); g.lineTo(0.6, -0.6); g.lineTo(3, 0); g.lineTo(0.6, 0.6); g.lineTo(0, 3); g.lineTo(-0.6, 0.6); g.lineTo(-3, 0); g.lineTo(-0.6, -0.6); g.closePath(); g.fill(); g.restore(); }
}
/* gezeichnete Waffen werden zwischengespeichert – die Detailgrafik kostet so im Kampf nichts */
const W_BASE_CACHE = {}; let W_BASE_N = 0;
function drawWeaponShape(g, type, metal, elemCol) {
  if (!WTYPES[type] || WTYPES[type].base) { drawWeaponRaw(g, type, metal, elemCol); return; }
  const key = type + '|' + metal + '|' + (elemCol || '');
  let c = W_BASE_CACHE[key];
  if (!c) {
    if (W_BASE_N > 140) { for (const k in W_BASE_CACHE) delete W_BASE_CACHE[k]; W_BASE_N = 0; }
    c = W_BASE_CACHE[key] = document.createElement('canvas'); c.width = c.height = 280; W_BASE_N++;
    const x = c.getContext('2d'); x.scale(3.5, 3.5); x.translate(40, 40);
    drawWeaponRaw(x, type, metal, elemCol);
  }
  g.drawImage(c, -40, -40, 80, 80);
}

/* ---------------- Zwerg ---------------- */
function drawDwarf(g, x, y, face, sc, o, st) {
  if (o && o.fem && typeof femDraw === 'function' && femDraw(g, x, y, face, sc, o, st)) return; // v6.3: Zwerginnen im Svea-Stil
  st = st || {};
  const t = st.t || 0, mv = !!st.moving, walk = mv ? Math.sin(t * 14) : 0;
  g.save(); g.translate(x, y); g.scale(face * sc, sc);
  g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 1.3;
  g.fillStyle = 'rgba(0,0,0,.38)'; ell(g, 0, 16, 15, 5);
  const bob = mv ? -Math.abs(walk) * 1.3 : Math.sin(t * 2.5) * 0.5;
  // Umhang
  if (o.cape) {
    const w = Math.sin(t * 5) * 1.6 + (mv ? 2.5 : 0);
    g.beginPath(); g.moveTo(-8, -5 + bob); g.lineTo(5, -5 + bob); g.quadraticCurveTo(3, 6, 1, 14);
    g.quadraticCurveTo(-6, 16 + w * 0.4, -15 - w, 12 + w * 0.6); g.quadraticCurveTo(-15, 3, -8, -5 + bob); g.closePath();
    fs(g, o.cape, OL);
    g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.moveTo(-6, -2 + bob); g.quadraticCurveTo(-10, 6, -12 - w, 11 + w * 0.5); g.lineTo(-8, 12); g.quadraticCurveTo(-6, 4, -6, -2 + bob); g.fill();
    if (o.capeTrim) { g.strokeStyle = o.capeTrim; g.lineWidth = 2.2; g.beginPath(); g.moveTo(1, 14); g.quadraticCurveTo(-6, 16 + w * 0.4, -15 - w, 12 + w * 0.6); g.stroke(); g.lineWidth = 1.3; }
  }
  // Stiefel
  const l1 = walk > 0 ? -walk * 2.2 : 0, l2 = walk < 0 ? walk * 2.2 : 0;
  for (const [bx, ly] of [[-10, l1], [2, l2]]) {
    rr(g, bx, 8 + ly, 8.5, 8, 2.5); fs(g, o.boots, OL);
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(bx + 0.6, 14 + ly, 7.3, 1.8);
    g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(bx + 1.5, 9.5 + ly, 3, 1.5);
    if (o.cuff) { rr(g, bx - 0.6, 7.5 + ly, 9.7, 3, 1.2); fs(g, o.cuff, OL); }
  }
  g.translate(0, bob);
  // hinterer Arm
  g.beginPath(); g.ellipse(-11, 1 + walk * 1.5, 4.6, 5.6, 0, 0, TAU); fs(g, o.body2, OL);
  g.beginPath(); g.arc(-12, 5.5 + walk * 1.5, 2.8, 0, TAU); fs(g, o.skin, OL);
  // Körper
  const gr = g.createLinearGradient(0, -9, 0, 13); gr.addColorStop(0, o.body); gr.addColorStop(1, o.body2);
  g.beginPath(); g.ellipse(0, 2, 13, 11.5, 0, 0, TAU); fs(g, gr, OL);
  bodyDetail(g, o, t);
  // Gürtel
  rr(g, -12.5, 4, 25, 4.6, 1); fs(g, o.trim, OL);
  rr(g, -3.2, 3.2, 6.4, 6.2, 1); fs(g, o.id === 'king' ? '#ffe58a' : '#e6c04a', OL);
  g.fillStyle = o.trim; g.fillRect(-1.2, 5.3, 2.4, 2.1);
  rr(g, -11.5, 7.5, 5.5, 5, 1.5); fs(g, '#6b4a2b', OL);
  // Schulterpanzer
  if (o.pauldron) {
    for (const sx of [-9.5, 9.5]) {
      g.beginPath(); g.ellipse(sx, -3, 6, 4.8, 0, 0, TAU); fs(g, o.pauldron, OL);
      g.fillStyle = 'rgba(255,255,255,.35)'; ell(g, sx - 1.5, -4.6, 3, 1.4);
      g.fillStyle = 'rgba(0,0,0,.25)'; circ(g, sx - 2.5, -1.5, 0.8); circ(g, sx + 2.5, -1.5, 0.8);
      if (o.id === 'crystal') crystalSpike(g, sx, -6, o.glow, 6, sx < 0 ? -0.35 : 0.35);
      if (o.id === 'magma') { g.beginPath(); g.moveTo(sx - 2.5, -6); g.lineTo(sx + (sx < 0 ? -3 : 3), -12); g.lineTo(sx + 2.5, -6); g.closePath(); g.lineWidth = 1; fs(g, '#1a1314', OL); g.lineWidth = 1.3; }
      if (o.id === 'king') { g.fillStyle = '#d03a3a'; circ(g, sx, -3, 1.5); }
    }
  }
  // Kopf
  g.beginPath(); g.arc(0, -10, 10, 0, TAU); fs(g, o.skin, OL);
  g.fillStyle = 'rgba(255,255,255,.18)'; ell(g, -3, -15, 4, 2);
  // Augen
  if (o.helmet !== 'hood') {
    if (o.id === 'magma') {
      g.fillStyle = o.glow; ell(g, -3, -11, 2.2, 1.6); ell(g, 5, -11, 2.2, 1.6);
      g.fillStyle = '#fff3b0'; circ(g, -3, -11, 0.8); circ(g, 5, -11, 0.8);
    } else {
      g.fillStyle = '#fff'; ell(g, -3, -11, 1.9, 2.1); ell(g, 5, -11, 1.9, 2.1);
      g.fillStyle = '#1a1a1a'; circ(g, -2.4, -11, 1.15); circ(g, 5.6, -11, 1.15);
    }
    g.strokeStyle = o.beard2; g.lineWidth = 1.9; ln(g, -5.8, -14.2, -1, -13.4); ln(g, 3, -13.4, 7.8, -14.4); g.lineWidth = 1.3;
  }
  g.fillStyle = '#e09a72'; circ(g, 1.8, -7.6, 3.3); g.fillStyle = 'rgba(255,255,255,.3)'; circ(g, 1, -8.6, 1.1);
  drawBeard(g, o, t);
  drawHelmet(g, o, t);
  // vorderer Arm + Waffe
  g.save(); g.translate(9, -1); g.rotate(st.throwing > 0 ? -1.5 : 0.25 + walk * 0.25);
  if (!(st.throwing > 0) && st.weapon) { g.save(); g.translate(7, 2); g.rotate(-0.1); g.scale(0.8, 0.8); drawWeaponShape(g, st.weapon, st.metal || '#cfd6dc', st.elem ? ELEM[st.elem].col : null); g.restore(); }
  g.beginPath(); g.ellipse(3, 0, 5, 4.3, 0, 0, TAU); g.lineWidth = 1.3; fs(g, o.body2, OL);
  g.beginPath(); g.arc(7, 1, 3, 0, TAU); fs(g, o.skin, OL);
  g.restore();
  g.restore();
}

function bodyDetail(g, o, t) {
  g.save(); g.beginPath(); g.ellipse(0, 2, 12.4, 10.9, 0, 0, TAU); g.clip();
  switch (o.detail) {
    case 'miner':
      g.strokeStyle = '#5a3a1f'; g.lineWidth = 2.2; ln(g, -6, -10, -5, 5); ln(g, 6, -10, 5, 5);
      g.fillStyle = '#e6c04a'; circ(g, -5.5, -2, 1); circ(g, 5.5, -2, 1);
      rr(g, 1.5, -5, 4, 4, 0.8); g.lineWidth = 0.8; fs(g, '#245a92', OL);
      break;
    case 'rune': {
      g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 0.8;
      for (let yy = -6; yy < 13; yy += 2.6) for (let xx = -12 + ((yy * 10) % 2); xx < 13; xx += 2.8) { g.beginPath(); g.arc(xx, yy, 1.3, 0, Math.PI); g.stroke(); }
      rr(g, -6.5, -8, 13, 10, 3); g.lineWidth = 1.2; fs(g, '#bcc6cf', OL);
      g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-5, -7, 10, 1.6);
      g.strokeStyle = o.glow; g.globalAlpha = pulse(t, 3); g.lineWidth = 1.4;
      ln(g, 0, -6.5, 0, 0.5); ln(g, 0, -5, 3, -3); ln(g, 0, -2.5, -3, -0.5); g.globalAlpha = 1;
      break;
    }
    case 'shadow':
      g.strokeStyle = '#5a3a22'; g.lineWidth = 2.4; ln(g, -10, -7, 9, 7); ln(g, 10, -7, -9, 7);
      g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 0.8; for (let i = -10; i < 12; i += 4) ln(g, i, -10, i + 2, 12);
      g.fillStyle = o.glow; g.globalAlpha = pulse(t, 5, 0.4); circ(g, 0, 0, 2); circ(g, -6, -4.5, 1); circ(g, 6, -4.5, 1); g.globalAlpha = 1;
      g.fillStyle = '#9a8a7a'; g.fillRect(-1.5, -1.5, 3, 3);
      break;
    case 'crystal':
      rr(g, -7.5, -8, 15, 11, 3); g.lineWidth = 1.2; fs(g, '#5e88ad', OL);
      g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-6, -7, 12, 1.6);
      g.save(); g.translate(0, -2.5); g.globalAlpha = pulse(t, 3, 0.7);
      g.beginPath(); g.moveTo(0, -4); g.lineTo(3, 0); g.lineTo(0, 4); g.lineTo(-3, 0); g.closePath(); g.lineWidth = 0.8; fs(g, o.glow, OL);
      g.fillStyle = '#fff'; circ(g, -0.8, -1.2, 0.9); g.restore();
      break;
    case 'magma':
      g.fillStyle = 'rgba(255,255,255,.07)'; rr(g, -9, -8, 8, 9, 2); g.fill(); rr(g, 1, -8, 8, 9, 2); g.fill();
      g.strokeStyle = o.glow; g.lineWidth = 1.5; g.globalAlpha = pulse(t, 4, 0.5);
      g.beginPath(); g.moveTo(-9, -5); g.lineTo(-4, -1); g.lineTo(-6, 4); g.lineTo(-2, 9); g.stroke();
      g.beginPath(); g.moveTo(6, -7); g.lineTo(3, -1); g.lineTo(8, 3); g.stroke(); g.globalAlpha = 1;
      break;
    case 'king':
      g.strokeStyle = '#9a6e14'; g.lineWidth = 0.9;
      g.beginPath(); g.arc(0, 2, 7, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.beginPath(); g.arc(0, 4, 9.5, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.35)'; ell(g, -4, -5, 4, 2);
      g.beginPath(); g.arc(0, -2, 2.4, 0, TAU); g.lineWidth = 0.8; fs(g, '#d03a3a', OL); g.fillStyle = '#fff'; circ(g, -0.7, -2.7, 0.7);
      g.fillStyle = o.capeTrim; ell(g, 0, -8.5, 12, 3.4);
      g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = -9; i <= 9; i += 3) circ(g, i, -8 + (i % 2), 0.7);
      break;
  }
  g.restore();
}

function beardPath(g, len, wide) {
  const w = 10 * wide;
  g.beginPath(); g.moveTo(-w, -10); g.quadraticCurveTo(-w - 1, 4, -4 * wide, len - 4); g.lineTo(0, len); g.lineTo(4 * wide, len - 4);
  g.quadraticCurveTo(w + 1, 4, w, -10); g.quadraticCurveTo(0, -3, -w, -10); g.closePath();
}
function drawBeard(g, o, t) {
  const gr = g.createLinearGradient(0, -10, 0, 18); gr.addColorStop(0, o.beard); gr.addColorStop(1, o.beard2);
  g.lineWidth = 1.2;
  switch (o.beardStyle) {
    case 'braided':
      beardPath(g, 9, 1); fs(g, gr, OL);
      for (const sx of [-3.8, 3.8]) {
        for (let yy = 6; yy < 18; yy += 3.4) { g.beginPath(); g.ellipse(sx, yy, 2.5, 2.1, 0, 0, TAU); fs(g, o.beard, OL); }
        rr(g, sx - 2.2, 15.5, 4.4, 2.4, 0.8); g.lineWidth = 0.9; fs(g, o.ring || '#c9a24a', OL); g.lineWidth = 1.2;
      }
      break;
    case 'forked':
      g.beginPath(); g.moveTo(-10, -10); g.quadraticCurveTo(-11, 4, -6, 10); g.lineTo(-4.5, 18); g.lineTo(-1, 9); g.lineTo(1, 9); g.lineTo(4.5, 18); g.lineTo(6, 10);
      g.quadraticCurveTo(11, 4, 10, -10); g.quadraticCurveTo(0, -3, -10, -10); g.closePath(); fs(g, gr, OL);
      break;
    case 'long':
      beardPath(g, 20, 1.08); fs(g, gr, OL);
      break;
    case 'flame': {
      g.save(); g.globalAlpha = 0.35; g.fillStyle = '#ff6a1a'; ell(g, 0, 4, 13, 14); g.restore();
      const f = k => Math.sin(t * 18 + k) * 1.6;
      const fg = g.createLinearGradient(0, -8, 0, 20); fg.addColorStop(0, '#fff0a0'); fg.addColorStop(0.35, '#ffb02a'); fg.addColorStop(1, '#d03a10');
      g.beginPath(); g.moveTo(-10, -10); g.quadraticCurveTo(-12, 2, -9 + f(1), 9); g.lineTo(-6 + f(2), 15 + f(3)); g.lineTo(-3, 11); g.lineTo(0 + f(4), 20 + f(5));
      g.lineTo(3, 11); g.lineTo(6 + f(6), 16 + f(7)); g.lineTo(9 + f(8), 8); g.quadraticCurveTo(12, 2, 10, -10); g.quadraticCurveTo(0, -3, -10, -10); g.closePath();
      fs(g, fg, '#5a1a08');
      break;
    }
    default:
      beardPath(g, 14, 1); fs(g, gr, OL);
  }
  if (o.beardStyle !== 'flame') {
    g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 1; ln(g, -4, -2, -3, 8); ln(g, 0, -1, 0, 10); ln(g, 4, -2, 3, 8);
  }
  g.lineWidth = 0.9;
  g.beginPath(); g.ellipse(-3, -5, 5, 2.3, -0.15, 0, TAU); fs(g, o.beard2, OL);
  g.beginPath(); g.ellipse(4.5, -5, 5, 2.3, 0.15, 0, TAU); fs(g, o.beard2, OL);
  g.lineWidth = 1.3;
}
function drawHelmet(g, o, t) {
  g.lineWidth = 1.3;
  const dome = (col) => {
    const gr = g.createLinearGradient(0, -25, 0, -13); gr.addColorStop(0, shade(col, 35)); gr.addColorStop(1, shade(col, -25));
    g.beginPath(); g.arc(0, -14, 11, Math.PI, 0); g.closePath(); fs(g, gr, OL);
    g.fillStyle = 'rgba(255,255,255,.35)'; ell(g, -4, -20, 3.5, 1.8);
  };
  switch (o.helmet) {
    case 'miner':
      dome(o.helm);
      rr(g, -12.5, -15.5, 25, 3.6, 1.5); fs(g, shade(o.helm, -30), OL);
      rr(g, 1.5, -23, 5, 4, 1); fs(g, '#5a4a3a', OL);
      g.beginPath(); g.arc(4, -21, 3.4, 0, TAU); fs(g, '#fff6b0', OL); g.fillStyle = '#fff'; circ(g, 4.8, -21.8, 1.2);
      break;
    case 'horned':
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(s * 8.5, -17); g.quadraticCurveTo(s * 20, -17, s * 18, -30); g.quadraticCurveTo(s * 15, -21, s * 8, -21.5); g.closePath(); fs(g, '#efe6d0', OL);
        g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 0.8; ln(g, s * 12, -18, s * 12.5, -21); ln(g, s * 15, -19, s * 15.5, -23); g.lineWidth = 1.3;
      }
      dome(o.helm);
      rr(g, -11.8, -16.5, 23.6, 3.2, 1); fs(g, shade(o.helm, -35), OL);
      g.fillStyle = '#e0c060'; for (let i = -8; i <= 8; i += 4) circ(g, i, -15, 0.9);
      rr(g, 0.8, -16, 2.6, 8, 1); fs(g, shade(o.helm, -10), OL);
      g.strokeStyle = o.glow; g.globalAlpha = pulse(t, 3); g.lineWidth = 1.2; ln(g, -3, -22, -3, -18); ln(g, -3, -20, -1, -19); g.globalAlpha = 1;
      break;
    case 'hood':
      g.beginPath(); g.moveTo(-11.5, -2); g.quadraticCurveTo(-14.5, -18, -6, -23); g.lineTo(-17, -29); g.lineTo(-2, -25);
      g.quadraticCurveTo(10.5, -25.5, 12.3, -12); g.lineTo(11.5, -2); g.quadraticCurveTo(10.5, -15, 0, -17); g.quadraticCurveTo(-9.5, -15.5, -11.5, -2); g.closePath();
      fs(g, o.helm, OL);
      g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.moveTo(-6, -22); g.quadraticCurveTo(4, -25, 10, -16); g.quadraticCurveTo(3, -21, -6, -22); g.fill();
      g.fillStyle = '#2a201a'; g.fillRect(-10, -13.2, 20, 3);
      for (const ex of [-3, 5]) {
        g.beginPath(); g.arc(ex, -11.6, 3.3, 0, TAU); fs(g, '#7a6a5a', OL);
        const lg = g.createRadialGradient(ex - 0.8, -12.4, 0.3, ex, -11.6, 2.6); lg.addColorStop(0, '#fff3c0'); lg.addColorStop(1, o.glow);
        g.globalAlpha = pulse(t, 3, 0.75); g.beginPath(); g.arc(ex, -11.6, 2.4, 0, TAU); g.fillStyle = lg; g.fill(); g.globalAlpha = 1;
      }
      break;
    case 'crystal':
      g.save(); g.globalAlpha = 0.3 * pulse(t, 2); g.fillStyle = o.glow; circ(g, 0, -26, 9); g.restore();
      crystalSpike(g, -6, -22, o.glow, 7, -0.45); crystalSpike(g, 6, -22, o.glow, 7, 0.45); crystalSpike(g, 0, -23, o.glow, 11, 0);
      dome(o.helm);
      rr(g, -12, -16, 24, 3.4, 1); fs(g, '#7a8a9a', OL);
      g.fillStyle = o.glow; circ(g, 0, -14.3, 1.3);
      break;
    case 'obsidian':
      for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 4.3 - 2, -23 + Math.abs(i) * 1.6); g.lineTo(i * 4.8, -30 + Math.abs(i) * 2.5); g.lineTo(i * 4.3 + 2, -23 + Math.abs(i) * 1.6); g.closePath(); g.lineWidth = 1; fs(g, '#1a1314', OL); }
      dome(o.helm);
      g.strokeStyle = o.glow; g.lineWidth = 1.3; g.globalAlpha = pulse(t, 4, 0.45);
      g.beginPath(); g.moveTo(-8, -17); g.lineTo(-4, -21); g.lineTo(-1, -18); g.lineTo(3, -22); g.stroke(); g.globalAlpha = 1;
      rr(g, -12, -16, 24, 3.4, 1); g.lineWidth = 1.3; fs(g, '#151011', OL);
      break;
    case 'pelt': {
      const fur = o.helm;
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 10, -17); g.quadraticCurveTo(s * 16, -6, s * 13, 3); g.lineTo(s * 9.5, -2); g.closePath(); fs(g, shade(fur, -22), OL); }
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(s * 3, -23); g.lineTo(s * 9, -33); g.lineTo(s * 11.5, -20); g.closePath(); fs(g, fur, OL);
        g.fillStyle = '#3a2a20'; g.beginPath(); g.moveTo(s * 5.5, -23); g.lineTo(s * 8.8, -29.5); g.lineTo(s * 10, -21.5); g.closePath(); g.fill();
      }
      const gr = g.createLinearGradient(0, -27, 0, -13); gr.addColorStop(0, shade(fur, 30)); gr.addColorStop(1, shade(fur, -25));
      g.beginPath(); g.arc(0, -14, 12, Math.PI, 0); g.closePath(); fs(g, gr, OL);
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 0.8; for (let i = -9; i <= 9; i += 3) ln(g, i, -24 + Math.abs(i) * 0.6, i + 1, -20 + Math.abs(i) * 0.3);
      g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, -19, 6, 3.4, 0, 0, TAU); fs(g, shade(fur, 18), OL);
      g.fillStyle = '#1a1010'; ell(g, 0, -21, 1.8, 1.2);
      g.fillStyle = '#fff'; for (const tx of [-4.5, -1.6, 1.6, 4.5]) { g.beginPath(); g.moveTo(tx - 1.1, -15.8); g.lineTo(tx, -13.2); g.lineTo(tx + 1.1, -15.8); g.closePath(); g.fill(); }
      g.fillStyle = o.glow; g.globalAlpha = pulse(t, 3); circ(g, -5.5, -22.5, 1.3); circ(g, 5.5, -22.5, 1.3); g.globalAlpha = 1;
      break;
    }
    case 'winged':
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(s * 9, -18); g.quadraticCurveTo(s * 16, -24, s * 22, -34); g.quadraticCurveTo(s * 20, -28, s * 18, -27);
        g.quadraticCurveTo(s * 19, -24, s * 16, -23); g.quadraticCurveTo(s * 16, -20.5, s * 11, -17); g.closePath(); fs(g, '#f4f0e6', OL);
        g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 0.7; ln(g, s * 11, -19, s * 18, -28); ln(g, s * 11, -18, s * 16, -23); g.lineWidth = 1.3;
      }
      dome(o.helm);
      rr(g, -12, -16.5, 24, 3.4, 1); fs(g, o.ring || '#e0c060', OL);
      rr(g, -1.3, -17, 2.6, 8, 1); fs(g, shade(o.helm, -10), OL);
      g.fillStyle = o.glow; g.globalAlpha = pulse(t, 3); circ(g, 0, -21.5, 1.9); g.globalAlpha = 1;
      break;
    case 'crown': {
      g.fillStyle = o.beard; ell(g, -9.5, -12, 2.8, 4); ell(g, 9.5, -12, 2.8, 4);
      g.beginPath(); g.moveTo(-10, -17); g.lineTo(-11, -27); g.lineTo(-5.5, -21.5); g.lineTo(0, -30); g.lineTo(5.5, -21.5); g.lineTo(11, -27); g.lineTo(10, -17); g.closePath();
      const cg = g.createLinearGradient(0, -30, 0, -17); cg.addColorStop(0, '#fff0a0'); cg.addColorStop(1, '#c9921a'); fs(g, cg, OL);
      rr(g, -10.5, -19, 21, 4, 1); fs(g, '#e0a82a', OL);
      g.fillStyle = '#d03a3a'; circ(g, 0, -17, 1.5); g.fillStyle = '#3a8ad0'; circ(g, -6, -17, 1.2); g.fillStyle = '#3ad08a'; circ(g, 6, -17, 1.2);
      g.fillStyle = '#fff6c0'; circ(g, -11, -27.5, 1.3); circ(g, 0, -30.5, 1.5); circ(g, 11, -27.5, 1.3);
      break;
    }
    case 'antler': {
      g.strokeStyle = OL; g.lineCap = 'round';
      for (const s of [-1, 1]) for (const [lw, c] of [[4.2, OL], [2.4, '#c8a878']]) {
        g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(s * 7, -20); g.quadraticCurveTo(s * 14, -26, s * 15, -36); g.moveTo(s * 11.5, -26); g.lineTo(s * 19, -29); g.moveTo(s * 13.5, -31); g.lineTo(s * 9.5, -36); g.stroke();
      }
      g.lineWidth = 1.3;
      for (const [x, y] of [[-15, -36], [15, -36], [-19, -29], [19, -29], [-9.5, -36], [9.5, -36]]) { g.save(); g.translate(x, y); g.rotate(x * 0.05); g.beginPath(); g.ellipse(0, -1.5, 2, 3.2, 0, 0, TAU); fs(g, '#6ac83a', OL); g.restore(); }
      dome(o.helm);
      rr(g, -12, -16.5, 24, 3.4, 1); fs(g, '#4a8a2a', OL);
      g.fillStyle = o.glow; g.globalAlpha = pulse(t, 3); circ(g, 0, -20.5, 2); g.globalAlpha = 1;
      break;
    }
    case 'star': {
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,122,224,${0.25 * pulse(t, 2)})`; circ(g, 0, -24, 14); g.restore();
      dome(o.helm);
      g.fillStyle = '#fff'; for (const [x, y, r] of [[-6, -19, 0.9], [-2, -22, 0.6], [4, -20, 0.8], [7, -16, 0.5], [-8, -15.5, 0.5], [1, -17, 0.5]]) { g.globalAlpha = 0.5 + 0.5 * Math.sin(t * 4 + x); circ(g, x, y, r); } g.globalAlpha = 1;
      g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.6 : 6.5; g.lineTo(Math.cos(a) * r, -31 + Math.sin(a) * r); } g.closePath(); g.lineWidth = 1.2; fs(g, '#ffe8fa', OL);
      rr(g, -12, -16.5, 24, 3.4, 1); fs(g, '#ff7ae0', OL);
      break;
    }
  }
}

/* ---------------- Truhen ---------------- */
const CHEST_STYLE = [
  { body: '#9a6234', body2: '#5a3418', band: '#4a4a4a', trim: '#9a9a9a', lock: '#c9a24a', glow: '255,200,120' },
  { body: '#6f7c8a', body2: '#3a4450', band: '#c9d3dc', trim: '#ffffff', lock: '#5fb0ff', glow: '95,176,255' },
  { body: '#e2b23a', body2: '#94680f', band: '#7a3a9a', trim: '#fff0a0', lock: '#9a6bff', glow: '154,107,255' },
  { body: '#3a2a5a', body2: '#160c28', band: '#ffc23a', trim: '#ffe08a', lock: '#ff8a3a', glow: '255,194,58' },
];
CHEST_STYLE[11] = { body: '#b0683a', body2: '#6a3418', band: '#3a3a3a', trim: '#ffb070', lock: '#e0904a', glow: '255,150,80', emblem: 0 };
CHEST_STYLE[12] = { body: '#4a6a9a', body2: '#1a2a4a', band: '#bff4ff', trim: '#ffffff', lock: '#7fe9ff', glow: '127,233,255', emblem: 1, spikes: '#7fe9ff' };
CHEST_STYLE[13] = { body: '#3a2622', body2: '#120808', band: '#ff6a1a', trim: '#ffb347', lock: '#ff8a3a', glow: '255,110,30', emblem: 2, spikes: '#1e1618' };
CHEST_STYLE[14] = { body: '#5a4a40', body2: '#2a201a', band: '#ffcf6b', trim: '#fff0b0', lock: '#ffcf6b', glow: '255,200,100', emblem: 3 };
CHEST_STYLE[15] = { body: '#cfe4f2', body2: '#7a9ab0', band: '#4a6a8a', trim: '#ffffff', lock: '#9be7ff', glow: '180,235,255', emblem: 4, spikes: '#e8f6ff' };
CHEST_STYLE[16] = { body: '#5a4028', body2: '#2a1a0c', band: '#6ab83a', trim: '#c8ff8a', lock: '#b6ff7a', glow: '170,255,110', emblem: 5, leaves: true };
CHEST_STYLE[18] = { body: '#8a94a4', body2: '#3a4250', band: '#e8eef4', trim: '#ffffff', lock: '#cfe0ff', glow: '207,224,255', emblem: 3, spikes: '#e8f6ff' };
CHEST_STYLE[19] = { body: '#2a1a16', body2: '#0a0404', band: '#ff4a1a', trim: '#ffcf6b', lock: '#ff6a1a', glow: '255,90,30', emblem: 2, spikes: '#2a1a16' };
CHEST_STYLE[20] = { body: '#3a3a58', body2: '#14142a', band: '#7af0e0', trim: '#c27bff', lock: '#7af0e0', glow: '122,240,224', emblem: 5 };
CHEST_STYLE[21] = { body: '#f4f0e6', body2: '#a8a090', band: '#ffd86a', trim: '#ffffff', lock: '#7fd0ff', glow: '255,233,160', emblem: 1, rainbow: true };
CHEST_STYLE[22] = { body: '#3a1e1e', body2: '#120606', band: '#7a7a82', trim: '#ff5a3a', lock: '#ff5a3a', glow: '255,90,58', emblem: 4, skull: true, spikes: '#1a1010' };
CHEST_STYLE[17] = { body: '#26222e', body2: '#0c0a10', band: '#6affc0', trim: '#c8ffe8', lock: '#6affc0', glow: '100,255,190', emblem: 0, skull: true };
CHEST_STYLE[4] = { body: '#2a8a80', body2: '#124a48', band: '#ffd86a', trim: '#fff4c0', lock: '#ffe07a', glow: '120,240,220', sun: true };
CHEST_STYLE[5] = { body: '#c86a2a', body2: '#6a2a10', band: '#fff0c0', trim: '#ffffff', lock: '#ffd84a', glow: '255,190,90', sun: true, spikes: '#ffe8a0' };
function drawChest(g, tier, x, y, s, open, t) {
  const c = CHEST_STYLE[tier] || CHEST_STYLE[0]; t = t || 0;
  const k = open === true ? 1 : open ? Math.max(0, Math.min(1, +open)) : 0;
  const metal = tier === 1 || tier === 18 || tier === 15 || tier === 21;
  const gems = tier >= 10 ? 3 : tier === 5 ? 3 : tier === 4 ? 2 : tier;
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 1.5;
  g.save(); g.globalCompositeOperation = 'lighter';
  const gl = g.createRadialGradient(0, -4, 2, 0, -4, 30 + k * 22);
  gl.addColorStop(0, `rgba(${c.glow},${0.3 + k * 0.45 + Math.sin(t * 4) * 0.1})`); gl.addColorStop(1, `rgba(${c.glow},0)`);
  g.fillStyle = gl; g.fillRect(-55, -60, 110, 110); g.restore();
  g.fillStyle = 'rgba(0,0,0,.38)'; ell(g, 0, 16, 23, 5);
  if (k > 0) {
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.24 + Math.sin(t * 2 + i) * 0.04;
      g.fillStyle = `rgba(${c.glow},${0.22 * k})`; g.beginPath(); g.moveTo(0, -6);
      g.lineTo(Math.cos(a - 0.06) * 75, -6 + Math.sin(a - 0.06) * 75); g.lineTo(Math.cos(a + 0.06) * 75, -6 + Math.sin(a + 0.06) * 75); g.closePath(); g.fill();
    }
    g.restore();
    const lh = 22 * k;
    g.beginPath(); g.moveTo(-18, -6); g.lineTo(-19.5, -6 - lh); g.lineTo(19.5, -6 - lh); g.lineTo(18, -6); g.closePath(); fs(g, shade(c.body, -38), OL);
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 0.8; for (let i = 1; i < 3; i++) ln(g, -18.5, -6 - lh * i / 3, 18.5, -6 - lh * i / 3);
    g.fillStyle = shade(c.band, -30); g.fillRect(-14, -6 - lh, 5, lh); g.fillRect(9, -6 - lh, 5, lh);
    g.fillStyle = c.band; g.fillRect(-19.5, -8 - lh, 39, 2.5);
    g.lineWidth = 1.5;
    g.fillStyle = '#140a04'; ell(g, 0, -6, 16.5, 4.2);
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(${c.glow},${0.6 * k})`; ell(g, 0, -7, 13, 3); g.restore();
    g.lineWidth = 0.8;
    for (const [cx, cy] of [[-8, -7], [-2, -9.5], [5, -7.5], [2, -6], [-5, -6], [9, -6.5]]) { g.beginPath(); g.arc(cx, cy, 2.8, 0, TAU); fs(g, '#ffd34d', '#7a520a'); }
    g.save(); g.shadowColor = `rgb(${c.glow})`; g.shadowBlur = 8; g.beginPath(); g.moveTo(1, -15); g.lineTo(4, -11); g.lineTo(1, -7); g.lineTo(-2, -11); g.closePath(); fs(g, c.lock, OL); g.restore();
    g.lineWidth = 1.5;
  }
  // Korpus
  const gr = g.createLinearGradient(0, -6, 0, 15); gr.addColorStop(0, c.body); gr.addColorStop(1, c.body2);
  rr(g, -18, -6, 36, 21, 3); fs(g, gr, OL);
  g.save(); rr(g, -18, -6, 36, 21, 3); g.clip();
  if (metal) {
    g.fillStyle = 'rgba(255,255,255,.12)'; for (const x0 of [-16, -6, 3, 13]) g.fillRect(x0, -6, 1.4, 21);
  } else {
    g.strokeStyle = 'rgba(0,0,0,.32)'; g.lineWidth = 0.9; ln(g, -18, 1, 18, 1); ln(g, -18, 8, 18, 8);
    g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 0.6;
    for (const [x0, y0, w] of [[-8, -2.5, 6], [2, -3.5, 5], [-4, 4.5, 7], [4, 5, 4], [-7, 11.5, 5], [3, 11, 6]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + w / 2, y0 - 1.2, x0 + w, y0); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.22)'; ell(g, 5.5, 4.8, 1.2, 0.7);
  }
  g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(-18, -6, 36, 2);
  g.restore();
  g.lineWidth = 1.5;
  // Bänder
  g.fillStyle = c.band; g.fillRect(-14, -6, 5, 21); g.fillRect(9, -6, 5, 21);
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 0.8; g.strokeRect(-14, -6, 5, 21); g.strokeRect(9, -6, 5, 21);
  g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-13.5, -6, 1.2, 21); g.fillRect(9.5, -6, 1.2, 21);
  // Bodenleiste
  g.fillStyle = shade(c.band, -25); g.fillRect(-18, 11.5, 36, 3.5); g.strokeRect(-18, 11.5, 36, 3.5);
  // Eckbeschläge
  g.lineWidth = 1;
  for (const sx of [-1, 1]) {
    g.beginPath(); g.moveTo(sx * 18, 15); g.lineTo(sx * 18, 7); g.lineTo(sx * 13, 15); g.closePath(); fs(g, c.trim, OL);
    g.beginPath(); g.moveTo(sx * 18, -6); g.lineTo(sx * 18, -1); g.lineTo(sx * 14, -6); g.closePath(); fs(g, c.trim, OL);
  }
  g.fillStyle = shade(c.trim, -60);
  for (const [cx, cy] of [[-11.5, -2.5], [-11.5, 4], [-11.5, 9], [11.5, -2.5], [11.5, 4], [11.5, 9]]) { circ(g, cx, cy, 1.1); }
  g.fillStyle = 'rgba(255,255,255,.7)'; for (const [cx, cy] of [[-11.8, -2.8], [-11.8, 3.7], [-11.8, 8.7], [11.2, -2.8], [11.2, 3.7], [11.2, 8.7]]) circ(g, cx, cy, 0.4);
  // Edelsteine
  for (let i = 0; i < gems; i++) {
    const gx = (i - (gems - 1) / 2) * 6.5, col = tier >= 10 ? c.lock : RARITY[Math.min(4, Math.max(1, tier >= 4 ? tier - 2 : tier))].col;
    g.save(); g.shadowColor = col; g.shadowBlur = 5; g.beginPath(); g.moveTo(gx, 11); g.lineTo(gx + 2.2, 13.2); g.lineTo(gx, 15.4); g.lineTo(gx - 2.2, 13.2); g.closePath(); g.lineWidth = 0.8; fs(g, col, OL); g.restore();
    g.fillStyle = 'rgba(255,255,255,.8)'; circ(g, gx - 0.6, 12.4, 0.6);
  }
  g.lineWidth = 1.5;
  if (c.emblem !== undefined) {
    g.save(); g.shadowColor = `rgb(${c.glow})`; g.shadowBlur = 7; g.strokeStyle = c.trim; g.lineWidth = 1.3; g.lineCap = 'round';
    drawRune(g, c.emblem, 0, 6, 0.85); g.restore();
  }
  if (c.sun) { g.save(); g.shadowColor = `rgb(${c.glow})`; g.shadowBlur = 6; g.fillStyle = c.lock; circ(g, 0, 6.5, 3); g.strokeStyle = c.lock; g.lineWidth = 1; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ln(g, Math.cos(a) * 4.2, 6.5 + Math.sin(a) * 4.2, Math.cos(a) * 6, 6.5 + Math.sin(a) * 6); } g.restore(); }
  if (c.rainbow) { const cs = ['#ff5a5a', '#ffb03a', '#ffe95a', '#6ae06a', '#5ab0ff', '#b07aff']; cs.forEach((col, i) => { g.fillStyle = col; g.fillRect(-18 + i * 6, 9, 6, 2.2); }); }
  if (c.skull) { g.fillStyle = '#e8e4d8'; ell(g, -5.5, 3, 2.6, 2.4); ell(g, 5.5, 3, 2.6, 2.4); g.fillStyle = '#1a1a1a'; circ(g, -6, 2.8, 0.7); circ(g, 5, 2.8, 0.7); }
  if (tier === 3) { g.save(); g.shadowColor = '#ffc23a'; g.shadowBlur = 6; g.strokeStyle = '#ffc23a'; g.lineWidth = 1.2; ln(g, -6, 3, -2, 9); ln(g, -2, 9, 2, 3); ln(g, 2, 3, 6, 9); g.restore(); }
  if (!k) {
    g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(-18, -6); g.lineTo(-18, -12); g.quadraticCurveTo(0, -25, 18, -12); g.lineTo(18, -6); g.closePath();
    const lg = g.createLinearGradient(0, -21, 0, -6); lg.addColorStop(0, shade(c.body, 32)); lg.addColorStop(1, c.body);
    fs(g, lg, OL);
    g.save(); g.clip();
    if (!metal) { g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-18, -10); g.quadraticCurveTo(0, -20, 18, -10); g.stroke(); }
    g.fillStyle = c.band;
    g.beginPath(); g.moveTo(-14, -6); g.lineTo(-14, -16); g.lineTo(-9, -18); g.lineTo(-9, -6); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(14, -6); g.lineTo(14, -16); g.lineTo(9, -18); g.lineTo(9, -6); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(-13.5, -17, 1.2, 11); g.fillRect(9.5, -17.5, 1.2, 11.5);
    g.restore();
    g.fillStyle = c.band; g.fillRect(-18.5, -8.2, 37, 2.6); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 0.8; g.strokeRect(-18.5, -8.2, 37, 2.6);
    g.fillStyle = shade(c.trim, -60); for (const cx of [-11.5, 11.5]) { circ(g, cx, -12.5, 1); }
    g.fillStyle = 'rgba(255,255,255,.3)'; ell(g, -5, -16, 6, 1.6);
    if (c.spikes) { crystalSpike(g, -14, -13, c.spikes, 7, -0.5); crystalSpike(g, 14, -13, c.spikes, 7, 0.5); }
    if (c.leaves) { g.fillStyle = '#6ab83a'; for (const [lx, ly, a] of [[-15, -10, -0.8], [15, -10, 0.8], [-6, -19, -0.3]]) { g.save(); g.translate(lx, ly); g.rotate(a); g.beginPath(); g.ellipse(0, -3, 2.2, 4.5, 0, 0, TAU); fs(g, '#6ab83a', OL); g.restore(); } }
    // Schloss
    g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(-5, -11); g.lineTo(5, -11); g.lineTo(5, -2.5); g.quadraticCurveTo(0, 2.5, -5, -2.5); g.closePath();
    const lk = g.createLinearGradient(0, -11, 0, 1); lk.addColorStop(0, shade(c.lock, 40)); lk.addColorStop(1, shade(c.lock, -30)); fs(g, lk, OL);
    g.fillStyle = '#140c06'; circ(g, 0, -6.8, 1.5); g.beginPath(); g.moveTo(-0.9, -6.4); g.lineTo(0.9, -6.4); g.lineTo(1.3, -2.8); g.lineTo(-1.3, -2.8); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.5)'; ell(g, -2.5, -9.5, 1.3, 0.7);
  }
  g.restore();
}

/* ---------------- Fähigkeits-Icons ---------------- */
const SKILL_STYLE = { multi: 'proj', front: 'proj', diag: 'proj', side: 'proj', rear: 'proj', pierce: 'proj', bounce: 'proj', ricochet: 'proj',
  fire: 'fire', ice: 'ice', bolt: 'bolt', boom: 'fire', orb: 'stone', atk: 'atk', aspd: 'atk', crit: 'atk', hpmax: 'def', heal: 'def', vamp: 'blood', speed: 'def', rage: 'blood' };
const SKILL_BG = { proj: ['#5aa0e8', '#123058'], fire: ['#ff8a3a', '#5a1406'], ice: ['#8ee0ff', '#103a62'], bolt: ['#ffd84a', '#5a3a06'],
  def: ['#6ac84a', '#143a0e'], atk: ['#f0b84a', '#5a3208'], blood: ['#e24a4a', '#3a0606'], stone: ['#a89a8a', '#2a221a'] };
const ICW = '#fff8e8';
function iArrow(g, x1, y1, x2, y2, col = ICW) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  for (const [lw, c] of [[5, OL], [2.6, col]]) { g.strokeStyle = c; g.lineWidth = lw; ln(g, x1, y1, x2 - Math.cos(a) * 4, y2 - Math.sin(a) * 4); }
  g.save(); g.translate(x2, y2); g.rotate(a); g.beginPath(); g.moveTo(2.5, 0); g.lineTo(-6, -5); g.lineTo(-6, 5); g.closePath(); g.lineWidth = 1.4; fs(g, col, OL); g.restore();
}
function iPoly(g, pts, head, col = ICW) {
  for (const [lw, c] of [[5, OL], [2.6, col]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
  if (head) { const [a, b] = pts.slice(-2); iArrow(g, a[0] + (b[0] - a[0]) * 0.5, a[1] + (b[1] - a[1]) * 0.5, b[0], b[1], col); }
}
function iShape(g, fill, build) { g.beginPath(); build(); g.lineWidth = 1.6; fs(g, fill, OL); }
const ICON = {
  multi: g => { for (const [x, y, a] of [[-5, 4, -0.6], [5, -3, -0.6]]) { g.save(); g.translate(x, y); g.rotate(a); g.scale(0.72, 0.72); drawWeaponShape(g, 'pick', '#e6ecf2'); g.restore(); }
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.5; ln(g, -15, 10, -10, 6); ln(g, -14, 14, -9, 10); },
  front: g => { iArrow(g, -5, 11, -5, -12); iArrow(g, 5, 11, 5, -12); },
  diag: g => { iArrow(g, 0, 12, -11, -8); iArrow(g, 0, 12, 11, -8); iArrow(g, 0, 12, 0, -13); },
  side: g => { iArrow(g, -2, 0, -15, 0); iArrow(g, 2, 0, 15, 0); g.beginPath(); g.arc(0, 0, 3.5, 0, TAU); g.lineWidth = 1.4; fs(g, '#ffd86a', OL); },
  rear: g => { iArrow(g, 0, -1, 0, -14); iArrow(g, 0, 1, 0, 14, '#ffb070'); },
  pierce: g => { g.strokeStyle = OL; g.lineWidth = 4.5; g.beginPath(); g.arc(1, 0, 7, 0, TAU); g.stroke(); g.strokeStyle = '#ff5a4a'; g.lineWidth = 2.5; g.stroke(); iArrow(g, -15, 9, 15, -9); },
  bounce: g => { g.fillStyle = '#8a7a6a'; g.strokeStyle = OL; g.lineWidth = 1.4; g.fillRect(10, -14, 6, 28); g.strokeRect(10, -14, 6, 28); ln(g, 10, -4, 16, -4); ln(g, 10, 6, 16, 6);
    iPoly(g, [[-13, 11], [8, 0], [-11, -11]], true); },
  ricochet: g => { g.fillStyle = '#ff6a5a'; for (const [x, y] of [[-3, -5], [7, 8]]) { g.beginPath(); g.arc(x, y, 3.5, 0, TAU); g.lineWidth = 1.3; fs(g, '#ff6a5a', OL); }
    iPoly(g, [[-14, 11], [-3, -5], [7, 8], [14, -11]], true); },
  fire: g => { iShape(g, '#ff9a2a', () => { g.moveTo(0, -16); g.quadraticCurveTo(13, -2, 9, 8); g.quadraticCurveTo(0, 16, -9, 8); g.quadraticCurveTo(-12, 0, -4, -6); g.quadraticCurveTo(-3, -1, 0, -16); });
    g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(6, 3, 4, 8); g.quadraticCurveTo(0, 12, -4, 8); g.quadraticCurveTo(-5, 3, 0, -4); g.fillStyle = '#fff2a0'; g.fill(); },
  ice: g => { for (const [lw, c] of [[5, OL], [2.4, '#f4fcff']]) { g.strokeStyle = c; g.lineWidth = lw;
    for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; const ca = Math.cos(a), sa = Math.sin(a); ln(g, -ca * 14, -sa * 14, ca * 14, sa * 14);
      for (const s of [-1, 1]) { const bx = ca * 9 * s, by = sa * 9 * s; ln(g, bx, by, bx + Math.cos(a + s * 0 + 2.5) * 4 * s, by + Math.sin(a + 2.5) * 4 * s); ln(g, bx, by, bx + Math.cos(a - 2.5) * 4 * s, by + Math.sin(a - 2.5) * 4 * s); } } } },
  bolt: g => iShape(g, '#fff6b0', () => { g.moveTo(4, -16); g.lineTo(-8, 2); g.lineTo(-1, 2); g.lineTo(-5, 16); g.lineTo(9, -3); g.lineTo(2, -3); g.lineTo(7, -16); g.closePath(); }),
  boom: g => { g.save(); g.translate(0, 3); g.scale(1.05, 1.05); drawWeaponShape(g, 'bomb', '#c9a24a'); g.restore(); },
  orb: g => { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5; g.setLineDash([3, 3]); g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.stroke(); g.setLineDash([]);
    for (const a of [-0.6, 2.5]) { g.beginPath(); g.arc(Math.cos(a) * 11, Math.sin(a) * 11, 5, 0, TAU); g.lineWidth = 1.4; fs(g, '#7a6e64', OL); g.fillStyle = '#ffb347'; circ(g, Math.cos(a) * 11 - 1, Math.sin(a) * 11 + 1, 1.5); }
    g.beginPath(); g.arc(0, 0, 4, 0, TAU); fs(g, '#ffd86a', OL); },
  atk: g => { for (const s of [-1, 1]) { g.save(); g.rotate(s * 0.65); g.translate(0, 2); g.scale(s * 0.85, 0.85); drawWeaponShape(g, 'axe', '#e6ecf2'); g.restore(); } },
  aspd: g => { for (const [x, c] of [[-7, 'rgba(255,248,232,.55)'], [1, ICW]]) iPoly(g, [[x, -10], [x + 9, 0], [x + 0, 10]], false, c); iPoly(g, [[9, -10], [18, 0], [9, 10]], false, '#fff2a0'); },
  crit: g => { g.strokeStyle = OL; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.stroke(); g.strokeStyle = ICW; g.lineWidth = 2.4; g.stroke();
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.strokeStyle = OL; g.lineWidth = 4.5; ln(g, Math.cos(a) * 8, Math.sin(a) * 8, Math.cos(a) * 16, Math.sin(a) * 16); g.strokeStyle = ICW; g.lineWidth = 2.2; ln(g, Math.cos(a) * 8, Math.sin(a) * 8, Math.cos(a) * 16, Math.sin(a) * 16); }
    iShape(g, '#ff4a5a', () => { g.moveTo(0, -5.5); g.lineTo(4.5, 0); g.lineTo(0, 5.5); g.lineTo(-4.5, 0); g.closePath(); }); },
  hpmax: g => { iShape(g, '#ff4a4a', () => { g.moveTo(0, 13); g.bezierCurveTo(-18, 0, -11, -15, 0, -6); g.bezierCurveTo(11, -15, 18, 0, 0, 13); });
    g.fillStyle = ICW; g.fillRect(-1.8, -5, 3.6, 11); g.fillRect(-5.5, -1.3, 11, 3.6); },
  heal: g => { rr(g, -9, -6, 14, 18, 2); g.lineWidth = 1.6; fs(g, '#f0a830', OL); g.strokeStyle = OL; g.lineWidth = 4; g.beginPath(); g.arc(6, 3, 5, -1.3, 1.3); g.stroke(); g.strokeStyle = '#c9a24a'; g.lineWidth = 2; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-6, -3, 2.5, 12);
    g.fillStyle = '#fffaf0'; g.strokeStyle = OL; g.lineWidth = 1.3; for (const [x, y, r] of [[-7, -7, 4], [-1, -9, 4.5], [4, -7, 3.8]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); }
    g.fillStyle = '#fffaf0'; g.fillRect(-8.5, -8, 13, 4); },
  vamp: g => { iShape(g, '#d81e2a', () => { g.moveTo(0, -15); g.quadraticCurveTo(12, 2, 9, 7); g.quadraticCurveTo(0, 18, -9, 7); g.quadraticCurveTo(-12, 2, 0, -15); });
    g.fillStyle = 'rgba(255,255,255,.55)'; ell(g, -3.5, 3, 2, 4); },
  speed: g => { iShape(g, '#8a5a2a', () => { g.moveTo(-8, -12); g.lineTo(2, -12); g.lineTo(2, 3); g.lineTo(12, 6); g.lineTo(12, 12); g.lineTo(-8, 12); g.closePath(); });
    g.fillStyle = '#5a3a1a'; g.fillRect(-8, 8, 20, 4);
    iShape(g, ICW, () => { g.moveTo(-8, -6); g.quadraticCurveTo(-16, -10, -19, -4); g.quadraticCurveTo(-15, -4, -14, -1); g.quadraticCurveTo(-11, -1, -8, 0); g.closePath(); }); },
  rage: g => { for (const s of [-1, 1]) iShape(g, '#efe6d0', () => { g.moveTo(s * 8, -4); g.quadraticCurveTo(s * 18, -5, s * 16, -16); g.quadraticCurveTo(s * 13, -8, s * 6, -8); g.closePath(); });
    iShape(g, '#5a5a62', () => { g.arc(0, -2, 10, Math.PI, 0); g.closePath(); });
    iShape(g, '#3a1a14', () => { rr(g, -10, -2, 20, 12, 3); });
    g.save(); g.shadowColor = '#ff2a1a'; g.shadowBlur = 6; g.fillStyle = '#ff4a2a';
    g.beginPath(); g.moveTo(-8, 1); g.lineTo(-2, 3); g.lineTo(-3, 6); g.closePath(); g.fill(); g.beginPath(); g.moveTo(8, 1); g.lineTo(2, 3); g.lineTo(3, 6); g.closePath(); g.fill(); g.restore(); },
};
function drawSkillIcon(g, id, cx, cy, R) {
  const st = SKILL_BG[SKILL_STYLE[id] || 'atk'];
  g.save(); g.translate(cx, cy); g.scale(R / 20, R / 20); g.lineJoin = 'round'; g.lineCap = 'round';
  const gr = g.createRadialGradient(-6, -8, 2, 0, 0, 20); gr.addColorStop(0, st[0]); gr.addColorStop(1, st[1]);
  g.beginPath(); g.arc(0, 0, 18, 0, TAU); g.fillStyle = gr; g.fill();
  g.lineWidth = 3; g.strokeStyle = OL; g.stroke();
  g.lineWidth = 1.6; g.strokeStyle = '#e8c070'; g.beginPath(); g.arc(0, 0, 19, 0, TAU); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.ellipse(-4, -9, 10, 5, -0.4, 0, TAU); g.fill();
  if (ICON[id]) { g.save(); g.scale(0.82, 0.82); ICON[id](g); g.restore(); }
  g.restore();
}
const _skillCache = {};
function skillIconCanvas(id) {
  if (_skillCache[id]) return _skillCache[id];
  const c = document.createElement('canvas'); c.width = c.height = 96;
  drawSkillIcon(c.getContext('2d'), id, 48, 48, 46);
  return (_skillCache[id] = c);
}

/* ---------------- Eigene UI-Icons (statt Emojis) ---------------- */
function star5(g, r1, r2) { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? r2 : r1, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); }
function heartPath(g, s = 1) { g.beginPath(); g.moveTo(0, 13 * s); g.bezierCurveTo(-18 * s, 0, -11 * s, -15 * s, 0, -6 * s); g.bezierCurveTo(11 * s, -15 * s, 18 * s, 0, 0, 13 * s); }
function lgrad(g, a, b, y0 = -16, y1 = 16) { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; }
const UI = {
  gold: g => { g.beginPath(); g.arc(0, 0, 15, 0, TAU); g.lineWidth = 2.5; fs(g, lgrad(g, '#fff0a0', '#c98a14'), OL); g.strokeStyle = '#a86a0a'; g.lineWidth = 1.8; g.beginPath(); g.arc(0, 0, 10.5, 0, TAU); g.stroke();
    g.strokeStyle = '#8a5208'; g.lineWidth = 2.4; g.lineCap = 'round'; drawRune(g, 0, 0, 0, 1.6); g.fillStyle = 'rgba(255,255,255,.55)'; ell(g, -5, -8, 4, 2.2); },
  gem: g => { g.lineJoin = 'round'; g.beginPath(); g.moveTo(-15, -5); g.lineTo(-8, -13); g.lineTo(8, -13); g.lineTo(15, -5); g.lineTo(0, 15); g.closePath(); g.lineWidth = 2.4; fs(g, '#5fd8ff', OL);
    g.fillStyle = '#d4f8ff'; g.beginPath(); g.moveTo(-8, -13); g.lineTo(0, -5); g.lineTo(8, -13); g.closePath(); g.fill();
    g.fillStyle = '#2a9ad8'; g.beginPath(); g.moveTo(0, -5); g.lineTo(15, -5); g.lineTo(0, 15); g.closePath(); g.fill(); g.strokeStyle = OL; g.lineWidth = 1.2; ln(g, -15, -5, 15, -5); },
  parts: g => { g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16, r = i % 2 ? 11 : 15.5; g.lineTo(Math.cos(a - 0.1) * r, Math.sin(a - 0.1) * r); g.lineTo(Math.cos(a + 0.1) * r, Math.sin(a + 0.1) * r); } g.closePath();
    g.lineWidth = 2.2; fs(g, lgrad(g, '#eef2f6', '#8a96a2'), OL); g.beginPath(); g.arc(0, 0, 5, 0, TAU); fs(g, '#2a3038', OL); },
  rune: g => { rr(g, -11, -15, 22, 30, 8); g.lineWidth = 2.4; fs(g, lgrad(g, '#5fa8ff', '#1a4a9a'), OL);
    g.save(); g.shadowColor = '#bfe4ff'; g.shadowBlur = 6; g.strokeStyle = '#eaf6ff'; g.lineWidth = 2.6; g.lineCap = 'round'; drawRune(g, 1, 0, 0, 2); g.restore(); },
  chest: g => drawChest(g, 1, 0, 7, 0.95, false, 0),
  sword: g => { g.save(); g.rotate(Math.PI / 4); g.lineJoin = 'round';
    g.beginPath(); g.moveTo(0, -19); g.lineTo(4, -14); g.lineTo(4, 6); g.lineTo(-4, 6); g.lineTo(-4, -14); g.closePath(); g.lineWidth = 2; fs(g, lgrad(g, '#ffffff', '#a8b4c0'), OL);
    rr(g, -10, 6, 20, 4, 2); fs(g, '#c9a24a', OL); rr(g, -2.5, 10, 5, 7, 1); fs(g, '#6a3a1a', OL); g.beginPath(); g.arc(0, 19, 3, 0, TAU); fs(g, '#c9a24a', OL); g.restore(); },
  speed: g => { iPoly(g, [[-12, -11], [-2, 0], [-12, 11]], false, '#bfe8ff'); iPoly(g, [[0, -11], [10, 0], [0, 11]], false, ICW); },
  heart: g => { heartPath(g, 1.15); g.lineWidth = 2.4; fs(g, lgrad(g, '#ff7a6a', '#c8141e'), OL); g.fillStyle = 'rgba(255,255,255,.5)'; ell(g, -7, -4, 3, 2.2); },
  check: g => { for (const [lw, c] of [[8, OL], [4.5, '#7ae05a']]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-12, 0); g.lineTo(-4, 9); g.lineTo(13, -10); g.stroke(); } },
  crit: g => { g.beginPath(); g.moveTo(-17, 0); g.quadraticCurveTo(0, -16, 17, 0); g.quadraticCurveTo(0, 16, -17, 0); g.closePath(); g.lineWidth = 2.4; fs(g, '#f8f4ea', OL);
    g.beginPath(); g.arc(0, 0, 7.5, 0, TAU); g.lineWidth = 1.6; fs(g, '#3a8ad8', OL); g.fillStyle = '#0a0a12'; circ(g, 0, 0, 3.6); g.fillStyle = '#fff'; circ(g, -2.4, -2.4, 1.6); },
  recycle: g => { for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * TAU / 3); for (const [lw, c] of [[6.5, OL], [3.5, '#6ad85a']]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 12, -1.9, -0.6); g.stroke(); }
    g.beginPath(); const ax = Math.cos(-0.45) * 12, ay = Math.sin(-0.45) * 12; g.moveTo(ax + 5, ay - 4); g.lineTo(ax - 1, ay + 6); g.lineTo(ax - 6, ay - 4); g.closePath(); g.lineWidth = 1.4; fs(g, '#6ad85a', OL); g.restore(); } },
  blade: g => { g.save(); g.rotate(-0.6); g.translate(-3, 2); drawWeaponShape(g, 'axe', '#e6ecf2'); g.restore(); g.save(); g.rotate(0.6); g.translate(4, 2); drawWeaponShape(g, 'dagger', '#e6ecf2'); g.restore(); },
  power: g => { g.save(); g.rotate(-0.4); g.translate(0, 3); g.scale(1.05, 1.05); drawWeaponShape(g, 'hammer', '#d8dee6'); g.restore(); },
  crown: g => { g.beginPath(); g.moveTo(-15, 10); g.lineTo(-16, -9); g.lineTo(-8, -1); g.lineTo(0, -14); g.lineTo(8, -1); g.lineTo(16, -9); g.lineTo(15, 10); g.closePath(); g.lineWidth = 2.4; fs(g, lgrad(g, '#fff0a0', '#d0901a'), OL);
    rr(g, -15.5, 7, 31, 6, 2); fs(g, '#c9851a', OL); g.fillStyle = '#e83a3a'; circ(g, 0, 10, 2.2); g.fillStyle = '#3a9ae8'; circ(g, -8, 10, 1.8); circ(g, 8, 10, 1.8); },
  sack: g => { g.beginPath(); g.moveTo(-6, -9); g.quadraticCurveTo(-17, 2, -13, 12); g.quadraticCurveTo(0, 18, 13, 12); g.quadraticCurveTo(17, 2, 6, -9); g.closePath(); g.lineWidth = 2.2; fs(g, lgrad(g, '#c8945a', '#7a4a1e'), OL);
    g.beginPath(); g.moveTo(-6, -9); g.lineTo(-9, -15); g.lineTo(9, -15); g.lineTo(6, -9); g.closePath(); fs(g, '#a87440', OL); g.strokeStyle = '#ffd34d'; g.lineWidth = 2.5; ln(g, -7, -9, 7, -9);
    g.beginPath(); g.arc(0, 4, 5.5, 0, TAU); g.lineWidth = 1.5; fs(g, '#ffd34d', '#8a5208'); },
  forge: g => { g.lineJoin = 'round'; g.beginPath(); g.moveTo(-17, -6); g.lineTo(10, -6); g.quadraticCurveTo(18, -6, 19, -2); g.lineTo(8, 1); g.lineTo(-11, 1); g.closePath(); g.lineWidth = 2.2; fs(g, lgrad(g, '#9aa2aa', '#4a4e56', -6, 1), OL);
    rr(g, -5, 1, 10, 9, 1); fs(g, '#3a3e46', OL); rr(g, -11, 10, 22, 5, 1.5); fs(g, '#2a2e34', OL); rr(g, -6, -11, 11, 5, 2); fs(g, '#ff9a3a', '#7a2a08'); },
  bolt: g => { g.save(); g.scale(1.1, 1.1); ICON.bolt(g); g.restore(); },
  fire: g => { g.save(); g.scale(1.05, 1.05); ICON.fire(g); g.restore(); },
  ice: g => { g.save(); g.scale(1.1, 1.1); ICON.ice(g); g.restore(); },
  boot: g => { g.save(); g.scale(1.05, 1.05); ICON.speed(g); g.restore(); },
  warn: g => { g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -16); g.lineTo(17, 14); g.lineTo(-17, 14); g.closePath(); g.lineWidth = 2.6; fs(g, '#ffcf3a', OL); g.fillStyle = OL; rr(g, -2, -6, 4, 11, 2); g.fill(); circ(g, 0, 9.5, 2.2); },
  smoke: g => { g.fillStyle = '#c8c0b4'; g.strokeStyle = OL; g.lineWidth = 2; for (const [x, y, r] of [[-7, 4, 7], [5, 5, 6.5], [0, -4, 8]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); } g.fillStyle = '#c8c0b4'; ell(g, 0, 3, 9, 5); },
  star: g => { star5(g, 17, 7.5); g.lineWidth = 2.4; g.lineJoin = 'round'; fs(g, lgrad(g, '#fff4a0', '#e8a81a'), OL); g.fillStyle = 'rgba(255,255,255,.55)'; ell(g, -3, -5, 3, 2); },
  lock: g => { g.strokeStyle = OL; g.lineWidth = 6; g.beginPath(); g.arc(0, -4, 8, Math.PI, 0); g.stroke(); g.strokeStyle = '#b8c0c8'; g.lineWidth = 3; g.stroke();
    rr(g, -12, -4, 24, 19, 3); g.lineWidth = 2.2; fs(g, lgrad(g, '#ffd86a', '#b87a14', -4, 15), OL); g.fillStyle = OL; circ(g, 0, 3.5, 2.6); g.fillRect(-1.2, 4, 2.4, 6); },
  shield: g => { g.beginPath(); g.arc(0, 0, 16, 0, TAU); g.lineWidth = 2.4; fs(g, lgrad(g, '#b07a40', '#6a3a18'), OL);
    g.strokeStyle = '#c0c8d0'; g.lineWidth = 2.8; g.beginPath(); g.arc(0, 0, 13.5, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.2; ln(g, -12, 0, 12, 0); ln(g, 0, -12, 0, 12);
    g.beginPath(); g.arc(0, 0, 4.5, 0, TAU); g.lineWidth = 1.6; fs(g, '#d8dee6', OL); },
  cheat: g => { g.save(); g.rotate(-Math.PI / 4); rr(g, -3.5, -4, 7, 22, 3); g.lineWidth = 2; fs(g, '#b8c0c8', OL);
    g.beginPath(); g.arc(0, -9, 8, 0, TAU); fs(g, '#d8dee6', OL); g.fillStyle = '#2a1d12'; g.fillRect(-3, -19, 6, 9); g.restore(); },
  skull: g => { g.beginPath(); g.arc(0, -3, 13, Math.PI * 0.85, Math.PI * 0.15); g.lineTo(7, 10); g.lineTo(-7, 10); g.closePath(); g.lineWidth = 2.4; fs(g, '#f0ead8', OL);
    g.fillStyle = OL; ell(g, -5, -2, 3.8, 4.2); ell(g, 5, -2, 3.8, 4.2); g.beginPath(); g.moveTo(0, 3); g.lineTo(-2, 7); g.lineTo(2, 7); g.closePath(); g.fill();
    g.strokeStyle = OL; g.lineWidth = 1.4; for (const x of [-3, 0, 3]) ln(g, x, 8, x, 12); },
  sound: g => { g.beginPath(); g.moveTo(-15, -5); g.lineTo(-8, -5); g.lineTo(0, -12); g.lineTo(0, 12); g.lineTo(-8, 5); g.lineTo(-15, 5); g.closePath(); g.lineWidth = 2.2; g.lineJoin = 'round'; fs(g, '#f0e6d0', OL);
    for (const r of [6, 12]) { for (const [lw, c] of [[5, OL], [2.4, '#f0e6d0']]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.arc(1, 0, r, -0.8, 0.8); g.stroke(); } } },
  mute: g => { UI.sound(g); g.fillStyle = 'rgba(42,29,18,1)'; g.fillRect(2, -16, 18, 32); for (const [lw, c] of [[6, OL], [3, '#ff5a4a']]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; ln(g, 5, -7, 15, 7); ln(g, 15, -7, 5, 7); } },
  camp: g => { for (const s of [-1, 1]) { g.save(); g.rotate(s * 0.4); rr(g, -14, 9, 28, 6, 3); g.lineWidth = 2; fs(g, '#7a4a22', OL); g.restore(); }
    g.save(); g.translate(0, -3); g.scale(0.85, 0.85); ICON.fire(g); g.restore(); },
  up: g => { g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -16); g.lineTo(14, 0); g.lineTo(6, 0); g.lineTo(6, 15); g.lineTo(-6, 15); g.lineTo(-6, 0); g.lineTo(-14, 0); g.closePath(); g.lineWidth = 2.6; fs(g, lgrad(g, '#a8f08a', '#3a9a2a'), OL); },
  helmet: g => { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 9, -2); g.quadraticCurveTo(s * 22, -2, s * 19, -17); g.quadraticCurveTo(s * 16, -7, s * 8, -7); g.closePath(); g.lineWidth = 2; fs(g, '#efe6d0', OL); }
    g.beginPath(); g.arc(0, 2, 13, Math.PI, 0); g.closePath(); g.lineWidth = 2.2; fs(g, lgrad(g, '#e0e6ec', '#7a8490', -11, 2), OL);
    rr(g, -14, 0, 28, 5, 2); fs(g, '#c9a24a', OL); rr(g, -2, 2, 4, 11, 1.5); fs(g, '#a8b0b8', OL); },
  arrows: g => { iArrow(g, -2, 0, -15, 0); iArrow(g, 2, 0, 15, 0); },
  pause: g => { for (const x of [-7, 7]) { rr(g, x - 4, -13, 8, 26, 2.5); g.lineWidth = 2.2; fs(g, '#f0e6d0', OL); } },
  flag: g => { g.strokeStyle = OL; g.lineWidth = 5; ln(g, -11, -16, -11, 17); g.strokeStyle = '#8a5a2a'; g.lineWidth = 2.6; ln(g, -11, -16, -11, 17);
    g.beginPath(); g.moveTo(-10, -15); g.quadraticCurveTo(0, -19, 14, -12); g.lineTo(14, 2); g.quadraticCurveTo(2, -4, -10, 1); g.closePath(); g.lineWidth = 2; fs(g, '#f4f0e6', OL); },
  trophy: g => { for (const s of [-1, 1]) { g.strokeStyle = OL; g.lineWidth = 5.5; g.beginPath(); g.arc(s * 11, -6, 5.5, s > 0 ? -1.6 : 1.6 - Math.PI, s > 0 ? 1.6 : -1.6 - Math.PI, s < 0); g.stroke(); g.strokeStyle = '#e8b030'; g.lineWidth = 2.8; g.stroke(); }
    g.beginPath(); g.moveTo(-11, -14); g.lineTo(11, -14); g.quadraticCurveTo(11, 4, 0, 6); g.quadraticCurveTo(-11, 4, -11, -14); g.closePath(); g.lineWidth = 2.2; fs(g, lgrad(g, '#fff0a0', '#d0901a', -14, 6), OL);
    rr(g, -2.5, 5, 5, 6, 1); fs(g, '#d0901a', OL); rr(g, -9, 11, 18, 5, 1.5); fs(g, '#8a5a2a', OL); star5(g, 4.5, 2); g.fillStyle = '#fff6c0'; g.save(); g.translate(0, -6); g.restore(); },
  scroll: g => { rr(g, -12, -13, 24, 26, 2); g.lineWidth = 2.2; fs(g, '#efe0b8', OL); for (const y of [-14, 13]) { rr(g, -15, y - 3, 30, 6, 3); fs(g, '#c8a870', OL); }
    g.strokeStyle = 'rgba(90,60,30,.6)'; g.lineWidth = 1.6; for (const y of [-6, -1, 4]) ln(g, -8, y, 8, y); },
  map: g => { UI.scroll(g); for (const [lw, c] of [[5, OL], [2.6, '#e83a3a']]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; ln(g, 1, -6, 9, 2); ln(g, 9, -6, 1, 2); } },
  door: g => { g.beginPath(); g.moveTo(-12, 16); g.lineTo(-12, -4); g.arc(0, -4, 12, Math.PI, 0); g.lineTo(12, 16); g.closePath(); g.lineWidth = 2.4; fs(g, lgrad(g, '#a8703a', '#5a3414'), OL);
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.4; ln(g, -4, -14, -4, 16); ln(g, 4, -14, 4, 16); g.fillStyle = '#ffd34d'; circ(g, 7, 4, 2); },
  skip: g => { for (const x of [-9, 3]) { g.beginPath(); g.moveTo(x, -11); g.lineTo(x + 11, 0); g.lineTo(x, 11); g.closePath(); g.lineWidth = 2.2; g.lineJoin = 'round'; fs(g, '#f0e6d0', OL); } },
  play: g => { g.save(); g.rotate(-0.5); g.translate(0, 3); g.scale(1.1, 1.1); drawWeaponShape(g, 'pick', '#e6ecf2'); g.restore(); },
  gfx: g => { for (const [y, kx, c] of [[-10, 5, '#ffcf6b'], [0, -6, '#7fd0ff'], [10, 2, '#9be070']]) { rr(g, -15, y - 2.5, 30, 5, 2.5); g.lineWidth = 2; fs(g, '#3a2a1a', OL);
      g.beginPath(); g.arc(kx, y, 5.5, 0, TAU); g.lineWidth = 2; fs(g, c, OL); g.fillStyle = 'rgba(255,255,255,.6)'; circ(g, kx - 1.5, y - 1.5, 1.6); } },
  xp: g => { g.save(); g.rotate(Math.PI / 4); rr(g, -10, -10, 20, 20, 3); g.lineWidth = 2.2; fs(g, '#3fb7ff', OL); g.fillStyle = '#bff0ff'; g.fillRect(-7, -7, 7, 7); g.restore(); },
};
/* Talent-Icons (sechseckige Abzeichen mit Götter-Motiven) */
const TAL_BG = { atk: ['#ff7a5a', '#5a1208'], hp: ['#ff8a9a', '#5a0a1a'], spd: ['#ffd86a', '#5a3a06'], crit: ['#8ac8ff', '#0e2a5a'], critdmg: ['#ffcf6b', '#4a2a06'],
  armor: ['#f0e6d0', '#4a3a28'], dodge: ['#7af0c0', '#0a3a2a'], regen: ['#a8f08a', '#143a0e'], boss: ['#fff17a', '#3a3a8a'], gold: ['#ffe07a', '#6a4a08'],
  move: ['#bfe8ff', '#1a3a5a'], xp: ['#7ad0ff', '#0a2a4a'] };
const TICON = {
  atk: g => UI.sword(g),
  hp: g => { g.save(); g.scale(0.95, 0.95); UI.shield(g); g.restore(); heartPath(g, 0.5); g.lineWidth = 1.4; fs(g, '#ff4a4a', OL); },
  spd: g => { for (const [lw, c] of [[9, OL], [5.5, '#c0c8d0']]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'butt'; g.beginPath(); g.arc(0, -1, 11, 0.15 * Math.PI, 0.85 * Math.PI, true); g.stroke(); }
    g.fillStyle = OL; for (const a of [-0.3, -0.75, -1.25, -1.75, -2.25, -2.75]) circ(g, Math.cos(a) * 11, -1 + Math.sin(a) * 11, 1.1);
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; ln(g, -18, 12, -10, 12); ln(g, -16, 16, -6, 16); },
  crit: g => { UI.crit(g); g.strokeStyle = OL; g.lineWidth = 2; ln(g, -16, -12, 14, 10); },
  critdmg: g => { g.save(); g.rotate(Math.PI / 4); g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -19); g.quadraticCurveTo(7, -9, 4, -1); g.lineTo(-4, -1); g.quadraticCurveTo(-7, -9, 0, -19); g.closePath(); g.lineWidth = 2; fs(g, lgrad(g, '#ffffff', '#c9a24a', -19, -1), OL);
    g.strokeStyle = '#ffcf6b'; g.lineWidth = 1.2; drawRune(g, 0, 0, -9, 0.9); rr(g, -2.5, -1, 5, 20, 1); fs(g, '#7a4a22', OL); g.restore(); },
  armor: g => { for (const [lw, c] of [[10, OL], [6.5, '#efe6d0']]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(-14, 10); g.quadraticCurveTo(-4, 12, 4, 2); g.quadraticCurveTo(10, -6, 12, -13); g.stroke(); }
    g.beginPath(); g.ellipse(12, -13, 6, 4, -0.9, 0, TAU); g.lineWidth = 2; fs(g, '#c9a24a', OL); g.fillStyle = '#5a3a1a'; g.beginPath(); g.ellipse(12, -13, 3.4, 2, -0.9, 0, TAU); g.fill();
    g.strokeStyle = '#c9a24a'; g.lineWidth = 2.5; ln(g, -6, 8.5, -5, 13); ln(g, 3, 4, 6, 7); },
  dodge: g => { for (const [lw, c] of [[8, OL], [4.5, '#4ad89a']]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(-14, 12); g.bezierCurveTo(-4, 16, 6, 6, -2, 0); g.bezierCurveTo(-10, -6, 2, -16, 10, -11); g.stroke(); }
    g.beginPath(); g.ellipse(11, -12, 5, 3.6, -0.4, 0, TAU); g.lineWidth = 1.6; fs(g, '#4ad89a', OL); g.fillStyle = '#ffe14a'; circ(g, 12, -13, 1.2);
    g.strokeStyle = '#ff4a4a'; g.lineWidth = 1.2; ln(g, 15.5, -13.5, 19, -15); },
  regen: g => { g.save(); g.rotate(0.5); g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(11, -4, 0, 16); g.quadraticCurveTo(-11, -4, 0, -18); g.closePath(); g.lineWidth = 2; fs(g, lgrad(g, '#e8ffd8', '#5ab83a', -18, 16), OL);
    g.strokeStyle = '#3a7a22'; g.lineWidth = 1.5; ln(g, 0, -14, 0, 19); for (let y = -9; y < 12; y += 5) { ln(g, 0, y, 5, y - 4); ln(g, 0, y, -5, y - 4); } g.restore(); },
  boss: g => { g.save(); g.rotate(-0.35); g.translate(-2, 4); drawWeaponShape(g, 'hammer', '#d8dee6'); g.restore(); g.save(); g.translate(9, -6); g.scale(0.55, 0.55); ICON.bolt(g); g.restore(); },
  gold: g => { for (const [y, x] of [[8, -4], [3, 2], [-2, -3], [-7, 3]]) { g.beginPath(); g.ellipse(x, y, 11, 4.5, 0, 0, TAU); g.lineWidth = 2; fs(g, '#ffd34d', OL); g.fillStyle = '#c98a14'; g.fillRect(x - 11, y, 22, 2); } },
  move: g => { g.save(); g.scale(1.05, 1.05); ICON.speed(g); g.restore(); },
  xp: g => { rr(g, -14, 2, 28, 13, 3); g.lineWidth = 2.2; fs(g, '#7a7068', OL); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1.2; ln(g, -14, 8, 14, 8); ln(g, -5, 2, -5, 8); ln(g, 6, 8, 6, 15);
    g.beginPath(); g.ellipse(0, 2, 12, 4, 0, 0, TAU); fs(g, '#3fb7ff', OL);
    g.save(); g.shadowColor = '#bff0ff'; g.shadowBlur = 8; g.beginPath(); g.arc(0, -8, 6, 0, TAU); g.lineWidth = 1.6; fs(g, '#f8f4ea', OL); g.fillStyle = '#3a8ad8'; circ(g, 0, -8, 3); g.restore(); },
};
function drawTalentIcon(g, id, cx, cy, R) {
  const st = TAL_BG[id] || ['#c9963e', '#3a2410'];
  g.save(); g.translate(cx, cy); g.scale(R / 20, R / 20); g.lineJoin = 'round';
  const hex = r => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); };
  const gr = g.createRadialGradient(-5, -8, 2, 0, 0, 20); gr.addColorStop(0, st[0]); gr.addColorStop(1, st[1]);
  hex(18.5); g.fillStyle = gr; g.fill(); g.lineWidth = 3; g.strokeStyle = OL; g.stroke();
  hex(19.6); g.lineWidth = 1.5; g.strokeStyle = '#e8c070'; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.15)'; g.beginPath(); g.ellipse(-4, -9, 10, 5, -0.4, 0, TAU); g.fill();
  if (TICON[id]) { g.save(); g.scale(0.72, 0.72); TICON[id](g); g.restore(); }
  g.restore();
}
const _iconCache = {}, _iconUrl = {};
function iconCanvas(name) {
  if (_iconCache[name]) return _iconCache[name];
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.lineJoin = 'round'; g.lineCap = 'round';
  if (name.startsWith('w_')) { g.translate(32, 34); g.rotate(0.5); g.scale(1.25, 1.25); drawWeaponShape(g, name.slice(2), '#e6ecf2', WTYPES[name.slice(2)] && WTYPES[name.slice(2)].col || null); }
  else if (name.startsWith('sk_')) drawSkillIcon(g, name.slice(3), 32, 32, 30);
  else if (name.startsWith('t_')) drawTalentIcon(g, name.slice(2), 32, 32, 30);
  else if (UI[name]) { g.translate(32, 32); g.scale(1.45, 1.45); UI[name](g); }
  return (_iconCache[name] = c);
}
function hasIcon(n) { return !!(UI[n] || (n.startsWith('w_') && WTYPES[n.slice(2)]) || (n.startsWith('sk_')) || (n.startsWith('t_'))); }
function iconURL(name) {
  let u = _iconUrl[name]; if (u) return u;
  u = iconCanvas(name).toDataURL();
  // 7.4.6: kurze blob:-Adresse statt ~9 KB data:-Text pro Symbol – jede Menüseite war sonst 0,3–0,9 MB HTML,
  // das bei jedem Seitenwechsel neu eingelesen werden musste
  try { const bin = atob(u.slice(u.indexOf(',') + 1)), a = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) a[k] = bin.charCodeAt(k); u = URL.createObjectURL(new Blob([a], { type: 'image/png' })); } catch (e) { }
  return (_iconUrl[name] = u);
}
function rich(str) { return String(str).replace(/\{([a-z_]+)\}/g, (m, n) => hasIcon(n) ? `<img class="ii" src="${iconURL(n)}" alt="">` : m); }
function plain(str) { return String(str).replace(/\{([a-z_]+)\}\s?/g, (m, n) => hasIcon(n) ? '' : m); }
/* Text mit Icons auf dem Canvas */
function drawRich(g, text, x, y, font, col, align = 'left', stroke = true) {
  g.font = font;
  if (String(text).indexOf('{') < 0) { g.textAlign = align; if (stroke) { g.lineWidth = 3.5; g.strokeStyle = 'rgba(0,0,0,.85)'; g.lineJoin = 'round'; g.strokeText(text, x, y); } g.fillStyle = col; g.fillText(text, x, y); return; } const parts = String(text).split(/(\{[a-z_]+\})/).filter(Boolean);
  const sz = parseFloat(font.match(/(\d+(\.\d+)?)px/)[1]) * 1.25;
  const items = parts.map(t => { const m = t.match(/^\{([a-z_]+)\}$/); return m && hasIcon(m[1]) ? { ic: m[1], w: sz + 2 } : { t, w: g.measureText(t).width }; });
  const total = items.reduce((a, b) => a + b.w, 0);
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  g.textAlign = 'left';
  for (const it of items) {
    if (it.ic) g.drawImage(iconCanvas(it.ic), cx, y - sz * 0.8, sz, sz);
    else { if (stroke) { g.lineWidth = 3.5; g.strokeStyle = 'rgba(0,0,0,.85)'; g.lineJoin = 'round'; g.strokeText(it.t, cx, y); } g.fillStyle = col; g.fillText(it.t, cx, y); }
    cx += it.w;
  }
}
function richWidth(g, text, font) {
  g.font = font; const sz = parseFloat(font.match(/(\d+(\.\d+)?)px/)[1]) * 1.25;
  return String(text).split(/(\{[a-z_]+\})/).filter(Boolean).reduce((a, t) => { const m = t.match(/^\{([a-z_]+)\}$/); return a + (m && hasIcon(m[1]) ? sz + 2 : g.measureText(t).width); }, 0);
}
/* Ersetzt {icon}-Platzhalter in allen DOM-Texten automatisch durch gezeichnete Icons */
(function () {
  const TOK = /\{[a-z_]+\}/;
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function fixText(n) {
    const par = n.parentNode; if (!par || !TOK.test(n.nodeValue)) return;
    if (/^(OPTION|TEXTAREA|SCRIPT|STYLE|TITLE)$/.test(par.nodeName)) { n.nodeValue = plain(n.nodeValue); return; }
    const tmp = document.createElement('span'); tmp.innerHTML = rich(esc(n.nodeValue));
    const frag = document.createDocumentFragment(); while (tmp.firstChild) frag.appendChild(tmp.firstChild);
    par.replaceChild(frag, n);
  }
  function scan(root) {
    if (root.nodeType === 3) { fixText(root); return; }
    if (root.nodeType !== 1) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
    while (w.nextNode()) if (TOK.test(w.currentNode.nodeValue)) list.push(w.currentNode);
    list.forEach(fixText);
  }
  function start() {
    scan(document.body);
    new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') fixText(m.target); else m.addedNodes.forEach(scan); } })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else setTimeout(start, 0);
})();
/* ---------- Icons der neuen Runen-Fähigkeiten ---------- */
Object.assign(SKILL_STYLE, { thunder: 'bolt', shield: 'def', frostnova: 'ice', ravens: 'myst', poison: 'poison', greed: 'gold', berserk: 'blood', execute: 'atk', revive: 'def', meteor: 'fire', giant: 'stone', mirror: 'myst' });
Object.assign(SKILL_BG, { myst: ['#b07aff', '#24104a'], poison: ['#8aff5a', '#0e3a0a'], gold: ['#ffe07a', '#5a3a06'] });
Object.assign(ICON, {
  thunder: g => { g.save(); g.rotate(-0.4); g.translate(-2, 3); drawWeaponShape(g, 'hammer', '#d8dee6'); g.restore(); g.save(); g.translate(8, -6); g.scale(0.55, 0.55); ICON.bolt(g); g.restore(); },
  shield: g => { g.save(); g.scale(0.95, 0.95); UI.shield(g); g.restore(); },
  frostnova: g => { g.strokeStyle = OL; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 15, 0, TAU); g.stroke(); g.strokeStyle = '#bfe8ff'; g.lineWidth = 2.5; g.stroke(); g.save(); g.scale(0.7, 0.7); ICON.ice(g); g.restore(); },
  ravens: g => { for (const [x, y, s] of [[-5, 3, 1], [7, -6, 0.75]]) { g.save(); g.translate(x, y); g.scale(s, s);
      g.beginPath(); g.moveTo(-2, 0); g.lineTo(-15, -8); g.lineTo(-7, 3); g.moveTo(2, 0); g.lineTo(15, -8); g.lineTo(7, 3); g.lineWidth = 1.6; fs(g, '#2a2438', OL);
      g.beginPath(); g.ellipse(0, 2, 7, 4.5, 0, 0, TAU); fs(g, '#3a3250', OL); g.beginPath(); g.arc(6, -1, 3.6, 0, TAU); fs(g, '#3a3250', OL);
      g.fillStyle = '#e8c070'; g.beginPath(); g.moveTo(9, -2); g.lineTo(14, -0.5); g.lineTo(9, 1); g.fill(); g.fillStyle = '#ffe14a'; circ(g, 7, -2, 1.1); g.restore(); } },
  poison: g => { g.beginPath(); g.moveTo(0, -16); g.bezierCurveTo(10, -4, 13, 4, 10, 10); g.arc(0, 8, 10.2, 0.2, Math.PI - 0.2); g.bezierCurveTo(-13, 4, -10, -4, 0, -16); g.closePath(); g.lineWidth = 2.4; fs(g, lgrad(g, '#c8ff8a', '#2a9a1a'), OL);
    g.fillStyle = 'rgba(255,255,255,.55)'; ell(g, -4, 2, 2.5, 4); g.fillStyle = OL; circ(g, -3, 8, 1.6); circ(g, 3, 8, 1.6); g.fillRect(-2.5, 11, 5, 1.5); },
  greed: g => { g.save(); g.scale(0.95, 0.95); TICON.gold(g); g.restore(); g.save(); g.translate(9, -9); g.scale(0.4, 0.4); UI.gem(g); g.restore(); },
  berserk: g => { g.save(); g.rotate(-0.5); drawWeaponShape(g, 'axe', '#e6ecf2'); g.restore(); g.fillStyle = '#e83a3a'; for (const [x, y] of [[8, 6], [11, 11], [5, 12]]) { g.beginPath(); g.arc(x, y, 2, 0, TAU); g.fill(); } },
  execute: g => { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 2); g.quadraticCurveTo(s * 10, -14, s * 18, -12); g.quadraticCurveTo(s * 14, -6, s * 16, -2); g.quadraticCurveTo(s * 10, 0, s * 13, 5); g.quadraticCurveTo(s * 6, 6, 0, 6); g.closePath(); g.lineWidth = 1.8; fs(g, '#f4f0e6', OL); }
    g.save(); g.scale(0.75, 0.75); g.translate(0, 4); UI.sword(g); g.restore(); },
  revive: g => { g.save(); g.scale(0.85, 0.85); ICON.execute(g); g.restore(); heartPath(g, 0.55); g.lineWidth = 1.6; fs(g, '#ff5a5a', OL); },
  meteor: g => { g.save(); g.globalAlpha = 0.85; for (let i = 0; i < 3; i++) { g.strokeStyle = ['#ff6a1a', '#ffb040', '#ffe07a'][i]; g.lineWidth = 6 - i * 1.6; g.beginPath(); g.moveTo(-14 + i * 2, -14 + i); g.lineTo(2, 2); g.stroke(); } g.restore();
    g.beginPath(); g.arc(5, 5, 8.5, 0, TAU); g.lineWidth = 2.2; fs(g, lgrad(g, '#ffd06a', '#c8400a', -4, 13), OL); g.fillStyle = 'rgba(0,0,0,.3)'; circ(g, 7, 7, 2.4); circ(g, 2, 4, 1.4); },
  giant: g => { g.beginPath(); g.moveTo(-12, 14); g.lineTo(-13, -2); g.quadraticCurveTo(-13, -12, -6, -12); g.lineTo(9, -12); g.quadraticCurveTo(15, -12, 15, -4); g.lineTo(14, 8); g.quadraticCurveTo(12, 14, 4, 14); g.closePath(); g.lineWidth = 2.4; fs(g, lgrad(g, '#e8c8a0', '#a8784a'), OL);
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.5; for (const x of [-6, 0, 6]) ln(g, x, -12, x, -4); ln(g, -13, 2, 8, 2); iArrow(g, 0, 0, 0, -1); },
  mirror: g => { for (const s of [-1, 1]) { g.save(); g.translate(s * 6, s * 3); g.beginPath(); g.moveTo(-8, -10); g.quadraticCurveTo(0, -14, 8, -10); g.quadraticCurveTo(9, 4, 0, 11); g.quadraticCurveTo(-9, 4, -8, -10); g.closePath();
    g.lineWidth = 2; fs(g, s < 0 ? '#f4efe2' : '#7aff9a', OL); g.fillStyle = OL; g.beginPath(); g.moveTo(-5, -3); g.lineTo(-1.5, -2); g.lineTo(-5, -1); g.fill(); g.beginPath(); g.moveTo(5, -3); g.lineTo(1.5, -2); g.lineTo(5, -1); g.fill();
    g.strokeStyle = OL; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-4, 4); g.quadraticCurveTo(0, 6, 4, 3); g.stroke(); g.restore(); } },
});
/* ---------- Icons der neuen Götter-Talente ---------- */
Object.assign(TAL_BG, { baldr: ['#fff4a0', '#6a4a08'], idun: ['#ffe07a', '#3a5a0a'], hel: ['#9affd8', '#1a1a2a'], njord: ['#7ad0ff', '#0a2a5a'], bragi: ['#ffcf6b', '#5a1a3a'], frigg: ['#f0c8ff', '#3a1a5a'] });
Object.assign(TICON, {
  baldr: g => { g.save(); for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); g.beginPath(); g.moveTo(-3, -10); g.lineTo(0, -18); g.lineTo(3, -10); g.closePath(); g.lineWidth = 1.2; fs(g, '#ffe07a', OL); } g.restore();
    g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.lineWidth = 2; fs(g, lgrad(g, '#fffbe0', '#ffc23a', -10, 10), OL); g.fillStyle = 'rgba(255,255,255,.6)'; circ(g, -3, -3, 3); },
  idun: g => { g.beginPath(); g.moveTo(0, -8); g.bezierCurveTo(-8, -14, -17, -6, -14, 4); g.bezierCurveTo(-11, 14, -3, 16, 0, 12); g.bezierCurveTo(3, 16, 11, 14, 14, 4); g.bezierCurveTo(17, -6, 8, -14, 0, -8); g.closePath();
    g.lineWidth = 2.2; fs(g, lgrad(g, '#fff0a0', '#d0901a', -12, 14), OL); g.strokeStyle = OL; g.lineWidth = 2.2; ln(g, 0, -8, 2, -15);
    g.beginPath(); g.ellipse(7, -14, 6, 3, -0.4, 0, TAU); g.lineWidth = 1.4; fs(g, '#6ac84a', OL); g.fillStyle = 'rgba(255,255,255,.55)'; ell(g, -7, -2, 3, 4.5); },
  hel: g => { g.save(); g.beginPath(); g.arc(0, -1, 14, 0, TAU); g.clip(); g.fillStyle = '#e8d8d0'; g.fillRect(-15, -16, 15, 32); g.fillStyle = '#c8ccd8'; g.fillRect(0, -16, 15, 32); g.restore();
    g.beginPath(); g.arc(0, -1, 14, 0, TAU); g.lineWidth = 2.2; g.strokeStyle = OL; g.stroke(); g.fillStyle = '#1a1420'; ell(g, 6, -3, 4, 4.5); g.fillStyle = '#2a1a1a'; ell(g, -6, -3, 2.6, 2);
    g.save(); g.shadowColor = '#6affc0'; g.shadowBlur = 6; g.fillStyle = '#6affc0'; circ(g, 6, -3, 1.8); g.restore(); g.strokeStyle = OL; g.lineWidth = 1; for (let k = 2; k <= 10; k += 3) ln(g, k, 6, k, 9); },
  njord: g => { g.beginPath(); g.moveTo(-14, 2); g.lineTo(14, 2); g.lineTo(9, 10); g.lineTo(-9, 10); g.closePath(); g.lineWidth = 2; fs(g, '#a8703a', OL); g.strokeStyle = OL; g.lineWidth = 2; ln(g, 0, 2, 0, -15);
    g.beginPath(); g.moveTo(1, -14); g.lineTo(12, -3); g.lineTo(1, -2); g.closePath(); g.lineWidth = 1.6; fs(g, '#f4f0e6', OL); g.strokeStyle = '#e83a3a'; g.lineWidth = 1.5; ln(g, 2, -9, 9, -4);
    for (const [lw, c] of [[5, OL], [2.6, '#5ab0ff']]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(-16, 14); g.quadraticCurveTo(-10, 9, -4, 14); g.quadraticCurveTo(2, 19, 8, 14); g.quadraticCurveTo(13, 10, 17, 14); g.stroke(); } },
  bragi: g => { g.beginPath(); g.moveTo(-10, 14); g.quadraticCurveTo(-16, -4, -6, -15); g.quadraticCurveTo(4, -10, 12, -14); g.quadraticCurveTo(8, 2, 10, 14); g.closePath(); g.lineWidth = 3.5; g.strokeStyle = OL; g.stroke(); g.lineWidth = 2; g.strokeStyle = '#d8a83a'; g.stroke();
    g.strokeStyle = '#fff6d0'; g.lineWidth = 0.9; for (let i = 0; i < 5; i++) ln(g, -6 + i * 3.5, -11 + i * 0.6, -7 + i * 3.8, 13); },
  frigg: g => { g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.lineWidth = 4.5; g.strokeStyle = OL; g.stroke(); g.lineWidth = 2.5; g.strokeStyle = '#c8945a'; g.stroke();
    g.strokeStyle = '#7a4a22'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = i * TAU / 6; ln(g, 0, 0, Math.cos(a) * 12, Math.sin(a) * 12); }
    g.beginPath(); g.arc(0, 0, 4, 0, TAU); g.lineWidth = 1.5; fs(g, '#f0c8ff', OL); g.strokeStyle = '#f4f0e6'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(13, 0); g.quadraticCurveTo(17, 8, 12, 16); g.stroke(); },
});

/* ---------- v3.9.5: Sichtbarkeit für Menü-Animationen – nur zeichnen, was man auch sieht ---------- */
const CV_IO = typeof IntersectionObserver === 'function' ? new IntersectionObserver(es => { for (const e of es) e.target._vis = e.isIntersecting; }, { rootMargin: '60px' }) : null;
function cvVisible(c) {
  if (typeof TZG !== 'undefined' && TZG.ov) return false; // 7.5.4: Minispiel offen → Menü nicht zeichnen
  if (!CV_IO) return true;
  if (c._vis === undefined) { c._vis = true; CV_IO.observe(c); } // bis zur ersten Meldung: zeichnen
  return c._vis;
}
