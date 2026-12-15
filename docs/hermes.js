'use strict';
/* =====================================================================
   Tiefenzwerg 7.2 – Minispiel „Hermes’ Botenlauf“ (Jump & Run)
   Hermes, der flinke Götterbote, bringt Briefe zu den Zwergen von Grauhall.
   3 Welten × 4 Level: Olymp-Hänge · Wolkenpfad · Schattenreich.
   Steuerung: ◀ ▶ laufen, großer Knopf springen (gedrückt halten = höher),
   ⚡ werfen (mit Blitz-Power). Auf Gegner springen besiegt sie.
   Blöcke von unten anstoßen: Münzen & Power-ups:
     Lorbeerkranz (fängt einen Treffer ab) · Flügelsandalen (Doppelsprung) ·
     Blitz (Blitze werfen) · Nektar (kurz unverwundbar)
   Jedes Level hat 3 Schriftrollen. Im 4. Level jeder Welt wartet ein Stier-Boss.
   Belohnungen: Juwelen, Runen, Truhen, Gold, Glücksmünzen und Kosmetik
   (Flügelhut, Botentasche, Federwirbel) + Begleiter „Botentaube“ für alle Rollen.
   ===================================================================== */
const HM_T = 36, HM_ROWS = 16, HM_VW = 540, HM_VH = 960, HM_GY = 92; // Spielfeld: 540 × 576 ab y = 92
const HM_Z = 1.3, HM_VWW = 540 / HM_Z, HM_VHH = 16 * 36 / HM_Z; // Zoom: Welt wird größer dargestellt
const HM_G = 2300, HM_JV = 770, HM_RUN = 270;
const HM_WORLDS = [
  { name: 'Olymp-Hänge', sub: 'Grüne Hügel & Marmortempel', col: '#7ac860', boss: 'Bronzestier', hp: 3 },
  { name: 'Wolkenpfad', sub: 'Über den Wolken – nicht runterfallen!', col: '#ffb0d8', boss: 'Sturmwidder', hp: 4 },
  { name: 'Schattenreich', sub: 'Lava, Irrlichter & Glut', col: '#ff7a3a', boss: 'Glutstier', hp: 5 },
];
const HM_LV = ['Der erste Brief', 'Eilzustellung', 'Umweg', 'Boss'];
Object.assign(SFX, { hmjump: [380, 760, 0.08, 'square', 0.03], hmcoin: [900, 1400, 0.07, 'square', 0.03], hmbump: [180, 120, 0.07, 'square', 0.04], hmpow: [400, 1200, 0.3, 'triangle', 0.05], hmstomp: [300, 90, 0.1, 'square', 0.05], hmbolt: [1200, 300, 0.12, 'sawtooth', 0.03], hmdie: [500, 80, 0.6, 'triangle', 0.06], hmwin: [520, 1560, 0.5, 'triangle', 0.06] });

/* ---------- Speicher ---------- */
function hmSave() {
  const M = mgSave(); M.hermes = Object.assign({ lv: {}, runs: 0, coins: 0, kills: 0, bossW: 0 }, M.hermes || {});
  return M.hermes;
}
const hmKey = (w, l) => w + '-' + l;
function hmDone(w, l) { const L = hmSave().lv[hmKey(w, l)]; return !!(L && L.done); }
function hmUnlocked(w, l) { if (w === 0 && l === 0) return true; if (l > 0) return hmDone(w, l - 1); return hmDone(w - 1, 3); }
function hmStars(w, l) { const L = hmSave().lv[hmKey(w, l)]; return L && L.s ? L.s.filter(Boolean).length : 0; }
function hmAllStars() { let n = 0; for (let w = 0; w < HM_WORLDS.length; w++) for (let l = 0; l < 4; l++) n += hmStars(w, l); return n; }

/* ---------- Level-Bausteine (von unten ausgerichtet) ----------
   # Boden  = Ziegel (zerbrechlich)  ? Münzblock  ! Power-Block  W Flügel-Block  * Nektar-Block
   - Brett (von unten durchspringbar)  ^ Stacheln  L Lava  o Münze  S Schriftrolle (Kandidat)
   g Läufer  b Vogel  p Stachler  w Irrlicht  f Lavaball  M waagr. Plattform  V senkr. Plattform
   F Sprungfeder  C Kontrollpunkt */
const HM_CH = {
  start: ['..........', '..........', '..........', '..........', '..........', '##########', '##########'],
  flat: ['............', '............', '....?.!.?...', '............', '............', '..o.o.o...g.', '############', '############'],
  steps: ['..............', '.........S....', '..........o...', '.......####...', '.....######...', '...########.g.', '##############', '##############'],
  pit1: ['............', '......o.....', '.....o.o....', '....o...o...', '............', '###.....####', '###.....####'],
  pit2: ['..............', '.......S......', '......---.....', '..............', '..g...........', '####......####', '####......####'],
  bricks: ['..............', '..............', '...=?=!=?=....', '..............', '..............', '.......g..g...', '##############', '##############'],
  pipes: ['..............', '.............', '....o....S....', '...##.........', '...##....##...', '...##.g..##.g.', '##############', '##############'],
  coinsky: ['...............', '...o.o.o.o.....', '..-----------..', '...............', '...............', '.F...........g.', '###############', '###############'],
  spikes: ['..............', '.....o..o.....', '....--..--....', '..............', '..............', '...^^^..^^^...', '##############', '##############'],
  hedge: ['..............', '.......?......', '..............', '..............', '....p.....p...', '##############', '##############'],
  birds: ['...............', '...............', '.....b.....b...', '....o.....o....', '...............', '###..#####..###', '###..#####..###'],
  stairs: ['.................', '.............o...', '............###..', '..........#####..', '........#######..', '......#########..', '##...##########..', '##...############'],
  wing: ['..............', '.........S....', '..............', '....W.........', '..............', '.........b....', '###.---.######', '###.....######'],
  movers: ['................', '......S.........', '................', '................', '...M......M.....', '................', '##............##', '##............##'],
  vert: ['..............', '.....o........', '..........####', '..........####', '.....V....####', '..........####', '##........####', '##........####'],
  clouds: ['................', '...........S....', '..........---...', '......---.......', '..---...........', '..........b.....', '##..........####', '##..........####'],
  cloud2: ['...............', '.....o.o.o.....', '....-------....', '...............', '.......*.......', '...............', '##...g....g..##', '###############'],
  lava1: ['..............', '......o.o.....', '.....-----....', '..............', '..............', '###...f....###', '###LLLLLLLL###'],
  lava2: ['................', '.........S......', '................', '.....M..........', '..........w.....', '................', '##LLLLLLLLLLLL##', '##LLLLLLLLLLLL##'],
  ghosts: ['..............', '....w.....w...', '..............', '...?..!..?....', '..............', '.......g......', '##############', '##############'],
  basalt: ['...............', '...........S...', '..........##...', '......##..##...', '..##..##..##.p.', '###LL##LL######', '###LL##LL######'],
  check: ['........', '........', '........', '........', '...C....', '########', '########'],
  goal: ['............', '............', '..........G.', '............', '............', '............', '............', '............', '............', '############', '############'],
  arena: ['..........................', '..........................', '..........................', '..........................', '..........................', '.............B...........', '##########################', '##########################'],
};
const HM_POOL = [
  ['flat', 'steps', 'pit1', 'pit2', 'bricks', 'pipes', 'coinsky', 'spikes', 'hedge', 'birds', 'stairs', 'wing'],
  ['flat', 'pit2', 'coinsky', 'birds', 'movers', 'vert', 'clouds', 'cloud2', 'wing', 'spikes', 'bricks', 'stairs'],
  ['lava1', 'lava2', 'ghosts', 'basalt', 'spikes', 'movers', 'birds', 'hedge', 'bricks', 'vert', 'pit1', 'wing'],
];
function hmRng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hmBuild(w, l) {
  const rng = hmRng(9001 + w * 97 + l * 13), pool = HM_POOL[w].slice(), seq = ['start'];
  const n = 7 + l * 2 + w;
  const sChunks = pool.filter(k => HM_CH[k].some(r => r.includes('S')));
  const picks = [];
  for (let i = 0; i < n; i++) picks.push(pool[Math.floor(rng() * pool.length)]);
  // mindestens 3 Bausteine mit Schriftrolle, gut verteilt
  for (const at of [1, Math.floor(n / 2), n - 2]) if (!picks.slice(Math.max(0, at - 1), at + 2).some(k => sChunks.includes(k))) picks[at] = sChunks[Math.floor(rng() * sChunks.length)];
  picks.forEach((k, i) => { seq.push(k); if (i === Math.floor(n / 2)) seq.push('check'); });
  seq.push(l === 3 ? (HM_CH['arena' + w] ? 'arena' + w : 'arena') : 'goal');
  const rows = []; for (let r = 0; r < HM_ROWS; r++) rows.push([]);
  for (const k of seq) {
    const C = HM_CH[k], wdt = C[0].length, off = HM_ROWS - C.length;
    for (let r = 0; r < HM_ROWS; r++) for (let c = 0; c < wdt; c++) rows[r].push(r >= off ? (C[r - off][c] || '.') : '.');
  }
  if (l === 3) { // Ziel hinter der Arena (öffnet sich nach dem Boss)
    const G = HM_CH.goal, off = HM_ROWS - G.length;
    for (let r = 0; r < HM_ROWS; r++) for (let c = 0; c < G[0].length; c++) rows[r].push(r >= off ? G[r - off][c] : '.');
  }
  const W = rows[0].length, L = { w: W, t: rows, ents: [], coins: [], scrolls: [], world: w, lvl: l, check: [], goalX: 0 };
  const sCand = [];
  for (let r = 0; r < HM_ROWS; r++) for (let c = 0; c < W; c++) {
    const ch = rows[r][c], x = c * HM_T + HM_T / 2, y = r * HM_T + HM_T / 2;
    if ('ogbpwfMVFCSGB'.includes(ch)) rows[r][c] = '.';
    if (ch === 'o') L.coins.push({ x, y });
    else if (ch === 'S') sCand.push({ x, y });
    else if (ch === 'g' || ch === 'p') L.ents.push({ k: ch === 'g' ? 'walk' : 'spike', x, y: (r + 1) * HM_T, vx: -55, face: -1 });
    else if (ch === 'b') L.ents.push({ k: 'bird', x, y, x0: x, y0: y, ph: rng() * 6 });
    else if (ch === 'w') L.ents.push({ k: 'ghost', x, y, x0: x, y0: y, ph: rng() * 6 });
    else if (ch === 'f') L.ents.push({ k: 'lavab', x, y: (HM_ROWS - 1) * HM_T, y0: (HM_ROWS - 1) * HM_T, vy: 0, t: rng() * 2 });
    else if (ch === 'M' || ch === 'V') L.ents.push({ k: 'plat', x, y, x0: x, y0: y, ax: ch === 'M' ? 1 : 0, w: HM_T * 3, ph: rng() * 6 });
    else if (ch === 'F') L.ents.push({ k: 'spring', x, y: (r + 1) * HM_T, press: 0 });
    else if (ch === 'C') L.check.push({ x, y: (r + 1) * HM_T, on: false });
    else if (ch === 'G') L.goalX = x;
    else if (ch === 'B') L.boss = { k: 'boss', x, y: (r + 1) * HM_T, vx: 0, face: -1, hp: HM_WORLDS[w].hp, max: HM_WORLDS[w].hp, st: 'walk', t: 1.5, inv: 0, ax0: x - 12 * HM_T, ax1: x + 12 * HM_T };
  }
  sCand.sort((a, b) => a.x - b.x);
  // genau 3 Schriftrollen: erste, mittlere, letzte – der Rest wird zu Münzen
  const idx = sCand.length >= 3 ? [0, Math.floor(sCand.length / 2), sCand.length - 1] : sCand.map((_, i) => i);
  sCand.forEach((s, i) => { const k = idx.indexOf(i); if (k >= 0) L.scrolls.push(Object.assign(s, { i: k })); else L.coins.push(s); });
  if (L.boss) { L.arena = [L.boss.ax0, L.boss.ax1]; const c = Math.floor(L.boss.ax1 / HM_T) + 1; for (let r = 0; r < HM_ROWS - 2; r++) rows[r][c] = 'X'; L.barrierC = c; }
  return L;
}

/* ---------- Tiles ---------- */
const hmSolid = ch => ch === '#' || ch === '=' || ch === '?' || ch === '!' || ch === 'W' || ch === '*' || ch === 'U' || ch === 'X';
function hmTile(L, c, r) { if (c < 0) return '#'; if (c >= L.w || r < 0) return '.'; if (r >= HM_ROWS) return '.'; return L.t[r][c]; }

