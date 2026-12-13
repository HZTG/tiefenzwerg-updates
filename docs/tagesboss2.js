'use strict';
/* ===== Tiefenzwerg 6.7 – Tagesboss neu: Der Ahnenkoloss =====
   Ein eigener Arena-Kampf statt drei Räumen mit bekannten Bossen:
   · Ahnenhalle: runde Granithalle, vier Säulen als Deckung, Feuerschalen im Tageselement
   · Runenkerne: Solange Kerne leuchten, ist der Koloss gepanzert (−75 % Schaden).
     Alle Kerne zerschlagen → er wankt 5,5 s und nimmt 2,5-fachen Schaden.
   · Drei Phasen mit neuen Angriffen; jede neue Phase schenkt eine Runenwahl.
   · Tageselement (Glut, Frost, Sturm, Moor) färbt Halle & Koloss und bestimmt seinen Spezialangriff. */
const DB2_EL = {
  glut: { name: 'Glut', boss: 'Glutkoloss', c: '255,120,40', hex: '#ff7a2a', hex2: '#ffd27a', txt: 'legt brennende Glutfelder' },
  frost: { name: 'Frost', boss: 'Frostkoloss', c: '140,210,255', hex: '#8ad2ff', hex2: '#e6f8ff', txt: 'feuert Eissplitter-Spiralen' },
  sturm: { name: 'Sturm', boss: 'Sturmkoloss', c: '190,160,255', hex: '#b6a0ff', hex2: '#f0e8ff', txt: 'ruft Blitzeinschläge herab' },
  moor: { name: 'Moor', boss: 'Moorkoloss', c: '120,220,110', hex: '#7ae06a', hex2: '#d8ffc8', txt: 'lässt Giftblasen platzen' },
};
const DB2_ELS = Object.keys(DB2_EL);
function db2ElId() { const D = dbState(); if (!DB2_EL[D.el]) { D.el = DB2_ELS[(dbSeed(D.day) >>> 3) % DB2_ELS.length]; persist(); } return D.el; }
function db2El() { return DB2_EL[db2ElId()]; }

Object.assign(EN, {
  koloss: { name: 'Ahnenkoloss', r: 44, hp: 1000, dmg: 50, speed: 36, xp: 0, gold: 0, boss: true, jewels: 0 },
  kolossKern: { name: 'Runenkern', r: 14, hp: 100, dmg: 0, speed: 0, xp: 0, gold: 0 },
});
let K2B = null; // Zustand des Kolosses im laufenden Kampf

/* ---------- Ablauf: eine Arena, ein Kampf ---------- */
{
  const _rk = rk; rk = function () { if (run && run.daily) return ROOMS; return _rk.apply(this, arguments); };
  const _mr = moreRooms; moreRooms = function () { if (run && run.daily) return false; return _mr.apply(this, arguments); };
  const _sd = startDaily;
  startDaily = function () {
    K2B = null;
    _sd.apply(this, arguments);
    if (run && run.daily) { levelQueue = 2; setTimeout(() => { if (state === 'play' && levelQueue > 0) showLevelUp(); }, 700);
      const E = db2El(); setTimeout(() => { if (state === 'play' && run && run.daily) toast(`{warn} Zerschlage die Runenkerne – dann wankt der Koloss!`, '#ffcf6b'); }, 2200);
      toast(`{skull} ${E.boss} erwacht – Stufe ${run.daily.lvl}`, E.hex2); }
  };
  const _dr = dbReward;
  dbReward = function (L) { const r = _dr.apply(this, arguments); r.gems = Math.round(r.gems * 1.3); r.gold = Math.round(r.gold * 1.25); r.coins = 3; r.runes = 4 + Math.floor(L / 12); return r; };
  const _er = endRun;
  endRun = function (win) {
    const daily = run && run.daily, wonBefore = dbState().won;
    const out = _er.apply(this, arguments);
    try { if (daily && win && !wonBefore && lastReward && lastReward.daily) { save.runes += lastReward.daily.runes || 0; persist(); } } catch (e) { }
    return out;
  };
}

