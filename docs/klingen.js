'use strict';
/* ===== Tiefenzwerg 8.4 – Paket J: Klingenkranz der Walküren (mythische Zauberwaffe) =====
   Sieben goldene Schwerter verschiedener Art schweben in einem Kranz hinter dem Rücken.
   Jeder Angriff schießt das nächste Schwert ab, leere Plätze laden sich mit einem kleinen
   Zauberkreis wieder auf. Hinter dem Rücken dreht sich ein goldener Runenkreis.
   Jedes 10. Schwert ruft einen Klingenregen: ein Zauberkreis am Boden, sechs Schwerter stürzen herab. */
const KK_K = 'klingenkranz', KK_N = 7, KK_REGEN = 2.6, KK_RAIN_EVERY = 10;
const KK_GOLD = '#ffd24a', KK_RGB = '255,210,74', KK_PALE = '#fff3c4';
const KK = { slots: [], next: 0, shots: 0, fx: [], rain: [], spr: [], circ: null, init: false };
const KK_NAMES = ['Langschwert', 'Krummsäbel', 'Zweihänder', 'Runendolch', 'Flammenschwert', 'Breitschwert', 'Rapier'];

function kkOn() { return !!(run && p && p.wtype === KK_K); }
function kkReset() {
  KK.slots.length = 0; for (let i = 0; i < KK_N; i++) KK.slots.push({ v: i, ready: 1, rg: 0, fire: 0 });
  KK.next = 0; KK.shots = 0; KK.fx.length = 0; KK.rain.length = 0;
}
kkReset();

