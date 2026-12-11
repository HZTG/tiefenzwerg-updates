'use strict';
/* ===== Tiefenzwerg 3.9 – mythische Herkunfts-Animationen =====
   Jede mythische Waffe bekommt die Animation ihrer Herkunft:
   Kapitel-Waffen → Welt des Kapitels, Götter-Waffen → ihr Gott,
   Boss-Waffen → Welt des Bosses (mit Bosszorn), Lokis Walzen-Waffen → Schlangenlist.
   Grundwaffen und Ritual-Waffen behalten ihre bisherigen Animationen. Rein optisch. */

/* glowSpr kann keine hsla-Farben – Regenbogen-Funken waren unsichtbar */
{
  const _gs = glowSpr;
  const hx = n => Math.round(n * 255).toString(16).padStart(2, '0');
  function hsl2hex(h) {
    h = ((Math.round(h / 30) * 30) % 360 + 360) % 360; const s = 1, l = 0.65;
    const f = n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
    return '#' + hx(f(0)) + hx(f(8)) + hx(f(4));
  }
  glowSpr = function (col) {
    if (typeof col === 'string' && col.startsWith('hsl')) { const m = col.match(/hsla?\(([-\d.]+)/); col = hsl2hex(m ? +m[1] : 0); }
    return _gs(col);
  };
}

/* ---------- Herkunft bestimmen ---------- */
function hkOrigin(kind) {
  const W = WTYPES[kind]; if (!W) return null;
  if (typeof BW !== 'undefined' && BW[kind]) {
    if (BW[kind].ritual) return 'ritual';
    const r = BW[kind].ref; return 'b' + (typeof r === 'string' ? +r.slice(1) : r);
  }
  if (W.machine) return 'g_' + W.machine;
  if (typeof SLOT_WEAPONS !== 'undefined' && SLOT_WEAPONS.includes(kind)) return 'g_loki';
  if (W.ch) return 'c' + W.ch;
  return null;
}
{
  const _mk = myKey;
  myKey = function (kind) { const o = hkOrigin(kind); return o && MY_FLY[o] ? o : _mk(kind); };
}
const hkCol = s => (MY_THEME[myKey(s.kind)] || {}).col || '#ffffff';
const HK_RB = ['#ff5a5a', '#ffb03a', '#ffe95a', '#6ae06a', '#5ab0ff', '#b07aff'];
const hkRb = () => HK_RB[(Math.random() * 6) | 0];
/* Flugposition (Bomben fliegen im Bogen) */
function hkPos(s) {
  if (bk(s.kind) === 'bomb' && s.life0) { const k = clamp(s.t / s.life0, 0, 1); return [s.x, s.y - Math.sin(k * Math.PI) * 46]; }
  return [s.x, s.y];
}
const hkMany = (n) => GFX.particles === 0 ? Math.max(1, Math.round(n * 0.4)) : GFX.particles === 1 ? Math.max(1, Math.round(n * 0.7)) : n;

/* ---------- neue Effekt-Formen ---------- */
Object.assign(MY_DRAW, {
  spark(g, f, k) { // Funkenstrich
    const a = 1 - k, L = f.len || 7, an = Math.atan2(f.vy, f.vx);
    g.globalAlpha = a; g.strokeStyle = f.col; g.lineWidth = f.w || 1.6; g.lineCap = 'round';
    ln(g, f.x, f.y, f.x - Math.cos(an) * L, f.y - Math.sin(an) * L);
    g.fillStyle = '#fff6d8'; circ(g, f.x, f.y, (f.w || 1.6) * 0.6);
  },
  prism(g, f, k) { // kleiner Kristall-Rhombus
    g.save(); g.translate(f.x, f.y); g.rotate(f.a + k * 4); g.globalAlpha = 1 - k; const r = f.r * (1 - k * 0.4);
    g.drawImage(glowSpr(f.col), -r * 2, -r * 2, r * 4, r * 4);
    g.beginPath(); g.moveTo(0, -r); g.lineTo(r * 0.6, 0); g.lineTo(0, r); g.lineTo(-r * 0.6, 0); g.closePath();
    g.fillStyle = f.col; g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.moveTo(0, -r); g.lineTo(r * 0.6, 0); g.lineTo(0, 0); g.closePath(); g.fill();
    g.restore();
  },
  leaf(g, f, k) { // Blatt / Blütenblatt
    g.save(); g.translate(f.x, f.y); g.rotate(f.a + f.t * (f.spin || 5)); g.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1; const r = f.r || 4;
    g.scale(1, 0.75 + Math.sin(f.t * 9 + (f.seed || 0)) * 0.25);
    g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, -r * 0.8, r, 0); g.quadraticCurveTo(0, r * 0.8, -r, 0); g.fillStyle = f.col; g.fill();
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 0.7; ln(g, -r * 0.8, 0, r * 0.8, 0);
    g.restore();
  },
  vine(g, f, k) { // Dornenranke wächst aus dem Boden
    const grow = Math.min(1, k * 3.2), a = k > 0.65 ? (1 - k) / 0.35 : 1, h = f.h * grow, n = 10;
    g.save(); g.translate(f.x, f.y); g.globalAlpha = a;
    const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([Math.sin(t * 5 + f.seed) * 7 * t + f.lean * t * h * 0.3, -t * h]); }
    g.lineCap = 'round'; g.lineJoin = 'round';
    myPoly(g, pts); g.strokeStyle = '#1e3a12'; g.lineWidth = 5.5 * (1 - k * 0.3); g.stroke();
    myPoly(g, pts); g.strokeStyle = f.col; g.lineWidth = 3 * (1 - k * 0.3); g.stroke();
    g.fillStyle = '#e8ffd0';
    for (let i = 2; i < pts.length - 1; i += 2) { const [x, y] = pts[i], s = i % 4 ? 1 : -1; g.beginPath(); g.moveTo(x, y - 2); g.lineTo(x + s * 6, y - 4); g.lineTo(x, y + 1.5); g.closePath(); g.fill(); }
    if (grow >= 1) { const [x, y] = pts[n]; g.fillStyle = f.col; g.beginPath(); g.ellipse(x + 3, y, 5, 2.6, -0.5, 0, TAU); g.fill(); }
    g.restore();
  },
  wisp(g, f, k) { // Seelenlicht mit Schweif
    const a = 1 - k, x = f.x + Math.sin(f.t * 8 + f.seed) * 6, r = f.r || 4;
    g.globalAlpha = a; g.drawImage(glowSpr(f.col), x - r * 3, f.y - r * 3, r * 6, r * 6);
    g.fillStyle = '#eafff6'; circ(g, x, f.y, r * 0.5);
    g.globalAlpha = a * 0.5; circ(g, x - Math.sin(f.t * 8 + f.seed - 0.6) * 3, f.y + r * 1.4, r * 0.35);
  },
  soul(g, f, k) { // Geisterschädel steigt auf
    const a = k < 0.2 ? k / 0.2 : (1 - k) / 0.8, y = f.y - k * 46, sw = Math.sin(f.t * 7) * 4;
    g.save(); g.translate(f.x + sw, y); g.globalAlpha = a * 0.9; g.scale(f.sc || 1, f.sc || 1);
    g.drawImage(glowSpr(f.col), -26, -26, 52, 52);
    g.beginPath(); g.arc(0, -2, 9, Math.PI, 0); g.lineTo(9, 6);
    for (let i = 0; i < 4; i++) { const x = 9 - (i + 0.5) * 4.5; g.lineTo(x, 9 + (i % 2) * 3); } g.lineTo(-9, 6); g.closePath();
    g.fillStyle = 'rgba(210,255,236,.85)'; g.fill();
    g.fillStyle = '#0c2a20'; g.beginPath(); g.ellipse(-3.6, -1, 2.4, 3, 0, 0, TAU); g.ellipse(3.6, -1, 2.4, 3, 0, 0, TAU); g.fill();
    g.fillStyle = f.col; circ(g, -3.6, -0.5, 0.9); circ(g, 3.6, -0.5, 0.9);
    g.restore();
  },
  rock(g, f, k) { // Felsbrocken
    g.save(); g.translate(f.x, f.y); g.rotate(f.a + f.t * (f.spin || 6)); g.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; const r = f.r;
    g.beginPath(); for (let i = 0; i < 6; i++) { const an = i * TAU / 6, rr2 = r * (0.75 + ((i * 37 + (f.seed | 0)) % 5) * 0.08); g.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2); } g.closePath();
    g.fillStyle = f.col || '#8a8478'; g.fill(); g.lineWidth = 1; g.strokeStyle = OL; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.3)'; circ(g, -r * 0.3, -r * 0.3, r * 0.3);
    g.restore();
  },
  smoke(g, f, k) { // Rauchwolke
    const r = f.r * (0.6 + k * 0.9);
    g.globalAlpha = (1 - k) * (f.op || 0.5); g.fillStyle = f.col;
    circ(g, f.x, f.y, r); circ(g, f.x - r * 0.6, f.y + r * 0.2, r * 0.7); circ(g, f.x + r * 0.6, f.y + r * 0.15, r * 0.65);
  },
  snake(g, f, k) { // Schlange schlängelt davon
    const a = k > 0.7 ? (1 - k) / 0.3 : 1, L = 34 * Math.min(1, k * 4), n = 12;
    g.save(); g.translate(f.x, f.y); g.rotate(f.a); g.globalAlpha = a; g.lineCap = 'round';
    const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([-t * L, Math.sin(f.t * 14 - t * 7) * 5 * t]); }
    myPoly(g, pts); g.strokeStyle = '#0e2a10'; g.lineWidth = 6.5; g.stroke();
    myPoly(g, pts); g.strokeStyle = f.col; g.lineWidth = 4.2; g.stroke();
    g.fillStyle = '#ffd84a'; for (let i = 2; i < n; i += 3) circ(g, pts[i][0], pts[i][1], 1);
    g.beginPath(); g.ellipse(2, 0, 5.5, 3.8, 0, 0, TAU); g.fillStyle = f.col; g.fill(); g.lineWidth = 1.2; g.strokeStyle = '#0e2a10'; g.stroke();
    g.fillStyle = '#ffd84a'; circ(g, 4, -1.8, 1.1); circ(g, 4, 1.8, 1.1);
    if (Math.sin(f.t * 20) > 0) { g.strokeStyle = '#ff3a4a'; g.lineWidth = 1; ln(g, 7.5, 0, 12, 0); ln(g, 12, 0, 14, -1.5); ln(g, 12, 0, 14, 1.5); }
    g.restore();
  },
  rays(g, f, k) { // Strahlenkranz
    const a = 1 - k, R1 = f.r * (0.4 + Math.min(1, k * 2.5) * 0.6), n = f.n || 10;
    g.save(); g.translate(f.x, f.y); g.rotate(f.a + k * 0.9); g.globalAlpha = a;
    g.drawImage(glowSpr(f.rainbow ? '#fff0a0' : f.col), -R1, -R1, R1 * 2, R1 * 2);
    for (let i = 0; i < n; i++) {
      g.save(); g.rotate(i * TAU / n); const w = (i % 2 ? 2.2 : 3.6), L = R1 * (i % 2 ? 0.75 : 1);
      g.beginPath(); g.moveTo(-w, -R1 * 0.22); g.lineTo(0, -L); g.lineTo(w, -R1 * 0.22); g.closePath();
      g.fillStyle = f.rainbow ? HK_RB[i % 6] : f.col; g.fill(); g.restore();
    }
    g.fillStyle = '#fffbe8'; circ(g, 0, 0, R1 * 0.2);
    g.restore();
  },
  link(g, f, k) { // Kettenglied
    g.save(); g.translate(f.x, f.y); g.rotate(f.a + f.t * (f.spin || 8)); g.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    g.lineWidth = 3.2; g.strokeStyle = '#2a2228'; g.beginPath(); g.ellipse(0, 0, 5.5, 3.2, 0, 0, TAU); g.stroke();
    g.lineWidth = 1.8; g.strokeStyle = f.col || '#c8ccd8'; g.beginPath(); g.ellipse(0, 0, 5.5, 3.2, 0, 0, TAU); g.stroke();
    g.restore();
  },
  flower(g, f, k) { // Blüte öffnet sich
    const open = Math.min(1, k * 3), a = k > 0.6 ? (1 - k) / 0.4 : 1, r = f.r * open;
    g.save(); g.translate(f.x, f.y); g.rotate(f.a + k * 0.8); g.globalAlpha = a;
    g.drawImage(glowSpr(f.col), -r * 2, -r * 2, r * 4, r * 4);
    for (let i = 0; i < 5; i++) {
      g.save(); g.rotate(i * TAU / 5);
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * 0.7, -r * 0.55, 0, -r); g.quadraticCurveTo(-r * 0.7, -r * 0.55, 0, 0);
      g.fillStyle = f.c2 || '#ff9ac8'; g.fill(); g.strokeStyle = 'rgba(120,30,70,.35)'; g.lineWidth = 0.8; g.stroke(); g.restore();
    }
    g.fillStyle = f.col; circ(g, 0, 0, r * 0.28); g.fillStyle = '#fff'; circ(g, -r * 0.07, -r * 0.07, r * 0.09);
    g.restore();
  },
  vortex(g, f, k) { // Strudel aus dem Nichts
    const a = k < 0.15 ? k / 0.15 : (1 - k) / 0.85, r = f.r * (1 - k * 0.5);
    g.save(); g.translate(f.x, f.y); g.scale(1, 0.62); g.rotate(-f.t * 7); g.globalAlpha = a;
    g.drawImage(glowSpr('#1a1a4a'), -r * 1.4, -r * 1.4, r * 2.8, r * 2.8);
    g.lineCap = 'round';
    for (let j = 0; j < 4; j++) {
      g.rotate(TAU / 4); g.beginPath();
      for (let i = 0; i <= 16; i++) { const t = i / 16, an = t * 2.6, rr2 = r * (1 - t * 0.85); i ? g.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2) : g.moveTo(Math.cos(an) * rr2, Math.sin(an) * rr2); }
      g.strokeStyle = j % 2 ? f.col : '#e8f0ff'; g.lineWidth = 2.2; g.stroke();
    }
    g.fillStyle = '#05050f'; circ(g, 0, 0, r * 0.18);
    g.restore();
  },
  star(g, f, k) { // vierzackiges Funkeln
    const tw = Math.sin(Math.min(1, k) * Math.PI), r = f.r * tw;
    g.save(); g.translate(f.x, f.y); g.rotate(f.a || 0); g.globalAlpha = tw;
    g.drawImage(glowSpr(f.col), -r * 2.2, -r * 2.2, r * 4.4, r * 4.4);
    g.beginPath(); for (let i = 0; i < 8; i++) { const an = i * TAU / 8, rr2 = i % 2 ? r * 0.28 : r; g.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2); } g.closePath();
    g.fillStyle = '#ffffff'; g.fill(); g.restore();
  },
  sword(g, f, k) { // Tyrs Schwurschwert stößt vom Himmel herab
    const fall = Math.min(1, k * 4.5), a = k < 0.6 ? 1 : (1 - k) / 0.4, y = f.y - (1 - fall) * 120;
    g.save(); g.translate(f.x, y); g.globalAlpha = a; const s = f.sc || 1; g.scale(s, s);
    g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(f.col), -30, -70, 60, 80); g.restore();
    // Klinge
    g.beginPath(); g.moveTo(0, 0); g.lineTo(-4.5, -10); g.lineTo(-4.5, -46); g.lineTo(4.5, -46); g.lineTo(4.5, -10); g.closePath();
    const gr = g.createLinearGradient(-4.5, 0, 4.5, 0); gr.addColorStop(0, '#9aa4b8'); gr.addColorStop(0.5, '#ffffff'); gr.addColorStop(1, '#b8c0d0');
    g.fillStyle = gr; g.fill(); g.lineWidth = 1; g.strokeStyle = OL; g.stroke();
    g.strokeStyle = f.col; g.lineWidth = 1; ln(g, 0, -6, 0, -44);
    // Parierstange, Griff, Knauf
    rr(g, -12, -50, 24, 4.5, 2); fs(g, '#ffd84a', OL);
    rr(g, -2.2, -62, 4.4, 12, 1.5); fs(g, '#5a2a1a', OL);
    g.beginPath(); g.arc(0, -64, 3.4, 0, TAU); fs(g, f.col, OL);
    g.restore();
  },
});