/* ---------- Arena aufbauen ---------- */
function db2Pillars() {
  const s = 46, xs = [R.x + 70, R.x + R.w - 70 - s], ys = [R.y + R.h * 0.44, R.y + R.h * 0.7];
  const o = []; for (const y of ys) for (const x of xs) o.push({ x, y, w: s, h: s, kind: 'saeule', seed: Math.random() * 1000 });
  return o;
}
{
  const _br = buildRoom;
  buildRoom = function () {
    const r = _br.apply(this, arguments);
    if (!run || !run.daily) return r;
    enemies = []; hazards = []; ebullets = []; pickups = [];
    if (typeof roomZones !== 'undefined') roomZones = [];
    toasts = toasts.filter(t => !/erwacht|stellt sich|Beute möglich/.test(t.txt)); setTimeout(() => { if (run && run.daily) toasts = toasts.filter(t => !/Beute möglich/.test(t.txt)); }, 50);
    obstacles = db2Pillars();
    floorCanvas = renderFloor();
    p.x = W / 2; p.y = R.y + R.h - 70;
    const D = dbState(), M = run.daily.mod || {}, wins = Math.min(30, D.wins || 0), E = db2El();
    const b = baseStats(), dps = Math.max(10, b.atk * b.aspd * (1 + b.crit * (b.critMul - 1)));
    const e = spawnEnemy('koloss', W / 2, R.y + 190, 1.2);
    e.maxHp = e.hp = dps * 95 * (1 + wins * 0.035) * (M.hp || 1);
    e.dmg = p.maxHp * 0.15 * (1 + wins * 0.012) * (M.dmg || 1);
    e.speed *= M.spd || 1; e.name = E.boss; e.daily = true; e.sc = 1;
    K2B = { e, ph: 1, i: 0, cd: 2.2, stag: 0, inv: 0, cores: [], coreHp: dps * 3.5 * (1 + wins * 0.02), fists: [{ x: e.x - 78, y: e.y + 30, st: 'idle', t: 0 }, { x: e.x + 78, y: e.y + 30, st: 'idle', t: 0 }], wake: 1.2, E, bursts: [] };
    db2Cores();
    return r;
  };
}
function db2Cores() {
  const K = K2B; if (!K) return;
  for (const c of K.cores) if (c.hp > 0) { c.hp = 0; const i = enemies.indexOf(c); if (i >= 0) enemies.splice(i, 1); }
  K.cores = [];
  for (let s = 0; s < 3; s++) {
    const c = spawnEnemy('kolossKern', K.e.x, K.e.y, 0.5); c.maxHp = c.hp = K.coreHp * (1 + (K.ph - 1) * 0.3); c.slot = s; c.kern = true; c.passive = false; c.name = 'Runenkern';
    K.cores.push(c);
  }
  db2PlaceCores();
}
function db2PlaceCores() {
  const K = K2B; if (!K) return; const e = K.e;
  for (const c of K.cores) { if (c.hp <= 0) continue; const P = c.slot === 0 ? { x: e.x, y: e.y - 2 + (K.stag > 0 ? 14 : 0) } : K.fists[c.slot - 1]; c.x = P.x; c.y = P.y; c.vx = c.vy = 0; }
}