/* ---------- Schwerter zeichnen (lokal: Griff unten bei y≈+8, Spitze oben) ---------- */
function kkBladeGrad(g, w) { const gr = g.createLinearGradient(-w, 0, w, 0); gr.addColorStop(0, '#e09a1a'); gr.addColorStop(0.45, '#fff6c8'); gr.addColorStop(0.55, '#ffe07a'); gr.addColorStop(1, '#b8740e'); return gr; }
function kkSword(g, v) {
  g.lineJoin = 'round'; g.lineCap = 'round';
  const EDGE = '#5a3006', GUARD = '#ffcf4a', GRIP = '#5a2e10';
  const poly = (pts, fill, lw = 0.9) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.lineWidth = lw; fs(g, fill, EDGE); };
  const grip = (y1, y2) => { g.beginPath(); g.rect(-1.3, y1, 2.6, y2 - y1); g.lineWidth = 0.8; fs(g, GRIP, EDGE); g.strokeStyle = GUARD; g.lineWidth = 0.55; for (let y = y1 + 1; y < y2; y += 1.5) ln(g, -1.2, y, 1.2, y + 0.7); };
  const pommel = (y, r = 1.7) => { g.beginPath(); g.arc(0, y, r, 0, TAU); g.lineWidth = 0.8; fs(g, GUARD, EDGE); g.fillStyle = '#fffbe8'; circ(g, -0.4, y - 0.4, r * 0.35); };
  const fuller = (y1, y2) => { g.strokeStyle = 'rgba(176,110,10,.7)'; g.lineWidth = 0.6; ln(g, 0, y1, 0, y2); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 0.4; ln(g, -0.6, y1 + 1, -0.6, y2); };
  const gem = (x, y, r, col) => { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * 0.8, y); g.lineTo(x, y + r); g.lineTo(x - r * 0.8, y); g.closePath(); g.lineWidth = 0.6; fs(g, col, EDGE); };
  switch (v) {
    case 0: { // Langschwert
      grip(1.5, 7.5); pommel(8.8);
      poly([[-2.1, 0], [-2.1, -20], [0, -26], [2.1, -20], [2.1, 0]], kkBladeGrad(g, 2.1)); fuller(-19, -2);
      poly([[-7, -0.2], [-7.6, 1.2], [7.6, 1.2], [7, -0.2]], GUARD); gem(0, 0.5, 1.2, '#7ad8ff'); break;
    }
    case 1: { // Krummsäbel
      grip(1.5, 7.5); pommel(8.6, 1.5);
      g.beginPath(); g.moveTo(-1.9, 0); g.quadraticCurveTo(-2.6, -13, 2.8, -24); g.quadraticCurveTo(3.4, -12, 2, 0); g.closePath(); g.lineWidth = 0.9; fs(g, kkBladeGrad(g, 2.4), EDGE);
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 0.45; g.beginPath(); g.moveTo(-1.2, -2); g.quadraticCurveTo(-1.8, -13, 2.4, -22); g.stroke();
      g.beginPath(); g.moveTo(-5, 1.6); g.quadraticCurveTo(-3, -1, 0, 0); g.quadraticCurveTo(3, 1, 5, -1.4); g.lineWidth = 2.6; g.strokeStyle = EDGE; g.stroke(); g.lineWidth = 1.5; g.strokeStyle = GUARD; g.stroke(); break;
    }
    case 2: { // Zweihänder
      grip(1.5, 10.5); pommel(11.8, 2);
      poly([[-2.8, 0], [-2.8, -5], [-4, -6.2], [-2.8, -7.2], [-2.6, -25], [0, -31], [2.6, -25], [2.8, -7.2], [4, -6.2], [2.8, -5], [2.8, 0]], kkBladeGrad(g, 2.8)); fuller(-24, -8);
      g.beginPath(); g.moveTo(-9, -2.2); g.quadraticCurveTo(-9.5, 0.6, -6, 1); g.lineTo(6, 1); g.quadraticCurveTo(9.5, 0.6, 9, -2.2); g.quadraticCurveTo(7, 0, 0, -0.4); g.quadraticCurveTo(-7, 0, -9, -2.2); g.closePath(); g.lineWidth = 0.9; fs(g, GUARD, EDGE);
      gem(0, 0.2, 1.4, '#ff6a4a'); break;
    }
    case 3: { // Runendolch
      grip(1.5, 6); pommel(7.2, 1.4);
      g.beginPath(); g.moveTo(-1.6, 0); g.quadraticCurveTo(-4.2, -7, 0, -15); g.quadraticCurveTo(4.2, -7, 1.6, 0); g.closePath(); g.lineWidth = 0.9; fs(g, kkBladeGrad(g, 3), EDGE);
      g.strokeStyle = '#a0600a'; g.lineWidth = 0.6; ln(g, 0, -11, 0, -3); ln(g, 0, -9, 1.4, -10.4); ln(g, 0, -6.5, -1.4, -7.9); ln(g, 0, -4.5, 1.2, -5.7);
      g.beginPath(); g.moveTo(-4.5, -1.2); g.quadraticCurveTo(0, 2.4, 4.5, -1.2); g.lineWidth = 2.4; g.strokeStyle = EDGE; g.stroke(); g.lineWidth = 1.3; g.strokeStyle = GUARD; g.stroke(); break;
    }
    case 4: { // Flammenschwert
      grip(1.5, 8); pommel(9.2);
      const L = [], R = [];
      for (let i = 0; i <= 10; i++) { const y = -i * 2.4, w = 2.3 - i * 0.09, o = Math.sin(i * 1.6) * 0.8; L.push([-w + o, y]); R.unshift([w + o, y]); }
      poly([...L, [0.2, -27.5], ...R], kkBladeGrad(g, 2.6));
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,140,40,.75)'; g.lineWidth = 0.8; g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x + 0.6, y) : g.moveTo(x + 0.6, y)); g.stroke(); g.restore();
      poly([[-6, 1.4], [-3, -1.2], [0, 0], [3, -1.2], [6, 1.4], [0, 1.4]], GUARD); gem(0, 0.6, 1.1, '#ff8a2a'); break;
    }
    case 5: { // Breitschwert
      grip(1.5, 7); pommel(8.4, 1.9);
      poly([[-3.2, 0], [-3.6, -12], [-2.4, -19], [0, -23], [2.4, -19], [3.6, -12], [3.2, 0]], kkBladeGrad(g, 3.6)); fuller(-17, -2);
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 0.4; ln(g, 2.4, -2, 2.8, -12);
      poly([[-7.5, -2], [-6.5, 1.6], [6.5, 1.6], [7.5, -2], [0, 0]], GUARD); gem(0, 0.3, 1.5, '#7affb0'); break;
    }
    default: { // Rapier
      grip(1.5, 7.5); pommel(8.8, 1.5);
      poly([[-0.75, 0], [-0.55, -27], [0, -30], [0.55, -27], [0.75, 0]], kkBladeGrad(g, 1));
      g.strokeStyle = EDGE; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 2.6, 4, 3.4, 0, Math.PI * 1.05, Math.PI * 1.95, true); g.stroke(); g.strokeStyle = GUARD; g.lineWidth = 1; g.stroke();
      poly([[-6.5, -0.4], [-6.8, 0.8], [6.8, 0.8], [6.5, -0.4]], GUARD, 0.7); g.fillStyle = GUARD; circ(g, -6.9, 0.2, 0.9); circ(g, 6.9, 0.2, 0.9); break;
    }
  }
}
// gecachte Sprites: 3-fache Auflösung, Ursprung am Griff
const KK_SS = 3, KK_BOX = { x: -11, y: -33, w: 22, h: 48 };
function kkSpr(v) {
  if (KK.spr[v]) return KK.spr[v];
  const c = document.createElement('canvas'); c.width = KK_BOX.w * KK_SS; c.height = KK_BOX.h * KK_SS;
  const g = c.getContext('2d'); g.scale(KK_SS, KK_SS); g.translate(-KK_BOX.x, -KK_BOX.y);
  try { kkSword(g, v); } catch (err) { }
  return (KK.spr[v] = c);
}
function kkDrawSword(g, v, x, y, ang, sc, alpha) { // ang: Richtung der Spitze
  g.save(); g.translate(x, y); g.rotate(ang + Math.PI / 2); g.scale(sc, sc); if (alpha != null) g.globalAlpha *= alpha;
  g.drawImage(kkSpr(v), KK_BOX.x, KK_BOX.y, KK_BOX.w, KK_BOX.h); g.restore();
}

