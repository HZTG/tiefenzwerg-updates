'use strict';
/* ===== Tiefenzwerg 3.5 – Götter-Automaten =====
   Neben Lokis Runenwalzen gibt es jetzt Odins, Baldurs und Tyrs Automaten mit eigenen Outfits,
   Waffen und kosmetischen Skins. Dazu: Auto-Drehs, die große Götter-Truhe statt Jackpot,
   sobald ein Automat komplett ist, mythische Waffen bei Loki und mehr Wege zu Glücksmünzen. */

/* ---------- Speicherfelder ---------- */
save.slotM = save.slotM || 'loki';
save.slotPityM = save.slotPityM || {};
save.cosm = save.cosm || [];
if (save.cosmOn === undefined) save.cosmOn = null;
save.slotSeen = save.slotSeen || {};
for (const it of save.inv || []) if (WTYPES[it.type] && WTYPES[it.type].slot) save.slotSeen[it.type] = true;

/* ---------- neue Helme ---------- */
{
  const lin = (g, y0, y1, a, b) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; };
  const dome = (g, col, r = 11, cy = -14) => { g.beginPath(); g.arc(0, cy, r, Math.PI, 0); g.closePath(); fs(g, lin(g, cy - r, cy + 1, shade(col, 40), shade(col, -30)), OL); g.fillStyle = 'rgba(255,255,255,.35)'; ell(g, -4, cy - r * 0.55, 3.5, 1.8); };
  const GH = {
    // Wanderhut des Allvaters: breite Krempe, spitzer Hut, Rabenfeder
    wanderhut(g, o, t) {
      g.beginPath(); g.moveTo(-9, -16); g.quadraticCurveTo(-6, -27, 1, -33); g.quadraticCurveTo(3, -27, 9, -16); g.closePath(); fs(g, lin(g, -33, -16, shade(o.helm, 35), shade(o.helm, -25)), OL);
      g.beginPath(); g.ellipse(0, -15.5, 18, 4, -0.06, 0, TAU); fs(g, lin(g, -19, -12, shade(o.helm, 20), shade(o.helm, -40)), OL);
      rr(g, -8.6, -19.5, 17.2, 3, 1); fs(g, o.trim || '#c8d4ff', OL);
      g.save(); g.translate(7, -19); g.rotate(0.5 + Math.sin(t * 2) * 0.05);
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(4, -7, 1, -14); g.quadraticCurveTo(-2, -7, 0, 0); fs(g, '#1a1a26', OL);
      g.strokeStyle = '#6a7aa8'; g.lineWidth = 0.7; ln(g, 0.4, -1, 1, -12); g.restore();
    },
    // Rabenhelm: Stahl, schwarze Rabenschwingen, Augenstein
    rabenhelm(g, o, t) {
      const fl = Math.sin(t * 3) * 1.2;
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(s * 9, -19); g.quadraticCurveTo(s * 16, -26, s * (23 + fl * 0.3), -36 - fl);
        for (let i = 0; i < 4; i++) { const k = i / 3; g.lineTo(s * (21 - k * 8), -31 + k * 10 - fl * (1 - k)); g.lineTo(s * (18 - k * 7), -29 + k * 9 - fl * (1 - k)); }
        g.lineTo(s * 10, -16); g.closePath(); fs(g, lin(g, -36, -16, '#3a3a52', '#0e0e18'), OL);
        g.strokeStyle = 'rgba(140,160,220,.5)'; g.lineWidth = 0.7; ln(g, s * 11, -19, s * 20, -32);
      }
      dome(g, o.helm);
      rr(g, -12, -16.5, 24, 3.4, 1); fs(g, o.trim || '#ffd84a', OL);
      rr(g, -1.3, -24, 2.6, 13, 1); fs(g, shade(o.helm, -10), OL);
      g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#9ad8ff'), -6, -27, 12, 12); g.restore();
      g.beginPath(); g.arc(0, -21, 2.2, 0, TAU); fs(g, '#9ad8ff', OL); g.fillStyle = '#fff'; circ(g, -0.6, -21.6, 0.7);
    },
    // Lichtkrone Baldurs
    lichtkrone(g, o, t) {
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= pulse(t, 2.5, 0.6); g.drawImage(glowSpr('#fff2a0'), -20, -40, 40, 34); g.restore();
      for (let i = -3; i <= 3; i++) {
        const x = i * 3.6, h = 10 - Math.abs(i) * 1.6 + Math.sin(t * 4 + i) * 0.6;
        g.beginPath(); g.moveTo(x - 1.7, -18); g.lineTo(x, -18 - h); g.lineTo(x + 1.7, -18); g.closePath(); fs(g, lin(g, -18 - h, -18, '#ffffff', '#ffc23a'), OL);
      }
      rr(g, -12.5, -19.5, 25, 4.2, 1.5); fs(g, lin(g, -19.5, -15, '#fff2b0', '#d8901a'), OL);
      for (const x of [-7, 0, 7]) { g.beginPath(); g.arc(x, -17.4, 1.2, 0, TAU); fs(g, x ? '#9ae0ff' : '#ff6a5a', OL); }
    },
    // Tyrs Kammhelm mit Nasenschutz und Rosshaarkamm
    tyrhelm(g, o, t) {
      const crest = o.helm2 || '#c8281e';
      g.beginPath(); g.moveTo(-3, -24); g.quadraticCurveTo(-1, -36, 11 + Math.sin(t * 4) * 0.8, -31); g.quadraticCurveTo(14, -24, 12, -18); g.quadraticCurveTo(8, -26, 3, -24.5); g.closePath(); fs(g, lin(g, -36, -18, shade(crest, 40), shade(crest, -40)), OL);
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 0.7; for (let i = 0; i < 4; i++) ln(g, 0 + i * 2.4, -29 + i * 0.4, 4 + i * 2.4, -24 + i);
      dome(g, o.helm, 11.5);
      rr(g, -12.5, -16.5, 25, 3.4, 1); fs(g, shade(o.helm, -25), OL);
      for (const x of [-9, -3, 3, 9]) { g.fillStyle = '#e8e0c8'; circ(g, x, -14.8, 0.8); }
      rr(g, -1.4, -15, 2.8, 7.5, 1); fs(g, shade(o.helm, -5), OL);
      g.strokeStyle = o.trim || '#ff4a2a'; g.lineWidth = 1.2; ln(g, 0, -25, 0, -19.5); ln(g, 0, -25, -2.4, -22.5); ln(g, 0, -25, 2.4, -22.5);
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 11.5, -15); g.lineTo(s * 12, -8); g.lineTo(s * 8.5, -10.5); g.closePath(); fs(g, shade(o.helm, -15), OL); }
    },
  };
  const _dh = drawHelmet;
  drawHelmet = function (g, o, t) {
    const f = GH[o.helmet]; if (!f) return _dh(g, o, t);
    g.save(); g.lineWidth = 1.3; g.lineJoin = 'round'; g.lineCap = 'round'; try { f(g, o, t || 0); } catch (e) { } g.restore();
  };
}

/* ---------- neue Outfits ---------- */
const GM_OUTFITS = [
  { id: 'rabenkundiger', machine: 'odin', rar: 3, name: 'Rabenkundiger', atk: 0.12, crit: 0.08, bonusTxt: '+12 % Angriff, +8 % Krit', helmet: 'wanderhut', helm: '#3a4258', body: '#3a4a6a', body2: '#1a2238',
    trim: '#c8d4ff', beard: '#d8dce4', beard2: '#8a90a0', beardStyle: 'long', ring: '#8ab4ff', skin: '#e8c0a0', boots: '#1a1a24', cuff: '#8ab4ff', cape: '#1a2030', capeTrim: '#8ab4ff', pauldron: '#5a6478', detail: 'rune', glow: '#8ab4ff' },
  { id: 'allvater', machine: 'odin', rar: 4, name: 'Erbe des Allvaters', atk: 0.28, hp: 0.2, crit: 0.1, bonusTxt: '+28 % Angriff, +20 % Leben, +10 % Krit', helmet: 'rabenhelm', helm: '#c8ccd8', body: '#1e2a4a', body2: '#0c1226',
    trim: '#ffd84a', beard: '#f0f0f4', beard2: '#a8acb8', beardStyle: 'braided', ring: '#ffd84a', skin: '#ecc4a4', boots: '#10141e', cuff: '#ffd84a', cape: '#0e1424', capeTrim: '#ffd84a', pauldron: '#8a94a8', detail: 'king', glow: '#9ad8ff' },
  { id: 'sonnenknappe', machine: 'baldur', rar: 3, name: 'Sonnenknappe', hp: 0.2, gold: 0.2, aspd: 0.06, bonusTxt: '+20 % Leben, +20 % Gold, +6 % Tempo', helmet: 'sunhelm', helm: '#f0e0b0', body: '#f0e8d8', body2: '#c8b890',
    trim: '#ffb02a', beard: '#ffe8a0', beard2: '#d8b050', beardStyle: 'braided', ring: '#ffd84a', skin: '#f4cca4', boots: '#8a6a3a', cuff: '#ffd84a', cape: '#ffcf6a', capeTrim: '#fff6d0', pauldron: '#e8d8a8', detail: 'king', glow: '#ffe08a' },
  { id: 'lichtgott', machine: 'baldur', rar: 4, name: 'Baldurs Lichtgestalt', atk: 0.22, hp: 0.3, aspd: 0.12, bonusTxt: '+22 % Angriff, +30 % Leben, +12 % Tempo', helmet: 'lichtkrone', helm: '#fff4d0', body: '#fffaf0', body2: '#e0d0a8',
    trim: '#ffd84a', beard: '#fff8e0', beard2: '#e8d090', beardStyle: 'long', ring: '#ffffff', skin: '#f8d8b8', boots: '#c8a868', cuff: '#ffd84a', cape: '#fff0c0', capeTrim: '#ffd84a', pauldron: '#ffe8a0', detail: 'crystal', glow: '#fff2a0' },
  { id: 'eidwaechter', machine: 'tyr', rar: 3, name: 'Eidwächter', atk: 0.18, hp: 0.1, bonusTxt: '+18 % Angriff, +10 % Leben', helmet: 'tyrhelm', helm: '#a8b0bc', body: '#8a1e1e', body2: '#4a0c0c',
    trim: '#d8d0c0', beard: '#6a3a1a', beard2: '#3a1e0a', beardStyle: 'full', ring: '#d8d0c0', skin: '#e8b890', boots: '#2a1a14', cuff: '#d8d0c0', cape: '#5a0e0e', capeTrim: '#d8d0c0', pauldron: '#9aa2ae', detail: 'rune', glow: '#ff6a4a' },
  { id: 'kriegsherr', machine: 'tyr', rar: 4, name: 'Tyrs Kriegsherr', atk: 0.35, crit: 0.12, aspd: 0.08, bonusTxt: '+35 % Angriff, +12 % Krit, +8 % Tempo', helmet: 'tyrhelm', helm: '#e8ecf2', helm2: '#ffb02a', body: '#2a2e38', body2: '#12141a',
    trim: '#ff4a2a', beard: '#c8441e', beard2: '#7a1e0a', beardStyle: 'twin', ring: '#ffd84a', skin: '#e8b890', boots: '#14161c', cuff: '#ff4a2a', cape: '#7a0e0e', capeTrim: '#ffd84a', pauldron: '#c8ccd8', detail: 'magma', glow: '#ff4a2a' },
];
for (const o of GM_OUTFITS) { o.slot = true; o.cost = 0; OUTFITS.push(o); OUTFIT[o.id] = o; }
for (const o of SLOT_OUTFITS) o.machine = 'loki';

