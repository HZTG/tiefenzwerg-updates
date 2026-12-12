'use strict';
/* ================= 6.3 · Zwerginnen: weibliche Outfits mit Frisuren statt Bart ================= */

const FEM_OUTFITS = [
  { id: 'schildmaid', rar: 1, name: 'Schildmaid', cost: 140, atk: 0.05, hp: 0.08, bonusTxt: '+5 % Angriff, +8 % Leben', helmet: 'winged', helm: '#c9d3dc',
    body: '#7a3a2a', body2: '#4a1e14', trim: '#c9a24a', hair: '#ffd27a', hair2: '#c8902a', hairStyle: 'braids', eye: '#3a7ad8', skin: '#f2c39f', boots: '#4a3424', cuff: '#d8cbb0',
    cape: '#2a4a7a', capeTrim: '#e0c060', pauldron: '#b9c3cc', detail: 'rune', glow: '#ffd86a', skirt: '#5a2a1a', ring: '#e0c060' },
  { id: 'heilerin', rar: 2, name: 'Eirs Heilerin', cost: 600, hp: 0.18, aspd: 0.06, bonusTxt: '+18 % Leben, +6 % Tempo', helmet: 'blumen', helm: '#9be070',
    body: '#3a7a5a', body2: '#1e4a34', trim: '#e8d8b0', hair: '#8a4a2a', hair2: '#5a2a14', hairStyle: 'long', eye: '#3a9a5a', skin: '#f0c39a', boots: '#3a2a1a',
    cape: '#2a5a44', capeTrim: '#ffe0f0', detail: 'rune', glow: '#b6ff9a', skirt: '#2a5a44' },
  { id: 'schmiedin', rar: 3, name: 'Glutschmiedin', cost: 1800, atk: 0.16, crit: 0.06, bonusTxt: '+16 % Angriff, +6 % Krit', helmet: 'brille', helm: '#5a4a3a',
    body: '#6a3a22', body2: '#3a1e10', trim: '#2a2a2a', hair: '#e0521e', hair2: '#8a2a0a', hairStyle: 'bun', eye: '#b8761a', skin: '#e8b08a', boots: '#2a1a14', cuff: '#8a8a92',
    pauldron: '#7a7a82', detail: 'magma', glow: '#ff8a3a', skirt: '#4a3226' },
  { id: 'skadi', rar: 4, name: 'Skadis Winterjägerin', cost: 6000, runes: 50, mine: 14, atk: 0.26, aspd: 0.12, crit: 0.08, bonusTxt: '+26 % Angriff, +12 % Tempo, +8 % Krit',
    helmet: 'pelt', helm: '#e8eef2', body: '#5a7a9a', body2: '#2a3a5a', trim: '#e8eef2', hair: '#f4f8ff', hair2: '#a8c0d8', hairStyle: 'braids', eye: '#5ab8e0', skin: '#f2d6c8',
    boots: '#2a3a4a', cuff: '#ffffff', cape: '#e8f0f8', capeTrim: '#9ad8ff', pauldron: '#cfe8f6', detail: 'crystal', glow: '#bff4ff', skirt: '#3a5a7a', ring: '#9ad8ff' },
];
const FEM_PERK = {
  schildmaid: 'Schildwall: Nach jedem Raumwechsel 3 s unverwundbar',
  heilerin: 'Eirs Segen: Alle 10 s heilst du 4 % Leben',
  schmiedin: 'Funkenhammer: Jeder 6. Treffer versprüht Glut und setzt Gegner in Brand',
  skadi: 'Skadis Jagd: Kritische Treffer frieren Gegner kurz ein',
};
for (const o of FEM_OUTFITS) {
  o.fem = true; o.beard = o.hair; o.beard2 = o.hair2; o.beardStyle = 'full';
  o.perk = FEM_PERK[o.id]; o.bonusTxt += ' · ✦ ' + o.perk;
  if (!OUTFIT[o.id]) { OUTFITS.push(o); OUTFIT[o.id] = o; }
}
// Freyjas Outfits sind jetzt ebenfalls Zwerginnen
if (OUTFIT.walkuere) Object.assign(OUTFIT.walkuere, { fem: true, hair: '#ffd890', hair2: '#c8902a', beard: '#ffd890', beard2: '#c8902a', hairStyle: 'braids', eye: '#7a5ad8', skirt: '#6a1a4a' });
if (OUTFIT.brisingamen) Object.assign(OUTFIT.brisingamen, { fem: true, hair: '#ffcf7a', hair2: '#d8902a', beard: '#ffcf7a', beard2: '#d8902a', hairStyle: 'long', eye: '#c84aa0', skirt: '#8a1a5a', necklace: true });

