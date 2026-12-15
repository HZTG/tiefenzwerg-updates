'use strict';
/* =====================================================================
   TIEFENZWERG – Die Minen von Grauhall
   Ein Roguelike-Shooter: Laufen = ausweichen, Stehen = Spitzhacken werfen.
   ===================================================================== */

/* ---------------- Grundlagen ---------------- */
const W = 540, H = 960;
const R = { x: 20, y: 140, w: 500, h: 790 };   // Spielraum
const DOOR_W = 92;
const ROOMS = 10;
function rk() { return run && run.endless ? ((run.room - 1) % ROOMS) + 1 : run.room; }
function moreRooms() { return run.endless || run.room < ROOMS; }
const $ = id => document.getElementById(id);
const cv = $('game'), ctx = cv.getContext('2d');
const dark = document.createElement('canvas'), dctx = dark.getContext('2d');
let scale = 1, DPR = 1, LR = 0.5;
const _glow = {};
function glowSpr(col) { if (_glow[col]) return _glow[col]; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, col + '8c'); gr.addColorStop(1, col + '00'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return (_glow[col] = c); }
const holeSpr = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return c; })();

const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const pick = a => a[Math.floor(Math.random() * a.length)];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const TAU = Math.PI * 2;
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function shade(hex, v) { const n = parseInt(hex.slice(1), 16); const r = clamp((n >> 16) + v, 0, 255), g = clamp((n >> 8 & 255) + v, 0, 255), b = clamp((n & 255) + v, 0, 255); return `rgb(${r | 0},${g | 0},${b | 0})`; }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function circ(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
function ell(g, x, y, rx, ry) { g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU); g.fill(); }
const FMT_DE = (() => { try { return new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 }); } catch (e) { return null; } })();
const fmt = n => { n = Math.floor(n); if (n > -1000 && n < 1000) return String(n); return FMT_DE ? FMT_DE.format(n) : n.toLocaleString('de-DE'); }; // schnell: Formatierer nur einmal anlegen

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, [1, 1.5, 2][GFX.quality]);
  const ww = window.innerWidth, wh = window.innerHeight;
  scale = Math.min(ww / W, wh / H);
  const cw = Math.floor(W * scale), chh = Math.floor(H * scale);
  cv.style.width = cw + 'px'; cv.style.height = chh + 'px';
  cv.width = Math.floor(cw * DPR); cv.height = Math.floor(chh * DPR);
  LR = [0.25, 0.35, 0.5][GFX.quality]; dark.width = Math.ceil(cv.width * LR); dark.height = Math.ceil(cv.height * LR);
  const wrap = $('wrap'); wrap.style.width = cw + 'px'; wrap.style.height = chh + 'px';
  document.documentElement.style.fontSize = (22 * scale) + 'px';
}
window.addEventListener('resize', resize);
resize();


/* ---------------- Spieldaten ---------------- */
const CHAPTERS = [
  { name: 'Kupferstollen', desc: 'Verlassene Kupferminen voller Fledermäuse und Kobolde.',
    floor: '#4b3a2a', wall: '#22170f', rock: '#6e5a48', pit: 'abyss', accent: '#d9813f', slime: '#6fbf4a',
    dark: 'rgba(8,5,2,0.55)', boss: 'Felsenkönig Brokk', bossCol: '#7d7166', glow: '#ffb35a', bullet: 'rock',
    critter: 'rat', mush: '#9cff7a', props: ['barrel', 'crate', 'cart', 'bones', 'mushroom', 'pickaxe', 'lantern', 'barrel', 'crate'],
    enemies: ['bat', 'slime', 'bomber', 'goblin', 'shaman', 'spider', 'golem'], chest: { name: 'Grubenkiste', types: ['pick', 'axe', 'bomb', 'spear'] } },
  { name: 'Kristallgrotten', desc: 'Leuchtende Höhlen, in denen die Kristalle zurückschießen.',
    floor: '#2f3447', wall: '#141725', rock: '#4f5b78', pit: 'water', accent: '#7fe3ff', slime: '#4aa3e0',
    dark: 'rgba(3,4,12,0.58)', boss: 'Kristallkoloss', bossCol: '#5d7fa8', glow: '#8ff0ff', bullet: 'crystal',
    critter: 'beetle', mush: '#7fb6ff', props: ['crystals', 'mushroom', 'bones', 'crate', 'crystals', 'lantern', 'barrel', 'crystals'],
    enemies: ['slime', 'bat', 'worm', 'crystal', 'eye', 'spider', 'goblin', 'golem'], chest: { name: 'Kristallschrein', types: ['froststaff', 'crossbow', 'disc', 'dagger'] } },
  { name: 'Glutschlund', desc: 'Die tiefsten Schächte – heiß, laut und gefährlich.',
    floor: '#3d2822', wall: '#1c0e0a', rock: '#5e3f35', pit: 'lava', accent: '#ffb347', slime: '#e0743a',
    dark: 'rgba(10,3,2,0.55)', boss: 'Glutfaust', bossCol: '#4a3430', glow: '#ff6a1a', bullet: 'fire',
    critter: 'salamander', mush: '#ff9a4a', props: ['barrel', 'bones', 'obsidian', 'cart', 'obsidian', 'bones', 'lantern'],
    enemies: ['imp', 'salamander', 'bat', 'bomber', 'golem', 'spider', 'crystal', 'goblin'], chest: { name: 'Glutkiste', types: ['firestaff', 'hammer', 'bomb', 'axe'] } },
  { name: 'Nidavellir', desc: 'Die uralten Schmiedehallen der Ahnen – hier hämmern noch die Toten.',
    floor: '#3e342c', wall: '#1a1410', rock: '#62544a', pit: 'lava', lava: ['#ffe07a', '#c8600a'], accent: '#ffcf6b', slime: '#c9a24a',
    dark: 'rgba(8,5,2,0.55)', boss: 'Runenschmied Durgrim', bossCol: '#5a4a44', glow: '#ffb040', bullet: 'rune',
    critter: 'rat', mush: '#ffcf6b', props: ['anvil', 'runestone', 'barrel', 'crate', 'anvil', 'lantern', 'cart'],
    enemies: ['draugr', 'archer', 'goblin', 'shaman', 'golem', 'imp', 'spider', 'bat'], golemCol: '#6a5a50', gb: 'rune', cb: 'rune', crys: ['#ffcf6b', '#fff0b0'], summon: 'draugr',
    chest: { name: 'Schmiedetruhe von Nidavellir', types: ['hammer', 'axe', 'spear', 'grimoire'] } },
  { name: 'Niflheim', desc: 'Ewiges Eis und Nebel. Frostwölfe jagen hier in Rudeln.',
    floor: '#34424e', wall: '#141c24', rock: '#62788a', pit: 'ice', accent: '#bfe8ff', slime: '#8ac8e8',
    dark: 'rgba(3,6,12,0.55)', boss: 'Frostriese Hrimgar', bossCol: '#8aa4ba', glow: '#aee6ff', bullet: 'ice',
    critter: 'beetle', mush: '#bfe8ff', props: ['crystals', 'runestone', 'bones', 'crystals', 'lantern'],
    enemies: ['wolf', 'troll', 'wraith', 'archer', 'slime', 'draugr', 'crystal', 'bat'], golemCol: '#7a90a4', gb: 'ice', cb: 'ice', crys: ['#bfe8ff', '#ffffff'], summon: 'wolf',
    chest: { name: 'Frostkiste aus Niflheim', types: ['froststaff', 'dagger', 'spear', 'crossbow'] } },
  { name: 'Wurzeln des Weltenbaums', short: 'Weltenbaum', desc: 'Gigantische Wurzeln, giftige Dornen und uralte Wächter.',
    floor: '#33402a', wall: '#141a0c', rock: '#56603e', pit: 'water', accent: '#a8e06a', slime: '#7ac83a',
    dark: 'rgba(4,8,2,0.55)', boss: 'Wurzelwyrm Nidgrim', bossCol: '#4a5a34', glow: '#b6ff7a', bullet: 'thorn',
    critter: 'beetle', mush: '#b6ff7a', props: ['roots', 'mushroom', 'runestone', 'roots', 'bones', 'mushroom'],
    enemies: ['spider', 'worm', 'slime', 'shaman', 'wolf', 'golem', 'wraith', 'goblin'], golemCol: '#5a6a3a', gb: 'thorn', cb: 'thorn', crys: ['#a8e06a', '#e8ffc0'], summon: 'spider',
    wolf: '#8a7a5a', ghost: '#c8ffb0', chest: { name: 'Weltenbaum-Schrein', types: ['grimoire', 'crossbow', 'disc', 'stormstaff'] } },
  { name: 'Helheim', desc: 'Das Reich der Toten. Nur die Mutigsten kehren zurück.',
    floor: '#2c2832', wall: '#0f0c14', rock: '#4e4858', pit: 'abyss', accent: '#7affc8', slime: '#5ad8a0',
    dark: 'rgba(3,2,6,0.6)', boss: 'Die Totenkönigin', bossCol: '#3e3a48', glow: '#6affc0', bullet: 'ghost',
    critter: 'rat', mush: '#7affc8', props: ['bones', 'runestone', 'bones', 'lantern', 'crate', 'roots'],
    enemies: ['draugr', 'archer', 'wraith', 'valkyrie', 'bat', 'wolf', 'imp', 'golem'], golemCol: '#4a4656', gb: 'ghost', cb: 'ghost', crys: ['#7affc8', '#e0fff0'], summon: 'wraith',
    wolf: '#5a5466', ghost: '#9affd8', chest: { name: 'Seelenschrein von Helheim', types: ['stormstaff', 'grimoire', 'dagger', 'firestaff'] } },
  { name: 'Jötunheim', desc: 'Das Land der Riesen – eisige Gipfel und Felsen so groß wie Hallen.',
    floor: '#46474f', wall: '#1a1b22', rock: '#7a7b86', pit: 'ice', accent: '#dfe8f0', slime: '#9ab0c8',
    dark: 'rgba(4,5,10,0.55)', boss: 'Bergriese Thrymgar', bossCol: '#6a6a74', glow: '#cfe6ff', bullet: 'rock',
    critter: 'beetle', mush: '#cfe6ff', props: ['runestone', 'bones', 'crystals', 'runestone', 'crate', 'lantern'],
    enemies: ['golem', 'troll', 'wolf', 'worm', 'draugr', 'goblin', 'crystal', 'bat'], golemCol: '#8a8a96', gb: 'rock', cb: 'ice', crys: ['#dfe8f0', '#ffffff'], summon: 'wolf',
    wolf: '#b8b8c4', chest: { name: 'Riesentruhe aus Jötunheim', types: ['hammer', 'pick', 'axe', 'bomb'] } },
  { name: 'Muspelheim', desc: 'Das Feuerreich. Selbst die Luft brennt hier.',
    floor: '#3a1e16', wall: '#160806', rock: '#5a2a1e', pit: 'lava', accent: '#ff8a3a', slime: '#ff6a2a',
    dark: 'rgba(12,3,1,0.5)', boss: 'Feuerfürst Surtr', bossCol: '#3a1a12', glow: '#ff5a1a', bullet: 'fire',
    critter: 'salamander', mush: '#ff9a4a', props: ['obsidian', 'bones', 'obsidian', 'runestone', 'lantern'],
    enemies: ['imp', 'salamander', 'golem', 'troll', 'slime', 'wolf', 'crystal', 'spider'], golemCol: '#3a2420', gb: 'fire', cb: 'fire', crys: ['#ff8a3a', '#ffe07a'], summon: 'imp',
    wolf: '#6a2a1a', chest: { name: 'Glutschrein von Muspelheim', types: ['firestaff', 'bomb', 'hammer', 'grimoire'] } },
  { name: 'Lokis Spiegelhallen', short: 'Spiegelhallen', desc: 'Nichts ist, wie es scheint. Trugbilder lauern in jedem Spiegel.',
    floor: '#2a2e3a', wall: '#0e1016', rock: '#4a5266', pit: 'abyss', accent: '#7aff9a', slime: '#5ae08a',
    dark: 'rgba(2,6,4,0.58)', boss: 'Loki, der Wandler', bossCol: '#24543c', glow: '#7aff9a', bullet: 'loki',
    critter: 'rat', mush: '#7aff9a', props: ['crystals', 'runestone', 'crate', 'lantern', 'crystals', 'barrel'],
    enemies: ['wraith', 'eye', 'goblin', 'shaman', 'imp', 'spider', 'crystal', 'draugr'], golemCol: '#4a5266', gb: 'loki', cb: 'loki', crys: ['#7aff9a', '#e0ffe8'], summon: 'wraith',
    ghost: '#9affb0', chest: { name: 'Lokis Trickkiste', types: ['dagger', 'disc', 'grimoire', 'crossbow'] } },
  { name: 'Bifröst', desc: 'Die schimmernde Regenbogenbrücke nach Asgard – streng bewacht.',
    floor: '#3a3c58', wall: '#12142a', rock: '#6a6e90', pit: 'abyss', accent: '#ffe9a0', slime: '#b07aff',
    dark: 'rgba(4,4,14,0.5)', boss: 'Heimdall, Wächter der Brücke', bossCol: '#8a96a8', glow: '#fff4c0', bullet: 'rainbow',
    critter: 'beetle', mush: '#c8a8ff', props: ['runestone', 'crystals', 'lantern', 'runestone', 'crystals'],
    enemies: ['draugr', 'valkyrie', 'wraith', 'eye', 'crystal', 'wolf', 'bat', 'golem'], golemCol: '#7a7e9a', gb: 'rainbow', cb: 'rainbow', crys: ['#ffe9a0', '#ffffff'], summon: 'draugr',
    wolf: '#e8e4f0', ghost: '#ffe9a0', chest: { name: 'Schatz der Regenbogenbrücke', types: ['spear', 'stormstaff', 'crossbow', 'disc'] } },
  { name: 'Ragnarök', desc: 'Die Götterdämmerung. Der Weltenwolf hat seine Ketten gesprengt.',
    floor: '#3a2424', wall: '#120808', rock: '#5a3a36', pit: 'lava', lava: ['#ff7a4a', '#8a0a0a'], accent: '#ff5a3a', slime: '#c83a3a',
    dark: 'rgba(10,2,2,0.55)', boss: 'Fenrir, der Weltenwolf', bossCol: '#3a3440', glow: '#ff4a2a', bullet: 'fire',
    critter: 'rat', mush: '#ff7a5a', props: ['bones', 'runestone', 'obsidian', 'bones', 'anvil', 'roots'],
    enemies: ['wolf', 'valkyrie', 'draugr', 'salamander', 'troll', 'imp', 'golem', 'wraith', 'spider'], golemCol: '#4a3030', gb: 'fire', cb: 'fire', crys: ['#ff5a3a', '#ffd0a0'], summon: 'wolf',
    wolf: '#3a3440', ghost: '#ff9a8a', chest: { name: 'Truhe der Götterdämmerung', types: ['axe', 'spear', 'hammer', 'stormstaff', 'firestaff'] } },
];

const EN = {
  bat:      { name: 'Höhlenfledermaus', r: 12, hp: 30,  dmg: 35, speed: 125, xp: 8,  gold: 3, fly: true },
  slime:    { name: 'Grubenschleim',    r: 17, hp: 55,  dmg: 40, speed: 70,  xp: 10, gold: 4 },
  slimeS:   { name: 'Schleimchen',      r: 10, hp: 20,  dmg: 25, speed: 85,  xp: 3,  gold: 1 },
  goblin:   { name: 'Kobold-Wühler',    r: 14, hp: 45,  dmg: 45, speed: 80,  xp: 12, gold: 5 },
  spider:   { name: 'Stollenspinne',    r: 15, hp: 60,  dmg: 55, speed: 55,  xp: 12, gold: 5 },
  golem:    { name: 'Steingolem',       r: 24, hp: 170, dmg: 60, speed: 42,  xp: 25, gold: 10 },
  crystal:  { name: 'Kristallknospe',   r: 18, hp: 90,  dmg: 45, speed: 0,   xp: 15, gold: 6 },
  imp:      { name: 'Glutgeist',        r: 14, hp: 70,  dmg: 50, speed: 70,  xp: 15, gold: 6, fly: true },
  draugr:   { name: 'Draugr',           r: 16, hp: 95,  dmg: 55, speed: 70,  xp: 16, gold: 6 },
  wraith:   { name: 'Nebelgeist',       r: 14, hp: 60,  dmg: 45, speed: 85,  xp: 14, gold: 6, fly: true },
  wolf:     { name: 'Frostwolf',        r: 15, hp: 75,  dmg: 50, speed: 115, xp: 14, gold: 5 },
  treasure: { name: 'Schatzkobold',     r: 15, hp: 150, dmg: 0,  speed: 150, xp: 30, gold: 0, passive: true },
  mole:     { name: 'Grabmaul der Wühler', r: 34, hp: 950, dmg: 60, speed: 90, xp: 120, gold: 60, boss: true, jewels: 5 },
  king:     { name: 'Boss',             r: 44, hp: 2600, dmg: 80, speed: 70,  xp: 250, gold: 150, boss: true, jewels: 15 },
  lord:     { name: 'Boss',             r: 46, hp: 3000, dmg: 85, speed: 75,  xp: 300, gold: 170, boss: true, jewels: 18 },
  mirror:   { name: 'Trugbild',         r: 40, hp: 300,  dmg: 60, speed: 70,  xp: 0,   gold: 0, fly: true },
};

const SKILLS = [
  { id: 'multi',    ic: '{sk_multi}', name: 'Mehrfachwurf',        desc: 'Wirft eine weitere Salve direkt hinterher', max: 3 },
  { id: 'front',    ic: '{sk_front}', name: 'Zwillingswurf',       desc: '+1 paralleler Wurf', max: 3 },
  { id: 'diag',     ic: '{sk_diag}', name: 'Fächerwurf',          desc: '+2 schräge Würfe', max: 2 },
  { id: 'side',     ic: '{sk_side}', name: 'Seitenwurf',          desc: '+2 Würfe zur Seite', max: 2 },
  { id: 'rear',     ic: '{sk_rear}', name: 'Rückwurf',            desc: 'Wirft auch nach hinten', max: 2 },
  { id: 'pierce',   ic: '{sk_pierce}', name: 'Durchschlag',         desc: 'Würfe durchbohren Gegner', max: 1 },
  { id: 'bounce',   ic: '{sk_bounce}', name: 'Querschläger',        desc: 'Würfe prallen 2× von Wänden ab', max: 1 },
  { id: 'ricochet', ic: '{sk_ricochet}', name: 'Abpraller',           desc: 'Würfe springen zu weiteren Gegnern', max: 2 },
  { id: 'fire',     ic: '{sk_fire}', name: 'Glutstahl',           desc: 'Treffer setzen Gegner in Brand', max: 1 },
  { id: 'ice',      ic: '{sk_ice}', name: 'Frostklinge',         desc: 'Treffer verlangsamen Gegner stark', max: 1 },
  { id: 'bolt',     ic: '{sk_bolt}', name: 'Funkenschlag',        desc: 'Treffer lösen einen Kettenblitz aus', max: 1 },
  { id: 'boom',     ic: '{sk_boom}', name: 'Dynamitwürfe',        desc: 'Treffer explodieren mit Flächenschaden', max: 1 },
  { id: 'orb',      ic: '{sk_orb}', name: 'Kreisende Erzbrocken', desc: '2 Erzbrocken umkreisen dich und blocken Geschosse', max: 2 },
  { id: 'atk',      ic: '{sk_atk}', name: 'Ahnenkraft',          desc: '+25 % Angriff', max: 99 },
  { id: 'aspd',     ic: '{sk_aspd}', name: 'Schnelle Würfe',      desc: '+20 % Wurftempo', max: 99 },
  { id: 'crit',     ic: '{sk_crit}', name: 'Edelsteinauge',       desc: '+10 % Krit-Chance', max: 5 },
  { id: 'hpmax',    ic: '{sk_hpmax}', name: 'Bärenstärke',         desc: '+20 % max. Leben (und heilt)', max: 99 },
  { id: 'heal',     ic: '{sk_heal}', name: 'Zwergenbier',         desc: 'Heilt 40 % deines Lebens', max: 999 },
  { id: 'vamp',     ic: '{sk_vamp}', name: 'Blutdurst',           desc: 'Heilt 3 % Leben pro Besiegtem', max: 3 },
  { id: 'speed',    ic: '{sk_speed}', name: 'Grubenstiefel',       desc: '+15 % Laufgeschwindigkeit', max: 3 },
  { id: 'thunder',  ic: '{sk_thunder}',  name: 'Mjölnirs Echo',     desc: 'Blitzschlag auf Gegner', max: 2, unlock: 2 },
  { id: 'shield',   ic: '{sk_shield}',   name: 'Schildwall',        desc: 'Fängt Treffer ab', max: 1, unlock: 3 },
  { id: 'frostnova', ic: '{sk_frostnova}', name: 'Niflheims Atem',  desc: 'Frostwelle bei Treffern', max: 1, unlock: 4 },
  { id: 'ravens',   ic: '{sk_ravens}',   name: 'Hugin & Munin',     desc: 'Raben greifen an', max: 2, unlock: 5 },
  { id: 'poison',   ic: '{sk_poison}',   name: 'Nidhöggs Gift',     desc: 'Vergiftet Gegner', max: 1, unlock: 6 },
  { id: 'greed',    ic: '{sk_greed}',    name: 'Andvaris Gier',     desc: 'Mehr Gold', max: 1, unlock: 7 },
  { id: 'berserk',  ic: '{sk_berserk}',  name: 'Berserkergang',     desc: 'Tempo pro Besiegtem', max: 1, unlock: 8 },
  { id: 'execute',  ic: '{sk_execute}',  name: 'Walkürenurteil',    desc: 'Richtet Geschwächte hin', max: 1, unlock: 9 },
  { id: 'revive',   ic: '{sk_revive}',   name: 'Ruf nach Walhall',  desc: 'Einmal wiederauferstehen', max: 1, unlock: 10 },
  { id: 'meteor',   ic: '{sk_meteor}',   name: 'Surtrs Funken',     desc: 'Feuerbrocken regnen', max: 2, unlock: 12 },
  { id: 'giant',    ic: '{sk_giant}',    name: 'Ymirs Wuchs',       desc: 'Größere Würfe', max: 1, unlock: 14 },
  { id: 'mirror',   ic: '{sk_mirror}',   name: 'Lokis Trugbild',    desc: 'Gespiegelte Salven', max: 1, unlock: 16 },
  { id: 'rage',     ic: '{sk_rage}', name: 'Zwergenzorn',         desc: 'Bis zu +120 % Schaden bei wenig Leben', max: 1 },
];
const SKILL = Object.fromEntries(SKILLS.map(s => [s.id, s]));

const UPG = {
  atk:     { name: 'Tyrs Kraft',        desc: '+4 Angriff',                         max: 40, base: 80, tier: 1 },
  hp:      { name: 'Ymirs Zähigkeit',   desc: '+60 Leben',                          max: 40, base: 80, tier: 1 },
  spd:     { name: 'Sleipnirs Hast',    desc: '+5 % Wurftempo',                     max: 30, base: 90, tier: 1 },
  crit:    { name: 'Odins Auge',        desc: '+2 % Krit-Chance',                   max: 25, base: 100, tier: 1 },
  critdmg: { name: 'Gungnirs Spitze',   desc: '+8 % Krit-Schaden',                  max: 25, base: 120, tier: 3 },
  armor:   { name: 'Heimdalls Wacht',   desc: '−1,5 % erlittener Schaden',          max: 20, base: 150, tier: 3 },
  dodge:   { name: 'Lokis List',        desc: '+1 % Chance, Treffern auszuweichen', max: 15, base: 180, tier: 6 },
  regen:   { name: 'Freyas Segen',      desc: '+0,05 % Leben pro Sekunde',          max: 20, base: 160, tier: 6 },
  boss:    { name: 'Thors Zorn',        desc: '+4 % Schaden gegen Bosse & Elite',   max: 25, base: 140, tier: 6 },
  move:    { name: 'Skadis Schritt',    desc: '+1,5 % Laufgeschwindigkeit',         max: 20, base: 110, tier: 3 },
  gold:    { name: 'Freyrs Reichtum',   desc: '+4 % Gold',                          max: 25, base: 100, tier: 3 },
  baldr:   { name: 'Baldurs Licht',     desc: '+5 % mehr Heilung',                  max: 20, base: 200, tier: 10 },
  idun:    { name: 'Iduns Äpfel',       desc: 'Heilt 1 % Leben in jedem neuen Raum', max: 15, base: 220, tier: 10 },
  hel:     { name: 'Hels Griff',        desc: '+0,4 % Chance, normale Gegner sofort zu besiegen', max: 15, base: 260, tier: 10 },
  njord:   { name: 'Njörds Gunst',      desc: '+2 % Chance auf eine Truhe nach jedem Raum', max: 15, base: 240, tier: 10 },
  bragi:   { name: 'Bragis Lied',       desc: 'Starte jeden Abstieg mit +1 Fähigkeit', max: 3, base: 6000, tier: 15 },
  frigg:   { name: 'Friggs Voraussicht', desc: '+1 Neuwurf der Fähigkeiten-Auswahl pro Lauf', max: 3, base: 4000, tier: 15 },
  xp:      { name: 'Mimirs Weisheit',   desc: '+4 % Erfahrung',                     max: 20, base: 120, tier: 6 },
};
Object.keys(UPG).forEach(k => UPG[k].ic = `{t_${k}}`);
const upgCost = (k, l) => Math.floor(UPG[k].base * 1.3 * Math.pow(1.4, l)); // v6.0: Talente 30 % teurer (langsamere Progression)

const WEAPONS = [ // Veredelung (gilt für jede Waffe)
  { name: 'Grundschliff',     pct: 0,    cost: 0 },
  { name: 'Eisenschliff',     pct: 0.15, cost: 40 },
  { name: 'Stahlschliff',     pct: 0.35, cost: 100 },
  { name: 'Mithrilschliff',   pct: 0.6,  cost: 220 },
  { name: 'Adamant-Runen',    pct: 1.0,  cost: 450 },
];
const ARMORS = [
  { name: 'Lederschürze',     pct: 0,    cost: 0 },
  { name: 'Kettenhemd',       pct: 0.15, cost: 40 },
  { name: 'Eisenpanzer',      pct: 0.35, cost: 100 },
  { name: 'Mithrilharnisch',  pct: 0.6,  cost: 220 },
  { name: 'Ahnenrüstung',     pct: 1.0,  cost: 450 },
];

/* ---------------- Speicherstand ---------------- */
const SAVE_KEY = 'tiefenzwerg_save_v1';
function defSave() {
  return { gold: 0, gems: 30, up: Object.fromEntries(Object.keys(UPG).map(k => [k, 0])), forge: { weapon: 0, armor: 0 },
    unlocked: 1, cleared: {}, sound: true, chapter: 1,
    inv: [{ uid: 1, type: 'pick', rar: 0, lvl: 1 }], equip: 1, nextUid: 2, outfits: ['miner'], outfit: 'miner',
    parts: 0, runes: 0, pending: [], mineLv: 1, mineXp: 0, runeLv: {},
    cheats: { god: false, onehit: false, dmgMul: 1, spdMul: 1, aspdMul: 1 } };
}
function loadSave() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s) {
      const d = defSave();
      const m = Object.assign(d, s, { up: Object.assign(d.up, s.up || {}), forge: Object.assign(d.forge, s.forge || {}),
        cheats: Object.assign(d.cheats, s.cheats || {}), cleared: s.cleared || {} });
      delete m.boosts;
      for (const k in UPG) m.up[k] = clamp(m.up[k] | 0, 0, UPG[k].max);
      if (!s.mineLv) m.mineLv = Math.max(1, ((s.unlocked || 1) - 1) * 2);
      if (!m.runeLv || typeof m.runeLv !== 'object') m.runeLv = {};
      m.mineXp = Math.max(0, +m.mineXp || 0);
      m.pending = (Array.isArray(m.pending) ? m.pending : []).filter(validChest);
      if (!Array.isArray(m.inv) || !m.inv.length) m.inv = [{ uid: 1, type: 'pick', rar: 0 }];
      // Waffen/Outfits aus später geladenen Dateien noch nicht bekannt: parken statt löschen (werden in spielstand.js zurückgeholt)
      if (!window.TZ_READY) {
        const park = (m._pendInv || []).concat(m.inv.filter(i => i && !WTYPES[i.type] && RARITY[i.rar]));
        if (park.length) m._pendInv = park;
        if (m._pendEquip == null && m.inv.some(i => i && i.uid === m.equip && !WTYPES[i.type])) m._pendEquip = m.equip;
        if (m._pendOutfit == null && m.outfit && !OUTFIT[m.outfit]) m._pendOutfit = m.outfit;
      }
      m.inv = m.inv.filter(i => WTYPES[i.type] && RARITY[i.rar]);
      if (!m.inv.length) m.inv = [{ uid: 1, type: 'pick', rar: 0 }];
      m.inv.forEach(i => { i.lvl = clamp((i.lvl | 0) || 1, 1, WMAX[i.rar]); });
      m.parts = Math.max(0, +m.parts || 0); m.runes = Math.max(0, +m.runes || 0);
      if (!m.inv.find(i => i.uid === m.equip)) m.equip = m.inv[0].uid;
      m.nextUid = Math.max(m.nextUid || 2, ...m.inv.map(i => i.uid + 1));
      if (!Array.isArray(m.outfits)) m.outfits = ['miner'];
      if (!OUTFIT[m.outfit] || !m.outfits.includes(m.outfit)) m.outfit = 'miner';
      return m;
    }
  } catch (e) { /* ignore */ }
  return defSave();
}
let save = loadSave();
const cheats = () => save.cheats;
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ } }
function equippedItem() { return save.inv.find(i => i.uid === save.equip) || save.inv[0]; }
function outfitObj() { return OUTFIT[save.outfit] || OUTFITS[0]; }

/* ---------------- Sound (synthetisch) ---------------- */
let actx = null; const sfxLast = {};
function initAudio() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* none */ } } if (actx && actx.state === 'suspended') actx.resume(); }
const SFX = {
  throw: [620, 320, 0.06, 'triangle', 0.035], hit: [220, 90, 0.06, 'square', 0.03], kill: [320, 60, 0.16, 'sawtooth', 0.05],
  coin: [900, 1500, 0.07, 'sine', 0.04], hurt: [170, 55, 0.22, 'sawtooth', 0.09], level: [400, 1100, 0.4, 'triangle', 0.09],
  boom: [140, 30, 0.3, 'sawtooth', 0.08], door: [220, 440, 0.3, 'triangle', 0.07], shoot: [600, 380, 0.06, 'sine', 0.02],
  buy: [500, 1000, 0.15, 'triangle', 0.07], loot: [700, 1800, 0.45, 'triangle', 0.09], squeak: [1800, 2400, 0.05, 'sine', 0.015],
  alarm: [300, 600, 0.25, 'square', 0.05], magic: [1100, 420, 0.14, 'sine', 0.035], zap: [1500, 300, 0.08, 'square', 0.02],
  chest: [300, 900, 0.5, 'triangle', 0.1], upg: [500, 1500, 0.25, 'square', 0.04],
};
function sfx(type) {
  if (!save.sound || !actx) return;
  const now = performance.now(); if (sfxLast[type] && now - sfxLast[type] < 45) return; sfxLast[type] = now;
  const P = SFX[type]; if (!P) return;
  try {
    const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
    o.connect(g); g.connect(actx.destination); o.type = P[3];
    o.frequency.setValueAtTime(P[0], t); o.frequency.exponentialRampToValueAtTime(P[1], t + P[2]);
    g.gain.setValueAtTime(P[4], t); g.gain.exponentialRampToValueAtTime(0.0001, t + P[2]);
    o.start(t); o.stop(t + P[2] + 0.02);
  } catch (e) { /* ignore */ }
}

/* ---------------- Spielzustand ---------------- */
let state = 'menu', cheatPrev = null;
let run = null, p = null, CH = CHAPTERS[0];
let enemies = [], pshots = [], ebullets = [], pickups = [], parts = [], texts = [], effects = [], obstacles = [], torches = [];
let critters = [], amb = [], decals = [], toasts = [], lights = [], glowProps = [], emitters = [];
let pendingVolleys = [], levelQueue = 0, roomCleared = false, roomTime = 0, shake = 0, floorCanvas = null, hitStop = 0;
let fade = 0, fadeDir = 0, fadeCb = null, time = 0, selCh = save.chapter || 1, ambT = 0;

/* ---------------- Spielerwerte ---------------- */
function wLvl(it) { return it.lvl || 1; }
function weaponPower(it, lvl) { return WTYPES[it.type].atk * RARITY[it.rar].mult * (1 + ((lvl || wLvl(it)) - 1) * 0.08); }
function wUpCost(it) {
  const L = wLvl(it);
  return { gold: Math.round(60 * Math.pow(1.25, L - 1) * (1 + it.rar * 0.5)), parts: 2 + Math.floor(L * 1.2), runes: L >= 10 ? 1 + Math.floor((L - 10) / 3) : 0 };
}
function salvageValue(it) { return { parts: [3, 8, 20, 50, 120][it.rar] + (wLvl(it) - 1) * 2, gold: RARITY[it.rar].sell }; }
function baseStats() {
  const it = equippedItem(), wt = WTYPES[it.type], ra = RARITY[it.rar], bo = { atk: 0, hp: 0, aspd: 0, crit: 0 };
  const fg = WEAPONS[save.forge.weapon] || WEAPONS[0], ar = ARMORS[save.forge.armor] || ARMORS[0], of = outfitObj(), u = save.up;
  return {
    atk: (20 + save.up.atk * 4) * (1 + fg.pct) * weaponPower(it) * (1 + (of.atk || 0)) * (1 + bo.atk / 100),
    hp: Math.round((400 + save.up.hp * 60) * (1 + ar.pct) * (1 + (of.hp || 0)) * (1 + bo.hp / 100)),
    aspd: 1.5 * (1 + save.up.spd * 0.05) * wt.aspd * (1 + (of.aspd || 0)) * (1 + bo.aspd / 100),
    crit: 0.05 + save.up.crit * 0.02 + wt.crit + ra.crit + bo.crit / 100 + (of.crit || 0),
    item: it, gold: (1 + (of.gold || 0)) * (1 + u.gold * 0.04),
    critMul: 2 + u.critdmg * 0.08, armor: u.armor * 0.015, dodge: u.dodge * 0.01, regen: u.regen * 0.0005, bossMul: 1 + u.boss * 0.04, move: (1 + u.move * 0.015) * (1 + (of.move || 0)), xpMul: 1 + u.xp * 0.04,
    healMul: 1 + u.baldr * 0.05, idun: u.idun * 0.01, hel: u.hel * 0.004, njord: u.njord * 0.02,
  };
}
function recalc() {
  const b = baseStats(), ratio = p.maxHp > 0 ? p.hp / p.maxHp : 1;
  p.atk = b.atk * p.mods.atk; p.atkSpd = b.aspd * p.mods.aspd; p.crit = b.crit + p.mods.crit;
  p.maxHp = b.hp * p.mods.hp; p.hp = Math.max(1, p.maxHp * ratio);
  p.wtype = b.item.type; p.rar = b.item.rar; p.metal = RARITY[b.item.rar].metal; p.rarCol = RARITY[b.item.rar].col; p.elem = b.item.elem || null; p.goldMul = b.gold;
  p.critMul = b.critMul; p.armor = b.armor; p.dodge = b.dodge; p.regen = b.regen; p.bossMul = b.bossMul; p.xpMul = b.xpMul; p.healMul = b.healMul; p.idun = b.idun; p.hel = b.hel; p.njord = b.njord;
  if (p.skills && p.skills.greed) p.goldMul *= 1 + 0.3 * RM('greed');
}
function makePlayer() {
  p = { x: W / 2, y: R.y + R.h - 60, r: 15, hp: 1, maxHp: 1, atk: 1, atkSpd: 1, speed: 190, crit: 0, critMul: 2,
    level: 1, xp: 0, xpNext: 60, skills: {}, mods: { atk: 1, aspd: 1, crit: 0, hp: 1 },
    cd: 0.3, inv: 0, face: 1, moving: false, orbAngle: 0, throwAnim: 0, stepT: 0, rpb: 1, meteors: [], ravens: null, rerolls: 0 };
  recalc(); p.hp = p.maxHp; p.speed *= baseStats().move;
  return p;
}