/* ---------- neue Waffen ---------- */
const GM_W = [
  ['rabenspeer', 'spear', 'odin', 'Rabenspeer', 'Hugin und Munin fliegen mit: +10 % Krit, durchbohrt', '#8ab4ff', { crit: 0.15 }, 'Rabenflug', 'Gungnirs Schatten'],
  ['allvaterauge', 'stormstaff', 'odin', 'Allvaters Auge', 'Sieht alles: Blitze springen auf 4 Gegner', '#9ad8ff', { chain: 4 }, 'Weltenblick', 'Auge von Hliðskjálf'],
  ['sonnenrad', 'disc', 'baldur', 'Baldurs Sonnenrad', 'Strahlt zurück: +15 % Tempo, durchdringt alles', '#ffd84a', { aspd: 0.98 }, 'Mittsommerrad', 'Rad des Lichtgottes'],
  ['mistelbogen', 'crossbow', 'baldur', 'Mistelarmbrust', 'Mistelzweig-Bolzen: +20 % Krit', '#9be070', { crit: 0.2 }, 'Lokis Reue', 'Hödurs Schuss'],
  ['eidklinge', 'axe', 'tyr', 'Tyrs Eidklinge', 'Schwerer Eid: +15 % Schaden', '#ff5a4a', { atk: 1.67 }, 'Schwurbrecher', 'Klinge des Einhändigen'],
  ['fesselhammer', 'hammer', 'tyr', 'Gleipnir-Hammer', 'Fesselt: Treffer verlangsamen (Frost)', '#c8ccd8', { elem: 'ice' }, 'Fesselschlag', 'Hammer der Wolfsfessel'],
];
const GM_WEAPONS = { odin: [], baldur: [], tyr: [] };
for (const [k, base, m, name, desc, tint, mods, L, M] of GM_W) {
  const w = Object.assign({}, WTYPES[base], mods, { name, desc, ic: `{w_${k}}`, base, tint, slot: true, machine: m });
  w.atk = +(w.atk * 1.12).toFixed(3);
  WTYPES[k] = w; LEGEND_NAMES[k] = L; MYTHIC_NAMES[k] = M; GM_WEAPONS[m].push(k);
}
if (typeof W_HEAD !== 'undefined') for (const [k, base] of GM_W) W_HEAD[k] = W_HEAD[base];

/* eigene Formen */
{
  const P = (g, pts, fill, lw = 1.2) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.lineWidth = lw; fs(g, fill, OL); };
  const vg = (g, y1, y2, c1, c2, x1 = 0, x2 = 0) => { const gr = g.createLinearGradient(x1, y1, x2, y2); gr.addColorStop(0, c1); gr.addColorStop(1, c2); return gr; };
  const shaft = (g, y1, y2, col = '#5a3a22', w = 3) => { g.strokeStyle = OL; g.lineWidth = w + 2; ln(g, 0, y1, 0, y2); g.strokeStyle = vg(g, 0, 0, shade(col, 40), shade(col, -20), -w / 2, w / 2); g.lineWidth = w; ln(g, 0, y1, 0, y2); };
  const wrap = (g, y1, y2, col = '#3a2418', band = '#c9a24a') => { rr(g, -2, y2, 4, y1 - y2, 1); g.lineWidth = 0.8; fs(g, col, OL); g.strokeStyle = band; g.lineWidth = 0.6; for (let y = y2 + 1.2; y < y1 - 0.5; y += 1.6) ln(g, -2, y + 0.8, 2, y); };
  const glow = (g, x, y, r, col) => { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(col), x - r, y - r, r * 2, r * 2); g.restore(); };
  const gem = (g, x, y, r, col) => { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * 0.8, y); g.lineTo(x, y + r); g.lineTo(x - r * 0.8, y); g.closePath(); g.lineWidth = 0.8; fs(g, col, OL); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(x - r * 0.3, y - r * 0.5, r * 0.3, r * 0.4); };
  WF.rabenspeer = g => {
    glow(g, 0, -14, 14, '#8ab4ff');
    shaft(g, 17, -9, '#3a2a3a', 2.8); wrap(g, 15, 8, '#1a1a2a', '#8ab4ff');
    for (const s of [-1, 1]) { // Rabenflügel an der Tülle
      g.beginPath(); g.moveTo(0, -8); g.quadraticCurveTo(s * 7, -10, s * 11, -16); g.lineTo(s * 8.5, -14); g.lineTo(s * 9.5, -12.5); g.lineTo(s * 6.5, -11.5); g.lineTo(s * 7, -9.5); g.lineTo(s * 2, -6); g.closePath(); g.lineWidth = 1; fs(g, vg(g, -16, -6, '#3a3a5a', '#0e0e18'), OL);
    }
    P(g, [[0, -23], [4.2, -14], [2.2, -8.5], [-2.2, -8.5], [-4.2, -14]], vg(g, -23, -8, '#e8f0ff', '#6a80b8'));
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 0.8; ln(g, 0, -21.5, 0, -10);
    g.strokeStyle = '#2a3a6a'; g.lineWidth = 0.7; drawRune(g, 2, 1.6, -14.5, 0.38);
    gem(g, 0, -7, 1.5, '#9ad8ff');
  };
  WF.allvaterauge = g => {
    glow(g, 0, -14, 17, '#9ad8ff');
    shaft(g, 17, -5, '#4a3424', 2.8); wrap(g, 15, 8, '#2a1a12', '#ffd84a');
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 1.5, -5); g.lineTo(s * 9, -9); g.lineTo(s * 7, -12); g.closePath(); g.lineWidth = 0.9; fs(g, '#d8b04a', OL); }
    g.beginPath(); g.arc(0, -14, 8.2, 0, TAU); g.lineWidth = 2.6; g.strokeStyle = OL; g.stroke(); g.lineWidth = 1.6; g.strokeStyle = vg(g, -22, -6, '#fff0a0', '#a8781a'); g.stroke();
    g.beginPath(); g.moveTo(-7, -14); g.quadraticCurveTo(0, -21, 7, -14); g.quadraticCurveTo(0, -7, -7, -14); g.closePath(); g.lineWidth = 1; fs(g, '#f6f8ff', OL);
    g.beginPath(); g.arc(0, -14, 3.3, 0, TAU); fs(g, vg(g, -17, -11, '#bfe6ff', '#2a6ad8'), null); g.fillStyle = '#0a1028'; circ(g, 0, -14, 1.6); g.fillStyle = '#fff'; circ(g, -1, -15, 0.7);
    g.strokeStyle = '#fff6a0'; g.lineWidth = 0.9; for (const a of [-2.2, -1.57, -0.94]) { const x = Math.cos(a) * 9.5, y = -14 + Math.sin(a) * 9.5; ln(g, x, y, x * 1.35, -14 + Math.sin(a) * 13); }
  };
  WF.sonnenrad = g => {
    glow(g, 0, 0, 18, '#ffd84a');
    for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * TAU / 12); P(g, [[-2.4, -9.5], [0, i % 2 ? -14 : -16.5], [2.4, -9.5]], i % 2 ? '#ffb02a' : '#ffe07a', 0.9); g.restore(); }
    g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.lineWidth = 1.3; fs(g, vg(g, -10, 10, '#fff6c0', '#d8901a'), OL);
    g.strokeStyle = '#a8600a'; g.lineWidth = 1; g.beginPath(); for (let a = 0; a < TAU * 2.2; a += 0.3) { const r = 1 + a * 0.55; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke();
    g.beginPath(); g.arc(0, 0, 2.6, 0, TAU); g.lineWidth = 0.9; fs(g, '#ff6a2a', OL);
  };
  WF.mistelbogen = g => {
    glow(g, 0, -4, 15, '#9be070');
    P(g, [[-2.6, -8], [2.6, -8], [3, 9], [1.6, 13.5], [-1.6, 13.5], [-3, 9]], vg(g, 0, 0, '#f4ecd8', '#b8a888', -3, 3));
    const bow = () => { g.beginPath(); g.moveTo(-15, 1); g.quadraticCurveTo(-9, -8, 0, -6); g.quadraticCurveTo(9, -8, 15, 1); };
    bow(); g.strokeStyle = OL; g.lineWidth = 4; g.stroke(); bow(); g.strokeStyle = '#5a8a2a'; g.lineWidth = 2.4; g.stroke();
    for (const [x, y, a] of [[-11, -4, -0.8], [-6, -6.5, -0.3], [6, -6.5, 0.3], [11, -4, 0.8]]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, -2.6, 1.6, 3, 0, 0, TAU); g.lineWidth = 0.7; fs(g, '#7ad04a', OL); g.restore(); }
    g.fillStyle = '#ffffff'; for (const [x, y] of [[-8.5, -7.5], [-7.4, -8.6], [8.4, -7.6], [7.2, -8.7]]) { g.beginPath(); g.arc(x, y, 1.1, 0, TAU); g.fill(); g.lineWidth = 0.5; g.strokeStyle = OL; g.stroke(); }
    g.strokeStyle = '#e8f0d0'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-14.8, 1); g.lineTo(0, 3.6); g.lineTo(14.8, 1); g.stroke();
    g.strokeStyle = OL; g.lineWidth = 2; ln(g, 0, 3.6, 0, -15); g.strokeStyle = '#9be070'; g.lineWidth = 1; ln(g, 0, 3.6, 0, -15);
    P(g, [[0, -19], [2.2, -14.5], [-2.2, -14.5]], '#d8ffb0', 0.8);
  };
  WF.eidklinge = g => {
    glow(g, 4, -10, 14, '#ff5a4a');
    shaft(g, 14, -15, '#3a2418', 3); wrap(g, 12, 4, '#7a1414', '#e8d8b8');
    g.beginPath(); g.moveTo(1.5, -14); g.quadraticCurveTo(10, -19, 17, -13); g.quadraticCurveTo(19, -4, 15, 4); g.quadraticCurveTo(10, -1, 6, 1); g.lineTo(1.5, -3); g.closePath();
    g.lineWidth = 1.3; fs(g, vg(g, -19, 4, '#ffe0d8', '#a83a2a', 2, 16), OL);
    g.beginPath(); g.moveTo(15.6, -14.5); g.quadraticCurveTo(19.4, -5, 15, 4); g.quadraticCurveTo(16.6, -5, 14, -13.4); g.closePath(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fill();
    g.strokeStyle = '#5a0a0a'; g.lineWidth = 1.2; ln(g, 9, -12, 9, -3); ln(g, 9, -12, 6.6, -9.4); ln(g, 9, -12, 11.4, -9.4);
    P(g, [[-1.5, -14], [-9, -10], [-1.5, -7]], vg(g, -14, -7, '#e8ecf2', '#7a828e'), 1);
    rr(g, -2.4, -16, 4.8, 13.5, 1); g.lineWidth = 1; fs(g, '#c8ccd8', OL); g.fillStyle = '#ffd84a'; circ(g, 0, -12.5, 1); circ(g, 0, -6, 1);
  };
  WF.fesselhammer = g => {
    glow(g, 0, -10, 15, '#c8ecff');
    shaft(g, 15, -6, '#4a3a2a', 3.2); wrap(g, 13, 5, '#2a2a3a', '#c8ecff');
    P(g, [[-11, -16], [11, -17], [12.5, -4], [-12, -3]], vg(g, -17, -3, '#9aa2ae', '#4a505a'), 1.4);
    g.fillStyle = 'rgba(0,0,0,.25)'; P(g, [[-5, -14], [-1, -12], [-3, -8], [-7, -9]], 'rgba(0,0,0,.18)', 0.5);
    // Gleipnir: leuchtendes Band um den Kopf
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(200,236,255,.55)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-12, -12); g.quadraticCurveTo(0, -6, 12.5, -11); g.stroke(); g.restore();
    g.strokeStyle = '#eaf8ff'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-12, -12); g.quadraticCurveTo(0, -6, 12.5, -11); g.stroke();
    g.strokeStyle = '#eaf8ff'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-12, -6.5); g.quadraticCurveTo(0, -12, 12.5, -6.5); g.stroke();
    // Kette
    g.strokeStyle = OL; g.lineWidth = 2.2; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(13 + i * 0.6, -3 + i * 3.2, 1.3, 1.9, 0.2, 0, TAU); g.stroke(); }
    g.strokeStyle = '#d8dce4'; g.lineWidth = 1; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(13 + i * 0.6, -3 + i * 3.2, 1.3, 1.9, 0.2, 0, TAU); g.stroke(); }
  };
}