/* ---------- Kampfsystem ---------- */
AI.kolossKern = function () { };
const DB2_PATS = { 1: ['slam', 'fan', 'slam', 'wave'], 2: ['slam', 'beam', 'element', 'fan', 'slam', 'wave'], 3: ['slam', 'element', 'rocks', 'beam', 'doubleslam', 'wave', 'element'] };
AI.koloss = function (e, dt, sm) {
  const K = K2B; if (!K || K.e !== e) return;
  const E = K.E, rgb = E.c;
  // Schweben: langsam über der Hallenmitte, folgt dem Spieler seitlich
  const tx = clamp(p.x, R.x + 120, R.x + R.w - 120), ty = R.y + 170 + Math.sin(time * 0.7) * 18;
  if (K.stag <= 0) mv(e, (tx - e.x) * 0.6 * dt * sm, (ty - e.y) * 0.8 * dt * sm);
  K.inv = Math.max(0, K.inv - dt);
  if (K.wake > 0) { K.wake -= dt; db2Fists(dt); db2PlaceCores(); return; }
  // Phasen
  const f = e.hp / e.maxHp, ph = f < 0.33 ? 3 : f < 0.66 ? 2 : 1;
  if (ph > K.ph) {
    K.ph = ph; K.inv = 1.6; K.cd = 2.0; K.stag = 0; ebullets = [];
    shake = 14; sfx('boom'); effects.push({ type: 'ring', x: e.x, y: e.y, r: 220, life: 0.8, max: 0.8, col: rgb });
    toast(ph === 2 ? `{warn} Phase 2: Der ${E.boss} entfesselt sein ${E.name}!` : '{warn} Phase 3: Die Halle bebt!', E.hex2);
    db2Cores();
    const M = run.daily.mod || {}, n = (ph === 2 ? 3 : 4) + (M.horde ? 2 : 0), pool = CH.enemies.slice(0, 4);
    for (let i = 0; i < n; i++) { const s = findSpawn(); spawnEnemy(pick(pool), s.x, s.y, 1.0); }
    levelQueue++; setTimeout(() => { if (state === 'play' && levelQueue > 0) showLevelUp(); }, 900);
  }
  // Wanken
  if (K.stag > 0) {
    K.stag -= dt; for (const F of K.fists) { F.st = 'idle'; }
    if (Math.random() < dt * 8) spark(e.x + rand(-30, 30), e.y + rand(-20, 30), '#d8c8b0', 2, 80, 2, 0.4);
    if (K.stag <= 0) { db2Cores(); K.cd = 1.2; toast('{warn} Die Runenkerne glühen wieder!', E.hex2); effects.push({ type: 'ring', x: e.x, y: e.y, r: 140, life: 0.5, max: 0.5, col: rgb }); }
    db2Fists(dt); db2PlaceCores(); return;
  }
  // Salven abarbeiten
  for (let i = K.bursts.length - 1; i >= 0; i--) { const B = K.bursts[i]; B.t -= dt; if (B.t <= 0) { B.fn(); K.bursts.splice(i, 1); } }
  K.cd -= dt;
  if (K.cd <= 0 && K.fists.every(F => F.st === 'idle')) {
    const L = DB2_PATS[K.ph], pat = L[K.i++ % L.length];
    db2Attack(e, pat);
    K.cd = [0, 1.7, 1.35, 1.05][K.ph];
  }
  db2Fists(dt); db2PlaceCores();
};
function db2Later(t, fn) { if (K2B) K2B.bursts.push({ t, fn }); }
function db2Slam(F, x, y, dmg, ring) {
  const K = K2B, rgb = K.E.c;
  x = clamp(x, R.x + 30, R.x + R.w - 30); y = clamp(y, R.y + 40, R.y + R.h - 30);
  F.st = 'rise'; F.t = 0.85; F.tx = x; F.ty = y; F.ox = F.x; F.oy = F.y; F.ring = ring;
  addHz({ type: 'circle', x, y, r: 62, t: 0.85, dmg, rgb });
}
function db2Fists(dt) {
  const K = K2B, e = K.e;
  K.fists.forEach((F, i) => {
    const hx = e.x + (i ? 78 : -78), hy = e.y + 30 + Math.sin(time * 2 + i) * 5 + (K.stag > 0 ? 40 : 0);
    if (F.st === 'idle') { F.x += (hx - F.x) * Math.min(1, dt * 6); F.y += (hy - F.y) * Math.min(1, dt * 6); }
    else if (F.st === 'rise') {
      F.t -= dt; const k = 1 - clamp(F.t / 0.85, 0, 1);
      F.x = F.ox + (F.tx - F.ox) * Math.min(1, k * 1.4); F.y = F.oy + (F.ty - F.oy) * Math.min(1, k * 1.4) - Math.sin(Math.min(1, k) * Math.PI) * 60;
      if (F.t <= 0) {
        F.st = 'down'; F.t = 0.75; F.x = F.tx; F.y = F.ty; shake = Math.max(shake, 9);
        spark(F.x, F.y, '#d8c8b0', 12, 220, 4, 0.5);
        if (F.ring) { const n = F.ring, a0 = rand(0, TAU); for (let k2 = 0; k2 < n; k2++) { const b = shootE(e, a0 + k2 * TAU / n, 150, 9); b.x = F.x; b.y = F.y; } }
      }
    } else if (F.st === 'down') { F.t -= dt; if (F.t <= 0) F.st = 'idle'; }
  });
}
function db2Attack(e, pat) {
  const K = K2B, E = K.E, rgb = E.c, ph = K.ph, D = e.dmg;
  const fist = K.fists[K.i % 2];
  if (pat === 'slam') db2Slam(fist, p.x, p.y, D * 1.1, 6 + ph * 2);
  else if (pat === 'doubleslam') { db2Slam(K.fists[0], p.x - 40, p.y, D, 6); db2Later(0.35, () => db2Slam(K.fists[1], p.x + 40, p.y, D, 6)); }
  else if (pat === 'fan') {
    let k = 0; const burst = () => { if (e.hp <= 0 || K.stag > 0) return; const a = angTo(e, p), n = 3 + ph * 2; for (let i = 0; i < n; i++) shootE(e, a + (i - (n - 1) / 2) * 0.15, 230, 9, 'rock', 0.8); if (++k < 2 + (ph > 1 ? 1 : 0)) db2Later(0.35, burst); };
    burst();
  }
  else if (pat === 'wave') { addHz({ type: 'wave', x: e.x, y: e.y, r: e.r, spd: 220 + ph * 20, w: 24, t: 0.5, dmg: D, rgb, gap: angTo(e, p) + rand(-0.5, 0.5), gw: 1.25 - ph * 0.12 }); effects.push({ type: 'ring', x: e.x, y: e.y, r: 70, life: 0.5, max: 0.5, col: rgb }); }
  else if (pat === 'beam') { const a = angTo(e, p), n = ph >= 3 ? 3 : 2; for (let i = 0; i < n; i++) addHz({ type: 'beam', x: e.x, y: e.y, a: a + (i - (n - 1) / 2) * 0.55, w: 28, t: 1.0, dmg: D * 1.1, rgb }); }
  else if (pat === 'rocks') { for (let i = 0; i < 7; i++) addHz({ type: 'circle', x: rand(R.x + 40, R.x + R.w - 40), y: rand(R.y + 260, R.y + R.h - 40), r: 46, t: 1.0 + i * 0.12, dmg: D, rgb: '200,180,150', fall: true }); }
  else if (pat === 'element') {
    const id = db2ElId();
    if (id === 'glut') { const a = angTo(e, p); for (let i = 0; i < 6; i++) { const d = 90 + i * 70; addHz({ type: 'circle', x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d, r: 48, t: 0.7 + i * 0.13, dmg: D, rgb }); } }
    else if (id === 'frost') { let w = 0; const sp = () => { if (e.hp <= 0 || K.stag > 0) return; for (let i = 0; i < 3; i++) shootE(e, w * 0.33 + i * TAU / 3, 170, 8, 'ice', 0.7); if (++w < 18) db2Later(0.08, sp); }; sp(); }
    else if (id === 'sturm') { for (let i = 0; i < 6; i++) db2Later(i * 0.28, () => addHz({ type: 'circle', x: p.x + rand(-30, 30), y: p.y + rand(-30, 30), r: 40, t: 0.55, dmg: D * 0.9, rgb, spike: true })); }
    else { for (let i = 0; i < 3; i++) addHz({ type: 'circle', x: p.x + rand(-110, 110), y: p.y + rand(-90, 90), r: 74, t: 1.2 + i * 0.2, dmg: D * 1.1, rgb }); }
  }
}
/* Panzer, Kerne & Wanken */
{
  const _de = damageEnemy;
  damageEnemy = function (e, d) {
    if (e && e.type === 'koloss' && K2B && K2B.e === e && d > 0) {
      if (K2B.inv > 0 || K2B.wake > 0) return;
      if (K2B.stag > 0) arguments[1] = d * 2.5;
      else if (K2B.cores.some(c => c.hp > 0)) { arguments[1] = d * 0.25; if (Math.random() < 0.06) addText(e.x, e.y - e.r - 30, 'Gepanzert!', '#cfd6dc', false); }
    }
    return _de.apply(this, arguments);
  };
  const _ke = killEnemy;
  killEnemy = function (e) {
    const out = _ke.apply(this, arguments);
    try {
      const K = K2B; if (!K) return out;
      if (e.kern) {
        spark(e.x, e.y, K.E.hex2, 16, 240, 3, 0.6); effects.push({ type: 'ring', x: e.x, y: e.y, r: 60, life: 0.4, max: 0.4, col: K.E.c }); sfx('boom');
        if (!K.cores.some(c => c.hp > 0) && K.e.hp > 0) { K.stag = 5.5; K.fists.forEach(F => F.st = 'idle'); ebullets = []; shake = 12; toast(`{star} Alle Kerne zerschlagen – der ${K.E.boss} wankt!`, '#9be070'); addText(K.e.x, K.e.y - 70, 'WANKT!', '#9be070', true); }
      }
      if (e === K.e) { for (const c of K.cores) if (c.hp > 0) { c.hp = 0; const i = enemies.indexOf(c); if (i >= 0) enemies.splice(i, 1); } enemies.filter(o => o !== e && !o.kern).forEach(o => { o.hp = 0; }); enemies = enemies.filter(o => o.hp > 0); K2B = null; shake = 18; }
    } catch (er) { }
    return out;
  };
  const _rk = rockAt;
  rockAt = function (x, y) { if (_rk.apply(this, arguments)) return true; if (run && run.daily) for (const o of obstacles) if (o.kind === 'saeule' && x > o.x + 4 && x < o.x + o.w - 4 && y > o.y + 4 && y < o.y + o.h - 4) return true; return false; };
  const _sr = startRun; startRun = function () { K2B = null; return _sr.apply(this, arguments); };
}

