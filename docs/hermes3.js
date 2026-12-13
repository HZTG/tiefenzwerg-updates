'use strict';
/* =====================================================================
   Tiefenzwerg 7.3 – Hermes' Botenlauf: der große Ausbau
   - Story „Der Bündnisbrief“: Hermes soll einen versiegelten Brief vom
     Olymp zu den Zwergen nach Grauhall bringen. Die diebische Elster
     Kleptra will das goldene Siegel und hetzt ihm Ungeheuer auf den Hals.
   - 2 neue Welten: Poseidons Küste (Wasser, Geysire, Möwen, Krabben)
     und die Götterschmiede (Förderbänder, Dampf, Sägezahnräder, Bronze).
   - 2 neue Bosse mit eigenem Kampf: Riesenkrabbe Karkinos & Elster Kleptra
   - neue Gegner: Hüpfer, Sturzvögel, Zahnradsägen, Dampf/Geysire
   - Kombo für Sprünge auf mehrere Gegner, Nachbilder, Deko & Tiere je Welt
   - Eilboten-Medaillen (Zeit), Belohnungs-Pfad, neue Kosmetik & Begleiter
   - Menü-Vorschau: Hermes läuft Parkour durch alle Welten
   ===================================================================== */
HM_WORLDS.push(
  { name: 'Poseidons Küste', sub: 'Strand, Wellen, Geysire & Krabben', col: '#3ac8e8', boss: 'Riesenkrabbe Karkinos', hp: 6 },
  { name: 'Götterschmiede', sub: 'Zahnräder, Dampf & Kleptras Nest', col: '#f0a040', boss: 'Elster Kleptra', hp: 7 });
const HM_NW = HM_WORLDS.length;
const HM_LVN = [
  ['Der erste Brief', 'Eilzustellung', 'Umweg', 'Boss'],
  ['Wolkentritt', 'Himmelsleiter', 'Sturmbö', 'Boss'],
  ['Schattenpost', 'Glutsteg', 'Irrlichtgasse', 'Boss'],
  ['Strandlauf', 'Gezeitenpfad', 'Möwenküste', 'Boss'],
  ['Zahnradhalle', 'Dampfkessel', 'Bronzefluss', 'Boss'],
];
HM_ART.push(
  { dirt: ['#f6e0a8', '#e6c88a', '#c8a464'], cap: ['#fff6d8', '#f2dca0', '#cfae70'], capLine: '#fffcec', stone: '#a88850', edge: '#b08c54', brick: ['#eef8f8', '#bcdcdf'], brickLine: '#6aa0a8', plank: ['#cfa066', '#8a6030'], sky: ['#2a8ae0', '#74c8f2', '#e0faff'], liq: ['#d8fbff', '#40c4e4', '#1a82b8', '#0a4a80'] },
  { dirt: ['#7e5c3a', '#5c4128', '#3a2818'], cap: ['#f6c866', '#c48c32', '#7a5418'], capLine: '#fff2b8', stone: '#2a1a10', edge: '#24160c', brick: ['#b0804e', '#6c4a2a'], brickLine: '#3a2410', plank: ['#8a6a4a', '#5a4028'], sky: ['#160c12', '#38200f', '#7a3c16'], liq: ['#fff3a8', '#ffc444', '#e08a10', '#8a4a08'] });
HM_PAR.push([0.08, 0.28, 0.55], [0.12, 0.32, 0.58]);

/* ---------- neue Level-Bausteine ----------
   j Hüpfer  H Sturzvogel  Y Zahnradsäge  Z Geysir/Dampf  < > Förderband */
Object.assign(HM_CH, {
  frogs: ['..............', '.....o..o.....', '..............', '..?.....!.....', '..............', '....j....j....', '##############', '##############'],
  crows: ['...............', '...H......H....', '...............', '...............', '....o.o.o......', '...............', '...............', '###############', '###############'],
  beach: ['..............', '......o.o.....', '..............', '....?..!......', '..............', '..........g...', '##############', '##############'],
  tide: ['................', '........S.......', '.......---......', '................', '...--.......--..', '................', '##LLLLLLLLLLLL##', '##LLLLLLLLLLLL##'],
  geysir: ['..............', '.....o........', '.....o........', '..........S...', '.........---..', '..............', '.....Z........', '##############'],
  crabs: ['................', '.........o......', '........###.....', '................', '..j.......####..', '..........####..', '################', '################'],
  gulls: ['...............', '.....H.....H...', '...............', '...............', '....?.....!....', '...............', '...........g...', '###############', '###############'],
  pier: ['................', '..o.o.o.o.o.o...', '................', '..-----..-----..', '................', '................', '##LLLLLLLLLLLL##', '##LLLLLLLLLLLL##'],
  belt1: ['................', '......o.o.o.....', '................', '...?......!.....', '................', '..........g.....', '##>>>>>>>>>>>>##', '################'],
  steam: ['..............', '.......S......', '......---.....', '..............', '..............', '..Z....Z....Z.', '##############', '##############'],
  saws: ['................', '.......o........', '................', '.....Y....Y.....', '................', '................', '################', '################'],
  forge: ['...............', '..........S....', '.........##....', '....<<<<.##....', '.........##.j..', '###LLL#########', '###LLL#########'],
  scouts: ['...............', '....H......H...', '...............', '...?...=!=.....', '...............', '...............', '.j.......j.....', '###############', '###############'],
  arena4: ['..........................', '..........................', '..........................', '....----..........----....', '..........................', '.............B............', '##########################', '##########################'],
});
HM_POOL[0].push('frogs'); HM_POOL[1].push('crows'); HM_POOL[2].push('crows', 'frogs');
HM_POOL.push(
  ['beach', 'tide', 'geysir', 'crabs', 'gulls', 'pier', 'lava1', 'pit2', 'wing', 'frogs', 'bricks', 'movers'],
  ['belt1', 'steam', 'saws', 'forge', 'scouts', 'movers', 'vert', 'lava2', 'spikes', 'wing', 'bricks', 'hedge']);

/* ---------- Level nachbearbeiten: neue Gegner, Förderbänder, Deko ---------- */
{
  const _b = hmBuild;
  hmBuild = function (w, l) { const L = _b(w, l); hxPost(L, w, l); return L; };
}
function hxPost(L, w, l) {
  const rng = hmRng(777 + w * 31 + l * 7), T = HM_T; L.belt = {}; L.decor = [];
  for (let r = 0; r < HM_ROWS; r++) for (let c = 0; c < L.w; c++) {
    const ch = L.t[r][c], x = c * T + T / 2, y = r * T + T / 2, foot = (r + 1) * T;
    if (ch === '<' || ch === '>') { L.t[r][c] = '#'; L.belt[r * L.w + c] = ch === '<' ? -1 : 1; continue; }
    if (!'jHYZ'.includes(ch)) continue; L.t[r][c] = '.';
    if (ch === 'j') L.ents.push({ k: 'hop', x, y: foot, vx: 0, vy: 0, face: -1, t: 0.6 + rng() * 1.2, stomp: 1 });
    else if (ch === 'H') L.ents.push({ k: 'harpy', x, y, x0: x, y0: y, face: -1, t: 1.5 + rng() * 2, ph: rng() * 6, stomp: 1 });
    else if (ch === 'Y') L.ents.push({ k: 'saw', x, y, x0: x, y0: y, ph: rng() * 6, inv: 1, rot: 0 });
    else if (ch === 'Z') L.ents.push({ k: 'vent', x, y: foot, t: rng() * 2.8, inv: 1 });
  }
  // Deko auf freien Oberflächen (nicht am Start, Ziel oder Kontrollpunkt)
  const busy = x => x < 4 * T || (L.goalX && Math.abs(x - L.goalX) < 4 * T) || L.check.some(C => Math.abs(C.x - x) < 2 * T) || (L.arena && x > L.arena[0] - T);
  for (let c = 1; c < L.w - 1; c++) for (let r = 4; r < HM_ROWS; r++) {
    if (L.t[r][c] !== '#' || L.t[r - 1][c] !== '.') continue;
    const x = c * T + T / 2; if (!busy(x) && !L.belt[r * L.w + c] && rng() < 0.2) L.decor.push({ x: x + (rng() - 0.5) * 12, y: r * T, k: Math.floor(rng() * 5), s: 0.8 + rng() * 0.45, f: rng() < 0.5 ? -1 : 1 });
    break;
  }
}
{ const _eb = hmEntBox; hmEntBox = function (e) { if (e.k === 'hop') return { x: e.x, y: e.y - 13, r: 14 }; if (e.k === 'harpy') return { x: e.x, y: e.y, r: 15 }; if (e.k === 'saw') return { x: e.x, y: e.y, r: 17 }; return _eb(e); }; }

/* ---------- Start: Bestzeit-Ziel, Story ---------- */
function hxPar(L) { return Math.round(L.w * HM_T / 185) + (L.lvl === 3 ? 22 : 3); }
{
  const _s = hmStart;
  hmStart = function (w, l) {
    _s.apply(this, arguments);
    const S = HM.S; S.par = hxPar(S.L); S.eproj = []; S.trail = []; S.combo = 0;
    const H = hmSave(); H.story = H.story || {};
    if (l === 0 && (!H.story[w] || HM.forceStory === w)) hxStory(S, HM_STORY[w], () => { H.story[w] = 1; persist(); }, 'intro');
    HM.forceStory = null;
  };
}

/* ---------- Spiel-Logik der neuen Sachen ---------- */
{
  const _u = hmUpdate;
  hmUpdate = function (dt) {
    const S = HM.S;
    _u.apply(this, arguments);
    if (!S || S !== HM.S || S.phase !== 'play' || S.paused) return;
    hxUpdate(S, dt);
  };
}
function hxUpdate(S, dt) {
  const L = S.L, p = S.p, T = HM_T;
  S.eproj = S.eproj || []; S.trail = S.trail || [];
  // Nachbild bei Nektar oder Höchsttempo
  if ((S.trT = (S.trT || 0) - dt) <= 0) { S.trT = 0.05; if (!p.dead && (p.nectar > 0 || Math.abs(p.vx) >= HM_RUN * 0.98)) S.trail.push({ x: p.x, y: p.y, f: p.face, air: !p.ground, t: 0 }); }
  for (const a of S.trail) a.t += dt; S.trail = S.trail.filter(a => a.t < 0.3);
  if (p.ground) S.combo = 0;
  // Förderbänder
  if (p.ground && !p.dead) { const d = L.belt[Math.floor((p.y + 2) / T) * L.w + Math.floor(p.x / T)]; if (d) { const ov = p.vx; p.vx = d; p.x += d * 100 * dt; hmCollide(S, p, 'x'); p.vx = ov; } }
  const camL = S.cam - 260, camR = S.cam + HM_VWW + 200;
  for (const e of L.ents) {
    if (e.dead || e.x < camL || e.x > camR) continue;
    if (e.k === 'hop') {
      if (!e.air) { e.t -= dt; e.face = p.x < e.x ? -1 : 1; if (e.t <= 0) { e.air = 1; e.vy = -rand(520, 640); e.vx = e.face * rand(90, 130); } }
      else {
        e.vy += HM_G * 0.8 * dt; e.x += e.vx * dt;
        if (hmSolid(hmTile(L, Math.floor((e.x + Math.sign(e.vx) * 12) / T), Math.floor((e.y - 10) / T)))) { e.x -= e.vx * dt; e.vx = -e.vx * 0.5; }
        const ny = e.y + e.vy * dt, r = Math.floor(ny / T), ch = hmTile(L, Math.floor(e.x / T), r);
        if (e.vy > 0 && (hmSolid(ch) || ch === '-') && e.y <= r * T + 2) { e.y = r * T; e.vy = 0; e.vx = 0; e.air = 0; e.t = rand(0.9, 1.6); }
        else if (e.vy < 0 && hmSolid(hmTile(L, Math.floor(e.x / T), Math.floor((ny - 26) / T)))) e.vy = 0;
        else e.y = ny;
        if (e.y > HM_ROWS * T + 60) e.dead = 1;
      }
    } else if (e.k === 'harpy') {
      e.face = p.x < e.x ? -1 : 1; if (!(e.dv >= 0)) e.x = clamp(e.x + clamp(p.x - e.x, -1, 1) * 80 * dt, e.x0 - 200, e.x0 + 200);
      // 7.4.4: stößt ab und zu im Bogen herab – dann kann man ihr auf den Kopf springen
      if (e.dv === undefined) { e.dv = -1; e.dc = 1.2 + e.ph * 0.3; }
      if (e.dv < 0) { e.dc -= dt; if (e.dc <= 0 && !p.dead && Math.abs(p.x - e.x) < 170) { e.dv = 0; e.dd = clamp(p.y - 80 - e.y0, 0, 240); } }
      else { e.dv += dt / 1.9; if (e.dv >= 1) { e.dv = -1; e.dc = rand(2.2, 3.6); } }
      e.y = e.y0 + Math.sin(S.t * 2.2 + e.ph) * 14 + (e.dv >= 0 ? e.dd * Math.sin(Math.PI * Math.min(1, e.dv * 1.25)) : 0);
      e.vx = e.face; e.drop = Math.max(0, (e.drop || 0) - dt); e.t -= dt;
      if (e.t <= 0 && e.dv < 0 && Math.abs(p.x - e.x) < 110 && p.y > e.y + 30) { e.t = 2.6; e.drop = 0.35; S.eproj.push({ k: 'drop', x: e.x, y: e.y + 12, vx: (p.x - e.x) * 0.4, vy: 40, t: 0, w: S.w }); }
    } else if (e.k === 'saw') { e.y = e.y0 + Math.sin(S.t * 1.6 + e.ph) * T * 2.2; e.rot = (e.rot || 0) + dt * 9; }
    else if (e.k === 'vent') {
      e.t += dt; const ph = e.t % 2.8; e.warn = ph > 1.3 && ph <= 1.8; e.on = ph > 1.8;
      if (e.on && !p.dead && Math.abs(p.x - e.x) < 18 && p.y > e.y - 130 && p.y - p.h < e.y) {
        if (S.w === 3) { if (p.vy > -560) { p.vy = -HM_JV * 1.4; p.ground = false; p.jumps = 1; if (!e.boing || S.t - e.boing > 0.5) { e.boing = S.t; sfx('mgspring'); hmText(S, e.x, e.y - 140, 'FONTÄNE!', '#bff4ff'); } } }
        else hmHurt(S);
      }
    }
  }
  // Geschosse (Steine, Blasen, Federn)
  for (const q of S.eproj) {
    q.t += dt;
    if (q.k === 'drop') q.vy += 900 * dt; else if (q.k === 'bubble') { q.vy -= 120 * dt; q.vx *= 0.99; }
    q.x += q.vx * dt; q.y += q.vy * dt;
    if (q.k !== 'bubble' && hmSolid(hmTile(L, Math.floor(q.x / T), Math.floor(q.y / T)))) { q.t = 99; for (let i = 0; i < 5; i++) S.fx.push({ k: 'dot', x: q.x, y: q.y, vx: rand(-120, 120), vy: rand(-200, -40), t: 0, col: q.k === 'feather' ? '#3a4a6a' : '#c8b08a' }); }
    if (!p.dead && Math.hypot(q.x - p.x, q.y - (p.y - 22)) < (q.k === 'bubble' ? 24 : 16)) {
      if (q.k === 'bubble' && p.vy > 0 && q.y > p.y - 6) { q.t = 99; p.vy = -HM_JV * 0.8; sfx('mgpop'); hmText(S, q.x, q.y - 20, 'Blubb!', '#bff4ff'); }
      else { q.t = 99; hmHurt(S); }
    }
  }
  S.eproj = S.eproj.filter(q => q.t < (q.k === 'bubble' ? 3.2 : 4) && q.y < HM_ROWS * T + 40);
  // Spritzer beim Sturz ins Wasser
  if (p.dead && !S.splash && S.w === 3 && hmTile(L, Math.floor(p.x / T), Math.floor((p.y + 4) / T)) === 'L') { S.splash = 1; hmText(S, p.x, p.y - 40, 'PLATSCH!', '#bff4ff', true); for (let i = 0; i < 14; i++) S.fx.push({ k: 'dot', x: p.x, y: p.y, vx: rand(-160, 160), vy: rand(-420, -120), t: 0, col: '#bff4ff' }); }
  if (!p.dead) S.splash = 0;
}
/* Kombo: mehrere Gegner ohne Landung */
{
  const _k = hmKill;
  hmKill = function (S, e, how) {
    const was = e.dead; _k.apply(this, arguments); if (was) return;
    if (how === 'stomp') { S.combo = (S.combo || 0) + 1; if (S.combo >= 2) { S.coins += S.combo; hmText(S, e.x, e.y - 66, `KOMBO ×${S.combo}  +${S.combo}`, '#ff9ae0', true); sfx('hmcoin'); } }
    for (let i = 0; i < 6; i++) S.fx.push({ k: 'star', x: e.x, y: e.y - 16, vx: rand(-200, 200), vy: rand(-320, -80), t: 0 });
  };
}