/* ---------- Automaten ---------- */
const MACH = {
  loki: { god: 'Loki', name: 'Lokis Runenwalzen', runes: 'ᛚᛟᚲᛁ', col: '#7dff6a', dark: '#16301a', jack: 'wolf', jackName: 'Fenris-Wolf', outfits: SLOT_OUTFITS.map(o => o.id), weapons: SLOT_WEAPONS, cosm: ['schlangenreif', 'trugschatten'], laugh: 'Loki lacht… diesmal nichts.' },
  odin: { god: 'Odin', name: 'Odins Rabenwalzen', runes: 'ᛟᛞᛁᚾ', col: '#8ab4ff', dark: '#18223a', jack: 'raven', jackName: 'Rabe', outfits: ['rabenkundiger', 'allvater'], weapons: GM_WEAPONS.odin, cosm: ['rabenschwingen', 'runenkreis'], laugh: 'Hugin schweigt… diesmal nichts.' },
  baldur: { god: 'Baldur', name: 'Baldurs Sonnenwalzen', runes: 'ᛒᚨᛚᛞᚱ', col: '#ffd84a', dark: '#3a2c0a', jack: 'sun', jackName: 'Sonne', outfits: ['sonnenknappe', 'lichtgott'], weapons: GM_WEAPONS.baldur, cosm: ['sonnenkranz', 'lichtfunken'], laugh: 'Wolken ziehen auf… diesmal nichts.' },
  tyr: { god: 'Tyr', name: 'Tyrs Eideswalzen', runes: 'ᛏᛁᚱ', col: '#ff5a4a', dark: '#3a0c0c', jack: 'sword', jackName: 'Schwert', outfits: ['eidwaechter', 'kriegsherr'], weapons: GM_WEAPONS.tyr, cosm: ['kriegsbanner', 'flammenaura'], laugh: 'Der Eid hält… diesmal nichts.' },
};
const GM_ORDER = ['loki', 'odin', 'baldur', 'tyr'];
const GM_TABLE = [['jack', 0.4], ['chest', 0.8], ['helm', 1.2], ['rune', 1.8], ['gem', 3], ['axe', 5], ['mead', 8], ['coin', 12], ['pair', 30], ['none', 37.8]];
const GM_CH = Object.fromEntries(GM_TABLE);
function gmCur() { return MACH[save.slotM] ? save.slotM : 'loki'; }
function gmSyms(m) { return ['coin', 'mead', 'helm', 'axe', 'gem', 'rune', MACH[m].jack, 'chest']; }
function gmOwnW(k) { return !!save.slotSeen[k] || save.inv.some(i => i.type === k); }
function gmComplete(m) { const M = MACH[m]; return M.outfits.every(id => save.outfits.includes(id)) && M.weapons.every(gmOwnW); }
function gmProgress(m) { const M = MACH[m]; const n = M.outfits.filter(id => save.outfits.includes(id)).length + M.weapons.filter(gmOwnW).length + M.cosm.filter(id => save.cosm.includes(id)).length; return [n, M.outfits.length + M.weapons.length + M.cosm.length]; }
function gmPity(m) { return m === 'loki' ? (save.slotPity || 0) : (save.slotPityM[m] || 0); }
function gmSetPity(m, v) { if (m === 'loki') save.slotPity = v; else save.slotPityM[m] = v; }
function gmPool() { return Object.keys(WTYPES).filter(k => !WTYPES[k].slot && !(typeof BW !== 'undefined' && BW[k])); }
function gmWeapon(m, rar, own = 0.55) {
  const M = MACH[m], miss = M.weapons.filter(k => !gmOwnW(k));
  const pool = Math.random() < own ? (miss.length && Math.random() < 0.6 ? miss : M.weapons) : gmPool();
  const it = { uid: save.nextUid++, type: pick(pool), rar, lvl: 1, fresh: true };
  if (rar >= 3) it.elem = WTYPES[it.type].elem || pick(['fire', 'ice', 'bolt']);
  return it;
}
function gmCosmMissing(m) { return (m ? MACH[m].cosm : Object.keys(COSM)).filter(id => !save.cosm.includes(id)); }
function gmDecide(m) {
  const M = MACH[m], miss = M.outfits.filter(id => !save.outfits.includes(id)), done = gmComplete(m);
  gmSetPity(m, gmPity(m) + 1);
  let res;
  if (gmPity(m) >= SLOT_PITY && (miss.length || gmCosmMissing(m).length)) res = miss.length ? (Math.random() < 0.1 ? 'jack' : 'helm') : 'chest';
  else res = GM_TABLE[rollTier(GM_TABLE.map(t => t[1]))][0];
  const syms = gmSyms(m), sym = r => r === 'jack' ? M.jack : r;
  let reels;
  if (res === 'pair') { const a = pick(syms), b = pick(syms.filter(s => s !== a)), pos = randi(0, 2); reels = [a, a, a]; reels[pos] = b; }
  else if (res === 'none') { const a = pick(syms), b = pick(syms.filter(s => s !== a)), c = pick(syms.filter(s => s !== a && s !== b)); reels = [a, b, c]; }
  else reels = [sym(res), sym(res), sym(res)];
  const loot = []; let big = false, msg = '', great = false;
  switch (res) {
    case 'jack': {
      big = true;
      if (done) { // große Götter-Truhe statt Jackpot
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
      if (o) loot.push({ k: 'outfit', id: o }); else { loot.push({ k: 'gems', n: 300 }); loot.push({ k: 'runes', n: 5 }); }
      big = true; msg = 'Drei Helme – ein neues Outfit!'; break;
    }
    case 'rune': {
      const myth = m === 'loki' && Math.random() < 0.25;
      loot.push({ k: 'weapon', item: gmWeapon(m, myth ? 4 : 3) }); big = true; msg = myth ? 'Lokis Trick – eine MYTHISCHE Waffe!' : 'Drei Runensteine – legendär!'; break;
    }
    case 'axe': loot.push({ k: 'weapon', item: gmWeapon(m, 2) }); msg = 'Drei Äxte – eine epische Waffe!'; break;
    case 'gem': loot.push({ k: 'gems', n: 250 }); big = true; msg = 'Drei Juwelen!'; break;
    case 'mead': loot.push({ k: 'gold', n: Math.round(1500 * goldScale()) }); loot.push({ k: 'runes', n: 3 }); msg = 'Met für alle!'; break;
    case 'coin': loot.push({ k: 'gold', n: Math.round(600 * goldScale()) }); msg = 'Klingende Münzen!'; break;
    case 'pair': {
      const s = reels.find((x, i) => reels.indexOf(x) !== i);
      const P = { gem: { k: 'gems', n: 25 }, rune: { k: 'runes', n: 2 }, axe: { k: 'parts', n: 15 }, helm: { k: 'parts', n: 10 }, chest: { k: 'gems', n: 40 },
        mead: { k: 'gold', n: Math.round(300 * goldScale()) }, coin: { k: 'gold', n: Math.round(200 * goldScale()) } };
      loot.push(P[s] || { k: 'gems', n: 60 }); msg = `Zwei ${GM_SYM_NAME(s)} – ein kleiner Gewinn`; break;
    }
    default: msg = M.laugh;
  }
  if (loot.some(l => l.k === 'outfit' || l.k === 'cosm')) gmSetPity(m, 0);
  return { res, reels, loot, big, great, msg, m };
}
function GM_SYM_NAME(s) { return { coin: 'Münzen', mead: 'Methörner', helm: 'Helme', axe: 'Äxte', gem: 'Juwelen', rune: 'Runensteine', wolf: 'Wölfe', raven: 'Raben', sun: 'Sonnen', sword: 'Schwerter', chest: 'Truhen' }[s] || s; }

/* ---------- Symbole ---------- */
Object.assign(SYM_NAME, { raven: 'Rabe', sun: 'Sonne', sword: 'Schwert', chest: 'Götter-Truhe' });
{
  const _dsym = drawSym;
  drawSym = function (g, k) {
    if (!['raven', 'sun', 'sword', 'chest'].includes(k)) return _dsym(g, k);
    g.save(); g.translate(48, 48); g.lineJoin = 'round'; g.lineCap = 'round';
    const ol = '#1a0f08', lin = (y0, y1, a, b, x0 = 0, x1 = 0) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; };
    if (k === 'raven') {
      g.beginPath(); g.moveTo(-30, 6); g.quadraticCurveTo(-18, -30, 4, -14); g.quadraticCurveTo(16, -26, 34, -20); g.quadraticCurveTo(20, -10, 18, 4); g.quadraticCurveTo(14, 22, -6, 26); g.lineTo(-20, 34); g.lineTo(-14, 20); g.quadraticCurveTo(-26, 18, -30, 6); g.closePath();
      g.fillStyle = lin(-30, 34, '#4a4a6a', '#0e0e18'); g.fill(); g.lineWidth = 4; g.strokeStyle = ol; g.stroke();
      g.strokeStyle = 'rgba(140,170,255,.55)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-22, 4); g.quadraticCurveTo(-12, -16, 2, -10); g.stroke(); g.beginPath(); g.moveTo(-14, 14); g.quadraticCurveTo(0, 4, 12, 6); g.stroke();
      g.beginPath(); g.moveTo(26, -20); g.lineTo(42, -16); g.lineTo(26, -12); g.closePath(); g.fillStyle = '#e8c04a'; g.fill(); g.lineWidth = 3; g.stroke();
      g.shadowColor = '#9ad8ff'; g.shadowBlur = 10; g.fillStyle = '#bfe6ff'; g.beginPath(); g.arc(20, -18, 3.4, 0, TAU); g.fill();
    } else if (k === 'sun') {
      g.shadowColor = '#ffb02a'; g.shadowBlur = 14;
      for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * TAU / 12); g.beginPath(); g.moveTo(-6, -22); g.lineTo(0, i % 2 ? -36 : -42); g.lineTo(6, -22); g.closePath(); g.fillStyle = i % 2 ? '#ffb02a' : '#ffe07a'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = ol; g.stroke(); g.restore(); }
      g.shadowBlur = 0;
      const gr = g.createRadialGradient(-6, -6, 2, 0, 0, 26); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(0.5, '#ffd84a'); gr.addColorStop(1, '#d8801a');
      g.beginPath(); g.arc(0, 0, 24, 0, TAU); g.fillStyle = gr; g.fill(); g.lineWidth = 4; g.strokeStyle = ol; g.stroke();
      g.strokeStyle = '#b8600a'; g.lineWidth = 2.5; g.beginPath(); for (let a = 0; a < TAU * 2.2; a += 0.25) { const r = 2 + a * 1.4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke();
    } else if (k === 'sword') {
      g.rotate(-0.6);
      g.beginPath(); g.moveTo(0, -42); g.lineTo(7, -32); g.lineTo(6, 10); g.lineTo(-6, 10); g.lineTo(-7, -32); g.closePath(); g.fillStyle = lin(0, 0, '#ffffff', '#7a8898', -7, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = ol; g.stroke();
      g.strokeStyle = '#c8281e'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -28); g.lineTo(0, 2); g.moveTo(0, -28); g.lineTo(-5, -21); g.moveTo(0, -28); g.lineTo(5, -21); g.stroke();
      g.beginPath(); g.moveTo(-20, 10); g.quadraticCurveTo(0, 16, 20, 10); g.lineTo(20, 16); g.quadraticCurveTo(0, 22, -20, 16); g.closePath(); g.fillStyle = '#e8b84a'; g.fill(); g.lineWidth = 3.5; g.stroke();
      g.fillStyle = '#6a2a1a'; g.fillRect(-4, 18, 8, 16); g.strokeRect(-4, 18, 8, 16);
      g.beginPath(); g.arc(0, 38, 5.5, 0, TAU); g.fillStyle = '#e8b84a'; g.fill(); g.stroke();
    } else if (k === 'chest') {
      g.shadowColor = '#ffd84a'; g.shadowBlur = 16;
      g.beginPath(); g.moveTo(-32, -6); g.quadraticCurveTo(-32, -30, 0, -30); g.quadraticCurveTo(32, -30, 32, -6); g.closePath(); g.fillStyle = lin(-30, -6, '#b87a3a', '#6a3a14'); g.fill(); g.lineWidth = 4; g.strokeStyle = ol; g.stroke();
      g.shadowBlur = 0;
      g.fillStyle = lin(-6, 30, '#9a5a24', '#4a240a'); g.fillRect(-32, -6, 64, 34); g.strokeRect(-32, -6, 64, 34);
      g.fillStyle = '#ffd84a'; for (const x of [-24, 18]) { g.fillRect(x, -28, 6, 56); g.strokeRect(x, -28, 6, 56); }
      g.fillRect(-32, -9, 64, 6); g.strokeRect(-32, -9, 64, 6);
      g.beginPath(); g.arc(0, 6, 7, 0, TAU); g.fillStyle = '#ffe07a'; g.fill(); g.lineWidth = 3; g.stroke();
      g.fillStyle = '#1a0f08'; g.fillRect(-1.5, 4, 3, 7);
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,240,160,.9)'; for (const [x, y, r] of [[-14, -18, 3], [12, -22, 2.4], [24, -4, 2]]) { g.beginPath(); g.moveTo(x, y - r * 2); g.lineTo(x + r * 0.5, y); g.lineTo(x, y + r * 2); g.lineTo(x - r * 0.5, y); g.fill(); g.beginPath(); g.moveTo(x - r * 2, y); g.lineTo(x, y + r * 0.5); g.lineTo(x + r * 2, y); g.lineTo(x, y - r * 0.5); g.fill(); } g.restore();
    }
    g.restore();
  };
}