function startRun(ch, endless) {
  initAudio();
  CH = CHAPTERS[ch - 1];
  run = { ch, room: 0, gold: 0, gems: 0, revived: false, kills: 0, winT: 0, seed: randi(1, 99999), found: 0, chests: [], weapons: [], endless: !!endless };
  makePlayer(); levelQueue = 0; toasts = [];
  $('menu').classList.add('hidden'); $('hudBtns').classList.remove('hidden');
  hidePanel();
  nextRoom();
  state = 'play';
  fade = 1; fadeDir = -1;
  p.rerolls = save.up.frigg || 0;
  if (save.up.bragi) { levelQueue = save.up.bragi; setTimeout(() => { if (state === 'play' && levelQueue > 0) showLevelUp(); }, 600); }
}
function nextRoom() { run.room++; if (run.endless) endlessEnv(); buildRoom(); }

/* ---------------- Raumaufbau ---------------- */
const TEMPLATES = [
  [],
  [[2, 4, 1, 1], [7, 4, 1, 1], [2, 9, 1, 1], [7, 9, 1, 1]],
  [[1, 6, 3, 1], [6, 6, 3, 1]],
  [[4, 5, 2, 2]],
  [[0, 7, 3, 1, 'pit'], [7, 7, 3, 1, 'pit']],
  [[2, 3, 1, 3], [7, 3, 1, 3], [4, 9, 2, 1]],
  [[3, 6, 4, 2, 'pit']],
  [[0, 4, 4, 1], [6, 8, 4, 1]],
  [[1, 2, 1, 1], [8, 3, 1, 1], [4, 6, 1, 1], [6, 10, 1, 1], [2, 10, 1, 1]],
  [[1, 4, 2, 2, 'pit'], [7, 8, 2, 2, 'pit'], [6, 3, 1, 1], [3, 9, 1, 1]],
  [[0, 5, 2, 1], [8, 5, 2, 1], [4, 8, 2, 1, 'pit'], [2, 11, 1, 1], [7, 11, 1, 1]],
];
function makeObstacles(boss) {
  let t;
  if (boss) t = Math.random() < 0.5 ? TEMPLATES[0] : TEMPLATES[1];
  else t = run.room === 1 ? pick([TEMPLATES[1], TEMPLATES[3], TEMPLATES[8]]) : pick(TEMPLATES);
  const mirror = Math.random() < 0.5;
  return t.map(([c, r, w, h, kind]) => {
    const cc = mirror ? 10 - c - w : c;
    return { x: R.x + cc * 50, y: R.y + 20 + r * 50, w: w * 50, h: h * 50, kind: kind || 'rock', seed: Math.random() * 1000 };
  });
}

function buildRoom() {
  enemies = []; pshots = []; ebullets = []; pickups = []; parts = []; texts = []; effects = []; pendingVolleys = [];
  critters = []; amb = []; decals = [];
  roomCleared = false; roomTime = 0;
  p.x = W / 2; p.y = R.y + R.h - 60; p.inv = 1.0; p.cd = 0.5;
  const boss = rk() === 5 || rk() === ROOMS;
  obstacles = makeObstacles(boss);
  torches = [{ x: R.x - 6, y: R.y + 200 }, { x: R.x + R.w + 6, y: R.y + 200 }, { x: R.x - 6, y: R.y + 560 }, { x: R.x + R.w + 6, y: R.y + 560 }];
  floorCanvas = renderFloor();
  hazards = [];
  if (rk() === 5) {
    if (LORDS[run.ch]) { const c = spawnChampion(); toast(`{warn} ${c.name} stellt sich dir!`, '#ff8a6a'); }
    else { const m = spawnEnemy('mole', W / 2, R.y + 230); m.mv = clamp(run.endless ? 1 + (run.room / 10 | 0) % 3 : run.ch, 1, 3); m.name = molePal(m).name; toast(`{warn} ${m.name}!`, '#ff8a6a'); }
  }
  else if (rk() === ROOMS) { if (LORDS[run.ch]) spawnLord(); else spawnEnemy('king', W / 2, R.y + 230); toast(`{warn} ${CH.boss} erwacht!`, '#ff8a6a'); }
  else {
    const pool = CH.enemies.slice(0, Math.min(CH.enemies.length, 3 + Math.floor(run.room * 0.6)));
    const n = run.endless ? Math.min(6 + Math.floor(run.room * 0.25), 16) : Math.min(5 + Math.floor(run.room * 0.7) + Math.floor((run.ch - 1) * 0.6), 15);
    for (let i = 0; i < n; i++) { const s = findSpawn(); spawnEnemy(pick(pool), s.x, s.y); }
    if (run.room >= 2 && Math.random() < 0.45) {
      const nE = run.ch >= 6 && Math.random() < 0.3 ? 2 : 1;
      for (let k = 0; k < nE; k++) { const cand = enemies.filter(e => !e.boss && !e.elite && e.type !== 'slimeS'); if (cand.length) makeElite(pick(cand)); }
      toast(nE > 1 ? '{crown} Zwei Elite-Gegner lauern hier!' : '{crown} Ein Elite-Gegner lauert hier!', '#ffcf6b');
    }
    if (run.room >= 2 && Math.random() < 0.24) {
      const s = findSpawn(); spawnEnemy('treasure', s.x, s.y);
      toast('{sack} Ein Schatzkobold! Schnapp ihn dir!', '#ffe14a'); sfx('alarm');
    }
    if (run.room >= 2 && Math.random() < 0.06) spawnMimic();
  }
  spawnCritters();
  if (run.room > 1) runeOnRoom();
  for (let i = 0; i < 34; i++) amb.push({ k: 'dust', x: rand(R.x, R.x + R.w), y: rand(R.y, R.y + R.h), vx: rand(-6, 6), vy: rand(-8, 2), ph: rand(0, TAU), s: rand(0.8, 2) });
}

function blockedAt(x, y, r, includePits) {
  for (const o of obstacles) {
    if (o.kind === 'pit' && !includePits) continue;
    const nx = clamp(x, o.x, o.x + o.w), ny = clamp(y, o.y, o.y + o.h);
    if ((x - nx) ** 2 + (y - ny) ** 2 < r * r) return true;
  }
  return false;
}
function findSpawn() {
  for (let i = 0; i < 80; i++) {
    const x = rand(R.x + 40, R.x + R.w - 40), y = rand(R.y + 60, R.y + R.h * 0.66);
    if (!blockedAt(x, y, 28, true) && Math.hypot(x - p.x, y - p.y) > 230) return { x, y };
  }
  return { x: rand(R.x + 60, R.x + R.w - 60), y: R.y + 80 };
}
function diffMult() {
  const c = run.ch - 1;
  return { hp: (1 + c * 0.7 + c * c * 0.012) * (1 + (run.room - 1) * 0.09) * 1.35, dmg: (1 + c * 0.36 + c * c * 0.004) * (1 + (run.room - 1) * 0.04) * 1.3 };
}
function spawnEnemy(type, x, y, spawnT = 0.6) {
  const d = EN[type], m = diffMult();
  const e = { type, x, y, r: d.r, hp: d.hp * m.hp, maxHp: d.hp * m.hp, dmg: d.dmg * m.dmg, speed: d.speed,
    fly: !!d.fly, boss: !!d.boss, passive: !!d.passive, xp: d.xp, gold: d.gold, jewels: d.jewels || 0, name: d.name,
    t: rand(0.6, 1.6), state: 'idle', vx: 0, vy: 0, spawnT, burn: 0, burnDps: 0, burnTick: 0, slow: 0, flash: 0,
    seed: Math.random() * 100, orbCd: 0, under: false, ang: rand(0, TAU), n: 0, cycle: 0, elite: false, life: 14, fleeOff: 0 };
  if (type === 'king') e.name = CH.boss;
  if (type === 'golem' || type === 'king') { e.poly = []; for (let i = 0; i < 9; i++) e.poly.push(rand(0.82, 1.05)); }
  if (spawnT > 0.3) effects.push({ type: 'ring', x, y, r: d.r * 2, life: 0.5, max: 0.5, col: '160,120,80' });
  enemies.push(e);
  return e;
}
function makeElite(e) {
  e.elite = true; e.r *= 1.25; e.maxHp *= 3.2; e.hp = e.maxHp; e.dmg *= 1.3; e.xp *= 3; e.gold *= 4; e.name = 'Elite: ' + e.name;
}

/* ---------------- Kleintiere ---------------- */
function spawnCritters() {
  const n = randi(2, 4);
  for (let i = 0; i < n; i++) {
    let x = 0, y = 0;
    for (let k = 0; k < 40; k++) { x = rand(R.x + 30, R.x + R.w - 30); y = rand(R.y + 40, R.y + R.h - 40); if (!blockedAt(x, y, 10, true)) break; }
    critters.push({ kind: CH.critter, x, y, r: 6, ang: rand(0, TAU), speed: rand(35, 65), t: rand(0.5, 2.5), pause: 0, anim: 0, flee: 0 });
  }
}

/* ---------------- Boden & Wände vorrendern ---------------- */
function renderFloor() {
  const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2;
  const g = c.getContext('2d'); g.scale(2, 2);
  const rng = mulberry32(run.ch * 1000 + run.room * 17 + run.seed);
  const rr_ = (a, b) => a + rng() * (b - a);
  lights = []; glowProps = []; emitters = [];
  // --- Felswand ---
  g.fillStyle = CH.wall; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 520; i++) {
    const x = rng() * W, y = rng() * H;
    if (x > R.x + 6 && x < R.x + R.w - 6 && y > R.y + 6 && y < R.y + R.h - 6) continue;
    stoneBlob(g, x, y, rr_(5, 20), shade(CH.wall, rr_(-6, 24)), rng);
  }
  for (let i = 0; i < 40; i++) {
    const x = rng() * W, y = rng() * H;
    if (x > R.x - 4 && x < R.x + R.w + 4 && y > R.y - 4 && y < R.y + R.h + 4) continue;
    g.fillStyle = CH.accent; g.save(); g.translate(x, y); g.rotate(rng() * 3); g.fillRect(-2, -2, 4, 4); g.restore();
    g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x - 0.6, y - 0.6, 1.2, 1.2);
  }
  // --- Boden ---
  g.fillStyle = shade(CH.floor, -36); g.fillRect(R.x, R.y, R.w, R.h);
  g.save(); g.beginPath(); g.rect(R.x, R.y, R.w, R.h); g.clip();
  for (let row = 0; row * 50 < R.h; row++) {
    const off = (row % 2) * 25;
    for (let x = R.x - off; x < R.x + R.w; x += 50) floorTile(g, x + 1, R.y + row * 50 + 1, 48, 48, rng);
  }
  if (run.ch === 1) {
    for (let i = 0; i < 12; i++) {
      const nearWall = rng() < 0.6;
      const cx = nearWall ? (rng() < 0.5 ? R.x + rr_(0, 40) : R.x + R.w - rr_(0, 40)) : R.x + rng() * R.w, cy = R.y + rng() * R.h;
      for (let k = 0; k < 14; k++) { g.fillStyle = `rgba(${70 + rng() * 30 | 0},${110 + rng() * 50 | 0},45,${rr_(0.12, 0.32)})`; circ(g, cx + rr_(-20, 20), cy + rr_(-14, 14), rr_(3, 9)); }
    }
  } else if (run.ch === 2) {
    for (let i = 0; i < 5; i++) {
      const cx = R.x + 40 + rng() * (R.w - 80), cy = R.y + 40 + rng() * (R.h - 80), rx = rr_(16, 34), ry = rr_(9, 16);
      g.fillStyle = 'rgba(10,30,60,.55)'; ell(g, cx, cy, rx, ry);
      g.strokeStyle = 'rgba(140,220,255,.35)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, Math.PI * 1.1, Math.PI * 1.7); g.stroke();
      g.fillStyle = 'rgba(200,240,255,.25)'; ell(g, cx - rx * 0.3, cy - ry * 0.3, rx * 0.25, ry * 0.15);
    }
  } else {
    g.save(); g.shadowColor = '#ff5a1a'; g.shadowBlur = 10; g.strokeStyle = '#ff7a2a'; g.lineWidth = 1.8;
    for (let i = 0; i < 10; i++) {
      let x = R.x + rng() * R.w, y = R.y + rng() * R.h; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += rr_(-22, 22); y += rr_(-22, 22); g.lineTo(x, y); }
      g.stroke(); emitters.push({ x, y, k: 'ember' });
    }
    g.restore();
    for (let i = 0; i < 80; i++) { g.fillStyle = `rgba(160,150,140,${rr_(0.08, 0.25)})`; circ(g, R.x + rng() * R.w, R.y + rng() * R.h, rr_(0.8, 2.2)); }
  }
  for (let i = 0; i < 70; i++) {
    const x = R.x + rng() * R.w, y = R.y + rng() * R.h, s = rr_(1.5, 4);
    g.fillStyle = 'rgba(0,0,0,.35)'; ell(g, x + 0.8, y + 1, s, s * 0.7);
    g.fillStyle = shade(CH.rock, rr_(-10, 25)); ell(g, x, y, s, s * 0.7);
    g.fillStyle = 'rgba(255,255,255,.18)'; ell(g, x - s * 0.3, y - s * 0.3, s * 0.4, s * 0.25);
  }
  if (rng() < 0.55) drawRails(g, W / 2);
  g.restore();
  // Wandschatten
  const sh = (x, y, w, h, x0, y0, x1, y1, a = 0.6) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x, y, w, h); };
  sh(R.x, R.y, R.w, 50, 0, R.y, 0, R.y + 50, 0.7);
  sh(R.x, R.y, 34, R.h, R.x, 0, R.x + 34, 0);
  sh(R.x + R.w - 34, R.y, 34, R.h, R.x + R.w, 0, R.x + R.w - 34, 0);
  sh(R.x, R.y + R.h - 20, R.w, 20, 0, R.y + R.h, 0, R.y + R.h - 20, 0.4);
  // Hindernisse
  for (const o of obstacles) { g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, o.x + 4, o.y + 8, o.w, o.h, 12); g.fill(); }
  for (const o of obstacles) if (o.kind === 'pit') drawPit(g, o, rng);
  // Deko
  placeProps(g, rng);
  for (const o of obstacles) if (o.kind === 'rock') for (let y = o.y; y < o.y + o.h; y += 50) for (let x = o.x; x < o.x + o.w; x += 50) drawRock(g, x, y, rng);
  // obere Mauer
  topWall(g, rng);
  // Stützbalken an den Seiten
  for (let y = R.y + 40; y < R.y + R.h - 40; y += 180) for (const bx of [R.x - 17, R.x + R.w + 2]) beam(g, bx, y, 15, 96);
  // Vignette
  const vg = g.createRadialGradient(W / 2, R.y + R.h / 2, R.h * 0.3, W / 2, R.y + R.h / 2, R.h * 0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.4)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  return c;
}
function stoneBlob(g, x, y, r, col, rng) {
  g.beginPath();
  const n = 7;
  for (let i = 0; i < n; i++) { const a = i / n * TAU, k = 0.7 + rng() * 0.4; const px = x + Math.cos(a) * r * k, py = y + Math.sin(a) * r * k * 0.8; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.2; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.07)'; ell(g, x - r * 0.25, y - r * 0.3, r * 0.45, r * 0.22);
}
function floorTile(g, x, y, w, h, rng) {
  const base = shade(CH.floor, (rng() - 0.6) * 22);
  g.fillStyle = base; g.fillRect(x, y, w, h);
  for (let i = 0; i < 26; i++) { g.fillStyle = rng() < 0.5 ? `rgba(255,255,255,${0.03 + rng() * 0.07})` : `rgba(0,0,0,${0.05 + rng() * 0.12})`; g.fillRect(x + rng() * w, y + rng() * h, 1 + rng() * 2, 1 + rng() * 2); }
  if (rng() < 0.3) { const gr = g.createRadialGradient(x + w / 2, y + h / 2, 2, x + w / 2, y + h / 2, w * 0.6); gr.addColorStop(0, 'rgba(255,255,255,.06)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x, y, w, h); }
  g.fillStyle = 'rgba(255,255,255,.09)'; g.fillRect(x, y, w, 2); g.fillRect(x, y, 2, h);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x, y + h - 2, w, 2); g.fillRect(x + w - 2, y, 2, h);
  if (rng() < 0.18) {
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.2; let cx = x + rng() * w, cy = y + rng() * h; g.beginPath(); g.moveTo(cx, cy);
    for (let k = 0; k < 4; k++) { cx = clamp(cx + (rng() - 0.5) * 22, x, x + w); cy = clamp(cy + (rng() - 0.5) * 22, y, y + h); g.lineTo(cx, cy); }
    g.stroke();
  }
  if (rng() < 0.08) {
    for (let k = 0; k < 5; k++) { const ox = x + 8 + rng() * (w - 16), oy = y + 8 + rng() * (h - 16); g.fillStyle = CH.accent; g.globalAlpha = 0.75; g.fillRect(ox, oy, 2.5, 2.5); g.globalAlpha = 1; g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(ox, oy, 1, 1); }
  }
}
function drawRails(g, x) {
  for (let y = R.y + 4; y < R.y + R.h; y += 24) {
    rr(g, x - 23, y, 46, 9, 2); g.fillStyle = '#5a3a22'; g.fill();
    g.fillStyle = '#7a5232'; g.fillRect(x - 22, y, 44, 2); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 22, y + 7, 44, 2);
    g.fillStyle = '#2a2a2a'; circ(g, x - 13, y + 4.5, 1.1); circ(g, x + 13, y + 4.5, 1.1);
  }
  for (const rx of [x - 15, x + 11]) {
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(rx + 1, R.y, 5, R.h);
    g.fillStyle = '#80868c'; g.fillRect(rx, R.y, 4, R.h);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(rx, R.y, 1.4, R.h);
  }
}
function beam(g, x, y, w, h) {
  g.fillStyle = '#4e321d'; g.fillRect(x, y, w, h);
  g.fillStyle = '#6e4a2c'; g.fillRect(x, y, 4, h);
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; for (let yy = y + 8; yy < y + h; yy += 14) ln(g, x + 6, yy, x + w - 2, yy + 3);
  g.fillStyle = '#2a2a2a'; circ(g, x + w / 2, y + 6, 1.6); circ(g, x + w / 2, y + h - 6, 1.6);
  g.strokeStyle = '#000'; g.lineWidth = 1; g.strokeRect(x, y, w, h);
}
function topWall(g, rng) {
  const y0 = R.y - 58, y1 = R.y - 2;
  g.fillStyle = shade(CH.wall, -8); g.fillRect(R.x - 18, y0, R.w + 36, y1 - y0);
  for (let row = 0, y = y0; y < y1; row++, y += 14) {
    let x = R.x - 18 - (row % 2) * 18;
    while (x < R.x + R.w + 18) {
      const bw = 28 + rng() * 18;
      const col = shade(CH.wall, 18 + rng() * 22);
      rr(g, x + 1, y + 1, bw - 2, 12, 2); g.fillStyle = col; g.fill();
      g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 2, y + 1.5, bw - 5, 1.5);
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 2, y + 11, bw - 4, 1.5);
      if (rng() < 0.12) { g.fillStyle = CH.accent; g.globalAlpha = 0.8; circ(g, x + bw * rng(), y + 4 + rng() * 6, 1.4); g.globalAlpha = 1; }
      if (run.ch === 1 && rng() < 0.15) { g.fillStyle = 'rgba(90,140,60,.45)'; circ(g, x + bw * rng(), y + 10, 3 + rng() * 3); }
      x += bw;
    }
  }
  const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, 'rgba(0,0,0,.6)'); gr.addColorStop(0.4, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(R.x - 18, y0, R.w + 36, y1 - y0);
  g.fillStyle = '#4e321d'; g.fillRect(R.x - 18, R.y - 8, R.w + 36, 10); g.fillStyle = '#6e4a2c'; g.fillRect(R.x - 18, R.y - 8, R.w + 36, 3);
  g.fillStyle = '#2a2a2a'; for (let x = R.x; x < R.x + R.w; x += 60) circ(g, x, R.y - 3, 1.6);
  for (const lx of [R.x + 90, R.x + R.w - 90]) {
    g.strokeStyle = '#3a3a3a'; g.lineWidth = 1.5; ln(g, lx, y0 + 6, lx, y0 + 22);
    rr(g, lx - 6, y0 + 22, 12, 15, 3); g.fillStyle = '#2a2420'; g.fill(); g.strokeStyle = '#000'; g.stroke();
    g.fillStyle = '#ffd27a'; g.fillRect(lx - 3.5, y0 + 25, 7, 9);
    lights.push({ x: lx, y: y0 + 30, r: 120, a: 0.7 }); glowProps.push({ x: lx, y: y0 + 30, r: 30, col: '255,200,120', sp: 6 });
  }
}
function drawPit(g, o, rng) {
  if (CH.pit === 'lava') {
    g.fillStyle = '#1a0805'; rr(g, o.x - 4, o.y - 4, o.w + 8, o.h + 8, 12); g.fill();
    const gr = g.createLinearGradient(o.x, o.y, o.x, o.y + o.h); gr.addColorStop(0, (CH.lava || ['#ff9a2a'])[0]); gr.addColorStop(1, (CH.lava || [0, '#b8280a'])[1]);
    g.fillStyle = gr; rr(g, o.x + 2, o.y + 2, o.w - 4, o.h - 4, 9); g.fill();
    g.fillStyle = 'rgba(80,20,5,.5)';
    for (let i = 0; i < o.w * o.h / 700; i++) ell(g, o.x + 10 + rng() * (o.w - 20), o.y + 10 + rng() * (o.h - 20), 4 + rng() * 9, 2 + rng() * 4);
    g.strokeStyle = '#3a1a0f'; g.lineWidth = 3; rr(g, o.x, o.y, o.w, o.h, 10); g.stroke();
    lights.push({ x: o.x + o.w / 2, y: o.y + o.h / 2, r: Math.max(o.w, o.h) * 0.9, a: 0.9 });
    for (let i = 0; i < 3; i++) emitters.push({ x: o.x + 10 + rng() * (o.w - 20), y: o.y + 10 + rng() * (o.h - 20), k: 'ember' });
  } else if (CH.pit === 'ice') {
    g.fillStyle = '#05080e'; rr(g, o.x, o.y, o.w, o.h, 10); g.fill();
    const gr = g.createLinearGradient(o.x, o.y, o.x, o.y + 36); gr.addColorStop(0, '#8ab8d8'); gr.addColorStop(1, 'rgba(20,40,70,0)');
    g.fillStyle = gr; g.fillRect(o.x + 2, o.y, o.w - 4, 36);
    for (let i = 0; i < (o.w + o.h) / 12; i++) { const ex = rng() < 0.5 ? o.x + rng() * o.w : (rng() < 0.5 ? o.x : o.x + o.w), ey = rng() < 0.5 ? (rng() < 0.5 ? o.y : o.y + o.h) : o.y + rng() * o.h; stoneBlob(g, ex, ey, 3 + rng() * 5, rng() < 0.5 ? '#dff2fc' : '#a8cce4', rng); }
    for (let i = 0; i < 3; i++) crystalSpike(g, o.x + 10 + rng() * (o.w - 20), o.y + o.h + 2, '#cfeaff', 8 + rng() * 8, rng() - 0.5);
    lights.push({ x: o.x + o.w / 2, y: o.y + o.h / 2, r: Math.max(o.w, o.h) * 0.7, a: 0.35 });
  } else if (CH.pit === 'water') {
    g.fillStyle = '#0a111e'; rr(g, o.x - 4, o.y - 4, o.w + 8, o.h + 8, 12); g.fill();
    const gr = g.createLinearGradient(o.x, o.y, o.x, o.y + o.h); gr.addColorStop(0, '#0f3e62'); gr.addColorStop(1, '#081d33');
    g.fillStyle = gr; rr(g, o.x + 2, o.y + 2, o.w - 4, o.h - 4, 9); g.fill();
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(o.x + 4, o.y + 2, o.w - 8, 10);
    for (let i = 0; i < (o.w + o.h) / 20; i++) { const ex = rng() < 0.5 ? o.x + rng() * o.w : (rng() < 0.5 ? o.x : o.x + o.w), ey = rng() < 0.5 ? (rng() < 0.5 ? o.y : o.y + o.h) : o.y + rng() * o.h; stoneBlob(g, ex, ey, 3 + rng() * 4, shade(CH.rock, rng() * 20), rng); }
  } else {
    g.fillStyle = '#000'; rr(g, o.x, o.y, o.w, o.h, 10); g.fill();
    const gr = g.createLinearGradient(o.x, o.y, o.x, o.y + 28); gr.addColorStop(0, shade(CH.floor, -30)); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(o.x + 2, o.y, o.w - 4, 28);
    for (let i = 0; i < (o.w + o.h) / 14; i++) { const t = rng(); const ex = o.x + t * o.w, ey = rng() < 0.5 ? o.y : o.y + o.h; stoneBlob(g, ex, ey, 3 + rng() * 5, shade(CH.floor, rng() * 25 - 10), rng); }
    for (let i = 0; i < (o.h) / 14; i++) { const ey = o.y + rng() * o.h, ex = rng() < 0.5 ? o.x : o.x + o.w; stoneBlob(g, ex, ey, 3 + rng() * 5, shade(CH.floor, rng() * 25 - 10), rng); }
  }
}
function drawRock(g, x, y, rng) {
  const cx = x + 25, cy = y + 24, n = 9;
  const pts = []; for (let i = 0; i < n; i++) { const a = i / n * TAU - Math.PI / 2, k = 0.82 + rng() * 0.22; pts.push([cx + Math.cos(a) * 24 * k, cy + Math.sin(a) * 21 * k]); }
  g.fillStyle = 'rgba(0,0,0,.4)'; ell(g, cx + 2, cy + 16, 24, 8);
  g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px, py + 5) : g.moveTo(px, py + 5)); g.closePath(); g.fillStyle = shade(CH.rock, -40); g.fill();
  g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath();
  const gr = g.createLinearGradient(cx - 20, cy - 20, cx + 20, cy + 20); gr.addColorStop(0, shade(CH.rock, 30)); gr.addColorStop(1, shade(CH.rock, -25));
  g.fillStyle = gr; g.fill(); g.strokeStyle = '#120c08'; g.lineWidth = 1.6; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.moveTo(pts[7][0], pts[7][1]); g.lineTo(pts[8][0], pts[8][1]); g.lineTo(pts[0][0], pts[0][1]); g.lineTo(cx, cy - 4); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.moveTo(pts[3][0], pts[3][1]); g.lineTo(pts[4][0], pts[4][1]); g.lineTo(pts[5][0], pts[5][1]); g.lineTo(cx, cy + 3); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx - 10, cy); g.lineTo(cx - 2, cy + 6); g.lineTo(cx + 9, cy + 1); g.stroke();
  if (run.ch === 1) { g.fillStyle = 'rgba(90,150,60,.7)'; for (let i = 0; i < 6; i++) circ(g, cx - 12 + rng() * 24, cy - 16 + rng() * 6, 2 + rng() * 3); }
  if (run.ch === 2 && rng() < 0.6) { crystalSpike(g, cx + rr2(rng, -8, 8), cy - 8, CH.accent, 12 + rng() * 6, rr2(rng, -0.4, 0.4)); glowProps.push({ x: cx, y: cy - 14, r: 22, col: '127,227,255', sp: 2 + rng() * 2 }); }
  if (run.ch === 3) { g.save(); g.shadowColor = '#ff6a1a'; g.shadowBlur = 6; g.strokeStyle = '#ff7a2a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx - 12, cy - 6); g.lineTo(cx - 4, cy); g.lineTo(cx + 2, cy - 8); g.lineTo(cx + 12, cy - 2); g.stroke(); g.restore(); }
  for (let i = 0; i < 3; i++) if (rng() < 0.6) { const ox = cx - 12 + rng() * 24, oy = cy - 8 + rng() * 16; g.fillStyle = CH.accent; g.fillRect(ox, oy, 3, 3); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(ox, oy, 1.2, 1.2); }
}
function rr2(rng, a, b) { return a + rng() * (b - a); }