/* ---------- Bosse der neuen Welten ---------- */
{
  const _bu = hmBossUpdate;
  hmBossUpdate = function (S, dt) { if (S.w < 3) return _bu.apply(this, arguments); return S.w === 3 ? hxCrabUpd(S, dt) : hxMagUpd(S, dt); };
  const _bd = hmDrawBoss;
  hmDrawBoss = function (g, B, w, t) { if (w < 3) return _bd.apply(this, arguments); return w === 3 ? hxDrawCrab(g, B, t) : hxDrawMagpie(g, B, t); };
}
function hxWake(S, B) { if (B.awake) return; B.awake = true; hmText(S, B.x, B.y - 140, HM_WORLDS[S.w].boss + '!', '#ff8a5a', true); sfx('alarm'); S.shake = 0.4; }
function hxWaves(S) { const p = S.p; for (const f of S.fx) if (f.k === 'wave') { f.vy = 0; if (p.ground && Math.abs(f.x - p.x) < 20 && Math.abs(f.y - p.y) < 10) hmHurt(S); } }
function hxCrabUpd(S, dt) {
  const B = S.L.boss, p = S.p;
  if (B.dead) { B.dead += dt; return; }
  if (p.x < S.L.arena[0] - 40 && !B.awake) return;
  hxWake(S, B); if (B.inv > 0) B.inv -= dt;
  B.t -= dt; const rage = B.hp <= B.max / 2, sp = rage ? 1.3 : 1;
  if (B.st === 'walk') {
    B.face = p.x < B.x ? -1 : 1; B.x += B.face * 85 * sp * dt;
    if (B.t <= 0) { const r = Math.random(); if (r < 0.4) { B.st = 'windup'; B.t = 0.65 / sp; } else if (r < 0.75) { B.st = 'bubble'; B.t = 1.1; B.shot = 0; } else { B.st = 'jump'; B.vy = -860; B.y0 = B.y; } }
  } else if (B.st === 'windup') { if (B.t <= 0) { B.st = 'charge'; B.vx = B.face * 500 * sp; sfx('hmbump'); } }
  else if (B.st === 'charge') {
    B.x += B.vx * dt; if (Math.random() < 0.6) S.fx.push({ k: 'dot', x: B.x - B.face * 30, y: B.y - 4, vx: -B.face * rand(40, 120), vy: -rand(80, 200), t: 0, col: '#f2dca0' });
    if (B.x < B.ax0 + 60 || B.x > B.ax1 - 40) { B.x = clamp(B.x, B.ax0 + 60, B.ax1 - 40); B.st = 'stun'; B.t = 1.5; S.shake = 0.5; sfx('hmbump'); hmText(S, B.x, B.y - 110, 'Benommen!', '#ffd34d'); }
  } else if (B.st === 'stun') { if (B.t <= 0) { B.st = 'walk'; B.t = rand(1.2, 2) / sp; } }
  else if (B.st === 'bubble') {
    B.face = p.x < B.x ? -1 : 1;
    if (B.t < 1 - B.shot * 0.26 && B.shot < (rage ? 5 : 3)) { B.shot++; sfx('mgpop'); S.eproj.push({ k: 'bubble', x: B.x + B.face * 46, y: B.y - 54, vx: B.face * rand(120, 240), vy: -rand(40, 160), t: 0 }); }
    if (B.t <= -0.2) { B.st = 'walk'; B.t = rand(1, 1.8) / sp; }
  } else if (B.st === 'jump') {
    B.vy += HM_G * 0.9 * dt; B.y += B.vy * dt; B.x += B.face * 130 * dt;
    if (B.y >= B.y0) { B.y = B.y0; B.st = 'walk'; B.t = rand(1, 1.8) / sp; S.shake = 0.6; sfx('hmbump'); for (const s of [-1, 1]) S.fx.push({ k: 'wave', x: B.x + s * 46, y: B.y, vx: s * 340, vy: 0, t: 0 }); }
  }
  B.x = clamp(B.x, B.ax0 + 60, B.ax1 - 40);
  hxWaves(S);
  if (p.dead) return;
  const dx = p.x - B.x, dy = (p.y - 20) - (B.y - 34);
  if (Math.abs(dx) < 54 && Math.abs(dy) < 40) {
    if (p.vy > 0 && p.y < B.y - 44 && B.st !== 'windup') { hmBossHit(S, 1); p.vy = -HM_JV * 0.95; p.jumps = 1; p.x += Math.sign(dx || 1) * 12; }
    else if (B.st === 'windup' && p.vy > 0 && p.y < B.y - 44) { hmHurt(S); p.vy = -HM_JV * 0.7; hmText(S, p.x, p.y - 60, 'Scheren hoch!', '#ff8a5a'); }
    else if (B.inv <= 0 || B.st === 'charge') hmHurt(S);
  }
}
function hxMagUpd(S, dt) {
  const B = S.L.boss, p = S.p; B.fly = true; if (B.gy == null) B.gy = B.y;
  if (B.dead) { B.dead += dt; B.y = Math.min(B.gy, B.y + 200 * dt); return; }
  if (p.x < S.L.arena[0] - 40 && !B.awake) return;
  hxWake(S, B); if (B.inv > 0) B.inv -= dt;
  B.t -= dt; const rage = B.hp <= B.max / 2, sp = rage ? 1.25 : 1;
  if (B.st === 'walk') {
    const tx = clamp(p.x + Math.sin(S.t * 0.8) * 130, B.ax0 + 80, B.ax1 - 60), ty = B.gy - 200 + Math.sin(S.t * 2.4) * 14;
    B.x += (tx - B.x) * Math.min(1, dt * 1.6); B.y += (ty - B.y) * Math.min(1, dt * 3); B.face = p.x < B.x ? -1 : 1;
    if (B.t <= 0 && B.y < B.gy - 150) { if (Math.random() < 0.55) { B.st = 'windup'; B.t = 0.7 / sp; sfx('alarm'); } else { B.st = 'feathers'; B.t = 1.3; B.shot = 0; } }
  } else if (B.st === 'windup') { B.face = p.x < B.x ? -1 : 1; if (B.t <= 0) { B.st = 'swoop'; B.u = 0; B.sx = B.x; B.sy = B.y; B.tx = clamp(p.x, B.ax0 + 70, B.ax1 - 50); } }
  else if (B.st === 'swoop') {
    B.u += dt / (0.85 / sp); const u = Math.min(1, B.u);
    B.x = B.sx + (B.tx - B.sx) * u; B.y = B.sy + (B.gy - B.sy) * Math.sin(u * Math.PI / 2);
    if (B.u >= 1) { B.y = B.gy; B.st = 'stun'; B.t = rage ? 1.4 : 1.8; S.shake = 0.5; sfx('hmbump'); hmText(S, B.x, B.y - 110, 'Schnabel steckt fest!', '#ffd34d');
      for (let i = 0; i < 10; i++) S.fx.push({ k: 'dot', x: B.x + rand(-30, 30), y: B.y - 2, vx: rand(-160, 160), vy: -rand(80, 260), t: 0, col: '#c8a878' }); }
  } else if (B.st === 'stun') { if (B.t <= 0) { B.st = 'walk'; B.t = rand(1.3, 2.1) / sp; } }
  else if (B.st === 'feathers') {
    B.face = p.x < B.x ? -1 : 1;
    if (B.t < 1.1 - B.shot * 0.24 && B.shot < (rage ? 5 : 3)) { B.shot++; const a = Math.atan2(p.y - 22 - (B.y - 40), p.x - B.x) + (B.shot - 2) * 0.12; S.eproj.push({ k: 'feather', x: B.x, y: B.y - 40, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, t: 0 }); sfx('hmbolt'); }
    if (B.t <= 0) { B.st = 'walk'; B.t = rand(1.2, 2) / sp; }
  }
  if (p.dead) return;
  const dx = p.x - B.x, dy = (p.y - 20) - (B.y - 32);
  if (Math.abs(dx) < 48 && Math.abs(dy) < 40) {
    if (B.st === 'stun' && p.vy > 0 && p.y < B.y - 40) { hmBossHit(S, 1); p.vy = -HM_JV * 0.95; p.jumps = 1; B.st = 'walk'; B.t = 1.4; for (let i = 0; i < 6; i++) S.fx.push({ k: 'coin', x: B.x, y: B.y - 40, vy: -rand(300, 520), vx: rand(-160, 160), t: 0 }); S.coins += 3; }
    else if (B.inv <= 0 || B.st === 'swoop') hmHurt(S);
  }
}
function hxIntroLines(S) {
  if (S.l !== 3) return S.w >= 3 ? ['Bring den Brief zum Tor von Grauhall!', 'Finde die 3 Schriftrollen.', S.w === 3 ? 'Geysire schießen dich in die Höhe!' : 'Achtung: Dampf, Sägen & Förderbänder!'] : null;
  if (S.w === 3) return ['Spring Karkinos auf den Panzer!', 'Nicht wenn sie die Scheren hebt.', 'Auf Blasen kannst du abprallen.'];
  if (S.w === 4) return ['Kleptra stürzt sich auf dich herab –', 'weich aus! Steckt ihr Schnabel fest,', 'spring ihr auf den Rücken.'];
  return null;
}