/* ---------- Kosmetik-Skins (nur Aussehen) ---------- */
const COSM = {};
{
  const lin = (g, y0, y1, a, b) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; };
  const fxOn = () => GFX.particles !== 0;
  const glowAt = (g, x, y, r, col, a = 1) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= a; g.drawImage(glowSpr(col), x - r, y - r, r * 2, r * 2); g.restore(); };
  const serp = (g, t, front) => { // Midgardschlange um den Zwerg
    const N = 22;
    for (let i = N - 1; i >= 0; i--) {
      const a = t * 1.6 - i * 0.24, s = Math.sin(a); if ((s >= 0) !== front) continue;
      const x = Math.cos(a) * 19, y = 9 + s * 6, r = i === 0 ? 3.6 : 2.8 - i * 0.07;
      g.beginPath(); g.arc(x, y, r, 0, TAU); g.lineWidth = 1; fs(g, i % 3 === 0 ? '#3aa03a' : '#2a7a2a', OL);
      if (i === 0) { g.fillStyle = '#ffd84a'; circ(g, x + Math.cos(a + 1.57) * 1.6, y - 1, 0.9); if (Math.sin(t * 6) > 0.3) { g.strokeStyle = '#e03a3a'; g.lineWidth = 0.7; ln(g, x, y, x - Math.sin(a) * 6, y + Math.cos(a) * 2); } }
    }
  };
  const wings = (g, t, col1, col2, span = 1) => {
    const fl = Math.sin(t * 2.6) * 0.12;
    for (const s of [-1, 1]) {
      g.save(); g.translate(s * 4, -5); g.rotate(s * (-0.05 + fl)); g.scale(s * span, span);
      for (let i = 0; i < 6; i++) { const k = i / 5; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(10 + k * 6, -14 + k * 10, 26 - k * 4, -22 + k * 26); g.quadraticCurveTo(14 + k * 2, -6 + k * 10, 2, 4); g.closePath(); g.lineWidth = 1; fs(g, lin(g, -22, 10, col1, col2), OL); }
      g.strokeStyle = 'rgba(160,180,255,.35)'; g.lineWidth = 0.7; ln(g, 2, -1, 22, -18);
      g.restore();
    }
  };
  const flame = (g, x, y, h, w, t, i) => {
    const sw = Math.sin(t * 9 + i * 1.7) * 2;
    g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * 0.6, y - h * 0.6, x + sw, y - h); g.quadraticCurveTo(x + w * 0.6, y - h * 0.5, x + w, y); g.closePath();
    const gr = g.createLinearGradient(0, y - h, 0, y); gr.addColorStop(0, 'rgba(255,80,20,0)'); gr.addColorStop(0.45, 'rgba(255,110,30,.75)'); gr.addColorStop(1, 'rgba(255,230,140,.9)'); g.fillStyle = gr; g.fill();
  };
  Object.assign(COSM, {
    schlangenreif: { m: 'loki', rar: 4, name: 'Midgard-Reif', desc: 'Die Weltenschlange windet sich um dich',
      back(g, t) { serp(g, t, false); }, front(g, t) { serp(g, t, true); } },
    trugschatten: { m: 'loki', rar: 3, name: 'Trugschatten', desc: 'Grüne Trugbilder folgen jedem Schritt', clones: true,
      back(g, t) { glowAt(g, 0, 0, 26, '#7dff6a', 0.35); } },
    rabenschwingen: { m: 'odin', rar: 4, name: 'Rabenschwingen', desc: 'Mächtige Schwingen aus Rabenfedern',
      back(g, t) { glowAt(g, 0, -10, 40, '#4a6aff', 0.35); wings(g, t, '#4a4a70', '#0a0a14', 1.5); },
      front(g, t) { if (!fxOn()) return; for (let i = 0; i < 2; i++) { const p = (t * 0.35 + i * 0.5) % 1, x = -16 + i * 30 + Math.sin(t * 2 + i) * 4, y = -20 + p * 34; g.save(); g.globalAlpha *= Math.sin(p * Math.PI); g.translate(x, y); g.rotate(Math.sin(t * 3 + i) * 0.8); g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(2.4, 0, 0, 4); g.quadraticCurveTo(-2.4, 0, 0, -4); g.fillStyle = '#1a1a2a'; g.fill(); g.restore(); } } },
    runenkreis: { m: 'odin', rar: 3, name: 'Runenkreis', desc: 'Ein Kreis aus Odins Runen unter dir',
      back(g, t) {
        g.save(); g.translate(0, 14); g.scale(1, 0.38); g.rotate(t * 0.6); glowAt(g, 0, 0, 34, '#8ab4ff', 0.55);
        g.strokeStyle = '#bfd8ff'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 24, 0, TAU); g.stroke(); g.lineWidth = 0.9; g.beginPath(); g.arc(0, 0, 19, 0, TAU); g.stroke();
        g.lineWidth = 1.4; for (let i = 0; i < 8; i++) { const a = i * TAU / 8; drawRune(g, i, Math.cos(a) * 21.5, Math.sin(a) * 21.5, 0.55); }
        g.restore();
      },
      front(g, t) { if (!fxOn()) return; g.save(); g.strokeStyle = '#cfe2ff'; g.lineWidth = 1; g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const p = (t * 0.4 + i / 3) % 1; g.globalAlpha = Math.sin(p * Math.PI); drawRune(g, i + 1, -14 + i * 14, 10 - p * 34, 0.6); } g.restore(); } },
    sonnenkranz: { m: 'baldur', rar: 4, name: 'Sonnenkranz', desc: 'Ein strahlender Heiligenschein aus Licht',
      back(g, t) {
        g.save(); g.translate(0, -17); glowAt(g, 0, 0, 34, '#ffe08a', pulse(t, 2, 0.7)); g.rotate(t * 0.4);
        for (let i = 0; i < 16; i++) { g.save(); g.rotate(i * TAU / 16); g.beginPath(); g.moveTo(-1.4, -15); g.lineTo(0, i % 2 ? -21 : -25); g.lineTo(1.4, -15); g.closePath(); g.fillStyle = i % 2 ? 'rgba(255,200,60,.85)' : 'rgba(255,240,170,.95)'; g.fill(); g.restore(); }
        g.strokeStyle = '#fff2b0'; g.lineWidth = 1.8; g.beginPath(); g.arc(0, 0, 14.5, 0, TAU); g.stroke();
        g.restore();
      } },
    lichtfunken: { m: 'baldur', rar: 3, name: 'Lichtfunken', desc: 'Goldene Funken steigen um dich auf',
      back(g, t) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(0, -40, 0, 16); gr.addColorStop(0, 'rgba(255,230,140,0)'); gr.addColorStop(1, 'rgba(255,230,140,.35)'); g.fillStyle = gr; g.fillRect(-14, -40, 28, 56); g.restore(); },
      front(g, t) { if (!fxOn()) return; for (let i = 0; i < 6; i++) { const p = (t * 0.45 + i / 6) % 1, x = Math.sin(i * 2.3 + t) * 15, y = 14 - p * 44; glowAt(g, x, y, 4.5, '#ffd84a', Math.sin(p * Math.PI)); } } },
    kriegsbanner: { m: 'tyr', rar: 3, name: 'Kriegsbanner', desc: 'Tyrs Banner weht auf deinem Rücken',
      back(g, t) {
        g.strokeStyle = OL; g.lineWidth = 3; ln(g, -7, 6, -9, -40); g.strokeStyle = '#7a5a3a'; g.lineWidth = 1.6; ln(g, -7, 6, -9, -40);
        g.beginPath(); g.arc(-9, -41, 1.8, 0, TAU); fs(g, '#ffd84a', OL);
        const w = (y) => Math.sin(t * 5 + y * 0.2) * 2.4;
        g.beginPath(); g.moveTo(-9, -38); g.lineTo(-27 + w(0), -36); g.lineTo(-24 + w(10), -27); g.lineTo(-28 + w(20), -18); g.lineTo(-8.5, -20); g.closePath(); g.lineWidth = 1.1; fs(g, lin(g, -38, -18, '#c8281e', '#6a0a0a'), OL);
        g.strokeStyle = '#ffd84a'; g.lineWidth = 1.4; const cx = -17 + w(8) * 0.5; ln(g, cx, -34, cx, -22); ln(g, cx, -34, cx - 3, -30.5); ln(g, cx, -34, cx + 3, -30.5);
      } },
    flammenaura: { m: 'tyr', rar: 4, name: 'Kriegsflammen', desc: 'Lodernde Kriegsflammen umhüllen dich',
      back(g, t) { g.save(); g.globalCompositeOperation = 'lighter'; glowAt(g, 0, 0, 30, '#ff5a1a', pulse(t, 4, 0.6)); for (let i = 0; i < 5; i++) flame(g, -16 + i * 8, 16, 26 + Math.sin(t * 6 + i) * 6, 5, t, i); g.restore(); },
      front(g, t) { if (!fxOn()) return; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) flame(g, -12 + i * 12, 17, 12 + Math.sin(t * 7 + i * 2) * 4, 3.5, t, i + 5); for (let i = 0; i < 4; i++) { const p = (t * 0.7 + i / 4) % 1; glowAt(g, Math.sin(i * 3 + t * 2) * 14, 10 - p * 40, 3, '#ffb04a', 1 - p); } g.restore(); } },
  });
}
let COSM_FORCE = undefined; // Vorschau: bestimmten Skin erzwingen (null = keiner)
{
  const _dd = drawDwarf;
  drawDwarf = function (g, x, y, face, sc, o, st) {
    const id = COSM_FORCE !== undefined ? COSM_FORCE : (o && o.id === save.outfit ? save.cosmOn : null);
    const C = id && COSM[id];
    if (!C) return _dd(g, x, y, face, sc, o, st);
    const s = st || {}, t = s.t || time;
    const layer = f => { if (!f) return; g.save(); g.translate(x, y); g.scale(face * sc, sc); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 1.3; try { f(g, t); } catch (e) { } g.restore(); };
    layer(C.back);
    if (C.clones) {
      for (const k of [-1, 1]) { g.save(); g.globalAlpha *= 0.28 + Math.sin(t * 3 + k) * 0.06; const off = k * (11 + Math.sin(t * 2.4 + k) * 2) * sc; _dd(g, x + off, y - 1 * sc, face, sc, o, Object.assign({}, s, { t: t - 0.15 })); g.restore(); }
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.3; g.drawImage(glowSpr('#7dff6a'), x - 26 * sc, y - 30 * sc, 52 * sc, 52 * sc); g.restore();
    }
    _dd(g, x, y, face, sc, o, st);
    layer(C.front);
  };
}
/* Outfit-Effekte der neuen Götter-Outfits (Rücken/Front) */
{
  const glowAt = (g, x, y, r, col, a = 1) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= a; g.drawImage(glowSpr(col), x - r, y - r, r * 2, r * 2); g.restore(); };
  const raven = (g, x, y, a, fl) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#14121e'; g.beginPath(); g.ellipse(0, 0, 4.4, 2, 0, 0, TAU); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-1, 0); g.quadraticCurveTo(0, s * (5 + fl * 3), -5, s * (6 + fl * 2)); g.lineTo(-1.5, s * 1); g.fill(); } g.beginPath(); g.moveTo(4, -0.6); g.lineTo(6.6, 0); g.lineTo(4, 0.9); g.fillStyle = '#e8c04a'; g.fill(); g.restore(); };
  const OX = {
    allvater: {
      back(g, t) { glowAt(g, 0, -6, 30, '#9ad8ff', 0.3); },
      front(g, t) { for (let i = 0; i < 2; i++) { const a = t * 1.4 + i * Math.PI, s = Math.sin(a); raven(g, Math.cos(a) * 20, -24 + s * 5, a + Math.PI / 2, Math.sin(t * 14 + i)); } } },
    lichtgott: {
      back(g, t) { g.save(); g.translate(0, -10); glowAt(g, 0, 0, 36, '#fff2a0', pulse(t, 2, 0.6)); g.rotate(t * 0.3); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,240,170,.32)'; for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); g.beginPath(); g.moveTo(-3, -8); g.lineTo(0, -34); g.lineTo(3, -8); g.fill(); } g.restore(); },
      front(g, t) { if (GFX.particles === 0) return; for (let i = 0; i < 4; i++) { const p = (t * 0.5 + i / 4) % 1; glowAt(g, Math.sin(i * 2.1 + t) * 16, 12 - p * 40, 3.5, '#fff6c0', Math.sin(p * Math.PI)); } } },
    kriegsherr: {
      back(g, t) { glowAt(g, 0, 0, 28, '#ff4a2a', 0.3); g.strokeStyle = OL; g.lineWidth = 3; ln(g, 8, 8, 12, -34); g.strokeStyle = '#8a8e98'; g.lineWidth = 1.6; ln(g, 8, 8, 12, -34);
        const w = y => Math.sin(t * 5 + y * 0.25) * 2.2; g.beginPath(); g.moveTo(11.6, -31); g.lineTo(28 + w(0), -29); g.lineTo(25 + w(8), -22); g.lineTo(29 + w(16), -15); g.lineTo(10.8, -17); g.closePath(); g.lineWidth = 1; fs(g, '#7a0e0e', OL);
        g.strokeStyle = '#ffd84a'; g.lineWidth = 1.3; const cx = 19 + w(6) * 0.5; ln(g, cx, -28, cx, -18); ln(g, cx, -28, cx - 2.6, -25); ln(g, cx, -28, cx + 2.6, -25); },
      front(g, t) { if (GFX.particles === 0) return; for (let i = 0; i < 3; i++) { const p = (t * 0.8 + i / 3) % 1; glowAt(g, -10 + i * 10 + Math.sin(t * 3 + i) * 3, 10 - p * 30, 3, '#ff8a3a', 1 - p); } } },
  };
  const _dd = drawDwarf;
  drawDwarf = function (g, x, y, face, sc, o, st) {
    const S = o && OX[o.id];
    if (!S) return _dd(g, x, y, face, sc, o, st);
    const s = st || {}, t = s.t || time;
    const layer = f => { if (!f) return; g.save(); g.translate(x, y); g.scale(face * sc, sc); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 1.3; try { f(g, t); } catch (e) { } g.restore(); };
    layer(S.back); _dd(g, x, y, face, sc, o, st); layer(S.front);
  };
}
/* Vorschau-Leinwände für Skins */
function gmPaintCosm(root) {
  (root || document).querySelectorAll('canvas.cosv').forEach(c => {
    if (c._vis !== undefined && !cvVisible(c)) return; cvVisible(c);
    const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
    const eq = equippedItem(), id = c.dataset.c || null;
    COSM_FORCE = id; try { drawDwarf(g, c.width / 2, c.height * 0.7, 1, c.width / 62, outfitObj(), { t: time, weapon: eq.type, metal: RARITY[eq.rar].metal }); } catch (e) { } COSM_FORCE = undefined;
  });
}
setInterval(() => { if (state === 'menu' && (curTab === 'slots' || curTab === 'wardrobe')) gmPaintCosm($('pageBody')); }, 80);