/* Deko-Objekte */
function placeProps(g, rng) {
  const n = 5 + Math.floor(rng() * 4), placed = [];
  for (let i = 0; i < n; i++) {
    let x = 0, y = 0, ok = false;
    for (let k = 0; k < 30 && !ok; k++) {
      const side = rng();
      if (side < 0.4) { x = R.x + 22 + rng() * 40; y = R.y + 60 + rng() * (R.h - 140); }
      else if (side < 0.8) { x = R.x + R.w - 22 - rng() * 40; y = R.y + 60 + rng() * (R.h - 140); }
      else { x = R.x + 40 + rng() * (R.w - 80); y = R.y + 22 + rng() * 30; }
      ok = !blockedAt(x, y, 28, true) && Math.hypot(x - W / 2, y - (R.y + R.h - 60)) > 100 && !(Math.abs(x - W / 2) < 80 && y < R.y + 110)
        && Math.abs(x - W / 2) > 34 && placed.every(q => Math.hypot(q.x - x, q.y - y) > 50);
    }
    if (!ok) continue;
    placed.push({ x, y });
    drawProp(g, pick2(CH.props, rng), x, y, rng);
  }
}
function pick2(a, rng) { return a[Math.floor(rng() * a.length)]; }
function drawProp(g, kind, x, y, rng) {
  g.lineJoin = 'round'; g.lineWidth = 1.3;
  const shadow = (w, h) => { g.fillStyle = 'rgba(0,0,0,.35)'; ell(g, x + 2, y + h, w, w * 0.35); };
  switch (kind) {
    case 'barrel': {
      shadow(12, 11);
      const gr = g.createLinearGradient(x - 11, 0, x + 11, 0); gr.addColorStop(0, '#5a3418'); gr.addColorStop(0.45, '#9a6234'); gr.addColorStop(1, '#4a2a12');
      rr(g, x - 11, y - 14, 22, 26, 7); fs(g, gr, OL);
      g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; for (const k of [-5, 0, 5]) ln(g, x + k, y - 12, x + k, y + 10);
      g.fillStyle = '#4a4a4a'; g.fillRect(x - 11, y - 8, 22, 2.5); g.fillRect(x - 11, y + 4, 22, 2.5);
      g.fillStyle = '#6e4a2a'; ell(g, x, y - 14, 10, 3.2); g.strokeStyle = OL; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y - 14, 10, 3.2, 0, 0, TAU); g.stroke();
      break;
    }
    case 'crate': {
      shadow(13, 12);
      rr(g, x - 12, y - 12, 24, 24, 2); fs(g, '#8a5a2e', OL);
      g.strokeStyle = '#5a3818'; g.lineWidth = 3; ln(g, x - 10, y - 10, x + 10, y + 10); ln(g, x + 10, y - 10, x - 10, y + 10);
      g.strokeStyle = '#6e4622'; g.lineWidth = 2.5; g.strokeRect(x - 10.5, y - 10.5, 21, 21);
      g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x - 11, y - 11, 22, 2);
      if (rng() < 0.5) { rr(g, x - 7, y - 26, 16, 14, 2); fs(g, '#7a4e26', OL); g.strokeStyle = '#5a3818'; g.lineWidth = 2; g.strokeRect(x - 5.5, y - 24.5, 13, 11); }
      break;
    }
    case 'cart': {
      shadow(18, 12);
      g.fillStyle = '#1e1e1e'; circ(g, x - 11, y + 9, 5); circ(g, x + 11, y + 9, 5); g.fillStyle = '#555'; circ(g, x - 11, y + 9, 2); circ(g, x + 11, y + 9, 2);
      g.beginPath(); g.moveTo(x - 18, y - 8); g.lineTo(x + 18, y - 8); g.lineTo(x + 14, y + 8); g.lineTo(x - 14, y + 8); g.closePath(); fs(g, '#5a5f66', OL);
      g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(x - 17, y - 8, 34, 2.5);
      g.fillStyle = '#3a3e44'; g.fillRect(x - 15, y - 1, 30, 2);
      for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? CH.accent : shade(CH.rock, 10); circ(g, x - 12 + i * 5, y - 10 - (i % 3), 4); }
      g.fillStyle = 'rgba(255,255,255,.5)'; circ(g, x - 8, y - 12, 1); circ(g, x + 6, y - 11, 1);
      break;
    }
    case 'bones': {
      g.fillStyle = '#e6dccb'; g.strokeStyle = OL; g.lineWidth = 1;
      for (const [a, l] of [[0.5, 14], [-0.6, 12], [1.9, 10]]) { g.save(); g.translate(x + rr2(rng, -6, 6), y + rr2(rng, -3, 5)); g.rotate(a); rr(g, -l / 2, -1.5, l, 3, 1.5); fs(g, '#e6dccb', OL); circ(g, -l / 2, -1.5, 2); circ(g, -l / 2, 1.5, 2); circ(g, l / 2, -1.5, 2); circ(g, l / 2, 1.5, 2); g.restore(); }
      g.beginPath(); g.arc(x + 6, y - 6, 6.5, 0, TAU); fs(g, '#efe6d6', OL);
      g.fillStyle = '#efe6d6'; g.fillRect(x + 3, y - 2, 6, 4); g.strokeRect(x + 3, y - 2, 6, 4);
      g.fillStyle = '#1a1410'; circ(g, x + 3.8, y - 6.5, 1.8); circ(g, x + 8.2, y - 6.5, 1.8); g.fillRect(x + 5.5, y - 3.5, 1, 1.5);
      break;
    }
    case 'mushroom': {
      for (let i = 0; i < 4; i++) {
        const mx = x + rr2(rng, -12, 12), my = y + rr2(rng, -6, 8), s = rr2(rng, 0.6, 1.2);
        g.fillStyle = 'rgba(0,0,0,.3)'; ell(g, mx + 1, my + 5 * s, 5 * s, 2 * s);
        rr(g, mx - 1.6 * s, my - 2 * s, 3.2 * s, 7 * s, 1.2); fs(g, '#e8e0c8', OL);
        g.beginPath(); g.ellipse(mx, my - 2 * s, 6 * s, 4 * s, 0, Math.PI, 0); g.closePath(); fs(g, CH.mush, OL);
        g.fillStyle = 'rgba(255,255,255,.6)'; circ(g, mx - 2 * s, my - 4 * s, 0.9 * s); circ(g, mx + 2 * s, my - 3.5 * s, 0.7 * s);
      }
      const c = hexRgb(CH.mush);
      glowProps.push({ x, y: y - 2, r: 34, col: c, sp: 1.5 + rng() * 2 }); lights.push({ x, y, r: 70, a: 0.55 });
      emitters.push({ x, y: y - 4, k: 'spore' });
      break;
    }
    case 'pickaxe': {
      g.fillStyle = 'rgba(0,0,0,.3)'; ell(g, x + 4, y + 6, 10, 3);
      g.save(); g.translate(x, y); g.rotate(0.5); drawWeaponShape(g, 'pick', '#9aa3ab', null); g.restore();
      break;
    }
    case 'lantern': {
      shadow(8, 10);
      g.strokeStyle = '#2a2a2a'; g.lineWidth = 2; ln(g, x, y + 10, x, y - 14);
      rr(g, x - 6, y - 26, 12, 13, 3); fs(g, '#2a2420', OL);
      g.fillStyle = '#ffd27a'; g.fillRect(x - 3.5, y - 23, 7, 8);
      lights.push({ x, y: y - 18, r: 110, a: 0.7 }); glowProps.push({ x, y: y - 19, r: 26, col: '255,200,120', sp: 7 });
      break;
    }
    case 'crystals': {
      g.fillStyle = 'rgba(0,0,0,.3)'; ell(g, x + 2, y + 6, 14, 4);
      stoneBlob(g, x, y + 3, 10, shade(CH.rock, -10), rng);
      for (let i = 0; i < 4; i++) crystalSpike(g, x + rr2(rng, -8, 8), y + 4, CH.accent, rr2(rng, 10, 22), rr2(rng, -0.6, 0.6));
      glowProps.push({ x, y: y - 6, r: 34, col: '127,227,255', sp: 2 + rng() * 2 }); lights.push({ x, y: y - 6, r: 80, a: 0.6 });
      break;
    }
    case 'anvil': {
      shadow(15, 10);
      rr(g, x - 5, y - 3, 10, 11, 1); fs(g, '#3a3a40', OL);
      g.beginPath(); g.moveTo(x - 14, y - 9); g.lineTo(x + 10, y - 9); g.quadraticCurveTo(x + 18, y - 9, x + 19, y - 6); g.lineTo(x + 8, y - 3); g.lineTo(x - 10, y - 3); g.closePath(); fs(g, '#5a5a62', OL);
      g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x - 12, y - 9, 20, 1.5);
      rr(g, x - 9, y + 7, 18, 4, 1); fs(g, '#2a2a30', OL);
      rr(g, x - 5, y - 12.5, 10, 3.5, 1.5); fs(g, '#ff9a3a', '#7a2a08');
      glowProps.push({ x, y: y - 11, r: 20, col: '255,150,60', sp: 3 });
      break;
    }
    case 'runestone': {
      shadow(11, 12);
      g.beginPath(); g.moveTo(x - 9, y + 12); g.lineTo(x - 10, y - 10); g.quadraticCurveTo(x, y - 23, x + 10, y - 10); g.lineTo(x + 9, y + 12); g.closePath();
      const gr = g.createLinearGradient(x - 10, 0, x + 10, 0); gr.addColorStop(0, shade(CH.rock, 18)); gr.addColorStop(1, shade(CH.rock, -28)); fs(g, gr, OL);
      g.save(); g.shadowColor = CH.accent; g.shadowBlur = 6; g.strokeStyle = CH.accent; g.lineWidth = 1.4; g.lineCap = 'round';
      drawRune(g, Math.floor(rng() * 6), x, y - 7, 1.1); drawRune(g, Math.floor(rng() * 6), x, y + 5, 0.9); g.restore();
      glowProps.push({ x, y: y - 2, r: 22, col: hexRgb(CH.accent), sp: 1.5 + rng() });
      break;
    }
    case 'roots': {
      for (let i = 0; i < 4; i++) {
        const a = rr2(rng, -2.8, -0.3), L = rr2(rng, 18, 32), ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L * 0.5 + 10;
        for (const [lw, c] of [[7, OL], [4.5, '#5a4028']]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + ex) / 2, y - 8, ex, ey); g.stroke(); }
      }
      g.beginPath(); g.ellipse(x, y, 9, 6, 0, 0, TAU); g.lineWidth = 1.3; fs(g, '#6a4a2a', OL);
      g.fillStyle = CH.accent; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(x + rr2(rng, -12, 12), y + rr2(rng, -9, 4), 2, 3.5, rr2(rng, -1, 1), 0, TAU); g.fill(); }
      break;
    }
    case 'obsidian': {
      g.fillStyle = 'rgba(0,0,0,.3)'; ell(g, x + 2, y + 6, 14, 4);
      for (let i = 0; i < 4; i++) crystalSpike(g, x + rr2(rng, -9, 9), y + 4, '#1e1618', rr2(rng, 10, 20), rr2(rng, -0.6, 0.6));
      g.save(); g.shadowColor = '#ff5a1a'; g.shadowBlur = 8; g.strokeStyle = '#ff7a2a'; g.lineWidth = 1.2; ln(g, x - 6, y + 4, x + 6, y + 3); g.restore();
      glowProps.push({ x, y, r: 26, col: '255,110,30', sp: 3 });
      break;
    }
  }
}
function hexRgb(h) { const n = parseInt(h.slice(1), 16); return `${n >> 16},${n >> 8 & 255},${n & 255}`; }
/* ---------------- Eingabe ---------------- */
const keys = {};
window.addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
  if (e.key === 'Escape') { if (state === 'play') showPause(); }
});
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
let joy = null;
function toLogical(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale }; }
cv.addEventListener('pointerdown', e => {
  initAudio();
  if (state !== 'play') return;
  const q = toLogical(e);
  joy = { id: e.pointerId, ox: q.x, oy: q.y, x: q.x, y: q.y };
  try { cv.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
});
cv.addEventListener('pointermove', e => {
  if (!joy || e.pointerId !== joy.id) return;
  const q = toLogical(e); joy.x = q.x; joy.y = q.y;
  const dx = joy.x - joy.ox, dy = joy.y - joy.oy, d = Math.hypot(dx, dy);
  if (d > 70) { joy.ox = joy.x - dx / d * 70; joy.oy = joy.y - dy / d * 70; }
});
const endJoy = e => { if (joy && e.pointerId === joy.id) joy = null; };
cv.addEventListener('pointerup', endJoy); cv.addEventListener('pointercancel', endJoy);
function getInput() {
  let x = 0, y = 0;
  if (keys['a'] || keys['arrowleft']) x -= 1; if (keys['d'] || keys['arrowright']) x += 1;
  if (keys['w'] || keys['arrowup']) y -= 1; if (keys['s'] || keys['arrowdown']) y += 1;
  if (x || y) { const d = Math.hypot(x, y); return { x: x / d, y: y / d }; }
  if (joy) {
    const dx = joy.x - joy.ox, dy = joy.y - joy.oy, d = Math.hypot(dx, dy);
    if (d < 6) return { x: 0, y: 0 };
    const m = Math.min(1, d / 50); return { x: dx / d * m, y: dy / d * m };
  }
  return { x: 0, y: 0 };
}

/* ---------------- Physik-Helfer ---------------- */
function pushOut(e, o) {
  const nx = clamp(e.x, o.x, o.x + o.w), ny = clamp(e.y, o.y, o.y + o.h);
  const dx = e.x - nx, dy = e.y - ny, d = Math.hypot(dx, dy);
  if (d >= e.r) return false;
  if (d === 0) {
    const l = e.x - o.x, r = o.x + o.w - e.x, t = e.y - o.y, b = o.y + o.h - e.y, m = Math.min(l, r, t, b);
    if (m === l) e.x = o.x - e.r; else if (m === r) e.x = o.x + o.w + e.r; else if (m === t) e.y = o.y - e.r; else e.y = o.y + o.h + e.r;
    return true;
  }
  const k = (e.r - d) / d; e.x += dx * k; e.y += dy * k; return true;
}
function clampRoom(e, allowDoor) {
  e.x = clamp(e.x, R.x + e.r, R.x + R.w - e.r);
  if (e.y < R.y + e.r) {
    if (allowDoor && Math.abs(e.x - W / 2) < DOOR_W / 2) {
      e.x = clamp(e.x, W / 2 - DOOR_W / 2 + e.r, W / 2 + DOOR_W / 2 - e.r);
      if (e.y < R.y - 45) e.y = R.y - 45;
    } else e.y = R.y + e.r;
  }
  if (e.y > R.y + R.h - e.r) e.y = R.y + R.h - e.r;
}
function mv(e, dx, dy) {
  const sx = e.x, sy = e.y;
  e.x += dx; e.y += dy;
  if (!e.fly && !e.under) for (const o of obstacles) pushOut(e, o);
  clampRoom(e, false);
  return Math.hypot(e.x - sx, e.y - sy);
}
function rockAt(x, y) {
  if (x < R.x || x > R.x + R.w || y < R.y || y > R.y + R.h) return true;
  for (const o of obstacles) if (o.kind === 'rock' && x > o.x && x < o.x + o.w && y > o.y && y < o.y + o.h) return true;
  return false;
}


/* ---------------- Partikel, Texte, Hinweise ---------------- */
function spark(x, y, col, n = 6, spd = 160, size = 3, life = 0.4) {
  n = n * PART_MUL(); n = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0);
  const room = PART_CAP() - parts.length; if (room <= 0) return; if (n > room) n = room;
  for (let i = 0; i < n; i++) { const a = rand(0, TAU), s = rand(spd * 0.3, spd); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(life * 0.5, life), max: life, col, size: rand(size * 0.6, size) }); }
}
function addText(x, y, txt, col = '#fff', big = false, crit = false) { texts.push({ x, y, txt: String(txt), col, life: crit ? 0.95 : 0.8, big, crit }); if (texts.length > 50) texts.splice(0, texts.length - 50); }
function toast(txt, col = '#ffcf6b') { toasts.push({ txt, col, life: 3.2 }); if (toasts.length > 3) toasts.shift(); }
function addDecal(x, y, r, col) {
  const blobs = []; for (let i = 0; i < 6; i++) blobs.push([rand(-r, r) * 0.8, rand(-r, r) * 0.5, rand(r * 0.25, r * 0.6)]);
  decals.push({ x, y, col, blobs, life: 25 }); if (decals.length > 40) decals.shift();
}

/* ---------------- Kampf ---------------- */
function nearestTarget(x, y, except, maxD = 1e9) {
  let best = null, bd = maxD;
  for (const e of enemies) {
    if (e.hp <= 0 || e.under || e.sleep || e.spawnT > 0.3 || (except && except.has(e))) continue;
    const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; best = e; }
  }
  return best;
}
function fireVolley(t) {
  const sk = p.skills, base = Math.atan2(t.y - p.y, t.x - p.x), wt = p.wtype, WT = WTYPES[wt], spd = WT.spd;
  const list = [];
  const nf = 1 + (sk.front || 0);
  for (let i = 0; i < nf; i++) list.push([base, (i - (nf - 1) / 2) * 16]);
  for (let k = 1; k <= (sk.diag || 0); k++) { list.push([base + 0.42 * k, 0]); list.push([base - 0.42 * k, 0]); }
  if (sk.side) { list.push([base + Math.PI / 2, 0]); list.push([base - Math.PI / 2, 0]); if (sk.side > 1) { list.push([base + Math.PI / 2 + 0.3, 0]); list.push([base - Math.PI / 2 - 0.3, 0]); } }
  if (sk.rear) { if (sk.rear === 1) list.push([base + Math.PI, 0]); else { list.push([base + Math.PI + 0.2, 0]); list.push([base + Math.PI - 0.2, 0]); } }
  const cnt = WT.count || 1, dT = Math.hypot(t.x - p.x, t.y - p.y);
  const rad = (bk(wt) === 'hammer' ? 11 : bk(wt) === 'dagger' ? 6 : WT.proj === 'orb' ? 9 : WT.proj === 'bolt' ? 6 : WT.proj === 'bomb' ? 10 : 8) * (sk.giant ? 1.35 : 1), gdm = sk.giant ? 1 + 0.15 * RM('giant') : 1;
  for (const [a0, off] of list) for (let c = 0; c < cnt; c++) {
    const a = a0 + (cnt > 1 ? (c - (cnt - 1) / 2) * 0.35 : 0);
    const px = p.x + Math.cos(a0 + Math.PI / 2) * off, py = p.y + Math.sin(a0 + Math.PI / 2) * off;
    let life = WT.boomer ? 3 : 2;
    if (WT.proj === 'bomb') life = clamp(dT / spd, 0.3, 1.4);
    pshots.push({ x: px, y: py, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r: rad, spin: rand(0, TAU), kind: wt,
      bounce: sk.bounce && WT.proj !== 'bomb' ? 2 : 0, rico: (sk.ricochet || 0) * 2, pierce: !!sk.pierce || !!WT.pierce, hit: new Set(),
      life, life0: life, t: 0, out: 0.42, back: false, dm: gdm, homing: !!WT.homing, bomb: WT.proj === 'bomb' });
  }
  p.face = t.x >= p.x ? 1 : -1; p.throwAnim = 0.15;
  sfx(WT.cls === 'Magie' ? 'magic' : 'throw');
  if (sk.mirror && !fireVolley.mir && Math.random() < 0.25 * RM('mirror')) { const o = nearestTarget(p.x, p.y, new Set([t])) || t; fireVolley.mir = true; fireVolley(o); fireVolley.mir = false; }
}
function playerDamage() {
  let d = p.atk;
  if (p.skills.rage) d *= 1 + (1 - p.hp / p.maxHp) * 1.2 * RM('rage');
  d *= p.rpb || 1;
  d *= cheats().dmgMul;
  const crit = Math.random() < p.crit;
  if (crit) d *= p.critMul;
  return { d: d * rand(0.92, 1.08), crit };
}
function hasElem(k) { return !!p.skills[k] || p.elem === k || WTYPES[p.wtype].elem === k; }
function hitEnemy(e, s) {
  const wt = WTYPES[(s && s.kind) || p.wtype] || WTYPES.pick;
  const r = playerDamage(), d = r.d * ((s && s.dm) || 1);
  const ex = e.x, ey = e.y;
  damageEnemy(e, d, r.crit);
  if (hasElem('fire')) { e.burn = 3; e.burnDps = p.atk * 0.35 * (p.skills.fire ? RM('fire') : 1) * cheats().dmgMul; }
  if (hasElem('ice')) e.slow = 2 * (p.skills.ice ? RM('ice') : 1);
  if (hasElem('bolt')) chainBolt(e, d * 0.45 * (p.skills.bolt ? RM('bolt') : 1));
  if (wt.chain && !(s && s.shard)) { chainBolt(e, d * 0.7, wt.chain); sfx('zap'); }
  if (wt.aoe && !(s && s.bomb)) explode(ex, ey, wt.aoe.r, d * wt.aoe.mul, wt.col ? hexRgb(wt.col) : '255,160,60', e);
  if (p.skills.boom) explode(ex, ey, 65, d * 0.5 * RM('boom'));
  runeOnHit(e, d);
  if (p.rar === 4 && Math.random() < 0.2) { explode(ex, ey, 70, d * 0.8, '255,80,90', e); effects.push({ type: 'rune', x: ex, y: ey, life: 0.55, max: 0.55 }); }
  if (wt.shock) {
    effects.push({ type: 'ring', x: ex, y: ey, r: 48, life: 0.25, max: 0.25, col: '220,220,230' });
    for (const o of enemies) if (o !== e && o.hp > 0 && !o.under && Math.hypot(o.x - ex, o.y - ey) < 48 + o.r) damageEnemy(o, d * 0.4, false, true);
    if (!e.boss && e.hp > 0) { const a = angTo(p, e); e.x += Math.cos(a) * 16; e.y += Math.sin(a) * 16; if (!e.fly) for (const o of obstacles) pushOut(e, o); clampRoom(e, false); }
    shake = Math.max(shake, 3);
  }
}
function detonate(s) {
  const wt = WTYPES[s.kind], r = playerDamage(), rad = wt.aoe.r * (p.skills.boom ? 1.25 : 1);
  explode(s.x, s.y, rad, r.d * s.dm, '255,160,60', null, r.crit);
  if (hasElem('fire') || hasElem('ice')) for (const e of enemies) if (e.hp > 0 && !e.under && Math.hypot(e.x - s.x, e.y - s.y) < rad + e.r) {
    if (hasElem('fire')) { e.burn = 3; e.burnDps = p.atk * 0.35 * cheats().dmgMul; }
    if (hasElem('ice')) e.slow = 2;
  }
  effects.push({ type: 'ring', x: s.x, y: s.y, r: rad * 0.6, life: 0.2, max: 0.2, col: '255,240,200' });
  for (let i = 0; i < 8; i++) parts.push({ x: s.x, y: s.y, vx: rand(-90, 90), vy: rand(-90, 90), life: 0.6, max: 0.6, col: 'rgba(60,50,40,.6)', size: rand(6, 11) });
  addDecal(s.x, s.y, 18, '#140d08'); shake = Math.max(shake, 5);
}
function damageEnemy(e, d, crit, silent) {
  if (e.hp <= 0 || e.under) return;
  if (e.state === 'dizzy') d *= 1.5;
  if (e.type === 'draugr' && e.state === 'guard') { d *= 0.3; if (Math.random() < 0.3) spark(e.x, e.y, '#bff4ff', 3, 100, 2, 0.2); }
  if ((e.boss || e.elite) && p.bossMul) d *= p.bossMul;
  if (cheats().onehit) d = e.hp + 1;
  e.hp -= d; e.flash = 0.1;
  if (GFX.dmg === 2 || (GFX.dmg === 1 && crit)) addText(e.x + rand(-10, 10), e.y - e.r - 6, crit ? Math.round(d) + '!' : Math.round(d), crit ? '#ff6a2a' : e.state === 'dizzy' ? '#ffb04a' : '#ffffff', crit, crit);
  if (!silent) sfx('hit');
  spark(e.x, e.y, '#fff2c0', 3, 120, 2.5, 0.25);
  if (e.type === 'treasure' && Math.random() < 0.45) { dropPickup('gold', e.x, e.y, Math.round((3 + run.ch * 2) * p.goldMul)); }
  if (e.hp <= 0) killEnemy(e);
}
function chainBolt(src, d, n = 2) {
  const hit = new Set([src]); let from = src;
  for (let i = 0; i < n; i++) {
    const t = nearestTarget(from.x, from.y, hit, 210); if (!t) break;
    hit.add(t); effects.push({ type: 'bolt', x1: from.x, y1: from.y, x2: t.x, y2: t.y, life: 0.18 });
    damageEnemy(t, d, false, true); from = t;
  }
}
function explode(x, y, r, d, col = '255,160,60', except = null, crit = false) {
  effects.push({ type: 'ring', x, y, r, life: 0.3, max: 0.3, col });
  spark(x, y, `rgb(${col})`, 10, 220, 4, 0.4);
  for (const e of enemies) if (e !== except && e.hp > 0 && !e.under && Math.hypot(e.x - x, e.y - y) < r + e.r) damageEnemy(e, d, crit, true);
  sfx('boom');
}
function rarCap(ch) { return ch >= 10 ? 4 : ch >= 5 ? 3 : 2; }
function rollWeapon(minRar = 0, luck = 0, types = null, chOv = 0) {
  const type = pick(types || Object.keys(WTYPES)), r = Math.random(), ch = chOv || (run ? run.ch : Math.max(1, save.unlocked));
  const M = ch >= 10 ? 0.001 + luck * 0.009 + (ch - 10) * 0.0005 : 0, L = ch >= 5 ? 0.005 + luck * 0.035 + (ch - 5) * 0.0015 : 0, E = 0.05 + luck * 0.3, Rr = 0.24 + luck * 0.7;
  let rar = r < M ? 4 : r < M + L ? 3 : r < M + L + E ? 2 : r < M + L + E + Rr ? 1 : 0;
  rar = Math.min(Math.max(rar, minRar), rarCap(ch));
  const it = { uid: save.nextUid++, type, rar, lvl: 1 };
  if (rar >= 3) it.elem = pick(['fire', 'ice', 'bolt']);
  return it;
}
function killEnemy(e) {
  run.kills++;
  sfx('kill');
  const col = e.type === 'imp' ? '#ff9a3a' : e.type === 'crystal' ? '#8ff0ff' : e.type.startsWith('slime') ? CH.slime : e.type === 'treasure' ? '#ffd34d' : '#c9a27a';
  spark(e.x, e.y, col, e.boss ? 40 : 14, e.boss ? 300 : 190, 4, 0.6);
  effects.push({ type: 'ring', x: e.x, y: e.y, r: e.r * 1.8, life: 0.3, max: 0.3, col: '255,240,200' });
  addDecal(e.x, e.y + e.r * 0.4, e.r, e.type.startsWith('slime') ? CH.slime : e.type === 'imp' ? '#2a0f05' : e.type === 'crystal' ? '#4ad4ff' : '#140d08');
  let xp = e.xp; while (xp > 0) { const v = Math.min(xp, 6); xp -= v; dropPickup('xp', e.x, e.y, v); }
  const g = Math.round(e.gold * (1 + (run.ch - 1) * 0.4) * p.goldMul); const coins = Math.min(10, Math.ceil(g / 3));
  for (let i = 0; i < coins; i++) dropPickup('gold', e.x, e.y, Math.max(1, Math.round(g / coins)));
  if (e.jewels) { const j = e.jewels * run.ch; run.gems += j; addText(e.x, e.y - 40, `+${j} {gem}`, '#8fe6ff', true); }
  if (e.elite) {
    hitStop = 0.07; shake = Math.max(shake, 8);
    if (Math.random() < 0.5) dropWeapon(e.x, e.y, rollWeapon(0, 0.12)); else dropPickup('chest', e.x, e.y, rollTier([55, 33, 10, 2]));
    toast('{crown} Elite besiegt! Beute fällt heraus!', '#ffcf6b');
  }
  if (e.type === 'treasure') {
    hitStop = 0.09; shake = Math.max(shake, 8);
    for (let i = 0; i < 16; i++) dropPickup('gold', e.x, e.y, Math.round((6 + run.ch * 4) * p.goldMul));
    const j = 4 * run.ch; run.gems += j; addText(e.x, e.y - 40, `+${j} {gem}`, '#8fe6ff', true);
    dropWeapon(e.x, e.y, rollWeapon(1, 0.2)); dropPickup('chest', e.x, e.y, Math.random() < 0.15 ? 10 + run.ch : rollTier([0, 55, 35, 10]));
    toast('{sack} Schatzkobold erwischt!', '#ffe14a');
  }
  if (e.type === 'mole') { dropWeapon(e.x, e.y, rollWeapon(1, 0.15)); dropPickup('chest', e.x, e.y, 2); }
  if (e.champ) { dropWeapon(e.x, e.y, rollWeapon(1, 0.15)); dropPickup('chest', e.x, e.y, 2); }
  if (e.type === 'king' || e.type === 'lord') { dropWeapon(e.x, e.y, rollWeapon(2, 0.25)); dropPickup('chest', e.x, e.y, 10 + run.ch); dropPickup('chest', e.x, e.y, 2); }
  if (WTYPES[p.wtype].shatter && pshots.length < 80) {
    const a0 = rand(0, TAU);
    for (let i = 0; i < 3; i++) { const a = a0 + i * TAU / 3; pshots.push({ x: e.x, y: e.y, vx: Math.cos(a) * 420, vy: Math.sin(a) * 420, r: 6, spin: 0, kind: 'froststaff', bounce: 0, rico: 0, pierce: false, hit: new Set([e]), life: 0.55, life0: 0.55, t: 0, out: 0, back: false, dm: 0.5, homing: false, bomb: false, shard: true }); }
    spark(e.x, e.y, '#bff4ff', 10, 200, 3, 0.4);
  }
  runeOnKill(e);
  if (p.skills.vamp) { const h = p.maxHp * 0.03 * p.skills.vamp * RM('vamp') * (p.healMul || 1); p.hp = Math.min(p.maxHp, p.hp + h); }
  if (e.type === 'slime') for (let i = 0; i < 2; i++) { const s = spawnEnemy('slimeS', e.x + rand(-12, 12), e.y + rand(-12, 12), 0.15); s.t = rand(0.3, 0.7); }
  if (e.boss) {
    shake = 16; hitStop = 0.18; hazards = [];
    for (const o of enemies) if (o !== e && o.hp > 0 && !o.passive) { o.hp = 0; spark(o.x, o.y, '#c9a27a', 8); }
  }
}
/* ---------------- Truhen & Beute ---------------- */
const CHESTS = [
  { name: 'Holztruhe',  rolls: 2, price: 400, cur: 'gold' },
  { name: 'Eisentruhe', rolls: 3, price: 60,  cur: 'gems' },
  { name: 'Goldtruhe',  rolls: 4, price: 160, cur: 'gems' },
  { name: 'Runentruhe', rolls: 5, price: 400, cur: 'gems' },
];
const LOOT_W = { gold: [30, 20, 12, 8], gems: [18, 20, 16, 12], parts: [30, 30, 24, 18], runes: [0, 8, 16, 18], weapon: [6, 14, 18, 22] };
const CUR = { gold: { ic: '{gold}', name: 'Gold', r: 0 }, gems: { ic: '{gem}', name: 'Juwelen', r: 1 }, parts: { ic: '{parts}', name: 'Waffenteile', r: 1 }, runes: { ic: '{rune}', name: 'Runensteine', r: 2 } };
function validChest(id) { if (typeof id !== 'number') return false; const b = id % 1000; return (b >= 0 && b <= 3) || (b >= 11 && b <= 10 + Math.max(CHAPTERS.length, 20)); }
function chestDef(id) {
  const lc = Math.floor(id / 1000); id = id % 1000;
  const cur = run ? run.ch : Math.max(1, save.unlocked);
  if (id < 10) { const c = CHESTS[id]; return Object.assign({}, c, { id, tier: id, col: RARITY[id].col, rc: id, minRar: [0, 0, 1, 2][id], luck: [0, 0.08, 0.15, 0.4][id], guaranteed: id >= 2, lootCh: lc || cur }); }
  const ch = id - 10, C = CHAPTERS[ch - 1];
  return { id, tier: 3, name: C.chest.name, rolls: 4, price: 180 + ch * 40, cur: 'gems', col: C.accent, rc: 3, minRar: 1, luck: 0.25 + ch * 0.03, types: C.chest.types, guaranteed: true, chapter: ch, lootCh: lc || ch };
}
function rollTier(w) { const sum = w.reduce((a, b) => a + b, 0); let r = Math.random() * sum; for (let i = 0; i < w.length; i++) { r -= w[i]; if (r < 0) return i; } return 0; }
function rollChest(id) {
  const D = chestDef(id), tier = D.tier, ch = D.lootCh, m = 1 + (ch - 1) * 0.5, out = [];
  const keys = Object.keys(LOOT_W);
  const add = k => {
    switch (k) {
      case 'gold': out.push({ k, n: Math.round(rand(60, 120) * (1 + tier * 1.2) * m) }); break;
      case 'gems': out.push({ k, n: Math.round(rand(3, 7) * (1 + tier * 1.5) * m) }); break;
      case 'parts': out.push({ k, n: Math.round(rand(3, 6) * (1 + tier * 1.3) * m) }); break;
      case 'runes': out.push({ k, n: randi(1, 2) + Math.max(0, tier - 1) }); break;
      case 'weapon': out.push({ k, item: rollWeapon(D.minRar, D.luck, D.types && Math.random() < 0.75 ? D.types : null, D.lootCh) }); break;
    }
  };
  if (D.guaranteed) add('weapon');
  if (D.chapter) add('runes');
  while (out.length < D.rolls) add(keys[rollTier(keys.map(k => LOOT_W[k][tier]))]);
  return mergeLoot(out);
}
function mergeLoot(list) {
  const merged = [];
  for (const l of list) { const ex = l.n !== undefined && merged.find(x => x.k === l.k); if (ex) ex.n += l.n; else merged.push(Object.assign({}, l)); }
  return merged.sort((a, b) => (b.k === 'weapon') - (a.k === 'weapon') || (b.item ? b.item.rar : 0) - (a.item ? a.item.rar : 0));
}
function addToInv(item) {
  save.inv.push(item); if (run) run.found++;
  if (save.inv.length > 400) { const i = save.inv.findIndex(w => w.rar === 0 && w.uid !== save.equip); if (i >= 0) save.inv.splice(i, 1); }
}
function applyLoot(list) {
  for (const l of list) { if (CUR[l.k]) save[l.k] += l.n; else if (l.k === 'weapon') addToInv(l.item); }
  if (p) recalc();
  persist();
}
function dropPickup(type, x, y, val) {
  if (type === 'xp' || type === 'gold') {
    let cnt = 0, best = null, bd = 1e9;
    for (const k of pickups) if (k.type === type) { cnt++; const d = (k.x - x) ** 2 + (k.y - y) ** 2; if (d < bd) { bd = d; best = k; } }
    if (cnt >= 70 && best) { best.val += val; return; }
  }
  const a = rand(0, TAU), s = rand(60, 200);
  pickups.push({ type, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, val, t: 0 });
}
function dropWeapon(x, y, item) {
  const a = rand(0, TAU);
  pickups.push({ type: 'weapon', item, x, y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, t: 0 });
  sfx('loot');
  if (item.rar >= 2) effects.push({ type: 'ring', x, y, r: 70, life: 0.6, max: 0.6, col: item.rar === 4 ? '255,74,90' : item.rar === 3 ? '255,200,60' : '154,107,255' });
}
function shootE(e, a, spd, r, kind, dmgMul = 1) {
  const b = ({ x: e.x + Math.cos(a) * e.r * 0.8, y: e.y + Math.sin(a) * e.r * 0.8, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
    r, kind: kind || CH.bullet, dmg: e.dmg * 0.8 * dmgMul, life: 7 });
  ebullets.push(b); sfx('shoot'); return b;
}
/* 7.1.2: Regeneration flacht ab (max. ~0,6 %/s), damit stark gelevelte Zwerge nicht dauernd voll sind */
function regenEff(r, hm) { const x = (r || 0) * (hm || 1); return x > 0 ? 0.006 * (1 - Math.exp(-x / 0.006)) : 0; }
function hurtPlayer(d) {
  if (p.inv > 0 || cheats().god || state !== 'play' || d <= 0) return;
  if (p.dodge && Math.random() < p.dodge) { p.inv = 0.35; addText(p.x, p.y - 30, 'Ausgewichen!', '#9affc0', true); spark(p.x, p.y, '#9affc0', 6, 140, 2, 0.3); return; }
  if (runeOnHurt(d)) return;
  d *= 1 - (p.armor || 0);
  p.hp -= d; p.inv = 0.6; shake = 8;
  addText(p.x, p.y - 30, '-' + Math.round(d), '#ff5a4a', true);
  spark(p.x, p.y, '#ff5a4a', 8, 160, 3, 0.4);
  effects.push({ type: 'flash', life: 0.15, max: 0.15 });
  sfx('hurt');
  if (p.hp <= 0) { if (runeRevive()) return; p.hp = 0; playerDied(); return; }
  runeAfterHurt();
}
function addXp(v) {
  p.xp += v * (p.xpMul || 1);
  while (p.xp >= p.xpNext) { p.xp -= p.xpNext; p.level++; p.xpNext = Math.floor(p.xpNext * 1.2 + 25); levelQueue++; }
  if (levelQueue > 0 && state === 'play') showLevelUp();
}
function applySkill(id) {
  const s = p.skills; s[id] = (s[id] || 0) + 1;
  switch (id) {
    case 'atk': { const k = 1 + 0.25 * RM('atk'); p.mods.atk *= k; p.atk *= k; break; }
    case 'aspd': { const k = 1 + 0.2 * RM('aspd'); p.mods.aspd *= k; p.atkSpd *= k; break; }
    case 'crit': p.mods.crit += 0.1 * RM('crit'); p.crit += 0.1 * RM('crit'); break;
    case 'hpmax': { const k = 0.2 * RM('hpmax'); p.mods.hp *= 1 + k; const g = p.maxHp * k; p.maxHp += g; p.hp += g; break; }
    case 'heal': p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.4 * RM('heal') * (p.healMul || 1)); break;
    case 'speed': p.speed *= 1 + 0.15 * RM('speed'); break;
  }
  runeApply(id);
}