/* ---------- Zeichnen: Krabbe ---------- */
function hxDrawCrab(g, B, t) {
  g.save(); g.translate(B.x, B.y); g.lineJoin = 'round'; g.lineCap = 'round';
  if (B.inv > 0 && Math.floor(t * 20) % 2) g.globalAlpha = 0.5;
  if (B.dead) { g.globalAlpha = Math.max(0, 1 - B.dead / 1.5); g.rotate(B.dead * 0.6); }
  const O = HO, mv = B.st === 'walk' || B.st === 'charge' ? 1 : 0, sp = B.st === 'charge' ? 26 : 12, bob = Math.abs(Math.sin(t * sp)) * 2 * mv;
  const shk = B.st === 'windup' ? Math.sin(t * 50) * 1.5 : 0; g.translate(shk, -bob);
  // Beine
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const a = Math.sin(t * sp + i * 1.4 + (s > 0 ? 1 : 0)) * 0.35 * mv, kx = s * (34 + i * 9), ky = -34 + i * 2;
    g.save(); g.translate(s * (18 + i * 7), -22); g.rotate(a * s);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(kx - s * (18 + i * 7) - s * 6, ky + 4); g.lineTo(kx - s * (18 + i * 7) + s * 6, 22 + bob); g.lineWidth = 7; g.strokeStyle = O; g.stroke(); g.lineWidth = 4.4; g.strokeStyle = i % 2 ? '#c83a24' : '#e0502e'; g.stroke(); g.restore();
  }
  // Panzer
  g.beginPath(); g.ellipse(0, -36, 50, 27, 0, Math.PI, TAU); g.quadraticCurveTo(46, -18, 30, -14); g.lineTo(-30, -14); g.quadraticCurveTo(-46, -18, -50, -36); g.closePath();
  g.fillStyle = hmLin(g, 0, -64, 0, -14, ['#ff9a6a', '#e8583a', '#a82a1a']); g.fill(); g.lineWidth = 2.6; g.strokeStyle = O; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(-12, -52, 18, 6, -0.2, 0, TAU); g.fill();
  g.fillStyle = '#b83a22'; for (const [x, y, r] of [[18, -44, 4], [28, -34, 3], [-24, -40, 3.4], [4, -30, 2.6]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  g.fillStyle = '#e8e0d0'; for (const [x, y] of [[34, -46], [38, -40]]) { g.beginPath(); g.moveTo(x - 4, y + 3); g.lineTo(x, y - 4); g.lineTo(x + 4, y + 3); g.closePath(); g.fill(); g.lineWidth = 1; g.strokeStyle = O; g.stroke(); }
  // Augen auf Stielen
  const look = B.face || -1;
  for (const s of [-1, 1]) { const ex = s * 11 + look * 2, ey = -76 + Math.sin(t * 3 + s) * 2;
    g.lineWidth = 5; g.strokeStyle = O; g.beginPath(); g.moveTo(s * 9, -58); g.lineTo(ex, ey); g.stroke(); g.lineWidth = 3; g.strokeStyle = '#e0502e'; g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey, 6.4, 0, TAU); g.fill(); g.lineWidth = 1.6; g.strokeStyle = O; g.stroke();
    g.fillStyle = B.st === 'windup' || B.st === 'charge' ? '#c0180a' : '#1a0a0a'; g.beginPath(); g.arc(ex + look * 2, ey + 1, 3, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + look * 2 + 1, ey - 0.6, 1, 0, TAU); g.fill();
    if (B.st === 'windup') { g.strokeStyle = O; g.lineWidth = 2; g.beginPath(); g.moveTo(ex - 6, ey - 9 - s * 2); g.lineTo(ex + 6, ey - 9 + s * 2); g.stroke(); } }
  g.strokeStyle = O; g.lineWidth = 2; g.beginPath(); g.arc(0, -28, 6, 0.2, Math.PI - 0.2); g.stroke();
  // Scheren
  const raise = B.st === 'windup' ? -34 : B.st === 'bubble' ? -10 : 0, snap = B.st === 'windup' || B.st === 'charge' ? Math.abs(Math.sin(t * 18)) : 0.3 + Math.sin(t * 3) * 0.1;
  for (const s of [-1, 1]) {
    const cx = s * 66, cy = -46 + raise + Math.sin(t * 4 + s) * 2;
    g.lineWidth = 9; g.strokeStyle = O; g.beginPath(); g.moveTo(s * 40, -30); g.quadraticCurveTo(s * 58, -26, cx - s * 6, cy + 10); g.stroke(); g.lineWidth = 6; g.strokeStyle = '#e0502e'; g.stroke();
    g.save(); g.translate(cx, cy); g.scale(s, 1); g.rotate(-0.3);
    g.beginPath(); g.ellipse(0, 0, 18, 13, 0, 0, TAU); g.fillStyle = hmLin(g, 0, -13, 0, 13, ['#ff8a5a', '#d8462a']); g.fill(); g.lineWidth = 2.4; g.strokeStyle = O; g.stroke();
    g.save(); g.translate(12, -4); g.rotate(-0.5 - snap * 0.6); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(14, -10, 22, -2); g.quadraticCurveTo(12, 0, 0, 4); g.closePath(); g.fillStyle = '#ff9a6a'; g.fill(); g.stroke(); g.restore();
    g.save(); g.translate(12, 4); g.rotate(0.3 + snap * 0.4); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(14, 8, 20, 2); g.quadraticCurveTo(10, -2, 0, -3); g.closePath(); g.fillStyle = '#e8583a'; g.fill(); g.stroke(); g.restore();
    g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(-4, -6, 7, 3, -0.2, 0, TAU); g.fill();
    g.restore();
  }
  if (B.st === 'stun') { for (let i = 0; i < 3; i++) { const a = t * 6 + i * TAU / 3; g.fillStyle = '#ffd34d'; g.font = `900 16px ${HF}`; g.textAlign = 'center'; g.fillText('★', Math.cos(a) * 20, -96 + Math.sin(a) * 6); } }
  g.restore();
}
/* ---------- Zeichnen: Elster (Kleptra & kleine Späher) ---------- */
function hxMagpie(g, t, o) {
  // Blick nach links; Füße bei 0,0; ca. 90 px Spannweite bei Maßstab 1
  o = o || {}; const O = HO, fl = o.tuck ? -0.2 : o.spread ? 0.9 : Math.sin(t * (o.fast ? 16 : 10));
  g.lineJoin = 'round'; g.lineCap = 'round';
  const wing = (near) => { g.save(); g.translate(4, -42); g.rotate(-0.2 - fl * 0.7 + (near ? 0 : -0.25));
    g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(10, -30, 44, -34); g.lineTo(38, -26); g.lineTo(46, -22); g.lineTo(36, -14); g.lineTo(42, -8); g.quadraticCurveTo(18, 4, -6, 6); g.closePath();
    g.fillStyle = near ? hmLin(g, 0, -34, 0, 6, ['#2a3a6a', '#141824']) : '#0e1018'; g.fill(); g.lineWidth = 1.8; g.strokeStyle = O; g.stroke();
    if (near) { g.fillStyle = '#f4f6fa'; g.beginPath(); g.moveTo(2, -4); g.quadraticCurveTo(12, -16, 24, -18); g.quadraticCurveTo(18, -6, 4, 2); g.closePath(); g.fill(); g.strokeStyle = 'rgba(80,200,200,.7)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(30, -28); g.lineTo(42, -30); g.stroke(); }
    g.restore(); };
  if (!o.noWings) wing(false);
  // Schwanz
  g.beginPath(); g.moveTo(16, -36); g.lineTo(66, -54); g.lineTo(70, -46); g.lineTo(20, -28); g.closePath(); g.fillStyle = hmLin(g, 16, 0, 70, 0, ['#141824', '#1e5a6a', '#3a2a7a']); g.fill(); g.lineWidth = 1.8; g.strokeStyle = O; g.stroke();
  // Beine
  if (!o.tuck) { g.strokeStyle = '#2a2a30'; g.lineWidth = 2.4; for (const x of [-4, 4]) { g.beginPath(); g.moveTo(x, -18); g.lineTo(x - 2, 0); g.moveTo(x - 2, 0); g.lineTo(x - 7, 0); g.stroke(); } }
  // Körper
  g.beginPath(); g.ellipse(0, -34, 26, 18, -0.15, 0, TAU); g.fillStyle = '#16181f'; g.fill(); g.lineWidth = 2.2; g.strokeStyle = O; g.stroke();
  g.beginPath(); g.ellipse(-6, -28, 16, 11, -0.2, 0, TAU); g.fillStyle = hmLin(g, 0, -40, 0, -18, ['#ffffff', '#dfe4ee']); g.fill();
  if (!o.noWings) wing(true);
  // Kopf
  g.save(); g.translate(-24, -50);
  g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.fillStyle = '#16181f'; g.fill(); g.lineWidth = 2; g.strokeStyle = O; g.stroke();
  g.fillStyle = 'rgba(90,120,200,.35)'; g.beginPath(); g.ellipse(3, -6, 7, 3, 0.3, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(-10, -3); g.lineTo(-30, 2); g.lineTo(-10, 5); g.closePath(); g.fillStyle = '#3a3c44'; g.fill(); g.lineWidth = 1.4; g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(-4, -2, 4.6, 0, TAU); g.fill(); g.fillStyle = o.angry ? '#c0180a' : '#1a0a0a'; g.beginPath(); g.arc(-5.4, -2, 2.6, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-6.2, -3, 0.9, 0, TAU); g.fill();
  if (o.angry) { g.strokeStyle = O; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-10, -9); g.lineTo(0, -6); g.stroke(); }
  if (o.crown) { g.save(); g.translate(2, -12); g.rotate(0.15); g.beginPath(); g.moveTo(-8, 2); g.lineTo(-8, -6); g.lineTo(-4, -2); g.lineTo(0, -9); g.lineTo(4, -2); g.lineTo(8, -6); g.lineTo(8, 2); g.closePath(); g.fillStyle = hmLin(g, 0, -9, 0, 2, ['#fff0a0', '#e8b030']); g.fill(); g.lineWidth = 1.2; g.strokeStyle = O; g.stroke(); g.fillStyle = '#e83a5a'; g.beginPath(); g.arc(0, -2, 1.8, 0, TAU); g.fill(); g.restore(); }
  if (o.coin) { g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(-24, 4, 4, 0, TAU); g.fill(); g.lineWidth = 1; g.strokeStyle = '#8a5a10'; g.stroke(); }
  g.restore();
}
function hxDrawMagpie(g, B, t) {
  if (!B.dead && B.gy != null) { const h = Math.max(0, B.gy - B.y), s = Math.max(0.3, 1 - h / 300); g.fillStyle = `rgba(0,0,0,${0.25 * s})`; g.beginPath(); g.ellipse(B.x, B.gy + 1, 46 * s, 6 * s, 0, 0, TAU); g.fill(); }
  if (B.st === 'windup' && !B.dead && S_ok()) { const p = HM.S.p; g.save(); g.globalAlpha = 0.5 + Math.sin(t * 20) * 0.3; g.strokeStyle = '#ff3a2a'; g.lineWidth = 3; g.setLineDash([8, 6]); g.beginPath(); g.ellipse(p.x, B.gy, 30, 7, 0, 0, TAU); g.stroke(); g.setLineDash([]); g.restore(); }
  g.save(); g.translate(B.x, B.y); g.scale(-(B.face || -1) * 1.15, 1.15);
  if (B.inv > 0 && Math.floor(t * 20) % 2) g.globalAlpha = 0.5;
  if (B.dead) { g.globalAlpha = Math.max(0, 1 - B.dead / 1.6); g.rotate(-B.dead * 0.7); }
  if (B.st === 'swoop') g.rotate(-0.5);
  const st = B.st;
  hxMagpie(g, t, { tuck: st === 'swoop', spread: st === 'stun', fast: st === 'windup', angry: st === 'windup' || st === 'swoop', crown: true, coin: st === 'walk' });
  if (st === 'stun') { g.scale(1, 1); for (let i = 0; i < 3; i++) { const a = t * 6 + i * TAU / 3; g.fillStyle = '#ffd34d'; g.font = `900 14px ${HF}`; g.textAlign = 'center'; g.fillText('★', -24 + Math.cos(a) * 16, -74 + Math.sin(a) * 5); } }
  g.restore();
}
const S_ok = () => HM.S && HM.S.p;

/* ---------- Zeichnen: neue Gegner, Fische & Welt-Läufer ---------- */
{
  const _de = hmDrawEnt;
  hmDrawEnt = function (g, e, w, t) {
    if (e.k === 'hop' || e.k === 'harpy' || e.k === 'saw' || e.k === 'vent' || (w >= 3 && (e.k === 'walk' || e.k === 'lavab'))) { hxDrawEnt(g, e, w, t); return; }
    _de.apply(this, arguments);
  };
}
function hxDrawEnt(g, e, w, t) {
  const O = HO;
  if (e.k === 'vent') { hxVent(g, e, w, t); return; }
  g.save(); g.translate(e.x, e.y); g.lineJoin = 'round'; g.lineCap = 'round';
  if (e.dead) { g.globalAlpha = Math.max(0, 1 - e.dead); if (e.flat) g.scale(1.3, 0.35); else g.rotate(e.dead * 8); }
  const eye = (x, y, r, c) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.lineWidth = 1; g.strokeStyle = O; g.stroke(); g.fillStyle = c || '#1a0a0a'; g.beginPath(); g.arc(x - r * 0.3, y + r * 0.1, r * 0.55, 0, TAU); g.fill(); };
  if (!e.dead && (e.k === 'walk' || e.k === 'hop')) { g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(0, 0.5, 13, 3, 0, 0, TAU); g.fill(); }
  if (e.k === 'walk' && w === 3) { // Strandkrabbe
    g.scale(-(e.face || -1), 1); const b = Math.abs(Math.sin(t * 12 + e.x)) * 2;
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { g.strokeStyle = O; g.lineWidth = 2.4; g.beginPath(); g.moveTo(s * (5 + i * 4), -8); g.lineTo(s * (12 + i * 4) + Math.sin(t * 16 + i + s) * 2, 0); g.stroke(); }
    g.beginPath(); g.ellipse(0, -11 - b, 14, 9, 0, 0, TAU); g.fillStyle = hmLin(g, 0, -20, 0, -2, ['#ff8a5a', '#d8462a']); g.fill(); g.lineWidth = 1.8; g.strokeStyle = O; g.stroke();
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 15, -16 - b, 5, 4, s * 0.4, 0, TAU); g.fillStyle = '#ff9a6a'; g.fill(); g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.moveTo(s * 5, -18 - b); g.lineTo(s * 5, -24 - b); g.stroke(); eye(s * 5, -26 - b, 2.8); }
  } else if (e.k === 'walk') { // Zahnradwichtel (Bronzeautomat)
    g.scale(-(e.face || -1), 1); const b = Math.abs(Math.sin(t * 10 + e.x)) * 1.6;
    for (const s of [-1, 1]) { g.fillStyle = '#5a4028'; g.fillRect(s * 6 - 2, -7, 4, 7); }
    g.save(); g.translate(0, -16 - b); g.rotate(t * 3); hxGear(g, 13, 8, '#c8902e', '#8a5a18'); g.restore();
    g.fillStyle = '#2a1a10'; g.beginPath(); g.arc(0, -16 - b, 6, 0, TAU); g.fill(); g.fillStyle = '#ffb030'; g.beginPath(); g.arc(-2, -17 - b, 2.6, 0, TAU); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,170,40,.4)'; g.beginPath(); g.arc(-2, -17 - b, 6, 0, TAU); g.fill(); g.restore();
    g.strokeStyle = O; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -30 - b); g.lineTo(0, -36 - b); g.stroke(); g.fillStyle = '#ff5a3a'; g.beginPath(); g.arc(0, -37 - b, 2.2, 0, TAU); g.fill();
  } else if (e.k === 'lavab') {
    if (w === 3) { // springender Fisch
      g.rotate(e.vy < 0 ? -1.4 : 1.4); g.beginPath(); g.ellipse(0, 0, 15, 8, 0, 0, TAU); g.fillStyle = hmLin(g, 0, -8, 0, 8, ['#a8e8ff', '#3a9ad8', '#1a5a9a']); g.fill(); g.lineWidth = 1.8; g.strokeStyle = O; g.stroke();
      g.beginPath(); g.moveTo(13, 0); g.lineTo(22, -7); g.lineTo(22, 7); g.closePath(); g.fillStyle = '#3a9ad8'; g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-2, -7); g.quadraticCurveTo(4, -14, 8, -7); g.fill(); g.stroke(); eye(-8, -2, 2.6); g.strokeStyle = O; g.lineWidth = 1.2; g.beginPath(); g.arc(-12, 3, 2, 0, Math.PI); g.stroke();
    } else { // Bronze-Glutkugel
      g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(0, 0, 3, 0, 0, 24); gl.addColorStop(0, 'rgba(255,220,90,.8)'); gl.addColorStop(1, 'rgba(255,140,0,0)'); g.fillStyle = gl; g.beginPath(); g.arc(0, 0, 24, 0, TAU); g.fill(); g.restore();
      g.rotate(t * 4); hxGear(g, 12, 7, '#ffd86a', '#c88a1a'); eye(-3, -1, 2.4, '#7a3a08'); eye(3, -1, 2.4, '#7a3a08');
    }
  } else if (e.k === 'hop') {
    g.scale(-(e.face || -1), 1); const sq = e.air ? (e.vy < 0 ? 1.15 : 1) : 1 - Math.max(0, 0.25 - e.t) * 0.8;
    g.scale(1 / Math.sqrt(sq), sq);
    if (w === 3) { // Muschelhüpfer
      const op = e.air ? 0.5 : 0.15; g.beginPath(); g.ellipse(0, -10, 15, 9, 0, Math.PI, TAU); g.closePath(); g.fillStyle = '#ffd8c8'; g.fill(); g.lineWidth = 1.8; g.strokeStyle = O; g.stroke();
      g.save(); g.translate(-14, -10); g.rotate(-op); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(14, -24, 28, 0); g.closePath(); g.fillStyle = hmLin(g, 0, -20, 0, 0, ['#fff0e8', '#f0a898']); g.fill(); g.stroke(); g.strokeStyle = 'rgba(160,80,70,.6)'; g.lineWidth = 1; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(14, 0); g.lineTo(i * 5.6, -14 + Math.abs(i - 2.5) * 4); g.stroke(); } g.restore();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(-4, -12, 3.4, 0, TAU); g.fill(); g.strokeStyle = O; g.lineWidth = 0.8; g.stroke(); eye(4, -14, 2.4);
    } else if (w === 4) { // Federautomat
      g.strokeStyle = '#b8bcc4'; g.lineWidth = 2.6; g.beginPath(); for (let i = 0; i <= 5; i++) { const y = -i * 2.2 * (e.air ? 1.5 : 1); i ? g.lineTo(i % 2 ? 6 : -6, y) : g.moveTo(-6, 0); } g.stroke();
      const by = e.air ? -27 : -20; g.beginPath(); g.arc(0, by, 11, 0, TAU); g.fillStyle = hmLin(g, 0, by - 11, 0, by + 11, ['#ffe08a', '#c8901e', '#7a4a10']); g.fill(); g.lineWidth = 1.8; g.strokeStyle = O; g.stroke();
      g.fillStyle = '#2a1a10'; g.fillRect(-8, by - 3, 12, 5); g.fillStyle = '#ff5a3a'; g.fillRect(-7, by - 2, 4, 3); g.fillRect(-1, by - 2, 4, 3);
    } else { // Hüpffrosch
      const col = ['#6ad04a', '#ff9ad0', '#b83a2a'][w] || '#6ad04a', dk = ['#3a8a2a', '#c85a9a', '#6a1a12'][w] || '#3a8a2a';
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 9, -5, 6, e.air ? 7 : 4, s * 0.4, 0, TAU); g.fillStyle = dk; g.fill(); g.lineWidth = 1.5; g.strokeStyle = O; g.stroke(); }
      g.beginPath(); g.ellipse(0, -11, 13, 10, 0, 0, TAU); g.fillStyle = hmLin(g, 0, -21, 0, -1, [col, dk]); g.fill(); g.lineWidth = 1.8; g.strokeStyle = O; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-3, -8, 7, 4, 0, 0, TAU); g.fill();
      for (const x of [-7, 4]) { g.beginPath(); g.arc(x, -20, 4.6, 0, TAU); g.fillStyle = col; g.fill(); g.lineWidth = 1.4; g.strokeStyle = O; g.stroke(); eye(x, -20.5, 3); }
      g.strokeStyle = O; g.lineWidth = 1.3; g.beginPath(); g.arc(-4, -11, 4, 0.3, Math.PI - 0.3); g.stroke();
    }
  } else if (e.k === 'harpy') {
    g.scale(e.face > 0 ? -0.5 : 0.5, 0.5);
    if (w === 3) { // Möwe
      const fl = Math.sin(t * 12 + e.ph);
      g.lineWidth = 3; g.strokeStyle = O;
      for (const s of [0, 1]) { g.save(); g.translate(4, -24); g.rotate(-0.3 - fl * 0.6 - s * 0.3); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(20, -24, 44, -16); g.quadraticCurveTo(24, -8, 0, 8); g.closePath(); g.fillStyle = s ? '#c8ccd8' : '#fff'; g.fill(); g.stroke(); g.fillStyle = '#3a3a44'; g.beginPath(); g.moveTo(34, -18); g.lineTo(44, -16); g.lineTo(36, -12); g.closePath(); g.fill(); g.restore(); }
      g.beginPath(); g.ellipse(0, -22, 22, 13, 0, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.stroke();
      g.beginPath(); g.arc(-18, -32, 11, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-26, -32); g.lineTo(-42, -28); g.lineTo(-26, -26); g.closePath(); g.fillStyle = '#f0b030'; g.fill(); g.lineWidth = 2; g.stroke();
      g.fillStyle = '#1a0a0a'; g.beginPath(); g.arc(-20, -35, 2.6, 0, TAU); g.fill();
      if (e.drop > 0) { g.fillStyle = '#7ac8e8'; g.beginPath(); g.ellipse(-30, -18, 8, 4, 0.4, 0, TAU); g.fill(); }
    } else hxMagpie(g, t + e.ph, { tuck: false, fast: true, angry: e.drop > 0, coin: !e.drop });
  } else if (e.k === 'saw') {
    g.save(); g.strokeStyle = 'rgba(60,40,20,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, e.y0 - e.y - HM_T * 2.4); g.lineTo(0, e.y0 - e.y + HM_T * 2.4); g.stroke(); g.restore();
    g.rotate(e.rot || 0); hxGear(g, 20, 12, '#d8dce4', '#8a90a0', true);
    g.fillStyle = '#c8901e'; g.beginPath(); g.arc(0, 0, 6, 0, TAU); g.fill(); g.lineWidth = 1.4; g.strokeStyle = O; g.stroke();
  }
  g.restore();
}
function hxGear(g, R, n, c1, c2, sharp) {
  g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, r = i % 2 ? R * 0.74 : R; if (sharp) { g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } else { g.lineTo(Math.cos(a - 0.12) * r, Math.sin(a - 0.12) * r); g.lineTo(Math.cos(a + 0.12) * r, Math.sin(a + 0.12) * r); } } g.closePath();
  g.fillStyle = hmLin(g, 0, -R, 0, R, [c1, c2]); g.fill(); g.lineWidth = 1.6; g.strokeStyle = HO; g.stroke();
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(0, 0, R * 0.45, 0, TAU); g.fill();
}
function hxVent(g, e, w, t) {
  const x = e.x, y = e.y;
  // Düse
  g.fillStyle = w === 3 ? '#8a7a5a' : hmLin(g, x - 14, 0, x + 14, 0, ['#5a4028', '#a8784a', '#5a4028']); g.beginPath(); g.moveTo(x - 14, y); g.lineTo(x - 10, y - 10); g.lineTo(x + 10, y - 10); g.lineTo(x + 14, y); g.closePath(); g.fill(); g.lineWidth = 1.6; g.strokeStyle = HO; g.stroke();
  if (w === 3) { g.fillStyle = '#3ac0e0'; g.fillRect(x - 8, y - 11, 16, 3); }
  if (e.warn) for (let i = 0; i < 3; i++) { const ph = (t * 3 + i / 3) % 1; g.fillStyle = w === 3 ? `rgba(200,250,255,${1 - ph})` : `rgba(240,240,240,${(1 - ph) * 0.7})`; g.beginPath(); g.arc(x + Math.sin(i * 2 + t * 9) * 4, y - 12 - ph * 18, 3 + ph * 3, 0, TAU); g.fill(); }
  if (e.on) {
    const h = 130 + Math.sin(t * 30) * 4;
    g.save(); g.globalAlpha = 0.85;
    g.fillStyle = w === 3 ? hmLin(g, 0, y - h, 0, y, ['rgba(220,250,255,0)', 'rgba(170,235,255,.9)', '#6ad8f4']) : hmLin(g, 0, y - h, 0, y, ['rgba(255,255,255,0)', 'rgba(235,235,235,.85)', 'rgba(255,255,255,.95)']);
    g.beginPath(); g.moveTo(x - 9, y - 10); g.quadraticCurveTo(x - 20, y - h * 0.5, x - 14 + Math.sin(t * 20) * 4, y - h); g.lineTo(x + 14 + Math.sin(t * 24) * 4, y - h); g.quadraticCurveTo(x + 20, y - h * 0.5, x + 9, y - 10); g.closePath(); g.fill();
    for (let i = 0; i < 6; i++) { const ph = (t * 2.5 + i / 6) % 1; g.fillStyle = w === 3 ? `rgba(255,255,255,${0.9 - ph * 0.8})` : `rgba(255,255,255,${0.7 - ph * 0.6})`; g.beginPath(); g.arc(x + Math.sin(i * 3 + t * 7) * 10, y - 10 - ph * h, 6 + ph * 8, 0, TAU); g.fill(); }
    g.restore();
  }
}
/* ---------- Deko, Nachbilder, Förderbänder, Geschosse (hinter den Figuren) ---------- */
{
  const _dt = hmDrawTiles;
  hmDrawTiles = function (g, S) {
    hxDecor(g, S, true);
    _dt.apply(this, arguments);
    hxBelts(g, S); hxDecor(g, S, false); hxTrail(g, S); hxProj(g, S); hxCritters(g, S);
  };
}
function hxBelts(g, S) {
  const L = S.L; if (!L.belt) return; const c0 = Math.floor(S.cam / HM_T) - 1, c1 = c0 + Math.ceil(HM_VWW / HM_T) + 3;
  for (const k in L.belt) { const r = Math.floor(k / L.w), c = k % L.w; if (c < c0 || c > c1) continue; const x = c * HM_T, y = r * HM_T, d = L.belt[k];
    g.save(); g.beginPath(); g.rect(x, y, HM_T, 12); g.clip(); g.fillStyle = '#2a2420'; g.fillRect(x, y, HM_T, 12);
    const off = ((S.t * 100 * d) % 12 + 12) % 12; g.fillStyle = '#6a6058'; for (let i = -1; i < 4; i++) { const xx = x + i * 12 + off; g.beginPath(); g.moveTo(xx, y + 2); g.lineTo(xx + 6, y + 2); g.lineTo(xx + (d > 0 ? 10 : 2), y + 6); g.lineTo(xx + 6, y + 10); g.lineTo(xx, y + 10); g.lineTo(xx + (d > 0 ? 4 : -4) + 0, y + 6); g.closePath(); g.fill(); }
    g.fillStyle = 'rgba(255,200,90,.35)'; g.fillRect(x, y, HM_T, 1.5); g.restore();
    g.fillStyle = HO; g.fillRect(x, y + 12, HM_T, 1.5); }
}
function hxTrail(g, S) {
  for (const a of S.trail || []) { g.save(); g.globalAlpha = (1 - a.t / 0.3) * 0.35; g.translate(a.x, a.y); hmDrawHermes(g, a.f, S.t, { run: a.air ? 0 : 1, air: a.air }); g.restore(); }
}
function hxProj(g, S) {
  for (const q of S.eproj || []) {
    g.save(); g.translate(q.x, q.y);
    if (q.k === 'bubble') { g.globalAlpha = Math.min(1, (3.2 - q.t) * 2); g.fillStyle = 'rgba(180,240,255,.35)'; g.beginPath(); g.arc(0, 0, 12 + Math.sin(q.t * 8) * 1, 0, TAU); g.fill(); g.lineWidth = 1.6; g.strokeStyle = 'rgba(220,250,255,.9)'; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-4, -5, 3.4, 2, -0.5, 0, TAU); g.fill(); }
    else if (q.k === 'feather') { g.rotate(Math.atan2(q.vy, q.vx)); g.beginPath(); g.moveTo(12, 0); g.quadraticCurveTo(0, -6, -12, -2); g.lineTo(-12, 2); g.quadraticCurveTo(0, 6, 12, 0); g.fillStyle = hmLin(g, -12, 0, 12, 0, ['#2a3a7a', '#16181f']); g.fill(); g.lineWidth = 1.2; g.strokeStyle = HO; g.stroke(); g.strokeStyle = '#6ae0e0'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-12, 0); g.lineTo(12, 0); g.stroke(); }
    else if (q.w === 3) { g.rotate(q.t * 6); g.beginPath(); g.ellipse(0, 0, 9, 5, 0, 0, TAU); g.fillStyle = '#7ac8e8'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = HO; g.stroke(); g.beginPath(); g.moveTo(8, 0); g.lineTo(13, -4); g.lineTo(13, 4); g.closePath(); g.fill(); g.stroke(); }
    else if (q.w === 4) { g.rotate(q.t * 8); hxGear(g, 7, 6, '#d8dce4', '#8a90a0'); }
    else { g.rotate(q.t * 5); g.beginPath(); g.moveTo(-7, -4); g.lineTo(0, -8); g.lineTo(8, -3); g.lineTo(6, 6); g.lineTo(-5, 7); g.closePath(); g.fillStyle = q.w === 1 ? '#c8d0f0' : q.w === 2 ? '#5a3a3a' : '#a89070'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = HO; g.stroke(); }
    g.restore();
  }
  for (const f of S.fx) if (f.k === 'star') { const a = Math.max(0, 1 - f.t / 0.9); g.save(); g.globalAlpha = a; g.translate(f.x, f.y); g.rotate(f.t * 6); g.fillStyle = '#fff6b0'; g.beginPath(); for (let i = 0; i < 5; i++) { const an = i * TAU / 5 - Math.PI / 2; g.lineTo(Math.cos(an) * 5, Math.sin(an) * 5); g.lineTo(Math.cos(an + 0.63) * 2, Math.sin(an + 0.63) * 2); } g.closePath(); g.fill(); g.restore(); }
}
function hxDecor(g, S, back) {
  const L = S.L; if (!L.decor) return; const w = S.w, t = S.t;
  for (const d of L.decor) {
    if (d.x < S.cam - 60 || d.x > S.cam + HM_VWW + 60) continue;
    const isBack = (w === 0 && (d.k === 3)) || (w === 3 && d.k === 2) || (w === 4 && d.k === 3) || (w === 1 && d.k === 3) || (w === 2 && d.k === 1);
    if (isBack !== back) continue;
    g.save(); g.translate(d.x, d.y + 1); g.scale(d.s * d.f, d.s); hxProp(g, w, d.k, t + d.x * 0.01); g.restore();
  }
}
function hxProp(g, w, k, t) {
  const O = HO; g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 1.4; g.strokeStyle = O;
  const pillar = (h, col) => { g.fillStyle = hmLin(g, -7, 0, 7, 0, [col[1], col[0], col[1]]); g.fillRect(-6, -h, 12, h); g.strokeRect(-6, -h, 12, h); g.fillStyle = col[0]; g.fillRect(-9, -h - 4, 18, 4); g.strokeRect(-9, -h - 4, 18, 4); g.fillRect(-9, -3, 18, 3); g.strokeRect(-9, -3, 18, 3); };
  if (w === 0) {
    if (k === 0) { g.beginPath(); g.moveTo(-5, -26); g.lineTo(5, -26); g.quadraticCurveTo(3, -22, 8, -16); g.quadraticCurveTo(12, -6, 4, 0); g.lineTo(-4, 0); g.quadraticCurveTo(-12, -6, -8, -16); g.quadraticCurveTo(-3, -22, -5, -26); g.closePath(); g.fillStyle = hmLin(g, -10, 0, 10, 0, ['#a8502a', '#d8783a', '#a8502a']); g.fill(); g.stroke(); g.fillStyle = '#1e120a'; g.fillRect(-9, -14, 18, 2.4); g.strokeStyle = '#f0c090'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-8, -9); g.lineTo(8, -9); g.stroke(); }
    else if (k === 1) { pillar(20, ['#f6f2ea', '#c8c0b0']); g.fillStyle = '#c8c0b0'; g.beginPath(); g.moveTo(-6, -24); g.lineTo(-2, -30); g.lineTo(3, -26); g.lineTo(6, -29); g.lineTo(6, -24); g.closePath(); g.fill(); }
    else if (k === 2) { g.fillStyle = '#5aa03a'; for (const [x, y, r] of [[-8, -7, 8], [0, -12, 10], [9, -7, 8]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); } g.fillStyle = '#7ac85a'; for (const [x, y, r] of [[-8, -8, 6], [0, -13, 8], [9, -8, 6]]) { g.beginPath(); g.arc(x - 1, y - 1, r, 0, TAU); g.fill(); } g.fillStyle = '#c8302a'; for (const [x, y] of [[-5, -10], [4, -15], [8, -6]]) { g.beginPath(); g.arc(x, y, 1.8, 0, TAU); g.fill(); } }
    else if (k === 3) { g.fillStyle = '#2a6a2a'; g.beginPath(); g.ellipse(0, -26, 7, 26, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#3a8a3a'; g.beginPath(); g.ellipse(-2, -28, 3, 20, 0, 0, TAU); g.fill(); g.fillStyle = '#5a3a1a'; g.fillRect(-1.5, -3, 3, 3); }
    else { for (let i = 0; i < 4; i++) { const x = -8 + i * 5.4, h = 8 + (i % 2) * 4; g.strokeStyle = '#3a8a2a'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + Math.sin(t * 2 + i) * 1.5, -h); g.stroke(); g.fillStyle = ['#fff', '#ffd84a', '#ff8ab0', '#b08aff'][i]; g.beginPath(); g.arc(x + Math.sin(t * 2 + i) * 1.5, -h - 1, 2.6, 0, TAU); g.fill(); } }
  } else if (w === 1) {
    if (k === 0 || k === 4) { g.fillStyle = 'rgba(255,255,255,.95)'; for (const [x, y, r] of [[-9, -5, 7], [0, -9, 9], [9, -5, 7]]) { g.beginPath(); g.arc(x, y + Math.sin(t * 2) * 1, r, 0, TAU); g.fill(); } }
    else if (k === 1) { g.save(); g.translate(0, -2); g.strokeStyle = '#c8901e'; g.lineWidth = 3; g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(-12, -14, -6, -22); g.moveTo(8, 0); g.quadraticCurveTo(12, -14, 6, -22); g.moveTo(-9, 0); g.lineTo(9, 0); g.moveTo(-7, -17); g.lineTo(7, -17); g.stroke(); g.strokeStyle = '#fff8d0'; g.lineWidth = 0.8; for (const x of [-3, 0, 3]) { g.beginPath(); g.moveTo(x, -17); g.lineTo(x, 0); g.stroke(); } g.restore(); if (Math.sin(t * 2) > 0.6) { g.fillStyle = '#fff'; g.font = `900 9px ${HF}`; g.fillText('♪', 10, -24 - (t % 1) * 8); } }
    else if (k === 2) { g.fillStyle = hmLin(g, 0, -22, 0, 0, ['#fff', '#ffd0f0', '#a8c8ff']); g.beginPath(); g.moveTo(0, -22); g.lineTo(6, -8); g.lineTo(3, 0); g.lineTo(-3, 0); g.lineTo(-6, -8); g.closePath(); g.fill(); g.stroke(); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,220,255,${0.3 + Math.sin(t * 3) * 0.2})`; g.beginPath(); g.arc(0, -10, 12, 0, TAU); g.fill(); g.restore(); }
    else pillar(28, ['#ffffff', '#c8cce8']);
  } else if (w === 2) {
    if (k === 0) { g.fillStyle = '#e8e0d0'; g.beginPath(); g.arc(0, -8, 7, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#1a0e0e'; g.beginPath(); g.arc(-2.6, -9, 1.8, 0, TAU); g.arc(2.6, -9, 1.8, 0, TAU); g.fill(); g.fillStyle = '#e8e0d0'; g.fillRect(-4, -3, 8, 3); g.strokeRect(-4, -3, 8, 3); }
    else if (k === 1) { g.fillStyle = '#3a2420'; g.fillRect(-2, -30, 4, 30); g.strokeRect(-2, -30, 4, 30); g.fillStyle = '#5a3a2a'; g.beginPath(); g.moveTo(-6, -30); g.lineTo(6, -30); g.lineTo(4, -36); g.lineTo(-4, -36); g.closePath(); g.fill(); g.stroke();
      g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(0, -42, 2, 0, -42, 26); gl.addColorStop(0, 'rgba(255,170,60,.6)'); gl.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = gl; g.beginPath(); g.arc(0, -42, 26, 0, TAU); g.fill(); g.restore();
      g.fillStyle = '#ff8a2a'; g.beginPath(); g.moveTo(-5, -36); g.quadraticCurveTo(-6 + Math.sin(t * 12) * 2, -46, 0, -52 - Math.sin(t * 9) * 3); g.quadraticCurveTo(6, -44, 5, -36); g.closePath(); g.fill(); g.fillStyle = '#ffe07a'; g.beginPath(); g.ellipse(0, -40, 2.4, 4.4, 0, 0, TAU); g.fill(); }
    else if (k === 2) { for (const [x, h, a] of [[-5, 16, -0.3], [2, 22, 0.05], [8, 13, 0.4]]) { g.save(); g.translate(x, 0); g.rotate(a); g.beginPath(); g.moveTo(-3.4, 0); g.lineTo(-3.4, -h + 4); g.lineTo(0, -h); g.lineTo(3.4, -h + 4); g.lineTo(3.4, 0); g.closePath(); g.fillStyle = hmLin(g, -3, 0, 3, 0, ['#8a3aca', '#d08aff']); g.fill(); g.stroke(); g.restore(); } g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(200,120,255,${0.2 + Math.sin(t * 2) * 0.1})`; g.beginPath(); g.arc(1, -10, 16, 0, TAU); g.fill(); g.restore(); }
    else if (k === 3) { g.fillStyle = '#4a3036'; g.beginPath(); g.moveTo(-8, 0); g.lineTo(-10, -10); g.lineTo(-4, -16); g.lineTo(2, -12); g.lineTo(8, -18); g.lineTo(10, 0); g.closePath(); g.fill(); g.stroke(); }
    else { g.fillStyle = '#5a3a5a'; g.fillRect(-1.6, -9, 3.2, 9); g.beginPath(); g.ellipse(0, -10, 8, 5, 0, Math.PI, TAU); g.closePath(); g.fillStyle = '#4ae8c8'; g.fill(); g.stroke(); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(80,255,210,${0.25 + Math.sin(t * 3) * 0.12})`; g.beginPath(); g.arc(0, -10, 14, 0, TAU); g.fill(); g.restore(); }
  } else if (w === 3) {
    if (k === 0) { g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(0, -18, 9, 0); g.closePath(); g.fillStyle = hmLin(g, 0, -14, 0, 0, ['#fff0e8', '#f0a898']); g.fill(); g.stroke(); g.strokeStyle = 'rgba(160,80,70,.6)'; g.lineWidth = 0.8; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(-9 + i * 3.6, -11 + Math.abs(i - 2.5) * 3); g.stroke(); } }
    else if (k === 1) { g.save(); g.translate(0, -5); g.rotate(0.3); g.beginPath(); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * 9, Math.sin(a) * 9); g.lineTo(Math.cos(a + 0.63) * 4, Math.sin(a + 0.63) * 4); } g.closePath(); g.fillStyle = '#ff8a4a'; g.fill(); g.stroke(); g.fillStyle = '#ffd0a0'; for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; g.beginPath(); g.arc(Math.cos(a) * 5, Math.sin(a) * 5, 0.9, 0, TAU); g.fill(); } g.restore(); }
    else if (k === 2) { // Palme
      g.strokeStyle = HO; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-4, -30, 6, -58); g.stroke(); g.strokeStyle = '#a87a4a'; g.lineWidth = 4.6; g.stroke();
      g.strokeStyle = 'rgba(90,60,30,.6)'; g.lineWidth = 1; for (let i = 1; i < 7; i++) { const y = -i * 8; g.beginPath(); g.moveTo(-4 + i * 0.8, y); g.lineTo(2 + i * 0.8, y - 1); g.stroke(); }
      for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.55 + Math.sin(t * 1.5 + i) * 0.05; g.save(); g.translate(6, -58); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(14, -8, 30, 4); g.quadraticCurveTo(14, 2, 0, 4); g.closePath(); g.fillStyle = i % 2 ? '#3a9a3a' : '#5ac04a'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = HO; g.stroke(); g.restore(); }
      g.fillStyle = '#6a4a2a'; for (const [x, y] of [[3, -55], [9, -54]]) { g.beginPath(); g.arc(x, y, 3.4, 0, TAU); g.fill(); g.lineWidth = 1; g.stroke(); } }
    else if (k === 3) { g.strokeStyle = HO; g.lineWidth = 4.4; g.beginPath(); g.moveTo(0, -26); g.lineTo(0, -2); g.moveTo(-10, -8); g.quadraticCurveTo(0, 4, 10, -8); g.moveTo(-6, -20); g.lineTo(6, -20); g.stroke(); g.strokeStyle = '#7a8898'; g.lineWidth = 2.4; g.stroke(); g.beginPath(); g.arc(0, -29, 3.4, 0, TAU); g.stroke(); }
    else { g.fillStyle = hmLin(g, 0, -22, 0, 0, ['#f6e0a8', '#d8b878']); g.fillRect(-11, -12, 22, 12); g.strokeRect(-11, -12, 22, 12); g.fillRect(-6, -22, 12, 10); g.strokeRect(-6, -22, 12, 10); for (const x of [-11, -3, 5]) { g.fillRect(x, -15, 4, 3); } g.strokeStyle = HO; g.beginPath(); g.moveTo(0, -22); g.lineTo(0, -30); g.stroke(); g.fillStyle = '#e83a3a'; g.beginPath(); g.moveTo(0, -30); g.lineTo(7, -28); g.lineTo(0, -26); g.closePath(); g.fill(); }
  } else {
    if (k === 0) { g.fillStyle = hmLin(g, 0, -18, 0, 0, ['#6a6e78', '#2a2c34']); g.beginPath(); g.moveTo(-14, -18); g.lineTo(10, -18); g.quadraticCurveTo(18, -16, 20, -12); g.lineTo(6, -12); g.lineTo(4, -6); g.lineTo(8, 0); g.lineTo(-8, 0); g.lineTo(-4, -6); g.lineTo(-6, -12); g.lineTo(-12, -12); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-12, -17, 20, 1.6); }
    else if (k === 1) { g.fillStyle = hmLin(g, -9, 0, 9, 0, ['#6a4a2a', '#a8784a', '#6a4a2a']); g.beginPath(); g.ellipse(0, -11, 9, 12, 0, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = '#3a3a3a'; g.lineWidth = 2; for (const y of [-18, -4]) { g.beginPath(); g.moveTo(-8, y); g.lineTo(8, y); g.stroke(); } }
    else if (k === 2) { for (const [x, y, r] of [[-6, -6, 7], [6, -5, 6], [0, -14, 6]]) { g.save(); g.translate(x, y); g.rotate(t * 0.2 + x); hxGear(g, r, 6, '#c8902e', '#7a5418'); g.restore(); } }
    else if (k === 3) { g.fillStyle = '#2a1a10'; g.fillRect(-1.6, -40, 3.2, 40); g.strokeRect(-1.6, -40, 3.2, 40); g.fillStyle = '#c8901e'; g.fillRect(-6, -48, 12, 9); g.strokeRect(-6, -48, 12, 9);
      g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(0, -44, 2, 0, -44, 30); gl.addColorStop(0, `rgba(255,210,110,${0.55 + Math.sin(t * 9) * 0.08})`); gl.addColorStop(1, 'rgba(255,150,40,0)'); g.fillStyle = gl; g.beginPath(); g.arc(0, -44, 30, 0, TAU); g.fill(); g.restore(); g.fillStyle = '#ffe8a0'; g.fillRect(-3.4, -46, 6.8, 5); }
    else { g.fillStyle = hmLin(g, 0, -18, 0, 0, ['#a8784a', '#6a4a2a']); g.fillRect(-10, -18, 20, 18); g.strokeRect(-10, -18, 20, 18); g.strokeStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.moveTo(-10, -18); g.lineTo(10, 0); g.moveTo(10, -18); g.lineTo(-10, 0); g.stroke(); }
  }
}
/* Tiere & Funken in der Welt */
function hxCritters(g, S) {
  const t = S.t, w = S.w, x0 = S.cam;
  for (let i = 0; i < 4; i++) {
    const base = Math.floor(x0 / 400) * 400 + i * 160 + hmHash(i, w) * 60;
    for (const bx of [base, base + 640]) {
      const x = bx + Math.sin(t * 0.9 + i * 2) * 40, y = 200 + hmHash(i, 3 + w) * 220 + Math.sin(t * 1.7 + i) * 18;
      g.save(); g.translate(x, y);
      if (w === 0) { const f = Math.abs(Math.sin(t * 14 + i)); g.fillStyle = ['#ffd84a', '#ff8ab0', '#8ad0ff', '#fff'][i]; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 3 * f, -2, 3.4 * f + 0.5, 4.6, s * 0.4, 0, TAU); g.fill(); g.beginPath(); g.ellipse(s * 2.4 * f, 2.4, 2.4 * f + 0.4, 2.8, -s * 0.4, 0, TAU); g.fill(); } g.fillStyle = HO; g.fillRect(-0.6, -4, 1.2, 8); }
      else if (w === 1) { g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,240,200,${0.5 + Math.sin(t * 4 + i) * 0.4})`; g.beginPath(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; g.lineTo(Math.cos(a) * 6, Math.sin(a) * 6); g.lineTo(Math.cos(a + 0.78) * 1.4, Math.sin(a + 0.78) * 1.4); } g.closePath(); g.fill(); }
      else if (w === 2) { const f = Math.sin(t * 16 + i); g.fillStyle = '#2a1018'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-6, -5 - f * 4, -12, -2 + f * 3); g.quadraticCurveTo(-6, 0, 0, 2); g.quadraticCurveTo(6, 0, 12, -2 + f * 3); g.quadraticCurveTo(6, -5 - f * 4, 0, 0); g.fill(); g.fillStyle = '#ff5a3a'; g.fillRect(-1.6, -1.6, 1.2, 1.2); g.fillRect(0.6, -1.6, 1.2, 1.2); }
      else if (w === 3) { g.translate(0, -120); const f = Math.sin(t * 8 + i); g.strokeStyle = '#3a3a44'; g.lineWidth = 2; g.beginPath(); g.moveTo(-10, -f * 4); g.quadraticCurveTo(-5, -6, 0, 0); g.quadraticCurveTo(5, -6, 10, -f * 4); g.stroke(); }
      else { g.globalCompositeOperation = 'lighter'; const ph = (t * 0.8 + i * 0.25) % 1; g.fillStyle = `rgba(255,${180 + i * 15},80,${1 - ph})`; g.beginPath(); g.arc(Math.sin(i + t) * 10, -ph * 120, 1.8, 0, TAU); g.fill(); }
      g.restore();
    }
  }
}