/* ---------- Hermes zeichnen (Füße bei 0,0; ca. 44 px hoch) ---------- */
function hmDrawHermes(g, face, t, st) {
  st = st || {};
  const run = st.run || 0, air = st.air, ph = t * 14;
  g.save(); g.scale(face, 1); g.lineJoin = 'round'; g.lineCap = 'round';
  const O = '#2a1a10', skin = '#e8b07a', skinD = '#c88a58';
  const lg = air ? 0.5 : Math.sin(ph) * 0.7 * run, wingF = Math.sin(t * (air || run ? 26 : 8)) * 0.35;
  const wingBig = st.wings ? 1.6 : 1;
  // Beine + Flügelsandalen
  for (const [s, a] of [[-1, -lg], [1, lg]]) {
    g.save(); g.translate(s * 3, -14); g.rotate(a);
    g.strokeStyle = O; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 12); g.stroke();
    g.strokeStyle = s < 0 ? skinD : skin; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#c8902a'; g.strokeStyle = O; g.lineWidth = 1.3; g.beginPath(); g.ellipse(2, 13, 4.6, 2.2, 0, 0, TAU); g.fill(); g.stroke();
    g.save(); g.translate(-2, 10); g.rotate(-0.5 + wingF); g.scale(wingBig, wingBig);
    if (st.wings) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(150,230,255,.45)'; g.beginPath(); g.arc(-4, -1, 6, 0, TAU); g.fill(); g.restore(); }
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-5, -6, -10, -3); g.quadraticCurveTo(-7, -1, -9, 1); g.quadraticCurveTo(-5, 1, 0, 1.6); g.closePath(); g.fill(); g.lineWidth = 1; g.stroke();
    g.restore(); g.restore();
  }
  // Umhang hinten
  g.save(); g.translate(-3, -32); g.rotate(-0.3 - run * 0.4 - (air ? 0.3 : 0) + Math.sin(t * 9) * 0.06);
  g.fillStyle = '#c0392b'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-7, 8, -9, 17); g.lineTo(-2, 15); g.quadraticCurveTo(0, 8, 3, 0); g.closePath(); g.fill(); g.strokeStyle = O; g.lineWidth = 1.4; g.stroke(); g.restore();
  // Chiton
  g.beginPath(); g.moveTo(-7, -31); g.lineTo(7, -31); g.lineTo(9, -14); g.quadraticCurveTo(0, -11, -9, -14); g.closePath();
  g.fillStyle = '#f6f2ea'; g.fill(); g.strokeStyle = O; g.lineWidth = 1.8; g.stroke();
  g.strokeStyle = '#3a7ac8'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-8.6, -15); g.quadraticCurveTo(0, -12.2, 8.6, -15); g.stroke();
  g.fillStyle = '#e8b830'; g.fillRect(-7.6, -23, 15.2, 2.6); g.strokeStyle = O; g.lineWidth = 0.8; g.strokeRect(-7.6, -23, 15.2, 2.6);
  // Botentasche (Riemen + Tasche)
  g.strokeStyle = '#7a4a24'; g.lineWidth = 2; g.beginPath(); g.moveTo(5, -31); g.lineTo(-6, -19); g.stroke();
  g.fillStyle = '#9a6030'; g.beginPath(); g.roundRect ? g.roundRect(-10, -21, 8, 7, 2) : g.rect(-10, -21, 8, 7); g.fill(); g.strokeStyle = O; g.lineWidth = 1; g.stroke();
  g.fillStyle = '#f4e8c8'; g.fillRect(-8.6, -22.4, 4.6, 2);
  // Arme
  const arm = air ? -1.1 : Math.sin(ph + Math.PI) * 0.8 * run, throwA = st.throwT > 0 ? -1.6 : 0;
  for (const [s, a] of [[-1, arm], [1, throwA || -arm]]) {
    g.save(); g.translate(s * 6, -29); g.rotate(a);
    g.strokeStyle = O; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 10); g.stroke(); g.strokeStyle = s < 0 ? skinD : skin; g.lineWidth = 3.2; g.stroke();
    if (s > 0 && st.bolt) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,230,80,${0.5 + Math.sin(t * 20) * 0.3})`; g.beginPath(); g.arc(0, 11, 4.4, 0, TAU); g.fill(); g.restore(); }
    g.restore();
  }
  // Kopf
  g.save(); g.translate(1, -38);
  g.fillStyle = skin; g.beginPath(); g.arc(0, 0, 7.4, 0, TAU); g.fill(); g.strokeStyle = O; g.lineWidth = 1.8; g.stroke();
  g.fillStyle = '#5a3418'; for (const [x, y, r] of [[-6, -1, 3.2], [-5, -5, 3.2], [-1, -6.6, 3.2], [3.6, -6, 3], [-7, 3, 2.6]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(3.4, -0.6, 2, 2.4, 0, 0, TAU); g.fill(); g.fillStyle = '#2a1a10'; g.beginPath(); g.arc(4, -0.4, 1.2, 0, TAU); g.fill();
  g.strokeStyle = O; g.lineWidth = 1.1; g.beginPath(); g.arc(3.6, 3, 2.4, 0.2, 1.6); g.stroke();
  g.fillStyle = '#f0a080'; g.globalAlpha = 0.5; g.beginPath(); g.arc(1.4, 2.6, 1.6, 0, TAU); g.fill(); g.globalAlpha = 1;
  // Flügelhut
  g.save(); g.translate(-0.5, -6.4);
  g.fillStyle = '#c8962a'; g.beginPath(); g.ellipse(0, 0, 10.6, 2.6, -0.06, 0, TAU); g.fill(); g.strokeStyle = O; g.lineWidth = 1.3; g.stroke();
  g.beginPath(); g.ellipse(0, -2.4, 6.4, 4.2, 0, Math.PI, TAU); g.fill(); g.stroke();
  for (const s of [-1, 1]) { g.save(); g.translate(s * 5.4, -3); g.scale(s, 1); g.rotate(-0.3 + wingF * 0.6);
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(4, -6, 9, -6); g.quadraticCurveTo(7, -3, 8.6, -2); g.quadraticCurveTo(5, -1.4, 7, 0.6); g.quadraticCurveTo(3, 1.2, 0, 1); g.closePath(); g.fill(); g.lineWidth = 1; g.strokeStyle = O; g.stroke(); g.restore(); }
  if (st.laurel) { g.strokeStyle = '#3a8a2a'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(0, 0.4, 9.4, 2.6, 0, 0.1, Math.PI - 0.1); g.stroke(); g.fillStyle = '#6ad04a'; for (let i = 0; i < 7; i++) { const a = 0.25 + i * 0.44; g.beginPath(); g.ellipse(Math.cos(a) * 9.4, 0.4 + Math.sin(a) * 2.6, 2.4, 1.2, a + 1, 0, TAU); g.fill(); } }
  g.restore();
  g.restore();
  g.restore();
}

/* ---------- Gegner & Objekte ---------- */
function hmDrawEnt(g, e, w, t) {
  g.save(); g.translate(e.x, e.y); g.lineJoin = 'round'; const O = '#1a0e08';
  const eye = (x, y, r, c) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = c || '#1a0a0a'; g.beginPath(); g.arc(x - (e.face || -1) * -r * 0.3, y, r * 0.55, 0, TAU); g.fill(); };
  if (e.dead) { g.globalAlpha = Math.max(0, 1 - e.dead); if (e.flat) g.scale(1.3, 0.35); else g.rotate(e.dead * 8); }
  g.lineWidth = 2; g.strokeStyle = O;
  if (e.k === 'walk') {
    const b = Math.abs(Math.sin(t * 10 + e.x)) * 2; g.scale(-(e.face || -1), 1);
    if (w === 0) { // Amphorenkrabbler
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 5, -6); g.lineTo(s * 8 + Math.sin(t * 14 + s) * 3, 0); g.stroke(); }
      g.beginPath(); g.moveTo(-6, -31 - b); g.lineTo(6, -31 - b); g.quadraticCurveTo(4, -27 - b, 9, -22 - b); g.quadraticCurveTo(14, -12 - b, 6, -5); g.lineTo(-6, -5); g.quadraticCurveTo(-14, -12 - b, -9, -22 - b); g.quadraticCurveTo(-4, -27 - b, -6, -31 - b); g.closePath();
      g.fillStyle = '#c8683a'; g.fill(); g.stroke(); g.fillStyle = '#1a0e08'; g.fillRect(-10, -17 - b, 20, 3); g.strokeStyle = '#f0c090'; g.lineWidth = 1; g.beginPath(); g.moveTo(-9, -12 - b); g.lineTo(9, -12 - b); g.stroke();
      eye(-3, -22 - b, 3); eye(4, -22 - b, 3);
    } else if (w === 1) { // Wolkenschaf
      for (const s of [-1, 1]) { g.fillStyle = '#3a3040'; g.fillRect(s * 6 - 1.5, -6, 3, 6); }
      g.fillStyle = '#fff'; for (const [x, y, r] of [[-8, -12, 7], [0, -15, 8], [8, -12, 7], [-4, -8, 6], [5, -8, 6]]) { g.beginPath(); g.arc(x, y - b, r, 0, TAU); g.fill(); g.lineWidth = 1.4; g.stroke(); }
      g.fillStyle = '#fff'; for (const [x, y, r] of [[-8, -12, 6], [0, -15, 7], [8, -12, 6], [-4, -8, 5], [5, -8, 5]]) { g.beginPath(); g.arc(x, y - b, r, 0, TAU); g.fill(); }
      g.fillStyle = '#4a3a50'; g.beginPath(); g.ellipse(-12, -13 - b, 5, 6, 0, 0, TAU); g.fill(); eye(-13, -14 - b, 2);
    } else { // Glutkäfer
      for (const s of [-1, 0, 1]) { g.beginPath(); g.moveTo(s * 5, -6); g.lineTo(s * 9 + Math.sin(t * 16 + s) * 2, 0); g.stroke(); }
      g.beginPath(); g.ellipse(0, -11 - b, 12, 9, 0, Math.PI, TAU); g.lineTo(12, -6); g.lineTo(-12, -6); g.closePath(); g.fillStyle = '#3a2a2a'; g.fill(); g.stroke();
      g.strokeStyle = '#ff7a2a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -20 - b); g.lineTo(0, -7); g.moveTo(-6, -16 - b); g.lineTo(-3, -9); g.moveTo(6, -16 - b); g.lineTo(3, -9); g.stroke();
      g.fillStyle = '#2a1a1a'; g.beginPath(); g.arc(-12, -10 - b, 5, 0, TAU); g.fill(); g.strokeStyle = O; g.stroke(); eye(-13, -11 - b, 2, '#ff4a1a');
    }
  } else if (e.k === 'spike') { // Stachler: nicht draufspringen!
    g.scale(-(e.face || -1), 1); const b = Math.abs(Math.sin(t * 8 + e.x)) * 1.4;
    g.fillStyle = w === 2 ? '#6a2a1a' : w === 1 ? '#6a6aa8' : '#6a4a2a';
    for (let i = 0; i < 7; i++) { const a = Math.PI + 0.25 + i * 0.44; g.beginPath(); g.moveTo(Math.cos(a - 0.2) * 11, -9 - b + Math.sin(a - 0.2) * 9); g.lineTo(Math.cos(a) * 19, -9 - b + Math.sin(a) * 16); g.lineTo(Math.cos(a + 0.2) * 11, -9 - b + Math.sin(a + 0.2) * 9); g.closePath(); g.fill(); g.lineWidth = 1.2; g.stroke(); }
    g.beginPath(); g.ellipse(0, -8 - b, 13, 9, 0, 0, TAU); g.fill(); g.lineWidth = 2; g.stroke();
    g.fillStyle = '#e8c8a0'; g.beginPath(); g.ellipse(-11, -6 - b, 5, 4, 0, 0, TAU); g.fill(); g.stroke(); eye(-11, -8 - b, 1.8); g.fillStyle = '#1a0a0a'; g.beginPath(); g.arc(-15.5, -5 - b, 1.3, 0, TAU); g.fill();
  } else if (e.k === 'bird') {
    const fl = Math.sin(t * 14 + e.ph); g.scale(e.vx > 0 ? -1 : 1, 1);
    const col = w === 2 ? '#4a2a5a' : '#3a3a4a';
    for (const s of [0, 1]) { g.save(); g.scale(1, s ? -1 : 1); if (s) g.globalAlpha *= 0; g.restore(); }
    g.fillStyle = col; g.beginPath(); g.moveTo(-2, -2); g.quadraticCurveTo(8, -14 - fl * 10, 18, -8 - fl * 12); g.quadraticCurveTo(10, -2, 4, 2); g.closePath(); g.fill(); g.lineWidth = 1.4; g.stroke();
    g.beginPath(); g.ellipse(0, 0, 11, 7, 0, 0, TAU); g.fill(); g.lineWidth = 2; g.stroke();
    g.fillStyle = '#f0b030'; g.beginPath(); g.moveTo(-10, -1); g.lineTo(-17, 1); g.lineTo(-10, 3); g.closePath(); g.fill(); g.lineWidth = 1; g.stroke();
    eye(-6, -2, 2.4, w === 2 ? '#ff3a3a' : '#1a0a0a');
  } else if (e.k === 'ghost') {
    g.globalAlpha *= 0.85; const gr = g.createRadialGradient(0, -4, 2, 0, 0, 22); gr.addColorStop(0, 'rgba(200,255,230,.95)'); gr.addColorStop(1, 'rgba(120,200,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 22, 0, TAU); g.fill();
    g.fillStyle = '#d8fff0'; g.beginPath(); g.arc(0, -4, 11, Math.PI, 0); for (let i = 0; i <= 4; i++) g.lineTo(11 - i * 5.5, 8 + (i % 2 ? -3 : 2) + Math.sin(t * 8 + i) * 1.5); g.closePath(); g.fill(); g.lineWidth = 1.4; g.strokeStyle = '#3a6a6a'; g.stroke();
    g.fillStyle = '#1a3a3a'; g.beginPath(); g.ellipse(-4, -4, 2, 3, 0, 0, TAU); g.ellipse(4, -4, 2, 3, 0, 0, TAU); g.fill();
  } else if (e.k === 'lavab') {
    const gr = g.createRadialGradient(-3, -3, 1, 0, 0, 14); gr.addColorStop(0, '#fff2a0'); gr.addColorStop(0.5, '#ff8a20'); gr.addColorStop(1, '#c02a0a');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 12, 0, TAU); g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#5a1a0a'; g.stroke();
    eye(-4, -2, 2.6, '#5a1a0a'); eye(4, -2, 2.6, '#5a1a0a');
  } else if (e.k === 'plat') {
    const x0 = -e.w / 2; g.fillStyle = w === 2 ? '#5a3a3a' : w === 1 ? '#fff' : '#c8a070'; g.beginPath(); g.rect(x0, -8, e.w, 14); g.fill(); g.lineWidth = 2; g.stroke();
    g.fillStyle = w === 1 ? '#e8c050' : 'rgba(0,0,0,.25)'; g.fillRect(x0, 3, e.w, 3);
  } else if (e.k === 'spring') {
    const c = e.press > 0 ? 0.5 : 1; g.strokeStyle = '#c8ccd4'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 6; i++) { const yy = -i * 3 * c, xx = i % 2 ? 7 : -7; i ? g.lineTo(xx, yy) : g.moveTo(-7, 0); } g.stroke();
    g.fillStyle = '#e8463a'; g.fillRect(-12, -20 * c - 5, 24, 6); g.lineWidth = 1.6; g.strokeStyle = O; g.strokeRect(-12, -20 * c - 5, 24, 6);
  }
  g.restore();
}
function hmDrawBoss(g, B, w, t) {
  g.save(); g.translate(B.x, B.y); g.scale(-(B.face || -1), 1);
  if (B.inv > 0 && Math.floor(t * 20) % 2) g.globalAlpha = 0.5;
  if (B.dead) { g.globalAlpha = Math.max(0, 1 - B.dead / 1.5); g.rotate(-B.dead * 0.5); }
  const O = '#1a0e08', body = ['#b87a3a', '#e8eef8', '#3a2228'][w], dark = ['#7a4a1a', '#a8b8d8', '#1a0e12'][w], horn = ['#f0e0b0', '#ffd34d', '#ff8a2a'][w];
  const b = B.st === 'charge' ? Math.abs(Math.sin(t * 22)) * 4 : Math.abs(Math.sin(t * 6)) * 2, sc = B.st === 'windup' ? Math.sin(t * 40) * 1.5 : 0;
  g.translate(sc, 0); g.lineWidth = 2.6; g.strokeStyle = O; g.lineJoin = 'round';
  for (const [x, a] of [[-26, 0], [-12, 1], [10, 2], [24, 3]]) { const s = B.st === 'charge' ? Math.sin(t * 22 + a * 1.6) * 5 : 0; g.fillStyle = dark; g.fillRect(x - 4 + s, -22, 9, 22); g.strokeRect(x - 4 + s, -22, 9, 22); g.fillStyle = '#2a1a10'; g.fillRect(x - 5 + s, -5, 11, 5); }
  g.beginPath(); g.ellipse(0, -36 - b, 38, 22, 0, 0, TAU); g.fillStyle = body; g.fill(); g.stroke();
  if (w === 1) { g.fillStyle = '#fff'; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(-30 + i * 9, -50 - b + Math.sin(i * 2) * 3, 8, 0, TAU); g.fill(); } }
  g.save(); g.translate(-34, -44 - b); g.rotate(B.st === 'charge' ? 0.3 : 0);
  g.beginPath(); g.ellipse(0, 0, 18, 16, 0, 0, TAU); g.fillStyle = body; g.fill(); g.stroke();
  g.beginPath(); g.ellipse(-10, 6, 10, 8, 0, 0, TAU); g.fillStyle = w === 2 ? '#5a2a2a' : '#e8b0a0'; g.fill(); g.stroke();
  g.fillStyle = O; g.beginPath(); g.arc(-14, 5, 1.8, 0, TAU); g.arc(-8, 6, 1.8, 0, TAU); g.fill();
  g.strokeStyle = '#ffd34d'; g.lineWidth = 2; g.beginPath(); g.arc(-11, 12, 4, 0, Math.PI); g.stroke(); g.strokeStyle = O; g.lineWidth = 2.6;
  if (w === 1) { for (const s of [-1, 1]) { g.beginPath(); g.arc(4 + s * 2, -10, 8, 0.5, 5.2); g.lineWidth = 5; g.strokeStyle = horn; g.stroke(); g.lineWidth = 1.4; g.strokeStyle = O; g.stroke(); } }
  else for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-2, -12 + s * 2); g.quadraticCurveTo(-4 + s * 8, -28, 10 + s * 6, -30); g.quadraticCurveTo(2 + s * 4, -20, 6, -10); g.closePath(); g.fillStyle = horn; g.fill(); g.lineWidth = 1.8; g.stroke(); }
  const ec = B.st === 'windup' || B.st === 'charge' ? '#ff2a1a' : w === 2 ? '#ff8a2a' : '#1a0a0a';
  g.fillStyle = '#fff'; g.beginPath(); g.arc(-6, -3, 4, 0, TAU); g.fill(); g.lineWidth = 1.4; g.stroke(); g.fillStyle = ec; g.beginPath(); g.arc(-7, -3, 2.4, 0, TAU); g.fill();
  g.strokeStyle = O; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-12, -9); g.lineTo(-2, -6); g.stroke();
  g.restore();
  g.beginPath(); g.moveTo(36, -40 - b); g.quadraticCurveTo(48, -36 + Math.sin(t * 6) * 6, 46, -24); g.lineWidth = 2.4; g.strokeStyle = O; g.stroke();
  if (w === 2) { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,120,30,.35)'; g.beginPath(); g.ellipse(0, -36 - b, 44, 28, 0, 0, TAU); g.fill(); }
  if (B.st === 'stun') { g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 3; i++) { const a = t * 6 + i * TAU / 3; g.fillStyle = '#ffd34d'; g.font = '900 14px system-ui'; g.fillText('★', -40 + Math.cos(a) * 14, -70 + Math.sin(a) * 5); } }
  g.restore();
}
function hmDrawPow(g, k, x, y, t) {
  g.save(); g.translate(x, y + Math.sin(t * 4) * 2);
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = { laurel: 'rgba(120,255,120,.35)', wings: 'rgba(150,220,255,.4)', bolt: 'rgba(255,230,80,.45)', nectar: 'rgba(255,150,230,.45)' }[k]; g.beginPath(); g.arc(0, 0, 17, 0, TAU); g.fill(); g.restore();
  g.strokeStyle = '#1a0e08'; g.lineWidth = 1.4;
  if (k === 'laurel') { g.strokeStyle = '#2a6a1a'; g.lineWidth = 2.4; g.beginPath(); g.arc(0, 0, 10, 0.5, Math.PI * 2 - 0.5 + Math.PI); g.stroke(); g.fillStyle = '#6ad04a'; for (let i = 0; i < 9; i++) { const a = 0.6 + i * 0.6; g.beginPath(); g.ellipse(Math.cos(a) * 10, Math.sin(a) * 10, 3.4, 1.6, a + 1.2, 0, TAU); g.fill(); g.lineWidth = 0.8; g.strokeStyle = '#1a4a10'; g.stroke(); } }
  else if (k === 'wings') { for (const s of [-1, 1]) { g.save(); g.scale(s, 1); g.rotate(Math.sin(t * 10) * 0.2); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(2, 2); g.quadraticCurveTo(8, -12, 16, -10); g.quadraticCurveTo(12, -5, 15, -3); g.quadraticCurveTo(9, -1, 12, 3); g.quadraticCurveTo(6, 5, 2, 2); g.closePath(); g.fill(); g.stroke(); g.restore(); } g.fillStyle = '#c8902a'; g.beginPath(); g.ellipse(0, 4, 6, 3, 0, 0, TAU); g.fill(); g.stroke(); }
  else if (k === 'bolt') { g.fillStyle = '#ffe050'; g.beginPath(); g.moveTo(3, -14); g.lineTo(-7, 2); g.lineTo(0, 2); g.lineTo(-4, 14); g.lineTo(8, -3); g.lineTo(1, -3); g.closePath(); g.fill(); g.stroke(); }
  else { g.fillStyle = '#e8d0f8'; g.beginPath(); g.moveTo(-6, -12); g.lineTo(6, -12); g.lineTo(4, -6); g.quadraticCurveTo(12, 0, 8, 10); g.lineTo(-8, 10); g.quadraticCurveTo(-12, 0, -4, -6); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ff6ad0'; g.beginPath(); g.moveTo(-9, 2); g.quadraticCurveTo(0, -1, 9, 2); g.lineTo(8, 10); g.lineTo(-8, 10); g.closePath(); g.fill(); }
  g.restore();
}
function hmDrawScroll(g, x, y, t, got) {
  g.save(); g.translate(x, y + Math.sin(t * 3 + x) * 3); g.rotate(Math.sin(t * 2 + x) * 0.15);
  if (!got) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,220,120,.4)'; g.beginPath(); g.arc(0, 0, 20, 0, TAU); g.fill(); g.restore(); } else g.globalAlpha = 0.35;
  g.fillStyle = '#f4e6c0'; g.fillRect(-9, -11, 18, 22); g.strokeStyle = '#1a0e08'; g.lineWidth = 1.6; g.strokeRect(-9, -11, 18, 22);
  g.fillStyle = '#c8962a'; for (const y0 of [-13, 11]) { g.beginPath(); g.ellipse(0, y0, 11, 3, 0, 0, TAU); g.fill(); g.stroke(); }
  g.fillStyle = '#c0281e'; g.beginPath(); g.arc(0, 3, 4, 0, TAU); g.fill(); g.strokeStyle = '#6a1010'; g.lineWidth = 1; g.stroke();
  g.strokeStyle = 'rgba(80,50,20,.6)'; g.beginPath(); g.moveTo(-5, -6); g.lineTo(5, -6); g.moveTo(-5, -3); g.lineTo(3, -3); g.stroke();
  g.restore();
}

/* ---------- Das Spiel ---------- */
const HM = { on: false };
function hmOpen(w, l) {
  if (HM.on || (typeof MG !== 'undefined' && MG.on)) return;
  if (typeof initAudio === 'function') initAudio();
  const ov = document.createElement('div'); ov.id = 'mgOv'; ov.className = 'hmOv';
  ov.innerHTML = `<canvas id="hmCv" width="${HM_VW}" height="${HM_VH}"></canvas><div id="hmCard" class="mgCard hidden"></div>`;
  document.body.appendChild(ov);
  HM.on = true; HM.ov = ov; HM.cv = $('hmCv'); HM.g = HM.cv.getContext('2d');
  const fit = () => { const s = Math.min(innerWidth / HM_VW, innerHeight / HM_VH); HM.cv.style.width = HM_VW * s + 'px'; HM.cv.style.height = HM_VH * s + 'px'; };
  fit(); HM.fit = fit; addEventListener('resize', fit);
  HM.keys = {}; HM.ptrs = new Map();
  HM.kd = e => { const k = e.key; if (HM.S && HM.S.phase === 'story') { if (k === ' ' || k === 'Enter') hmStoryTap(HM.S); return; } if (k === 'ArrowLeft' || k === 'a') HM.keys.l = 1; if (k === 'ArrowRight' || k === 'd') HM.keys.r = 1; if (k === ' ' || k === 'ArrowUp' || k === 'w') { if (!HM.keys.j) HM.jPress = true; HM.keys.j = 1; } if (k === 'x' || k === 'f') HM.bPress = true; if (k === 'Escape' || k === 'p') hmPause(); };
  HM.ku = e => { const k = e.key; if (k === 'ArrowLeft' || k === 'a') HM.keys.l = 0; if (k === 'ArrowRight' || k === 'd') HM.keys.r = 0; if (k === ' ' || k === 'ArrowUp' || k === 'w') HM.keys.j = 0; };
  addEventListener('keydown', HM.kd); addEventListener('keyup', HM.ku);
  const pt = e => { const r = HM.cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * HM_VW, y: (e.clientY - r.top) / r.height * HM_VH }; };
  HM.cv.addEventListener('pointerdown', e => { e.preventDefault(); const q = pt(e); const S = HM.S; if (!S) return;
    if (S.phase === 'story') { hmStoryTap(S); return; }
    if (q.y < 80 && q.x > HM_VW - 80) { hmPause(); return; }
    if (S.paused) { if (q.y > 380 && q.y < 450 && Math.abs(q.x - HM_VW / 2) < 150) { hmQuit(); return; } S.paused = false; return; }
    if (S.phase === 'intro') { S.phase = 'play'; return; }
    const b = hmBtnAt(q); HM.ptrs.set(e.pointerId, b); if (b === 'j') HM.jPress = true; if (b === 'b') HM.bPress = true; try { HM.cv.setPointerCapture(e.pointerId); } catch (er) { } });
  HM.cv.addEventListener('pointermove', e => { if (!HM.ptrs.has(e.pointerId)) return; const b = hmBtnAt(pt(e)), old = HM.ptrs.get(e.pointerId); if ((old === 'l' || old === 'r') && (b === 'l' || b === 'r')) HM.ptrs.set(e.pointerId, b); });
  const up = e => HM.ptrs.delete(e.pointerId);
  HM.cv.addEventListener('pointerup', up); HM.cv.addEventListener('pointercancel', up);
  HM.vis = () => { if (document.hidden && HM.S && HM.S.phase === 'play') HM.S.paused = true; };
  document.addEventListener('visibilitychange', HM.vis);
  hmStart(w, l); HM.last = performance.now(); HM.raf = requestAnimationFrame(hmLoop);
}
const HM_BTN = { l: { x: 78, y: 820, r: 62 }, r: { x: 212, y: 820, r: 62 }, j: { x: 452, y: 830, r: 74 }, b: { x: 340, y: 760, r: 44 } };
function hmBtnAt(q) {
  if (q.y < HM_GY + HM_ROWS * HM_T - 10) return null;
  if (HM.S && HM.S.p.bolt && Math.hypot(q.x - HM_BTN.b.x, q.y - HM_BTN.b.y) < HM_BTN.b.r + 8) return 'b';
  if (q.x > 300) return 'j';
  return q.x < 145 ? 'l' : 'r';
}
function hmIn(k) { if (k === 'j' && HM.keys.j) return true; if (k === 'l' && HM.keys.l) return true; if (k === 'r' && HM.keys.r) return true; for (const b of HM.ptrs.values()) if (b === k) return true; return false; }
function hmStart(w, l) {
  const L = hmBuild(w, l);
  HM.S = { w, l, L, t: 0, time: 0, phase: 'intro', cam: 0, coins: 0, deaths: 0, kills: 0, got: [0, 0, 0], fx: [], texts: [], pops: [], bolts: [], pows: [], shake: 0,
    spawn: { x: 3 * HM_T, y: (HM_ROWS - 2) * HM_T }, pet: { x: 2 * HM_T, y: (HM_ROWS - 3) * HM_T, face: 1 } };
  hmSpawn(HM.S);
  $('hmCard').classList.add('hidden');
}
function hmSpawn(S) {
  const old = S.p || {};
  S.p = { x: S.spawn.x, y: S.spawn.y, vx: 0, vy: 0, w: 22, h: 40, face: 1, ground: false, coyote: 0, buf: 0, jumps: 0, inv: 1.2, laurel: false, wings: false, bolt: false, nectar: 0, throwT: 0, dead: 0, plat: null };
  if (old.wings && S.keepPow) S.p.wings = true;
}
function hmHurt(S, force) {
  const p = S.p; if (p.dead || (!force && (p.inv > 0 || p.nectar > 0))) return;
  if (!force && p.laurel) { p.laurel = false; p.inv = 1.6; sfx('hmbump'); hmText(S, p.x, p.y - 60, 'Lorbeer weg!', '#8aff8a'); S.shake = 0.3; return; }
  if (!force && (p.wings || p.bolt)) { p.wings = false; p.bolt = false; p.inv = 1.6; sfx('hmbump'); hmText(S, p.x, p.y - 60, 'Kraft weg!', '#ffd34d'); S.shake = 0.3; return; }
  p.dead = 0.001; p.vy = -620; p.vx = 0; S.deaths++; sfx('hmdie'); S.shake = 0.5;
}
function hmText(S, x, y, txt, col, big) { S.texts.push({ x, y, txt, col: col || '#fff', big, t: 0 }); }
function hmCollide(S, p, axis) {
  const L = S.L, x0 = Math.floor((p.x - p.w / 2) / HM_T), x1 = Math.floor((p.x + p.w / 2 - 0.01) / HM_T), y0 = Math.floor((p.y - p.h) / HM_T), y1 = Math.floor((p.y - 0.01) / HM_T);
  for (let r = y0; r <= y1; r++) for (let c = x0; c <= x1; c++) {
    const ch = hmTile(L, c, r);
    if (!hmSolid(ch)) continue;
    if (axis === 'x') { if (p.vx > 0) p.x = c * HM_T - p.w / 2; else if (p.vx < 0) p.x = (c + 1) * HM_T + p.w / 2; p.vx = 0; return true; }
    if (p.vy > 0) { p.y = r * HM_T; p.vy = 0; p.ground = true; return true; }
    if (p.vy < 0) { p.y = (r + 1) * HM_T + p.h; p.vy = 0; if (p === S.p) hmBump(S, c, r); return true; }
  }
  return false;
}
function hmBump(S, c, r) {
  const L = S.L, ch = L.t[r][c], x = c * HM_T + HM_T / 2, y = r * HM_T;
  S.pops.push({ c, r, t: 0 });
  // Gegner auf dem Block werden umgestoßen
  for (const e of L.ents) if (!e.dead && (e.k === 'walk' || e.k === 'spike') && Math.abs(e.x - x) < HM_T && Math.abs(e.y - y) < 6) hmKill(S, e, 'bump');
  if (ch === '?') { L.t[r][c] = 'U'; S.coins++; sfx('hmcoin'); S.fx.push({ k: 'coin', x, y: y - 10, vy: -520, t: 0 }); }
  else if (ch === '!' || ch === 'W' || ch === '*') {
    L.t[r][c] = 'U'; sfx('hmpow');
    const k = ch === 'W' ? 'wings' : ch === '*' ? 'nectar' : (S.p.laurel ? 'bolt' : 'laurel');
    S.pows.push({ k, x, y: y - HM_T / 2, rise: HM_T, t: 0 });
  } else if (ch === '=') { L.t[r][c] = '.'; sfx('mgcrack'); for (let i = 0; i < 4; i++) S.fx.push({ k: 'brick', x: x + (i % 2 ? 8 : -8), y: y + 10, vx: (i % 2 ? 1 : -1) * rand(60, 140), vy: -rand(300, 500), t: 0 }); if (Math.random() < 0.25) { S.coins++; sfx('hmcoin'); S.fx.push({ k: 'coin', x, y: y - 10, vy: -520, t: 0 }); } }
  else sfx('hmbump');
}
function hmKill(S, e, how) {
  if (e.dead) return; e.dead = 0.001; e.flat = how === 'stomp'; S.kills++; S.coins += 2;
  hmText(S, e.x, e.y - 40, how === 'stomp' ? 'PLATT! +2' : '+2', '#ffd34d'); sfx(how === 'stomp' ? 'hmstomp' : 'mgpop');
  for (let i = 0; i < 8; i++) S.fx.push({ k: 'dot', x: e.x, y: e.y - 12, vx: rand(-180, 180), vy: rand(-260, 0), t: 0, col: '#ffe0a0' });
}
function hmEntBox(e) {
  if (e.k === 'walk') return { x: e.x, y: e.y - 14, r: 15 };
  if (e.k === 'spike') return { x: e.x, y: e.y - 12, r: 16 };
  if (e.k === 'bird') return { x: e.x, y: e.y, r: 15 };
  if (e.k === 'ghost') return { x: e.x, y: e.y, r: 14 };
  if (e.k === 'lavab') return { x: e.x, y: e.y, r: 12 };
  return null;
}
function hmUpdate(dt) {
  const S = HM.S; if (!S) return; S.t += dt;
  const L = S.L, p = S.p;
  for (const T of S.texts) { T.t += dt; T.y -= 30 * dt; } S.texts = S.texts.filter(T => T.t < 1.2);
  for (const f of S.fx) { f.t += dt; f.x += (f.vx || 0) * dt; f.y += (f.vy || 0) * dt; f.vy = (f.vy || 0) + 1600 * dt; } S.fx = S.fx.filter(f => f.t < (f.k === 'coin' ? 0.45 : 0.9));
  for (const q of S.pops) q.t += dt; S.pops = S.pops.filter(q => q.t < 0.2);
  if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 2);
  if (S.phase !== 'play' || S.paused) { HM.jPress = HM.bPress = false; return; }
  S.time += dt;
  // Plattformen
  for (const e of L.ents) if (e.k === 'plat') { const ox = e.x, oy = e.y; if (e.ax) e.x = e.x0 + Math.sin(S.t * 1.1 + e.ph) * HM_T * 3; else e.y = e.y0 + Math.sin(S.t * 1.0 + e.ph) * HM_T * 2.5; e.dx = e.x - ox; e.dy = e.y - oy; }
  if (p.dead) {
    p.dead += dt; p.vy += HM_G * dt; p.y += p.vy * dt;
    if (p.dead > 1.4) { hmSpawn(S); }
    HM.jPress = HM.bPress = false; return;
  }
  // Eingabe
  const dir = (hmIn('r') ? 1 : 0) - (hmIn('l') ? 1 : 0);
  const spd = HM_RUN * (p.nectar > 0 ? 1.3 : 1), acc = p.ground ? 2600 : 1700;
  if (dir) { p.vx += dir * acc * dt; p.face = dir; if (Math.abs(p.vx) > spd) p.vx = Math.sign(p.vx) * spd; }
  else { const fr = (p.ground ? 2400 : 600) * dt; p.vx = Math.abs(p.vx) <= fr ? 0 : p.vx - Math.sign(p.vx) * fr; }
  if (HM.jPress) p.buf = 0.13; HM.jPress = false;
  if (p.buf > 0) p.buf -= dt; if (p.coyote > 0) p.coyote -= dt;
  if (p.buf > 0 && (p.ground || p.coyote > 0)) { p.vy = -HM_JV; p.ground = false; p.coyote = 0; p.buf = 0; p.jumps = 1; p.plat = null; sfx('hmjump'); }
  else if (p.buf > 0 && p.wings && p.jumps < 2 && !p.ground) { p.vy = -HM_JV * 0.88; p.jumps = 2; p.buf = 0; sfx('hmjump'); for (let i = 0; i < 8; i++) S.fx.push({ k: 'feather', x: p.x, y: p.y - 6, vx: rand(-120, 120), vy: rand(-40, 120), t: 0 }); }
  const holding = hmIn('j');
  const gMul = p.vy < 0 && !holding ? 2.4 : p.vy > 0 && p.wings && holding ? 0.35 : 1; // kurz tippen = kleiner Sprung · Flügel: gleiten
  p.vy = Math.min(p.vy + HM_G * gMul * dt, p.wings && holding ? 220 : 900);
  if (HM.bPress && p.bolt && S.bolts.length < 2) { S.bolts.push({ x: p.x + p.face * 14, y: p.y - 26, vx: p.face * 460, vy: 60, t: 0 }); p.throwT = 0.18; sfx('hmbolt'); }
  HM.bPress = false;
  if (p.throwT > 0) p.throwT -= dt; if (p.inv > 0) p.inv -= dt; if (p.nectar > 0) p.nectar -= dt;
  // Bewegung + Kollision
  if (p.plat) { p.x += p.plat.dx; p.y += p.plat.dy; }
  p.x += p.vx * dt; hmCollide(S, p, 'x');
  if (p.x < p.w / 2) p.x = p.w / 2;
  const wasG = p.ground, oy = p.y; p.ground = false; p.plat = null;
  p.y += p.vy * dt; hmCollide(S, p, 'y');
  // Bretter (nur von oben)
  if (p.vy >= 0) {
    const r = Math.floor(p.y / HM_T), c0 = Math.floor((p.x - p.w / 2) / HM_T), c1 = Math.floor((p.x + p.w / 2 - 0.01) / HM_T);
    for (let c = c0; c <= c1; c++) if (hmTile(L, c, r) === '-' && oy <= r * HM_T + 1 && p.y >= r * HM_T) { p.y = r * HM_T; p.vy = 0; p.ground = true; }
    for (const e of L.ents) if (e.k === 'plat' && Math.abs(p.x - e.x) < e.w / 2 + p.w / 2 - 4 && oy <= e.y - 8 + 2 + Math.max(0, e.dy) && p.y >= e.y - 8) { p.y = e.y - 8; p.vy = 0; p.ground = true; p.plat = e; }
  }
  if (p.ground) { p.jumps = 0; p.coyote = 0.1; } else if (wasG && p.vy >= 0) p.coyote = 0.1;
  // Gefahren: Stacheln, Lava, Abgrund
  { const c = Math.floor(p.x / HM_T), r = Math.floor((p.y - 4) / HM_T), ch = hmTile(L, c, r), ch2 = hmTile(L, c, Math.floor((p.y + 2) / HM_T));
    if (ch === '^' || ch2 === '^') hmHurt(S); if (ch === 'L' || ch2 === 'L') hmHurt(S, true); }
  if (p.y > HM_ROWS * HM_T + 60) { hmHurt(S, true); return; }
  // Federn
  for (const e of L.ents) if (e.k === 'spring') { if (e.press > 0) e.press -= dt; if (p.vy >= 0 && Math.abs(p.x - e.x) < 18 && p.y >= e.y - 24 && oy <= e.y - 14) { p.y = e.y - 24; p.vy = -HM_JV * 1.55; e.press = 0.2; p.jumps = 1; sfx('mgspring'); hmText(S, e.x, e.y - 50, 'BOING!', '#ffd34d'); } }
  // Gegner
  const camL = S.cam - 60, camR = S.cam + HM_VWW + 200;
  for (const e of L.ents) {
    if (e.dead) { e.dead += dt; continue; }
    if (e.x < camL - 200 || e.x > camR) continue;
    if (e.k === 'walk' || e.k === 'spike') {
      e.x += e.vx * dt; e.face = Math.sign(e.vx);
      const ahead = Math.floor((e.x + e.face * 14) / HM_T), row = Math.floor((e.y - 10) / HM_T), below = Math.floor((e.y + 4) / HM_T);
      if (hmSolid(hmTile(L, ahead, row)) || !hmSolid(hmTile(L, ahead, below)) && hmTile(L, ahead, below) !== '-') e.vx = -e.vx;
    } else if (e.k === 'bird') { const ox = e.x; e.x = e.x0 + Math.sin(S.t * 1.3 + e.ph) * 90; e.y = e.y0 + Math.sin(S.t * 2.6 + e.ph) * 22; e.vx = e.x - ox; }
    else if (e.k === 'ghost') { const tx = p.x, ty = p.y - 22, d = Math.hypot(tx - e.x, ty - e.y); if (d < 260 && Math.sign(tx - e.x) !== p.face) { e.x += (tx - e.x) / d * 55 * dt; e.y += (ty - e.y) / d * 55 * dt; } else e.y = e.y + Math.sin(S.t * 2 + e.ph) * 12 * dt; }
    else if (e.k === 'lavab') { e.t -= dt; if (e.t <= 0 && e.y >= e.y0) { e.vy = -820; e.t = 2.2; } e.vy += HM_G * 0.7 * dt; e.y = Math.min(e.y0, e.y + e.vy * dt); }
    const B = hmEntBox(e); if (!B) continue;
    const cx = p.x, cy = p.y - p.h / 2, d = Math.hypot(B.x - cx, B.y - cy);
    if (d < B.r + 15) {
      if (p.nectar > 0 && e.k !== 'lavab' && !e.inv) { hmKill(S, e, 'bolt'); continue; }
      const stompable = e.k === 'walk' || e.k === 'bird' || e.k === 'ghost' || e.stomp;
      const fly = e.k === 'bird' || e.k === 'harpy' || e.k === 'ghost'; // Flieger: etwas gnädiger und man federt höher ab
      if (stompable && p.vy > (fly ? -80 : 0) && p.y - (fly ? 14 : 10) < B.y) { hmKill(S, e, 'stomp'); p.vy = -HM_JV * (hmIn('j') ? (fly ? 1.02 : 0.85) : (fly ? 0.72 : 0.6)); p.jumps = 1; if (fly) { p.inv = Math.max(p.inv, 0.15); hmText(S, e.x, e.y - 62, 'HOPP!', '#bfefff'); } continue; }
      hmHurt(S);
    }
  }
  L.ents = L.ents.filter(e => !e.dead || e.dead < 1);
  // Blitze
  for (const b of S.bolts) {
    b.t += dt; b.vy += 1500 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    const c = Math.floor(b.x / HM_T), r = Math.floor(b.y / HM_T);
    if (hmSolid(hmTile(L, c, r))) { if (b.vy > 0 && hmSolid(hmTile(L, c, Math.floor((b.y - b.vy * dt) / HM_T))) === false) { b.y = r * HM_T - 1; b.vy = -380; } else b.t = 9; }
    for (const e of L.ents) { if (e.dead) continue; const B = hmEntBox(e); if (B && Math.hypot(B.x - b.x, B.y - b.y) < B.r + 8) { if (e.k !== 'lavab' && !e.inv) hmKill(S, e, 'bolt'); b.t = 9; break; } }
    if (L.boss && !L.boss.dead && Math.abs(b.x - L.boss.x) < 40 && Math.abs(b.y - (L.boss.y - 36)) < 40) { hmBossHit(S, 0.34); b.t = 9; }
  }
  S.bolts = S.bolts.filter(b => b.t < 1.6 && b.x > S.cam - 40 && b.x < S.cam + HM_VWW + 40);
  // Power-ups
  for (const q of S.pows) {
    q.t += dt; if (q.rise > 0) { const d = Math.min(q.rise, 60 * dt); q.rise -= d; q.y -= d; if (q.rise <= 0) { q.vx = (p.x < q.x ? -1 : 1) * 95; q.vy = -260; } continue; }
    // nach dem Aufsteigen: rutscht/hüpft vom Block herunter zum Spieler (immer erreichbar)
    q.vy = Math.min((q.vy || 0) + HM_G * 0.8 * dt, 700); q.x += q.vx * dt;
    { const c = Math.floor((q.x + Math.sign(q.vx) * 12) / HM_T), r = Math.floor((q.y) / HM_T); if (hmSolid(hmTile(L, c, r))) q.vx = -q.vx; }
    q.y += q.vy * dt;
    { const c = Math.floor(q.x / HM_T), r = Math.floor((q.y + 12) / HM_T), ch = hmTile(L, c, r);
      if (q.vy > 0 && (hmSolid(ch) || ch === '-')) { q.y = r * HM_T - 12; q.vy = q.k === 'nectar' ? -520 : 0; q.vx = (p.x < q.x ? -1 : 1) * 80; } /* am Boden: zum Spieler rutschen */ }
    if (q.y > HM_ROWS * HM_T + 40) { q.got = true; continue; }
    if (Math.abs(q.x - p.x) < 24 && Math.abs(q.y - (p.y - 20)) < 32) {
      q.got = true; sfx('hmpow'); S.shake = 0.2;
      if (q.k === 'laurel') { p.laurel = true; hmText(S, q.x, q.y - 20, 'Lorbeerkranz!', '#8aff8a', true); }
      else if (q.k === 'wings') { p.wings = true; hmText(S, q.x, q.y - 20, 'Flügelsandalen! Doppelsprung', '#a8e8ff', true); }
      else if (q.k === 'bolt') { p.bolt = true; hmText(S, q.x, q.y - 20, 'Blitz! ⚡ werfen', '#ffe050', true); }
      else { p.nectar = 7; hmText(S, q.x, q.y - 20, 'NEKTAR! Unverwundbar', '#ff9ae0', true); }
    }
  }
  S.pows = S.pows.filter(q => !q.got);
  // Münzen & Schriftrollen
  for (const c of L.coins) if (!c.got && Math.abs(c.x - p.x) < 22 && Math.abs(c.y - (p.y - 20)) < 30) { c.got = true; S.coins++; sfx('hmcoin'); }
  for (const s of L.scrolls) if (!s.got && Math.abs(s.x - p.x) < 24 && Math.abs(s.y - (p.y - 20)) < 32) { s.got = true; S.got[s.i] = 1; sfx('loot'); S.shake = 0.25; hmText(S, s.x, s.y - 30, `Schriftrolle ${S.got.filter(Boolean).length}/3!`, '#ffe0a0', true); for (let i = 0; i < 14; i++) S.fx.push({ k: 'dot', x: s.x, y: s.y, vx: rand(-220, 220), vy: rand(-320, 40), t: 0, col: '#ffd34d' }); }
  // Kontrollpunkt
  for (const C of L.check) if (!C.on && p.x > C.x - 10) { C.on = true; S.spawn = { x: C.x, y: C.y }; sfx('level'); hmText(S, C.x, C.y - 90, 'Kontrollpunkt!', '#8aff9a', true); }
  // Boss
  if (L.boss) hmBossUpdate(S, dt);
  // Ziel
  if (L.goalX && p.x >= L.goalX - 6 && !S.won) hmWin(S);
  // Kamera
  const want = clamp(p.x - HM_VWW * 0.4 + p.face * 24, 0, L.w * HM_T - HM_VWW);
  S.cam += (want - S.cam) * Math.min(1, dt * 6);
  if (L.boss && !L.boss.dead && p.x > L.arena[0]) S.cam = Math.max(S.cam, Math.min(L.arena[0] - 20, L.w * HM_T - HM_VWW));
  const wy = clamp(p.y - HM_VHH * 0.62, 0, HM_ROWS * HM_T - HM_VHH); S.camY = S.camY == null ? wy : S.camY + (wy - S.camY) * Math.min(1, dt * 4);
  // Begleiter
  if (save.petOn && typeof PETS !== 'undefined' && PETS[save.petOn]) { const P = S.pet, tx = p.x - p.face * 34, ty = p.y - 36; P.x += (tx - P.x) * Math.min(1, dt * 5); P.y += (ty - P.y) * Math.min(1, dt * 5); if (Math.abs(tx - P.x) > 4) P.face = tx > P.x ? 1 : -1; }
}
function hmBossHit(S, dmg) {
  const B = S.L.boss; if (B.inv > 0 || B.dead) return;
  B.hp -= dmg; B.inv = dmg >= 1 ? 1 : 0.25; S.shake = 0.4; sfx('hmstomp');
  if (dmg >= 1) hmText(S, B.x, B.y - 100, B.hp > 0 ? 'AUTSCH!' : 'BESIEGT!', '#ffd34d', true);
  if (B.hp <= 0.01) { B.dead = 0.001; S.coins += 20; hmText(S, B.x, B.y - 130, '+20 Münzen', '#ffd34d', true); const c = S.L.barrierC; for (let r = 0; r < HM_ROWS; r++) if (S.L.t[r][c] === 'X') S.L.t[r][c] = '.'; sfx('hmwin'); }
  else if (B.st !== 'charge') { B.st = 'walk'; B.t = 0.9; }
}
function hmBossUpdate(S, dt) {
  const B = S.L.boss, p = S.p, w = S.w;
  if (B.dead) { B.dead += dt; return; }
  if (p.x < S.L.arena[0] - 40) return;
  if (!B.awake) { B.awake = true; hmText(S, B.x, B.y - 120, HM_WORLDS[w].boss + '!', '#ff8a5a', true); sfx('alarm'); }
  if (B.inv > 0) B.inv -= dt;
  B.t -= dt; const rage = B.hp <= B.max / 2, sp = 1 + w * 0.15 + (rage ? 0.25 : 0);
  if (B.st === 'walk') {
    B.face = p.x < B.x ? -1 : 1; B.x += B.face * 60 * sp * dt;
    if (B.t <= 0) { if (w > 0 && Math.random() < 0.45) { B.st = 'jump'; B.vy = -900; B.y0 = B.y; } else { B.st = 'windup'; B.t = 0.7 / sp; } }
  } else if (B.st === 'windup') { if (B.t <= 0) { B.st = 'charge'; B.vx = B.face * 430 * sp; } }
  else if (B.st === 'charge') {
    B.x += B.vx * dt; if (Math.random() < 0.5) S.fx.push({ k: 'dot', x: B.x - B.face * 30, y: B.y - 4, vx: -B.face * rand(40, 120), vy: -rand(80, 200), t: 0, col: '#c8a878' });
    if (B.x < B.ax0 + 50 || B.x > B.ax1 - 30) { B.x = clamp(B.x, B.ax0 + 50, B.ax1 - 30); B.st = 'stun'; B.t = 1.3; S.shake = 0.5; sfx('hmbump'); }
  } else if (B.st === 'stun') { if (B.t <= 0) { B.st = 'walk'; B.t = rand(1.2, 2.2) / sp; } }
  else if (B.st === 'jump') {
    B.vy += HM_G * 0.9 * dt; B.y += B.vy * dt; B.x += B.face * 120 * dt; B.x = clamp(B.x, B.ax0 + 50, B.ax1 - 30);
    if (B.y >= B.y0) { B.y = B.y0; B.st = 'walk'; B.t = rand(1, 2) / sp; S.shake = 0.6; sfx('hmbump');
      for (const s of [-1, 1]) S.fx.push({ k: 'wave', x: B.x + s * 40, y: B.y, vx: s * 330, vy: 0, t: 0 }); }
  }
  // Schockwellen am Boden
  for (const f of S.fx) if (f.k === 'wave') { f.vy = 0; if (p.ground && Math.abs(f.x - p.x) < 20 && Math.abs(f.y - p.y) < 10) hmHurt(S); }
  // Spieler gegen Boss
  if (p.dead) return;
  const dx = p.x - B.x, dy = (p.y - 20) - (B.y - 40);
  if (Math.abs(dx) < 46 && Math.abs(dy) < 46) {
    if (p.vy > 0 && p.y < B.y - 44) { hmBossHit(S, 1); p.vy = -HM_JV * 0.95; p.jumps = 1; p.x += Math.sign(dx || 1) * 10; }
    else if (B.inv <= 0 || B.st === 'charge') hmHurt(S);
  }
}
function hmWin(S) {
  S.won = true; S.phase = 'won'; sfx('hmwin');
  const H = hmSave(), key = hmKey(S.w, S.l), prev = H.lv[key] || { done: 0, s: [0, 0, 0], best: 0 };
  const first = !prev.done, rw = { gold: 0, gems: 0, runes: 0, tok: 0, chest: -1, cosm: [], pet: null };
  rw.gold = Math.round(S.coins * (4 + S.w * 3) + 60 + S.w * 60);
  if (first) { rw.gems = 12 + S.w * 8 + S.l * 3 + (S.l === 3 ? 15 : 0); rw.chest = Math.min(3, S.w + (S.l === 3 ? 1 : 0)); }
  const newS = [0, 1, 2].filter(i => S.got[i] && !prev.s[i]); rw.runes = newS.length * (2 + S.w);
  const M = mgSave(); if (M.dayTok < MG_TOK_CAP) { rw.tok = Math.min(1 + (S.got.every(Boolean) ? 1 : 0), MG_TOK_CAP - M.dayTok); M.dayTok += rw.tok; }
  prev.done = 1; prev.s = [0, 1, 2].map(i => prev.s[i] || S.got[i]); prev.best = prev.best ? Math.min(prev.best, S.time) : S.time; H.lv[key] = prev;
  H.runs++; H.coins += S.coins; H.kills += S.kills; if (S.l === 3) H.bossW++;
  // Welt-Belohnungen (Kosmetik) und Begleiter
  const WR = ['hm_fluegelhut', 'hm_botentasche', 'hm_federwirbel', 'hm_muschelkrone', 'hm_elsternfluegel'];
  if (S.l === 3 && !save.cosm.includes(WR[S.w])) { save.cosm.push(WR[S.w]); rw.cosm.push(WR[S.w]); }
  if (hmAllStars() >= 36 && !save.pets.includes('botentaube')) { save.pets.push('botentaube'); rw.pet = 'botentaube'; }
  save.gold += rw.gold; save.gems += rw.gems; save.runes += rw.runes; save.slotCoins = (save.slotCoins || 0) + rw.tok; if (rw.chest >= 0) save.pending.push(rw.chest);
  if (typeof ST === 'function') { const st = ST(); st.mgRuns = (st.mgRuns || 0) + 1; st.goldEarned = (st.goldEarned || 0) + rw.gold; }
  persist(); updateMenu();
  S.rw = rw; S.first = first;
  setTimeout(() => hmCard(S), 1100);
}
function hmCard(S) {
  if (!HM.on || HM.S !== S) return;
  const rw = S.rw, next = S.l < 3 ? [S.w, S.l + 1] : S.w < HM_WORLDS.length - 1 ? [S.w + 1, 0] : null;
  const KN = { hm_fluegelhut: 'Flügelhut (Kopf)', hm_botentasche: 'Botentasche (Rücken)', hm_federwirbel: 'Federwirbel (Aura)' };
  const chips = [`{gold} +${fmt(rw.gold)}`, rw.gems ? `{gem} +${rw.gems}` : '', rw.runes ? `{rune} +${rw.runes}` : '', rw.tok ? `{lcoin} +${rw.tok}` : '', rw.chest >= 0 ? `{chest} Truhe` : ''].filter(Boolean).map(c => `<span class="chip">${c}</span>`).join('');
  const card = $('hmCard');
  card.innerHTML = rich(`<div class="mgCt">${S.l === 3 ? 'Boss besiegt!' : 'Brief zugestellt!'}</div>
    <div class="small center">${HM_WORLDS[S.w].name} · Level ${S.l + 1}</div>
    <div class="hmStars">${S.got.map(g => `<i class="${g ? 'on' : ''}">📜</i>`).join('')}</div>
    <div class="hmRow"><span>Zeit</span><b>${S.time.toFixed(1)} s</b></div><div class="hmRow"><span>Münzen</span><b>${S.coins}</b></div><div class="hmRow"><span>Stürze</span><b>${S.deaths}</b></div>
    <div class="mgGot">${chips}</div>
    ${rw.cosm.map(id => `<div class="mgRec">{star} Neu: ${KN[id] || id}</div>`).join('')}${rw.pet ? '<div class="mgRec">{star} Neuer Begleiter: Botentaube!</div>' : ''}
    ${S.first ? '' : '<div class="small center">Juwelen & Truhe gibt es nur beim ersten Mal – Runen für jede neue Schriftrolle.</div>'}
    <div class="btnrow">${next ? '<button class="btn gold" id="hmNext">▶ Weiter</button>' : ''}<button class="btn" id="hmAgain">↻ Nochmal</button><button class="btn red" id="hmBack">{camp} Zurück</button></div>`);
  card.classList.remove('hidden');
  if (next) $('hmNext').onclick = () => { sfx('click'); hmStart(next[0], next[1]); };
  $('hmAgain').onclick = () => { sfx('click'); hmStart(S.w, S.l); };
  $('hmBack').onclick = () => { sfx('click'); hmClose(); };
}
function hmPause() { const S = HM.S; if (S && S.phase === 'play') S.paused = !S.paused; }
function hmQuit() { const H = hmSave(); H.runs++; persist(); hmClose(); }
function hmClose() {
  if (!HM.on) return; HM.on = false; cancelAnimationFrame(HM.raf);
  removeEventListener('resize', HM.fit); removeEventListener('keydown', HM.kd); removeEventListener('keyup', HM.ku); document.removeEventListener('visibilitychange', HM.vis);
  HM.ov.remove(); HM.S = null; updateMenu(); if (curTab === 'minis') renderPage();
}

/* ---------- Zeichnen ---------- */
const HM_TH = [
  { sky: ['#6ab8f0', '#cdeaff'], far: '#9ad08a', near: '#6ab85a', top: '#5ab04a', top2: '#8ae06a', fill: '#a8703c', fill2: '#8a5a2e', brick: '#e8dcc0', brick2: '#c8b898', plank: '#c8965a' },
  { sky: ['#ff9ac8', '#ffe0a8'], far: '#ffd0e8', near: '#fff', top: '#ffffff', top2: '#e8c050', fill: '#eef0ff', fill2: '#d0d8f4', brick: '#d8e0ff', brick2: '#b0b8e8', plank: '#ffffff' },
  { sky: ['#1a0610', '#5a1a14'], far: '#3a1418', near: '#2a0e12', top: '#7a3a2a', top2: '#ff7a2a', fill: '#3a2a2e', fill2: '#2a1c20', brick: '#5a3a3a', brick2: '#3a2424', plank: '#6a4030' },
];
function hmBg(g, S) {
  const T = HM_TH[S.w], H = HM_ROWS * HM_T;
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, T.sky[0]); gr.addColorStop(1, T.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, HM_VW, H);
  if (S.w === 0) { // Sonne, Tempel, Hügel
    g.fillStyle = 'rgba(255,250,200,.9)'; g.beginPath(); g.arc(420 - S.cam * 0.02, 90, 34, 0, TAU); g.fill();
    for (let i = -1; i < 4; i++) { const x = ((i * 300 - S.cam * 0.2) % 1200 + 1200) % 1200 - 200; g.fillStyle = T.far; g.beginPath(); g.ellipse(x, H - 90, 220, 120, 0, Math.PI, TAU); g.fill();
      if (i % 2 === 0) { g.fillStyle = '#f4f0e8'; g.fillRect(x - 40, H - 250, 80, 8); for (let k = 0; k < 4; k++) g.fillRect(x - 36 + k * 22, H - 242, 7, 46); g.beginPath(); g.moveTo(x - 46, H - 250); g.lineTo(x, H - 276); g.lineTo(x + 46, H - 250); g.closePath(); g.fill(); } }
    for (let i = -1; i < 5; i++) { const x = ((i * 240 - S.cam * 0.45) % 1200 + 1200) % 1200 - 200; g.fillStyle = T.near; g.beginPath(); g.ellipse(x, H - 40, 160, 90, 0, Math.PI, TAU); g.fill(); }
  } else if (S.w === 1) {
    for (let i = 0; i < 9; i++) { const x = ((i * 170 - S.cam * (0.15 + (i % 3) * 0.12)) % 1400 + 1400) % 1400 - 200, y = 80 + (i * 67) % 380; g.fillStyle = `rgba(255,255,255,${0.5 + (i % 3) * 0.15})`; for (const [dx, dy, r] of [[0, 0, 30], [30, -10, 36], [62, 2, 28], [30, 12, 30]]) { g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); } }
  } else {
    for (let i = -1; i < 5; i++) { const x = ((i * 260 - S.cam * 0.25) % 1300 + 1300) % 1300 - 200; g.fillStyle = T.far; g.beginPath(); g.moveTo(x - 160, H); g.lineTo(x - 40, H - 330); g.lineTo(x + 20, H - 280); g.lineTo(x + 160, H); g.closePath(); g.fill(); }
    g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createLinearGradient(0, H - 160, 0, H); lg.addColorStop(0, 'rgba(255,80,20,0)'); lg.addColorStop(1, 'rgba(255,90,20,.35)'); g.fillStyle = lg; g.fillRect(0, H - 160, HM_VW, 160);
    for (let i = 0; i < 14; i++) { const x = (i * 97 + S.t * 20 * (i % 3 + 1)) % HM_VW, y = H - ((S.t * 40 * (1 + i % 4) + i * 70) % H); g.fillStyle = 'rgba(255,140,40,.6)'; g.beginPath(); g.arc(x, y, 1.6, 0, TAU); g.fill(); } g.restore();
  }
}
function hmDrawTiles(g, S) {
  const L = S.L, T = HM_TH[S.w], c0 = Math.max(0, Math.floor(S.cam / HM_T) - 1), c1 = Math.min(L.w - 1, c0 + Math.ceil(HM_VWW / HM_T) + 2);
  for (let r = 0; r < HM_ROWS; r++) for (let c = c0; c <= c1; c++) {
    const ch = L.t[r][c]; if (ch === '.') continue;
    let x = c * HM_T, y = r * HM_T; const pop = S.pops.find(q => q.c === c && q.r === r); if (pop) y -= Math.sin(pop.t / 0.2 * Math.PI) * 8;
    if (ch === '#') {
      g.fillStyle = T.fill; g.fillRect(x - 0.5, y - 0.5, HM_T + 1, HM_T + 1); g.fillStyle = T.fill2; if ((c + r) % 3 === 0) g.fillRect(x + 6, y + 14, 8, 6); if ((c * 7 + r) % 5 === 0) g.fillRect(x + 20, y + 24, 6, 5);
      if (!hmSolid(hmTile(L, c, r - 1)) || hmTile(L, c, r - 1) === 'X') { g.fillStyle = T.top; g.fillRect(x, y, HM_T, 9); g.fillStyle = T.top2; g.fillRect(x, y, HM_T, 3);
        if (S.w === 0) { g.fillStyle = T.top; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x + 4 + k * 12, y + 9); g.lineTo(x + 8 + k * 12, y + 14); g.lineTo(x + 12 + k * 12, y + 9); g.fill(); } }
        if (S.w === 2 && (c % 4 === 0)) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,110,30,${0.4 + Math.sin(S.t * 3 + c) * 0.2})`; g.fillRect(x + 8, y + 9, 3, 18); g.restore(); } }
    } else if (ch === '=' ) {
      g.fillStyle = T.brick; g.fillRect(x, y, HM_T, HM_T); g.strokeStyle = T.brick2; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, HM_T - 2, HM_T - 2); g.beginPath(); g.moveTo(x, y + HM_T / 2); g.lineTo(x + HM_T, y + HM_T / 2); g.moveTo(x + HM_T / 2, y); g.lineTo(x + HM_T / 2, y + HM_T / 2); g.moveTo(x + HM_T / 4, y + HM_T / 2); g.lineTo(x + HM_T / 4, y + HM_T); g.moveTo(x + HM_T * 0.75, y + HM_T / 2); g.lineTo(x + HM_T * 0.75, y + HM_T); g.stroke();
    } else if (ch === '?' || ch === '!' || ch === 'W' || ch === '*') {
      const gl = 0.85 + Math.sin(S.t * 4 + c) * 0.15; g.fillStyle = `rgb(${Math.round(240 * gl)},${Math.round(184 * gl)},48)`; g.fillRect(x + 1, y + 1, HM_T - 2, HM_T - 2); g.strokeStyle = '#7a4a10'; g.lineWidth = 2.4; g.strokeRect(x + 2, y + 2, HM_T - 4, HM_T - 4);
      g.fillStyle = '#7a4a10'; for (const [dx, dy] of [[5, 5], [HM_T - 7, 5], [5, HM_T - 7], [HM_T - 7, HM_T - 7]]) g.fillRect(x + dx, y + dy, 2.4, 2.4);
      // Lyra-Zeichen statt Fragezeichen
      g.strokeStyle = '#fff4c0'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x + 11, y + 26); g.quadraticCurveTo(x + 7, y + 12, x + 13, y + 9); g.moveTo(x + 25, y + 26); g.quadraticCurveTo(x + 29, y + 12, x + 23, y + 9); g.moveTo(x + 11, y + 26); g.lineTo(x + 25, y + 26); g.moveTo(x + 15, y + 12); g.lineTo(x + 15, y + 26); g.moveTo(x + 18, y + 11); g.lineTo(x + 18, y + 26); g.moveTo(x + 21, y + 12); g.lineTo(x + 21, y + 26); g.stroke();
    } else if (ch === 'U') { g.fillStyle = '#8a6a4a'; g.fillRect(x + 1, y + 1, HM_T - 2, HM_T - 2); g.strokeStyle = '#4a3420'; g.lineWidth = 2; g.strokeRect(x + 2, y + 2, HM_T - 4, HM_T - 4); }
    else if (ch === '-') { g.fillStyle = T.plank; g.fillRect(x, y, HM_T, 9); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1.4; g.strokeRect(x, y, HM_T, 9); if (S.w === 1) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 9, y + 6, 7, 0, TAU); g.arc(x + 27, y + 6, 7, 0, TAU); g.fill(); } }
    else if (ch === '^') { g.fillStyle = '#c8ccd4'; g.strokeStyle = '#3a3a44'; g.lineWidth = 1.4; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x + k * 12, y + HM_T); g.lineTo(x + 6 + k * 12, y + 14); g.lineTo(x + 12 + k * 12, y + HM_T); g.closePath(); g.fill(); g.stroke(); } }
    else if (ch === 'L') { const top = hmTile(L, c, r - 1) !== 'L'; g.fillStyle = '#e8400a'; g.fillRect(x, y + (top ? 8 : 0), HM_T, HM_T - (top ? 8 : 0)); if (top) { g.fillStyle = '#ffb03a'; g.beginPath(); g.moveTo(x, y + 10); for (let k = 0; k <= 6; k++) g.lineTo(x + k * 6, y + 8 + Math.sin(S.t * 5 + c + k) * 3); g.lineTo(x + HM_T, y + 14); g.lineTo(x, y + 14); g.fill(); } }
    else if (ch === 'X') { g.save(); g.globalAlpha = 0.6 + Math.sin(S.t * 6) * 0.2; g.fillStyle = '#ffd34d'; g.fillRect(x + 12, y, 12, HM_T); g.restore(); }
  }
}
function hmDrawCtl(g, S) {
  const y0 = HM_GY + HM_ROWS * HM_T;
  const bg = g.createLinearGradient(0, y0, 0, HM_VH); bg.addColorStop(0, '#2a1a10'); bg.addColorStop(1, '#120a06'); g.fillStyle = bg; g.fillRect(0, y0, HM_VW, HM_VH - y0);
  g.fillStyle = '#c9963e'; g.fillRect(0, y0, HM_VW, 3);
  const btn = (B, lab, on, col) => { g.save(); g.translate(B.x, B.y); g.fillStyle = on ? col : 'rgba(255,255,255,.08)'; g.beginPath(); g.arc(0, 0, B.r, 0, TAU); g.fill(); g.lineWidth = 4; g.strokeStyle = on ? '#fff3dc' : 'rgba(255,230,190,.45)'; g.stroke();
    g.fillStyle = '#fff3dc'; g.font = `900 ${B.r * 0.7}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(lab, 0, 2); g.restore(); };
  btn(HM_BTN.l, '◀', hmIn('l'), 'rgba(255,211,77,.45)'); btn(HM_BTN.r, '▶', hmIn('r'), 'rgba(255,211,77,.45)'); btn(HM_BTN.j, '⤒', hmIn('j'), 'rgba(120,220,120,.5)');
  if (S.p.bolt) btn(HM_BTN.b, '⚡', false, 'rgba(255,230,80,.5)');
  g.font = '800 13px system-ui, sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(255,230,190,.6)'; g.fillText('laufen', 145, 905); g.fillText('springen (halten = höher)', HM_BTN.j.x - 20, 928);
}
function hmDraw() {
  const S = HM.S, g = HM.g; if (!S) return; const L = S.L, p = S.p;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#120a06'; g.fillRect(0, 0, HM_VW, HM_VH);
  g.save(); g.translate(0, HM_GY); g.beginPath(); g.rect(0, 0, HM_VW, HM_ROWS * HM_T); g.clip();
  if (S.shake > 0) { const k = S.shake * 10; g.translate(rand(-k, k), rand(-k, k)); }
  g.scale(HM_Z, HM_Z); const cy = Math.round(S.camY || 0);
  g.save(); g.translate(0, -cy); hmBg(g, S); g.restore();
  g.save(); g.translate(-Math.round(S.cam), -cy);
  hmDrawTiles(g, S);
  // Kontrollpunkte & Ziel
  for (const C of L.check) { g.fillStyle = '#6a4a2a'; g.fillRect(C.x - 2, C.y - 80, 4, 80); g.fillStyle = C.on ? '#4ad04a' : '#c8c8c8'; g.beginPath(); g.moveTo(C.x + 2, C.y - 80); g.lineTo(C.x + 30, C.y - 70 + Math.sin(S.t * 5) * 3); g.lineTo(C.x + 2, C.y - 58); g.closePath(); g.fill(); g.strokeStyle = '#1a0e08'; g.lineWidth = 1.4; g.stroke(); }
  if (L.goalX) { const gx = L.goalX, gy = (HM_ROWS - 2) * HM_T;
    g.fillStyle = '#f4f0e8'; for (const s of [-1, 1]) { g.fillRect(gx + s * 40 - 8, gy - 150, 16, 150); g.strokeStyle = '#a89870'; g.lineWidth = 2; g.strokeRect(gx + s * 40 - 8, gy - 150, 16, 150); }
    g.fillRect(gx - 56, gy - 166, 112, 18); g.strokeRect(gx - 56, gy - 166, 112, 18);
    g.save(); g.translate(gx, gy - 196); g.fillStyle = '#e8b830'; g.fillRect(-2.5, 0, 5, 30); for (const s of [-1, 1]) { g.save(); g.scale(s, 1); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(3, 4); g.quadraticCurveTo(14, -8, 22, -4); g.quadraticCurveTo(14, 2, 3, 8); g.closePath(); g.fill(); g.strokeStyle = '#1a0e08'; g.lineWidth = 1.2; g.stroke(); g.restore(); }
    g.beginPath(); g.arc(0, -2, 5, 0, TAU); g.fillStyle = '#ffd34d'; g.fill(); g.stroke(); g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,230,140,${0.18 + Math.sin(S.t * 3) * 0.06})`; g.fillRect(gx - 32, gy - 148, 64, 148); g.restore();
    g.font = '900 14px system-ui'; g.textAlign = 'center'; g.fillStyle = '#5a3a10'; g.fillText('GRAUHALL', gx, gy - 152); }
  for (const c of L.coins) if (!c.got && c.x > S.cam - 30 && c.x < S.cam + HM_VWW + 30) { const sq = Math.abs(Math.cos(S.t * 3 + c.x * 0.05)); g.save(); g.translate(c.x, c.y); g.scale(sq * 0.8 + 0.2, 1); g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); g.strokeStyle = '#9a6a10'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#fff2b0'; g.fillRect(-1.5, -5, 3, 10); g.restore(); }
  for (const s of L.scrolls) if (s.x > S.cam - 30 && s.x < S.cam + HM_VWW + 30) hmDrawScroll(g, s.x, s.y, S.t, s.got);
  for (const q of S.pows) hmDrawPow(g, q.k, q.x, q.y, S.t);
  for (const e of L.ents) if (e.x > S.cam - 80 && e.x < S.cam + HM_VWW + 80) hmDrawEnt(g, e, S.w, S.t);
  if (L.boss) hmDrawBoss(g, L.boss, S.w, S.t);
  for (const b of S.bolts) { g.save(); g.translate(b.x, b.y); g.rotate(b.t * 14); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,230,80,.5)'; g.beginPath(); g.arc(0, 0, 12, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; hmDrawPow(g, 'bolt', 0, 0, 0); g.restore(); }
  if (save.petOn && typeof petDrawAt === 'function' && PETS[save.petOn]) try { petDrawAt(g, save.petOn, S.pet.x, S.pet.y, 1.1, S.pet.face, S.t, true); } catch (e) { }
  // Hermes
  if (!(p.inv > 0 && !p.dead && Math.floor(S.t * 16) % 2)) {
    g.save(); g.translate(p.x, p.y); if (p.dead) g.rotate(p.dead * 6);
    if (p.nectar > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `hsla(${(S.t * 400) % 360},90%,65%,.45)`; g.beginPath(); g.arc(0, -22, 28, 0, TAU); g.fill(); g.restore(); }
    const sq = p.ground ? 1 : 1.04; g.scale(1 / sq, sq);
    hmDrawHermes(g, p.face, S.t, { run: p.ground ? Math.min(1, Math.abs(p.vx) / HM_RUN) : 0, air: !p.ground, laurel: p.laurel, wings: p.wings, bolt: p.bolt, throwT: p.throwT });
    g.restore();
  }
  for (const f of S.fx) {
    const a = Math.max(0, 1 - f.t / 0.9);
    if (f.k === 'coin') { g.fillStyle = '#ffd34d'; g.beginPath(); g.ellipse(f.x, f.y, 4 + Math.abs(Math.cos(f.t * 20)) * 5, 9, 0, 0, TAU); g.fill(); }
    else if (f.k === 'brick') { g.fillStyle = HM_TH[S.w].brick; g.fillRect(f.x - 6, f.y - 6, 12, 12); }
    else if (f.k === 'feather') { g.globalAlpha = a; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(f.x, f.y, 5, 2, f.t * 6, 0, TAU); g.fill(); g.globalAlpha = 1; }
    else if (f.k === 'wave') { g.globalAlpha = a; g.strokeStyle = '#ffd34d'; g.lineWidth = 4; g.beginPath(); g.arc(f.x, f.y, 18, Math.PI, TAU); g.stroke(); g.globalAlpha = 1; }
    else { g.globalAlpha = a; g.fillStyle = f.col; g.beginPath(); g.arc(f.x, f.y, 3, 0, TAU); g.fill(); g.globalAlpha = 1; }
  }
  for (const T of S.texts) { g.globalAlpha = Math.min(1, (1.2 - T.t) / 0.4); g.font = `900 ${T.big ? 20 : 15}px system-ui, sans-serif`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#1a0e06'; g.strokeText(T.txt, T.x, T.y); g.fillStyle = T.col; g.fillText(T.txt, T.x, T.y); g.globalAlpha = 1; }
  g.restore();
  // Boss-Leiste
  g.setTransform(1, 0, 0, 1, 0, HM_GY);
  if (L.boss && L.boss.awake && !L.boss.dead) { const B = L.boss; g.fillStyle = 'rgba(10,6,3,.7)'; g.fillRect(90, 14, 360, 26); g.fillStyle = '#e8463a'; g.fillRect(94, 18, 352 * Math.max(0, B.hp / B.max), 18); g.font = '900 14px system-ui'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(HM_WORLDS[S.w].boss, HM_VW / 2, 32); }
  g.restore();
  // HUD
  g.fillStyle = '#1a0e08'; g.fillRect(0, 0, HM_VW, HM_GY); g.fillStyle = '#c9963e'; g.fillRect(0, HM_GY - 3, HM_VW, 3);
  g.textAlign = 'left'; g.font = '900 17px system-ui, sans-serif'; g.fillStyle = '#ffe0a0'; g.fillText(`${HM_WORLDS[S.w].name} · ${S.l + 1}`, 14, 30);
  g.font = '800 15px system-ui'; g.fillStyle = '#ffd34d'; g.fillText(`● ${S.coins}`, 14, 62); g.fillStyle = '#fff3dc'; g.fillText(`⏱ ${S.time.toFixed(0)} s`, 90, 62);
  for (let i = 0; i < 3; i++) hmDrawScroll(g, 210 + i * 30, 54, 0, !S.got[i]);
  const pw = []; if (p.laurel) pw.push('laurel'); if (p.wings) pw.push('wings'); if (p.bolt) pw.push('bolt'); if (p.nectar > 0) pw.push('nectar');
  pw.forEach((k, i) => { g.save(); g.translate(330 + i * 34, 52); g.scale(0.85, 0.85); hmDrawPow(g, k, 0, 0, S.t); g.restore(); });
  g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.arc(HM_VW - 40, 44, 26, 0, TAU); g.fill(); g.fillStyle = '#fff3dc'; g.fillRect(HM_VW - 49, 32, 6, 24); g.fillRect(HM_VW - 37, 32, 6, 24);
  hmDrawCtl(g, S);
  // Intro / Pause
  if (S.phase === 'intro' || S.paused) {
    g.fillStyle = 'rgba(10,6,3,.72)'; g.fillRect(30, 200, HM_VW - 60, 300); g.strokeStyle = '#c9963e'; g.lineWidth = 3; g.strokeRect(30, 200, HM_VW - 60, 300);
    g.textAlign = 'center'; g.font = '900 28px system-ui'; g.fillStyle = '#ffd34d';
    if (S.paused) { g.fillText('Pause', HM_VW / 2, 270); g.font = '700 17px system-ui'; g.fillStyle = '#fff3dc'; g.fillText('Tippen zum Weiterspielen', HM_VW / 2, 320);
      g.fillStyle = 'rgba(200,60,40,.85)'; g.fillRect(HM_VW / 2 - 150, 385, 300, 60); g.fillStyle = '#fff'; g.font = '900 20px system-ui'; g.fillText('Level verlassen', HM_VW / 2, 423); }
    else { g.fillText(`${HM_WORLDS[S.w].name} – Level ${S.l + 1}`, HM_VW / 2, 250); g.font = '700 16px system-ui'; g.fillStyle = '#fff3dc';
      const lines = S.l === 3 ? [`Am Ende wartet der ${HM_WORLDS[S.w].boss}!`, 'Spring ihm auf den Rücken – meide seinen Ansturm.', S.w ? 'Springt er, springst du über die Schockwelle.' : 'Rennt er gegen die Wand, ist er benommen.'] : ['Bring den Brief zum Tor von Grauhall!', 'Finde die 3 Schriftrollen 📜', 'Stoß goldene Blöcke von unten an.'];
      lines.forEach((t, i) => g.fillText(t, HM_VW / 2, 300 + i * 30));
      g.font = '900 20px system-ui'; g.fillStyle = `rgba(255,220,120,${0.7 + Math.sin(S.t * 4) * 0.3})`; g.fillText('Tippen zum Starten', HM_VW / 2, 470); }
  }
}
function hmLoop(now) {
  if (!HM.on) return;
  if (typeof tzSkip === 'function' && tzSkip(HM, now)) { HM.raf = requestAnimationFrame(hmLoop); return; }
  // 7.4.3: Auflösung passt sich schwachen Geräten an; bei wenigen Bildern/s in kleinen Schritten rechnen (keine Zeitlupe)
  if (HM.rsFor !== HM.ov) { HM.rsFor = HM.ov; let ls = NaN; try { ls = +localStorage.getItem('tz_hmrs'); } catch (e) { }
    const q = typeof GFX !== 'undefined' ? GFX.quality : 2; HM.rs = Math.min(q === 0 ? 1 : q === 1 ? 1.6 : 2, ls > 0 ? ls + 0.5 : 9); HM.ema = 16; HM.slowT = 0; HM.warm = 0; }
  const real = Math.min(0.1, Math.max(0, (now - HM.last) / 1000)); HM.last = now;
  const n = Math.max(1, Math.ceil(real / 0.0175)), dt = real / n;
  try { for (let i = 0; i < n; i++) hmUpdate(dt); hmDraw(); } catch (e) { console.error(e); }
  HM.warm++; HM.ema += (real * 1000 - HM.ema) * 0.1;
  if (HM.warm > 30 && HM.S && HM.S.phase === 'play' && !HM.S.paused && !document.hidden) {
    HM.slowT = HM.ema > 24 ? HM.slowT + real : Math.max(0, HM.slowT - real * 0.5);
    if (HM.slowT > 1.2 && HM.rs > 0.75) { HM.rs = Math.max(0.75, +(HM.rs - (HM.rs > 1.5 ? 0.5 : 0.25)).toFixed(2)); HM.slowT = 0; HM.ema = 16; HM.warm = 0; try { localStorage.setItem('tz_hmrs', HM.rs); } catch (e) { } }
  }
  HM.raf = requestAnimationFrame(hmLoop);
}
{ const _r = render; render = function () { if (HM.on) return; return _r.apply(this, arguments); }; }

/* ---------- Belohnungen: Kosmetik & Begleiter ---------- */
Object.assign(KSX, {
  hm_fluegelhut: { slot: 'head', anchor: true, rar: 3, name: 'Flügelhut', desc: 'Hermes’ Botenhut mit flatternden Flügeln – aus dem Botenlauf (Welt 1)',
    front(g, t) { const f = Math.sin(t * 9) * 0.25;
      g.beginPath(); g.ellipse(0, 3, 15, 3.4, -0.04, 0, TAU); fs(g, ksLin(g, 0, 7, '#e0a838', '#a87018'), OL);
      g.beginPath(); g.ellipse(0, 1, 8.6, 7, 0, Math.PI, TAU); fs(g, ksLin(g, -6, 2, '#e8b440', '#b07a1a'), OL);
      for (const s of [-1, 1]) { g.save(); g.translate(s * 7.4, -2); g.scale(s, 1); g.rotate(-0.35 + f);
        g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(5, -9, 13, -9); g.quadraticCurveTo(10, -5, 12.6, -3); g.quadraticCurveTo(7, -2, 10, 0.8); g.quadraticCurveTo(4, 1.6, 0, 1.4); g.closePath(); g.lineWidth = 1; fs(g, '#fff', OL); g.restore(); }
      g.fillStyle = 'rgba(255,255,255,.3)'; ell(g, -3, -3, 3, 1.2); } },
  hm_botentasche: { slot: 'back', rar: 3, name: 'Botentasche', desc: 'Prall mit Briefen gefüllt, ein Flügel am Riemen – aus dem Botenlauf (Welt 2)',
    back(g, t) { g.save(); g.translate(-14, 2); g.rotate(-0.1);
      g.save(); g.translate(-5, -8); g.rotate(-0.8 + Math.sin(t * 8) * 0.2); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-4, -10, -12, -12); g.quadraticCurveTo(-9, -6, -11, -4); g.quadraticCurveTo(-5, -3, -7, 0); g.closePath(); g.lineWidth = 1; fs(g, '#fff', OL); g.restore();
      rr(g, -7, -9, 14, 13, 3); fs(g, ksLin(g, -9, 4, '#b07038', '#7a4420'), OL);
      g.fillStyle = '#f4e8c8'; g.save(); g.rotate(-0.15); g.fillRect(-5, -12, 8, 5); g.restore(); g.fillStyle = '#fffbe8'; g.fillRect(0, -11.5, 6, 4);
      rr(g, -7.4, -9.6, 14.8, 5.6, 2.4); fs(g, '#8a5028', OL); g.fillStyle = '#e8b830'; circ(g, 0, -4.4, 1.3); g.restore(); } },
  hm_federwirbel: { slot: 'aura', rar: 4, name: 'Federwirbel', desc: 'Weiße Federn und goldene Funken wirbeln um dich – aus dem Botenlauf (Welt 3)',
    back(g, t) { this.ring(g, t, false); }, front(g, t) { this.ring(g, t, true); },
    ring(g, t, front) {
      for (let i = 0; i < 8; i++) { const a = t * 1.6 + i * TAU / 8, s = Math.sin(a); if ((s > 0) !== front) continue; const x = Math.cos(a) * 20, y = -14 + s * 5 + Math.sin(t * 2 + i) * 6;
        g.save(); g.translate(x, y); g.rotate(a + Math.sin(t * 3 + i)); g.beginPath(); g.ellipse(0, 0, 4.4, 1.6, 0, 0, TAU); g.fillStyle = i % 3 ? '#fff' : '#ffe8a0'; g.fill(); g.strokeStyle = 'rgba(120,100,60,.6)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(-4.4, 0); g.lineTo(4.4, 0); g.stroke(); g.restore();
        if (ksFx() && i % 2) ksGlow(g, x, y, 5, '#ffe080', 0.5); } } },
});
/* Begleiter: Botentaube (alle 36 Schriftrollen) */
function petDove(g, t, face, mv) {
  g.save(); g.scale(face || 1, 1); const fl = Math.sin(t * 16) * 0.6, O = '#2a2a3a';
  g.lineJoin = 'round'; g.lineWidth = 1.2; g.strokeStyle = O;
  g.save(); g.translate(-2, -1); g.rotate(-0.4 - fl * 0.6); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-6, -9, -13, -8); g.quadraticCurveTo(-9, -3, -11, 0); g.quadraticCurveTo(-5, 1, 0, 2); g.closePath(); g.fillStyle = '#e8ecf4'; g.fill(); g.stroke(); g.restore();
  g.beginPath(); g.moveTo(-9, 1); g.lineTo(-15, -1); g.lineTo(-14, 4); g.closePath(); g.fillStyle = '#d8dce8'; g.fill(); g.stroke();
  g.beginPath(); g.ellipse(0, 1, 8, 5.6, 0, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.stroke();
  g.beginPath(); g.arc(6, -4, 4, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = '#f0a030'; g.beginPath(); g.moveTo(9.6, -4.4); g.lineTo(13, -3.4); g.lineTo(9.6, -2.4); g.closePath(); g.fill();
  g.fillStyle = O; g.beginPath(); g.arc(7, -4.6, 0.9, 0, TAU); g.fill();
  g.fillStyle = '#f4e6c0'; g.fillRect(-2, 4, 6, 4); g.strokeRect(-2, 4, 6, 4); g.fillStyle = '#c0281e'; g.beginPath(); g.arc(1, 6, 1, 0, TAU); g.fill();
  g.save(); g.translate(1, 0); g.rotate(-0.2 + fl); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-5, -10, -12, -10); g.quadraticCurveTo(-8, -5, -10, -2); g.quadraticCurveTo(-4, -1, 0, 1); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.stroke(); g.restore();
  g.restore();
}
if (typeof PETS !== 'undefined') {
  PETS.botentaube = { name: 'Botentaube', rar: 4, fly: true, cs: 1.7, desc: 'Trägt deine Briefe – für alle 36 Schriftrollen in Hermes’ Botenlauf.', price: { gems: 1e15 }, draw: petDove, hmOnly: true };
  if (!PET_ORDER.includes('botentaube')) PET_ORDER.push('botentaube');
  const _pc = petCard;
  petCard = function (id) { const h = _pc.apply(this, arguments); if (id !== 'botentaube' || petOwned(id)) return h; return h.replace(/<button class="btn blue" data-buypet="botentaube"[\s\S]*?<\/button>/, '<span class="small dq petDq">{dice} Minispiel: alle 36 Schriftrollen im Botenlauf</span>'); };
}
/* Botenlauf-Kosmetik gibt es nicht aus Truhen */
{ const _rc = ksRollChestCosm; ksRollChestCosm = function () { const keep = {}; for (const id of Object.keys(KSX)) if (id.startsWith('hm_')) { keep[id] = KSX[id]; delete KSX[id]; } try { return _rc.apply(this, arguments); } finally { Object.assign(KSX, keep); } }; }