/* ---------------- Gegner-KI ---------------- */
const AI = {
  bat(e, dt, sm) {
    const a = angTo(e, p) + Math.sin(time * 3 + e.seed) * 0.9;
    mv(e, Math.cos(a) * e.speed * sm * dt, Math.sin(a) * e.speed * sm * dt);
  },
  slime(e, dt, sm) {
    e.t -= dt;
    if (e.state === 'hop') { mv(e, e.vx * sm * dt, e.vy * sm * dt); if (e.t <= 0) { e.state = 'idle'; e.t = rand(0.6, 1.0); spark(e.x, e.y + e.r * 0.6, CH.slime, 3, 60, 2, 0.3); } }
    else if (e.t <= 0) { const a = angTo(e, p) + rand(-0.35, 0.35), sp = e.speed * 3; e.vx = Math.cos(a) * sp; e.vy = Math.sin(a) * sp; e.state = 'hop'; e.t = 0.35; }
  },
  goblin(e, dt, sm) {
    const d = dist(e, p), a = angTo(e, p);
    e.t -= dt;
    if (e.state === 'throw') { if (e.t <= 0) { shootE(e, a, 240, 8, 'rock'); e.state = 'idle'; e.t = rand(1.8, 2.6); } return; }
    let dir = 0; if (d < 170) dir = -1; else if (d > 320) dir = 1;
    if (dir) mv(e, Math.cos(a) * dir * e.speed * sm * dt, Math.sin(a) * dir * e.speed * sm * dt);
    else { const s = a + Math.PI / 2 * (e.seed > 50 ? 1 : -1); mv(e, Math.cos(s) * e.speed * 0.6 * sm * dt, Math.sin(s) * e.speed * 0.6 * sm * dt); }
    if (e.t <= 0) { e.state = 'throw'; e.t = 0.45; }
  },
  spider(e, dt, sm) {
    e.t -= dt;
    if (e.state === 'idle') {
      const moved = mv(e, Math.cos(e.ang) * e.speed * sm * dt, Math.sin(e.ang) * e.speed * sm * dt);
      if (Math.random() < dt * 0.8 || moved < e.speed * dt * 0.3) e.ang = rand(0, TAU);
      if (e.t <= 0) { e.state = 'aim'; e.t = 0.6; e.ang = angTo(e, p); }
    } else if (e.state === 'aim') {
      e.ang = angTo(e, p); if (e.t <= 0) { e.state = 'dash'; e.t = 0.42; }
    } else if (e.state === 'dash') {
      mv(e, Math.cos(e.ang) * 440 * sm * dt, Math.sin(e.ang) * 440 * sm * dt);
      if (Math.random() < 0.5) parts.push({ x: e.x, y: e.y + 8, vx: 0, vy: 0, life: 0.3, max: 0.3, col: 'rgba(120,100,80,.7)', size: 4 });
      if (e.t <= 0) { e.state = 'idle'; e.t = rand(1.3, 2.1); e.ang = rand(0, TAU); }
    }
  },
  golem(e, dt, sm) {
    e.t -= dt; const a = angTo(e, p);
    if (e.state === 'idle') {
      mv(e, Math.cos(a) * e.speed * sm * dt, Math.sin(a) * e.speed * sm * dt);
      if (Math.random() < dt * 2) parts.push({ x: e.x + rand(-10, 10), y: e.y + e.r * 0.8, vx: rand(-10, 10), vy: -10, life: 0.4, max: 0.4, col: 'rgba(140,120,100,.6)', size: 3 });
      if (e.t <= 0) { e.state = 'charge'; e.t = 0.55; }
    } else if (e.state === 'charge' && e.t <= 0) {
      for (let i = -2; i <= 2; i++) shootE(e, a + i * 0.22, 200, 9, CH.gb || (run.ch === 2 ? 'crystal' : 'rock'));
      e.state = 'idle'; e.t = rand(2.6, 3.4);
    }
  },
  crystal(e, dt, sm) {
    e.t -= dt;
    if (e.t <= 0) { e.ang += Math.PI / 4; for (let i = 0; i < 4; i++) shootE(e, e.ang + i * Math.PI / 2, 170, 8, CH.cb || (run.ch === 3 ? 'fire' : 'crystal')); e.t = 1.7 / sm; }
  },
  imp(e, dt, sm) {
    const d = dist(e, p), a = angTo(e, p);
    let dir = 0; if (d < 190) dir = -1; else if (d > 300) dir = 1;
    const s = a + (dir ? 0 : Math.PI / 2), k = dir || 0.7;
    mv(e, Math.cos(s) * k * e.speed * sm * dt + Math.sin(time * 2 + e.seed) * 30 * dt, Math.sin(s) * k * e.speed * sm * dt);
    if (Math.random() < dt * 8) amb.push({ k: 'ember', x: e.x + rand(-6, 6), y: e.y - 8, vx: rand(-10, 10), vy: rand(-50, -25), life: 0.8, max: 0.8 });
    e.t -= dt;
    if (e.t <= 0) { const n = run.room < 5 ? 5 : 6; for (let i = 0; i < n; i++) shootE(e, i * TAU / n + time, 140, 9, 'fire'); e.t = rand(2.8, 3.6); }
  },
  draugr(e, dt, sm) {
    e.t -= dt; const a = angTo(e, p);
    if (e.state === 'guard') {
      if (e.t <= 0) { shootE(e, a, 230, 9, 'axe'); e.state = 'idle'; e.t = rand(2.0, 3.0); }
      return;
    }
    if (dist(e, p) > 40) mv(e, Math.cos(a) * e.speed * sm * dt, Math.sin(a) * e.speed * sm * dt);
    if (e.t <= 0) { e.state = 'guard'; e.t = 0.85; }
  },
  wraith(e, dt, sm) {
    e.t -= dt;
    const d = dist(e, p), a = angTo(e, p), want = d > 240 ? 1 : d < 150 ? -1 : 0;
    const side = a + Math.PI / 2;
    e.x += (Math.cos(a) * want * e.speed + Math.cos(side) * Math.sin(time * 1.5 + e.seed) * 60) * sm * dt;
    e.y += (Math.sin(a) * want * e.speed + Math.sin(side) * Math.sin(time * 1.5 + e.seed) * 60) * sm * dt;
    clampRoom(e, false);
    if (Math.random() < dt * 6) amb.push({ k: 'sparkle', x: e.x + rand(-10, 10), y: e.y + rand(0, 14), vx: 0, vy: 20, life: 0.6, max: 0.6, col: CH.ghost || '#cfe8ff' });
    if (e.t <= 0) { for (const o of [-0.25, 0.25]) { const b = shootE(e, a + o, 120, 9, 'ghost'); b.home = 1.6; } e.t = rand(2.4, 3.2); }
  },
  wolf(e, dt, sm) {
    e.t -= dt;
    if (e.state === 'idle' || e.state === 'circle') {
      e.state = 'circle';
      const d = dist(e, p), a = angTo(p, e) + (e.seed > 50 ? 1 : -1) * 0.9 * dt * 2;
      const tx = p.x + Math.cos(a) * 170, ty = p.y + Math.sin(a) * 170, m = Math.atan2(ty - e.y, tx - e.x);
      mv(e, Math.cos(m) * e.speed * sm * dt, Math.sin(m) * e.speed * sm * dt);
      if (e.t <= 0 && d < 330) { e.state = 'aim'; e.t = 0.55; e.ang = angTo(e, p); }
    } else if (e.state === 'aim') {
      e.ang = angTo(e, p); if (e.t <= 0) { e.state = 'lunge'; e.t = 0.38; }
    } else if (e.state === 'lunge') {
      mv(e, Math.cos(e.ang) * 480 * sm * dt, Math.sin(e.ang) * 480 * sm * dt);
      if (Math.random() < 0.6) parts.push({ x: e.x, y: e.y + 8, vx: 0, vy: 0, life: 0.3, max: 0.3, col: 'rgba(220,235,255,.6)', size: 4 });
      if (e.t <= 0) { e.state = 'circle'; e.t = rand(1.4, 2.2); }
    }
  },
  treasure(e, dt, sm) {
    e.life -= dt;
    if (Math.random() < dt * 6) amb.push({ k: 'sparkle', x: e.x + rand(-12, 12), y: e.y + rand(-14, 6), vx: 0, vy: -20, life: 0.6, max: 0.6 });
    if (e.state === 'escape') {
      e.t -= dt; if (Math.random() < 0.5) parts.push({ x: e.x + rand(-14, 14), y: e.y + rand(-6, 6), vx: rand(-40, 40), vy: rand(-60, -20), life: 0.5, max: 0.5, col: '#8a6a4a', size: 4 });
      if (e.t <= 0) { e.hp = 0; toast('{smoke} Der Schatzkobold ist entkommen…', '#c9b38c'); }
      return;
    }
    if (e.life <= 0) { e.state = 'escape'; e.t = 0.9; e.under = true; spark(e.x, e.y, '#8a6a4a', 14, 180, 4, 0.5); return; }
    const d = dist(e, p);
    let a, sp;
    if (d < 280) { a = angTo(p, e) + e.fleeOff + Math.sin(time * 5 + e.seed) * 0.5; sp = e.speed; }
    else { if (Math.random() < dt) e.ang = rand(0, TAU); a = e.ang; sp = e.speed * 0.35; }
    const moved = mv(e, Math.cos(a) * sp * sm * dt, Math.sin(a) * sp * sm * dt);
    if (moved < sp * sm * dt * 0.4) { e.fleeOff += (Math.random() < 0.5 ? 1 : -1) * Math.PI / 2; e.ang = rand(0, TAU); }
    else if (Math.random() < dt * 0.4) e.fleeOff *= 0.5;
    if (Math.random() < dt * 1.5 && d < 280) dropPickup('gold', e.x, e.y, Math.round(2 * p.goldMul));
  },
  mole(e, dt, sm) {
    e.t -= dt; const rage = e.hp < e.maxHp * 0.5;
    const dirt = () => { if (Math.random() < 0.7) parts.push({ x: e.x + rand(-18, 18), y: e.y + rand(-8, 8), vx: rand(-40, 40), vy: rand(-70, -20), life: 0.5, max: 0.5, col: molePal(e).dirt, size: 4 }); };
    switch (e.state) {
      case 'idle': e.state = 'roar'; e.t = 1.1; shake = Math.max(shake, 6); addText(e.x, e.y - 50, 'GRRRAAH!', '#ff8a6a', true); break;
      case 'roar': if (e.t <= 0) { e.state = 'chase'; e.t = 3.2; e.ft = 1; } break;
      case 'chase': {
        const a = angTo(e, p);
        if (dist(e, p) > 80) mv(e, Math.cos(a) * e.speed * sm * dt, Math.sin(a) * e.speed * sm * dt);
        e.ft -= dt;
        if (e.ft <= 0) { e.ft = rage ? 1.0 : 1.4; for (let i = -1; i <= 1; i++) shootE(e, a + i * 0.28, 200, 9, molePal(e).bullet); }
        if (e.t <= 0) { e.state = 'dig'; e.t = 0.7; }
        break;
      }
      case 'dig':
        dirt(); e.shakeX = Math.sin(time * 60) * 2;
        if (e.t <= 0) {
          e.under = true; e.state = 'under'; e.t = 1.4; e.shakeX = 0;
          e.tx = clamp(p.x + rand(-40, 40), R.x + 50, R.x + R.w - 50); e.ty = clamp(p.y + rand(-40, 40), R.y + 60, R.y + R.h - 60);
          spark(e.x, e.y, molePal(e).dk, 16, 200, 4, 0.5);
        }
        break;
      case 'under': {
        const dx = e.tx - e.x, dy = e.ty - e.y, dd = Math.hypot(dx, dy), st = Math.min(dd, 260 * dt);
        if (dd > 0) { e.x += dx / dd * st; e.y += dy / dd * st; }
        dirt();
        if (dd < 6 || e.t <= 0) { e.state = 'warn'; e.t = e.wmax = rage ? 0.75 : 0.95; e.wr = 70; }
        break;
      }
      case 'warn':
        dirt();
        if (e.t <= 0) {
          e.under = false; for (const o of obstacles) pushOut(e, o); clampRoom(e, false);
          if (Math.hypot(p.x - e.x, p.y - e.y) < e.wr + p.r * 0.5) hurtPlayer(e.dmg);
          const n = rage ? 12 : 9, off = rand(0, TAU); for (let i = 0; i < n; i++) shootE(e, off + i * TAU / n, 150, 9, molePal(e).bullet);
          shake = 10; spark(e.x, e.y, molePal(e).dk, 20, 260, 5, 0.6); addDecal(e.x, e.y, 30, '#140d08');
          if (MOLE_FX[e.mv] && MOLE_FX[e.mv].erupt) MOLE_FX[e.mv].erupt(e, rage);
          e.state = 'dizzy'; e.t = rage ? 1.4 : 1.8;
          addText(e.x, e.y - 56, 'Verwundbar!', '#ffe14a', true);
        }
        break;
      case 'dizzy':
        if (e.t <= 0) { if (rage) { e.state = 'spray'; e.n = 3; e.t = 0.2; } else { e.state = 'chase'; e.t = 3.2; e.ft = 0.8; } }
        break;
      case 'spray':
        if (e.t <= 0) {
          const a = angTo(e, p); for (let i = -2; i <= 2; i++) shootE(e, a + i * 0.22, 210, 9, molePal(e).bullet);
          e.n--; e.t = 0.55; if (e.n <= 0) { e.state = 'chase'; e.t = 2.6; e.ft = 1; }
        }
        break;
    }
  },
  king(e, dt, sm) {
    e.t -= dt; const rage = e.hp < e.maxHp * 0.5; const a = angTo(e, p); const bk = CH.bullet;
    switch (e.state) {
      case 'idle': e.state = 'walk'; e.t = 1.5; break;
      case 'walk':
        mv(e, Math.cos(a) * e.speed * sm * dt, Math.sin(a) * e.speed * sm * dt);
        if (e.t <= 0) {
          e.cycle++; const c = e.cycle % 4;
          if (c === 1) { e.state = 'aim'; e.t = 0.75; e.ang = a; }
          else if (c === 2) { e.state = 'burst'; e.t = 0.5; }
          else if (c === 3) { e.state = 'spiral'; e.t = rage ? 3 : 2.2; e.sa = 0; e.st = 0; }
          else { e.state = 'summon'; e.t = 0.6; }
        }
        break;
      case 'aim': e.ang = a; if (e.t <= 0) { e.state = 'charge'; e.t = 1.0; } break;
      case 'dizzy': if (e.t <= 0) { e.state = 'walk'; e.t = 1.0; } break;
      case 'charge': {
        const want = 470 * dt; const moved = mv(e, Math.cos(e.ang) * want, Math.sin(e.ang) * want);
        if (Math.random() < 0.7) parts.push({ x: e.x + rand(-20, 20), y: e.y + 30, vx: 0, vy: 0, life: 0.35, max: 0.35, col: 'rgba(130,110,90,.7)', size: 6 });
        if (e.t <= 0 || moved < want * 0.4) {
          const n = rage ? 14 : 10; for (let i = 0; i < n; i++) shootE(e, i * TAU / n, 200, 10, bk);
          shake = 12; spark(e.x, e.y, CH.glow, 20, 260, 5, 0.5); addDecal(e.x, e.y + 20, 34, '#140d08'); e.state = 'dizzy'; e.t = rage ? 0.8 : 1.2;
          addText(e.x, e.y - 60, 'Verwundbar!', '#ffe14a', true);
        }
        break;
      }
      case 'burst':
        if (e.t <= 0) {
          const n = rage ? 22 : 16; for (let i = 0; i < n; i++) shootE(e, i * TAU / n + time, 170, 10, bk);
          if (rage) for (let i = 0; i < n; i++) shootE(e, (i + 0.5) * TAU / n + time, 120, 10, bk);
          e.state = 'walk'; e.t = 1.4;
        }
        break;
      case 'spiral':
        e.st -= dt;
        if (e.st <= 0) { e.st = 0.09; e.sa += 0.33; const k = rage ? 3 : 2; for (let i = 0; i < k; i++) shootE(e, e.sa + i * TAU / k, 180, 8, bk, 0.7); }
        if (e.t <= 0) { e.state = 'walk'; e.t = 1.3; }
        break;
      case 'summon':
        if (e.t <= 0) {
          if (enemies.length < 6) for (let i = 0; i < 2; i++) spawnEnemy(CH.summon || (run.ch === 3 ? 'imp' : 'bat'), e.x + rand(-60, 60), e.y + rand(30, 70), 0.5);
          e.state = 'walk'; e.t = 1.3;
        }
        break;
    }
  },
};
AI.slimeS = AI.slime;

/* ---------------- Update ---------------- */
function update(dt) {
  time += dt;
  if (fadeDir) {
    fade += fadeDir * dt * 3.2;
    if (fadeDir > 0 && fade >= 1) { fade = 1; fadeDir = -1; if (fadeCb) { const cb = fadeCb; fadeCb = null; cb(); } }
    else if (fadeDir < 0 && fade <= 0) { fade = 0; fadeDir = 0; }
  }
  shake = GFX.shake ? Math.max(0, shake - dt * 30) : 0;
  for (let i = toasts.length - 1; i >= 0; i--) { toasts[i].life -= dt; if (toasts[i].life <= 0) toasts.splice(i, 1); }
  if (state !== 'play') return;
  if (hitStop > 0) { hitStop -= dt; return; }
  roomTime += dt;
  updatePlayer(dt);
  updatePending(dt);
  updateShots(dt);
  updateEnemies(dt);
  if (state !== 'play') return;
  updateHazards(dt);
  if (state !== 'play') return;
  if (p.regen && p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * regenEff(p.regen, p.healMul) * dt);
  runeUpdate(dt);
  if (state !== 'play') return;
  updateEBullets(dt);
  updatePickups(dt);
  updateCritters(dt);
  updateAmbient(dt);
  updateParts(dt);

  if (!roomCleared && roomTime > 0.5 && !enemies.some(e => !e.passive)) {
    roomCleared = true; sfx('door');
    if (!moreRooms()) run.winT = 3.0;
    else {
      toast('{check} Raum gesäubert! Weiter durchs Tor ↑', '#9be070');
      if (run.endless && rk() >= 5 && rk() % 5 === 0) endlessMilestone();
      if (rk() !== 5 && Math.random() < 0.28 + (p.njord || 0)) {
        const t = rollTier([70, 25, 5, 0]);
        pickups.push({ type: 'chest', x: W / 2, y: R.y + R.h * 0.45, vx: 0, vy: 0, val: t, t: 0 });
        effects.push({ type: 'ring', x: W / 2, y: R.y + R.h * 0.45, r: 80, life: 0.6, max: 0.6, col: CHEST_STYLE[t].glow });
        toast(`{chest} Eine ${CHESTS[t].name} ist erschienen!`, RARITY[t].col); sfx('chest');
      }
    }
  }
  if (run.winT > 0 && !pickups.some(k => k.type === 'chest' || k.type === 'weapon')) { run.winT -= dt; if (run.winT <= 0) { winRun(); return; } }
  if (roomCleared && moreRooms() && p.y < R.y - 10 && !fadeDir) {
    if (enemies.some(e => e.type === 'treasure' && e.hp > 0)) toast('{smoke} Der Schatzkobold ist entkommen…', '#c9b38c');
    fadeDir = 1; fadeCb = () => nextRoom();
  }
}

function updatePlayer(dt) {
  const inp = getInput(), mag = Math.hypot(inp.x, inp.y);
  p.moving = mag > 0.15;
  const spd = p.speed * cheats().spdMul;
  if (p.moving) {
    p.x += inp.x * spd * dt; p.y += inp.y * spd * dt;
    for (const o of obstacles) pushOut(p, o);
    clampRoom(p, roomCleared && moreRooms());
    if (Math.abs(inp.x) > 0.1) p.face = inp.x > 0 ? 1 : -1;
    p.stepT -= dt;
    if (p.stepT <= 0) {
      p.stepT = 0.14;
      parts.push({ x: p.x + rand(-6, 6), y: p.y + 14, vx: rand(-15, 15), vy: rand(-12, -4), life: 0.45, max: 0.45, col: 'rgba(170,150,120,.5)', size: rand(3, 5) });
      const o = outfitObj();
      if (o.id === 'magma') amb.push({ k: 'ember', x: p.x + rand(-6, 6), y: p.y, vx: rand(-15, 15), vy: rand(-50, -20), life: 0.7, max: 0.7 });
      else if (o.id === 'crystal' || o.id === 'king') amb.push({ k: 'sparkle', x: p.x + rand(-10, 10), y: p.y + rand(-10, 10), vx: 0, vy: -15, life: 0.5, max: 0.5, col: o.glow });
    }
  }
  p.inv = Math.max(0, p.inv - dt); p.throwAnim = Math.max(0, p.throwAnim - dt);
  const aspd = p.atkSpd * cheats().aspdMul * berserkMul();
  p.cd -= dt;
  if (p.moving) { if (p.cd < 0.1) p.cd = 0.1; }
  else if (p.cd <= 0) {
    const t = nearestTarget(p.x, p.y);
    if (t) {
      fireVolley(t); p.cd = 1 / aspd;
      for (let i = 1; i <= (p.skills.multi || 0); i++) pendingVolleys.push(i * 0.13);
    }
  }
  if (p.skills.orb) {
    p.orbAngle += dt * 3.3;
    const n = p.skills.orb * 2;
    for (let i = 0; i < n; i++) {
      const a = p.orbAngle + i * TAU / n, ox = p.x + Math.cos(a) * 62, oy = p.y + Math.sin(a) * 62;
      for (const e of enemies) if (e.hp > 0 && !e.under && e.orbCd <= 0 && Math.hypot(e.x - ox, e.y - oy) < e.r + 11) {
        e.orbCd = 0.4; damageEnemy(e, p.atk * 0.55 * RM('orb') * cheats().dmgMul, false, true);
      }
      for (let j = ebullets.length - 1; j >= 0; j--) { const b = ebullets[j]; if (Math.hypot(b.x - ox, b.y - oy) < b.r + 11) { spark(b.x, b.y, '#ccc', 4); ebullets.splice(j, 1); } }
    }
  }
}
function updatePending(dt) {
  for (let i = pendingVolleys.length - 1; i >= 0; i--) {
    pendingVolleys[i] -= dt;
    if (pendingVolleys[i] <= 0) { pendingVolleys.splice(i, 1); const t = nearestTarget(p.x, p.y); if (t) fireVolley(t); }
  }
}
function updateShots(dt) {
  for (let i = pshots.length - 1; i >= 0; i--) {
    const s = pshots[i]; if (!s) continue; const wt = WTYPES[s.kind] || WTYPES.pick;
    s.life -= dt; s.t += dt;
    s.spin += dt * (wt.boomer ? 30 : bk(s.kind) === 'hammer' ? 14 : s.bomb ? 8 : 22);
    let dead = s.life <= 0, boom = s.bomb && dead;
    if (s.homing && s.t > 0.1) {
      const n = nearestTarget(s.x, s.y, s.hit, 460);
      if (n) {
        const cur = Math.atan2(s.vy, s.vx); let df = Math.atan2(n.y - s.y, n.x - s.x) - cur; df = Math.atan2(Math.sin(df), Math.cos(df));
        const na = cur + clamp(df, -6.5 * dt, 6.5 * dt), sp = Math.hypot(s.vx, s.vy); s.vx = Math.cos(na) * sp; s.vy = Math.sin(na) * sp;
      }
    }
    if (wt.boomer) {
      if (!s.back) { s.out -= dt; if (s.out <= 0) { s.back = true; s.hit.clear(); } }
      else {
        const a = Math.atan2(p.y - s.y, p.x - s.x), sp = wt.spd * 1.15;
        s.vx = Math.cos(a) * sp; s.vy = Math.sin(a) * sp;
        if (Math.hypot(p.x - s.x, p.y - s.y) < 20) dead = true;
      }
    }
    if (bk(s.kind) === 'firestaff' && Math.random() < dt * 30) amb.push({ k: 'ember', x: s.x + rand(-4, 4), y: s.y + rand(-4, 4), vx: rand(-20, 20), vy: rand(-40, -10), life: 0.4, max: 0.4 });
    const px = s.x, py = s.y;
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (!dead && !(wt.boomer && s.back) && rockAt(s.x, s.y)) {
      if (wt.boomer) { s.back = true; s.hit.clear(); s.x = px; s.y = py; spark(s.x, s.y, '#cfd6dc', 3, 100, 2, 0.2); }
      else if (s.bomb) { dead = true; boom = true; s.x = px; s.y = py; }
      else if (s.bounce > 0) {
        s.bounce--;
        const bx = rockAt(s.x, py), by = rockAt(px, s.y);
        if (bx || !by) s.vx *= -1;
        if (by || !bx) s.vy *= -1;
        s.x = px; s.y = py; s.hit.clear();
      } else { dead = true; spark(s.x, s.y, wt.col || '#cfd6dc', 5, 130, 2, 0.25); }
    }
    if (!dead) {
      for (const e of enemies) {
        if (e.hp <= 0 || e.under || e.spawnT > 0.3 || s.hit.has(e)) continue;
        if ((s.x - e.x) ** 2 + (s.y - e.y) ** 2 < (e.r + s.r) ** 2) {
          if (s.bomb) { dead = true; boom = true; break; }
          s.hit.add(e); hitEnemy(e, s);
          if (s.rico > 0 && !wt.boomer) {
            const n = nearestTarget(e.x, e.y, s.hit, 280);
            if (n) { s.rico--; const a = Math.atan2(n.y - s.y, n.x - s.x), sp = Math.hypot(s.vx, s.vy); s.vx = Math.cos(a) * sp; s.vy = Math.sin(a) * sp; s.life = 2; break; }
          }
          if (!s.pierce) dead = true;
          break;
        }
      }
    }
    if (boom) detonate(s);
    if (dead) pshots.splice(i, 1);
  }
}
function updateEnemies(dt) {
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e.hp <= 0) continue;
    e.flash -= dt; e.orbCd -= dt;
    if (e.spawnT > 0) { e.spawnT -= dt; continue; }
    const sm = e.slow > 0 ? 0.45 : 1; e.slow -= dt;
    if (e.burn > 0) {
      e.burn -= dt; e.burnTick -= dt;
      if (e.burnTick <= 0) { e.burnTick = 0.5; damageEnemy(e, e.burnDps * 0.5, false, true); }
      if (Math.random() < 0.3) amb.push({ k: 'ember', x: e.x + rand(-e.r, e.r) * 0.6, y: e.y, vx: 0, vy: -60, life: 0.5, max: 0.5 });
      if (e.hp <= 0) continue;
    }
    if (e.elite && Math.random() < dt * 5) amb.push({ k: 'sparkle', x: e.x + rand(-e.r, e.r), y: e.y + rand(-e.r, e.r), vx: 0, vy: -25, life: 0.6, max: 0.6, col: '#ffd34d' });
    AI[e.type](e, dt, sm);
    if (e.champ) champTick(e, dt);
    if (!e.under && !e.passive && e.state !== 'dizzy' && (e.x - p.x) ** 2 + (e.y - p.y) ** 2 < (e.r + p.r - 3) ** 2) hurtPlayer(e.dmg);
    if (state !== 'play') return;
  }
  for (let i = 0; i < enemies.length; i++) for (let j = i + 1; j < enemies.length; j++) {
    const a = enemies[i], b = enemies[j]; if (a.under || b.under) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = a.r + b.r;
    if (d > 0 && d < m) { const k = (m - d) / d * 0.5; const wa = a.boss ? 0 : (b.boss ? 1 : 0.5), wb = b.boss ? 0 : (a.boss ? 1 : 0.5); a.x -= dx * k * wa; a.y -= dy * k * wa; b.x += dx * k * wb; b.y += dy * k * wb; }
  }
  enemies = enemies.filter(e => e.hp > 0);
}
function updateEBullets(dt) {
  for (let i = ebullets.length - 1; i >= 0; i--) {
    const b = ebullets[i]; if (!b) continue; // Walhall-Wiederbelebung leert die Liste mitten in der Schleife
    if (b.home > 0) {
      b.home -= dt; const cur = Math.atan2(b.vy, b.vx); let df = Math.atan2(p.y - b.y, p.x - b.x) - cur; df = Math.atan2(Math.sin(df), Math.cos(df));
      const na = cur + clamp(df, -1.4 * dt, 1.4 * dt), sp = Math.hypot(b.vx, b.vy); b.vx = Math.cos(na) * sp; b.vy = Math.sin(na) * sp;
    }
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if (b.kind === 'fire' && Math.random() < dt * 10) amb.push({ k: 'ember', x: b.x, y: b.y, vx: rand(-10, 10), vy: rand(-20, 0), life: 0.3, max: 0.3 });
    if (b.life <= 0 || rockAt(b.x, b.y)) {
      if (b.split) { for (let k = 0; k < b.split; k++) { const a = k * TAU / b.split + 0.2; ebullets.push({ x: b.x, y: b.y, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, r: 8, kind: 'rock', dmg: b.dmg * 0.6, life: 5 }); } shake = Math.max(shake, 5); }
      spark(b.x, b.y, bulletCol(b.kind), 4, 100, 2, 0.25); ebullets.splice(i, 1); continue; }
    if ((b.x - p.x) ** 2 + (b.y - p.y) ** 2 < (b.r + p.r - 4) ** 2) {
      if (p.inv <= 0 && !cheats().god) { ebullets.splice(i, 1); hurtPlayer(b.dmg); if (state !== 'play') return; }
    }
  }
}
function updatePickups(dt) {
  for (let i = pickups.length - 1; i >= 0; i--) {
    const k = pickups[i]; if (!k) continue; k.t += dt;
    const d = Math.hypot(p.x - k.x, p.y - k.y);
    const big = k.type === 'weapon' || k.type === 'chest';
    const reach = big ? 45 : 80, delay = big ? 0.9 : 0.4;
    if (((roomCleared && (k.type !== 'chest' || k.t > 2.2)) || d < reach) && k.t > delay) {
      // nie über den Zwerg hinausschießen (sonst zittern Münzen bei wenigen FPS um ihn herum)
      const a = Math.atan2(p.y - k.y, p.x - k.x), s = (big ? 320 : 520) + k.t * 200, st = Math.min(d, s * dt);
      k.x += Math.cos(a) * st; k.y += Math.sin(a) * st; k.mag = true;
    } else {
      k.x += k.vx * dt; k.y += k.vy * dt; k.vx *= 0.9; k.vy *= 0.9;
      k.x = clamp(k.x, R.x + 10, R.x + R.w - 10); k.y = clamp(k.y, R.y + 10, R.y + R.h - 10);
    }
    if (k.type === 'weapon' && Math.random() < dt * (3 + k.item.rar * 4)) amb.push({ k: 'sparkle', x: k.x + rand(-10, 10), y: k.y + rand(-10, 10), vx: 0, vy: -30, life: 0.7, max: 0.7, col: RARITY[k.item.rar].col });
    if ((d < 20 || (k.mag && Math.hypot(p.x - k.x, p.y - k.y) < 22)) && k.t > delay) {
      pickups.splice(i, 1);
      if (k.type === 'gold') { run.gold += k.val; sfx('coin'); }
      else if (k.type === 'xp') addXp(k.val);
      else if (k.type === 'chest') {
        const D = chestDef(k.val || 0); run.chests.push(D.id); sfx('chest');
        spark(p.x, p.y, D.col, 20, 220, 3, 0.6); addText(p.x, p.y - 44, '{chest} +1', D.col, true);
        toast(`{chest} ${D.name} eingesackt – wird nach der Mission geöffnet`, D.col);
      }
      else if (k.type === 'weapon') { collectWeapon(k.item); return; }
    }
  }
}
function collectWeapon(item) {
  addToInv(item); run.weapons.push(item);
  persist(); sfx('loot');
  spark(p.x, p.y, RARITY[item.rar].col, 20, 220, 3, 0.7);
  toast(`${WTYPES[item.type].ic} ${weaponName(item)} (${RARITY[item.rar].name}) gefunden!`, RARITY[item.rar].col);
  if (item.rar >= 3) { effects.push({ type: 'ring', x: p.x, y: p.y, r: 90, life: 0.6, max: 0.6, col: hexRgb(RARITY[item.rar].col) }); shake = Math.max(shake, 5); }
}
function updateCritters(dt) {
  for (const c of critters) {
    const d = Math.hypot(c.x - p.x, c.y - p.y);
    let sp = c.speed;
    let threat = d < 120 ? p : null;
    if (!threat) for (const e of enemies) if (!e.fly && Math.hypot(c.x - e.x, c.y - e.y) < 60) { threat = e; break; }
    if (threat) { if (c.flee <= 0) { c.ang = angTo(threat, c) + rand(-0.6, 0.6); if (Math.random() < 0.3) sfx('squeak'); } c.flee = 0.6; sp = 230; c.pause = 0; }
    else {
      c.flee -= dt; c.t -= dt;
      if (c.t <= 0) { c.t = rand(0.8, 2.5); c.ang = rand(0, TAU); c.pause = Math.random() < 0.45 ? rand(0.6, 1.8) : 0; }
      if (c.pause > 0) { c.pause -= dt; sp = 0; }
    }
    const ox = c.x, oy = c.y;
    c.x += Math.cos(c.ang) * sp * dt; c.y += Math.sin(c.ang) * sp * dt;
    for (const o of obstacles) pushOut(c, o);
    clampRoom(c, false);
    const moved = Math.hypot(c.x - ox, c.y - oy);
    if (sp > 0 && moved < sp * dt * 0.3) c.ang += Math.PI / 2 + rand(-0.5, 0.5);
    c.anim += moved * 0.5;
    c.moving = moved > 0.1;
  }
}
function updateAmbient(dt) {
  ambT -= dt;
  if (ambT <= 0) {
    ambT = 0.08;
    for (const em of emitters) {
      if (em.k === 'ember' && Math.random() < 0.18) amb.push({ k: 'ember', x: em.x + rand(-8, 8), y: em.y, vx: rand(-10, 10), vy: rand(-45, -20), life: rand(0.8, 1.5), max: 1.5 });
      if (em.k === 'spore' && Math.random() < 0.08) amb.push({ k: 'spore', x: em.x + rand(-10, 10), y: em.y, vx: rand(-8, 8), vy: rand(-18, -8), life: rand(1.5, 2.5), max: 2.5, col: CH.mush });
    }
    if (run.ch === 2 && Math.random() < 0.18) effects.push({ type: 'drip', x: rand(R.x + 20, R.x + R.w - 20), y: rand(R.y + 30, R.y + R.h - 20), life: 0.7, max: 0.7 });
    if (run.ch === 3 && Math.random() < 0.3) amb.push({ k: 'ember', x: rand(R.x, R.x + R.w), y: R.y + R.h + 4, vx: rand(-10, 10), vy: rand(-60, -30), life: 3, max: 3 });
    if (torches.length && Math.random() < 0.25) { const t = pick(torches); amb.push({ k: 'smoke', x: t.x + rand(-2, 2), y: t.y - 18, vx: rand(-5, 5), vy: rand(-22, -12), life: 1.4, max: 1.4 }); }
  }
  for (let i = amb.length - 1; i >= 0; i--) {
    const a = amb[i];
    if (a.k === 'dust') {
      a.x += (a.vx + Math.sin(time * 0.6 + a.ph) * 4) * dt; a.y += a.vy * dt;
      if (a.y < R.y - 10) a.y = R.y + R.h; if (a.x < R.x) a.x = R.x + R.w; if (a.x > R.x + R.w) a.x = R.x;
      continue;
    }
    a.life -= dt; a.x += a.vx * dt; a.y += a.vy * dt;
    if (a.k === 'spore') a.x += Math.sin(time * 2 + a.y * 0.05) * 10 * dt;
    if (a.life <= 0) amb.splice(i, 1);
  }
  if (amb.length > 260) amb.splice(34, amb.length - 260);
  for (let i = decals.length - 1; i >= 0; i--) { decals[i].life -= dt; if (decals[i].life <= 0) decals.splice(i, 1); }
}
function updateParts(dt) {
  const dmp = Math.pow(0.92, dt * 60); let j = 0;
  for (let i = 0; i < parts.length; i++) { const q = parts[i]; q.life -= dt; if (q.life <= 0) continue; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= dmp; q.vy *= dmp; parts[j++] = q; }
  parts.length = Math.min(j, PART_CAP());
  j = 0; for (let i = 0; i < texts.length; i++) { const t = texts[i]; t.life -= dt; t.y -= 40 * dt; if (t.life > 0) texts[j++] = t; } texts.length = j;
  j = 0; for (let i = 0; i < effects.length; i++) { const f = effects[i]; f.life -= dt; if (f.life > 0) effects[j++] = f; } effects.length = j;
  const fxCap = [50, 90, 140, 200][GFX.particles]; if (effects.length > fxCap) effects.splice(0, effects.length - fxCap);
  const ambCap = [60, 120, 200, 280][GFX.particles]; if (amb.length > ambCap) amb.splice(34, amb.length - ambCap);
}