/* ---------- Gewinne anwenden ---------- */
{
  const _sa = slotApply;
  slotApply = function (loot) {
    for (const l of loot) {
      if (l.k === 'cosm' && !save.cosm.includes(l.id)) save.cosm.push(l.id);
      if (l.k === 'weapon') save.slotSeen[l.item.type] = save.slotSeen[l.item.type] || !!WTYPES[l.item.type].slot;
    }
    _sa(loot.filter(l => l.k !== 'cosm'));
  };
  const _slc = slotLootCard;
  slotLootCard = function (l, i) {
    if (l.k !== 'cosm') return _slc(l, i);
    const C = COSM[l.id];
    return `<div class="loot r${C.rar} slotOut cosLoot" style="animation-delay:${0.2 + i * 0.12}s"><canvas class="cosv" width="110" height="110" data-c="${l.id}"></canvas><b style="color:${RARITY[C.rar].col}">${C.name}</b><span class="small">Skin · nur Aussehen</span><button class="btn green mini" data-wearc="${l.id}">Anlegen</button></div>`;
  };
}

/* ---------- Seite ---------- */
let gmAuto = null;
// 7.4.9: Anzahl der Auto-Drehs wählbar (längere Auto-Läufe)
const GM_AUTO_N = [10, 25, 50, 100];
function gmAutoN() { return GM_AUTO_N.includes(save.autoN) ? save.autoN : 10; }
function gmPayRows(m) {
  const M = MACH[m], done = gmComplete(m), sy = k => k === 'jack' ? M.jack : k;
  const T = {
    jack: done ? `<b>Große ${M.god}-Truhe:</b> Skin + mythische Waffe + 400 {gem} + 6 Runen + 3 {lcoin}` : m === 'loki' ? 'Jackpot: Mythisches Outfit + mythische Waffe + 200 {gem}' : `Jackpot: Mythisches Outfit „${OUTFIT[M.outfits.find(id => OUTFIT[id].rar === 4)].name}“ + 200 {gem}`,
    chest: `${M.god}-Truhe: Kosmetik-Skin + legendäre Waffe`,
    helm: 'Exklusives Outfit aus dem Automaten',
    rune: m === 'loki' ? 'Legendäre Waffe – 25 % Chance auf MYTHISCH' : 'Legendäre Waffe',
    gem: '250 Juwelen', axe: 'Epische Waffe', mead: 'Viel Gold + 3 Runensteine', coin: 'Gold',
  };
  return ['jack', 'chest', 'helm', 'rune', 'gem', 'axe', 'mead', 'coin'].map(k => `<div class="payRow${k === 'jack' ? ' jack' : k === 'chest' ? ' gchest' : ''}"><span class="p3">${symTag(sy(k))}${symTag(sy(k))}${symTag(sy(k))}</span><span class="grow">${T[k]}</span><span class="pct">${pctTxt(GM_CH[k])}</span></div>`).join('')
    + `<div class="payRow"><span class="p3">${symTag(M.jack)}${symTag(M.jack)}<i class="anyS">?</i></span><span class="grow">Zwei Gleiche: kleiner Gewinn (Gold, Teile, Runen oder Juwelen)</span><span class="pct">${pctTxt(GM_CH.pair)}</span></div>
    <div class="payRow none"><span class="p3"><i class="anyS">–</i></span><span class="grow">Nichts – ${M.laugh.split('…')[0]}</span><span class="pct">${pctTxt(GM_CH.none)}</span></div>`;
}
renderSlots = function () {
  const m = gmCur(), M = MACH[m], coins = save.slotCoins || 0, free = slotFreeReady(), pity = Math.min(SLOT_PITY, gmPity(m)), done = gmComplete(m), [pn, pt] = gmProgress(m);
  const syms = gmSyms(m);
  const reel = i => `<div class="reel" id="reel${i}"><div class="strip">${[pick(syms), save.slotLast && save.slotLastM === m ? save.slotLast[i] : pick(syms), pick(syms)].map(k => `<div class="cell">${symTag(k)}</div>`).join('')}</div></div>`;
  const tabs = GM_ORDER.map(k => { const [a, b] = gmProgress(k); return `<button class="gmTab${k === m ? ' on' : ''}${gmComplete(k) ? ' done' : ''}" data-mach="${k}" style="--mc:${MACH[k].col}">${symTag(MACH[k].jack)}<b>${MACH[k].god}</b><small>${a}/${b}</small></button>`; }).join('');
  const outs = M.outfits.map(id => { const o = OUTFIT[id], own = save.outfits.includes(id);
    return `<div class="soCard r${o.rar}${own ? ' own' : ''}" style="--rc:${RARITY[o.rar].col}"><canvas class="ocv" width="96" height="96" data-o="${o.id}"></canvas><b style="color:${RARITY[o.rar].col}">${o.name}</b><span class="small">${o.bonusTxt}</span>${own ? '<span class="badge">{check} Besitzt du</span>' : `<span class="small dq">${o.rar === 4 ? 'Jackpot' : 'Drei Helme'}</span>`}</div>`; }).join('');
  const ws = M.weapons.map(k => { const own = gmOwnW(k); return `<div class="swCard${own ? ' own' : ''}" style="--mc:${M.col}">${weaponCanvas({ type: k, rar: 3 }, 64)}<b>${WTYPES[k].name}</b><span class="small">${WTYPES[k].desc}</span>${own ? '<span class="badge">{check}</span>' : ''}</div>`; }).join('');
  const cs = M.cosm.map(id => { const C = COSM[id], own = save.cosm.includes(id), on = save.cosmOn === id;
    return `<div class="soCard cosCard r${C.rar}${own ? ' own' : ''}" style="--rc:${RARITY[C.rar].col}"><canvas class="cosv" width="96" height="96" data-c="${id}"></canvas><b style="color:${RARITY[C.rar].col}">${C.name}</b><span class="small">${C.desc}</span>${own ? `<button class="btn ${on ? '' : 'green'} mini" data-cos="${id}">${on ? 'Ablegen' : 'Anlegen'}</button>` : `<span class="small dq">{chest} ${M.god}-Truhe</span>`}</div>`; }).join('');
  const autoOn = !!gmAuto;
  pageSet('{slot} Glücksspiel', `
    <div class="gmTabs">${tabs}</div>
    <div class="slotHud"><span class="chip c-coin">${slotCoinIc()}<b>${coins}</b><small>Glücksmünzen</small></span>
      <span class="pity"><small>${M.god}s Gunst – ${M.outfits.some(id => !save.outfits.includes(id)) ? 'Outfit' : 'Truhe'} garantiert</small><span class="pbar"><i style="width:${pity / SLOT_PITY * 100}%"></i></span><b>${pity}/${SLOT_PITY}</b></span></div>
    ${done ? `<div class="gmDone" style="--mc:${M.col}">{chest} Automat komplett! Der Jackpot wird zur <b>großen ${M.god}-Truhe</b>.</div>` : ''}
    <div class="slotMachine m-${m}${slotBusy ? ' busy' : ''}${autoOn ? ' auto' : ''}" style="--mc:${M.col};--md:${M.dark}">
      <div class="smTop"><i class="gear g1"></i><div class="smPlaque"><small>${M.runes}</small>${M.name}</div><i class="gear g2"></i>
        <i class="torch t1"><b></b></i><i class="torch t2"><b></b></i></div>
      <div class="smBody">
        <div class="smWindow">${reel(0)}${reel(1)}${reel(2)}<div class="payline"></div><div class="smShade"></div></div>
        <div class="smLever" id="smLever"><i class="slotBase"></i><i class="rod"></i><i class="knob"></i></div>
      </div>
      <div class="smMsg" id="smMsg">${autoOn ? `Auto-Dreh: noch ${gmAuto.left}…` : slotBusy ? 'Die Walzen drehen sich…' : 'Zieh am Hebel – oder tippe auf Drehen!'}</div>
      <div class="smBtns">
        ${free ? `<button class="btn green" data-spin="free">{star} Gratis-Dreh</button>` : ''}
        <button class="btn gold" data-spin="coin" ${coins > 0 ? '' : 'disabled'}>${slotCoinIc()} 1 Münze</button>
        <button class="btn blue" data-spin="gems" ${save.gems >= SLOT_COST ? '' : 'disabled'}>{gem} ${SLOT_COST}</button>
      </div>
      <div class="smBtns gmAutoRow">
        ${autoOn ? `<button class="btn red" id="gmStop">✕ Auto stoppen (${gmAuto.left})</button>` : `
        <div class="gmAutoN"><span>Auto-Drehs:</span>${GM_AUTO_N.map(n => `<button class="${gmAutoN() === n ? 'on' : ''}" data-autoN="${n}">×${n}</button>`).join('')}</div>
        <button class="btn gold" data-auto="coin" ${coins > 0 ? '' : 'disabled'}>{auto} Auto ×${Math.min(gmAutoN(), Math.max(1, coins))} ${slotCoinIc()}</button>
        <button class="btn blue" data-auto="gems" ${save.gems >= SLOT_COST ? '' : 'disabled'}>{auto} Auto ×${Math.max(1, Math.min(gmAutoN(), Math.floor(save.gems / SLOT_COST)))} {gem} ${SLOT_COST * Math.max(1, Math.min(gmAutoN(), Math.floor(save.gems / SLOT_COST)))}</button>`}
      </div>
      <div class="smOdds"><span>${symTag(M.jack)} ${done ? 'Große Truhe' : 'Jackpot'} ${pctTxt(GM_CH.jack)}</span><span>${symTag('chest')} Truhe ${pctTxt(GM_CH.chest)}</span><span>${symTag('helm')} Outfit ${pctTxt(GM_CH.helm + GM_CH.jack)}</span><span>${symTag('rune')} Legendär ${pctTxt(GM_CH.rune)}</span></div>
      <div class="small center smNote">${free ? 'Heute wartet noch ein Gratis-Dreh auf dich.' : 'Gratis-Dreh morgen wieder.'} Sammlung ${M.god}: ${pn}/${pt}</div>
    </div>
    <div class="sec">{scroll} Gewinntabelle · ${M.god}</div><div class="payTab">${gmPayRows(m)}</div>
    <div class="sec">{helmet} Exklusive Outfits</div><div class="soGrid">${outs}</div>
    <div class="sec">{blade} Exklusive Waffen</div><div class="swGrid">${ws}</div>
    <div class="sec">{star} Kosmetik-Skins <span class="small">(nur Aussehen, über jedes Outfit)</span></div><div class="soGrid">${cs}</div>
    <div class="sec">{lcoin} So bekommst du Glücksmünzen</div>
    <div class="gmCoins"><span>{crown} Tagesboss besiegen</span><span>{flag} Level geschafft: +1 (erstes Mal +3)</span><span>{tree} Endlos: +1 je 10 Tiefen</span><span>{chest} Mimic besiegen: 35 %</span><span>{skull} Boss besiegen: 10 %</span><span>{fire} Blutkammer: +1</span><span>{cal} Tägliche Anmeldung</span></div>`);
  const pb = $('pageBody');
  pb.querySelectorAll('[data-spin]').forEach(b => b.onclick = () => slotSpin(b.dataset.spin));
  pb.querySelectorAll('[data-auto]').forEach(b => b.onclick = () => gmAutoStart(b.dataset.auto));
  pb.querySelectorAll('[data-autoN]').forEach(b => b.onclick = () => { if (slotBusy || gmAuto) return; save.autoN = +b.dataset.auton; persist(); sfx('click'); const st = pb.scrollTop; renderPage(); pb.scrollTop = st; });
  pb.querySelectorAll('[data-mach]').forEach(b => b.onclick = () => { if (slotBusy || gmAuto) { toastMenu('Erst die Walzen anhalten lassen'); return; } save.slotM = b.dataset.mach; slotLastRes = null; persist(); sfx('click'); renderPage(); });
  pb.querySelectorAll('[data-cos]').forEach(b => b.onclick = () => { const id = b.dataset.cos; save.cosmOn = save.cosmOn === id ? null : id; persist(); sfx('buy'); renderPage(); });
  const st = $('gmStop'); if (st) st.onclick = () => { if (gmAuto) gmAuto.left = 0; st.disabled = true; st.textContent = 'Stoppt nach diesem Dreh…'; };
  $('smLever').onclick = () => slotSpin(slotFreeReady() ? 'free' : (save.slotCoins || 0) > 0 ? 'coin' : 'gems');
  // Gewinne direkt im Automaten (wie bisher)
  if (typeof slotResHtml === 'function') {
    const btns = pb.querySelector('.smBtns'); if (btns) btns.insertAdjacentHTML('beforebegin', slotResHtml());
    if (slotLastRes && !gmAuto) { const mm = $('smMsg'); if (mm) mm.innerHTML = slotLastRes.msg; }
    slotWireChips(); gmWireChips(pb); paintCanvases(pb);
  }
  gmPaintCosm(pb);
};
function gmWireChips(root) {
  root.querySelectorAll('[data-wearc]').forEach(b => b.onclick = () => { save.cosmOn = b.dataset.wearc; persist(); sfx('buy'); b.textContent = 'Angelegt'; b.disabled = true; updateMenu(); });
}
if (typeof slotChip === 'function') {
  const _sc = slotChip;
  slotChip = function (l) {
    if (l.k !== 'cosm') return _sc(l);
    const C = COSM[l.id];
    return `<span class="swChip r${C.rar}" style="--rc:${RARITY[C.rar].col}"><canvas class="cosv" width="56" height="56" data-c="${l.id}"></canvas><b>${C.name}</b><button class="btn green mini" data-wearc="${l.id}">Anlegen</button></span>`;
  };
}
function gmCanPay(how) { return how === 'free' ? slotFreeReady() : how === 'coin' ? save.slotCoins > 0 : save.gems >= SLOT_COST; }
slotSpin = function (how, fast) {
  if (slotBusy) return;
  if (!gmCanPay(how)) { if (how === 'gems') toastMenu('Nicht genug Juwelen'); return; }
  if (curTab !== 'slots') return;
  initAudio();
  const m = gmCur();
  if (how === 'free') save.slotFree = dayKey(); else if (how === 'coin') save.slotCoins--; else save.gems -= SLOT_COST;
  const R_ = gmDecide(m); save.slotLast = R_.reels; save.slotLastM = m; slotApply(R_.loot);
  slotBusy = true; updateMenu();
  const pb = $('pageBody');
  const lever = $('smLever'); if (lever) { lever.classList.remove('pull'); void lever.offsetWidth; lever.classList.add('pull'); } slotSound('lever');
  pb.querySelectorAll('[data-spin],[data-auto],[data-mach]').forEach(b => b.disabled = true);
  const msg = $('smMsg'); if (msg) msg.textContent = gmAuto ? `Auto-Dreh: noch ${gmAuto.left}…` : 'Die Walzen drehen sich…';
  const sbt = $('gmStop'); if (sbt && gmAuto && gmAuto.left > 0) sbt.textContent = `✕ Auto stoppen (${gmAuto.left})`;
  const mc = pb.querySelector('.slotMachine'); if (mc) { mc.classList.add('busy'); mc.classList.remove('win', 'jack'); }
  const f = fast ? 0.42 : 1, durs = [1.5 * f, 2.1 * f, 2.7 * f], cell = pb.querySelector('.reel .cell'), ch = cell ? cell.offsetHeight : 80, syms = gmSyms(m);
  for (let i = 0; i < 3; i++) {
    const el = $('reel' + i); if (!el) continue;
    const st = el.querySelector('.strip'), n = (fast ? 10 : 22) + i * (fast ? 4 : 7), list = [];
    const keep = [...st.querySelectorAll('.cell')].slice(-3).map(c => c.innerHTML);
    for (let j = 0; j < n; j++) list.push(symTag(pick(syms)));
    list.push(symTag(pick(syms)), symTag(R_.reels[i]), symTag(pick(syms)));
    st.style.transition = 'none'; st.style.transform = 'translateY(0)';
    st.innerHTML = keep.concat(list).map(h => `<div class="cell">${h}</div>`).join('');
    void st.offsetHeight;
    st.style.transition = `transform ${durs[i]}s cubic-bezier(.18,.7,.22,1.02)`;
    st.style.transform = `translateY(${-(keep.length + n) * ch}px)`;
    setTimeout(() => { slotSound('stop'); el.classList.add('stopped'); setTimeout(() => el.classList.remove('stopped'), 300); }, durs[i] * 1000);
  }
  let ticks = 0; const tk = setInterval(() => { if (++ticks > (fast ? 11 : 26)) { clearInterval(tk); return; } slotSound('tick'); }, 95);
  setTimeout(() => { slotBusy = false; slotResult(R_); }, durs[2] * 1000 + (fast ? 200 : 350));
};
function gmMerge(list) {
  const out = [], cur = {};
  for (const l of list) { if (CUR[l.k]) cur[l.k] = (cur[l.k] || 0) + l.n; else out.push(l); }
  const big = out.filter(l => l.k !== 'weapon').concat(out.filter(l => l.k === 'weapon').sort((a, b) => b.item.rar - a.item.rar));
  return big.concat(Object.entries(cur).map(([k, n]) => ({ k, n })));
}
slotResult = function (R_) {
  const onPage = curTab === 'slots', PB = $('pageBody'), st = PB.scrollTop;
  if (R_.big) sfx('level'); else if (R_.loot.length) sfx('loot'); else sfx('click');
  if (gmAuto) {
    const A = gmAuto; A.spins++; A.loot.push(...R_.loot); if (R_.big) A.big.push(R_.msg);
    A.left--;
    const more = A.left > 0 && onPage && gmCanPay(A.how);
    if (!more) gmAuto = null;
    slotLastRes = { loot: gmMerge(A.loot), big: A.big.length > 0, msg: more ? R_.msg : `Auto-Dreh beendet: ${A.spins}× gedreht${A.big.length ? ' – ' + A.big[A.big.length - 1] : A.loot.length ? '' : ' – leider nichts'}` };
    if (onPage) { renderPage(); PB.scrollTop = st; const mc = PB.querySelector('.slotMachine'); if (mc) { mc.classList.toggle('win', R_.loot.length > 0); mc.classList.toggle('jack', R_.big); } }
    if (more) setTimeout(() => { if (gmAuto === A) slotSpin(A.how, true); }, R_.big ? 1000 : 380);
    return;
  }
  slotLastRes = R_;
  if (!onPage) return;
  renderPage(); PB.scrollTop = st;
  const mc = PB.querySelector('.slotMachine'); if (mc) { mc.classList.toggle('win', R_.loot.length > 0); mc.classList.toggle('jack', R_.big); }
};
function gmAutoStart(how) {
  if (slotBusy || gmAuto) return;
  if (!gmCanPay(how)) return;
  const N = gmAutoN(), n = how === 'coin' ? Math.min(N, save.slotCoins) : Math.max(1, Math.min(N, Math.floor(save.gems / SLOT_COST)));
  gmAuto = { how, left: n, spins: 0, loot: [], big: [] }; slotLastRes = null;
  renderPage();
  slotSpin(how, true);
}

