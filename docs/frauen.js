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
function femBraid(g, x0, y0, x1, y1, o, n, w, t) {
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), x = x0 + (x1 - x0) * k + Math.sin(t * 2.2 + i * 0.7) * 0.5 * k, y = y0 + (y1 - y0) * k;
    g.beginPath(); g.ellipse(x, y, w * (1 - k * 0.25), w * 0.85, (x1 - x0) * 0.04, 0, TAU); g.lineWidth = 1; fs(g, i % 2 ? o.hair2 : o.hair, OL);
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(x - w * 0.6, y - w * 0.2); g.lineTo(x + w * 0.4, y + w * 0.4); g.stroke();
  }
  const ex = x1 + Math.sin(t * 2.2 + n * 0.7) * 0.5, ey = y1 + w * 0.9;
  rr(g, ex - w * 0.7, ey - 0.6, w * 1.4, 1.8, 0.6); fs(g, o.ring || o.trim || '#e0c060', OL);
  g.beginPath(); g.moveTo(ex - w * 0.6, ey + 1.2); g.quadraticCurveTo(ex, ey + 5, ex + w * 0.6, ey + 1.2); g.closePath(); g.lineWidth = 0.9; fs(g, o.hair, OL);
}
/* Haare hinter dem Kopf (über dem Rücken) + Rock */
function femBack(g, o, t) {
  const wv = Math.sin(t * 2) * 0.8;
  if (o.skirt) { // Rock über den Stiefeln, Gürtel liegt darüber
    g.beginPath(); g.moveTo(-12, 6); g.lineTo(12, 6); g.lineTo(14.5, 13.5);
    for (let i = 0; i <= 6; i++) g.quadraticCurveTo(14.5 - i * 4.8 - 2.4, 15.6 + (i % 2) * 0.6, 14.5 - (i + 1) * 4.8 + 0.6, 13.5);
    g.closePath(); g.lineWidth = 1.2; fs(g, femLg(g, 6, 15, shade(o.skirt, 18), shade(o.skirt, -22)), OL);
    g.strokeStyle = o.trim || '#e0c060'; g.lineWidth = 1; g.beginPath(); g.moveTo(-14, 12.6); g.lineTo(14, 12.6); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 0.7; for (const x of [-6, 0, 6]) { g.beginPath(); g.moveTo(x, 8); g.lineTo(x * 1.15, 13); g.stroke(); }
  }
  const S = o.hairStyle;
  g.beginPath(); g.moveTo(1, -20.5);
  if (S === 'long') { g.quadraticCurveTo(-16, -19, -15, -4); g.quadraticCurveTo(-16 + wv, 6, -13 + wv, 12); g.quadraticCurveTo(-9, 10, -7, 13 + wv * 0.5); g.quadraticCurveTo(-4, 4, -3, -2); }
  else if (S === 'braids') { g.quadraticCurveTo(-15, -19, -13, -6); g.quadraticCurveTo(-11, -1, -6, -2); }
  else { g.quadraticCurveTo(-14, -19, -12, -8); g.quadraticCurveTo(-10, -3, -6, -4); }
  g.closePath(); g.lineWidth = 1.2; fs(g, femLg(g, -21, 12, o.hair, o.hair2), OL);
  g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-6, -18); g.quadraticCurveTo(-13, -12, -12, -2); g.stroke();
  if (S === 'braids') femBraid(g, -10, -4, -13 + wv * 0.4, 10, o, 6, 2.6, t);
}
/* hübscheres Gesicht: große Augen mit Glanzpunkten, feine Brauen, kleine Nase, Lächeln */
function femFace(g, o, t) {
  const sk = o.skin || '#f0c39a', blink = ((t + (o.cost || 0) * 0.013) % 4.2) > 4.08;
  // alte (Zwergen-)Augen, Brauen und Knollennase übermalen
  g.fillStyle = sk; ell(g, 1, -12.4, 8.4, 3.9); circ(g, 1.8, -7.6, 3.7);
  if (o.helmet !== 'hood') {
    for (const [ex, k] of [[-3, 0.9], [5, 1]]) {
      if (blink) { g.strokeStyle = '#2a1a14'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(ex - 2.2 * k, -10.8); g.quadraticCurveTo(ex, -9.6, ex + 2.3 * k, -10.8); g.stroke(); continue; }
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex, -11, 2.2 * k, 2.7, 0, 0, TAU); g.fill();
      const ir = g.createRadialGradient(ex + 0.5, -11.6, 0.3, ex + 0.5, -10.8, 2.1); ir.addColorStop(0, shade(o.eye || '#5a8ad0', 35)); ir.addColorStop(1, o.eye || '#3a5aa0');
      g.fillStyle = ir; g.beginPath(); g.ellipse(ex + 0.5, -10.8, 1.7 * k, 2.1, 0, 0, TAU); g.fill();
      g.fillStyle = '#1a1018'; g.beginPath(); g.ellipse(ex + 0.6, -10.8, 0.9 * k, 1.2, 0, 0, TAU); g.fill();
      g.fillStyle = '#fff'; circ(g, ex + 1.2, -11.9, 0.75); circ(g, ex - 0.1, -9.9, 0.35);
      // Oberlid mit Wimpernschwung
      g.strokeStyle = '#1a1018'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(ex - 2.3 * k, -11.2); g.quadraticCurveTo(ex, -14.3, ex + 2.4 * k, -11.8); g.lineTo(ex + 3.4 * k, -13); g.stroke();
      g.lineWidth = 0.7; g.beginPath(); g.moveTo(ex + 1.6 * k, -13.2); g.lineTo(ex + 2.4 * k, -14.3); g.stroke();
    }
    g.strokeStyle = o.hair2 || '#8a5a2a'; g.lineWidth = 0.9;
    for (const ex of [-3, 5]) { g.beginPath(); g.moveTo(ex - 2, -14.6); g.quadraticCurveTo(ex + 0.2, -16, ex + 2.3, -15.1); g.stroke(); }
  }
  // kleine Stupsnase
  g.fillStyle = shade(sk, -14); g.beginPath(); g.ellipse(2.6, -7.6, 1.5, 1.2, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,.45)'; circ(g, 2.2, -8.1, 0.5);
  // Wangen
  g.fillStyle = 'rgba(255,110,130,.28)'; ell(g, -5.4, -6.9, 2.3, 1.3); ell(g, 7.6, -7.1, 1.7, 1.2);
  // Lächeln
  g.fillStyle = '#c8505a'; g.beginPath(); g.moveTo(0.4, -4.4); g.quadraticCurveTo(2.6, -1.8, 5, -4.6); g.quadraticCurveTo(2.6, -3.5, 0.4, -4.4); g.fill();
  g.strokeStyle = '#8a2a34'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(0.3, -4.4); g.quadraticCurveTo(2.6, -2.2, 5.1, -4.6); g.stroke();
}
/* Haare über dem Gesicht (statt Bart) */
function femFront(g, o, t) {
  const S = o.hairStyle, gr = femLg(g, -22, -6, o.hair, o.hair2);
  femFace(g, o, t);
  // Haarkappe mit sanftem Pony, Gesicht bleibt frei
  g.beginPath(); g.moveTo(-10.6, -6); g.quadraticCurveTo(-12, -18, -2, -21); g.quadraticCurveTo(8, -22, 10.6, -13);
  g.quadraticCurveTo(8.5, -17.6, 6.8, -16.2); g.quadraticCurveTo(4.6, -18.4, 2.4, -16.6); g.quadraticCurveTo(0, -18.6, -2.4, -16.6); g.quadraticCurveTo(-5.2, -17.4, -6.8, -14.6); g.quadraticCurveTo(-8.4, -11, -8.2, -5); g.closePath();
  g.lineWidth = 1.2; fs(g, gr, OL);
  g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-6, -18.5); g.quadraticCurveTo(0, -20.5, 6, -18); g.stroke();
  // Strähne vorne an der Wange
  g.beginPath(); g.moveTo(9.4, -15); g.quadraticCurveTo(12.5, -9, 10.5, -3 + Math.sin(t * 2) * 0.4); g.quadraticCurveTo(9.5, -8, 8, -12); g.closePath(); g.lineWidth = 1; fs(g, o.hair, OL);
  if (S === 'bun') { g.beginPath(); g.arc(-6, -21.5, 4.6, 0, TAU); g.lineWidth = 1.2; fs(g, femLg(g, -26, -17, o.hair, o.hair2), OL);
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 0.7; g.beginPath(); g.arc(-6, -21.5, 2.6, 0.5, 3.6); g.stroke();
    g.strokeStyle = '#c9a24a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-11, -24); g.lineTo(-1, -19.5); g.stroke(); }
  if (S === 'braids') femBraid(g, 8.5, -6, 10.5 + Math.sin(t * 2) * 0.3, 8, o, 6, 2.3, t);
  if (S === 'long') { g.beginPath(); g.moveTo(8.5, -8); g.quadraticCurveTo(12, 0, 9.5 + Math.sin(t * 2) * 0.6, 8); g.quadraticCurveTo(8, 2, 7, -6); g.closePath(); g.lineWidth = 1; fs(g, femLg(g, -8, 8, o.hair, o.hair2), OL); }
  if (o.necklace) { // Brísingamen
    g.strokeStyle = '#ffd86a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-6, 0.5); g.quadraticCurveTo(1, 6, 8, 0.5); g.stroke();
    for (const [x, y] of [[-3, 2.6], [5, 2.6]]) { g.fillStyle = '#ff6ac8'; circ(g, x, y, 0.9); }
    g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ffd86a'), -5, -3, 12, 12); g.restore();
    g.beginPath(); g.moveTo(1, 2.6); g.lineTo(3, 4.6); g.lineTo(1, 7); g.lineTo(-1, 4.6); g.closePath(); g.lineWidth = 0.8; fs(g, '#ffe07a', OL);
  }
}
{
  const _bd = bodyDetail;
  bodyDetail = function (g, o) {
    const r = _bd.apply(this, arguments);
    if (o && o.fem) try { g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; femBack(g, o, arguments[2] || 0); g.restore(); } catch (e) { /* ignore */ }
    return r;
  };
  const _db = drawBeard;
  drawBeard = function (g, o, t) {
    if (!o || !o.fem) return _db.apply(this, arguments);
    // Rüstungs-Schulterstücke (Paket D) wie gewohnt, aber kein Bart
    if (typeof pdArmorOver === 'function') { const k = o._arm != null ? o._arm : (o === OUTFIT[save.outfit] ? pdArmT() : -1); if (k >= 0) try { g.save(); pdArmorOver(g, k, t || 0, o); g.restore(); } catch (e) { /* ignore */ } }
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; try { femFront(g, o, t || 0); } catch (e) { /* ignore */ } g.restore();
  };
  const _dh = drawHelmet;
  drawHelmet = function (g, o, t) {
    if (!o || (o.helmet !== 'blumen' && o.helmet !== 'brille')) return _dh.apply(this, arguments);
    g.save(); g.lineWidth = 1.1; g.lineJoin = 'round';
    if (o.helmet === 'blumen') { // Blumenkranz
      g.strokeStyle = '#4a8a2a'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, -18.5, 10.5, 3, -0.05, Math.PI, TAU); g.stroke();
      const cols = ['#ffffff', '#ffd0e8', '#fff07a', '#c8a0ff', '#ffffff', '#ffb0c8'];
      for (let i = 0; i < 6; i++) { const a = Math.PI + (i + 0.5) / 6 * Math.PI, x = Math.cos(a) * 10.5, y = -18.5 + Math.sin(a) * 3;
        for (let k = 0; k < 5; k++) { const b = k * TAU / 5 + t * 0.3; g.fillStyle = cols[i]; g.beginPath(); g.arc(x + Math.cos(b) * 1.5, y + Math.sin(b) * 1.5, 1.2, 0, TAU); g.fill(); }
        g.fillStyle = '#ffcf3a'; circ(g, x, y, 0.8); }
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 7, -20, 1.2, 2.6, s * 0.9, 0, TAU); g.fillStyle = '#7ad04a'; g.fill(); }
    } else { // Schmiedebrille auf der Stirn
      rr(g, -11, -17.6, 22, 3, 1.2); fs(g, '#3a2a1e', OL);
      for (const x of [-3.5, 4]) { g.beginPath(); g.arc(x, -17.2, 3.4, 0, TAU); g.lineWidth = 1.3; fs(g, '#8a8a92', OL);
        g.beginPath(); g.arc(x, -17.2, 2.3, 0, TAU); fs(g, femLg(g, -19.5, -15, '#ffd08a', '#c85a1a'), null); g.fillStyle = 'rgba(255,255,255,.7)'; circ(g, x - 0.8, -18, 0.7); }
    }
    g.restore();
  };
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