/* ---------------- Zeichnen ---------------- */
function bulletCol(k) { return { fire: '#ff7a2a', crystal: '#7fe9ff', shard: '#c9c2b8', ice: '#e0f6ff', thorn: '#8ad04a', ghost: '#7affc8', loki: '#7aff9a', rainbow: '#fff4c0', boulder: '#8a7e70', rune: '#ffcf6b', axe: '#8a7a6a' }[k] || '#b08a66'; }

function render() {
  ctx.setTransform(DPR * scale, 0, 0, DPR * scale, 0, 0);
  ctx.fillStyle = '#0d0a08'; ctx.fillRect(0, 0, W, H);
  if (!run || state === 'menu') { drawMenuBg(); drawFade(); return; }
  ctx.save();
  if (shake > 0) ctx.translate(rand(-shake, shake) * 0.6, rand(-shake, shake) * 0.6);
  ctx.drawImage(floorCanvas, 0, 0, W, H);
  drawLiveFloor();
  for (const d of decals) drawDecal(d);
  drawDoor();
  for (const t of torches) drawTorch(t);
  for (const c of critters) drawCritter(c);
  for (const k of pickups) drawPickup(k);
  const ents = enemies.slice().sort((a, b) => a.y - b.y);
  let pDrawn = false;
  for (const e of ents) { if (!pDrawn && e.y > p.y) { drawPlayer(); pDrawn = true; } drawEnemy(e); }
  if (!pDrawn) drawPlayer();
  for (const s of pshots) drawShot(s);
  drawOrbs();
  runeDraw();
  for (const q of parts) { ctx.globalAlpha = clamp(q.life / q.max, 0, 1); ctx.fillStyle = q.col; ctx.fillRect(q.x - q.size / 2, q.y - q.size / 2, q.size, q.size); }
  ctx.globalAlpha = 1;
  ctx.restore();
  drawLighting();
  ctx.save();
  if (shake > 0) ctx.translate(rand(-shake, shake) * 0.6, rand(-shake, shake) * 0.6);
  drawAmbient();
  drawTelegraphs();
  const hc = hiContrast();
  for (const b of ebullets) { drawEBullet(b); if (hc) { ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 3, 0, TAU); ctx.stroke(); ctx.lineWidth = 1.6; ctx.strokeStyle = cbPal() ? `rgb(${cbPal().danger})` : '#ffffff'; ctx.stroke(); } }
  for (const f of effects) drawEffect(f);
  drawTexts();
  ctx.restore();
  drawHUD();
  drawToasts();
  drawJoystick();
  drawFade();
}
function drawFade() { if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${clamp(fade, 0, 1)})`; ctx.fillRect(0, 0, W, H); } }

function drawLiveFloor() {
  for (const o of obstacles) {
    if (o.kind !== 'pit') continue;
    if (CH.pit === 'lava') {
      ctx.save(); ctx.beginPath(); rr(ctx, o.x + 2, o.y + 2, o.w - 4, o.h - 4, 9); ctx.clip();
      ctx.globalAlpha = 0.25 + Math.sin(time * 2 + o.seed) * 0.12; ctx.fillStyle = '#ffe07a'; ctx.fillRect(o.x, o.y, o.w, o.h); ctx.globalAlpha = 1;
      const n = Math.ceil(o.w * o.h / 1600);
      for (let k = 0; k < n; k++) {
        const ph = (time * 0.5 + k * 0.618 + o.seed) % 1, hx = o.x + 10 + ((k * 73.13 + o.seed * 7) % (o.w - 20)), hy = o.y + 10 + ((k * 41.7 + o.seed * 3) % (o.h - 20));
        ctx.strokeStyle = `rgba(255,240,170,${1 - ph})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(hx, hy, 2 + ph * 7, 0, TAU); ctx.stroke();
        ctx.fillStyle = `rgba(255,220,120,${0.8 * (1 - ph)})`; circ(ctx, hx, hy, 2.5 * (1 - ph) + 0.5);
      }
      ctx.restore();
    } else if (CH.pit === 'water') {
      ctx.save(); ctx.beginPath(); rr(ctx, o.x + 2, o.y + 2, o.w - 4, o.h - 4, 9); ctx.clip();
      ctx.strokeStyle = 'rgba(150,225,255,.28)'; ctx.lineWidth = 1.4;
      for (let k = 0; k < (o.w * o.h) / 900; k++) {
        const hx = o.x + ((k * 57.3 + time * 14 + o.seed) % o.w), hy = o.y + 8 + ((k * 31.1 + o.seed) % (o.h - 16));
        ctx.beginPath(); ctx.moveTo(hx - 6, hy); ctx.quadraticCurveTo(hx, hy - 3 + Math.sin(time * 3 + k) * 1.5, hx + 6, hy); ctx.stroke();
      }
      ctx.restore();
    } else {
      ctx.fillStyle = `rgba(120,100,140,${0.06 + Math.sin(time + o.seed) * 0.03})`; rr(ctx, o.x + 6, o.y + 10, o.w - 12, o.h - 16, 8); ctx.fill();
    }
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const gp of glowProps) {
    const a = 0.22 + Math.sin(time * gp.sp + gp.x) * 0.1;
    const g = ctx.createRadialGradient(gp.x, gp.y, 0, gp.x, gp.y, gp.r);
    g.addColorStop(0, `rgba(${gp.col},${a})`); g.addColorStop(1, `rgba(${gp.col},0)`);
    ctx.fillStyle = g; ctx.fillRect(gp.x - gp.r, gp.y - gp.r, gp.r * 2, gp.r * 2);
  }
  ctx.restore();
}
function drawDecal(d) {
  ctx.globalAlpha = clamp(d.life / 6, 0, 1) * 0.45; ctx.fillStyle = d.col;
  for (const [ox, oy, r] of d.blobs) ell(ctx, d.x + ox, d.y + oy, r, r * 0.6);
  ctx.globalAlpha = 1;
}
function drawDoor() {
  const x = W / 2 - DOOR_W / 2, y = R.y - 50;
  ctx.fillStyle = '#050302'; ctx.fillRect(x, y, DOOR_W, 54);
  if (roomCleared && moreRooms()) {
    const g = ctx.createLinearGradient(0, y, 0, y + 54); g.addColorStop(0, `rgba(255,200,120,${0.35 + Math.sin(time * 3) * 0.1})`); g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = g; ctx.fillRect(x, y, DOOR_W, 54);
    const by = R.y + 34 + Math.sin(time * 5) * 6;
    ctx.fillStyle = '#ffd36b'; ctx.strokeStyle = OL; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W / 2, by - 15); ctx.lineTo(W / 2 + 15, by + 2); ctx.lineTo(W / 2 + 6, by + 2); ctx.lineTo(W / 2 + 6, by + 12); ctx.lineTo(W / 2 - 6, by + 12); ctx.lineTo(W / 2 - 6, by + 2); ctx.lineTo(W / 2 - 15, by + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    for (let i = 0; i < 6; i++) { ctx.fillStyle = '#3a3c42'; ctx.fillRect(x + 7 + i * 15, y, 6, 54); ctx.fillStyle = '#7a7e86'; ctx.fillRect(x + 7 + i * 15, y, 2, 54); }
    ctx.fillStyle = '#4a4c52'; ctx.fillRect(x, y + 14, DOOR_W, 5); ctx.fillRect(x, y + 36, DOOR_W, 5);
    ctx.fillStyle = '#2a2a2a'; for (let i = 0; i < 6; i++) { circ(ctx, x + 10 + i * 15, y + 16.5, 1.5); circ(ctx, x + 10 + i * 15, y + 38.5, 1.5); }
  }
  beam(ctx, x - 14, y - 8, 14, 62); beam(ctx, x + DOOR_W, y - 8, 14, 62);
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(x - 18, y - 16, DOOR_W + 36, 12); ctx.fillStyle = '#7a5232'; ctx.fillRect(x - 18, y - 16, DOOR_W + 36, 3);
  ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.strokeRect(x - 18, y - 16, DOOR_W + 36, 12);
  ctx.fillStyle = '#ffcf6b'; ctx.font = '900 9px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`${run.room}`, W / 2, y - 7);
}
function drawTorch(t) {
  ctx.fillStyle = '#2a2a2a'; ctx.fillRect(t.x - 5, t.y + 2, 10, 4);
  ctx.fillStyle = '#5a3a22'; ctx.save(); ctx.translate(t.x, t.y); ctx.rotate(t.x < W / 2 ? 0.25 : -0.25); ctx.fillRect(-2.5, -8, 5, 18); ctx.fillStyle = '#3a3a3a'; ctx.fillRect(-3.5, -10, 7, 4); ctx.restore();
  const f = 1 + Math.sin(time * 14 + t.y) * 0.15, f2 = 1 + Math.sin(time * 21 + t.y * 2) * 0.12;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(t.x, t.y - 14, 0, t.x, t.y - 14, 34); g.addColorStop(0, 'rgba(255,170,80,.45)'); g.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = g; ctx.fillRect(t.x - 34, t.y - 48, 68, 68); ctx.restore();
  ctx.fillStyle = '#ff5a1a'; ell(ctx, t.x, t.y - 14, 6.5 * f2, 11 * f);
  ctx.fillStyle = '#ffb02a'; ell(ctx, t.x, t.y - 12, 4.5 * f, 8 * f2);
  ctx.fillStyle = '#fff0a0'; ell(ctx, t.x, t.y - 10, 2.2, 4.5 * f);
}
function drawLighting() {
  if (!GFX.light) { ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(0, 0, W, H); return; }
  dctx.setTransform(DPR * scale * LR, 0, 0, DPR * scale * LR, 0, 0);
  dctx.globalCompositeOperation = 'source-over';
  dctx.clearRect(0, 0, W, H);
  dctx.fillStyle = CH.dark; dctx.fillRect(0, 0, W, H);
  dctx.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, a = 1) => { dctx.globalAlpha = a; dctx.drawImage(holeSpr, x - r, y - r, r * 2, r * 2); };
  hole(p.x, p.y, 330);
  for (const t of torches) hole(t.x, t.y, 150 + Math.sin(time * 9 + t.y) * 8, 0.8);
  for (const l of lights) hole(l.x, l.y, l.r * (1 + Math.sin(time * 3 + l.x) * 0.04), l.a);
  for (const e of enemies) if (e.type === 'imp' || e.type === 'crystal' || e.type === 'wraith' || e.elite || e.type === 'treasure' || (e.type === 'king' && run.ch > 1)) hole(e.x, e.y, 90, 0.7);
  for (const k of pickups) if (k.type === 'weapon' || k.type === 'chest') hole(k.x, k.y, 75, 0.8);
  if (GFX.quality) { let n = 0; for (const s of pshots) if (WTYPES[s.kind] && WTYPES[s.kind].proj === 'orb' && !s.shard && n++ < 24) hole(s.x, s.y, 60, 0.55); }
  if (roomCleared) hole(W / 2, R.y, 120, 0.8);
  dctx.globalAlpha = 1;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(dark, 0, 0, cv.width, cv.height); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p.x, p.y - 10, 0, p.x, p.y - 10, 200);
  g.addColorStop(0, 'rgba(255,190,110,0.16)'); g.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = g; ctx.fillRect(p.x - 200, p.y - 210, 400, 400);
  ctx.restore();
}
function drawAmbient() {
  ctx.save();
  for (const a of amb) {
    if (a.k === 'dust') {
      const d = Math.hypot(a.x - p.x, a.y - p.y), al = clamp(1 - d / 300, 0, 1) * (0.25 + Math.sin(time * 2 + a.ph) * 0.15);
      if (al <= 0.01) continue; ctx.fillStyle = `rgba(255,235,200,${al})`; ctx.fillRect(a.x, a.y, a.s, a.s); continue;
    }
    const f = clamp(a.life / a.max, 0, 1);
    if (a.k === 'ember') { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,${120 + f * 100 | 0},40,${f})`; circ(ctx, a.x, a.y, 1.2 + f * 1.3); }
    else if (a.k === 'spore') { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = f * 0.8; ctx.fillStyle = a.col; circ(ctx, a.x, a.y, 1.8); ctx.globalAlpha = f * 0.25; circ(ctx, a.x, a.y, 5); ctx.globalAlpha = 1; }
    else if (a.k === 'sparkle') {
      ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = a.col || '#fff3b0'; ctx.globalAlpha = f; ctx.lineWidth = 1.3; const s = 2 + f * 3;
      ln(ctx, a.x - s, a.y, a.x + s, a.y); ln(ctx, a.x, a.y - s, a.x, a.y + s); ctx.globalAlpha = 1;
    }
    else if (a.k === 'smoke') { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(90,80,75,${f * 0.25})`; circ(ctx, a.x, a.y, 3 + (1 - f) * 7); }
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
}
function drawCritter(c) {
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.ang);
  const w = Math.sin(c.anim) * (c.moving ? 1 : 0);
  ctx.lineWidth = 1;
  if (c.kind === 'rat') {
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ell(ctx, 1, 3, 9, 4);
    ctx.strokeStyle = '#c89a9a'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-7, 0); ctx.quadraticCurveTo(-13, 5 * w + 3, -18, -2 + w * 3); ctx.stroke();
    ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0, 0, 8, 4.8, 0, 0, TAU); fs(ctx, '#6d6566', OL);
    ctx.beginPath(); ctx.ellipse(7, 0, 4, 3.2, 0, 0, TAU); fs(ctx, '#7a7273', OL);
    ctx.fillStyle = '#e8a8b0'; circ(ctx, 5, -3, 1.6); circ(ctx, 5, 3, 1.6); circ(ctx, 11, 0, 1);
    ctx.fillStyle = '#000'; circ(ctx, 8, -1.5, 0.8); circ(ctx, 8, 1.5, 0.8);
  } else if (c.kind === 'beetle') {
    ctx.strokeStyle = '#111'; ctx.lineWidth = 1;
    for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) ln(ctx, i * 3, 0, i * 3 + w * 1.5 * s, s * 7);
    ctx.beginPath(); ctx.ellipse(0, 0, 6.5, 4.5, 0, 0, TAU); fs(ctx, '#1c2440', OL);
    ctx.beginPath(); ctx.arc(6, 0, 2.6, 0, TAU); fs(ctx, '#141a30', OL);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(127,227,255,${0.6 + Math.sin(time * 4 + c.x) * 0.3})`; circ(ctx, -2, -1.6, 1.4); circ(ctx, -2, 1.6, 1.4); circ(ctx, 2, 0, 1.1); ctx.restore();
  } else {
    ctx.strokeStyle = OL; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(-11, w * 4, -16, -w * 3); ctx.lineWidth = 3; ctx.strokeStyle = '#c44a1a'; ctx.stroke();
    ctx.lineWidth = 1; ctx.strokeStyle = OL;
    for (const s of [-1, 1]) { ln(ctx, 3, 0, 4 + w * 2, s * 6); ln(ctx, -3, 0, -4 - w * 2, s * 6); }
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 3.4, 0, 0, TAU); fs(ctx, '#d0561e', OL);
    ctx.beginPath(); ctx.ellipse(7, 0, 3.2, 2.6, 0, 0, TAU); fs(ctx, '#d86a2a', OL);
    ctx.fillStyle = '#2a0a00'; for (let i = -4; i <= 3; i += 3.5) circ(ctx, i, 0, 1.1);
    ctx.fillStyle = '#ffe07a'; circ(ctx, 8.5, -1.2, 0.8); circ(ctx, 8.5, 1.2, 0.8);
  }
  ctx.restore();
}
function drawPlayer() {
  if (p.inv > 0 && Math.floor(time * 20) % 2 === 0 && !cheats().god) ctx.globalAlpha = 0.45;
  drawDwarf(ctx, p.x, p.y, p.face, 1.1, outfitObj(), { t: time, moving: p.moving, throwing: p.throwAnim, weapon: p.wtype, metal: p.metal, elem: p.elem });
  ctx.globalAlpha = 1;
  const w = 40, f = clamp(p.hp / p.maxHp, 0, 1);
  ctx.fillStyle = 'rgba(0,0,0,.65)'; rr(ctx, p.x - w / 2 - 1.5, p.y - 46, w + 3, 7, 3); ctx.fill();
  ctx.fillStyle = f > 0.3 ? '#5bd14a' : '#e8453c'; rr(ctx, p.x - w / 2, p.y - 44.8, Math.max(2, w * f), 4.6, 2); ctx.fill();
  if (cheats().god) { ctx.strokeStyle = `rgba(255,220,90,${0.4 + Math.sin(time * 4) * 0.2})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y - 2, 26, 0, TAU); ctx.stroke(); }
}
function shotElemCol() {
  if (p.elem) return ELEM[p.elem].col;
  return p.skills.fire ? '#ff8a3a' : p.skills.ice ? '#9be7ff' : p.skills.bolt ? '#fff17a' : null;
}
function drawShot(s) {
  const wt = WTYPES[s.kind] || WTYPES.pick, ec = shotElemCol(), va = Math.atan2(s.vy, s.vx);
  if (p.rar === 4 && !s.shard && GFX.quality) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glowSpr(RARITY[4].col), s.x - 22, s.y - 22, 44, 44); ctx.restore(); }
  if (wt.proj === 'orb') { drawMagicShot(s, wt, va); return; }
  if (wt.proj === 'bolt') {
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(va);
    ctx.strokeStyle = ec ? ec + '66' : 'rgba(255,240,200,.3)'; ctx.lineWidth = 3; ln(ctx, -40, 0, -10, 0);
    ctx.strokeStyle = OL; ctx.lineWidth = 3.6; ln(ctx, -13, 0, 8, 0); ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 2; ln(ctx, -13, 0, 8, 0);
    ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(6, -4); ctx.lineTo(6, 4); ctx.closePath(); ctx.lineWidth = 1; fs(ctx, p.metal, OL);
    ctx.fillStyle = ec || '#d03a3a'; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-15, -5); ctx.lineTo(-13, 0); ctx.lineTo(-15, 5); ctx.closePath(); ctx.fill();
    ctx.restore(); return;
  }
  if (wt.proj === 'bomb') {
    const k = clamp(s.t / s.life0, 0, 1), hgt = Math.sin(k * Math.PI) * 46;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ell(ctx, s.x, s.y + 8, 9 - hgt * 0.06, 3.5);
    ctx.save(); ctx.translate(s.x, s.y - hgt); ctx.rotate(s.spin * 0.4); ctx.scale(0.85, 0.85); drawWeaponShape(ctx, s.kind, p.metal, null); ctx.restore();
    return;
  }
  const point = wt.proj === 'point';
  const ang = point ? va + Math.PI / 2 : s.spin;
  const bkk = bk(s.kind), sc = bkk === 'hammer' ? 0.95 : bkk === 'dagger' ? 0.8 : bkk === 'spear' ? 1 : 0.78;
  for (let k = GFX.quality ? 2 : 0; k >= 0; k--) {
    ctx.save(); ctx.globalAlpha = k === 0 ? 1 : k === 1 ? 0.28 : 0.12;
    ctx.translate(s.x - s.vx * 0.016 * k, s.y - s.vy * 0.016 * k); ctx.rotate(ang - (point ? 0 : k * 0.35)); ctx.scale(sc, sc);
    drawWeaponShape(ctx, s.kind, p.metal, k === 0 ? ec : null); ctx.restore();
  }
}
function drawMagicShot(s, wt, va) {
  const col = wt.col, r = s.r;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let k = GFX.quality ? 6 : 2; k >= 1; k--) { ctx.globalAlpha = 0.09 * (7 - k); ctx.fillStyle = col; circ(ctx, s.x - s.vx * 0.011 * k, s.y - s.vy * 0.011 * k, r * (1 - k * 0.11)); }
  ctx.globalAlpha = 1;
  ctx.globalAlpha = 1.35; ctx.drawImage(glowSpr(col), s.x - r * 2.6, s.y - r * 2.6, r * 5.2, r * 5.2); ctx.drawImage(glowSpr(col), s.x - r * 1.6, s.y - r * 1.6, r * 3.2, r * 3.2);
  ctx.restore();
  if (bk(s.kind) === 'froststaff') {
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(va + Math.PI / 2); crystalSpike(ctx, 0, r * 0.9, col, r * (s.shard ? 1.8 : 2.6), 0); ctx.restore();
  } else if (bk(s.kind) === 'stormstaff') {
    ctx.fillStyle = '#fffbe0'; circ(ctx, s.x, s.y, r * 0.6);
    ctx.strokeStyle = '#fff6a0'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) { const a = rand(0, TAU); ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + Math.cos(a) * r * 1.2 + rand(-3, 3), s.y + Math.sin(a) * r * 1.2 + rand(-3, 3)); ctx.lineTo(s.x + Math.cos(a) * r * 2, s.y + Math.sin(a) * r * 2); ctx.stroke(); }
  } else if (bk(s.kind) === 'grimoire') {
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(time * 6);
    ctx.strokeStyle = '#f0d8ff'; ctx.lineWidth = 1.5; ctx.strokeRect(-r * 0.55, -r * 0.55, r * 1.1, r * 1.1);
    ctx.rotate(Math.PI / 4); ctx.strokeRect(-r * 0.55, -r * 0.55, r * 1.1, r * 1.1); ctx.restore();
    ctx.fillStyle = '#fff'; circ(ctx, s.x, s.y, r * 0.35);
  } else {
    const cg = ctx.createRadialGradient(s.x - 2, s.y - 2, 0.5, s.x, s.y, r); cg.addColorStop(0, '#fff6d0'); cg.addColorStop(0.5, '#ffd06a'); cg.addColorStop(1, col);
    ctx.fillStyle = cg; circ(ctx, s.x, s.y, r);
  }
}
function drawOrbs() {
  if (!p.skills.orb) return;
  const n = p.skills.orb * 2;
  for (let i = 0; i < n; i++) {
    const a = p.orbAngle + i * TAU / n, x = p.x + Math.cos(a) * 62, y = p.y + Math.sin(a) * 62;
    ctx.beginPath(); ctx.arc(x, y, 10, 0, TAU); ctx.lineWidth = 1.5; fs(ctx, '#6e6258', OL);
    ctx.fillStyle = 'rgba(255,255,255,.2)'; circ(ctx, x - 3, y - 3, 3.5);
    ctx.fillStyle = CH.accent; circ(ctx, x - 3, y + 1, 2.6); circ(ctx, x + 3, y + 3, 2);
  }
}
function drawPickup(k) {
  if (k.type === 'gold') {
    const sq = Math.abs(Math.cos(time * 5 + k.x));
    ctx.fillStyle = '#7a520a'; ell(ctx, k.x, k.y + 1, 6 * sq + 1, 6); ctx.fillStyle = '#ffd34d'; ell(ctx, k.x, k.y, 6 * sq + 0.8, 6);
    ctx.fillStyle = '#fff3a8'; ell(ctx, k.x - 2 * sq, k.y - 2, 1.8 * sq + 0.3, 1.8);
  } else if (k.type === 'xp') {
    ctx.save(); ctx.translate(k.x, k.y); ctx.rotate(Math.PI / 4 + time * 2);
    ctx.fillStyle = 'rgba(80,190,255,.25)'; ctx.fillRect(-8, -8, 16, 16);
    ctx.fillStyle = '#3fb7ff'; ctx.fillRect(-5, -5, 10, 10); ctx.fillStyle = '#bff0ff'; ctx.fillRect(-5, -5, 4, 4);
    ctx.restore();
  } else if (k.type === 'chest') {
    const tier = k.val || 0, b = Math.sin(time * 4) * 2;
    if (Math.random() < 0.08 + Math.min(tier, 4) * 0.06) amb.push({ k: 'sparkle', x: k.x + rand(-16, 16), y: k.y + rand(-16, 6), vx: 0, vy: -25, life: 0.6, max: 0.6, col: chestDef(tier).col });
    drawChest(ctx, tier, k.x, k.y + b, tier > 10 ? 1.2 : 1.05, false, time);
  } else if (k.type === 'weapon') {
    const it = k.item, col = RARITY[it.rar].col, b = Math.sin(time * 3 + k.x) * 3;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gr = ctx.createLinearGradient(0, k.y - 90, 0, k.y + 6); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, col + '88');
    ctx.fillStyle = gr; ctx.fillRect(k.x - 9, k.y - 90, 18, 96);
    const g = ctx.createRadialGradient(k.x, k.y, 0, k.x, k.y, 30); g.addColorStop(0, col + '77'); g.addColorStop(1, col + '00'); ctx.fillStyle = g; ctx.fillRect(k.x - 30, k.y - 30, 60, 60);
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ell(ctx, k.x, k.y + 12, 11, 3.5);
    if (it.rar === 4) { ctx.save(); ctx.translate(k.x, k.y - 4); drawMythicAura(ctx, time, 22); ctx.restore(); }
    ctx.save(); ctx.translate(k.x, k.y + b - 4); ctx.rotate(Math.sin(time * 2) * 0.25); drawWeaponShape(ctx, it.type, RARITY[it.rar].metal, it.elem ? ELEM[it.elem].col : null); ctx.restore();
  }
}
/* Maulwurf-Varianten der ersten drei Level */
const MOLE_FX = {};
const MOLE_PAL = {
  1: { name: 'Grabmaul der Wühler', b1: '#7a5a42', b2: '#3e2a1e', belly: '#8a6a52', helm: '#d8b23a', helm2: '#b8922a', lamp: '#fff6b0', bullet: 'rock', dirt: '#7a5a3a', dk: '#8a6a4a' },
  2: { name: 'Kristallgräber Glimmzahn', b1: '#6a8ab8', b2: '#22344e', belly: '#9ab8d8', helm: '#8fe8ff', helm2: '#4aa8d0', lamp: '#e8ffff', bullet: 'crystal', dirt: '#8fd8ff', dk: '#5a8ab0' },
  3: { name: 'Glutwühler Aschmaul', b1: '#5a2a1a', b2: '#1a0a06', belly: '#a84a2a', helm: '#3a2a26', helm2: '#1a1210', lamp: '#ffb040', bullet: 'fire', dirt: '#ff7a2a', dk: '#6a3a2a' },
};
function molePal(e) { return MOLE_PAL[e.mv || 1] || MOLE_PAL[1]; }
function drawEnemy(e) {
  const fl = e.flash > 0, es = e.sc || (e.elite ? 1.25 : 1), r = e.r / es;
  curE = e;
  if ((e.elite || e.champ) && !e.under) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const rad = e.r * 2.2, g = ctx.createRadialGradient(e.x, e.y, e.r * 0.3, e.x, e.y, rad);
    g.addColorStop(0, `rgba(255,200,60,${0.35 + Math.sin(time * 5) * 0.12})`); g.addColorStop(1, 'rgba(255,200,60,0)');
    ctx.fillStyle = g; ctx.fillRect(e.x - rad, e.y - rad, rad * 2, rad * 2); ctx.restore();
    ctx.strokeStyle = `rgba(255,210,80,${0.5 + Math.sin(time * 5) * 0.3})`; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.lineDashOffset = -time * 20;
    ctx.beginPath(); ctx.ellipse(e.x, e.y + e.r * 0.8, e.r * 1.2, e.r * 0.45, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.save(); ctx.translate(e.x, e.y);
  if (e.spawnT > 0) { ctx.globalAlpha = clamp(1 - e.spawnT / 0.6, 0.05, 1); }
  if (e.under) {
    ctx.fillStyle = 'rgba(90,60,35,.95)'; ell(ctx, 0, 4, 28, 12); ctx.fillStyle = 'rgba(140,100,60,.95)'; ell(ctx, 0, 0, 16, 7);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = '#5a4030'; circ(ctx, Math.cos(i * 1.3 + time * 3) * 18, 4 + Math.sin(i * 1.3 + time * 3) * 6, 3); }
    ctx.restore(); return;
  }
  if (!e.fly) { ctx.fillStyle = 'rgba(0,0,0,.38)'; ell(ctx, 0, e.r * 0.8, e.r * 0.95, e.r * 0.35); }
  ctx.scale(es, es);
  const W_ = '#ffffff';
  ctx.lineWidth = 1.3; ctx.lineJoin = 'round';
  switch (e.type) {
    case 'bat': {
      const f = Math.sin(time * 18 + e.seed) * 0.6;
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ell(ctx, 0, 20, 10, 4);
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(s * 24, -9 - f * 10); ctx.lineTo(s * 20, 3); ctx.lineTo(s * 14, -1); ctx.lineTo(s * 10, 6); ctx.lineTo(s * 4, 3); ctx.closePath();
        fs(ctx, fl ? W_ : '#3e2650', OL);
        ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; ln(ctx, s * 2, -1, s * 20, -7 - f * 9); ln(ctx, s * 2, 0, s * 14, -1); ctx.lineWidth = 1.3;
      }
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); fs(ctx, fl ? W_ : '#6b4585', OL);
      ctx.fillStyle = 'rgba(255,255,255,.15)'; ell(ctx, -3, -4, 4, 2.5);
      ctx.beginPath(); ctx.moveTo(-7, -6); ctx.lineTo(-5.5, -16); ctx.lineTo(-1.5, -8); ctx.closePath(); fs(ctx, fl ? W_ : '#6b4585', OL);
      ctx.beginPath(); ctx.moveTo(7, -6); ctx.lineTo(5.5, -16); ctx.lineTo(1.5, -8); ctx.closePath(); fs(ctx, fl ? W_ : '#6b4585', OL);
      ctx.fillStyle = '#ff3a3a'; circ(ctx, -3.5, -1, 2.3); circ(ctx, 3.5, -1, 2.3); ctx.fillStyle = '#fff'; circ(ctx, -4, -1.6, 0.7); circ(ctx, 3, -1.6, 0.7);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-3, 4); ctx.lineTo(-2, 8); ctx.lineTo(-1, 4); ctx.moveTo(1, 4); ctx.lineTo(2, 8); ctx.lineTo(3, 4); ctx.fill();
      break;
    }
    case 'slime': case 'slimeS': drawSlime(e, r, fl); break;
    case 'lord': case 'mirror': drawLord(e, fl); break;
    default: if (XDRAW[e.type]) XDRAW[e.type](e, fl); break;
    case 'goblin': case 'treasure': {
      const bob = Math.sin(time * (e.type === 'treasure' ? 16 : 8) + e.seed) * 1.2, tr = e.type === 'treasure';
      if (tr) {
        ctx.beginPath(); ctx.ellipse(-9, 2, 12, 11, -0.2, 0, TAU); fs(ctx, fl ? W_ : '#9a7a4a', OL);
        ctx.fillStyle = 'rgba(0,0,0,.2)'; ell(ctx, -6, 6, 7, 5);
        ctx.fillStyle = '#ffd34d'; for (const [cx, cy] of [[-12, -8], [-7, -9], [-3, -6]]) { ctx.beginPath(); ctx.arc(cx, cy, 3, 0, TAU); fs(ctx, '#ffd34d', OL); }
        ctx.fillStyle = '#6fe0ff'; ctx.beginPath(); ctx.moveTo(-10, -12); ctx.lineTo(-8, -15); ctx.lineTo(-6, -12); ctx.lineTo(-8, -9); ctx.closePath(); ctx.fill();
      }
      ctx.beginPath(); ctx.ellipse(0, 6, 11, 9, 0, 0, TAU); fs(ctx, fl ? W_ : (tr ? '#7a3a8a' : '#6b4a2b'), OL);
      ctx.fillStyle = tr ? '#e6c04a' : '#4a3020'; ctx.fillRect(-10, 7, 20, 3);
      const skin = fl ? W_ : (tr ? '#8aa84a' : '#7a9a4a');
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 8, -7 + bob); ctx.lineTo(s * 21, -13 + bob); ctx.lineTo(s * 8, -1 + bob); ctx.closePath(); fs(ctx, skin, OL); }
      ctx.beginPath(); ctx.arc(0, -5 + bob, 10, 0, TAU); fs(ctx, skin, OL);
      ctx.fillStyle = '#ffe14a'; circ(ctx, -4, -6 + bob, 2.6); circ(ctx, 4, -6 + bob, 2.6);
      ctx.fillStyle = '#111'; circ(ctx, -3.6, -6 + bob, 1.1); circ(ctx, 4.4, -6 + bob, 1.1);
      ctx.strokeStyle = '#2a1a0a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, -1 + bob, 4, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.fillRect(-2.5, -0.5 + bob, 1.6, 2); ctx.fillRect(1, -0.5 + bob, 1.6, 2);
      if (tr) { ctx.fillStyle = '#ffd34d'; circ(ctx, 18, -9 + bob, 2); ctx.beginPath(); ctx.arc(0, -9 + bob, 10, Math.PI, 0); ctx.closePath(); fs(ctx, '#5a2a6a', OL); ctx.fillStyle = '#ffd34d'; circ(ctx, 0, -18 + bob, 2.2); }
      else { ctx.beginPath(); ctx.arc(0, -9 + bob, 10, Math.PI, 0); ctx.closePath(); fs(ctx, '#5a4a3a', OL); ctx.fillStyle = '#8a7a6a'; ctx.fillRect(-10, -10 + bob, 20, 2); }
      if (e.state === 'throw') { ctx.beginPath(); ctx.arc(0, -25, 7, 0, TAU); fs(ctx, '#9a7a5a', OL); ctx.fillStyle = '#7a5a3a'; circ(ctx, 2, -23, 3); }
      break;
    }
    case 'spider': {
      const lw = Math.sin(time * (e.state === 'dash' ? 30 : 12) + e.seed) * 3;
      const c1 = run.ch === 2 ? '#2b3550' : '#3a2530', c2 = run.ch === 2 ? '#3d4b70' : '#4d3440';
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
        const yy = -6 + i * 4;
        ctx.strokeStyle = OL; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(s * 14, yy - 6 + (i % 2 ? lw : -lw)); ctx.lineTo(s * 21, yy + 6); ctx.stroke();
        ctx.strokeStyle = fl ? W_ : c2; ctx.lineWidth = 2.2; ctx.stroke();
      }
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.ellipse(0, 6, 11, 10, 0, 0, TAU); fs(ctx, fl ? W_ : c1, OL);
      ctx.fillStyle = run.ch === 2 ? 'rgba(127,233,255,.5)' : 'rgba(208,74,255,.45)'; ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(3, 6); ctx.lineTo(0, 11); ctx.lineTo(-3, 6); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -6, 8, 0, TAU); fs(ctx, fl ? W_ : c2, OL);
      ctx.fillStyle = run.ch === 2 ? '#7fe9ff' : '#d04aff';
      circ(ctx, -3, -8, 2.1); circ(ctx, 3, -8, 2.1); circ(ctx, -5.5, -4.5, 1.4); circ(ctx, 5.5, -4.5, 1.4); circ(ctx, -1.2, -11, 1); circ(ctx, 1.2, -11, 1);
      ctx.fillStyle = 'rgba(255,255,255,.2)'; ell(ctx, -3, 2, 4, 3);
      break;
    }
    case 'golem': {
      const sh = e.state === 'charge' ? rand(-1.5, 1.5) : 0;
      ctx.translate(sh, 0);
      const base = CH.golemCol || (run.ch === 2 ? '#56627d' : run.ch === 3 ? '#4d3a33' : '#787068');
      ctx.beginPath(); ctx.arc(-r * 0.95, 6, 7.5, 0, TAU); fs(ctx, fl ? W_ : shade(base, -15), OL);
      ctx.beginPath(); ctx.arc(r * 0.95, 6, 7.5, 0, TAU); fs(ctx, fl ? W_ : shade(base, -15), OL);
      const gr = ctx.createLinearGradient(-r, -r, r, r); gr.addColorStop(0, shade(base, 30)); gr.addColorStop(1, shade(base, -30));
      ctx.beginPath(); e.poly.forEach((k, i) => { const a = i / e.poly.length * TAU; const x = Math.cos(a) * r * k, y = Math.sin(a) * r * k; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.lineWidth = 1.6; fs(ctx, fl ? W_ : gr, OL);
      ctx.fillStyle = 'rgba(255,255,255,.14)'; ell(ctx, -6, -9, 10, 5);
      if (run.ch === 1) { ctx.fillStyle = 'rgba(90,150,60,.8)'; circ(ctx, -8, -14, 3); circ(ctx, -3, -16, 2.5); circ(ctx, 3, -15, 2); }
      if (run.ch === 2) { crystalSpike(ctx, -6, -14, '#7fe9ff', 9, -0.3); crystalSpike(ctx, 5, -15, '#7fe9ff', 7, 0.3); }
      ctx.strokeStyle = run.ch === 3 ? '#ff7a2a' : 'rgba(0,0,0,.45)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-12, 6); ctx.lineTo(-4, 12); ctx.lineTo(6, 8); ctx.moveTo(10, -4); ctx.lineTo(16, 4); ctx.stroke();
      ctx.fillStyle = e.state === 'charge' ? '#fff3a0' : '#ffae3a'; ctx.fillRect(-9, -5, 6, 4); ctx.fillRect(3, -5, 6, 4);
      if (e.state === 'charge') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,200,80,.4)'; circ(ctx, -6, -3, 6); circ(ctx, 6, -3, 6); ctx.restore(); }
      break;
    }
    case 'crystal': {
      const glow = e.t < 0.4;
      ctx.fillStyle = '#2a2a33'; ell(ctx, 0, 10, 18, 8);
      stoneBlob(ctx, 0, 9, 14, '#3a3a44', Math.random);
      const cols = CH.crys || (run.ch === 3 ? ['#ff8a3a', '#ffcf7a'] : ['#4ad4ff', '#bff4ff']);
      const shard = (x, h, w, a) => { ctx.save(); ctx.translate(x, 8); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-w, 0); ctx.lineTo(0, -h); ctx.lineTo(w, 0); ctx.closePath(); fs(ctx, fl ? W_ : cols[0], OL); ctx.fillStyle = fl ? W_ : cols[1]; ctx.beginPath(); ctx.moveTo(-w * 0.2, 0); ctx.lineTo(0, -h); ctx.lineTo(w, 0); ctx.closePath(); ctx.fill(); ctx.restore(); };
      shard(-9, 20, 6, -0.4); shard(9, 18, 6, 0.4); shard(0, 30, 8, 0);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${hexRgb(cols[0])},${glow ? 0.6 : 0.2 + Math.sin(time * 3 + e.seed) * 0.1})`; circ(ctx, 0, -6, glow ? 14 : 10); ctx.restore();
      break;
    }
    case 'imp': {
      const fl2 = Math.sin(time * 20 + e.seed) * 2;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,110,30,.35)'; circ(ctx, 0, -2, 22); ctx.restore();
      ctx.beginPath(); ctx.moveTo(0, -24 - fl2); ctx.quadraticCurveTo(15, -6, 12, 6); ctx.quadraticCurveTo(0, 18, -12, 6); ctx.quadraticCurveTo(-15, -6, 0, -24 - fl2); fs(ctx, fl ? W_ : '#ff5a1a', '#5a1a08');
      ctx.beginPath(); ctx.moveTo(-6, -10); ctx.lineTo(-10, -20 + fl2); ctx.lineTo(-3, -12); ctx.moveTo(6, -10); ctx.lineTo(10, -20 - fl2); ctx.lineTo(3, -12); ctx.fillStyle = '#ff7a2a'; ctx.fill();
      ctx.fillStyle = fl ? W_ : '#ffc34a'; ell(ctx, 0, 3, 8, 9); ctx.fillStyle = '#fff0a0'; ell(ctx, 0, 5, 4, 5);
      ctx.fillStyle = '#2a0a00'; ell(ctx, -3.5, 0, 1.8, 2.4); ell(ctx, 3.5, 0, 1.8, 2.4);
      ctx.beginPath(); ctx.arc(0, 4, 3, 0.2, Math.PI - 0.2); ctx.strokeStyle = '#2a0a00'; ctx.lineWidth = 1.2; ctx.stroke();
      break;
    }
    case 'draugr': {
      const bob = Math.sin(time * 7 + e.seed) * 1.2, guard = e.state === 'guard';
      ctx.scale(p.x >= e.x ? 1 : -1, 1);
      ctx.fillStyle = '#2a2a30'; ctx.fillRect(-7, 8, 5, 8); ctx.fillRect(2, 8, 5, 8);
      ctx.beginPath(); ctx.ellipse(0, 4, 12, 11, 0, 0, TAU); fs(ctx, fl ? W_ : '#5a6068', OL);
      ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 0.8; for (let i = -8; i <= 8; i += 4) ln(ctx, i, -4, i, 12); ctx.lineWidth = 1.3;
      ctx.fillStyle = '#5a3a22'; ctx.fillRect(-11, 6, 22, 3);
      if (!guard) { ctx.save(); ctx.translate(13, -2 + bob); ctx.rotate(0.4); ctx.scale(0.62, 0.62); drawWeaponShape(ctx, 'axe', '#8a7a6a'); ctx.restore(); }
      ctx.beginPath(); ctx.arc(0, -8 + bob, 9, 0, TAU); fs(ctx, fl ? W_ : '#8fa4a8', OL);
      ctx.beginPath(); ctx.moveTo(-7, -6 + bob); ctx.lineTo(-6, 4 + bob); ctx.lineTo(-3, 1 + bob); ctx.lineTo(0, 7 + bob); ctx.lineTo(3, 1 + bob); ctx.lineTo(6, 4 + bob); ctx.lineTo(7, -6 + bob); ctx.closePath(); fs(ctx, fl ? W_ : '#9a9a90', OL);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(120,230,255,.5)'; circ(ctx, -3, -9 + bob, 3.5); circ(ctx, 4, -9 + bob, 3.5); ctx.restore();
      ctx.fillStyle = '#dff8ff'; circ(ctx, -3, -9 + bob, 1.6); circ(ctx, 4, -9 + bob, 1.6);
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 7, -13 + bob); ctx.quadraticCurveTo(sd * 15, -14 + bob, sd * 13, -22 + bob); ctx.quadraticCurveTo(sd * 11, -16 + bob, sd * 5, -16 + bob); ctx.closePath(); fs(ctx, '#d8ccb0', OL); }
      ctx.beginPath(); ctx.arc(0, -11 + bob, 9.5, Math.PI, 0); ctx.closePath(); fs(ctx, fl ? W_ : '#7a5a44', OL);
      ctx.fillStyle = '#4a3424'; ctx.fillRect(-9.5, -12.5 + bob, 19, 2.5);
      const sx = guard ? 9 : -12, sy = guard ? 1 : 4, sr = guard ? 12 : 9;
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, TAU); fs(ctx, fl ? W_ : '#6a4a2a', OL);
      ctx.strokeStyle = '#8a8a90'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, sy, sr - 1.5, 0, TAU); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1; ln(ctx, sx - sr + 2, sy, sx + sr - 2, sy);
      ctx.beginPath(); ctx.arc(sx, sy, 3, 0, TAU); fs(ctx, '#b8b8c0', OL);
      if (guard) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(140,220,255,${0.5 + Math.sin(time * 20) * 0.3})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, sy, sr + 3, 0, TAU); ctx.stroke(); ctx.restore(); }
      break;
    }
    case 'wraith': {
      const col = CH.ghost || '#cfe8ff', ph = time * 4 + e.seed, b = Math.sin(ph) * 3;
      const al = ctx.globalAlpha; ctx.globalAlpha = al * (0.7 + Math.sin(time * 2 + e.seed) * 0.2);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${hexRgb(col)},.22)`; circ(ctx, 0, -2, 26); ctx.restore();
      ctx.beginPath(); ctx.moveTo(-12, -4 + b); ctx.quadraticCurveTo(-12, -21 + b, 0, -21 + b); ctx.quadraticCurveTo(12, -21 + b, 12, -4 + b); ctx.lineTo(12, 10);
      for (let i = 0; i < 4; i++) { const x = 12 - (i + 1) * 6; ctx.quadraticCurveTo(x + 3, 19 + Math.sin(ph * 2 + i) * 3, x, 11); }
      ctx.closePath();
      const gr = ctx.createLinearGradient(0, -21, 0, 18); gr.addColorStop(0, col); gr.addColorStop(1, `rgba(${hexRgb(col)},0.08)`);
      fs(ctx, fl ? W_ : gr, null);
      for (const sd of [-1, 1]) { ctx.strokeStyle = `rgba(${hexRgb(col)},.7)`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sd * 10, -2 + b); ctx.quadraticCurveTo(sd * 18, 2 + b, sd * 16 + Math.sin(ph) * 2, 9); ctx.stroke(); }
      ctx.fillStyle = '#0a0a12'; ell(ctx, 0, -9 + b, 7.5, 6.5);
      ctx.save(); ctx.shadowColor = CH.accent; ctx.shadowBlur = 6; ctx.fillStyle = CH.accent; circ(ctx, -3, -10 + b, 1.9); circ(ctx, 3, -10 + b, 1.9); ctx.restore();
      ctx.fillStyle = '#0a0a12'; ell(ctx, 0, -2 + b, 2, 2.8);
      ctx.globalAlpha = al;
      break;
    }
    case 'wolf': {
      const fur = CH.wolf || '#cfd8e0', dk = shade(fur, -55), mid = shade(fur, -24), lt = shade(fur, 38);
      const F = c => fl ? W_ : c;
      const ang = e.state === 'aim' || e.state === 'lunge' ? e.ang : Math.atan2(p.y - e.y, p.x - e.x);
      ctx.scale(Math.cos(ang) >= 0 ? 1 : -1, 1);
      const lunge = e.state === 'lunge', aim = e.state === 'aim';
      const lg = Math.sin(time * (lunge ? 30 : 14) + e.seed) * 4, tw = Math.sin(time * 7 + e.seed) * 2.2;
      if (lunge) ctx.scale(1.12, 0.92); else if (aim) { ctx.translate(-2, 1.5); ctx.rotate(0.06); }
      ctx.lineCap = 'round';
      // hintere Beine (dunkler)
      for (const [lw, c] of [[4.4, OL], [2.6, F(shade(fur, -40))]]) { ctx.strokeStyle = c; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.moveTo(-8, 2); ctx.lineTo(-11 - lg * 0.2, 8); ctx.lineTo(-8 - lg * 0.7, 14); ctx.moveTo(8, 3); ctx.lineTo(8 + lg * 0.5, 14); ctx.stroke(); }
      // buschige Rute mit dunkler Spitze
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(-12, -5); ctx.quadraticCurveTo(-21, -13 + tw, -29, -7 + tw); ctx.lineTo(-27, -5 + tw); ctx.lineTo(-31.5, -2.5 + tw); ctx.lineTo(-27.5, -1.5 + tw);
      ctx.lineTo(-29, 1.5 + tw); ctx.quadraticCurveTo(-21, 3 + tw * 0.5, -13, 2); ctx.closePath(); fs(ctx, F(mid), OL);
      ctx.beginPath(); ctx.moveTo(-26, -8 + tw); ctx.lineTo(-31.5, -2.5 + tw); ctx.lineTo(-29, 1.5 + tw); ctx.quadraticCurveTo(-26.5, -2 + tw, -26, -8 + tw); ctx.fillStyle = F(dk); ctx.fill();
      // Körper: Schulter höher als Hüfte, Bauch eingezogen
      const bg = ctx.createLinearGradient(0, -10, 0, 8); bg.addColorStop(0, dk); bg.addColorStop(0.42, fur); bg.addColorStop(1, lt);
      ctx.beginPath(); ctx.moveTo(-15, -1); ctx.quadraticCurveTo(-8, -8, 4, -9.5); ctx.quadraticCurveTo(12, -10, 14, -3); ctx.lineTo(13, 5);
      ctx.lineTo(10, 7); ctx.lineTo(8, 5.5); ctx.lineTo(5, 7.5); ctx.quadraticCurveTo(-2, 5, -7, 6); ctx.lineTo(-10, 7.5); ctx.lineTo(-12, 5); ctx.quadraticCurveTo(-16, 4, -15, -1);
      ctx.closePath(); fs(ctx, F(bg), OL);
      // Fellstriche + Rückenmähne
      ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.lineWidth = 0.8; for (let i = -10; i <= 4; i += 3.5) ln(ctx, i, -6.5, i - 2.5, -2.5);
      ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-6, -7.6);
      for (let k = 0; k < 6; k++) { const x = -5 + k * 3.1; ctx.lineTo(x + 0.6, -12.5 - (k > 1 && k < 5 ? 1.5 : 0) + (lunge ? 1 : 0)); ctx.lineTo(x + 2.4, -8.6); }
      ctx.lineTo(12, -6); ctx.closePath(); fs(ctx, F(dk), OL);
      // vordere Beine (heller) mit Pfoten
      for (const [lw, c] of [[4.6, OL], [2.8, F(fur)]]) { ctx.strokeStyle = c; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.moveTo(-11, 3); ctx.lineTo(-14 + lg * 0.2, 9); ctx.lineTo(-11 + lg * 0.7, 14); ctx.moveTo(11, 4); ctx.lineTo(11 - lg * 0.5, 14); ctx.stroke(); }
      ctx.fillStyle = F(dk); ell(ctx, -10.3 + lg * 0.7, 14.3, 2.6, 1.6); ell(ctx, 11.8 - lg * 0.5, 14.3, 2.6, 1.6);
      // Halskrause
      ctx.lineWidth = 1.2; ctx.beginPath();
      for (let k = 0; k <= 10; k++) { const a = -2.3 + k * 0.36, rr = k % 2 ? 6.5 : 10.5; ctx.lineTo(12 + Math.cos(a) * rr, -3 + Math.sin(a) * rr * 0.95); }
      ctx.closePath(); fs(ctx, F(fur), OL);
      ctx.fillStyle = F(lt); ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(19, 3); ctx.lineTo(16, 6); ctx.lineTo(15, 9); ctx.lineTo(12, 5.5); ctx.closePath(); ctx.fill();
      // Ohren
      for (const [ex, h] of [[11.5, 0], [15.5, 1]]) { ctx.beginPath(); ctx.moveTo(ex, -11); ctx.lineTo(ex + 1.2 + h, -21 - h); ctx.lineTo(ex + 5, -11.5); ctx.closePath(); fs(ctx, F(h ? fur : mid), OL);
        if (h) { ctx.fillStyle = F(dk); ctx.beginPath(); ctx.moveTo(ex + 1.5, -12); ctx.lineTo(ex + 2.3 + h, -18.5); ctx.lineTo(ex + 3.8, -12.2); ctx.fill(); } }
      // Kopf + Wangenbüschel
      ctx.beginPath(); ctx.moveTo(10, -6); ctx.lineTo(7.5, -2); ctx.lineTo(10.5, -2.5); ctx.lineTo(9.5, 1); ctx.lineTo(14, -1); ctx.lineTo(18, -4); ctx.closePath(); fs(ctx, F(fur), OL);
      ctx.beginPath(); ctx.ellipse(15, -7.5, 6.8, 5.6, -0.1, 0, TAU); fs(ctx, F(fur), OL);
      // Kiefer (offen beim Zielen/Sprung)
      const open = lunge ? 0.5 : aim ? 0.38 : 0.08;
      ctx.save(); ctx.translate(18.5, -3.2); ctx.rotate(open);
      if (open > 0.1) { ctx.fillStyle = '#5a0a12'; ctx.beginPath(); ctx.moveTo(0, -2.6); ctx.lineTo(9, -2.6); ctx.lineTo(8, 0.5); ctx.lineTo(0, 1); ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(-1, -0.5); ctx.lineTo(8.5, -0.8); ctx.lineTo(8, 1.4); ctx.lineTo(0, 2.4); ctx.closePath(); fs(ctx, F(mid), OL);
      ctx.fillStyle = '#fff'; for (const tx of [2.5, 6.5]) { ctx.beginPath(); ctx.moveTo(tx, -0.6); ctx.lineTo(tx + 0.8, -2.8); ctx.lineTo(tx + 1.6, -0.6); ctx.fill(); }
      ctx.restore();
      // Schnauze (lang, heller Fang)
      ctx.beginPath(); ctx.moveTo(18, -10.5); ctx.lineTo(27.5, -7); ctx.quadraticCurveTo(29.5, -5.5, 28, -3.6); ctx.lineTo(19, -2.6); ctx.closePath(); fs(ctx, F(shade(fur, 14)), OL);
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(19, -9.6); ctx.lineTo(26, -7.2); ctx.stroke();
      ctx.fillStyle = '#111'; ell(ctx, 28, -6, 1.9, 1.4);
      // Reißzähne oben
      ctx.fillStyle = '#fff'; ctx.strokeStyle = OL; ctx.lineWidth = 0.6;
      for (const [tx, th] of [[20.5, 3.2], [24.5, 2.4]]) { ctx.beginPath(); ctx.moveTo(tx, -3.2); ctx.lineTo(tx + 0.8, -3.2 + th); ctx.lineTo(tx + 1.7, -3.1); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      // Brauen + glühendes Schlitzauge
      ctx.strokeStyle = OL; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(14, -11.4); ctx.lineTo(20, -9.4); ctx.stroke();
      const ec = aim || lunge ? '#ff4a3a' : CH.accent;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glowSpr(ec), 12, -15, 14, 13); ctx.restore();
      ctx.fillStyle = ec; ctx.beginPath(); ctx.moveTo(15.4, -8.6); ctx.quadraticCurveTo(17.6, -10.6, 20.2, -9); ctx.quadraticCurveTo(17.6, -7.6, 15.4, -8.6); ctx.fill();
      ctx.fillStyle = '#fff'; circ(ctx, 18.4, -9.1, 0.55);
      break;
    }
    case 'mole': {
      const a = Math.atan2(p.y - e.y, p.x - e.x); const dir = Math.cos(a) >= 0 ? 1 : -1;
      ctx.scale(dir, 1); ctx.lineWidth = 1.6;
      const MP = molePal(e);
      const gr = ctx.createRadialGradient(-6, -8, 4, 0, 0, 40); gr.addColorStop(0, MP.b1); gr.addColorStop(1, MP.b2);
      ctx.beginPath(); ctx.ellipse(0, 0, 36, 30, 0, 0, TAU); fs(ctx, fl ? W_ : gr, OL);
      ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.lineWidth = 1; for (let i = 0; i < 12; i++) { const aa = i * 0.5; ln(ctx, Math.cos(aa) * 20 - 8, Math.sin(aa) * 16, Math.cos(aa) * 30 - 8, Math.sin(aa) * 24); }
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.ellipse(4, 8, 22, 16, 0, 0, TAU); fs(ctx, fl ? W_ : MP.belly, null);
      if (!fl && MOLE_FX[e.mv]) MOLE_FX[e.mv](e, 'body');
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(22, s * 18, 9, 7, 0, 0, TAU); fs(ctx, fl ? W_ : '#d8a890', OL); for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(27 + k * 2, s * (13 + k * 4)); ctx.lineTo(36 + k * 2, s * (18 + k * 4)); ctx.lineTo(28 + k * 2, s * (16 + k * 4)); ctx.closePath(); fs(ctx, '#f0e0d0', OL); } }
      ctx.beginPath(); ctx.arc(32, -6, 8, 0, TAU); fs(ctx, '#ff9aa8', OL); ctx.fillStyle = '#d06070'; circ(ctx, 36, -7, 2.2); circ(ctx, 33, -4, 1.6);
      ctx.fillStyle = '#111'; circ(ctx, 18, -14, 3); ctx.fillStyle = '#fff'; circ(ctx, 17, -15, 1);
      if (MOLE_FX[e.mv] && MOLE_FX[e.mv].helm) MOLE_FX[e.mv].helm(e, fl);
      else {
        ctx.beginPath(); ctx.arc(4, -22, 16, Math.PI, 0); ctx.closePath(); fs(ctx, MP.helm, OL); rr(ctx, -14, -24, 36, 4, 1.5); fs(ctx, MP.helm2, OL);
        ctx.beginPath(); ctx.arc(14, -32, 4, 0, TAU); fs(ctx, MP.lamp, OL);
      }
      break;
    }
    case 'king': {
      const charging = e.state === 'aim' || e.state === 'charge';
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${hexRgb(CH.glow)},${0.15 + Math.sin(time * 3) * 0.08})`; circ(ctx, 0, 0, 60); ctx.restore();
      ctx.beginPath(); ctx.arc(-r, 10, 15, 0, TAU); fs(ctx, fl ? W_ : shade(CH.bossCol, -20), OL); ctx.beginPath(); ctx.arc(r, 10, 15, 0, TAU); fs(ctx, fl ? W_ : shade(CH.bossCol, -20), OL);
      const gr = ctx.createLinearGradient(-r, -r, r, r); gr.addColorStop(0, shade(CH.bossCol, 35)); gr.addColorStop(1, shade(CH.bossCol, -35));
      ctx.beginPath(); e.poly.forEach((k, i) => { const a = i / e.poly.length * TAU; const x = Math.cos(a) * r * k, y = Math.sin(a) * r * k; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.lineWidth = 2; fs(ctx, fl ? W_ : gr, OL);
      if (run.ch === 2) { crystalSpike(ctx, -16, -22, CH.glow, 14, -0.4); crystalSpike(ctx, 18, -20, CH.glow, 12, 0.4); crystalSpike(ctx, -26, 0, CH.glow, 10, -1.2); }
      ctx.save(); ctx.shadowColor = CH.glow; ctx.shadowBlur = 8; ctx.strokeStyle = CH.glow; ctx.lineWidth = 3; ctx.globalAlpha = 0.65 + Math.sin(time * 5) * 0.3;
      ctx.beginPath(); ctx.moveTo(-22, 10); ctx.lineTo(-8, 20); ctx.lineTo(4, 12); ctx.lineTo(18, 24); ctx.moveTo(-26, -6); ctx.lineTo(-14, -2); ctx.moveTo(14, -10); ctx.lineTo(26, 0); ctx.stroke(); ctx.restore();
      ctx.fillStyle = charging ? '#ff3a2a' : CH.glow; ctx.fillRect(-16, -14, 10, 6); ctx.fillRect(6, -14, 10, 6);
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-18, -34); ctx.lineTo(-18, -48); ctx.lineTo(-9, -40); ctx.lineTo(0, -52); ctx.lineTo(9, -40); ctx.lineTo(18, -48); ctx.lineTo(18, -34); ctx.closePath(); fs(ctx, '#ffcf3a', OL);
      ctx.fillStyle = '#e03a3a'; circ(ctx, 0, -40, 3); ctx.fillStyle = '#3a8ad0'; circ(ctx, -10, -37, 2); circ(ctx, 10, -37, 2);
      break;
    }
  }
  ctx.restore();
  if (e.slow > 0) { ctx.strokeStyle = 'rgba(150,220,255,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 3, 0, TAU); ctx.stroke(); }
  if (e.elite || e.champ) {
    const cy = e.y - e.r - 20 + Math.sin(time * 4) * 2;
    ctx.beginPath(); ctx.moveTo(e.x - 9, cy + 5); ctx.lineTo(e.x - 10, cy - 4); ctx.lineTo(e.x - 5, cy); ctx.lineTo(e.x, cy - 7); ctx.lineTo(e.x + 5, cy); ctx.lineTo(e.x + 10, cy - 4); ctx.lineTo(e.x + 9, cy + 5); ctx.closePath();
    ctx.lineWidth = 1.3; fs(ctx, '#ffcf3a', OL);
  }
  if (!e.boss && e.hp < e.maxHp && e.spawnT <= 0 && !e.under) {
    const w = Math.max(26, e.r * 2), f = clamp(e.hp / e.maxHp, 0, 1), y = e.y - e.r - (e.elite ? 10 : 13);
    ctx.fillStyle = 'rgba(0,0,0,.65)'; ctx.fillRect(e.x - w / 2 - 1, y, w + 2, 5);
    ctx.fillStyle = e.elite ? '#ffb02a' : e.type === 'treasure' ? '#ffd34d' : '#e8453c'; ctx.fillRect(e.x - w / 2, y + 1, w * f, 3);
  }
  if (e.type === 'treasure' && !e.under) {
    const f = clamp(e.life / 14, 0, 1);
    ctx.strokeStyle = 'rgba(255,220,80,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 7, -Math.PI / 2, -Math.PI / 2 + TAU * f); ctx.stroke();
  }
}
function drawTelegraphs() {
  drawHazards();
  for (const e of enemies) {
    if (e.type === 'mole' && e.state === 'warn') {
      const k = clamp(1 - e.t / e.wmax, 0, 1);
      ctx.fillStyle = `rgba(${DGR('255,50,30')},${0.12 + k * 0.2})`; circ(ctx, e.x, e.y, e.wr);
      ctx.fillStyle = `rgba(${DGR('255,80,40')},${0.25 + k * 0.25})`; circ(ctx, e.x, e.y, e.wr * k);
      ctx.strokeStyle = `rgba(${DGR('255,90,60')},${0.6 + Math.sin(time * 30) * 0.3})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, e.wr, 0, TAU); ctx.stroke();
    }
    if (e.state === 'dizzy') {
      const y = e.y - e.r - 22;
      for (let i = 0; i < 4; i++) {
        const aa = time * 5 + i * TAU / 4, sx = e.x + Math.cos(aa) * 24, sy = y + Math.sin(aa) * 7;
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(time * 4); ctx.fillStyle = '#ffe14a'; ctx.strokeStyle = OL; ctx.lineWidth = 1.2;
        ctx.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 2.6 : 6, a = j * Math.PI / 5; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      }
      ctx.font = '900 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#000';
      ctx.globalAlpha = 0.7 + Math.sin(time * 10) * 0.3; ctx.strokeText('VERWUNDBAR ×1,5', e.x, y - 14); ctx.fillStyle = '#ffd34d'; ctx.fillText('VERWUNDBAR ×1,5', e.x, y - 14); ctx.globalAlpha = 1;
    }
    if ((e.type === 'spider' || e.type === 'wolf') && e.state === 'aim') {
      ctx.strokeStyle = `rgba(${DGR('255,60,60')},${0.3 + Math.sin(time * 30) * 0.15})`; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + Math.cos(e.ang) * 190, e.y + Math.sin(e.ang) * 190); ctx.stroke();
    }
    if ((e.type === 'king' || e.type === 'lord') && e.state === 'aim') {
      ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.ang);
      ctx.fillStyle = `rgba(${DGR('255,50,40')},${0.18 + Math.sin(time * 25) * 0.08})`; ctx.fillRect(0, -e.r, 520, e.r * 2);
      ctx.restore();
    }
    if (e.type === 'golem' && e.state === 'charge') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,120,60,.18)';
      const a = angTo(e, p); ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.arc(e.x, e.y, 120, a - 0.5, a + 0.5); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
}
function drawEBullet(b) {
  const c = bulletCol(b.kind);
  if (b.kind === 'axe') { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(time * 14); ctx.scale(0.62, 0.62); drawWeaponShape(ctx, 'axe', '#8a7a6a'); ctx.restore(); return; }
  if (b.kind === 'boulder') {
    ctx.save(); ctx.translate(b.x, b.y); ctx.fillStyle = 'rgba(0,0,0,.3)'; ell(ctx, 0, b.r * 0.9, b.r, b.r * 0.35); ctx.rotate(time * 3);
    ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = i * TAU / 9, q = b.r * (i % 2 ? 0.84 : 1); ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.lineWidth = 2; fs(ctx, '#8a7e70', OL);
    ctx.fillStyle = 'rgba(255,255,255,.2)'; ell(ctx, -b.r * 0.3, -b.r * 0.35, b.r * 0.35, b.r * 0.2); ctx.fillStyle = 'rgba(0,0,0,.2)'; circ(ctx, b.r * 0.3, b.r * 0.2, b.r * 0.2); ctx.restore(); return;
  }
  if (b.kind === 'loki' || b.kind === 'rainbow') {
    if (b.seedc === undefined) b.seedc = Math.floor(Math.random() * 6);
    const c2 = b.kind === 'loki' ? '#7aff9a' : RAINBOW[Math.floor(time * 8 + b.seedc) % 6];
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let k = 4; k >= 1; k--) { ctx.fillStyle = `rgba(${hexRgb(c2)},${0.12 * (5 - k) / 4})`; circ(ctx, b.x - b.vx * 0.02 * k, b.y - b.vy * 0.02 * k, b.r * (1 - k * 0.1)); }
    ctx.fillStyle = `rgba(${hexRgb(c2)},.45)`; circ(ctx, b.x, b.y, b.r + 5); ctx.restore();
    ctx.fillStyle = c2; circ(ctx, b.x, b.y, b.r * 0.8); ctx.fillStyle = '#fff'; circ(ctx, b.x, b.y, b.r * 0.4);
    if (b.kind === 'loki') { ctx.strokeStyle = '#0a3a1a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.55, time * 6, time * 6 + 4); ctx.stroke(); }
    return;
  }
  if (b.kind === 'thorn') {
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx));
    ctx.fillStyle = 'rgba(140,220,80,.3)'; circ(ctx, 0, 0, b.r + 4);
    ctx.beginPath(); ctx.moveTo(b.r + 7, 0); ctx.lineTo(-b.r, -b.r * 0.6); ctx.lineTo(-b.r + 3, 0); ctx.lineTo(-b.r, b.r * 0.6); ctx.closePath(); ctx.lineWidth = 1.2; fs(ctx, c, '#1a3a0a');
    ctx.restore(); return;
  }
  if (b.kind === 'ghost' || b.kind === 'rune') {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let k = 4; k >= 1; k--) { ctx.fillStyle = `rgba(${hexRgb(c)},${0.12 * (5 - k) / 4})`; circ(ctx, b.x - b.vx * 0.02 * k, b.y - b.vy * 0.02 * k, b.r * (1 - k * 0.1)); }
    ctx.fillStyle = `rgba(${hexRgb(c)},.45)`; circ(ctx, b.x, b.y, b.r + 5); ctx.restore();
    ctx.fillStyle = c; circ(ctx, b.x, b.y, b.r * 0.8); ctx.fillStyle = '#fff'; circ(ctx, b.x, b.y, b.r * 0.4);
    if (b.kind === 'rune') { ctx.strokeStyle = '#5a3a08'; ctx.lineWidth = 1.4; drawRune(ctx, Math.floor(b.x / 40) & 3, b.x, b.y, 1); }
    return;
  }
  if (b.kind === 'crystal' || b.kind === 'ice') {
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx));
    ctx.fillStyle = 'rgba(127,233,255,.3)'; circ(ctx, 0, 0, b.r + 5);
    ctx.beginPath(); ctx.moveTo(b.r + 5, 0); ctx.lineTo(0, -b.r * 0.75); ctx.lineTo(-b.r - 2, 0); ctx.lineTo(0, b.r * 0.75); ctx.closePath(); ctx.lineWidth = 1.2; fs(ctx, c, '#0a3a4a');
    ctx.fillStyle = '#fff'; circ(ctx, 1, -1, 2); ctx.restore(); return;
  }
  if (b.kind === 'fire') {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,100,30,.35)'; circ(ctx, b.x, b.y, b.r + 7); ctx.restore();
    ctx.fillStyle = 'rgba(255,90,20,.5)'; circ(ctx, b.x - b.vx * 0.03, b.y - b.vy * 0.03, b.r * 0.8);
    ctx.fillStyle = c; circ(ctx, b.x, b.y, b.r); ctx.fillStyle = '#ffe48a'; circ(ctx, b.x, b.y, b.r * 0.5); return;
  }
  ctx.fillStyle = 'rgba(255,80,60,.35)'; circ(ctx, b.x, b.y, b.r + 4);
  ctx.fillStyle = '#2a1a0e'; circ(ctx, b.x, b.y, b.r + 1);
  ctx.fillStyle = c; circ(ctx, b.x, b.y, b.r - 1);
  ctx.fillStyle = 'rgba(255,255,255,.35)'; circ(ctx, b.x - 2, b.y - 2, b.r * 0.35);
}
function drawEffect(f) {
  if (f.type === 'skybolt') {
    const a = clamp(f.life / f.max, 0, 1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
    for (const [lw, c] of [[9, 'rgba(255,240,150,.35)'], [3.5, '#fffbe0']]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(f.x + 30, f.y - 420);
      for (let i = 1; i < 8; i++) ctx.lineTo(f.x + 30 * (1 - i / 8) + rand(-14, 14), f.y - 420 + i * 52.5); ctx.lineTo(f.x, f.y); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,240,150,.4)'; circ(ctx, f.x, f.y, 34 * a); ctx.restore(); ctx.globalAlpha = 1; return;
  }
  if (f.type === 'bolt') {
    ctx.strokeStyle = '#fff6a0'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(f.x1, f.y1);
    for (let i = 1; i < 6; i++) { const t = i / 6; ctx.lineTo(f.x1 + (f.x2 - f.x1) * t + rand(-8, 8), f.y1 + (f.y2 - f.y1) * t + rand(-8, 8)); }
    ctx.lineTo(f.x2, f.y2); ctx.stroke();
  } else if (f.type === 'ring') {
    const k = 1 - f.life / f.max;
    ctx.strokeStyle = `rgba(${f.col},${1 - k})`; ctx.lineWidth = 6 * (1 - k) + 1; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.3 + k * 0.7), 0, TAU); ctx.stroke();
    ctx.fillStyle = `rgba(${f.col},${(1 - k) * 0.25})`; circ(ctx, f.x, f.y, f.r * (0.3 + k * 0.7));
  } else if (f.type === 'drip') {
    const k = 1 - f.life / f.max;
    if (k < 0.35) { const dy = (1 - k / 0.35) * 60; ctx.strokeStyle = 'rgba(160,220,255,.6)'; ctx.lineWidth = 1.5; ln(ctx, f.x, f.y - dy - 6, f.x, f.y - dy); ctx.fillStyle = 'rgba(0,0,0,.2)'; ell(ctx, f.x, f.y, 2 + k * 4, 1 + k * 2); }
    else { const kk = (k - 0.35) / 0.65; ctx.strokeStyle = `rgba(160,220,255,${0.6 * (1 - kk)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(f.x, f.y, 3 + kk * 10, 1.5 + kk * 4, 0, 0, TAU); ctx.stroke(); }
  } else if (f.type === 'rune') {
    const k = 1 - f.life / f.max;
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(k * 2); ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#ff6a6a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    const rr_ = 26 + k * 40; ctx.beginPath(); ctx.arc(0, 0, rr_, 0, TAU); ctx.stroke();
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6; drawRune(ctx, i, Math.cos(a) * rr_, Math.sin(a) * rr_, 1.3); }
    ctx.restore();
  } else if (f.type === 'flash') {
    ctx.fillStyle = `rgba(255,40,30,${(f.life / f.max) * 0.25})`; ctx.fillRect(0, 0, W, H);
  }
}
function drawTexts() {
  ctx.textAlign = 'center';
  for (const t of texts) {
    ctx.globalAlpha = clamp(t.life / 0.4, 0, 1);
    if (t.crit) { // 7.6: kritische Treffer leuchten und springen kurz auf
      const k = clamp((0.95 - t.life) / 0.12, 0, 1), s = 1.45 - 0.45 * k, gw = 70 * s;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glowSpr('#ff7a1a'), t.x - gw / 2, t.y - 8 - gw * 0.36, gw, gw * 0.72); ctx.restore();
      drawRich(ctx, t.txt, t.x, t.y, `900 ${Math.round(24 * s)}px system-ui, sans-serif`, k < 1 && Math.floor(time * 30) % 2 ? '#fff0b0' : t.col, 'center');
      continue;
    }
    drawRich(ctx, t.txt, t.x, t.y, `900 ${t.big ? 22 : 15}px system-ui, sans-serif`, t.col, 'center');
  }
  ctx.globalAlpha = 1;
}
function drawToasts() {
  ctx.textAlign = 'center'; ctx.font = '800 14px system-ui, sans-serif';
  toasts.forEach((t, i) => {
    const a = clamp(Math.min(t.life, 3.2 - t.life) / 0.3, 0, 1), y = R.y + 76 + i * 30 - (1 - a) * 8;
    if (!t.font) { // lange Hinweise verkleinern statt über den Rand laufen lassen (einmal pro Hinweis berechnet)
      const tw = richWidth(ctx, t.txt, '800 14px system-ui, sans-serif'), fz = Math.max(10, Math.min(14, Math.floor(14 * (W - 56) / tw)));
      t.font = `800 ${fz}px system-ui, sans-serif`; t.w = richWidth(ctx, t.txt, t.font) + 28;
    }
    const w = Math.min(W - 16, t.w);
    ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,6,3,.78)'; rr(ctx, W / 2 - w / 2, y - 17, w, 26, 13); ctx.fill();
    ctx.strokeStyle = t.col; ctx.lineWidth = 1.5; ctx.stroke();
    drawRich(ctx, t.txt, W / 2, y + 1, t.font, t.col, 'center', false);
  });
  ctx.globalAlpha = 1;
}
function bar(x, y, w, h, f, col, bg) {
  ctx.fillStyle = 'rgba(0,0,0,.7)'; rr(ctx, x - 2, y - 2, w + 4, h + 4, (h + 4) / 2); ctx.fill();
  ctx.fillStyle = bg; rr(ctx, x, y, w, h, h / 2); ctx.fill();
  if (f > 0) { ctx.fillStyle = col; rr(ctx, x, y, Math.max(h, w * clamp(f, 0, 1)), h, h / 2); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(x + h / 2, y + 2, w - h, h * 0.25);
}
function hudText(t, x, y, font, col, align = 'left') {
  drawRich(ctx, t, x, y, font, col, align);
}
function drawHUD() {
  const g = ctx.createLinearGradient(0, 0, 0, 138); g.addColorStop(0, 'rgba(10,6,3,.95)'); g.addColorStop(0.75, 'rgba(10,6,3,.6)'); g.addColorStop(1, 'rgba(10,6,3,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 138);
  // Portrait
  const cx = 46, cy = 48, cr = 33;
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, cr, 0, TAU);
  const pg = ctx.createRadialGradient(cx, cy - 8, 4, cx, cy, cr); pg.addColorStop(0, '#5a3c22'); pg.addColorStop(1, '#1a0f07'); ctx.fillStyle = pg; ctx.fill();
  ctx.clip(); drawDwarf(ctx, cx + 2, cy + 40, 1, 1.75, outfitObj(), { t: time, weapon: null, metal: p.metal }); ctx.restore();
  const hpF = clamp(p.hp / p.maxHp, 0, 1);
  ctx.strokeStyle = '#1a0f07'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(cx, cy, cr, 0, TAU); ctx.stroke();
  ctx.strokeStyle = '#c9963e'; ctx.lineWidth = 3.5; ctx.stroke();
  if (hpF < 0.3) { ctx.strokeStyle = `rgba(255,60,40,${0.5 + Math.sin(time * 10) * 0.4})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, cr + 4, 0, TAU); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(cx + 24, cy + 25, 13, 0, TAU); ctx.lineWidth = 2; fs(ctx, '#3a78b8', '#1a0f07');
  ctx.strokeStyle = '#8ac8ff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx + 24, cy + 25, 10.5, 0, TAU); ctx.stroke();
  hudText(p.level, cx + 24, cy + 30, '900 13px system-ui, sans-serif', '#fff', 'center');
  // HP-Leiste mit Segmenten
  const bx = 92, bw = 230;
  bar(bx, 18, bw, 20, hpF, cbPal() ? (hpF > 0.3 ? cbPal().hp : cbPal().hpLow) : hpF > 0.3 ? '#d93a30' : '#ff4a2a', '#3a0f0c');
  let seg = p.maxHp > 2500 ? 500 : 100; while (p.maxHp / seg > 24) seg *= 10; // D1: höchstens ~24 Striche (vorher bei viel Leben tausende pro Bild)
  ctx.fillStyle = 'rgba(0,0,0,.45)'; for (let v = seg; v < p.maxHp; v += seg) { const x = bx + bw * v / p.maxHp; if (x >= bx + bw * hpF) break; ctx.fillRect(x - 0.75, 20, 1.5, 16); }
  hudText(`${Math.ceil(p.hp)} / ${Math.ceil(p.maxHp)}`, bx + bw / 2, 33, '900 13px system-ui, sans-serif', '#fff', 'center');
  // XP
  bar(bx, 46, bw, 8, p.xp / p.xpNext, '#4ac8ff', '#10283a');
  // Währung
  hudText('{gold} ' + fmt(run.gold), bx, 78, '800 15px system-ui, sans-serif', '#ffd34d');
  hudText('{gem} ' + run.gems, bx + 92, 78, '800 15px system-ui, sans-serif', '#8fe6ff');
  const it = equippedItem();
  hudText('{chest} ' + run.chests.length, bx + 158, 78, '800 15px system-ui, sans-serif', '#ffcf6b');
  hudText(`${WTYPES[it.type].ic} Lv ${wLvl(it)}`, bx + 208, 78, '800 13px system-ui, sans-serif', RARITY[it.rar].col);
  // Level & Raum-Pips (rechts unter den Knöpfen)
  hudText(run.daily ? `{skull} Tagesboss · Stufe ${run.daily.lvl}` : run.endless ? `{tree} Tiefe ${run.room} · ${CH.short || CH.name}` : `Lvl ${run.ch} · ${CH.short || CH.name}`, W - 14, 74, '800 12px system-ui, sans-serif', run.daily ? '#ffb08a' : run.endless ? '#9be070' : '#e9d2ad', 'right');
  const NP = run.daily ? 4 : ROOMS;
  for (let i = 1; i <= NP; i++) {
    const x = W - 14 - (NP - i) * 17 - 6, y = 90, boss = run.daily ? i >= 3 : i === 5 || i === ROOMS;
    const R_ = run.daily ? run.room : rk(), done = i < R_ || (i === R_ && roomCleared), cur = i === R_;
    ctx.save(); ctx.translate(x, y);
    if (boss) ctx.rotate(Math.PI / 4);
    const sz = boss ? 6.5 : 5;
    ctx.beginPath(); boss ? ctx.rect(-sz, -sz, sz * 2, sz * 2) : ctx.arc(0, 0, sz, 0, TAU);
    ctx.fillStyle = done ? '#9be070' : cur ? '#ffd34d' : boss ? '#4a1512' : '#2a1d12'; ctx.fill();
    ctx.lineWidth = cur ? 2.4 : 1.4; ctx.strokeStyle = cur ? `rgba(255,240,180,${0.6 + Math.sin(time * 6) * 0.4})` : boss ? '#ff6a4a' : '#6b4a2b'; ctx.stroke();
    ctx.restore();
  }
  // Fähigkeiten-Icons
  const ks = Object.keys(p.skills);
  ctx.font = '14px system-ui, sans-serif'; ctx.textAlign = 'center';
  ks.slice(0, 8).forEach((k, i) => {
    const x = 16 + i * 27, y = 100;
    ctx.drawImage(skillIconCanvas(k), x - 1, y - 1, 26, 26);
    if (p.skills[k] > 1) hudText(p.skills[k], x + 21, y + 24, '900 10px system-ui, sans-serif', '#ffd34d', 'center');
  });
  if (ks.length > 8) hudText('+' + (ks.length - 8), 16 + 8 * 27 + 4, 117, '900 12px system-ui, sans-serif', '#e9d2ad');
  const c = cheats();
  const tags = []; if (c.god) tags.push('UNSTERBLICH'); if (c.onehit) tags.push('1-HIT'); if (c.dmgMul !== 1) tags.push(`DMG×${c.dmgMul}`);
  if (tags.length) hudText('{cheat} ' + tags.join(' · '), W - 14, 118, '800 11px system-ui, sans-serif', '#ffcf6b', 'right');
  // Boss-Leiste
  const b = enemies.find(e => e.boss);
  if (b) {
    const x = 60, y = R.y + 30, w = W - 120;
    ctx.fillStyle = 'rgba(10,6,3,.8)'; rr(ctx, x - 12, y - 24, w + 24, 46, 10); ctx.fill();
    ctx.strokeStyle = '#c9963e'; ctx.lineWidth = 2; ctx.stroke();
    for (const sx of [x - 12, x + w + 12]) { ctx.save(); ctx.translate(sx, y); ctx.rotate(Math.PI / 4); ctx.fillStyle = '#c9963e'; ctx.fillRect(-6, -6, 12, 12); ctx.fillStyle = '#6b1a12'; ctx.fillRect(-3, -3, 6, 6); ctx.restore(); }
    hudText('{skull} ' + b.name + (b.hp < b.maxHp * 0.5 ? '  · RASEND' : ''), W / 2, y - 6, '900 14px system-ui, sans-serif', b.hp < b.maxHp * 0.5 ? '#ff8a6a' : '#ffcf6b', 'center');
    bar(x, y + 2, w, 12, b.hp / b.maxHp, b.state === 'dizzy' ? '#ffb04a' : '#d6342a', '#3a0d0a');
  }
}
function drawJoystick() {
  if (!joy || state !== 'play') return;
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(joy.ox, joy.oy, 50, 0, TAU); ctx.stroke();
  const dx = joy.x - joy.ox, dy = joy.y - joy.oy, d = Math.hypot(dx, dy), m = Math.min(d, 50);
  const kx = d ? joy.ox + dx / d * m : joy.ox, ky = d ? joy.oy + dy / d * m : joy.oy;
  ctx.fillStyle = 'rgba(255,220,150,.45)'; circ(ctx, kx, ky, 22);
}