/* ---------- Hintergründe der neuen Welten ---------- */
{
  const _bl = hmBgLayer;
  hmBgLayer = function (w, li) {
    if (w < 3) return _bl.apply(this, arguments);
    const k = w + ':' + li + ':' + HM_BGS; if (HM_BG[k]) return HM_BG[k];
    const S = HM_BGS, c = hmCvs(HM_BGW * S, HM_BGH * S), g = c.getContext('2d'); g.scale(S, S); g.lineJoin = 'round';
    const H = HM_BGH, Wd = HM_BGW, R = (i, j) => hmHash(i + li * 31 + w * 97, j);
    if (w === 3) {
      if (li === 0) { // Meer & Inseln
        g.fillStyle = hmLin(g, 0, 330, 0, H, ['#2a9ad8', '#1a6aa8', '#0a4a80']); g.fillRect(0, 330, Wd, H - 330);
        for (const [x, s] of [[150, 1], [520, 1.4], [800, 0.8]]) { g.fillStyle = '#7aa8b8'; g.beginPath(); g.moveTo(x - 80 * s, 332); g.quadraticCurveTo(x - 20 * s, 290 - 20 * s, x, 296 - 10 * s); g.quadraticCurveTo(x + 40 * s, 300 - 20 * s, x + 90 * s, 332); g.fill(); }
        g.save(); g.translate(520, 266); g.fillStyle = '#e8eef4'; g.fillRect(-12, -10, 24, 3); for (let i = 0; i < 3; i++) g.fillRect(-10 + i * 8, -7, 3, 7); g.beginPath(); g.moveTo(-14, -10); g.lineTo(0, -17); g.lineTo(14, -10); g.fill(); g.restore();
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.4; for (let i = 0; i < 40; i++) { const x = R(i, 1) * Wd, y = 345 + R(i, 2) * 200; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10 + R(i, 3) * 16, y); g.stroke(); }
      } else if (li === 1) { // Klippe mit Leuchtturm & Segelschiff
        g.fillStyle = hmLin(g, 0, 250, 0, H, ['#c8a878', '#8a6a48']); g.beginPath(); g.moveTo(560, H); g.lineTo(600, 330); g.lineTo(650, 290); g.lineTo(760, 286); g.lineTo(820, 330); g.lineTo(860, H); g.closePath(); g.fill();
        g.fillStyle = '#5aa04a'; g.beginPath(); g.moveTo(645, 292); g.quadraticCurveTo(700, 276, 765, 288); g.lineTo(760, 296); g.lineTo(650, 298); g.closePath(); g.fill();
        g.save(); g.translate(705, 286); g.fillStyle = hmLin(g, -14, 0, 14, 0, ['#d8d0c0', '#fbf8f0', '#d8d0c0']); g.beginPath(); g.moveTo(-14, 0); g.lineTo(-9, -90); g.lineTo(9, -90); g.lineTo(14, 0); g.closePath(); g.fill(); g.fillStyle = '#c83a2a'; for (const y of [-25, -55]) g.fillRect(-12, y, 24, 10); g.fillStyle = '#5a3a2a'; g.fillRect(-12, -102, 24, 12); g.fillStyle = '#fff4b0'; g.fillRect(-8, -100, 16, 8); g.beginPath(); g.moveTo(-14, -102); g.lineTo(0, -116); g.lineTo(14, -102); g.closePath(); g.fillStyle = '#c83a2a'; g.fill(); g.restore();
        g.save(); g.translate(250, 360); g.fillStyle = '#7a4a2a'; g.beginPath(); g.moveTo(-50, 0); g.lineTo(50, 0); g.lineTo(38, 16); g.lineTo(-40, 16); g.closePath(); g.fill(); g.fillStyle = '#5a3a1a'; g.fillRect(-2, -70, 4, 70); g.fillStyle = '#f4ecdc'; g.beginPath(); g.moveTo(2, -66); g.quadraticCurveTo(40, -40, 2, -8); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-2, -60); g.quadraticCurveTo(-30, -36, -2, -12); g.closePath(); g.fill(); g.fillStyle = '#c83a2a'; g.fillRect(2, -40, 20, 4); g.restore();
      } else { // Dünen, Strandgras, Wellenkante
        g.fillStyle = hmLin(g, 0, 440, 0, H, ['#f6e0a8', '#e0c080']); g.beginPath(); g.moveTo(0, H); g.lineTo(0, 480); for (let i = 0; i <= 6; i++) g.quadraticCurveTo(i * 150 - 75, 440 + (i % 2) * 30, i * 150, 470 + R(i, 1) * 20); g.lineTo(Wd, H); g.closePath(); g.fill();
        g.strokeStyle = '#7aa84a'; g.lineWidth = 2; for (let i = 0; i < 30; i++) { const x = R(i, 4) * Wd, y = 470 + R(i, 5) * 30; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 3, y - 10, x - 6 + R(i, 6) * 12, y - 18); g.stroke(); }
      }
    } else {
      if (li === 0) { // dunkle Halle mit Riesenzahnrädern
        for (const [x, y, r] of [[160, 200, 120], [520, 120, 90], [780, 300, 140]]) { g.save(); g.translate(x, y); g.globalAlpha = 0.5; hxGear(g, r, 12, '#4a3020', '#2a1a10'); g.restore(); }
        g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 6; i++) g.fillRect(i * 160 + 40, 0, 26, H);
      } else if (li === 1) { // Schmelzöfen, Ketten, Rohre
        for (let i = 0; i < 3; i++) { const x = 140 + i * 300; g.fillStyle = hmLin(g, 0, 260, 0, H, ['#3a2418', '#1e120a']); g.beginPath(); g.moveTo(x - 70, H); g.lineTo(x - 50, 290); g.quadraticCurveTo(x, 230, x + 50, 290); g.lineTo(x + 70, H); g.closePath(); g.fill();
          g.fillStyle = hmLin(g, 0, 330, 0, 400, ['#ffe080', '#ff8a20']); g.beginPath(); g.moveTo(x - 26, 400); g.lineTo(x - 26, 350); g.quadraticCurveTo(x, 320, x + 26, 350); g.lineTo(x + 26, 400); g.closePath(); g.fill();
          g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(x, 370, 10, x, 370, 110); gl.addColorStop(0, 'rgba(255,170,60,.45)'); gl.addColorStop(1, 'rgba(255,90,0,0)'); g.fillStyle = gl; g.fillRect(x - 110, 260, 220, 220); g.restore(); }
        g.strokeStyle = '#2a1a10'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { const x = 60 + i * 190; for (let y = 0; y < 200; y += 10) { g.beginPath(); g.ellipse(x, y, 3, 5.4, 0, 0, TAU); g.stroke(); } }
        g.fillStyle = '#4a3424'; g.fillRect(0, 150, Wd, 14); g.fillStyle = '#6a4a30'; g.fillRect(0, 150, Wd, 3);
      } else { // Ambosse & Werkbänke vorn
        g.fillStyle = hmLin(g, 0, 470, 0, H, ['#3a2416', '#1a0e08']); g.fillRect(0, 490, Wd, H - 490);
        for (let i = 0; i < 4; i++) { const x = 100 + i * 230; g.fillStyle = '#2a1a10'; g.fillRect(x - 40, 460, 80, 30); g.fillRect(x - 30, 440, 6, 20); g.fillRect(x + 24, 440, 6, 20); g.fillStyle = '#3a2a1c'; g.fillRect(x - 46, 436, 92, 8); }
      }
    }
    return (HM_BG[k] = hmBake(c, w));
  };
  const _bg = hmBg;
  hmBg = function (g, S) {
    if (S.w < 3) return _bg.apply(this, arguments);
    const A = HM_ART[S.w], H = HM_ROWS * HM_T, Wv = HM_VWW + 2, t = S.t || 0;
    hmSkyDraw(g, S.w, Wv, H); void A;
    if (S.w === 3) {
      const sx = Wv * 0.25 - S.cam * 0.02, sy = 120; const gl = g.createRadialGradient(sx, sy, 4, sx, sy, 140); gl.addColorStop(0, 'rgba(255,255,220,.95)'); gl.addColorStop(0.3, 'rgba(255,250,200,.4)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(sx - 150, sy - 150, 300, 300); g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(sx, sy, 28, 0, TAU); g.fill();
      for (let i = 0; i < 4; i++) { const x = ((i * 260 - S.cam * 0.05 + t * 5) % 1040 + 1040) % 1040 - 140, y = 60 + (i * 61) % 140; g.fillStyle = 'rgba(255,255,255,.9)'; for (const [dx, dy, r] of [[0, 0, 16], [18, -7, 20], [38, 0, 15]]) { g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); } }
    } else {
      g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createLinearGradient(0, H * 0.4, 0, H); gl.addColorStop(0, 'rgba(255,140,30,0)'); gl.addColorStop(1, 'rgba(255,150,40,.4)'); g.fillStyle = gl; g.fillRect(-1, H * 0.4, Wv + 2, H * 0.6); g.restore();
    }
    hmLayers(g, S, Wv, (li, f) => {
        if (li === 0 && S.w === 3) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { const x = ((i * 53 - S.cam * f) % Wv + Wv) % Wv, y = 340 + (i * 37) % 180; g.fillStyle = `rgba(255,255,255,${0.25 + Math.sin(t * 3 + i) * 0.25})`; g.fillRect(x, y, 8, 1.4); } g.restore(); }
        if (li === 0 && S.w === 4) { for (const [x0, y, r, sp] of [[220, 360, 70, 0.6], [640, 180, 50, -0.9]]) { const x = ((x0 - S.cam * 0.2) % 1000 + 1000) % 1000 - 100; g.save(); g.translate(x, y); g.rotate(t * sp); g.globalAlpha = 0.7; hxGear(g, r, 10, '#6a4a2a', '#3a2414'); g.restore(); } }
    });
    if (S.w === 4) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 20; i++) { const x = (i * 97 + t * 12 * (i % 3 + 1)) % Wv, y = H - ((t * 40 * (1 + i % 4) + i * 70) % H); g.fillStyle = `rgba(255,${190 + (i % 3) * 20},80,${0.5 + Math.sin(t * 5 + i) * 0.3})`; g.beginPath(); g.arc(x, y, 1.3 + (i % 3) * 0.5, 0, TAU); g.fill(); } g.restore(); }
  };
}