/* ---------- Goldener Zauberkreis (gecacht, wird gedreht und gestaucht) ---------- */
const KK_RUNES = [[[0, -1, 0, 1], [0, -0.3, 0.6, -0.9]], [[0, -1, 0, 1], [0, -1, 0.6, -0.4], [0.6, -0.4, 0, 0.2]], [[-0.5, -1, 0.5, 1], [0.5, -1, -0.5, 1]],
  [[0, -1, 0, 1], [0, -0.2, 0.6, 0.4], [0, -0.2, -0.6, 0.4]], [[-0.5, 1, 0, -1], [0, -1, 0.5, 1]], [[0, -1, 0, 1], [-0.6, -0.4, 0.6, 0.4]], [[-0.5, -1, -0.5, 1], [0.5, -1, 0.5, 1], [-0.5, -0.2, 0.5, 0.4]],
  [[0, -1, 0.6, 0], [0.6, 0, 0, 1], [0, 1, -0.6, 0], [-0.6, 0, 0, -1]]];
function kkCircleSpr() {
  if (KK.circ) return KK.circ;
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.translate(S / 2, S / 2);
  const R = 118, col = a => `rgba(255,214,100,${a})`; g.lineCap = 'round'; g.lineJoin = 'round';
  const ring = (r, w, a) => { g.strokeStyle = col(a); g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); };
  ring(R, 4, 0.95); ring(R - 9, 1.6, 0.7); ring(R - 30, 2.4, 0.9); ring(R - 36, 1, 0.55); ring(34, 2.4, 0.9); ring(26, 1, 0.6);
  // Runenband zwischen den Ringen
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, rr = R - 19.5; g.save(); g.rotate(a); g.translate(0, -rr); g.strokeStyle = col(0.95); g.lineWidth = 2.2;
    for (const [x1, y1, x2, y2] of KK_RUNES[i % KK_RUNES.length]) ln(g, x1 * 5, y1 * 6, x2 * 5, y2 * 6); g.restore(); }
  // Zacken am Außenring
  for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, l = i % 4 ? 4 : 9; g.strokeStyle = col(0.8); g.lineWidth = i % 4 ? 1.2 : 2.2; ln(g, Math.cos(a) * R, Math.sin(a) * R, Math.cos(a) * (R + l), Math.sin(a) * (R + l)); }
  // zwei verschränkte Dreiecke + Siebenstern
  for (const off of [0, Math.PI]) { g.strokeStyle = col(0.85); g.lineWidth = 2.2; g.beginPath(); for (let k = 0; k <= 3; k++) { const a = -Math.PI / 2 + off + k * TAU / 3; g.lineTo(Math.cos(a) * (R - 36), Math.sin(a) * (R - 36)); } g.stroke(); }
  g.strokeStyle = col(0.6); g.lineWidth = 1.4; g.beginPath(); for (let k = 0; k <= 7; k++) { const a = -Math.PI / 2 + k * TAU * 3 / 7; g.lineTo(Math.cos(a) * 60, Math.sin(a) * 60); } g.stroke();
  for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + k * TAU / 7; g.fillStyle = col(1); g.beginPath(); g.arc(Math.cos(a) * (R - 30), Math.sin(a) * (R - 30), 4, 0, TAU); g.fill(); }
  // Mitte: kleines Schwert-Zeichen
  g.strokeStyle = col(1); g.lineWidth = 3; ln(g, 0, -20, 0, 16); ln(g, -9, 8, 9, 8);
  return (KK.circ = c);
}
function kkCircle(g, x, y, r, rot, a, squash) {
  if (a <= 0.01) return;
  g.save(); g.translate(x, y); g.scale(1, squash || 1); g.rotate(rot); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= a;
  g.drawImage(glowSpr(KK_GOLD), -r * 1.15, -r * 1.15, r * 2.3, r * 2.3);
  g.drawImage(kkCircleSpr(), -r, -r, r * 2, r * 2); g.restore();
}