/* ---------- Herkunfts-Themen ---------- */
// fly(s, va, g, x, y) → Emitter wie in mythisch.js; hit(x, y, s)
const HK = {
  c1: { col: '#e08a4a', name: 'Kupferfunken · Kupferstollen',
    fly: (s, va, g, x, y) => ({ every: 0.04, emit: () => myAdd({ k: 'spark', x, y, vx: -Math.cos(va) * 90 + rand(-50, 50), vy: -Math.sin(va) * 90 + rand(-60, 20), grav: 300, col: Math.random() < 0.5 ? '#e08a4a' : '#ffcf8a', life: 0.35 }) }),
    hit(x, y) {
      for (let i = 0; i < 3; i++) { const a = (i - 1) * 0.6; myAdd({ k: 'shard', x: x + (i - 1) * 9, y: y + 10, a, h: rand(14, 22), w: rand(3.5, 5), col: '#e08a4a', life: 0.55 }); }
      for (let i = 0; i < hkMany(8); i++) { const a = -Math.PI / 2 + rand(-1.3, 1.3), v = rand(120, 230); myAdd({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, grav: 420, col: '#ffcf8a', life: 0.5, add: true }); }
    } },
  c2: { col: '#8ff0ff', name: 'Prismenregen · Kristallgrotten',
    fly: (s, va, g, x, y) => ({ every: 0.05, emit: () => myAdd({ k: 'prism', x: x + rand(-6, 6), y: y + rand(-6, 6), vx: rand(-20, 20), vy: rand(-20, 20), r: rand(3, 4.5), a: rand(0, TAU), col: hkRb(), life: 0.45, add: true }) }),
    hit(x, y) {
      const n = hkMany(6), a0 = rand(0, TAU);
      for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n; myAdd({ k: 'shard', x: x + Math.cos(a) * 16, y: y + Math.sin(a) * 10 + 8, a: Math.cos(a) * 0.7, h: rand(14, 24), w: 4, col: '#8ff0ff', life: 0.55 }); }
      myAdd({ k: 'ring', x, y, r0: 4, r1: 36, lw: 3, rainbow: true, h: rand(0, 360), life: 0.35, add: true });
    } },
  c3: { col: '#ff6a1a', name: 'Lavaspritzer · Glutschlund',
    fly: (s, va, g, x, y) => ({ every: 0.035, emit: () => myAdd({ k: 'dot', x: x + rand(-4, 4), y: y + rand(-4, 4), vx: rand(-20, 20), vy: rand(-70, -30), r: rand(2.2, 3.6), col: Math.random() < 0.6 ? '#ff6a1a' : '#ffb040', life: 0.5, add: true, core: true }) }),
    hit(x, y) {
      myAdd({ k: 'smoke', x, y: y - 6, r: 14, col: '#2a1610', op: 0.55, vx: 0, vy: -30, life: 0.8 });
      for (let i = 0; i < hkMany(9); i++) myAdd({ k: 'dot', x, y, vx: rand(-110, 110), vy: rand(-230, -90), grav: 480, r: rand(2.6, 4.4), col: Math.random() < 0.5 ? '#ff5a1a' : '#ffd04a', life: 0.7, add: true, core: true });
      myAdd({ k: 'ring', x, y: y + 6, r0: 6, r1: 40, lw: 4, col: '#ff7a2a', life: 0.35, add: true });
    } },
  c4: { col: '#ffb040', name: 'Schmiedefunken · Runenschmiede',
    fly(s, va, g, x, y) {
      g.save(); g.strokeStyle = '#ffd890'; g.lineWidth = 1.2; g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 2; i++) { const a = time * 6 + i * Math.PI; drawRune(g, i + 4, x + Math.cos(a) * 13, y + Math.sin(a) * 13, 0.75); }
      g.restore();
      return { every: 0.07, emit: () => myAdd({ k: 'spark', x, y, vx: rand(-40, 40), vy: rand(-80, -20), grav: 200, col: '#ffb040', life: 0.35, add: true }) };
    },
    hit(x, y) {
      myAdd({ k: 'runes', x, y: y + 8, r: 28, col: '#ffb040', life: 0.55, add: true });
      for (let i = 0; i < hkMany(10); i++) { const a = -Math.PI / 2 + rand(-0.9, 0.9), v = rand(160, 280); myAdd({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, grav: 520, col: '#ffe08a', len: 9, life: 0.5, add: true }); }
    } },
  c5: { col: '#aee6ff', name: 'Reifhauch · Frostgipfel',
    fly: (s, va, g, x, y) => ({ every: 0.04, emit: () => Math.random() < 0.3
      ? myAdd({ k: 'flake', x: x + rand(-5, 5), y: y + rand(-5, 5), vx: rand(-10, 10), vy: rand(5, 25), r: rand(3, 4.5), a: rand(0, TAU), life: 0.6 })
      : myAdd({ k: 'dot', x: x + rand(-5, 5), y: y + rand(-5, 5), vx: rand(-15, 15), vy: rand(-15, 15), drag: 2, r: rand(3, 5), col: '#dff6ff', life: 0.5, add: true, grow: true }) }),
    hit(x, y) {
      const n = hkMany(7), a0 = rand(0, TAU);
      for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n; myAdd({ k: 'shard', x: x + Math.cos(a) * 20, y: y + Math.sin(a) * 12 + 10, a: Math.cos(a) * 0.5, h: rand(18, 30), w: 3.6, col: '#bfe8ff', life: 0.6 }); }
      myAdd({ k: 'ring', x, y: y + 6, r0: 8, r1: 46, lw: 3, col: '#e8faff', life: 0.4, add: true });
    } },
  c6: { col: '#b6ff7a', name: 'Dornenranken · Wurzelreich',
    fly: (s, va, g, x, y) => ({ every: 0.05, emit: () => myAdd({ k: 'leaf', x, y, vx: rand(-40, 40), vy: rand(-10, 40), drag: 1.5, r: rand(3.5, 5), a: rand(0, TAU), seed: rand(0, 9), col: Math.random() < 0.5 ? '#7ad04a' : '#b6ff7a', life: 0.8 }) }),
    hit(x, y) {
      const n = hkMany(3);
      for (let i = 0; i < n; i++) myAdd({ k: 'vine', x: x + (i - (n - 1) / 2) * 13, y: y + 12, h: rand(34, 50), lean: (i - (n - 1) / 2) * 0.5, seed: rand(0, 9), col: '#7ad04a', life: 0.75 });
      for (let i = 0; i < hkMany(4); i++) myAdd({ k: 'leaf', x, y, vx: rand(-90, 90), vy: rand(-130, -40), grav: 160, r: 4, a: rand(0, TAU), col: '#b6ff7a', life: 0.7 });
    } },
  c7: { col: '#6affc0', name: 'Seelenlichter · Helheim',
    fly(s, va, g, x, y) {
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) { const a = time * 7 + i * TAU / 3; g.drawImage(glowSpr('#6affc0'), x + Math.cos(a) * 12 - 6, y + Math.sin(a) * 12 - 6, 12, 12); }
      g.restore();
      return { every: 0.07, emit: () => myAdd({ k: 'wisp', x: x + rand(-4, 4), y, vx: 0, vy: -35, r: 3, seed: rand(0, 9), col: '#6affc0', life: 0.6, add: true }) };
    },
    hit(x, y) {
      myAdd({ k: 'soul', x, y: y - 6, col: '#6affc0', sc: 1, life: 0.9 });
      myAdd({ k: 'ring', x, y: y + 6, r0: 4, r1: 34, lw: 2.4, col: '#6affc0', life: 0.4, add: true });
      for (let i = 0; i < hkMany(3); i++) myAdd({ k: 'wisp', x: x + rand(-14, 14), y, vx: 0, vy: rand(-60, -30), r: 3, seed: rand(0, 9), col: '#a8ffe0', life: 0.7, add: true });
    } },
  c8: { col: '#cfd8e0', name: 'Bergsturz · Riesenpass',
    fly: (s, va, g, x, y) => ({ every: 0.06, emit: () => myAdd({ k: 'rock', x, y, vx: rand(-30, 30), vy: rand(-40, 0), grav: 380, r: rand(2, 3.2), a: rand(0, TAU), seed: rand(0, 9), col: '#a8a49a', life: 0.45 }) }),
    hit(x, y) {
      for (let i = 0; i < hkMany(7); i++) myAdd({ k: 'rock', x, y, vx: rand(-130, 130), vy: rand(-260, -100), grav: 620, r: rand(3, 6), a: rand(0, TAU), seed: rand(0, 9), col: Math.random() < 0.5 ? '#8a8478' : '#b0aa9a', life: 0.75 });
      myAdd({ k: 'smoke', x, y: y + 4, r: 18, col: '#b8b0a0', op: 0.4, vx: 0, vy: -15, life: 0.7 });
      myAdd({ k: 'ring', x, y: y + 8, r0: 8, r1: 54, lw: 4, col: '#e8e0d0', life: 0.35, add: true });
      shake = Math.max(shake, 3);
    } },
  c9: { col: '#ff5a1a', name: 'Muspelglut · Muspelheim',
    fly: (s, va, g, x, y) => ({ every: 0.03, emit: () => myAdd({ k: 'dot', x: x - Math.cos(va) * 6 + rand(-4, 4), y: y - Math.sin(va) * 6 + rand(-4, 4), vx: rand(-15, 15), vy: rand(-50, -20), r: rand(3.5, 5.5), col: Math.random() < 0.5 ? '#ff4a1a' : '#ff9a2a', life: 0.35, add: true }) }),
    hit(x, y) {
      myAdd({ k: 'pillar', x, y: y + 6, w: 14, life: 0.55 });
      for (let i = 0; i < hkMany(6); i++) myAdd({ k: 'dot', x: x + rand(-10, 10), y, vx: rand(-50, 50), vy: rand(-180, -80), grav: 220, r: rand(2, 3.4), col: '#ffb04a', life: 0.6, add: true, core: true });
    } },
  c10: { col: '#7aff9a', name: 'Trugspiegel · Lokis Irrgarten',
    fly: (s, va) => ({ every: 0.05, emit: () => myAdd({ k: 'ghost', x: s.x + rand(-8, 8), y: s.y + rand(-8, 8), a: va + Math.PI / 2 + rand(-0.4, 0.4), sc: 0.7, kind: s.kind, life: 0.25 }) }),
    hit(x, y, s) {
      myAdd({ k: 'smoke', x, y, r: 16, col: '#2a6a3a', op: 0.5, vx: 0, vy: -20, life: 0.6 });
      for (let i = 0; i < hkMany(5); i++) { const a = rand(0, TAU); myAdd({ k: 'ghost', x, y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, drag: 3, a: a + Math.PI / 2, sc: 0.6, kind: s ? s.kind : 'dagger', life: 0.35 }); }
      myAdd({ k: 'ring', x, y, r0: 30, r1: 4, lw: 2.4, col: '#7aff9a', life: 0.3, add: true });
    } },
  c11: { col: '#ffffff', name: 'Gjallarleuchten · Bifröst',
    fly: (s, va, g, x, y) => ({ every: 0.02, emit: () => myAdd({ k: 'dot', x, y, vx: 0, vy: 0, r: 4.5, col: HK_RB[((time * 10) | 0) % 6], life: 0.4, add: true }) }),
    hit(x, y) {
      myAdd({ k: 'rays', x, y, r: 40, n: 12, rainbow: true, a: rand(0, TAU), life: 0.5, add: true });
      myAdd({ k: 'ring', x, y, r0: 6, r1: 48, lw: 4, rainbow: true, h: rand(0, 360), life: 0.4, add: true });
    } },
  c12: { col: '#ff4a2a', name: 'Gesprengte Ketten · Fenrirs Höhle',
    fly(s, va, g, x, y) {
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6; g.drawImage(glowSpr('#ff3a1a'), x - 18, y - 18, 36, 36); g.restore();
      return { every: 0.06, emit: () => myAdd({ k: 'link', x: x - Math.cos(va) * 10, y: y - Math.sin(va) * 10, vx: rand(-40, 40), vy: rand(-40, 10), grav: 260, a: rand(0, TAU), col: '#c8ccd8', life: 0.5 }) };
    },
    hit(x, y, s) {
      myAdd({ k: 'jaw', x, y, a: s ? Math.atan2(s.vy, s.vx) : 0, life: 0.42 });
      for (let i = 0; i < hkMany(6); i++) { const a = rand(0, TAU), v = rand(100, 200); myAdd({ k: 'link', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, grav: 420, a: rand(0, TAU), spin: rand(-14, 14), col: '#d8dce8', life: 0.6 }); }
    } },
  c13: { col: '#ffe08a', name: 'Blütensturm · Wanengarten',
    fly: (s, va, g, x, y) => ({ every: 0.04, emit: () => myAdd({ k: 'leaf', x, y, vx: rand(-35, 35), vy: rand(-10, 35), drag: 1.5, r: rand(3, 4.2), a: rand(0, TAU), seed: rand(0, 9), col: Math.random() < 0.6 ? '#ff9ac8' : '#ffe08a', life: 0.8 }) }),
    hit(x, y) {
      myAdd({ k: 'flower', x, y, r: 18, a: rand(0, TAU), col: '#ffe08a', c2: '#ff9ac8', life: 0.6 });
      for (let i = 0; i < hkMany(6); i++) { const a = rand(0, TAU), v = rand(70, 150); myAdd({ k: 'leaf', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 2.5, r: 3.6, a: a, col: '#ffc0dc', life: 0.7 }); }
    } },
  c14: { col: '#fff4a0', name: 'Sonnenkrone · Alfheim',
    fly: (s, va, g, x, y) => ({ every: 0.05, emit: () => myAdd({ k: 'star', x: x + rand(-8, 8), y: y + rand(-8, 8), r: rand(3.5, 5.5), a: rand(0, 1), col: '#fff0a0', life: 0.4, add: true }) }),
    hit(x, y) {
      myAdd({ k: 'rays', x, y, r: 38, n: 14, col: '#ffe680', a: rand(0, TAU), life: 0.5, add: true });
      myAdd({ k: 'ring', x, y, r0: 6, r1: 40, lw: 3, col: '#fff8d0', life: 0.35, add: true });
    } },
  c15: { col: '#b07aff', name: 'Schattenglut · Dunkelschmiede',
    fly: (s, va, g, x, y) => ({ every: 0.04, emit: () => Math.random() < 0.5
      ? myAdd({ k: 'smoke', x: x + rand(-3, 3), y: y + rand(-3, 3), r: rand(4, 6), col: '#2a1840', op: 0.55, vx: 0, vy: -15, life: 0.5 })
      : myAdd({ k: 'spark', x, y, vx: rand(-60, 60), vy: rand(-60, 20), grav: 150, col: '#c8a0ff', life: 0.35, add: true }) }),
    hit(x, y) {
      myAdd({ k: 'ring', x, y, r0: 48, r1: 3, lw: 4, col: '#b07aff', life: 0.32, add: true });
      myAdd({ k: 'smoke', x, y, r: 14, col: '#1a1028', op: 0.6, vx: 0, vy: -10, life: 0.6 });
      for (let i = 0; i < hkMany(8); i++) { const a = rand(0, TAU), v = rand(90, 170); myAdd({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 2, col: '#d8b8ff', life: 0.45, add: true }); }
    } },
  c16: { col: '#a8c8ff', name: 'Urnacht · Ginnungagap',
    fly: (s, va, g, x, y) => ({ every: 0.045, emit: () => myAdd({ k: 'star', x: x + rand(-9, 9), y: y + rand(-9, 9), r: rand(3, 5), a: rand(0, 1), col: Math.random() < 0.5 ? '#a8c8ff' : '#d8c8ff', life: 0.45, add: true }) }),
    hit(x, y) {
      myAdd({ k: 'vortex', x, y, r: 30, col: '#a8c8ff', life: 0.65 });
      for (let i = 0; i < hkMany(4); i++) myAdd({ k: 'star', x: x + rand(-30, 30), y: y + rand(-22, 22), r: rand(4, 6), col: '#c8d8ff', life: 0.5, add: true });
    } },
  /* Götter */
  g_odin: { col: '#8ab4ff', name: 'Huginn & Muninn · Odin',
    fly(s, va, g, x, y) {
      g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#8ab4ff'), x - 16, y - 16, 32, 32); g.restore();
      for (let i = 0; i < 2; i++) { const a = time * 8 + i * Math.PI; MY_DRAW.raven(g, { x: x + Math.cos(a) * 16, y: y + Math.sin(a) * 9, a: a + Math.PI / 2, sc: 0.45, t: time + i }, 0); }
      return { every: 0.08, emit: () => myAdd({ k: 'feather', x, y, vx: rand(-30, 30), vy: rand(10, 40), drag: 2, a: va + rand(-1, 1), seed: rand(0, 9), life: 0.6 }) };
    },
    hit(x, y) {
      for (const s of [-1, 1]) { const a = -Math.PI / 2 + s * 0.7; myAdd({ k: 'raven', x, y, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, a, sc: 1.1, life: 0.7 }); }
      myAdd({ k: 'runes', x, y: y + 8, r: 26, col: '#8ab4ff', life: 0.55, add: true });
    } },
  g_baldur: { col: '#ffd84a', name: 'Mittsommerlicht · Baldur',
    fly(s, va, g, x, y) {
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7; g.drawImage(glowSpr('#ffe680'), x - 20, y - 20, 40, 40); g.restore();
      return { every: 0.06, emit: () => Math.random() < 0.5
        ? myAdd({ k: 'leaf', x, y, vx: rand(-30, 30), vy: rand(0, 35), drag: 1.5, r: 3.2, a: rand(0, TAU), col: '#9be070', life: 0.6 })
        : myAdd({ k: 'star', x: x + rand(-6, 6), y: y + rand(-6, 6), r: 4, col: '#ffe680', life: 0.35, add: true }) };
    },
    hit(x, y) {
      myAdd({ k: 'rays', x, y, r: 44, n: 16, col: '#ffd84a', a: rand(0, TAU), life: 0.55, add: true });
      for (let i = 0; i < hkMany(4); i++) { const a = rand(0, TAU); myAdd({ k: 'leaf', x, y, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, drag: 2.5, r: 3.6, a, col: '#9be070', life: 0.6 }); }
    } },
  g_tyr: { col: '#ff5a4a', name: 'Schwurklinge · Tyr',
    fly(s, va, g, x, y) {
      g.save(); g.globalCompositeOperation = 'lighter';
      const L = 46, gr = g.createLinearGradient(x, y, x - Math.cos(va) * L, y - Math.sin(va) * L); gr.addColorStop(0, 'rgba(255,90,74,.8)'); gr.addColorStop(1, 'rgba(255,200,80,0)');
      g.strokeStyle = gr; g.lineWidth = 5; ln(g, x, y, x - Math.cos(va) * L, y - Math.sin(va) * L); g.restore();
      return { every: 0.06, emit: () => myAdd({ k: 'spark', x, y, vx: rand(-50, 50), vy: rand(-60, 0), grav: 200, col: '#ffd84a', life: 0.3, add: true }) };
    },
    hit(x, y) {
      myAdd({ k: 'sword', x, y: y + 8, col: '#ff5a4a', sc: 0.9, life: 0.7 });
      myAdd({ k: 'ring', x, y: y + 8, r0: 6, r1: 44, lw: 3.4, col: '#ff8a5a', life: 0.4, add: true });
    } },
  g_loki: { col: '#7dff6a', name: 'Schlangenlist · Loki',
    fly: (s, va, g, x, y) => ({ every: 0.05, emit: () => myAdd({ k: 'smoke', x: x + rand(-3, 3), y: y + rand(-3, 3), r: rand(3.5, 5.5), col: '#3aa04a', op: 0.45, vx: 0, vy: -20, life: 0.45 }) }),
    hit(x, y) {
      const n = hkMany(2), a0 = rand(0, TAU);
      for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n; myAdd({ k: 'snake', x, y, vx: Math.cos(a) * 70, vy: Math.sin(a) * 70, a, col: '#5ad04a', life: 0.8 }); }
      myAdd({ k: 'smoke', x, y, r: 13, col: '#2a7a3a', op: 0.5, vx: 0, vy: -20, life: 0.55 });
    } },
};