/* ---------- Garderobe: Skins & Hinweise ---------- */
{
  const _rw = renderWardrobe;
  renderWardrobe = function () {
    _rw();
    const pb = $('pageBody');
    pb.querySelectorAll('.ocard').forEach(card => {
      const cv = card.querySelector('canvas[data-o]'), o = cv && OUTFIT[cv.dataset.o];
      if (!o || !o.machine || save.outfits.includes(o.id)) return;
      const tag = card.querySelector('.slotDq'); if (!tag) return;
      tag.textContent = `{slot} Nur aus ${MACH[o.machine].name}`; tag.onclick = () => { save.slotM = o.machine; setTab('slots'); };
    });
    const og = pb.querySelector('.ogrid'); if (!og) return;
    const sec = document.createElement('div');
    sec.innerHTML = `<div class="sec">{star} Kosmetik-Skins <span class="small">(nur Aussehen – über jedem Outfit)</span></div>
      <div class="ogrid cosGrid">${Object.entries(COSM).map(([id, C]) => { const own = save.cosm.includes(id), on = save.cosmOn === id;
        return `<div class="ocard cosCard${on ? ' eq' : ''}${own ? '' : ' miss'}" style="--rc:${RARITY[C.rar].col}"><canvas class="cosv" width="120" height="120" data-c="${id}"></canvas><b style="color:${RARITY[C.rar].col}">${C.name}</b><span class="small">${C.desc}</span>
          ${own ? `<button class="btn ${on ? '' : 'green'}" data-cos="${id}">${on ? 'Ablegen' : 'Anlegen'}</button>` : `<span class="small dq slotDq" data-gm="${C.m}">{chest} ${MACH[C.m].god}-Truhe im Glücksspiel</span>`}</div>`; }).join('')}</div>`;
    og.after(sec);
    if (typeof fixIcons === 'function') fixIcons(sec);
    sec.querySelectorAll('[data-cos]').forEach(b => b.onclick = () => { const id = b.dataset.cos; save.cosmOn = save.cosmOn === id ? null : id; persist(); sfx('buy'); renderPage(); });
    sec.querySelectorAll('[data-gm]').forEach(b => b.onclick = () => { save.slotM = b.dataset.gm; setTab('slots'); });
    gmPaintCosm(sec);
  };
}