/* ---------- Lage der schwebenden Schwerter ---------- */
function kkCenter() { return { x: p.x - (p.face || 1) * 3, y: p.y - 28 }; }
function kkSlotPos(i, t) {
  const c = kkCenter(), a = -Math.PI + (i + 0.5) / KK_N * Math.PI, R = 44 + Math.sin(t * 2 + i * 1.3) * 1.8;
  return { x: c.x + Math.cos(a) * R * 1.12, y: c.y + Math.sin(a) * R * 0.95 + Math.sin(t * 2.4 + i) * 1.4, a: a * 0.75 - Math.PI / 2 * 0.25 };
}

/* ---------- Waffe anlegen ---------- */
{
  const B = WTYPES.spear;
  const w = Object.assign({}, B, { name: 'Klingenkranz der Walküren', cls: 'Magie',
    desc: 'Sieben goldene Schwerter schweben hinter dir · jeder Angriff schießt das nächste ab, leere Plätze laden sich nach 2,6 s neu · durchbohrt alles · jedes 10. Schwert ruft einen Klingenregen mit Zauberkreis',
    ic: `{w_${KK_K}}`, base: 'spear', tint: KK_GOLD, slot: true, kk: true, col: KK_GOLD, pierce: true });
  w.atk = 1.05; w.aspd = 1.4; w.spd = 760; w.crit = 0.08;
  WTYPES[KK_K] = w; LEGEND_NAMES[KK_K] = w.name; MYTHIC_NAMES[KK_K] = w.name;
  if (typeof MY_THEME !== 'undefined') MY_THEME[KK_K] = { col: KK_GOLD, name: 'Walkürengold' };
  WF[KK_K] = g => { // Symbol: Kranz aus drei Schwertern vor einem Runenkreis
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.7; g.drawImage(glowSpr(KK_GOLD), -20, -30, 40, 40); g.restore();
    g.save(); g.globalAlpha *= 0.9; g.drawImage(kkCircleSpr(), -13, -23, 26, 26); g.restore();
    const S = (v, a, s) => { g.save(); g.translate(0, 9); g.rotate(a); g.scale(s, s); g.drawImage(kkSpr(v), KK_BOX.x, KK_BOX.y, KK_BOX.w, KK_BOX.h); g.restore(); };
    S(6, -0.5, 0.78); S(1, 0.5, 0.78); S(2, 0, 0.92);
  };
}