/* ---------- Boss-Welten: welchem Kapitel-Thema folgt der Boss? (Maulwürfe m1–m3 → Kapitel 1–3) ---------- */
function hkBossHit(n) {
  const base = HK['c' + n];
  return function (x, y, s) {
    base.hit(x, y, s);
    myAdd({ k: 'ring', x, y: y + 6, r0: 10, r1: 70, lw: 5, col: base.col === '#ffffff' ? '#fff0a0' : base.col, life: 0.45, add: true });
    myAdd({ k: 'ring', x, y: y + 6, r0: 4, r1: 40, lw: 2.5, col: '#ffffff', life: 0.35, add: true });
    shake = Math.max(shake, 4);
  };
}
for (const id in HK) {
  const T = HK[id];
  MY_THEME[id] = { col: T.col, name: T.name };
  MY_FLY[id] = function (s, va, g) { const [x, y] = hkPos(s); return T.fly(s, va, g, x, y); };
  MY_HIT[id] = T.hit;
  MY_GAP[id] = 0.18;
}
for (let n = 1; n <= 16; n++) {
  const c = 'c' + n, b = 'b' + n;
  MY_THEME[b] = { col: HK[c].col, name: HK[c].name.split(' · ')[0] + ' · Bosszorn' };
  MY_FLY[b] = MY_FLY[c]; MY_HIT[b] = hkBossHit(n); MY_GAP[b] = 0.25;
}