/* ---------- Story: Der Bündnisbrief ---------- */
const HM_STORY = [
  [ { w: 0, sp: '', t: 'Auf dem Olymp wurde ein ganz besonderer Brief versiegelt: der Bündnisbrief für die Zwerge von Grauhall. Er muss sicher ankommen – um jeden Preis.', a: [['letter', 0.5, 0.55, 2.2]] },
    { w: 0, sp: 'Hermes', t: 'Ein Brief für die Zwerge? Den bringe ich schneller hin, als ein Blitz vom Himmel fällt!', a: [['hermes', 0.42, 0.86, 2.4, 1], ['letter', 0.64, 0.5, 1.1]] },
    { w: 0, sp: 'Kleptra', t: 'Krah! Ein goldenes Siegel? Wie das glänzt … das gehört bald MIR! Meine Ungeheuer holen es mir!', a: [['kleptra', 0.62, 0.8, 1.7, -1], ['hermes', 0.22, 0.86, 1.8, 1]] },
    { w: 0, sp: '', t: 'Bring den Bündnisbrief nach Grauhall! Sammle unterwegs die verlorenen Schriftrollen und weich Kleptras Helfern aus.', a: [['hermes', 0.5, 0.86, 2.2, 1, 'run']] } ],
  [ { w: 1, sp: 'Kleptra', t: 'Mein Bronzestier war zu langsam? Dann holt dich der Sturmwidder – hoch über den Wolken!', a: [['kleptra', 0.66, 0.7, 1.6, -1], ['hermes', 0.26, 0.86, 1.8, 1]] },
    { w: 1, sp: 'Hermes', t: 'Über den Wolken bin ich zu Hause. Flügelsandalen an – los geht’s!', a: [['hermes', 0.5, 0.8, 2.3, 1, 'air']] } ],
  [ { w: 2, sp: 'Hermes', t: 'Der kürzeste Weg nach Grauhall führt … mitten durchs Schattenreich. Na toll.', a: [['hermes', 0.4, 0.86, 2.2, 1]] },
    { w: 2, sp: 'Kleptra', t: 'Krah-krah! Der Glutstier wartet schon. Gib mir das Siegel, dann darfst du umkehren!', a: [['kleptra', 0.66, 0.72, 1.6, -1], ['hermes', 0.24, 0.86, 1.8, 1]] } ],
  [ { w: 3, sp: 'Hermes', t: 'Geschafft! Nur noch die Küste entlang – dann sehe ich schon die Berge von Grauhall.', a: [['hermes', 0.36, 0.86, 2.2, 1], ['letter', 0.6, 0.5, 1]] },
    { w: 3, sp: 'Kleptra', t: 'Nicht so schnell! Meine Freundin Karkinos zwickt jeden Boten, der ihren Strand betritt!', a: [['kleptra', 0.7, 0.66, 1.5, -1], ['crab', 0.42, 0.9, 1.1, -1]] } ],
  [ { w: 4, sp: '', t: 'Kleptra hat sich in der alten Götterschmiede eingenistet – direkt vor den Toren von Grauhall. Ihr Nest funkelt vor gestohlenem Gold.', a: [['kleptra', 0.5, 0.74, 2, -1]] },
    { w: 4, sp: 'Hermes', t: 'Letzte Etappe. Der Brief kommt an – versprochen!', a: [['hermes', 0.42, 0.86, 2.3, 1], ['letter', 0.64, 0.5, 1.1]] } ],
];
const HM_STORY_END = [
  { w: 4, sp: 'Kleptra', t: 'Krah … mein schönes Siegel … Na gut, na gut! Ich such mir was anderes, das glänzt.', a: [['kleptra', 0.62, 0.86, 1.6, -1, 'sad'], ['hermes', 0.28, 0.86, 1.8, 1]] },
  { w: 0, sp: '', t: 'Am Tor von Grauhall öffnen die Zwerge den Bündnisbrief: Olymp und Grauhall sind ab heute Verbündete!', a: [['gate', 0.5, 0.92, 1], ['dwarf', 0.3, 0.74, 1.5, 1], ['hermes', 0.7, 0.9, 1.8, -1], ['letter', 0.5, 0.42, 1]] },
  { w: 0, sp: 'Hermes', t: 'Zugestellt! Die wichtigste Lieferung meines Lebens. Und jetzt … wird gefeiert!', a: [['dwarf', 0.32, 0.74, 1.5, 1, 'jump'], ['hermes', 0.62, 0.86, 2, -1, 'air'], ['confetti']] },
  { w: 0, sp: '', t: 'ENDE – Belohnung: 120 Juwelen + Runentruhe. Du kannst alle Level erneut spielen, Schriftrollen und Eilboten-Medaillen sammeln.', a: [['letter', 0.5, 0.55, 2], ['confetti']] },
];
function hxStory(S, pages, done, after) { if (!pages || !pages.length) return; S.phase = 'story'; S.sty = { pages, i: 0, t: 0, done, after: after || 'intro' }; }
function hmStoryTap(S) {
  const st = S.sty; if (!st) { S.phase = 'intro'; return; }
  if (st.t < 0.25) return; sfx('click');
  if (st.t * 70 < st.pages[st.i].t.length) { st.t = 99; return; } // erst Text ganz zeigen
  st.i++; st.t = 0;
  if (st.i >= st.pages.length) { S.phase = st.after; S.sty = null; if (st.done) st.done(); }
}
{
  const _d = hmDraw;
  hmDraw = function () {
    _d.apply(this, arguments);
    const S = HM.S; if (!S) return;
    const now = performance.now(); if (S.sty) S.sty.t += Math.min(0.1, (now - (HM.stLast || now)) / 1000); HM.stLast = now;
    if (S.phase === 'story' && S.sty) hxStoryDraw(HM.g, S);
  };
}
function hxWrap(g, txt, maxW) { const out = []; let line = ''; for (const w of txt.split(' ')) { const tst = line ? line + ' ' + w : w; if (g.measureText(tst).width > maxW && line) { out.push(line); line = w; } else line = tst; } if (line) out.push(line); return out; }
function hxActor(g, a, W, H, t) {
  const [k, fx, fy, sc, face, mode] = a, x = fx * W, y = fy * H;
  g.save(); g.translate(x, y);
  if (k === 'hermes') { const jy = mode === 'air' ? -Math.abs(Math.sin(t * 3)) * 30 : 0; g.translate(0, jy); g.scale(sc, sc); hmDrawHermes(g, face || 1, t, { run: mode === 'run' ? 1 : 0, air: mode === 'air' }); }
  else if (k === 'kleptra') { g.translate(0, mode === 'sad' ? 0 : Math.sin(t * 2.4) * 6); g.scale(-(face || -1) * sc, sc); hxMagpie(g, t, { crown: true, angry: mode !== 'sad', tuck: false, spread: false, coin: mode !== 'sad' }); }
  else if (k === 'crab') { g.scale(sc, sc); hxDrawCrab(g, { x: 0, y: 0, face: face || -1, st: 'walk' }, t); }
  else if (k === 'letter') { g.scale(sc, sc); g.rotate(Math.sin(t * 1.6) * 0.08); g.translate(0, Math.sin(t * 2) * 4);
    g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(0, 0, 4, 0, 0, 56); gl.addColorStop(0, 'rgba(255,230,140,.6)'); gl.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = gl; g.beginPath(); g.arc(0, 0, 56, 0, TAU); g.fill(); g.restore();
    g.fillStyle = hmLin(g, 0, -20, 0, 20, ['#fbf3dc', '#e8d8b0']); g.fillRect(-30, -20, 60, 40); g.lineWidth = 2; g.strokeStyle = HO; g.strokeRect(-30, -20, 60, 40);
    g.beginPath(); g.moveTo(-30, -20); g.lineTo(0, 4); g.lineTo(30, -20); g.strokeStyle = 'rgba(120,90,50,.7)'; g.lineWidth = 1.4; g.stroke();
    g.fillStyle = hmLin(g, 0, -6, 0, 14, ['#ffe27a', '#c88a1a']); g.beginPath(); g.arc(0, 4, 10, 0, TAU); g.fill(); g.lineWidth = 1.6; g.strokeStyle = HO; g.stroke();
    g.fillStyle = '#8a5210'; g.beginPath(); g.moveTo(1.6, -3); g.lineTo(-3, 5); g.lineTo(0, 5); g.lineTo(-1.6, 11); g.lineTo(3.4, 3); g.lineTo(0.4, 3); g.closePath(); g.fill();
    for (let i = 0; i < 4; i++) { const a = t * 2 + i * TAU / 4; g.fillStyle = `rgba(255,255,255,${0.5 + Math.sin(t * 5 + i) * 0.5})`; g.beginPath(); g.arc(Math.cos(a) * 42, Math.sin(a) * 26, 1.8, 0, TAU); g.fill(); } }
  else if (k === 'dwarf') { const jy = mode === 'jump' ? -Math.abs(Math.sin(t * 4)) * 24 : 0; try { drawDwarf(g, 0, jy, face || 1, sc * 1.4, outfitObj(), { t, weapon: null }); } catch (e) { } }
  else if (k === 'gate') { g.scale(1.1, 1.1); g.translate(0, -(HM_ROWS - 2) * HM_T); hmGoal(g, { L: { goalX: 0 }, t }); }
  else if (k === 'confetti') { g.restore(); g.save(); for (let i = 0; i < 40; i++) { const xx = (hmHash(i, 1) * W + Math.sin(t + i) * 20), yy = ((t * (60 + hmHash(i, 2) * 60) + hmHash(i, 3) * H) % H); g.save(); g.translate(xx, yy); g.rotate(t * 4 + i); g.fillStyle = ['#ffd34d', '#ff8ab0', '#8ad0ff', '#8aff9a', '#fff'][i % 5]; g.fillRect(-3, -1.6, 6, 3.2); g.restore(); } }
  g.restore();
}
function hxStoryDraw(g, S) {
  const st = S.sty, pg = st.pages[st.i]; if (!pg) return;
  const K = HM.cv.width / HM_VW, t = S.t; g.setTransform(K, 0, 0, K, 0, 0);
  g.fillStyle = 'rgba(8,4,2,.82)'; g.fillRect(0, HM_GY, HM_VW, HM_ROWS * HM_T);
  // Bild
  const px = 26, py = HM_GY + 22, pw = HM_VW - 52, ph = 300;
  g.save(); g.beginPath(); g.rect(px, py, pw, ph); g.clip(); g.translate(px, py);
  const sc = pw / HM_VWW; g.save(); g.translate(0, ph - HM_ROWS * HM_T * sc * 0.92); g.scale(sc, sc); hmBg(g, { w: pg.w, cam: st.i * 160 + t * 12, t }); g.restore();
  g.fillStyle = hmLin(g, 0, ph - 40, 0, ph, ['rgba(0,0,0,0)', 'rgba(0,0,0,.35)']); g.fillRect(0, ph - 40, pw, 40);
  const ap = Math.min(1, st.t * 3);
  g.globalAlpha = ap; for (const a of pg.a) hxActor(g, a, pw, ph, t); g.globalAlpha = 1;
  g.restore();
  g.lineWidth = 5; g.strokeStyle = '#c8901e'; g.strokeRect(px, py, pw, ph); g.lineWidth = 1.6; g.strokeStyle = HO; g.strokeRect(px - 2.5, py - 2.5, pw + 5, ph + 5);
  // Kapitel-Titel
  if (st.i === 0) { const ttl = st.pages === HM_STORY_END ? 'Finale: Ankunft in Grauhall' : `Kapitel ${HM_STORY.indexOf(st.pages) + 1}: ${HM_WORLDS[HM_STORY.indexOf(st.pages)].name}`;
    g.font = `900 22px ${HFG}`; g.textAlign = 'center'; const tw = g.measureText(ttl).width + 40; g.fillStyle = 'rgba(30,18,10,.85)'; g.fillRect(HM_VW / 2 - tw / 2, py + 8, tw, 34); g.strokeStyle = '#c8901e'; g.lineWidth = 2; g.strokeRect(HM_VW / 2 - tw / 2, py + 8, tw, 34); g.fillStyle = '#ffd34d'; g.fillText(ttl, HM_VW / 2, py + 32); }
  // Text
  const ty = py + ph + 22; hmPanel(g, 26, ty, HM_VW - 52, 220);
  let y = ty + 44; g.textAlign = 'left';
  if (pg.sp) { g.font = `900 24px ${HFG}`; g.fillStyle = pg.sp === 'Kleptra' ? '#8ad8ff' : '#ffd34d'; g.fillText(pg.sp, 52, y); y += 32; }
  g.font = `600 20px ${HF}`; g.fillStyle = '#fff3dc';
  const n = Math.floor(st.t * 70), txt = pg.t.slice(0, n);
  hxWrap(g, pg.t, HM_VW - 112).reduce((acc, line) => { const shown = Math.max(0, Math.min(line.length, txt.length - acc)); g.fillText(line.slice(0, shown), 52, y); y += 27; return acc + line.length + 1; }, 0);
  g.textAlign = 'right'; g.font = `800 18px ${HF}`; g.fillStyle = `rgba(255,220,120,${0.6 + Math.sin(t * 5) * 0.4})`; g.fillText(st.i < st.pages.length - 1 ? 'Weiter ▶' : 'Los geht’s ▶', HM_VW - 52, ty + 202);
  g.textAlign = 'left'; g.fillStyle = 'rgba(255,230,190,.5)'; g.font = `700 15px ${HF}`; g.fillText(`${st.i + 1} / ${st.pages.length}`, 52, ty + 202);
}