/* Menü-Hintergrund (Lager) */
const menuEmbers = Array.from({ length: 40 }, () => ({ x: Math.random() * W, y: Math.random() * H, s: rand(10, 40), r: rand(1, 2.5) }));
const menuBats = Array.from({ length: 4 }, (_, i) => ({ ph: i * 1.7, y: 150 + i * 70, sp: 30 + i * 9 }));
function drawMenuBg() {
  const C = CHAPTERS[selCh - 1];
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b0806'); g.addColorStop(0.6, shade(C.floor, -20)); g.addColorStop(1, '#0b0806');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // ferne Höhlenwand
  ctx.fillStyle = shade(C.wall, 10);
  ctx.beginPath(); ctx.moveTo(0, 440); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 390 + Math.sin(x * 0.03) * 30 + ((x * 7) % 23)); ctx.lineTo(W, 520); ctx.lineTo(0, 520); ctx.fill();
  // Fledermäuse
  for (const b of menuBats) {
    const x = ((time * b.sp + b.ph * 150) % (W + 100)) - 50, y = b.y + Math.sin(time * 2 + b.ph) * 20, f = Math.sin(time * 16 + b.ph) * 4;
    ctx.fillStyle = 'rgba(20,12,24,.85)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 10, y - 3 - f); ctx.lineTo(x - 6, y + 2); ctx.lineTo(x, y + 3); ctx.lineTo(x + 6, y + 2); ctx.lineTo(x + 10, y - 3 - f); ctx.closePath(); ctx.fill();
  }
  // Stalaktiten
  ctx.fillStyle = C.wall;
  ctx.beginPath(); ctx.moveTo(0, 0);
  for (let x = 0; x <= W; x += 30) { const h = 40 + ((x * 37) % 90); ctx.lineTo(x + 15, h); ctx.lineTo(x + 30, 10); }
  ctx.lineTo(W, 0); ctx.fill();
  // Boden
  ctx.fillStyle = shade(C.floor, -10); ctx.beginPath(); ctx.moveTo(0, 560); ctx.quadraticCurveTo(W / 2, 520, W, 560); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
  // Schienen
  ctx.fillStyle = '#4a3020'; for (let x = -10; x < W; x += 24) ctx.fillRect(x, 566, 12, 6);
  ctx.fillStyle = '#80868c'; ctx.fillRect(0, 564, W, 3);
  // Lore fährt
  const cx = ((time * 45) % (W + 260)) - 130;
  ctx.save(); ctx.translate(cx, 536);
  ctx.fillStyle = '#1e1e1e'; circ(ctx, -18, 26, 7); circ(ctx, 18, 26, 7);
  ctx.beginPath(); ctx.moveTo(-30, -6); ctx.lineTo(30, -6); ctx.lineTo(24, 22); ctx.lineTo(-24, 22); ctx.closePath(); ctx.lineWidth = 1.5; fs(ctx, '#5a5f66', OL);
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-20 + i * 8, -8 - (i % 2) * 3, 7, 0, TAU); fs(ctx, i % 2 ? C.accent : '#7a6a5a', OL); }
  ctx.restore();
  // Kristalle
  const cr = (x, y, s, col) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col; ctx.globalAlpha = 0.15 + Math.sin(time * 2 + x) * 0.08; circ(ctx, x, y - 20 * s, 26 * s); ctx.restore(); crystalSpike(ctx, x, y, col, 40 * s, 0); };
  cr(50, 560, 1.4, C.accent); cr(78, 556, 0.9, C.accent); cr(486, 560, 1.6, C.accent); cr(458, 562, 0.8, C.accent);
  // Lagerfeuer
  const fx = 140, fy = 545;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const lg = ctx.createRadialGradient(fx, fy - 20, 0, fx, fy - 20, 260); lg.addColorStop(0, `rgba(255,170,80,${0.32 + Math.sin(time * 9) * 0.04})`); lg.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = lg; ctx.fillRect(fx - 260, fy - 280, 520, 520); ctx.restore();
  ctx.fillStyle = '#5a3a22'; ctx.save(); ctx.translate(fx, fy); ctx.rotate(0.3); ctx.fillRect(-18, -3, 36, 6); ctx.rotate(-0.6); ctx.fillRect(-18, -3, 36, 6); ctx.restore();
  for (let i = 0; i < 3; i++) { const f = 1 + Math.sin(time * (12 + i * 3) + i) * 0.15; ctx.fillStyle = ['#ff5a1a', '#ffb02a', '#fff0a0'][i]; ell(ctx, fx, fy - 12 + i * 2, (12 - i * 4) * f, (22 - i * 6) * f); }
  // Zwerg
  drawHomeHero();
  for (const m of menuEmbers) { m.y -= m.s * 0.016; if (m.y < 0) { m.y = fy; m.x = fx + rand(-20, 20); } ctx.fillStyle = C.glow; ctx.globalAlpha = 0.55; circ(ctx, m.x + Math.sin(time + m.s) * 10, m.y, m.r); }
  ctx.globalAlpha = 1;
}