/* ---------- Abschuss ---------- */
{
  const _fv = fireVolley;
  fireVolley = function (t) {
    if (!kkOn() || !t) return _fv.apply(this, arguments);
    if (!KK.slots.some(s => s.ready >= 1)) { if (!fireVolley.mir) { p.face = t.x >= p.x ? 1 : -1; } return; } // alle Schwerter unterwegs → nachladen
    const n0 = pshots.length, r = _fv.apply(this, arguments);
    try {
      const T = time;
      for (let i = n0; i < pshots.length; i++) {
        const s = pshots[i]; if (s.kind !== KK_K) continue;
        let si = -1;
        for (let k = 0; k < KK_N; k++) { const j = (KK.next + k) % KK_N; if (KK.slots[j].ready >= 1) { si = j; break; } }
        const sp = Math.hypot(s.vx, s.vy), a = Math.atan2(s.vy, s.vx);
        if (si >= 0) {
          const sl = KK.slots[si], pos = kkSlotPos(si, T); KK.next = (si + 1) % KK_N;
          sl.ready = 0; sl.rg = 0; sl.fire = 0.25; s.kv = sl.v; s.x = pos.x; s.y = pos.y;
          KK.fx.push({ k: 'ring', x: pos.x, y: pos.y, t: 0, life: 0.35, r: 12 });
          KK.shots++;
          if (KK.shots % KK_RAIN_EVERY === 0 && !fireVolley.mir) kkRain(t.x, t.y);
        } else { s.kv = (KK.shots + i) % KK_N; s.ghost = true; s.dm = (s.dm || 1) * 0.6; const c = kkCenter(); s.x = c.x; s.y = c.y - 20; }
        // Zielen vom Platz aus: neu auf das Ziel ausrichten
        const na = Math.atan2(t.y - s.y, t.x - s.x), da = Math.atan2(Math.sin(a - Math.atan2(t.y - p.y, t.x - p.x)), Math.cos(a - Math.atan2(t.y - p.y, t.x - p.x)));
        s.vx = Math.cos(na + da) * sp; s.vy = Math.sin(na + da) * sp; s.kk = true; s.trail = [];
      }
      sfx('magic');
    } catch (err) { }
    return r;
  };
}

/* ---------- Klingenregen ---------- */
function kkRain(x, y) {
  if (KK.rain.length > 3) return;
  KK.rain.push({ x, y, t: 0, sw: Array.from({ length: 6 }, (_, i) => ({ v: (KK.shots + i) % KK_N, ox: Math.cos(i / 6 * TAU) * 30 * (i % 2 ? 0.5 : 1), oy: Math.sin(i / 6 * TAU) * 14 * (i % 2 ? 0.5 : 1), d: 0.45 + i * 0.07, hit: false })) });
  addText(x, y - 40, 'Klingenregen!', KK_PALE, true);
}
function kkRainUpdate(dt) {
  for (let i = KK.rain.length - 1; i >= 0; i--) {
    const R = KK.rain[i]; R.t += dt;
    for (const s of R.sw) if (!s.hit && R.t >= s.d + 0.2) {
      s.hit = true; const ix = R.x + s.ox, iy = R.y + s.oy;
      for (const e of enemies) if (e.hp > 0 && !e.under && !e.passive && Math.hypot(e.x - ix, (e.y - iy) * 1.3) < 46 + e.r) { const r = playerDamage(); damageEnemy(e, r.d * 0.55, r.crit); }
      spark(ix, iy, KK_GOLD, 6, 170, 2.5, 0.4); KK.fx.push({ k: 'ring', x: ix, y: iy, t: 0, life: 0.4, r: 22, ground: true }); shake = Math.max(shake, 3);
    }
    if (R.t > 1.6) KK.rain.splice(i, 1);
  }
}

/* ---------- Treffer: kleiner Runenblitz ---------- */
{
  const _he = hitEnemy;
  hitEnemy = function (e, s) {
    const r = _he.apply(this, arguments);
    try { if (s && s.kind === KK_K && e && KK.fx.length < 40) KK.fx.push({ k: 'hit', x: e.x, y: e.y - 6, t: 0, life: 0.3, r: 14, rot: Math.random() * TAU }); } catch (err) { }
    return r;
  };
}