/* ---------- Belohnungen: Medaillen, Meilensteine, Finale ---------- */
const HM_MS = [
  { n: 6, gems: 30 }, { n: 12, chest: 1 }, { n: 18, tok: 5, runes: 8 }, { n: 24, chest: 2, gems: 40 }, { n: 30, cosm: 'hm_siegerkranz' },
  { n: 36, pet: 'botentaube' }, { n: 42, runes: 20, gold: 4000 }, { n: 48, chest: 3, gems: 80 }, { n: 54, tok: 10, gems: 60 }, { n: 60, pet: 'elsterkueken', gems: 150 },
];
function hxMsText(m) { return [m.gems ? `{gem} ${m.gems}` : '', m.gold ? `{gold} ${fmt(m.gold)}` : '', m.runes ? `{rune} ${m.runes}` : '', m.tok ? `{lcoin} ${m.tok}` : '', m.chest ? `{chest} ${CHESTS[m.chest].name}` : '', m.cosm ? `{star} ${KSX[m.cosm].name}` : '', m.pet ? `{star} ${PETS[m.pet].name}` : ''].filter(Boolean).join(' + '); }
function hxClaimMs() {
  const H = hmSave(); H.ms = H.ms || []; const n = hmAllStars(), got = [];
  HM_MS.forEach((m, i) => { if (n < m.n || H.ms.includes(i)) return; H.ms.push(i); got.push(m);
    if (m.gems) save.gems += m.gems; if (m.gold) save.gold += m.gold; if (m.runes) save.runes += m.runes; if (m.tok) save.slotCoins = (save.slotCoins || 0) + m.tok; if (m.chest) save.pending.push(m.chest);
    if (m.cosm && !save.cosm.includes(m.cosm)) save.cosm.push(m.cosm); if (m.pet && !save.pets.includes(m.pet)) save.pets.push(m.pet); });
  if (got.length) persist(); return got;
}
function hxMedals() { const H = hmSave(); let n = 0; for (let w = 0; w < HM_NW; w++) for (let l = 0; l < 4; l++) { const L = H.lv[hmKey(w, l)]; if (L && L.m) n++; } return n; }
{
  const _w = hmWin;
  hmWin = function (S) {
    _w.apply(this, arguments);
    const H = hmSave(), L = H.lv[hmKey(S.w, S.l)], rw = S.rw;
    rw.par = S.par; rw.medal = S.time <= S.par; rw.newMedal = false;
    if (rw.medal && !L.m) { L.m = 1; rw.newMedal = true; rw.runes += 3; rw.gold += 250; save.runes += 3; save.gold += 250;
      if (hxMedals() >= HM_NW * 4 && !save.cosm.includes('hm_blitzspur')) { save.cosm.push('hm_blitzspur'); rw.cosm.push('hm_blitzspur'); } }
    rw.ms = hxClaimMs();
    if (S.w === HM_NW - 1 && S.l === 3 && !(H.story && H.story.end)) { H.story = H.story || {}; H.story.end = 1; save.gems += 120; save.pending.push(3); rw.gems += 120; rw.ending = true; }
    persist(); updateMenu();
  };
  const _c = hmCard;
  hmCard = function (S) {
    if (!HM.on || HM.S !== S) return;
    if (S.rw && S.rw.ending && !S.endShown) { S.endShown = true; hxStory(S, HM_STORY_END, () => _c(S), 'won'); return; }
    _c.apply(this, arguments);
    const card = $('hmCard'), rw = S.rw; if (!card || !rw) return;
    const KN = { hm_muschelkrone: 'Muschelkrone (Kopf)', hm_elsternfluegel: 'Elsternflügel (Rücken)', hm_blitzspur: 'Blitzspur (Aura)', hm_siegerkranz: 'Siegerkranz (Kopf)' };
    card.querySelectorAll('.mgRec').forEach(el => { for (const k in KN) if (el.textContent.includes(k)) el.innerHTML = rich(`{star} Neu: ${KN[k]}`); });
    const stars = card.querySelector('.hmStars');
    if (stars) stars.insertAdjacentHTML('afterend', `<div class="hmMedal ${rw.medal ? 'on' : ''}"><span class="hmMedI">⏱</span><span><b>${rw.medal ? (rw.newMedal ? 'Eilboten-Medaille erhalten!' : 'Eilboten-Zeit geschafft') : 'Eilboten-Zeit verpasst'}</b><small>Ziel: unter ${rw.par} s · deine Zeit: ${S.time.toFixed(1)} s${rw.newMedal ? ' · +3 Runen, +250 Gold' : ''}</small></span></div>`);
    const got = card.querySelector('.mgGot');
    if (got && rw.ms && rw.ms.length) got.insertAdjacentHTML('afterend', rich(rw.ms.map(m => `<div class="mgRec hmMsRec">{star} Belohnungs-Pfad (${m.n} Rollen): ${hxMsText(m)}</div>`).join('')));
    if (typeof fixIcons === 'function') fixIcons(card);
  };
}
{ const _src = ksSource; ksSource = function (id) { if (/^hm_/.test(id)) { const w = ['hm_fluegelhut', 'hm_botentasche', 'hm_federwirbel', 'hm_muschelkrone', 'hm_elsternfluegel'].indexOf(id); if (w >= 0) return `{dice} Botenlauf: Boss von Welt ${w + 1} besiegen`; if (id === 'hm_siegerkranz') return '{dice} Botenlauf: 30 Schriftrollen'; if (id === 'hm_blitzspur') return '{dice} Botenlauf: alle Eilboten-Medaillen'; } return _src.apply(this, arguments); }; }