function drawHomeHero() {
  const eq = equippedItem();
  drawDwarf(ctx, W / 2 + 50, 470, -1, 3.4, outfitObj(), { t: time, weapon: eq.type, metal: RARITY[eq.rar].metal, elem: eq.elem });
}

/* ---------------- UI: Panels ---------------- */
function showPanel(title, html, buttons) {
  $('panelTitle').textContent = title;
  $('panel').querySelector('.box').className = 'box';
  $('panelBody').innerHTML = html;
  const bt = $('panelBtns'); bt.innerHTML = '';
  for (const b of buttons || []) {
    const el = document.createElement('button'); el.className = 'btn ' + (b.cls || ''); el.textContent = b.label;
    el.onclick = () => { initAudio(); b.fn(); }; bt.appendChild(el);
  }
  $('panel').classList.remove('hidden');
  $('panel').querySelector('.box').scrollTop = 0;
}
function hidePanel() { $('panel').classList.add('hidden'); }
function weaponCanvas(it, size = 64) { return `<canvas class="wcv" width="${size}" height="${size}" data-wt="${it.type}" data-wr="${it.rar}" data-we="${it.elem || ''}"></canvas>`; }
function paintCanvases(root, skipChests) {
  if (!skipChests) root.querySelectorAll('canvas.ccv').forEach(c => {
    const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
    drawChest(g, +c.dataset.tier, c.width / 2, c.height * 0.7, c.width / 62, false, time);
  });
  root.querySelectorAll('canvas.wcv').forEach(c => {
    const g = c.getContext('2d'), s = c.width / 40, rar = +c.dataset.wr;
    g.clearRect(0, 0, c.width, c.height);
    const gr = g.createRadialGradient(c.width / 2, c.height / 2, 2, c.width / 2, c.height / 2, c.width / 2); gr.addColorStop(0, RARITY[rar].col + '66'); gr.addColorStop(1, RARITY[rar].col + '00');
    g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
    if (rar === 4) { g.save(); g.translate(c.width / 2, c.height / 2); drawMythicAura(g, time, c.width * 0.4); g.restore(); }
    g.save(); g.translate(c.width / 2, c.height / 2 + 2 * s); g.scale(s, s); g.rotate(0.5); drawWeaponShape(g, c.dataset.wt, RARITY[rar].metal, c.dataset.we ? ELEM[c.dataset.we].col : null); g.restore();
  });
  root.querySelectorAll('canvas.scv').forEach(c => { const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.drawImage(skillIconCanvas(c.dataset.sk), 0, 0, c.width, c.height); });
  root.querySelectorAll('canvas.ocv').forEach(c => {
    const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
    const eq = equippedItem();
    drawDwarf(g, c.width / 2, c.height * 0.64, 1, c.width / 44, OUTFIT[c.dataset.o], { t: time, weapon: eq.type, metal: RARITY[eq.rar].metal });
  });
}
function weaponStatsLine(it) {
  const wt = WTYPES[it.type], ra = RARITY[it.rar];
  const crit = Math.round((wt.crit + ra.crit) * 100);
  return `${wt.cls} · {sword} ×${weaponPower(it).toFixed(2)} · {speed} ×${wt.aspd.toFixed(2)}${crit ? ` · {crit} +${crit}%` : ''}${it.elem ? ` · ${ELEM[it.elem].ic} ${ELEM[it.elem].name}` : ''}`;
}
function weaponTitle(it) { return `<b style="color:${RARITY[it.rar].col}">${weaponName(it)}</b> <span class="lv">Lv ${wLvl(it)}</span> <span class="small">${RARITY[it.rar].name}${it.rar >= 3 ? ' ' + WTYPES[it.type].name : ''}</span>`; }
function chestCanvas(tier, w = 150, h = 120) { return `<canvas class="ccv" width="${w}" height="${h}" data-tier="${tier % 1000}"></canvas>`; }
function lootCard(l, i) {
  let r = 0, ic = '', main = '', sub = '';
  if (CUR[l.k]) { r = CUR[l.k].r; ic = `<span class="lic">${CUR[l.k].ic}</span>`; main = '+' + fmt(l.n); sub = CUR[l.k].name; }
  else if (l.k === 'weapon') { r = l.item.rar; ic = weaponCanvas(l.item, 72); main = weaponName(l.item); sub = RARITY[r].name + ' · ' + WTYPES[l.item.type].cls; }
  const eq = l.k === 'weapon' ? `<button class="btn green mini" data-eqw="${l.item.uid}">Ausrüsten</button>` : '';
  return `<div class="loot r${r}" style="animation-delay:${0.55 + i * 0.12}s">${ic}<b>${main}</b><span class="small">${sub}</span>${eq}</div>`;
}
function animateChest(c, tier) {
  const g = c.getContext('2d'), t0 = performance.now();
  const step = now => {
    if (!c.isConnected) return;
    const t = (now - t0) / 1000, open = t > 0.5;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
    const sh = open ? 0 : Math.sin(t * 50) * 3 * t * 2, sc = c.width / 85 * (open ? 1 + Math.max(0, 0.15 - (t - 0.5)) : 1);
    drawChest(g, tier, c.width / 2 + sh, c.height * 0.68, sc, open, t);
    if (open && t < 0.8) { g.fillStyle = `rgba(255,255,255,${(0.8 - t) * 2.5})`; g.fillRect(0, 0, c.width, c.height); }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  setTimeout(() => sfx('chest'), 480);
}
function showLootPanel(title, ids, loot, onClose, extraBtns) {
  const D = chestDef(ids[0]);
  const head = ids.length === 1 ? `<div class="chestReveal">${chestCanvas(ids[0], 340, 220)}</div>` : `<div class="chestRow">${ids.slice(0, 12).map(id => chestCanvas(id, 90, 72)).join('')}${ids.length > 12 ? `<b>+${ids.length - 12}</b>` : ''}</div>`;
  const html = head + `<div class="lootGrid">${loot.map(lootCard).join('')}</div>`;
  const close = () => { hidePanel(); updateMenu(); if (onClose) onClose(); else renderPage(); };
  showPanel(title, html, (extraBtns || []).map(b => ({ label: b.label, cls: b.cls, fn: () => { hidePanel(); b.fn(); } })).concat([{ label: '{check} Einsammeln', cls: 'green', fn: close }]));
  $('panel').querySelector('.box').className = 'box tier' + (D.chapter ? 3 : D.tier);
  paintCanvases($('panelBody'), ids.length === 1);
  if (ids.length === 1) animateChest($('panelBody').querySelector('canvas.ccv'), ids[0] % 1000); else sfx('chest');
  $('panelBody').querySelectorAll('[data-eqw]').forEach(b => b.onclick = () => {
    save.equip = +b.dataset.eqw; persist(); if (p) recalc(); sfx('buy'); b.textContent = '{check} Ausgerüstet'; b.disabled = true; updateMenu();
  });
}
function openChest(id, onClose, extraBtns) {
  const loot = rollChest(id); applyLoot(loot);
  showLootPanel(`{chest} ${chestDef(id).name}`, [id], loot, onClose, extraBtns);
}
function openPending(done) {
  if (!save.pending.length) { if (done) done(); return; }
  const id = save.pending.shift(); persist();
  const rest = save.pending.length;
  const extra = rest ? [{ label: `{chest} Nächste (${rest})`, cls: 'gold', fn: () => openPending(done) }, { label: `{bolt} Alle ${rest} öffnen`, cls: 'blue', fn: () => openAllPending(done) }].slice(0, rest > 1 ? 2 : 1) : [];
  openChest(id, done, extra);
}
function openAllPending(done) {
  const ids = save.pending.splice(0); persist();
  if (!ids.length) { if (done) done(); return; }
  const loot = mergeLoot(ids.flatMap(id => rollChest(id))); applyLoot(loot);
  showLootPanel(`{chest} ${ids.length} Truhen geöffnet`, ids, loot, done);
}
function showWeaponFound(item) {
  state = 'loot'; joy = null;
  const cur = equippedItem();
  const html = `<div class="row">${weaponCanvas(item, 96)}<span class="grow">${weaponTitle(item)}<br><span class="small">${WTYPES[item.type].desc}</span><br><span class="small">${weaponStatsLine(item)}</span></span></div>
    <div class="center small" style="margin:.3rem 0">Aktuell ausgerüstet:</div>
    <div class="row">${weaponCanvas(cur, 48)}<span class="grow">${weaponTitle(cur)}<br><span class="small">${weaponStatsLine(cur)}</span></span></div>
    <div class="center small">Die Waffe liegt jetzt dauerhaft in deinem Waffenlager.</div>`;
  const close = () => { hidePanel(); state = 'play'; if (levelQueue > 0) showLevelUp(); };
  showPanel(item.rar === 3 ? '{star} Legendärer Fund!' : '{chest} Neue Waffe gefunden!', html, [
    { label: '{sword} Ausrüsten', cls: 'green', fn: () => { save.equip = item.uid; persist(); recalc(); close(); } },
    { label: 'Behalten', fn: close },
  ]);
  paintCanvases($('panelBody'));
}
function showLevelUp() {
  state = 'levelup'; joy = null;
  sfx('level');
  const avail = SKILLS.filter(s => skillUnlocked(s) && (p.skills[s.id] || 0) < s.max && !(s.id === 'heal' && p.hp >= p.maxHp));
  const opts = shuffle(avail.slice()).slice(0, 3);
  const html = `<div class="center small">${p.level === 1 && run.room <= 1 ? '{t_bragi} Bragis Lied – wähle eine Start-Fähigkeit' : `Level ${p.level} erreicht – wähle eine Fähigkeit`}</div><div class="cards" style="margin-top:.5rem">` +
    opts.map(s => `<button class="card" data-sk="${s.id}"><canvas class="scv" width="96" height="96" data-sk="${s.id}"></canvas><span><b>${s.name}</b> <span class="lv">Rune ${runeLv(s.id)}</span><br><span class="small">${skillDesc(s.id)}</span>${p.skills[s.id] ? `<br><span class="lvl">bereits ${p.skills[s.id]}×</span>` : ''}</span></button>`).join('') + '</div>';
  showPanel('{star} Level Up!', html, p.rerolls > 0 ? [{ label: `{recycle} Neu würfeln (${p.rerolls})`, cls: 'blue', fn: () => { p.rerolls--; showLevelUp(); } }] : []);
  paintCanvases($('panelBody'));
  $('panelBody').querySelectorAll('[data-sk]').forEach(b => b.onclick = () => {
    applySkill(b.dataset.sk); levelQueue--;
    if (levelQueue > 0) showLevelUp(); else { hidePanel(); state = 'play'; }
  });
}
function skillListHtml() {
  const ks = Object.keys(p.skills);
  if (!ks.length) return '<div class="center small">Noch keine Fähigkeiten</div>';
  return '<div class="skillList">' + ks.map(k => `<span><canvas class="scv sm" width="48" height="48" data-sk="${k}"></canvas>${SKILL[k].name}${p.skills[k] > 1 ? ' ×' + p.skills[k] : ''}</span>`).join('') + '</div>';
}
function showPause() {
  if (state !== 'play') return;
  state = 'pause'; joy = null;
  const it = equippedItem();
  const html = `<div class="row">${weaponCanvas(it, 48)}<span class="grow">${weaponTitle(it)}<br><span class="small">${weaponStatsLine(it)}</span></span></div>
    <div class="row"><span class="grow">Angriff</span><b>${Math.round(p.atk * cheats().dmgMul)}</b></div>
    <div class="row"><span class="grow">Wurftempo</span><b>${(p.atkSpd * cheats().aspdMul).toFixed(2)}/s</b></div>
    <div class="row"><span class="grow">Krit-Chance</span><b>${Math.round(p.crit * 100)} %</b></div>
    <div class="sec">Fähigkeiten</div>${skillListHtml()}`;
  showPanel('{pause} Pause', html, [
    { label: '{skip} Weiter', cls: 'green', fn: () => { hidePanel(); state = 'play'; } },
    { label: save.sound ? '{sound} Ton an' : '{mute} Ton aus', fn: () => { save.sound = !save.sound; persist(); state = 'play'; showPause(); } },
    { label: '{gfx} Grafik', fn: () => openGfx(() => { state = 'play'; showPause(); }) },
    { label: '{flag} Aufgeben', cls: 'red', fn: () => { endRun(false); showResult(false); } },
  ]);
  paintCanvases($('panelBody'));
}
function playerDied() {
  state = 'dead'; joy = null;
  const canRevive = !run.revived, cost = 20;
  const html = `<div class="reward">${run.endless ? `Gefallen in Tiefe ${run.room}` : `Gefallen in Raum ${run.room}/${ROOMS}`}</div>
    <div class="row"><span class="grow">Gesammeltes Gold</span><b>{gold} ${fmt(run.gold)}</b></div>
    <div class="row"><span class="grow">Juwelen</span><b>{gem} ${run.gems}</b></div>
    ${canRevive ? `<div class="center small" style="margin-top:.4rem">Ein Ahnengeist bietet dir ein zweites Leben an…</div>` : ''}`;
  const btns = [];
  if (canRevive) btns.push({ label: `{star} Wiederbeleben (${cost} {gem})`, cls: 'blue', fn: () => {
    if (save.gems < cost) { alert('Nicht genug Juwelen!'); return; }
    save.gems -= cost; persist(); run.revived = true; p.hp = p.maxHp; p.inv = 2; ebullets = []; hidePanel(); state = 'play';
  } });
  btns.push({ label: '{camp} Zum Lager', cls: 'red', fn: () => { endRun(false); showResult(false); } });
  showPanel('{skull} Du bist gefallen', html, btns);
}
let lastReward = null;
function endRun(win) {
  const bonusGold = win ? 250 * run.ch : 0;
  const first = win && !save.cleared[run.ch];
  const bonusGems = first ? 30 : 0;
  lastReward = { best: run.endless && run.room > (save.stats.bestEndless || 0), gold: run.gold + bonusGold, gems: run.gems + bonusGems, room: run.room, kills: run.kills, first, found: run.found, chests: run.chests.slice(), weapons: run.weapons.slice() };
  save.gold += lastReward.gold; save.gems += lastReward.gems;
  save.pending = save.pending.concat(run.chests.map(id => id % 1000 + 1000 * run.ch)); run.chests = [];
  lastReward.mine = addMineXp(Math.round(run.room * (8 + (run.endless ? 3 + run.room * 0.25 : run.ch) * 4) + run.kills * 0.6 + (win ? 60 * run.ch : 0)));
  statsEndRun(win);
  if (win && !run.endless) { save.cleared[run.ch] = true; save.unlocked = Math.min(CHAPTERS.length, Math.max(save.unlocked, run.ch + 1)); }
  persist();
}
function winRun() { state = 'win'; endRun(true); showResult(true); }
function showResult(win) {
  state = win ? 'win' : 'dead';
  const r = lastReward;
  const html = `<div class="reward">${run.endless ? `{tree} Tiefe ${r.room} erreicht${r.best ? ' – <span style="color:#9be070">Neuer Rekord!</span>' : ` (Rekord ${save.stats.bestEndless})`}` : win ? `Level ${run.ch} geschafft!` : `Bis Raum ${r.room}/${ROOMS} gekommen`}</div>
    <div class="row"><span class="grow">Besiegte Gegner</span><b>${r.kills}</b></div>
    <div class="row"><span class="grow">Gefundene Waffen</span><b>{blade} ${r.weapons.length}</b></div>
    ${r.weapons.length ? `<div class="wfound">${r.weapons.map(w => `<span class="r${w.rar}">${weaponCanvas(w, 56)}</span>`).join('')}</div>` : ''}
    <div class="row"><span class="grow">Gesammelte Truhen</span><b>{chest} ${r.chests.length}</b></div>
    ${r.chests.length ? `<div class="wfound">${r.chests.map(id => chestCanvas(id, 90, 72)).join('')}</div>` : ''}
    <div class="row"><span class="grow">Gold erhalten</span><b>{gold} ${fmt(r.gold)}</b></div>
    <div class="row"><span class="grow">Juwelen erhalten</span><b>{gem} ${r.gems}</b></div>
    <div class="row"><span class="grow">Minen-Erfahrung</span><b>+${r.mine.xp} EP</b></div>
    ${r.mine.ups.length ? `<div class="center" style="margin-top:.3rem;color:#ffd34d">{up} Minenstufe ${save.mineLv} erreicht! (+Juwelen & Runensteine)</div>${r.mine.unlocks.length ? `<div class="center small" style="color:#9be070">Neu freigeschaltet: ${r.mine.unlocks.join(', ')}</div>` : ''}` : ''}
    ${win && r.first && run.ch < CHAPTERS.length ? `<div class="center" style="margin-top:.4rem;color:#9be070">Neues Level freigeschaltet: ${CHAPTERS[run.ch].name}!</div>` : ''}`;
  const btns = [];
  if (save.pending.length) btns.push({ label: `{chest} ${save.pending.length} Truhen öffnen`, cls: 'gold', fn: () => openPending(() => { showMenu(); }) });
  btns.push({ label: '{camp} Zum Lager', cls: save.pending.length ? '' : 'green', fn: showMenu });
  showPanel(win ? '{trophy} Sieg!' : '{scroll} Ergebnis', html, btns);
  paintCanvases($('panelBody'));
}

let curTab = 'home', detailUid = null;
function showMenu() {
  state = 'menu'; run = null; p = null; joy = null; toasts = [];
  hidePanel(); $('hudBtns').classList.add('hidden'); $('menu').classList.remove('hidden');
  fade = 1; fadeDir = -1;
  setTab('home');
}
function updateMenu() {
  $('mGold').textContent = fmt(save.gold); $('mGems').textContent = fmt(save.gems);
  $('mParts').textContent = fmt(save.parts); $('mRunes').textContent = fmt(save.runes);
  const nb = document.querySelector('.navbar [data-tab=chests]'); let dot = nb.querySelector('.dot');
  if (save.pending.length) { if (!dot) { dot = document.createElement('i'); dot.className = 'dot'; nb.appendChild(dot); } dot.textContent = save.pending.length; } else if (dot) dot.remove();
  selCh = clamp(selCh, 1, CHAPTERS.length);
  const C = CHAPTERS[selCh - 1], locked = selCh > save.unlocked;
  $('chName').textContent = `${locked ? '{lock} ' : ''}Level ${selCh}: ${C.name}`;
  $('chInfo').innerHTML = `${C.desc}<br>Boss: ${C.boss}${save.cleared[selCh] ? ' · <span style="color:#9be070">{check} geschafft</span>' : ''}`;
  $('btnPlay').disabled = locked;
  $('btnPlay').textContent = locked ? '{lock} Gesperrt' : '{w_pick} Abtauchen!';
  $('btnSound').textContent = save.sound ? '{sound}' : '{mute}';
  const it = equippedItem(), b = baseStats();
  $('mEquip').innerHTML = `<span style="color:${RARITY[it.rar].col}">${WTYPES[it.type].ic} ${weaponName(it)} <small>Lv ${wLvl(it)}</small></span><span class="pw">{sword} ${Math.round(b.atk)} · {heart} ${b.hp}</span>`;
}
function setTab(t) {
  curTab = t; detailUid = null;
  document.querySelectorAll('.navbar button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  $('home').classList.toggle('hidden', t !== 'home');
  $('page').classList.toggle('hidden', t === 'home');
  updateMenu(); renderPage();
  $('pageBody').scrollTop = 0;
}
function renderPage() {
  if (curTab === 'home') return;
  const R_ = { armory: renderArmory, chests: renderChests, power: renderPower, wardrobe: renderWardrobe, runes: renderRunes }[curTab];
  if (R_) R_();
  paintCanvases($('pageBody')); paintRunes($('pageBody'));
  updateMenu();
}
function pageSet(title, html) { $('pageTitle').innerHTML = title; $('pageBody').innerHTML = html; }
function lvBar(it) { const m = WMAX[it.rar]; return `<div class="lvbar"><i style="width:${wLvl(it) / m * 100}%"></i><span>Lv ${wLvl(it)} / ${m}</span></div>`; }
function wKey(it) { return `${it.type}|${it.rar}|${it.elem || ''}|${wLvl(it)}`; }
function stackOf(it) { const k = wKey(it); return save.inv.filter(i => i.uid !== save.equip && wKey(i) === k); }
function renderArmory() {
  if (detailUid !== null && save.inv.find(i => i.uid === detailUid)) { renderWeaponDetail(detailUid); return; }
  const groups = new Map();
  for (const it of save.inv) { if (it.uid === save.equip) continue; const k = wKey(it); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(it); }
  const list = [[equippedItem()]].concat([...groups.values()].sort((a, b) => b[0].rar - a[0].rar || wLvl(b[0]) - wLvl(a[0]) || a[0].type.localeCompare(b[0].type)));
  const cnt = r => save.inv.filter(i => i.rar === r && i.uid !== save.equip).length;
  const rows = list.map(g => {
    const it = g[0], eq = it.uid === save.equip;
    return `<button class="wrow r${it.rar}${eq ? ' eq' : ''}" data-det="${it.uid}"><span class="wic">${weaponCanvas(it, 64)}${g.length > 1 ? `<i class="cnt">×${g.length}</i>` : ''}</span><span class="grow">${weaponTitle(it)}<br><span class="small">${weaponStatsLine(it)}</span>${lvBar(it)}</span>${eq ? '<span class="badge">AUSGERÜSTET</span>' : '<span class="chev">›</span>'}</button>`;
  }).join('');
  pageSet('{blade} Waffenlager', `<div class="hint">${save.inv.length} Waffen in ${list.length} Stapeln · Gleiche Waffen werden gestapelt. Tippe eine Waffe an, um sie zu verbessern oder zu zerlegen.</div>
    <div class="btnrow">${cnt(0) ? `<button class="btn" data-salv="0">{recycle} ${cnt(0)}× Gewöhnliche</button>` : ''}${cnt(1) ? `<button class="btn blue" data-salv="1">{recycle} ${cnt(1)}× Seltene</button>` : ''}</div>${rows}`);
  $('pageBody').querySelectorAll('[data-det]').forEach(b => b.onclick = () => { detailUid = +b.dataset.det; sfx('coin'); renderPage(); $('pageBody').scrollTop = 0; });
  $('pageBody').querySelectorAll('[data-salv]').forEach(b => b.onclick = () => {
    const r = +b.dataset.salv; let pp = 0, gg = 0;
    if (r >= 1 && !confirm('Alle seltenen Waffen (außer der ausgerüsteten) zerlegen?')) return;
    save.inv = save.inv.filter(i => { if (i.rar === r && i.uid !== save.equip) { const v = salvageValue(i); pp += v.parts; gg += v.gold; return false; } return true; });
    save.parts += pp; save.gold += gg; persist(); sfx('loot'); toast(`{recycle} +${pp} {parts}  +${gg} {gold}`); renderPage();
  });
}
function renderWeaponDetail(uid) {
  const it = save.inv.find(i => i.uid === uid), wt = WTYPES[it.type], L = wLvl(it), max = L >= WMAX[it.rar];
  const c = wUpCost(it), eq = it.uid === save.equip, sv = salvageValue(it), stack = eq ? [] : stackOf(it);
  const can = !max && save.gold >= c.gold && save.parts >= c.parts && save.runes >= c.runes;
  const cost = (ic, have, need) => need ? `<span class="cost${have < need ? ' no' : ''}">${ic} ${fmt(have)} / ${fmt(need)}</span>` : '';
  const fx = [];
  if (wt.pierce) fx.push('Durchbohrend'); if (wt.boomer) fx.push('Bumerang'); if (wt.shock) fx.push('Schockwelle'); if (wt.aoe) fx.push(`Flächenschaden (${wt.aoe.r})`);
  if (it.rar === 4) fx.push('ᛟ Runenexplosion (20 %)');
  if (wt.chain) fx.push(`Kettenblitz ×${wt.chain}`); if (wt.homing) fx.push('Zielsuchend'); if (wt.count) fx.push(`${wt.count} Geschosse`); if (wt.shatter) fx.push('Zersplittert'); if (wt.elem) fx.push(ELEM[wt.elem].ic + ' ' + ELEM[wt.elem].name);
  pageSet('{blade} Waffe', `${stack.length > 1 ? `<div class="hint">Stapel: ${stack.length}× – Aktionen gelten für eine Waffe</div>` : ''}<div class="wdetail r${it.rar}">
      ${weaponCanvas(it, 128)}
      <div class="wname" style="color:${RARITY[it.rar].col}">${weaponName(it)}</div>
      <div class="small">${RARITY[it.rar].name} · ${wt.ic} ${wt.name} · ${wt.cls}</div>
      <div class="desc">${wt.desc}</div>
      ${fx.length ? `<div class="fx">${fx.map(f => `<span>${f}</span>`).join('')}</div>` : ''}
      ${lvBar(it)}
    </div>
    <div class="statgrid">
      <div><span>{sword} Schaden</span><b>×${weaponPower(it).toFixed(2)}${max ? '' : ` <em>→ ×${weaponPower(it, L + 1).toFixed(2)}</em>`}</b></div>
      <div><span>{speed} Tempo</span><b>×${wt.aspd.toFixed(2)}</b></div>
      <div><span>{crit} Krit</span><b>+${Math.round((wt.crit + RARITY[it.rar].crit) * 100)} %</b></div>
      <div><span>{smoke} Geschoss</span><b>${wt.spd}</b></div>
    </div>
    ${max ? '<div class="hint center">{star} Maximale Stufe erreicht</div>' : `<div class="costs">${cost('{gold}', save.gold, c.gold)}${cost('{parts}', save.parts, c.parts)}${cost('{rune}', save.runes, c.runes)}</div>`}
    <div class="btnrow">
      ${max ? '' : `<button class="btn gold" id="wUp" ${can ? '' : 'disabled'}>{up} Verbessern</button>`}
      ${eq ? '' : '<button class="btn green" id="wEq">{sword} Ausrüsten</button>'}
    </div>
    <div class="btnrow">
      <button class="btn" id="wBack">‹ Zurück</button>
      ${eq ? '' : `<button class="btn red" id="wSalv">{recycle} Zerlegen (+${sv.parts} {parts} +${sv.gold} {gold})</button>`}
    </div>
    ${stack.length > 1 ? `<div class="btnrow"><button class="btn red" id="wSalvAll">{recycle} Alle ${stack.length}× zerlegen (+${sv.parts * stack.length} {parts} +${sv.gold * stack.length} {gold})</button></div>` : ''}`);
  if ($('wSalvAll')) $('wSalvAll').onclick = () => {
    if (it.rar >= 2 && !confirm(`Alle ${stack.length}× ${weaponName(it)} zerlegen?`)) return;
    const ids = new Set(stack.map(i => i.uid)); save.inv = save.inv.filter(i => !ids.has(i.uid));
    save.parts += sv.parts * stack.length; save.gold += sv.gold * stack.length; persist(); sfx('loot'); detailUid = null; renderPage();
  };
  $('wBack').onclick = () => { detailUid = null; renderPage(); };
  if ($('wEq')) $('wEq').onclick = () => { save.equip = it.uid; persist(); sfx('buy'); renderPage(); };
  if ($('wUp')) $('wUp').onclick = () => {
    if (!(save.gold >= c.gold && save.parts >= c.parts && save.runes >= c.runes) || wLvl(it) >= WMAX[it.rar]) return;
    save.gold -= c.gold; save.parts -= c.parts; save.runes -= c.runes; it.lvl = L + 1; persist(); sfx('upg'); renderPage();
    const w = $('pageBody').querySelector('.wdetail'); if (w) { w.classList.remove('flashUp'); void w.offsetWidth; w.classList.add('flashUp'); }
  };
  if ($('wSalv')) $('wSalv').onclick = () => {
    if (it.rar >= 2 && !confirm(`${weaponName(it)} wirklich zerlegen?`)) return;
    save.inv = save.inv.filter(i => i.uid !== it.uid); save.parts += sv.parts; save.gold += sv.gold; persist(); sfx('loot'); detailUid = null; renderPage();
  };
}
function renderChests() {
  const desc = ['2 Belohnungen · Gold, Teile, Juwelen', '3 Belohnungen · Chance auf seltene Waffen & Runen', '4 Belohnungen · Waffe garantiert (mind. Selten)', '5 Belohnungen · Epische+ Waffe garantiert'];
  const card = id => {
    const D = chestDef(id), have = save[D.cur], ic = D.cur === 'gold' ? '{gold}' : '{gem}';
    const ds = D.chapter ? `4 Belohnungen · Waffe & Runen garantiert<br>Bevorzugt: ${D.types.map(t => WTYPES[t].ic).join(' ')}` : desc[id];
    return `<div class="chestCard r${D.rc}" style="--rc:${D.col}">${chestCanvas(id)}<b style="color:${D.col}">${D.name}</b><span class="small">${ds}</span>
      <button class="btn ${D.cur === 'gold' ? 'gold' : 'blue'}" data-buy="${id}" ${have < D.price ? 'disabled' : ''}>${ic} ${fmt(D.price)}</button><button class="btn small info" data-info="${id}">{scroll} Inhalt & Chancen</button></div>`;
  };
  const pend = save.pending;
  const counts = {}; pend.forEach(id => counts[id] = (counts[id] || 0) + 1);
  const pendHtml = pend.length ? `<div class="pending"><div class="sec">{chest} Ungeöffnete Truhen aus Missionen (${pend.length})</div>
      <div class="chestRow">${Object.entries(counts).map(([id, n]) => `<span class="pc">${chestCanvas(+id, 90, 72)}${n > 1 ? `<i class="cnt">×${n}</i>` : ''}</span>`).join('')}</div>
      <div class="btnrow"><button class="btn gold" id="pOne">{chest} Einzeln öffnen</button>${pend.length > 1 ? `<button class="btn blue" id="pAll">{bolt} Alle ${pend.length} öffnen</button>` : ''}</div></div>` : '';
  const chapterIds = CHAPTERS.map((_, i) => 11 + i).filter(id => id - 10 <= save.unlocked);
  pageSet('{chest} Truhen', `${pendHtml}
    <div class="hint center">{star} Legendäre Waffen gibt es erst ab Level 5, mythische ab Level 10.</div>
    <div class="sec">Truhen-Händler</div>
    <div class="chestGrid">${[0, 1, 2, 3].map(card).join('')}</div>
    <div class="sec">Level-Truhen</div>
    <div class="hint">Jedes freigeschaltete Level hat eine eigene Truhe mit passenden Waffen. Endbosse lassen sie auch fallen.</div>
    <div class="chestGrid">${chapterIds.map(card).join('')}</div>
    ${save.unlocked < CHAPTERS.length ? `<div class="hint">{lock} Weitere Level-Truhen werden mit neuen Leveln freigeschaltet.</div>` : ''}`);
  $('pageBody').querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
    const D = chestDef(+b.dataset.buy); if (save[D.cur] < D.price) return;
    save[D.cur] -= D.price; persist(); updateMenu(); openChest(D.id);
  });
  $('pageBody').querySelectorAll('[data-info]').forEach(b => b.onclick = () => showChestInfo(+b.dataset.info));
  if ($('pOne')) $('pOne').onclick = () => openPending(() => renderPage());
  if ($('pAll')) $('pAll').onclick = () => openAllPending(() => renderPage());
}
function renderPower() {
  const b = baseStats();
  let lastTier = 0;
  const ups = Object.entries(UPG).sort((a, b) => (a[1].tier || 1) - (b[1].tier || 1)).map(([k, u]) => {
    const l = save.up[k], cost = upgCost(k, l), max = l >= u.max, lock = (u.tier || 1) > save.mineLv;
    const head = (u.tier || 1) !== lastTier ? `<div class="tierHead">${['', 'I', 'II', 'III', 'IV', 'V'][[1, 3, 6, 10, 15].indexOf(u.tier || 1) + 1]} · ${{ 1: 'Götter der Kraft', 3: 'Götter der Wacht', 6: 'Götter der List', 10: 'Götter des Lebens', 15: 'Götter der Weisheit' }[u.tier || 1]}${(u.tier || 1) > save.mineLv ? ` <span class="small">{lock} ab Minenstufe ${u.tier}</span>` : ''}</div>` : ''; lastTier = u.tier || 1;
    if (lock) return head + `<div class="row locked"><span class="ic">{t_${k}}</span><span class="grow"><b>${u.name}</b><br><span class="small">${u.desc} pro Stufe</span></span><b class="small">{lock} Stufe ${u.tier}</b></div>`;
    return head + `<div class="row"><span class="ic">${u.ic}</span><span class="grow"><b>${u.name}</b> <span class="lv">Stufe ${l}</span><br><span class="small">${u.desc} pro Stufe</span>
      <div class="lvbar thin"><i style="width:${l / u.max * 100}%"></i><span>${l} / ${u.max}</span></div></span>
      <button class="btn gold" data-up="${k}" ${max || save.gold < cost ? 'disabled' : ''}>${max ? 'MAX' : '{gold} ' + fmt(cost)}</button></div>`;
  }).join('');
  const part = (key, list, label, stat) => {
    const l = save.forge[key], cur = list[l], next = list[l + 1];
    return `<div class="row"><span class="ic">${key === 'weapon' ? '{forge}' : '{shield}'}</span><span class="grow"><b>${label}: ${cur.name}</b><br><span class="small">+${Math.round(cur.pct * 100)} % ${stat}</span></span>
      ${next ? `<button class="btn blue" data-fg="${key}" ${save.gems < next.cost ? 'disabled' : ''}>{gem} ${next.cost}</button>` : '<b>MAX</b>'}</div>`;
  };
  pageSet('{power} Götter & Stärke', `<div class="statgrid big">
      <div><span>{sword} Angriff</span><b>${Math.round(b.atk)}</b></div><div><span>{heart} Leben</span><b>${b.hp}</b></div>
      <div><span>{speed} Würfe/s</span><b>${b.aspd.toFixed(2)}</b></div><div><span>{crit} Krit</span><b>${Math.round(b.crit * 100)} %</b></div>
    </div>
    <div class="statgrid small4">
      <div><span>{t_critdmg} Krit-Schaden</span><b>×${b.critMul.toFixed(2)}</b></div><div><span>{t_armor} Schutz</span><b>${Math.round(b.armor * 100)} %</b></div>
      <div><span>{t_dodge} Ausweichen</span><b>${Math.round(b.dodge * 100)} %</b></div><div><span>{t_regen} Regeneration</span><b>${(regenEff(b.regen, b.healMul) * 100).toFixed(2)} %/s</b></div>
    </div>
    <div class="sec">Talente der Götter (Gold)</div>${mineBarHtml()}<div class="hint">Höhere Minenstufen schalten neue Götter-Talente frei.</div>${ups}
    <div class="sec">Schmiede (Juwelen)</div>${part('weapon', WEAPONS, 'Veredelung', 'Angriff (alle Waffen)')}${part('armor', ARMORS, 'Rüstung', 'Leben')}`);
  $('pageBody').querySelectorAll('[data-up]').forEach(bt => bt.onclick = () => {
    const k = bt.dataset.up, cost = upgCost(k, save.up[k]);
    if (save.gold >= cost && save.up[k] < UPG[k].max && (UPG[k].tier || 1) <= save.mineLv) { save.gold -= cost; save.up[k]++; persist(); sfx('buy'); renderPage(); }
  });
  $('pageBody').querySelectorAll('[data-fg]').forEach(bt => bt.onclick = () => {
    const k = bt.dataset.fg, list = k === 'weapon' ? WEAPONS : ARMORS, next = list[save.forge[k] + 1];
    if (next && save.gems >= next.cost) { save.gems -= next.cost; save.forge[k]++; persist(); sfx('buy'); renderPage(); }
  });
}
function renderWardrobe() {
  const cards = OUTFITS.map(o => {
    const own = save.outfits.includes(o.id), worn = save.outfit === o.id;
    return `<div class="ocard${worn ? ' eq' : ''}"><canvas class="ocv" width="120" height="120" data-o="${o.id}"></canvas><b>${o.name}</b><span class="small">${o.bonusTxt}</span>
      ${worn ? '<span class="badge">GETRAGEN</span>' : own ? `<button class="btn green" data-wear="${o.id}">Anziehen</button>` : `<button class="btn blue" data-buyo="${o.id}" ${save.gems < o.cost ? 'disabled' : ''}>{gem} ${o.cost}</button>`}</div>`;
  }).join('');
  pageSet('{helmet} Garderobe', `<div class="ogrid">${cards}</div>`);
  $('pageBody').querySelectorAll('[data-wear]').forEach(b => b.onclick = () => { save.outfit = b.dataset.wear; persist(); sfx('buy'); renderPage(); });
  $('pageBody').querySelectorAll('[data-buyo]').forEach(b => b.onclick = () => {
    const o = OUTFIT[b.dataset.buyo]; if (save.gems < o.cost) return;
    save.gems -= o.cost; save.outfits.push(o.id); save.outfit = o.id; persist(); sfx('loot'); renderPage();
  });
}
$('chPrev').onclick = () => { selCh = selCh > 1 ? selCh - 1 : CHAPTERS.length; save.chapter = selCh; updateMenu(); };
$('chNext').onclick = () => { selCh = selCh < CHAPTERS.length ? selCh + 1 : 1; save.chapter = selCh; updateMenu(); };
$('btnPlay').onclick = () => { if (selCh <= save.unlocked) { persist(); startRun(selCh); } };
$('btnGfx').onclick = () => openGfx();
$('btnSound').onclick = () => { save.sound = !save.sound; persist(); initAudio(); updateMenu(); };
$('btnPause').onclick = () => showPause();
$('btnCheat').onclick = () => openCheat();
$('btnCheatHud').onclick = () => openCheat();
document.querySelectorAll('.navbar button').forEach(b => b.onclick = () => { initAudio(); sfx('coin'); setTab(b.dataset.tab); });
setInterval(() => { if (state === 'menu' && curTab === 'wardrobe') document.querySelectorAll('#pageBody canvas.ocv').forEach(c => { if (!cvVisible(c)) return; const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); const eq = equippedItem(); drawDwarf(g, c.width / 2, c.height * 0.64, 1, c.width / 44, OUTFIT[c.dataset.o], { t: time, weapon: eq.type, metal: RARITY[eq.rar].metal }); }); }, 100);