function femLg(g, y0, y1, a, b) { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; }
/* v6.3b: Zwerginnen im Svea-Stil (schlanker Körper, Kleid, Svea-Gesicht) – jede mit eigener Frisur, Farben & Kopfschmuck.
   Sternmal, Herz-Juwel und Sternaura bleiben exklusiv für Sveas Skin. */
const femWings = (g, x, y, s, col, t) => { // kleiner Federflügel am Helm (fächert nach oben-außen)
  g.save(); g.translate(x, y); g.scale(s, 1); g.rotate(Math.sin(t * 3) * 0.06);
  for (let i = 3; i >= 0; i--) { const a = -0.25 - i * 0.32, L = 5.4 - i * 0.5; g.save(); g.rotate(a); g.beginPath(); g.ellipse(L * 0.55, 0, L * 0.6, 1.5, 0, 0, TAU); g.lineWidth = 0.7; fs(g, i % 2 ? shade(col, -12) : col, OL); g.restore(); }
  g.beginPath(); g.arc(0, 0, 1.3, 0, TAU); g.lineWidth = 0.6; fs(g, '#ffd86a', OL);
  g.restore();
};
const femFlake = (g, x, y, r, a) => { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = 'rgba(230,248,255,.9)'; g.lineWidth = 0.6; for (let i = 0; i < 3; i++) { g.rotate(Math.PI / 3); ln(g, -r, 0, r, 0); } g.restore(); };
const FEM_STYLE = {
  schildmaid: { hair: ['#d8a442', '#9a6a1e', '#f6d68a'], hs: 2, zopf: 0, dressC: ['#3a5a9a', '#22386a'], cor: ['#7a5232', '#4a2e18'], tie: '#3a5a9a', eye: '#3a6ab8', boot: '#4a3020',
    back(g, t, sw) { // Rundschild auf dem Rücken
      g.save(); g.translate(-7.5, 2); g.rotate(-0.15);
      g.beginPath(); g.arc(0, 0, 10.5, 0, TAU); g.lineWidth = 1.4; fs(g, femLg(g, -10, 10, '#a8743e', '#6a4422'), OL);
      g.save(); g.clip(); g.strokeStyle = 'rgba(40,20,8,.45)'; g.lineWidth = 0.7; for (const x of [-5, 0, 5]) ln(g, x, -11, x, 11); g.fillStyle = '#3a5a9a'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 10.5, -0.6, 0.9); g.closePath(); g.fill(); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 10.5, 2.5, 4); g.closePath(); g.fill(); g.restore();
      g.beginPath(); g.arc(0, 0, 10.5, 0, TAU); g.strokeStyle = '#c9d3dc'; g.lineWidth = 1.6; g.stroke(); g.strokeStyle = OL; g.lineWidth = 0.6; g.stroke();
      g.beginPath(); g.arc(0, 0, 3, 0, TAU); g.lineWidth = 0.9; fs(g, femLg(g, -3, 3, '#f0f4f8', '#8a96a2'), OL); g.restore(); },
    acc(g, t) { // silberner Flügelreif
      g.strokeStyle = OL; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-11.6, -18.6); g.quadraticCurveTo(0.6, -25, 12.8, -18.6); g.stroke();
      g.strokeStyle = femLg(g, -23, -18, '#f4f8fc', '#9aa6b2'); g.lineWidth = 1.6; g.stroke();
      femWings(g, -11.4, -19.2, -1, '#ffffff', t); femWings(g, 12.6, -19.2, 1, '#ffffff', t);
      g.beginPath(); g.arc(0.6, -21.8, 1.5, 0, TAU); g.lineWidth = 0.6; fs(g, '#5a9aff', OL); g.fillStyle = 'rgba(255,255,255,.8)'; circ(g, 0.2, -22.2, 0.45); } },
  heilerin: { hair: ['#8a3a1e', '#541e0c', '#c0623a'], hs: 2, zopf: 1, freck: true, dressC: ['#4a8a4a', '#2a5a2e'], cor: ['#e8dcc0', '#b8a888'], tie: '#ff8ab0', eye: '#3a8a4a', boot: '#4a3020',
    acc(g, t) { // Blumenkranz
      g.strokeStyle = '#3a7a2a'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-11.8, -18); g.quadraticCurveTo(0.6, -25.4, 13, -18); g.stroke();
      const cols = ['#ffffff', '#ffb0d0', '#fff07a', '#c8a0ff', '#ffffff', '#ffb0c8', '#fff07a'];
      for (let i = 0; i < 7; i++) { const k = i / 6, x = -11 + k * 23.2, y = -18.4 - Math.sin(k * Math.PI) * 5.4;
        if (i % 2) { g.save(); g.translate(x, y); g.rotate(k * 2 - 1); g.beginPath(); g.ellipse(0, -1.6, 0.9, 2, 0, 0, TAU); g.fillStyle = '#7ad04a'; g.fill(); g.restore(); }
        for (let j = 0; j < 5; j++) { const b = j * TAU / 5 + i; g.fillStyle = cols[i]; g.beginPath(); g.arc(x + Math.cos(b) * 1.3, y + Math.sin(b) * 1.3, 1.05, 0, TAU); g.fill(); }
        g.fillStyle = '#ffcf3a'; circ(g, x, y, 0.7); } },
    front(g, t) { if (typeof GFX !== 'undefined' && GFX.particles === 0) return; g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i / 3) % 1, x = -10 + i * 10 + Math.sin(t + i * 2) * 3, y = 8 - ph * 30; g.globalAlpha = Math.sin(ph * Math.PI) * 0.8; g.fillStyle = '#9aff9a'; g.fillRect(x - 0.4, y - 1.6, 0.8, 3.2); g.fillRect(x - 1.6, y - 0.4, 3.2, 0.8); }
      g.restore(); } },
  schmiedin: { hair: ['#c8501e', '#7a240a', '#f08a4a'], hs: 3, zopf: 0, dressC: ['#5a4a3e', '#3a2e24'], cor: ['#3a2a1e', '#20140c'], tie: '#ffb03a', eye: '#a8641a', boot: '#2a1a12', skin: '#f6d8c0', skin2: '#e2b898',
    body(g, t, sw) { // Lederschürze mit Werkzeugtasche
      g.beginPath(); g.moveTo(-7, 4.4); g.lineTo(9, 4.4); g.lineTo(10.6 + sw * 0.6, 13.6); g.quadraticCurveTo(1, 14.8, -8.6 + sw * 0.6, 13.6); g.closePath(); g.lineWidth = 1.2; fs(g, femLg(g, 4, 14, '#9a6a3e', '#6a4222'), OL);
      g.strokeStyle = 'rgba(255,220,170,.35)'; g.lineWidth = 0.6; g.setLineDash([1, 1]); g.beginPath(); g.moveTo(-6, 5.6); g.lineTo(8, 5.6); g.stroke(); g.setLineDash([]);
      rr(g, -2, 8.6, 6.4, 3.6, 0.8); g.lineWidth = 0.8; fs(g, '#5a3a1e', OL); g.fillStyle = '#c8ccd2'; g.fillRect(3.6, 6.6, 0.9, 3); g.fillStyle = '#8a5a2a'; g.fillRect(-1, 6.4, 1, 3.2);
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 + Math.sin(t * 6) * 0.15; g.fillStyle = '#ff8a3a'; circ(g, 6.4, 12, 0.8); circ(g, -5, 11.2, 0.6); g.restore(); },
    acc(g, t) { // Schmiedebrille im Haar + Rußfleck
      g.fillStyle = 'rgba(40,30,30,.28)'; ell(g, -6, -6.4, 1.8, 1); circ(g, -4.4, -7.2, 0.5);
      g.strokeStyle = OL; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-12.4, -17); g.quadraticCurveTo(0.6, -22.4, 13.4, -17); g.stroke(); g.strokeStyle = '#4a3428'; g.lineWidth = 1.4; g.stroke();
      for (const x of [-3.6, 5]) { g.beginPath(); g.arc(x, -20.6, 3.3, 0, TAU); g.lineWidth = 1.1; fs(g, '#9a9aa4', OL);
        g.beginPath(); g.arc(x, -20.6, 2.3, 0, TAU); fs(g, femLg(g, -23, -18, '#ffd89a', '#d0661e'), null); g.fillStyle = 'rgba(255,255,255,.75)'; circ(g, x - 0.8, -21.4, 0.6); } } },
  skadi: { hair: ['#d4e0ea', '#8aa0b6', '#ffffff'], hs: 2, zopf: 0, dressC: ['#4a7aa8', '#2a4a72'], cor: ['#f4f8fc', '#c4d4e2'], blouse: ['#ffffff', '#d8e6f0'], tie: '#9ad8ff', eye: '#4ab0d8', boot: '#2a3a4a', skin: '#fbe8dc', skin2: '#ead0c0',
    back(g, t, sw, walk) { // weißer Fellumhang
      const w = Math.sin(t * 4) * 1.2 + Math.abs(walk) * 2;
      g.beginPath(); g.moveTo(-7, -4); g.lineTo(5, -4); g.quadraticCurveTo(4, 7, 2, 15); g.quadraticCurveTo(-6, 17 + w * 0.3, -15 - w, 13 + w * 0.5); g.quadraticCurveTo(-14, 3, -7, -4); g.closePath();
      g.lineWidth = 1.3; fs(g, femLg(g, -4, 16, '#f4f8fc', '#b8c8d8'), OL);
      g.strokeStyle = 'rgba(120,150,180,.5)'; g.lineWidth = 0.7; for (const x of [-10, -6, -2]) { g.beginPath(); g.moveTo(x + 2, 0); g.quadraticCurveTo(x, 8, x - 1 - w * 0.4, 14); g.stroke(); } },
    acc(g, t) { // flauschiges Fellband mit Eiskristall
      for (let i = 0; i < 9; i++) { const k = i / 8, x = -12 + k * 25.2, y = -18 - Math.sin(k * Math.PI) * 5.6; g.beginPath(); g.arc(x, y, 2.4, 0, TAU); g.lineWidth = 1; fs(g, i % 2 ? '#ffffff' : '#e4eef6', OL); }
      for (let i = 0; i < 9; i++) { const k = i / 8, x = -12 + k * 25.2, y = -18 - Math.sin(k * Math.PI) * 5.6; g.fillStyle = i % 2 ? '#ffffff' : '#eef4fa'; circ(g, x, y, 1.9); }
      g.save(); g.translate(9, -22); g.rotate(t * 0.4); g.beginPath(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r = i % 2 ? 1.2 : 3.4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.lineWidth = 0.6; fs(g, '#bff4ff', OL); g.restore();
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + Math.sin(t * 3) * 0.2; if (typeof glowSpr === 'function') g.drawImage(glowSpr('#9ad8ff'), 3, -28, 12, 12); g.restore(); },
    front(g, t) { if (typeof GFX !== 'undefined' && GFX.particles === 0) return; for (let i = 0; i < 4; i++) { const ph = (t * 0.35 + i / 4) % 1; g.globalAlpha = Math.sin(ph * Math.PI); femFlake(g, -16 + i * 10 + Math.sin(t + i) * 3, -30 + ph * 46, 1.4, t + i); } g.globalAlpha = 1; } },
  walkuere: { hair: ['#e8b858', '#a8782a', '#fff0b0'], hs: 0, zopf: 0, dressC: ['#b84a8a', '#6a1a4a'], cor: ['#e8eef4', '#9aa8b8'], tie: '#ffd86a', eye: '#7a5ad8', boot: '#4a1a34',
    back(g, t, sw, walk) { // purpurner Umhang
      const w = Math.sin(t * 5) * 1.4 + Math.abs(walk) * 2.4;
      g.beginPath(); g.moveTo(-7, -4); g.lineTo(5, -4); g.quadraticCurveTo(3, 7, 1, 15); g.quadraticCurveTo(-6, 17 + w * 0.4, -15 - w, 13 + w * 0.6); g.quadraticCurveTo(-14, 3, -7, -4); g.closePath();
      g.lineWidth = 1.3; fs(g, femLg(g, -4, 16, '#8a2a6a', '#4a0e3a'), OL); g.strokeStyle = '#ffd86a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(1, 15); g.quadraticCurveTo(-6, 17 + w * 0.4, -15 - w, 13 + w * 0.6); g.stroke(); },
    acc(g, t) { // Flügelhelm
      g.beginPath(); g.moveTo(-12.2, -17.6); g.bezierCurveTo(-12, -29, 13.4, -29, 13.4, -17.6); g.quadraticCurveTo(0.6, -21.4, -12.2, -17.6); g.closePath(); g.lineWidth = 1.3; fs(g, femLg(g, -28, -17, '#ffffff', '#a8b4c4'), OL);
      g.strokeStyle = '#ffd86a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-12, -18.2); g.quadraticCurveTo(0.6, -22, 13.2, -18.2); g.stroke(); ln(g, 0.6, -21, 0.6, -27.6);
      g.fillStyle = 'rgba(255,255,255,.6)'; ell(g, -5, -24.6, 3, 1.2);
      femWings(g, -11, -22, -1.25, '#ffffff', t); femWings(g, 12.2, -22, 1.25, '#ffffff', t); g.fillStyle = '#ff6ac8'; circ(g, 0.6, -20.4, 1); } },
  brisingamen: { hair: ['#f0b848', '#b87a1a', '#fff0a8'], hs: 2, zopf: 1, dressC: ['#e05aa8', '#8a1a5a'], cor: ['#ffe08a', '#c8962a'], blouse: ['#fff6fa', '#f0d6e2'], tie: '#ff6ac8', eye: '#c84aa0', boot: '#5a1a3a',
    body(g, t) { // Brísingamen-Halsband
      g.strokeStyle = OL; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-6.6, -2.4); g.quadraticCurveTo(0.8, 3, 8, -2.4); g.stroke(); g.strokeStyle = '#ffd86a'; g.lineWidth = 1; g.stroke();
      for (const [x, y] of [[-3.6, 0.2], [5.2, 0.2]]) { g.fillStyle = '#ff6ac8'; circ(g, x, y, 0.8); }
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 + Math.sin(t * 4) * 0.25; if (typeof glowSpr === 'function') g.drawImage(glowSpr('#ffb84a'), -5, -4, 12, 12); g.restore();
      g.beginPath(); g.moveTo(0.8, 0.8); g.lineTo(2.8, 2.8); g.lineTo(0.8, 5.4); g.lineTo(-1.2, 2.8); g.closePath(); g.lineWidth = 0.8; fs(g, femLg(g, 0.8, 5.4, '#fff0a0', '#e07a1a'), OL); },
    acc(g, t) { // goldene Krone
      g.save(); g.translate(0.6, -23.6);
      g.beginPath(); g.moveTo(-7, 2.6); g.lineTo(-7.6, -3.6); g.lineTo(-4, -0.6); g.lineTo(0, -5.6); g.lineTo(4, -0.6); g.lineTo(7.6, -3.6); g.lineTo(7, 2.6); g.quadraticCurveTo(0, 1, -7, 2.6); g.closePath();
      g.lineWidth = 1; fs(g, femLg(g, -5, 3, '#fff0a0', '#d8962a'), OL);
      for (const [x, y, c] of [[-4, 1.2, '#ff6ac8'], [0, 0.6, '#5ad0ff'], [4, 1.2, '#ff6ac8']]) { g.fillStyle = c; circ(g, x, y, 0.9); }
      for (const x of [-7.6, 0, 7.6]) { g.fillStyle = '#fff0a0'; circ(g, x, x ? -3.8 : -5.8, 0.8); }
      g.restore(); },
    front(g, t) { if (typeof GFX !== 'undefined' && GFX.particles === 0) return; g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) { const ph = (t * 0.45 + i / 3) % 1, x = -12 + i * 12 + Math.sin(t * 1.3 + i) * 3, y = 6 - ph * 34; g.globalAlpha = Math.sin(ph * Math.PI) * 0.9; g.fillStyle = '#ffd86a'; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, r = k % 2 ? 0.5 : 1.8; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); }
      g.restore(); } },
};
/* v6.3c: klar von Kuku/Svea unterscheidbar: offene Augen mit Wimpern statt Schmunzel-Lid, Lächeln statt Katzenmund,
   kein Pony/keine Zöpfchen, eigene Frisuren (dicker Zopf, Dutt, Doppelzöpfe, lange Wellen) und eigene Kleidung. */