/* ---------- Minispiele-Menü: Spielauswahl oben + Botenlauf-Seite ---------- */
function hmPreview(c) {
  if (!c) return; const g = c.getContext('2d'), W_ = c.width, H_ = c.height, t = time;
  g.setTransform(1, 0, 0, 1, 0, 0); const sc = H_ / 200; g.scale(sc, sc); const w = W_ / sc;
  const gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, '#6ab8f0'); gr.addColorStop(1, '#cdeaff'); g.fillStyle = gr; g.fillRect(0, 0, w, 200);
  const off = (t * 90) % 36;
  g.fillStyle = '#9ad08a'; g.beginPath(); g.ellipse(w * 0.3 - (t * 20) % (w + 200) + w, 170, 120, 60, 0, Math.PI, TAU); g.fill();
  for (let i = -1; i < w / 36 + 1; i++) { const x = i * 36 - off; g.fillStyle = '#a8703c'; g.fillRect(x, 166, 36, 34); g.fillStyle = '#5ab04a'; g.fillRect(x, 166, 36, 8); }
  const bx = ((-(t * 90) % 360) + 360) % 360 + 120; g.fillStyle = '#f0b830'; g.fillRect(bx % (w + 40) - 20, 90, 30, 30); g.strokeStyle = '#7a4a10'; g.lineWidth = 2; g.strokeRect(bx % (w + 40) - 20, 90, 30, 30);
  const jp = (t * 1.3) % 1, jy = 166 - Math.sin(jp * Math.PI) * 60;
  g.save(); g.translate(w * 0.42, jy); g.scale(1.3, 1.3); hmDrawHermes(g, 1, t, { run: jp < 0.05 || jp > 0.95 ? 1 : 0, air: jp > 0.05 && jp < 0.95 }); g.restore();
  g.save(); g.translate(w * 0.78, 166); g.scale(1.2, 1.2); hmDrawEnt(g, { k: 'walk', x: 0, y: 0, face: -1 }, 0, t); g.restore();
  hmDrawScroll(g, w * 0.62, 60 + Math.sin(t * 2) * 6, t, false);
}
function hmRenderPage() {
  const H = hmSave();
  const worlds = HM_WORLDS.map((W, w) => {
    const lv = [0, 1, 2, 3].map(l => { const un = hmUnlocked(w, l), d = hmDone(w, l), st = hmStars(w, l);
      return `<button class="hmLv${d ? ' done' : ''}${un ? '' : ' lock'}" data-hw="${w}" data-hl="${l}" ${un ? '' : 'disabled'}><b>${l === 3 ? '{skull}' : l + 1}</b><span>${un ? (l === 3 ? W.boss : HM_LV[l]) : '{lock}'}</span><i>${[0, 1, 2].map(i => `<em class="${i < st ? 'on' : ''}">📜</em>`).join('')}</i></button>`; }).join('');
    const sum = [0, 1, 2, 3].reduce((a, l) => a + hmStars(w, l), 0);
    const KN = ['Flügelhut (Kopf)', 'Botentasche (Rücken)', 'Federwirbel (Aura)'], own = save.cosm.includes(['hm_fluegelhut', 'hm_botentasche', 'hm_federwirbel'][w]);
    return `<div class="hmWorld" style="--wc:${W.col}"><div class="hmWH"><b>Welt ${w + 1}: ${W.name}</b><span>${sum}/12 📜</span></div><div class="small">${W.sub}</div><div class="hmLvs">${lv}</div>
      <div class="hmWR small">{star} Boss besiegt: <b>${KN[w]}</b> ${own ? '{check}' : ''}</div></div>`;
  }).join('');
  return `<div class="mgHero hmHero">
      <div class="mgHeroTop"><b>Hermes’ Botenlauf</b><span class="small">Jump & Run: Bring die Götterbriefe nach Grauhall!</span></div>
      <canvas class="hmPrev" width="600" height="300"></canvas>
      <div class="mgStats"><div><b>${hmAllStars()}/36</b><span>📜 Rollen</span></div><div><b>${Object.values(H.lv).filter(x => x.done).length}/12</b><span>Level</span></div><div><b>${H.bossW}</b><span>Boss-Siege</span></div><div><b>${fmt(H.coins)}</b><span>Münzen</span></div></div>
      <div class="small center">Glücksmünzen heute: ${mgSave().dayTok} / ${MG_TOK_CAP}</div>
    </div>
    ${worlds}
    <div class="sec">{gold} Belohnungen</div>
    <div class="mgRw"><span class="chip">{gem} Juwelen + {chest} Truhe</span><span>beim ersten Abschluss jedes Levels</span></div>
    <div class="mgRw"><span class="chip">{rune} Runen</span><span>für jede neue Schriftrolle</span></div>
    <div class="mgRw"><span class="chip">{gold} Gold + {lcoin}</span><span>bei jedem Durchlauf (Münzen zählen!)</span></div>
    <div class="mgRw"><span class="chip">{star} Kosmetik</span><span>für jeden besiegten Welt-Boss</span></div>
    <div class="mgRw"><span class="chip">{star} Botentaube</span><span>Begleiter für alle 36 Schriftrollen</span></div>
    <div class="sec">{star} Power-ups</div>
    <div class="mgLeg">${[['laurel', 'Lorbeerkranz – fängt einen Treffer ab'], ['wings', 'Flügelsandalen – Doppelsprung & Gleiten'], ['bolt', 'Blitz – mit ⚡ werfen'], ['nectar', 'Nektar – kurz unverwundbar']].map(([k, txt]) => `<div class="mgLegI"><canvas class="hmPwC" width="120" height="70" data-k="${k}"></canvas><span>${txt}</span></div>`).join('')}</div>`;
}
{
  const _rm = renderMinis;
  renderMinis = function () {
    const sel = save.mgSel === 'hermes' ? 'hermes' : 'sprung';
    if (sel === 'sprung') _rm.apply(this, arguments);
    else { pageSet(rich('{dice} Minispiele'), rich(hmRenderPage())); }
    const pb = $('pageBody');
    const J = mgSave().sprung, nNew = !save.hmSeen;
    pb.insertAdjacentHTML('afterbegin', rich(`<div class="selHead">{dice} Minispiel wählen <span>(2 Spiele)</span></div><div class="bossSel mgSel">
      <button class="btn ${sel === 'sprung' ? 'gold' : ''} bsel" data-mgsel="sprung"><canvas class="mgSelC" data-k="sprung" width="80" height="80"></canvas><span><b>Schachtsprung</b><small>Rekord ${J.best}${sel !== 'sprung' ? ' · <u>antippen</u>' : ''}</small></span></button>
      <button class="btn ${sel === 'hermes' ? 'gold' : ''} bsel" data-mgsel="hermes"><canvas class="mgSelC" data-k="hermes" width="80" height="80"></canvas><span><b>Botenlauf${nNew ? ' <i class="bselNew">NEU</i>' : ''}</b><small>${hmAllStars()}/36 📜${sel !== 'hermes' ? ' · <u>antippen</u>' : ''}</small></span></button>
    </div>`));
    // alte „bald“-Liste unten passt nicht mehr
    pb.querySelectorAll('.mgSoonBanner, .bxPool').forEach(el => { const s = el.previousElementSibling; if (s && s.classList.contains('sec') && /Weitere Minispiele/.test(s.textContent)) s.remove(); el.remove(); });
    pb.querySelectorAll('[data-mgsel]').forEach(b => b.onclick = () => { save.mgSel = b.dataset.mgsel; if (save.mgSel === 'hermes') save.hmSeen = 1; persist(); sfx('click'); renderMinis(); });
    pb.querySelectorAll('canvas.mgSelC').forEach(c => { const g = c.getContext('2d'); g.clearRect(0, 0, 80, 80); g.save();
      if (c.dataset.k === 'hermes') { g.translate(40, 72); g.scale(1.45, 1.45); hmDrawHermes(g, 1, 0.3, {}); }
      else { g.translate(40, 70); try { mgPlat(g, { x: 0, y: 0, w: 60, type: 'normal', press: 0 }, 0); drawDwarf(g, 0, 0, 1, 1.05, outfitObj(), { t: 0, weapon: null }); } catch (e) { } }
      g.restore(); });
    if (sel === 'hermes') {
      pb.querySelectorAll('[data-hw]').forEach(b => b.onclick = () => { if (b.disabled) return; sfx('click'); hmOpen(+b.dataset.hw, +b.dataset.hl); });
      pb.querySelectorAll('canvas.hmPwC').forEach(c => { const g = c.getContext('2d'); g.clearRect(0, 0, 120, 70); g.save(); g.translate(60, 36); g.scale(1.5, 1.5); hmDrawPow(g, c.dataset.k, 0, 0, 0.4); g.restore(); });
      hmPreview(pb.querySelector('canvas.hmPrev'));
    }
    if (typeof fixIcons === 'function') fixIcons(pb);
  };
}
setInterval(() => { if (state === 'menu' && curTab === 'minis' && !HM.on && save.mgSel === 'hermes') hmPreview(document.querySelector('#pageBody canvas.hmPrev')); }, 50);