/* ---------- Zeichnen ---------- */
function db2Rivet(g, x, y, r) { const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 0.2, x, y, r); gr.addColorStop(0, '#fff3cf'); gr.addColorStop(0.5, '#c9934a'); gr.addColorStop(1, '#4a2e10'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
function db2Fist(g, F, i, E, glow, stag) {
  g.save(); g.translate(F.x, F.y);
  const lift = F.st === 'rise' ? 1 : 0;
  g.fillStyle = 'rgba(0,0,0,.3)'; ell(g, 0, 26 + lift * 18, 26, 8);
  g.scale(i ? -1 : 1, 1); g.rotate(stag ? 0.5 : F.st === 'down' ? 0.1 : -0.15);
  // Fingerknöchel aus Stein
  g.lineWidth = 2.2; g.strokeStyle = OL;
  for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(-12 + k * 8.5, -14, 6, 8, 0, 0, TAU); g.fillStyle = k % 2 ? '#7c7066' : '#8a7e72'; g.fill(); g.stroke(); }
  g.beginPath(); g.moveTo(-20, -10); g.quadraticCurveTo(-24, 14, -8, 20); g.lineTo(14, 20); g.quadraticCurveTo(24, 10, 20, -10); g.closePath();
  const gr = g.createLinearGradient(0, -12, 0, 20); gr.addColorStop(0, '#9a8e80'); gr.addColorStop(1, '#5a5048'); g.fillStyle = gr; g.fill(); g.stroke();
  // Daumen
  g.beginPath(); g.ellipse(-22, 2, 6, 9, -0.5, 0, TAU); g.fillStyle = '#857a6e'; g.fill(); g.stroke();
  // Bronzeband
  g.beginPath(); g.rect(-20, 8, 40, 7); const bb = g.createLinearGradient(0, 8, 0, 15); bb.addColorStop(0, '#f2cf8a'); bb.addColorStop(1, '#8a5a22'); g.fillStyle = bb; g.fill(); g.lineWidth = 1.5; g.stroke();
  db2Rivet(g, -13, 11.5, 2); db2Rivet(g, 13, 11.5, 2);
  // Risse
  g.strokeStyle = 'rgba(30,20,10,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-6, -2); g.lineTo(-1, 4); g.lineTo(-4, 9); g.stroke();
  if (glow) { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(E.hex), -26, -22, 52, 52); g.restore(); }
  g.restore();
}
function db2DrawKoloss(e) {
  const K = K2B, E = K ? K.E : db2El(), g = ctx, t = time, stag = K && K.stag > 0, wake = K ? clamp(1 - K.wake / 1.2, 0, 1) : 1;
  const coresUp = K && K.cores.some(c => c.hp > 0);
  g.save(); g.globalAlpha = 0.35 + wake * 0.65;
  // Schatten
  g.fillStyle = 'rgba(0,0,0,.35)'; ell(g, e.x, e.y + 58, 60, 14);
  g.translate(e.x, e.y + (stag ? 16 : Math.sin(t * 1.4) * 3)); g.scale(1.22, 1.22); g.rotate(stag ? Math.sin(t * 9) * 0.04 : 0);
  if (e.flash > 0) g.filter = 'brightness(1.8)';
  g.lineJoin = 'round'; g.strokeStyle = OL; g.lineWidth = 3;
  // Schulterfelsen
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 46, -18, 22, 18, s * 0.3, 0, TAU); const gr = g.createRadialGradient(s * 40, -26, 3, s * 46, -18, 24); gr.addColorStop(0, '#a89c8e'); gr.addColorStop(1, '#5e544a'); g.fillStyle = gr; g.fill(); g.stroke();
    g.beginPath(); g.ellipse(s * 46, -30, 16, 6, s * 0.3, Math.PI, TAU); g.fillStyle = '#b27b35'; g.fill(); g.lineWidth = 2; g.stroke(); g.lineWidth = 3; db2Rivet(g, s * 46, -32, 2.4); }
  // Rumpf
  g.beginPath(); g.moveTo(-40, -30); g.lineTo(40, -30); g.lineTo(30, 40); g.quadraticCurveTo(0, 50, -30, 40); g.closePath();
  const tg = g.createLinearGradient(0, -30, 0, 46); tg.addColorStop(0, '#9c9084'); tg.addColorStop(1, '#4e463e'); g.fillStyle = tg; g.fill(); g.stroke();
  // Steinfugen
  g.strokeStyle = 'rgba(30,20,10,.45)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-36, -4); g.lineTo(36, -4); g.moveTo(-33, 18); g.lineTo(33, 18); g.moveTo(-10, -30); g.lineTo(-12, -4); g.moveTo(14, -4); g.lineTo(12, 18); g.moveTo(-4, 18); g.lineTo(-6, 42); g.stroke();
  // Bronze-Gürtel mit Runen
  g.beginPath(); g.rect(-34, 24, 68, 10); const bb = g.createLinearGradient(0, 24, 0, 34); bb.addColorStop(0, '#f2cf8a'); bb.addColorStop(1, '#7e5220'); g.fillStyle = bb; g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke();
  for (let k = -2; k <= 2; k++) db2Rivet(g, k * 14, 29, 2.2);
  // Brust-Rune (glüht, wenn Kern aktiv)
  g.save(); g.strokeStyle = coresUp ? E.hex2 : 'rgba(40,30,20,.6)'; g.lineWidth = 2.4; g.lineCap = 'round'; if (coresUp) { g.shadowColor = E.hex; g.shadowBlur = 12; } drawRune(g, 3, 0, 8, 1.3); g.restore();
  // Kopf mit Bronzehelm & Steinbart
  g.save(); g.translate(0, -44);
  g.beginPath(); g.moveTo(-20, 4); g.lineTo(-22, 30); g.quadraticCurveTo(0, 48, 22, 30); g.lineTo(20, 4); g.closePath(); g.fillStyle = '#7a6e62'; g.fill(); g.strokeStyle = OL; g.lineWidth = 2.6; g.stroke();
  for (const bx of [-11, 0, 11]) { g.beginPath(); g.moveTo(bx - 4, 18); g.lineTo(bx, 40 - Math.abs(bx) * 0.5); g.lineTo(bx + 4, 18); g.closePath(); g.fillStyle = '#685e54'; g.fill(); g.lineWidth = 1.4; g.stroke(); db2Rivet(g, bx, 30 - Math.abs(bx) * 0.3, 2.2); }
  g.beginPath(); g.rect(-20, -16, 40, 22); const hg = g.createLinearGradient(0, -16, 0, 6); hg.addColorStop(0, '#a49888'); hg.addColorStop(1, '#6a6056'); g.fillStyle = hg; g.fill(); g.lineWidth = 2.6; g.stroke();
  // Augenschlitz
  g.save(); g.fillStyle = stag ? '#3a2a1a' : E.hex2; if (!stag) { g.shadowColor = E.hex; g.shadowBlur = 16; } g.fillRect(-14, -6, 28, 5); g.restore();
  // Helm mit Hörnern
  g.beginPath(); g.moveTo(-24, -14); g.quadraticCurveTo(0, -40, 24, -14); g.closePath(); const hl = g.createLinearGradient(0, -36, 0, -14); hl.addColorStop(0, '#f2cf8a'); hl.addColorStop(1, '#8a5a22'); g.fillStyle = hl; g.fill(); g.lineWidth = 2.6; g.stroke();
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 20, -20); g.quadraticCurveTo(s * 40, -26, s * 42, -48); g.quadraticCurveTo(s * 32, -32, s * 16, -28); g.closePath(); g.fillStyle = '#e8dcc0'; g.fill(); g.lineWidth = 2; g.stroke(); }
  db2Rivet(g, 0, -28, 3);
  g.restore();
  g.filter = 'none';
  // Risse beim Wanken
  if (stag) { g.strokeStyle = E.hex2; g.lineWidth = 1.6; g.globalAlpha = 0.6 + Math.sin(t * 20) * 0.3; g.beginPath(); g.moveTo(-20, -24); g.lineTo(-8, -6); g.lineTo(-16, 10); g.moveTo(18, -20); g.lineTo(8, 4); g.lineTo(20, 20); g.stroke(); }
  g.restore();
  if (K) K.fists.forEach((F, i) => db2Fist(g, F, i, E, coresUp && K.cores[i + 1] && K.cores[i + 1].hp > 0, stag));
  // Aura beim Wanken: „verwundbar“-Ring
  if (stag) { g.save(); g.strokeStyle = `rgba(155,224,112,${0.5 + Math.sin(t * 10) * 0.3})`; g.lineWidth = 3; g.setLineDash([8, 6]); g.lineDashOffset = -t * 40; g.beginPath(); g.arc(e.x, e.y + 10, 64, 0, TAU); g.stroke(); g.restore(); }
}
function db2DrawKern(e) {
  const K = K2B, E = K ? K.E : db2El(), g = ctx, t = time + e.slot;
  g.save(); g.translate(e.x, e.y);
  g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(E.hex), -30, -30, 60, 60); g.globalCompositeOperation = 'source-over';
  g.rotate(t * 1.5);
  g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * TAU / 6; g.lineTo(Math.cos(a) * 12, Math.sin(a) * 12); } g.closePath();
  const gr = g.createRadialGradient(-3, -3, 1, 0, 0, 13); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.4, E.hex2); gr.addColorStop(1, E.hex); g.fillStyle = e.flash > 0 ? '#ffffff' : gr; g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke();
  g.rotate(-t * 3); g.strokeStyle = `rgba(${E.c},.8)`; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, 18, 0, TAU * 0.3); g.stroke(); g.beginPath(); g.arc(0, 0, 18, TAU * 0.5, TAU * 0.8); g.stroke();
  g.restore();
  // kleine Lebensleiste
  const f = clamp(e.hp / e.maxHp, 0, 1); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(e.x - 14, e.y - 24, 28, 4); g.fillStyle = E.hex2; g.fillRect(e.x - 14, e.y - 24, 28 * f, 4);
}
{
  const _de = drawEnemy;
  drawEnemy = function (e) {
    if (e.type === 'koloss') { if (e.spawnT > 0.9) return; return db2DrawKoloss(e); }
    if (e.type === 'kolossKern') return db2DrawKern(e);
    return _de.apply(this, arguments);
  };
  // Halle: Feuerschalen-Flammen über dem Boden
  const _dh = drawHazards;
  drawHazards = function () {
    if (run && run.daily && K2B !== undefined) {
      const E = db2El(), g = ctx;
      for (const [x, y] of db2Braziers()) {
        g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(E.hex), x - 34, y - 44, 68, 68);
        for (let k = 0; k < 3; k++) { const fl = Math.sin(time * 9 + k * 2 + x) * 2; g.fillStyle = k === 2 ? E.hex2 : `rgba(${E.c},.7)`; g.beginPath(); g.moveTo(x - 8 + k * 3, y - 6); g.quadraticCurveTo(x + fl, y - 26 + k * 6, x + 8 - k * 3, y - 6); g.closePath(); g.fill(); }
        g.restore();
      }
    }
    return _dh.apply(this, arguments);
  };
}
function db2Braziers() { return [[R.x + 30, R.y + 40], [R.x + R.w - 30, R.y + 40], [R.x + 30, R.y + R.h - 30], [R.x + R.w - 30, R.y + R.h - 30]]; }
/* Hallenboden */
{
  const _rf = renderFloor;
  renderFloor = function () {
    const c = _rf.apply(this, arguments);
    if (!run || !run.daily) return c;
    const g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0);
    const E = db2El(), rng = mulberry32(dbSeed(dbState().day)), cx = W / 2, cy = R.y + R.h * 0.5;
    g.save(); g.beginPath(); g.rect(R.x, R.y, R.w, R.h); g.clip();
    // Granitplatten, konzentrisch
    const bg = g.createRadialGradient(cx, cy, 40, cx, cy, R.h * 0.75); bg.addColorStop(0, '#4a423b'); bg.addColorStop(1, '#1c1814'); g.fillStyle = bg; g.fillRect(R.x, R.y, R.w, R.h);
    for (let ring = 1; ring < 9; ring++) {
      const r0 = ring * 46, n = 6 + ring * 4;
      g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r0, 0, TAU); g.stroke();
      g.strokeStyle = 'rgba(255,235,210,.05)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, r0 + 1.5, 0, TAU); g.stroke();
      const off = rng() * TAU;
      for (let k = 0; k < n; k++) { const a = off + k * TAU / n; g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx + Math.cos(a) * (r0 - 46), cy + Math.sin(a) * (r0 - 46)); g.lineTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.stroke();
        if (rng() < 0.35) { const a2 = a + TAU / n / 2, rr = r0 - 23; g.fillStyle = `rgba(${rng() < 0.5 ? '0,0,0' : '255,235,210'},${0.04 + rng() * 0.05})`; g.beginPath(); g.arc(cx + Math.cos(a2) * rr, cy + Math.sin(a2) * rr, 14, 0, TAU); g.fill(); } }
    }
    // Bronzering mit Runen im Tageselement
    g.lineWidth = 6; g.strokeStyle = '#8a5a22'; g.beginPath(); g.arc(cx, cy, 160, 0, TAU); g.stroke();
    g.lineWidth = 2; g.strokeStyle = '#f2cf8a'; g.beginPath(); g.arc(cx, cy, 160, 0, TAU); g.stroke();
    g.save(); g.shadowColor = E.hex; g.shadowBlur = 10; g.strokeStyle = `rgba(${E.c},.75)`; g.lineWidth = 2; g.lineCap = 'round';
    for (let k = 0; k < 16; k++) { const a = k * TAU / 16; drawRune(g, k % (typeof RUNE_GLYPHS !== 'undefined' ? RUNE_GLYPHS.length : 8), cx + Math.cos(a) * 140, cy + Math.sin(a) * 140, 0.9); }
    g.restore();
    if (typeof rmRuneCircle === 'function') rmRuneCircle(g, cx, cy, 70, rng, 0.3);
    // Feuerschalen (Sockel)
    for (const [x, y] of db2Braziers()) { g.fillStyle = 'rgba(0,0,0,.4)'; ell(g, x, y + 8, 18, 6); g.beginPath(); g.ellipse(x, y, 16, 8, 0, 0, TAU); g.fillStyle = '#8a5a22'; g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke(); g.beginPath(); g.ellipse(x, y - 2, 12, 5, 0, 0, TAU); g.fillStyle = '#2a1808'; g.fill(); }
    // Säulen (Draufsicht)
    for (const o of obstacles) if (o.kind === 'saeule') {
      const x = o.x + o.w / 2, y = o.y + o.h / 2;
      g.fillStyle = 'rgba(0,0,0,.45)'; ell(g, x + 4, y + 10, 30, 14);
      g.beginPath(); g.rect(o.x - 4, o.y - 4, o.w + 8, o.h + 8); g.fillStyle = '#5a5048'; g.fill(); g.strokeStyle = OL; g.lineWidth = 2.5; g.stroke();
      g.beginPath(); g.arc(x, y, o.w / 2, 0, TAU); const pg = g.createRadialGradient(x - 8, y - 8, 2, x, y, o.w / 2); pg.addColorStop(0, '#b0a494'); pg.addColorStop(1, '#5e544a'); g.fillStyle = pg; g.fill(); g.stroke();
      g.beginPath(); g.arc(x, y, o.w / 2 - 5, 0, TAU); g.strokeStyle = '#c9934a'; g.lineWidth = 3; g.stroke();
      g.save(); g.shadowColor = E.hex; g.shadowBlur = 8; g.strokeStyle = `rgba(${E.c},.8)`; g.lineWidth = 2; g.lineCap = 'round'; drawRune(g, Math.floor(rng() * 8), x, y, 0.9); g.restore();
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) db2Rivet(g, o.x - 4 + (dx < 0 ? 5 : o.w + 3), o.y - 4 + (dy < 0 ? 5 : o.h + 3), 2.4);
    }
    g.restore();
    return c;
  };
}