/* ---------- neue Kosmetik ---------- */
Object.assign(KSX, {
  hm_muschelkrone: { slot: 'head', anchor: true, rar: 3, name: 'Muschelkrone', desc: 'Perlen und Muscheln vom Strand der Riesenkrabbe – aus dem Botenlauf (Welt 4)',
    front(g, t) {
      g.beginPath(); g.ellipse(0, 3, 12, 3.2, 0, 0, TAU); fs(g, ksLin(g, 0, 6, '#5ad0e8', '#2a8ab0'), OL);
      for (const [x, s, r] of [[-8, 0.8, -0.4], [0, 1.1, 0], [8, 0.8, 0.4]]) { g.save(); g.translate(x, 1); g.rotate(r); g.scale(s, s); g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(-6, -12, 0, -14); g.quadraticCurveTo(6, -12, 6, 0); g.closePath(); g.lineWidth = 1; fs(g, ksLin(g, -14, 0, '#fff4ec', '#f0a898'), OL); g.strokeStyle = 'rgba(160,80,70,.6)'; g.lineWidth = 0.6; for (const dx of [-3, 0, 3]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(dx, -12); g.stroke(); } g.restore(); }
      for (let i = 0; i < 5; i++) { const x = -10 + i * 5; g.fillStyle = '#fff'; circ(g, x, 4, 1.6); }
      if (ksFx()) ksGlow(g, 0, -10, 8, '#bff4ff', 0.5 + Math.sin(t * 3) * 0.2); } },
  hm_elsternfluegel: { slot: 'back', rar: 4, name: 'Elsternflügel', desc: 'Schwarz-weiße Flügel mit blauem Schimmer – Kleptras Federn, aus dem Botenlauf (Welt 5)',
    back(g, t) { const f = Math.sin(t * 3) * 0.12;
      for (const s of [-1, 1]) { g.save(); g.translate(s * 4, -16); g.scale(s, 1); g.rotate(-0.3 + f);
        g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(10, -20, 30, -22); g.lineTo(26, -16); g.lineTo(32, -12); g.lineTo(24, -7); g.lineTo(28, -2); g.quadraticCurveTo(14, 6, 0, 6); g.closePath(); g.lineWidth = 1.2; fs(g, ksLin(g, -22, 6, '#2a3a7a', '#101218'), OL);
        g.beginPath(); g.moveTo(3, 0); g.quadraticCurveTo(10, -10, 18, -12); g.quadraticCurveTo(12, -3, 4, 3); g.closePath(); g.fillStyle = '#f4f6fa'; g.fill();
        g.strokeStyle = 'rgba(80,220,220,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(20, -18); g.lineTo(30, -20); g.stroke(); g.restore(); } } },
  hm_siegerkranz: { slot: 'head', anchor: true, rar: 3, name: 'Siegerkranz', desc: 'Goldener Lorbeer für 30 Schriftrollen im Botenlauf',
    front(g, t) { for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = Math.PI / 2 + s * (0.5 + i * 0.36); const x = Math.cos(a) * 12, y = 2 - Math.sin(a) * 4;
        g.save(); g.translate(x, y); g.rotate(a + s * 1.2); g.beginPath(); g.ellipse(0, 0, 4, 1.8, 0, 0, TAU); g.lineWidth = 0.8; fs(g, i % 2 ? '#ffd84a' : '#e8a820', OL); g.restore(); }
      if (ksFx()) { const a = t * 2; ksGlow(g, Math.cos(a) * 12, 2 - Math.sin(a) * 4, 4, '#fff0a0', 0.7); } } },
  hm_blitzspur: { slot: 'aura', rar: 4, name: 'Blitzspur', desc: 'Kleine Götterblitze zucken um dich – für alle Eilboten-Medaillen im Botenlauf',
    back(g, t) { this.z(g, t, false); }, front(g, t) { this.z(g, t, true); },
    z(g, t, front) { for (let i = 0; i < 5; i++) { const a = t * 2.4 + i * TAU / 5, s = Math.sin(a); if ((s > 0) !== front) continue; const x = Math.cos(a) * 22, y = -16 + s * 6;
        if (Math.sin(t * 9 + i * 3) < 0.2) continue;
        g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(1.6, -5); g.lineTo(-2.4, 0.6); g.lineTo(0.4, 0.6); g.lineTo(-1.6, 5); g.lineTo(2.8, -1); g.lineTo(0, -1); g.closePath(); g.lineWidth = 0.6; fs(g, '#ffe050', OL); g.restore();
        if (ksFx()) ksGlow(g, x, y, 6, '#ffe070', 0.6); } } },
});
/* Begleiter: Elsterküken (alle 60 Schriftrollen) */
function petMagChick(g, t, face, mv) {
  g.save(); g.scale(-(face || 1) * 0.42, 0.42); g.translate(0, 18); hxMagpie(g, t, { crown: false, coin: true, fast: mv }); g.restore();
}
if (typeof PETS !== 'undefined') {
  PETS.elsterkueken = { name: 'Elsterküken', rar: 4, fly: true, cs: 1.6, desc: 'Kleptras Küken hat die Seiten gewechselt – findet alles, was glänzt. Für alle 60 Schriftrollen im Botenlauf.', price: { gems: 1e15 }, draw: petMagChick, hmOnly: true };
  if (!PET_ORDER.includes('elsterkueken')) PET_ORDER.push('elsterkueken');
  PETS.botentaube.desc = 'Trägt deine Briefe – für 36 Schriftrollen in Hermes’ Botenlauf.';
  const _pc = petCard;
  petCard = function (id) { const h = _pc.apply(this, arguments); if (!PETS[id] || !PETS[id].hmOnly || petOwned(id)) return h; const n = id === 'elsterkueken' ? 60 : 36;
    return h.replace(/<button class="btn blue" data-buypet="[a-z]+"[\s\S]*?<\/button>/, `<span class="small dq petDq">{dice} Minispiel: ${n} Schriftrollen im Botenlauf</span>`).replace(/alle 36 Schriftrollen im Botenlauf/, '36 Schriftrollen im Botenlauf'); };
}

/* ---------- Menü-Vorschau: Hermes läuft Parkour durch alle Welten ---------- */
const HX_PK = { P: 1400, ground: [[0, 300, 0], [380, 640, 0], [640, 820, 36], [900, 1400, 0]],
  jumps: [[262, 402, 62], [470, 560, 52, 0, 0, 'stomp'], [560, 668, 74, 0, 36, 'flip'], [784, 934, 80, 36, 0, 'double'], [980, 1064, 58, 0, 0, 'bump'], [1196, 1336, 96, 0, 0, 'flip']] };
hmPreview = function (c) {
  if (!c) return; const g = c.getContext('2d'), W_ = c.width, H_ = c.height, t = time;
  g.setTransform(1, 0, 0, 1, 0, 0); const sc = H_ / 220; g.scale(sc, sc); const w = W_ / sc;
  const v = 150, PK = HX_PK, dist = t * v, loop = Math.floor(dist / PK.P), s = dist % PK.P, wo = loop % HM_NW, hx = w * 0.34, base = 184;
  g.save(); g.translate(0, -356); hmBg(g, { w: wo, cam: dist * 0.6, t }); g.restore();
  // Boden
  const gy = x => { const xx = ((x % PK.P) + PK.P) % PK.P; for (const [a, b, h] of PK.ground) if (xx >= a && xx < b) return base - h; return null; };
  const c0 = Math.floor((s - hx) / HM_T) - 1;
  for (let i = c0; i < c0 + w / HM_T + 3; i++) { const cx = i * HM_T, y = gy(cx + 1); if (y == null) continue; const L_ = gy(cx - HM_T + 1) !== y, R_ = gy(cx + HM_T + 1) !== y;
    for (let r = 0; y + r * HM_T < 230; r++) { const spr = hmGround(wo, r === 0, L_ && (r === 0 || gy(cx - HM_T + 1) == null || gy(cx - HM_T + 1) > y + r * HM_T), R_ && (r === 0 || gy(cx + HM_T + 1) == null || gy(cx + HM_T + 1) > y + r * HM_T), false, ((i % 6) + 6) % 6); g.drawImage(spr, cx - s + hx - spr.pad, y + r * HM_T - spr.pad, HM_T + spr.pad * 2, HM_T + spr.pad * 2); } }
  // Block, Münzen, Gegner, Rolle
  const sx = x => x - s + hx, inLoop = x => s > x;
  const bx = sx(1004); g.drawImage(hmBlockSpr(wo, inLoop(1022) ? 'used' : 'gold'), bx - 10, 64 - 10, HM_T + 20, HM_T + 20);
  if (inLoop(1022) && s < 1150) hmCoin(g, bx + 18, 50 - Math.min(40, (s - 1022) * 1.2), t * 3);
  for (let i = 0; i < 5; i++) { const x = 1110 + i * 22; if (!inLoop(x)) hmCoin(g, sx(x), 150, t + i * 0.2); }
  for (let i = 0; i < 3; i++) { const x = 300 + i * 24; if (!inLoop(x)) hmCoin(g, sx(x + 30), 120 - Math.sin(i / 2 * Math.PI) * 18, t + i * 0.3); }
  const ex = 560 - Math.min(40, Math.max(0, s - 400)) * 0.3; g.save(); g.translate(sx(ex), base); g.scale(1.3, 1.3); if (inLoop(556)) { g.globalAlpha = Math.max(0, 1 - (s - 556) / 60); g.scale(1.3, 0.35); } hmDrawEnt(g, { k: 'walk', x: 0, y: 0, face: -1 }, wo, t); g.restore();
  if (!inLoop(1290)) hmDrawScroll(g, sx(1290), 70 + Math.sin(t * 2) * 5, t, false);
  // Hermes
  const hxC = s; let y = gy(hxC + 2) ?? base, air = false, rot = 0, J = null;
  for (const j of PK.jumps) if (hxC >= j[0] && hxC < j[1]) J = j;
  if (J) { const u = (hxC - J[0]) / (J[1] - J[0]); air = true; const y0 = base - (J[3] || 0), y1 = base - (J[4] || 0);
    y = y0 + (y1 - y0) * u - 4 * J[2] * u * (1 - u); if (J[5] === 'flip') rot = u * TAU; if (J[5] === 'double' && u > 0.45) { y -= Math.sin((u - 0.45) / 0.55 * Math.PI) * 30; for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(hx - 10 - k * 8, y - 4 + k * 3, 5, 2, k, 0, TAU); g.fill(); } } }
  if (air) { g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(hx - 24 - k * 10, y - 20 - k * 8); g.lineTo(hx - 44 - k * 10, y - 20 - k * 8); g.stroke(); } }
  g.save(); g.translate(hx, y); if (rot) { g.translate(0, -30); g.rotate(rot); g.translate(0, 30); } g.scale(1.5, 1.5); hmDrawHermes(g, 1, t, { run: air ? 0 : 1, air, wings: J && J[5] === 'double' }); g.restore();
  // Welt-Schild
  g.font = `900 13px ${HF}`; g.textAlign = 'left'; const lab = `Welt ${wo + 1}: ${HM_WORLDS[wo].name}`, tw = g.measureText(lab).width + 16;
  g.fillStyle = 'rgba(30,18,10,.75)'; g.fillRect(8, 8, tw, 22); g.strokeStyle = '#c8901e'; g.lineWidth = 1.4; g.strokeRect(8, 8, tw, 22); g.fillStyle = '#ffd34d'; g.fillText(lab, 16, 24);
};