/* ---------------- Cheat-Menü ---------------- */
function openCheat() {
  initAudio();
  if (state === 'play') { cheatPrev = 'play'; state = 'cheat'; joy = null; } else cheatPrev = null;
  const c = cheats(), inRun = !!(run && p);
  const num = (id, v, step = 1, min = 0) => `<input type="number" id="${id}" value="${v}" step="${step}" min="${min}">`;
  const opt = (list, cur) => list.map((x, i) => `<option value="${i}" ${i === cur ? 'selected' : ''}>${x.name}</option>`).join('');
  let h = `<h2>{cheat} Cheat-Menü</h2>
  <div class="sec">Währung</div>
  <div class="row"><span class="grow">{gold} Gold</span>${num('c_gold', Math.floor(save.gold))}</div>
  <div class="row"><span class="grow">{gem} Juwelen</span>${num('c_gems', Math.floor(save.gems))}</div>
  <div class="row"><span class="grow">{parts} Waffenteile</span>${num('c_parts', Math.floor(save.parts))}</div>
  <div class="row"><span class="grow">{rune} Runensteine</span>${num('c_runes', Math.floor(save.runes))}</div>
  <div class="btnrow"><button class="btn gold" id="c_addGold">+10.000 Gold</button><button class="btn blue" id="c_addGems">+1.000 Juwelen</button><button class="btn" id="c_addParts">+500 {parts} +50 {rune}</button></div>
  <div class="sec">Freischalten</div>
  <div class="btnrow"><button class="btn green" id="c_all">{lock} Alles freischalten</button></div>
  <div class="small center">Alle Level (inkl. Tiefe), alle Outfits, alle Skins und jede fehlende Waffe als Mythisch.</div>
  <div class="sec">Truhe öffnen</div>
  <div class="small center">${inRun ? 'Im Lauf: Truhe wird eingesackt und nach der Mission geöffnet.' : ''}</div>
  <div class="btnrow">${[0, 1, 2, 3].concat(CHAPTERS.map((_, i) => 11 + i)).map(id => `<button class="btn" data-copen="${id}" style="border-color:${chestDef(id).col}">{chest} ${chestDef(id).name}</button>`).join('')}</div>
  <div class="sec">Talente & Ausrüstung</div>
  ${Object.entries(UPG).map(([k, u]) => `<div class="row"><span class="grow">${u.ic} ${u.name}</span>${num('c_up_' + k, save.up[k])}</div>`).join('')}
  <div class="row"><span class="grow">{forge} Veredelung</span><select id="c_weapon">${opt(WEAPONS, save.forge.weapon)}</select></div>
  <div class="row"><span class="grow">{shield} Rüstung</span><select id="c_armor">${opt(ARMORS, save.forge.armor)}</select></div>
  <div class="row"><span class="grow">{map} Level freigeschaltet</span><select id="c_unlock">${CHAPTERS.map((x, i) => `<option value="${i + 1}" ${i + 1 === save.unlocked ? 'selected' : ''}>${i + 1} – ${x.name}</option>`).join('')}</select></div>
  <div class="sec">Waffe erschaffen</div>
  <div class="row"><span class="grow">{up} Stufe der ausgerüsteten Waffe (max ${WMAX[equippedItem().rar]})</span>${num('c_wlvl', wLvl(equippedItem()), 1, 1)}</div>
  <div class="row"><select id="c_wtype">${Object.entries(WTYPES).map(([k, w]) => `<option value="${k}">${w.ic} ${w.name}</option>`).join('')}</select>
    <select id="c_wrar">${RARITY.map((r, i) => `<option value="${i}" ${i === 3 ? 'selected' : ''}>${r.name}</option>`).join('')}</select>
    <select id="c_welem"><option value="">kein Element</option>${Object.entries(ELEM).map(([k, e]) => `<option value="${k}">${e.ic} ${e.name}</option>`).join('')}</select></div>
  <div class="btnrow"><button class="btn gold" id="c_mkWeapon">{sword} Erschaffen & ausrüsten</button><button class="btn blue" id="c_outfits">{helmet} Alle Outfits freischalten</button></div>
  <div class="sec">Spiel-Cheats</div>
  <div class="row"><span class="grow">{shield} Unsterblich</span><input type="checkbox" id="c_god" ${c.god ? 'checked' : ''}></div>
  <div class="row"><span class="grow">{sk_boom} Ein-Treffer-Kill</span><input type="checkbox" id="c_onehit" ${c.onehit ? 'checked' : ''}></div>
  <div class="row"><span class="grow">{sword} Schaden ×</span>${num('c_dmg', c.dmgMul, 0.5, 0.1)}</div>
  <div class="row"><span class="grow">{boot} Lauftempo ×</span>${num('c_spd', c.spdMul, 0.25, 0.1)}</div>
  <div class="row"><span class="grow">{speed} Wurftempo ×</span>${num('c_aspd', c.aspdMul, 0.5, 0.1)}</div>`;
  if (inRun) {
    h += `<div class="sec">Aktueller Lauf – Werte</div>
    <div class="row"><span class="grow">{heart} Leben</span>${num('c_hp', Math.ceil(p.hp))}</div>
    <div class="row"><span class="grow">{heart} Max. Leben</span>${num('c_maxhp', Math.ceil(p.maxHp), 10, 1)}</div>
    <div class="row"><span class="grow">{power} Angriff</span>${num('c_atk', Math.round(p.atk), 1, 1)}</div>
    <div class="row"><span class="grow">{speed} Würfe pro Sek.</span>${num('c_as', p.atkSpd.toFixed(2), 0.1, 0.1)}</div>
    <div class="row"><span class="grow">{crit} Krit-Chance %</span>${num('c_crit', Math.round(p.crit * 100))}</div>
    <div class="row"><span class="grow">{boot} Laufgeschw.</span>${num('c_ms', Math.round(p.speed), 10, 20)}</div>
    <div class="row"><span class="grow">{door} Raum (1–${run.endless ? '∞' : ROOMS})</span>${num('c_room', run.room, 1, 1)}</div>
    <div class="row"><select id="c_skill" style="max-width:none;flex:1">${SKILLS.map(s => `<option value="${s.id}">${s.ic} ${s.name}</option>`).join('')}</select><button class="btn green" id="c_addSkill">+ Fähigkeit</button></div>
    <div class="btnrow">
      <button class="btn green" id="c_heal">{heart} Voll heilen</button>
      <button class="btn blue" id="c_lvl">{star} +1 Level</button>
      <button class="btn red" id="c_kill">{skull} Alle Gegner töten</button>
      <button class="btn" id="c_skip">{skip} Raum überspringen</button>
      <button class="btn gold" id="c_elite">{crown} Elite spawnen</button>
      <button class="btn gold" id="c_treasure">{sack} Schatzkobold spawnen</button>
    </div>
    <div class="sec">Fähigkeiten</div><div id="c_sklist">${skillListHtml()}</div>`;
  }
  h += `<div class="btnrow" style="margin-top:.8rem"><button class="btn green" id="c_apply">{check} Übernehmen & schließen</button><button class="btn" id="c_close">Abbrechen</button></div>
  <div class="btnrow"><button class="btn red" id="c_reset">{warn} Spielstand zurücksetzen</button></div>`;
  $('cheatBox').innerHTML = h;
  $('cheat').classList.remove('hidden');
  $('cheatBox').scrollTop = 0;
  paintCanvases($('cheatBox'));
  const val = (id, d) => { const el = $(id); if (!el) return d; const v = parseFloat(el.value); return isFinite(v) ? v : d; };
  $('c_addGold').onclick = () => { $('c_gold').value = Math.floor(val('c_gold', 0) + 10000); };
  $('c_addGems').onclick = () => { $('c_gems').value = Math.floor(val('c_gems', 0) + 1000); };
  $('c_addParts').onclick = () => { $('c_parts').value = Math.floor(val('c_parts', 0) + 500); $('c_runes').value = Math.floor(val('c_runes', 0) + 50); };
  $('cheatBox').querySelectorAll('[data-copen]').forEach(b => b.onclick = () => { applyAll(); const t = +b.dataset.copen; closeCheat(); if (inRun && run) { run.chests.push(t); toast(`{chest} ${chestDef(t).name} eingesackt`, chestDef(t).col); } else openChest(t); });
  $('c_close').onclick = closeCheat;
  $('c_mkWeapon').onclick = () => {
    const it = { uid: save.nextUid++, type: $('c_wtype').value, rar: +$('c_wrar').value, lvl: 1 };
    const el = $('c_welem').value; if (el) it.elem = el;
    save.inv.push(it); save.equip = it.uid; persist(); if (p) recalc(); sfx('loot');
    $('c_mkWeapon').textContent = '{check} ' + weaponName(it) + ' ausgerüstet!';
  };
  $('c_all').onclick = () => {
    save.unlocked = CHAPTERS.length; save.cleared = save.cleared || {};
    CHAPTERS.forEach((_, i) => { save.cleared[i + 1] = true; });
    const cu = $('c_unlock'); if (cu) cu.value = String(CHAPTERS.length);
    save.outfits = [...new Set(save.outfits.concat(OUTFITS.map(o => o.id)))];
    if (typeof COSM !== 'undefined') save.cosm = [...new Set((save.cosm || []).concat(Object.keys(COSM)))];
    let n = 0;
    for (const k of Object.keys(WTYPES)) {
      if (typeof save.slotSeen === 'object' && save.slotSeen && WTYPES[k].slot) save.slotSeen[k] = true;
      if (save.inv.some(i => i.type === k)) continue;
      const it = { uid: save.nextUid++, type: k, rar: 4, lvl: 1 };
      if (WTYPES[k].elem) it.elem = WTYPES[k].elem;
      save.inv.push(it); n++;
    }
    persist(); if (p) recalc(); sfx('level'); updateMenu();
    $('c_all').textContent = `{check} Alles frei! (+${n} Waffen)`; $('c_all').disabled = true;
  };
  $('c_outfits').onclick = () => { save.outfits = OUTFITS.map(o => o.id); persist(); sfx('loot'); $('c_outfits').textContent = '{check} Alle Outfits frei!'; };
  $('c_reset').onclick = () => {
    if (!confirm('Wirklich den kompletten Spielstand löschen?')) return;
    save = defSave(); persist(); closeCheat(); showMenu();
  };
  function applyAll() {
    save.gold = Math.max(0, Math.floor(val('c_gold', save.gold)));
    save.gems = Math.max(0, Math.floor(val('c_gems', save.gems)));
    save.parts = Math.max(0, Math.floor(val('c_parts', save.parts)));
    save.runes = Math.max(0, Math.floor(val('c_runes', save.runes)));
    { const ei = equippedItem(); ei.lvl = clamp(Math.floor(val('c_wlvl', wLvl(ei))), 1, WMAX[ei.rar]); }
    for (const k of Object.keys(UPG)) save.up[k] = clamp(Math.floor(val('c_up_' + k, save.up[k])), 0, 999);
    save.forge.weapon = clamp(parseInt($('c_weapon').value, 10) || 0, 0, WEAPONS.length - 1);
    save.forge.armor = clamp(parseInt($('c_armor').value, 10) || 0, 0, ARMORS.length - 1);
    save.unlocked = clamp(parseInt($('c_unlock').value, 10) || 1, 1, CHAPTERS.length);
    c.god = $('c_god').checked; c.onehit = $('c_onehit').checked;
    c.dmgMul = Math.max(0.1, val('c_dmg', 1)); c.spdMul = Math.max(0.1, val('c_spd', 1)); c.aspdMul = Math.max(0.1, val('c_aspd', 1));
    if (inRun && run && p) {
      recalc();
      p.maxHp = Math.max(1, val('c_maxhp', p.maxHp));
      p.hp = clamp(val('c_hp', p.hp), 1, p.maxHp);
      p.atk = Math.max(1, val('c_atk', p.atk));
      p.atkSpd = Math.max(0.1, val('c_as', p.atkSpd));
      p.crit = clamp(val('c_crit', p.crit * 100) / 100, 0, 1);
      p.speed = Math.max(20, val('c_ms', p.speed));
      const room = clamp(Math.floor(val('c_room', run.room)), 1, run.endless ? 999 : ROOMS);
      if (room !== run.room) { run.room = room - 1; nextRoom(); }
    }
    persist();
  }
  $('c_apply').onclick = () => { applyAll(); closeCheat(); };
  if (inRun) {
    const refresh = () => { $('c_sklist').innerHTML = skillListHtml(); paintCanvases($('c_sklist')); $('c_hp').value = Math.ceil(p.hp); $('c_maxhp').value = Math.ceil(p.maxHp); $('c_atk').value = Math.round(p.atk); $('c_as').value = p.atkSpd.toFixed(2); $('c_crit').value = Math.round(p.crit * 100); $('c_ms').value = Math.round(p.speed); };
    $('c_addSkill').onclick = () => { applySkill($('c_skill').value); refresh(); sfx('level'); };
    $('c_heal').onclick = () => { p.hp = p.maxHp; refresh(); };
    $('c_lvl').onclick = () => { addXp(p.xpNext - p.xp); closeCheat(true); };
    $('c_kill').onclick = () => { for (const e of enemies) if (e.hp > 0) { e.under = false; damageEnemy(e, e.hp + 1, false, true); } closeCheat(); };
    $('c_elite').onclick = () => { const s = findSpawn(); const pool = CH.enemies; const e = spawnEnemy(pick(pool), s.x, s.y); makeElite(e); roomCleared = false; toast('{crown} Ein Elite-Gegner erscheint!', '#ffcf6b'); closeCheat(); };
    $('c_treasure').onclick = () => { const s = findSpawn(); spawnEnemy('treasure', s.x, s.y); toast('{sack} Ein Schatzkobold! Schnapp ihn dir!', '#ffe14a'); closeCheat(); };
    $('c_skip').onclick = () => {
      if (!moreRooms()) { closeCheat(); for (const e of enemies) if (e.hp > 0) { e.under = false; damageEnemy(e, e.hp + 1, false, true); } return; }
      closeCheat(); fadeDir = 1; fadeCb = () => nextRoom();
    };
  }
}
function closeCheat(levelUp) {
  $('cheat').classList.add('hidden');
  if (state === 'cheat') state = cheatPrev || 'play';
  if (state === 'menu') { updateMenu(); renderPage(); }
  if (levelUp && levelQueue > 0 && state === 'play') showLevelUp();
}

document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') showPause(); });

/* ---------------- Start ---------------- */
let last = performance.now();
let fpsN = 0, fpsT = 0, fpsShow = 0;
let loopNext = 0;
function loop(now) {
  requestAnimationFrame(loop);
  if (typeof tzFrame === 'function') tzFrame(now);
  const cap = typeof tzCap === 'function' ? tzCap() : GFX.fpsCap; // 7.4.6: auch das Lager folgt der Einstellung „Bildrate“ (30 / 60 / Max = 90/120 Hz)
  if (cap) { const iv = 1000 / cap; if (now < loopNext - 1.5) return; loopNext = Math.max(loopNext + iv, now - iv); } // Raster: auch auf 90/120-Hz-Displays gleichmäßig
  // Echtzeit auch bei wenigen FPS: lange Bilder in kleine Schritte teilen (max. 0,1 s nachholen)
  const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now;
  fpsN++; fpsT += dt; if (fpsT >= 0.5) { fpsShow = Math.round(fpsN / fpsT); fpsN = 0; fpsT = 0; }
  try {
    let rest = dt, n = 0; while (rest > 0.0005 && n < 4) { const st = Math.min(rest, 0.034); update(st); rest -= st; n++; }
    render();
    if (GFX.fps) { ctx.setTransform(DPR * scale, 0, 0, DPR * scale, 0, 0); ctx.font = '800 12px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(4, H - 22, 58, 18); ctx.fillStyle = fpsShow >= 50 ? '#7ae05a' : fpsShow >= 28 ? '#ffd34d' : '#ff5a4a'; ctx.fillText(fpsShow + ' FPS', 9, H - 8); }
  } catch (err) { console.error(err); }
}
applyGfx();
setTab('home');
requestAnimationFrame(loop);