/* ---------- Aktualisieren ---------- */
{
  const _up = update;
  update = function (dt) {
    const r = _up.apply(this, arguments);
    try {
      if (state === 'play' && kkOn() && dt > 0) {
        for (const s of KK.slots) { if (s.ready < 1) { s.rg += dt; if (s.rg >= KK_REGEN) { s.ready = 1; s.fire = 0; const q = kkSlotPos(KK.slots.indexOf(s), time); KK.fx.push({ k: 'born', x: q.x, y: q.y, t: 0, life: 0.45, r: 10 }); } } s.fire = Math.max(0, s.fire - dt); }
        for (const s of pshots) if (s.kk) { (s.trail || (s.trail = [])).unshift([s.x, s.y]); if (s.trail.length > 5) s.trail.pop(); }
        kkRainUpdate(dt);
      }
      for (let i = KK.fx.length - 1; i >= 0; i--) { KK.fx[i].t += dt; if (KK.fx[i].t >= KK.fx[i].life) KK.fx.splice(i, 1); }
    } catch (err) { }
    return r;
  };
  const _sr = startRun;
  startRun = function () { kkReset(); return _sr.apply(this, arguments); };
}

/* ---------- Zeichnen: Kranz hinter dem Rücken ---------- */
function kkDrawBack() {
  const g = ctx, t = time, c = kkCenter(), ready = KK.slots.filter(s => s.ready >= 1).length;
  // Runenkreis hinter dem Rücken (leicht gekippt), heller je mehr Schwerter bereit sind
  kkCircle(g, c.x, c.y + 2, 42, t * 0.5, 0.5 + ready / KK_N * 0.4, 0.92);
  kkCircle(g, c.x, c.y + 2, 18, -t * 1.3, 0.55, 0.92);
  for (let i = 0; i < KK_N; i++) {
    const s = KK.slots[i], q = kkSlotPos(i, t);
    if (s.ready >= 1) {
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.55 + Math.sin(t * 3 + i) * 0.15; g.drawImage(glowSpr(KK_GOLD), q.x - 18, q.y - 18, 36, 36); g.restore();
      kkDrawSword(g, s.v, q.x, q.y, q.a, 1.3);
    } else { // lädt nach: Umriss füllt sich, kleiner Kreis darunter
      const k = s.rg / KK_REGEN;
      kkCircle(g, q.x, q.y, 8 + k * 4, t * 3 + i, 0.25 + k * 0.4, 1);
      g.save(); g.globalAlpha *= 0.15 + k * 0.45; kkDrawSword(g, s.v, q.x, q.y, q.a, 1.3 * (0.6 + k * 0.4)); g.restore();
    }
  }
}
function kkDrawShot(s) {
  const g = ctx, va = Math.atan2(s.vy, s.vx), al = s.ghost ? 0.55 : 1;
  g.save(); g.globalCompositeOperation = 'lighter';
  if (s.trail) s.trail.forEach(([x, y], i) => { g.globalAlpha = al * 0.35 * (1 - i / 5); g.drawImage(glowSpr(KK_GOLD), x - 12, y - 12, 24, 24); });
  g.globalAlpha = al * 0.8; g.drawImage(glowSpr(KK_GOLD), s.x - 24, s.y - 24, 48, 48); g.restore();
  if (s.trail && s.trail.length > 2) { g.save(); g.globalAlpha = al * 0.35; const [x, y] = s.trail[2]; kkDrawSword(g, s.kv || 0, x, y, va, 1.4); g.restore(); }
  g.save(); g.globalAlpha *= al; kkDrawSword(g, s.kv || 0, s.x, s.y, va, 1.5); g.restore();
}
function kkDrawFx() {
  const g = ctx;
  for (const R of KK.rain) {
    const a = Math.min(1, R.t * 4) * Math.min(1, (1.6 - R.t) * 3);
    kkCircle(g, R.x, R.y, 66 + Math.min(1, R.t * 3) * 12, R.t * 1.8, a, 0.45);
    kkCircle(g, R.x, R.y - 150, 44, -R.t * 2.4, a * 0.85, 0.45); // Kreis am Himmel, aus dem sie fallen
    for (const s of R.sw) {
      const k = (R.t - s.d) / 0.2; if (k < 0 || s.hit && R.t > s.d + 0.5) continue;
      const ix = R.x + s.ox, iy = R.y + s.oy, y = k < 1 ? iy - 150 * (1 - k * k) : iy;
      if (k < 1) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${KK_RGB},.6)`; g.lineWidth = 2; ln(g, ix, y - 40, ix, y); g.restore(); }
      const fade = k < 1 ? 1 : Math.max(0, 1 - (R.t - s.d - 0.2) / 0.3);
      g.save(); g.globalAlpha *= fade; kkDrawSword(g, s.v, ix, y - (k >= 1 ? 10 : 0), Math.PI / 2, 1.7); g.restore();
    }
  }
  for (const f of KK.fx) {
    const k = f.t / f.life;
    if (f.k === 'ring') kkCircle(g, f.x, f.y, f.r * (0.6 + k * 0.9), k * 3, 1 - k, f.ground ? 0.45 : 1);
    else if (f.k === 'born') { kkCircle(g, f.x, f.y, f.r * (1.4 - k * 0.6), -k * 4, 1 - k, 1); }
    else if (f.k === 'hit') { kkCircle(g, f.x, f.y, f.r * (0.5 + k), f.rot + k * 2, (1 - k) * 0.9, 0.6); }
  }
}
{
  const _dp = drawPlayer;
  drawPlayer = function () {
    if (kkOn()) try { kkDrawBack(); } catch (err) { }
    return _dp.apply(this, arguments);
  };
  const _ds = drawShot;
  drawShot = function (s) {
    if (s && s.kind === KK_K) { try { kkDrawShot(s); } catch (err) { } return; }
    return _ds.apply(this, arguments);
  };
  const _rd = runeDraw;
  runeDraw = function () { _rd.apply(this, arguments); try { if (run && (KK.fx.length || KK.rain.length)) kkDrawFx(); } catch (err) { } };
}

/* ---------- Fundort: extrem selten in der Mythischen Truhe ---------- */
const KK_DROP = 0.01; // 1 % pro Mythischer Truhe
{
  const _rc = rollChest;
  rollChest = function (id) {
    const loot = _rc.apply(this, arguments);
    try {
      if (id % 1000 === 7 && Math.random() < KK_DROP) {
        const w = loot.find(l => l.k === 'weapon' && l.item);
        const it = w ? w.item : { uid: save.nextUid++, type: KK_K, rar: 4, lvl: 1 };
        it.type = KK_K; it.rar = 4; delete it.elem; if (!w) loot.unshift({ k: 'weapon', item: it });
      }
    } catch (err) { }
    return loot;
  };
}

/* ---------- Waffen richtig in der Hand: Griff statt Klinge ---------- */
const HAND_OFF = { schattenklinge: -5 };
{
  const _dd = drawDwarf;
  drawDwarf = function () { KK.hand = true; try { return _dd.apply(this, arguments); } finally { KK.hand = false; } };
  const _dws = drawWeaponShape;
  drawWeaponShape = function (g, type) {
    if (KK.hand && type === KK_K) { // in der Hand nur ein einzelnes Langschwert, der Kranz schwebt ja hinter dem Rücken
      g.save(); g.translate(0, -4.5); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.5; g.drawImage(glowSpr(KK_GOLD), -12, -30, 24, 30); g.restore();
      g.drawImage(kkSpr(0), KK_BOX.x, KK_BOX.y, KK_BOX.w, KK_BOX.h); g.restore(); return;
    }
    if (KK.hand && HAND_OFF[type]) { g.save(); g.translate(0, HAND_OFF[type]); try { return _dws.apply(this, arguments); } finally { g.restore(); } }
    return _dws.apply(this, arguments);
  };
}

/* ---------- Cheat-Menü: Klingenkranz geben ---------- */
if (typeof ch2CollHtml === 'function') {
  const _ch = ch2CollHtml;
  ch2CollHtml = function () { return _ch.apply(this, arguments) + `<div class="row"><span class="grow">⚔ Klingenkranz der Walküren (mythisch)</span><button class="btn mini blue" id="c2_kk">Geben</button></div>`; };
  const _cb = ch2BindColl;
  ch2BindColl = function (root) { _cb.apply(this, arguments); const b = $('c2_kk'); if (b) b.onclick = () => { const it = { uid: save.nextUid++, type: KK_K, rar: 4, lvl: 1 }; addToInv(it); persist(); sfx('loot'); toast('⚔ Klingenkranz der Walküren liegt im Waffenlager', KK_GOLD); }; };
}