/* ---------- Sammlung ---------- */
{
  const _ac = armCollection;
  armCollection = function () {
    let html = _ac();
    const best = {}; for (const i of save.inv) best[i.type] = Math.max(best[i.type] ?? -1, i.rar);
    const cell = k => { const wt = WTYPES[k], r = best[k], own = r !== undefined;
      return `<div class="ctile${own ? ' r' + r : ' miss'}">${weaponCanvas({ type: k, rar: own ? r : 0 }, 52)}<div><b>${own ? wt.name : '???'}</b><span class="small">${own ? RARITY[r].name : wt.cls}</span></div></div>`; };
    for (const m of ['odin', 'baldur', 'tyr']) html += `<div class="collSec ch" style="--ac:${MACH[m].col}"><div class="collT"><span class="slotIcSm" style="--sc:${MACH[m].col}">${MACH[m].runes.slice(0, 2)}</span><span><b>Glücksspiel · ${MACH[m].name}</b><br><span class="small">nur aus dem Götter-Automaten</span></span></div><div class="collGrid">${MACH[m].weapons.map(cell).join('')}</div></div>`;
    return html;
  };
}

/* ---------- mehr Wege zu Glücksmünzen ---------- */
{
  const _er = endRun;
  endRun = function (win) {
    let coins = 0;
    if (run && !run.daily) {
      if (win && !run.endless) coins += save.cleared[run.ch] ? 1 : 3;
      if (run.endless) coins += Math.floor(run.room / 10);
    }
    _er(win);
    if (coins) { save.slotCoins = (save.slotCoins || 0) + coins; if (lastReward) lastReward.coins = coins; persist(); }
  };
  const _sr = showResult;
  showResult = function (win) {
    _sr(win);
    try {
      if (lastReward && lastReward.coins) {
        const rw = $('panelBody').querySelector('.reward'); if (!rw) return;
        const row = document.createElement('div'); row.className = 'row'; row.innerHTML = `<span class="grow">Glücksmünzen</span><b>${slotCoinIc()} +${lastReward.coins}</b>`;
        const rows = rw.querySelectorAll('.row'); (rows[rows.length - 1] || rw).after(row);
      }
    } catch (e) { }
  };
  const _ke = killEnemy;
  killEnemy = function (e) {
    const fresh = e && !e._gmDone; if (e) e._gmDone = true;
    _ke(e);
    if (!fresh || !run || run.daily) return;
    const ch = e.type === 'mimic' ? 0.35 : e.boss ? 0.1 : 0;
    if (ch && Math.random() < ch) { save.slotCoins = (save.slotCoins || 0) + 1; addText(e.x, e.y - 40, '+1 Glücksmünze', '#9be070', true); persist(); }
  };
}
persist();