/* ---------- Menü-Seite ---------- */
const HX_THUMB_BG = new Map();
function hxThumbKey(c) { return c.dataset.w + '|' + c.width + 'x' + c.height; }
function hxBossThumb(c) {
  const w = +c.dataset.w, g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
  const t = time; g.save(); g.scale(c.width / 160, c.height / 120);
  // 7.4.6: Hintergrund einmal pro Welt als Bild merken (vorher jedes Bild komplett neu mit allen Ebenen gemalt)
  const key = hxThumbKey(c); let bgc = HX_THUMB_BG.get(key);
  if (!bgc) { bgc = document.createElement('canvas'); bgc.width = c.width; bgc.height = c.height; const bg = bgc.getContext('2d'); bg.scale(c.width / 160 * 0.4, c.height / 120 * 0.4); hmBg(bg, { w, cam: 0, t: 0 }); HX_THUMB_BG.set(key, bgc); }
  g.drawImage(bgc, 0, 0, 160, 120);
  const B = { x: 80, y: 110, face: -1, st: 'walk', hp: 1, max: 1, inv: 0, gy: 110 };
  if (w === 4) { B.y = 104; B.gy = 112; g.save(); g.translate(80, 100); g.scale(0.8, 0.8); g.translate(-80, -100); hxDrawMagpie(g, B, t); g.restore(); }
  else { g.save(); g.translate(80, 110); g.scale(0.85, 0.85); g.translate(-80, -110); hmDrawBoss(g, B, w, t); g.restore(); }
  g.restore();
}
hmRenderPage = function () {
  const H = hmSave(), n = hmAllStars(), NS = HM_NW * 12, med = hxMedals(); H.ms = H.ms || [];
  const WR = ['hm_fluegelhut', 'hm_botentasche', 'hm_federwirbel', 'hm_muschelkrone', 'hm_elsternfluegel'];
  const chap = Object.keys(H.story || {}).filter(k => k !== 'end').length;
  const worlds = HM_WORLDS.map((W, w) => {
    const open = hmUnlocked(w, 0);
    const lv = [0, 1, 2, 3].map(l => { const un = hmUnlocked(w, l), d = hmDone(w, l), st = hmStars(w, l), L = H.lv[hmKey(w, l)] || {};
      return `<button class="hmLv${d ? ' done' : ''}${un ? '' : ' lock'}${l === 3 ? ' boss' : ''}" data-hw="${w}" data-hl="${l}" ${un ? '' : 'disabled'}><b>${l === 3 ? '{skull}' : l + 1}</b><span>${un ? (l === 3 ? 'Boss' : HM_LVN[w][l]) : '{lock}'}</span><i>${[0, 1, 2].map(i => `<em class="${i < st ? 'on' : ''}">📜</em>`).join('')}</i><u class="${L.m ? 'on' : ''}">⏱${L.best ? ' ' + L.best.toFixed(0) + 's' : ''}</u></button>`; }).join('');
    const sum = [0, 1, 2, 3].reduce((a, l) => a + hmStars(w, l), 0), own = save.cosm.includes(WR[w]);
    return `<div class="hmWorld${open ? '' : ' wlock'}" style="--wc:${W.col}">
      <div class="hmWTop"><canvas class="hmBossC" data-w="${w}" width="160" height="120"></canvas>
        <div class="hmWInfo"><div class="hmWH"><b>Welt ${w + 1}: ${W.name}</b><span>${sum}/12 📜</span></div><div class="small">${W.sub}</div>
        <div class="small hmBossN">{skull} Boss: <b>${W.boss}</b></div>
        ${H.story && H.story[w] ? `<button class="btn mini hmStoryB" data-story="${w}">📖 Kapitel ${w + 1} ansehen</button>` : ''}</div></div>
      <div class="hmLvs">${lv}</div>
      <div class="hmWR"><canvas class="ksv hmCosC" data-k="${WR[w]}" width="64" height="64"></canvas><span class="small">Boss-Belohnung<br><b>${KSX[WR[w]].name}</b> <i>(${({ head: 'Kopf', back: 'Rücken', aura: 'Aura' })[KSX[WR[w]].slot]})</i></span>${own ? '<span class="hmOwn">{check}</span>' : ''}</div></div>`;
  }).join('');
  const nxt = HM_MS.find((m, i) => !H.ms.includes(i));
  const path = HM_MS.map((m, i) => { const got = H.ms.includes(i), reach = n >= m.n; const ic = m.pet ? '🕊️' : m.cosm ? '👑' : m.chest ? '{chest}' : m.tok ? '{lcoin}' : m.runes ? '{rune}' : '{gem}';
    return `<div class="hmMs${got ? ' got' : reach ? ' reach' : ''}"><div class="hmMsI">${m.pet || m.cosm ? `<canvas class="${m.pet ? 'hmPetC' : 'ksv'}" data-k="${m.pet || m.cosm}" width="56" height="56"></canvas>` : ic}</div><b>${m.n} 📜</b><span>${hxMsText(m)}</span>${got ? '<em>{check}</em>' : ''}</div>`; }).join('');
  return `<div class="mgHero hmHero">
      <div class="mgHeroTop"><b>Hermes’ Botenlauf</b><span class="small">Jump & Run · Story: Der Bündnisbrief</span></div>
      <canvas class="hmPrev" width="640" height="300"></canvas>
      <div class="mgStats"><div><b>${n}/${NS}</b><span>📜 Rollen</span></div><div><b>${Object.values(H.lv).filter(x => x.done).length}/${HM_NW * 4}</b><span>Level</span></div><div><b>${med}/${HM_NW * 4}</b><span>⏱ Medaillen</span></div><div><b>${H.bossW}</b><span>Boss-Siege</span></div></div>
      <div class="hmStory"><span class="hmStI">📜</span><div><b>Der Bündnisbrief</b><span class="small">Hermes soll einen versiegelten Brief vom Olymp nach Grauhall bringen – doch die diebische Elster Kleptra will das goldene Siegel! ${H.story && H.story.end ? '<b class="ok">Geschichte abgeschlossen {check}</b>' : `Kapitel ${Math.min(HM_NW, chap + 1)} von ${HM_NW}`}</span></div></div>
      <div class="small center">Glücksmünzen heute: ${mgSave().dayTok} / ${MG_TOK_CAP}</div>
    </div>
    <div class="sec">{star} Belohnungs-Pfad <span class="small">${n} / 60 Schriftrollen${nxt ? ` · nächste bei ${nxt.n}` : ' · alles erhalten!'}</span></div>
    <div class="hmPathBar"><i style="width:${Math.min(100, n / 60 * 100)}%"></i></div>
    <div class="hmPath">${path}</div>
    <div class="sec">{gold} Pro Level</div>
    <div class="hmRwGrid">
      <div class="hmRwC"><span class="chip">{gem} + {chest}</span><span>Juwelen & Truhe beim ersten Abschluss</span></div>
      <div class="hmRwC"><span class="chip">{rune} Runen</span><span>für jede neue Schriftrolle 📜</span></div>
      <div class="hmRwC"><span class="chip">⏱ Medaille</span><span>Eilboten-Zeit schlagen: +3 {rune} +250 {gold}</span></div>
      <div class="hmRwC"><span class="chip">{gold} + {lcoin}</span><span>bei jedem Lauf – Münzen zählen!</span></div>
      <div class="hmRwC"><span class="chip">{star} Kosmetik</span><span>für jeden Welt-Boss</span></div>
      <div class="hmRwC"><span class="chip">{skull} Finale</span><span>120 {gem} + Runentruhe</span></div>
    </div>
    <div class="sec">{map} Welten</div>
    ${worlds}
    <div class="sec">{star} Power-ups</div>
    <div class="mgLeg">${[['laurel', 'Lorbeerkranz – fängt einen Treffer ab'], ['wings', 'Flügelsandalen – Doppelsprung & Gleiten'], ['bolt', 'Blitz – mit ⚡ werfen'], ['nectar', 'Nektar – kurz unverwundbar']].map(([k, txt]) => `<div class="mgLegI"><canvas class="hmPwC" width="120" height="70" data-k="${k}"></canvas><span>${txt}</span></div>`).join('')}</div>
    <div class="small center hint">Tipp: Spring nacheinander auf mehrere Gegner, ohne zu landen – das gibt eine Kombo!</div>`;
};
{
  const _rm = renderMinis;
  renderMinis = function () {
    _rm.apply(this, arguments);
    if (save.mgSel !== 'hermes') return;
    const pb = $('pageBody'); hxClaimMs();
    pb.querySelectorAll('[data-story]').forEach(b => b.onclick = () => { sfx('click'); HM.forceStory = +b.dataset.story; hmOpen(+b.dataset.story, 0); });
    // 7.4.6: Boss-Bilder nicht alle beim Öffnen bauen – schon gebaute sofort, neue beim Hinscrollen (eins pro Takt)
    pb.querySelectorAll('canvas.hmBossC').forEach(c => { if (HX_THUMB_BG.has(hxThumbKey(c))) hxBossThumb(c); else if (typeof CV_IO !== 'undefined' && CV_IO) { c._vis = false; CV_IO.observe(c); } else hxBossThumb(c); });
    pb.querySelectorAll('canvas.hmPetC').forEach(c => { const g = c.getContext('2d'); g.clearRect(0, 0, 56, 56); try { petDrawAt(g, c.dataset.k, 28, 34, 1.6, 1, 0.3, false); } catch (e) { } });
    const bsel = pb.querySelector('[data-mgsel="hermes"] small'); if (bsel) bsel.innerHTML = rich(`${hmAllStars()}/60 📜`);
    if (typeof ksPaint === 'function') ksPaint(pb);
    if (typeof fixIcons === 'function') fixIcons(pb);
  };
}
setInterval(() => { if (state === 'menu' && curTab === 'minis' && !HM.on && save.mgSel === 'hermes') { const pb = $('pageBody'); if (!pb) return; let built = 0; pb.querySelectorAll('canvas.hmBossC').forEach(c => { if (typeof cvVisible === 'function' && !cvVisible(c)) return; if (!HX_THUMB_BG.has(hxThumbKey(c)) && built++) return; hxBossThumb(c); }); } }, 80);

/* ---------- 7.4.4: Übergang zum nächsten Level ----------
   Statt sofort umzuschalten: Eine Blende zieht sich um Hermes zusammen, eine Titelkarte mit Welt, Level
   und einem geflügelten Brief erscheint, dann öffnet sich die Blende um Hermes im neuen Level. */
function hmHeroScr(S) {
  const p = S && S.p; if (!p) return { x: HM_VW / 2, y: HM_GY + 288 };
  return { x: clamp((p.x - (S.cam || 0)) * HM_Z, 40, HM_VW - 40), y: clamp(HM_GY + (p.y - 24 - (S.camY || 0)) * HM_Z, HM_GY + 40, HM_GY + HM_ROWS * HM_T - 40) };
}
function hmGoTo(w, l, again) {
  if (HM.tr || !HM.on) return; const card = $('hmCard'); if (card) card.classList.add('hidden');
  HM.tr = { t: 0, w, l, again, hold: again ? 0.3 : 0.95, c0: hmHeroScr(HM.S), c1: null, swapped: false, last: performance.now() };
  if (typeof sfx === 'function') sfx('hmpow');
}
function hmEase(k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }
function hmTransDraw(g, T) {
  const K = HM.cv.width / HM_VW, R = 1150, C = 0.5, O = 0.6; g.setTransform(K, 0, 0, K, 0, 0);
  let r, c, a;
  if (T.t < C) { r = R * (1 - hmEase(T.t / C)); c = T.c0; a = 0; }
  else if (T.t < C + T.hold) { r = 0; c = T.c1; a = Math.min(1, (T.t - C) / 0.22); }
  else { const k = (T.t - C - T.hold) / O; r = R * hmEase(k) * hmEase(k); c = T.c1; a = clamp(1 - k * 1.8, 0, 1); }
  g.save();
  g.beginPath(); g.rect(0, 0, HM_VW, HM_VH); if (r > 0.5) g.arc(c.x, c.y, r, 0, TAU);
  const bg = g.createLinearGradient(0, 0, 0, HM_VH); bg.addColorStop(0, '#1c1436'); bg.addColorStop(0.55, '#120c22'); bg.addColorStop(1, '#080510');
  g.fillStyle = bg; g.fill('evenodd');
  if (r > 0.5 && r < R * 0.98) { // goldener Rand der Blende
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,200,90,.28)'; g.lineWidth = 16; g.beginPath(); g.arc(c.x, c.y, r + 4, 0, TAU); g.stroke();
    g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#ffd34d'; g.lineWidth = 4; g.beginPath(); g.arc(c.x, c.y, r + 2, 0, TAU); g.stroke();
    g.strokeStyle = HO; g.lineWidth = 2; g.beginPath(); g.arc(c.x, c.y, r + 5, 0, TAU); g.stroke();
  }
  if (a > 0.01) {
    const w = T.w, l = T.l, cx = HM_VW / 2, ht = T.t - C;
    g.globalAlpha = a; g.textAlign = 'center';
    // kleine Sterne
    for (let i = 0; i < 26; i++) { const x = (i * 97.3) % HM_VW, y = 120 + (i * 151.7) % 700, tw = 0.4 + 0.6 * Math.abs(Math.sin(ht * 2 + i)); g.fillStyle = `rgba(255,240,200,${0.5 * tw})`; g.fillRect(x, y, 2, 2); }
    g.font = `800 20px ${HF}`; g.fillStyle = '#c8b8e8'; g.fillText(`Welt ${w + 1}`, cx, 350);
    g.font = `900 44px ${HFG}`; g.lineWidth = 6; g.strokeStyle = HO; g.strokeText(HM_WORLDS[w].name, cx, 402); g.fillStyle = '#ffd34d'; g.fillText(HM_WORLDS[w].name, cx, 402);
    const sub = l === 3 ? `Boss: ${HM_WORLDS[w].boss}` : `Level ${l + 1} · ${(typeof HM_LVN !== 'undefined' && HM_LVN[w] && HM_LVN[w][l]) || ''}`;
    g.font = `700 23px ${HF}`; g.fillStyle = '#fff3dc'; g.fillText(sub, cx, 444);
    // Fortschritt in der Welt
    for (let i = 0; i < 4; i++) { const x = cx - 75 + i * 50, y = 492, cur = i === l, done = typeof hmDone === 'function' && hmDone(w, i);
      g.beginPath(); g.arc(x, y, cur ? 11 + Math.sin(ht * 7) * 1.5 : 8, 0, TAU); g.fillStyle = cur ? '#ffd34d' : done ? '#c89a3a' : 'rgba(255,255,255,.14)'; g.fill(); g.lineWidth = 2; g.strokeStyle = HO; g.stroke();
      if (i < 3) { g.fillStyle = 'rgba(255,220,150,.35)'; g.fillRect(x + 13, y - 1.5, 24, 3); } }
    // geflügelter Brief fliegt quer durchs Bild
    const fk = clamp(ht / (T.hold + 0.35), 0, 1), bx = -50 + fk * (HM_VW + 100), by = 590 + Math.sin(fk * 9) * 16, fl = Math.sin(ht * 26);
    g.save(); g.translate(bx, by); g.rotate(Math.cos(fk * 9) * 0.12);
    for (const s of [-1, 1]) { g.save(); g.translate(s * 2, -9); g.scale(s, 1); g.rotate(-0.5 - fl * 0.45); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(10, -18, 28, -16); g.quadraticCurveTo(22, -9, 26, -5); g.quadraticCurveTo(14, -3, 18, 1); g.quadraticCurveTo(8, 3, 0, 2); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = HO; g.stroke(); g.restore(); }
    g.beginPath(); g.rect(-18, -11, 36, 24); g.fillStyle = '#f4e6c0'; g.fill(); g.lineWidth = 2; g.strokeStyle = HO; g.stroke();
    g.beginPath(); g.moveTo(-18, -11); g.lineTo(0, 3); g.lineTo(18, -11); g.stroke();
    g.beginPath(); g.arc(0, 3, 4.2, 0, TAU); g.fillStyle = '#c0281e'; g.fill(); g.stroke();
    g.restore();
    for (let i = 1; i < 6; i++) { const tx = bx - i * 14, ty = 590 + Math.sin((fk - i * 0.025) * 9) * 16; g.fillStyle = `rgba(255,220,120,${0.35 - i * 0.05})`; g.beginPath(); g.arc(tx, ty, 3.4 - i * 0.4, 0, TAU); g.fill(); }
    g.globalAlpha = 1;
  }
  g.restore();
}
{
  const _d = hmDraw;
  hmDraw = function () {
    const T = HM.tr;
    if (T) { const now = performance.now(); T.t += Math.min(0.05, Math.max(0, (now - T.last) / 1000)); T.last = now;
      if (!T.swapped && T.t >= 0.5) { T.swapped = true; hmStart(T.w, T.l); T.c1 = hmHeroScr(HM.S); }
      if (T.t >= 0.5 + T.hold + 0.6) HM.tr = null; }
    _d.apply(this, arguments);
    if (T && HM.tr === T) hmTransDraw(HM.g, T);
  };
  // Während der Blende keine Eingaben (sonst startet das neue Level schon unter dem Vorhang)
  const _o = hmOpen;
  hmOpen = function () { HM.tr = null; const r = _o.apply(this, arguments); if (HM.ov) HM.ov.addEventListener('pointerdown', e => { if (HM.tr) { e.stopPropagation(); e.preventDefault(); } }, true); return r; };
  const _c = hmCard;
  hmCard = function (S) {
    _c.apply(this, arguments);
    const nx = $('hmNext'), ag = $('hmAgain'); if (!HM.on || HM.S !== S) return;
    const next = S.l < 3 ? [S.w, S.l + 1] : S.w < HM_WORLDS.length - 1 ? [S.w + 1, 0] : null;
    if (nx && next) nx.onclick = () => { sfx('click'); hmGoTo(next[0], next[1], false); };
    if (ag) ag.onclick = () => { sfx('click'); hmGoTo(S.w, S.l, true); };
  };
  const _cl = hmClose;
  hmClose = function () { HM.tr = null; return _cl.apply(this, arguments); };
}