function femEyes(g, t, NX, SX, V, SKIN2) {
  const blink = ((t + 1.7) % 3.9) < 0.12;
  for (const ex of [NX, SX]) {
    const out = ex === Math.min(NX, SX) ? -1 : 1;
    if (blink) { g.strokeStyle = OL; g.lineWidth = 0.9; g.beginPath(); g.moveTo(ex - 2.1, -10.8); g.quadraticCurveTo(ex, -9.5, ex + 2.1, -10.8); g.stroke(); continue; }
    g.fillStyle = '#fff'; ell(g, ex, -11, 2.05, 2.55);
    const ir = g.createLinearGradient(0, -13, 0, -9); ir.addColorStop(0, shade(V.eye || '#6a3a1a', -25)); ir.addColorStop(1, shade(V.eye || '#6a3a1a', 30));
    g.fillStyle = ir; g.beginPath(); g.ellipse(ex + 0.35, -10.8, 1.5, 1.95, 0, 0, TAU); g.fill();
    g.fillStyle = '#1a0e10'; g.beginPath(); g.ellipse(ex + 0.4, -10.8, 0.75, 1.05, 0, 0, TAU); g.fill();
    g.fillStyle = '#fff'; circ(g, ex + 0.95, -11.8, 0.6); circ(g, ex - 0.25, -9.9, 0.28);
    g.strokeStyle = OL; g.lineWidth = 1.05; g.beginPath(); g.moveTo(ex - 2.2, -11.3); g.quadraticCurveTo(ex, -14.1, ex + 2.2, -11.5); g.stroke();
    g.lineWidth = 0.65; g.beginPath(); g.moveTo(ex + out * 1.9, -12.3); g.lineTo(ex + out * 3, -13.3); g.moveTo(ex + out * 1.2, -13.1); g.lineTo(ex + out * 1.8, -14.2); g.stroke();
    g.strokeStyle = 'rgba(60,30,20,.35)'; g.lineWidth = 0.45; g.beginPath(); g.ellipse(ex, -11, 2.05, 2.55, 0, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
  }
}
function femBraid2(g, x0, y0, x1, y1, HB, HD, HL, tie, t, w) { // dicker geflochtener Zopf
  const n = 7; w = w || 2.3;
  for (let i = 0; i < n; i++) { const k = i / (n - 1), bx = x0 + (x1 - x0) * k + Math.sin(t * 2 + k * 3) * 0.35 * k, by = y0 + (y1 - y0) * k, ww = w * (1 - k * 0.3);
    g.save(); g.translate(bx, by); g.rotate(i % 2 ? 0.45 : -0.45); g.beginPath(); g.ellipse(0, 0, ww, ww * 0.75, 0, 0, TAU); g.lineWidth = 0.8; fs(g, i % 2 ? HB : HL, OL); g.restore(); }
  const ex = x1 + Math.sin(t * 2 + 3) * 0.35;
  rr(g, ex - w * 0.6, y1 + w * 0.5, w * 1.2, 1.4, 0.5); g.lineWidth = 0.6; fs(g, tie, OL);
  g.beginPath(); g.moveTo(ex - w * 0.5, y1 + w * 0.5 + 1.4); g.quadraticCurveTo(ex, y1 + w * 0.5 + 4.6, ex + w * 0.5, y1 + w * 0.5 + 1.4); g.closePath(); g.lineWidth = 0.7; fs(g, HB, OL);
}
{
  const A = (id, o) => { const S = FEM_STYLE[id], acc = S.acc; Object.assign(S, { eyes: 'open', mouth: 'smile', hs: 1, zopf: 1, noRuffle: true }, o);
    if (o.hair2fx) S.acc = function (g, t, HB, HD, HL) { o.hair2fx(g, t, HB, HD, HL, S.tie); if (acc) acc.apply(this, arguments); }; };
  A('schildmaid', { blouse: ['#d8c8a8', '#a8987a'], noLace: true, hair2fx: (g, t, HB, HD, HL, tie) => femBraid2(g, 10.6, -9, 12.2, 9, HB, HD, HL, tie, t, 2.4) });
  A('heilerin', { longBack: true, blouse: ['#fffaf0', '#e8dcc8'] });
  A('schmiedin', { blouse: ['#d8c8b0', '#a89880'], noLace: true, hair2fx: (g, t, HB, HD, HL) => { // hoher Dutt mit Haarnadel
      g.beginPath(); g.arc(0.6, -26.4, 5.4, 0, TAU); g.lineWidth = 1.3; fs(g, femLg(g, -32, -21, HL, HB), OL);
      g.strokeStyle = HD; g.lineWidth = 0.6; g.beginPath(); g.arc(0.6, -26.4, 3.2, 0.3, 3.4); g.stroke(); g.beginPath(); g.arc(0.6, -26.4, 1.6, 2.2, 5.6); g.stroke();
      g.strokeStyle = OL; g.lineWidth = 1.6; ln(g, -6, -30, 7, -24); g.strokeStyle = '#c8ccd2'; g.lineWidth = 0.9; ln(g, -6, -30, 7, -24); } });
  A('skadi', { longBack: true, noLace: true, hair2fx: (g, t, HB, HD, HL, tie) => femBraid2(g, -9.6, -8, -10.6, 8, HB, HD, HL, tie, t, 1.9) });
  A('walkuere', { blouse: ['#e8eef4', '#a8b4c4'], noLace: true, hair2fx: (g, t, HB, HD, HL, tie) => { femBraid2(g, -10, -9, -11.4, 9, HB, HD, HL, tie, t, 2.2); femBraid2(g, 11, -9, 12.4, 9, HB, HD, HL, tie, t, 2.2); } });
  A('brisingamen', { longBack: true, noLace: true });
}
function femV(o) { const S = FEM_STYLE[o.id]; if (!S) return null; return Object.assign({ plain: true, jw: 4, aura: 0, bif: 0 }, S); }
function femDraw(g, x, y, face, sc, o, st) {
  const V = femV(o); if (!V || typeof drawSvea !== 'function') return false;
  const s = Object.assign({}, st || {}); if (s.t == null) s.t = time;
  drawSvea(g, x, y, face, sc, s, V); return true;
}

/* ---------- Effekte der Zwerginnen ---------- */
{
  const _br = buildRoom;
  buildRoom = function () { const r = _br.apply(this, arguments); if (run && p && save.outfit === 'schildmaid') p.inv = Math.max(p.inv, 3); return r; };
  const _up = update;
  update = function (dt) {
    const r = _up.apply(this, arguments);
    if (state === 'play' && run && p && p.hp > 0 && save.outfit === 'heilerin') {
      run.femHeal = (run.femHeal || 0) + Math.min(dt, 0.05);
      if (run.femHeal >= 10) { run.femHeal = 0; p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.04 * (p.healMul || 1)); spark(p.x, p.y - 10, '#b6ff9a', 8, 90, 2.5, 0.5); }
    }
    return r;
  };
  const _he = hitEnemy;
  hitEnemy = function (e, s) {
    const r = _he.apply(this, arguments);
    if (run && p && e) {
      const o = save.outfit;
      if (o === 'schmiedin' && !(s && s.shard)) { run.femHit = (run.femHit || 0) + 1;
        if (run.femHit % 6 === 0) { explode(e.x, e.y, 55, p.atk * cheats().dmgMul * 0.6, '255,138,58'); for (const x of enemies) if (x.hp > 0 && Math.hypot(x.x - e.x, x.y - e.y) < 60 + x.r) { x.burn = 3; x.burnDps = Math.max(x.burnDps || 0, p.atk * 0.3); } } }
      if (o === 'skadi' && typeof PD !== 'undefined' && PD.lastCrit && e.hp > 0) { e.frozen = Math.max(e.frozen || 0, e.boss ? 0.35 : 1); e.slow = Math.max(e.slow || 0, 1); }
    }
    return r;
  };
}