/* ---------- Menü & Texte ---------- */
{
  const _um = updateMenu;
  updateMenu = function () {
    _um.apply(this, arguments);
    try {
      if (homeMode !== 'day') return;
      const E = db2El(), M = dbMod(), D = dbState();
      $('dayName').innerHTML = rich(`{skull} ${E.boss} <span class="dbTitle">Tageselement ${E.name}: ${E.txt} · ${M.name} (${M.txt})</span>`);
      $('dayInfo').innerHTML = $('dayInfo').innerHTML.replace(/Arena der Ahnen · \d Runden/, 'Ahnenhalle · 3 Phasen · Runenkerne zerschlagen');
      if (!D.won) $('dayInfo').innerHTML = $('dayInfo').innerHTML.replace('Große Tagestruhe', `Große Tagestruhe · ${rich('{rune}')} ${dbReward(dbLevel()).runes}`);
    } catch (e) { }
  };
  if (typeof cdLabel === 'function') { const _cl = cdLabel; cdLabel = function () { if (homeMode === 'day') return `{skull} Tagesboss: ${db2El().boss}`; return _cl.apply(this, arguments); }; }
  const _pd = playerDied;
  playerDied = function () {
    const ph = K2B ? K2B.ph : 1, f = K2B && K2B.e ? Math.round(K2B.e.hp / K2B.e.maxHp * 100) : 0;
    const out = _pd.apply(this, arguments);
    try { if (run && run.daily && state === 'dead') { const head = $('panelBody').querySelector('.reward'), D = dbState(); if (head) head.innerHTML = rich(`{skull} Vom ${db2El().boss} besiegt – Phase ${ph}/3, Koloss bei ${f} %<br><span class="small">Verbleibende Versuche heute: ${D.tries}</span>`); } } catch (e) { }
    return out;
  };
}
