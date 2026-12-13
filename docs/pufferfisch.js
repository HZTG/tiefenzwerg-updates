'use strict';
/* ===== Tiefenzwerg 7.1.1 – Begleiter „Blubbi der Kugelfisch“ =====
   Eigene Figur: kleiner Pastell-Kugelfisch mit Schleife, schwebt in seiner Wasserblase hinter dir her
   und plustert sich ab und zu zur stacheligen Kugel auf (bei Treffern auf dich sofort). */
let pufHurtT = -9;
function pufInflate(t) { // 0 = normal, 1 = ganz aufgeplustert
  const c = t % 7.5, k = c < 5.8 ? 0 : c < 6.1 ? (c - 5.8) / 0.3 : c < 7.1 ? 1 : 1 - (c - 7.1) / 0.4;
  const h = typeof time !== 'undefined' ? time - pufHurtT : 9, kh = h < 0.25 ? h / 0.25 : h < 1.4 ? 1 : h < 1.8 ? 1 - (h - 1.4) / 0.4 : 0;
  const v = Math.max(k, kh); return v * v * (3 - 2 * v);
}
function petPuffer(g, t, f, mv) {
  const inf = pufInflate(t), fl = -19 + Math.sin(t * 2.2) * 2.4 - inf * 2, wig = Math.sin(t * (mv ? 16 : 7));
  g.save(); g.scale(f, 1); g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(0, 0, 8 - Math.sin(t * 2.2) * 0.8, 2.2, 0, 0, TAU); g.fill();
  g.translate(0, fl);
  // Wasserblase (hinten)
  const BR = 12.6 + inf * 1.8;
  g.save(); const bg = g.createRadialGradient(-3, -4, 1, 0, 0, BR); bg.addColorStop(0, 'rgba(200,240,255,.05)'); bg.addColorStop(0.75, 'rgba(140,210,255,.16)'); bg.addColorStop(1, 'rgba(170,225,255,.42)');
  g.fillStyle = bg; g.beginPath(); g.arc(0, 0, BR, 0, TAU); g.fill(); g.restore();
  // Schwanzflosse
  const tw = wig * 0.25;
  g.save(); g.translate(-6.6 - inf * 2.2, 0.4); g.rotate(tw);
  g.beginPath(); g.moveTo(0.6, 0); g.quadraticCurveTo(-3, -4.6, -5.6, -3.8); g.quadraticCurveTo(-4.4, 0, -5.6, 3.8); g.quadraticCurveTo(-3, 4.6, 0.6, 0); g.closePath();
  g.lineWidth = 1.1; fs(g, lin2(g, -4, 4, '#d6b8ff', '#a888e8'), OL);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 0.45; ln(g, -0.6, 0, -4.4, -2.4); ln(g, -0.6, 0, -4.6, 0); ln(g, -0.6, 0, -4.4, 2.4); g.restore();
  // Rückenflosse
  g.save(); g.translate(-1.4, -5.6 - inf * 3.2); g.rotate(-0.2 + wig * 0.08);
  g.beginPath(); g.moveTo(-2.4, 1); g.quadraticCurveTo(-1.2, -3.4, 2.2, -2.2); g.quadraticCurveTo(2.2, 0, 2.4, 1); g.closePath(); g.lineWidth = 1; fs(g, '#c8a8f8', OL); g.restore();
  // Stacheln beim Aufplustern
  const RX = 7.6 + inf * 2.2, RY = 6.4 + inf * 3.4;
  if (inf > 0.05) { g.lineWidth = 0.9; for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + 0.12, L = 2.6 * inf, cx = Math.cos(a) * RX, cy = Math.sin(a) * RY;
    g.beginPath(); g.moveTo(cx + Math.cos(a + 1.4) * 1.1, cy + Math.sin(a + 1.4) * 1.1); g.lineTo(cx + Math.cos(a) * (L + 0.4), cy + Math.sin(a) * (L + 0.4)); g.lineTo(cx + Math.cos(a - 1.4) * 1.1, cy + Math.sin(a - 1.4) * 1.1); g.closePath(); fs(g, '#ffe6d0', OL); } }
  // Körper
  g.beginPath(); g.ellipse(0, 0, RX, RY, 0, 0, TAU); g.lineWidth = 1.3; fs(g, lin2(g, -RY, RY, '#ffc6a8', '#ffeede'), OL);
  g.save(); g.beginPath(); g.ellipse(0, 0, RX, RY, 0, 0, TAU); g.clip();
  g.fillStyle = '#fff6ec'; g.beginPath(); g.ellipse(0.8, RY * 0.55, RX * 0.85, RY * 0.5, 0, 0, TAU); g.fill(); // heller Bauch
  g.fillStyle = 'rgba(255,140,120,.55)'; for (const [x, y] of [[-4.2, -3.4], [-1.4, -4.8], [-5.6, -0.6], [1.6, -5.2], [-2.8, -1.8]]) { g.beginPath(); g.arc(x * (RX / 7.6), y * (RY / 6.4), 0.75, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-2.6, -RY * 0.55, 2.4, 1.1, -0.3, 0, TAU); g.fill();
  g.restore();
  // Seitenflosse (winkt)
  g.save(); g.translate(-1.8, 1.6 + inf * 1.2); g.rotate(0.35 + wig * 0.3);
  g.beginPath(); g.moveTo(0.6, -1); g.quadraticCurveTo(-3.6, -2.6, -4.4, 0.6); g.quadraticCurveTo(-3.4, 3.4, 0.6, 1.4); g.closePath(); g.lineWidth = 0.9; fs(g, lin2(g, -2, 3, '#e2ccff', '#b496f0'), OL);
  g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 0.4; ln(g, 0, 0.2, -3.4, -0.8); ln(g, 0, 0.4, -3.6, 1.4); g.restore();
  // Augen: groß, glitzernd, mit Wimpern
  const bl = (t % 4.1) < 0.12, ex = 3.4 + inf * 1.4, ey = -1.4 - inf * 0.6;
  for (const [dx, s] of [[-2.1, 0.9], [1.8, 1]]) { const x = ex + dx, r = 1.85 * s + inf * 0.3;
    if (bl) { g.strokeStyle = '#2a1830'; g.lineWidth = 0.8; g.beginPath(); g.arc(x, ey + 0.4, r * 0.8, 0.2, Math.PI - 0.2); g.stroke(); continue; }
    g.fillStyle = '#2a1830'; g.beginPath(); g.ellipse(x, ey, r * 0.92, r * 1.12, 0, 0, TAU); g.fill();
    g.fillStyle = '#5ac8e8'; g.beginPath(); g.ellipse(x, ey + r * 0.35, r * 0.62, r * 0.5, 0, 0, Math.PI); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + r * 0.32, ey - r * 0.42, r * 0.38, 0, TAU); g.fill(); g.beginPath(); g.arc(x - r * 0.35, ey + r * 0.3, r * 0.17, 0, TAU); g.fill();
    g.strokeStyle = '#2a1830'; g.lineWidth = 0.55; ln(g, x + r * 0.55, ey - r * 0.95, x + r * 1.05, ey - r * 1.45); ln(g, x + r * 0.1, ey - r * 1.1, x + r * 0.25, ey - r * 1.7); }
  // Bäckchen + Kussmund
  g.fillStyle = 'rgba(255,110,150,.5)'; g.beginPath(); g.ellipse(ex - 3.4, ey + 2.6, 1.3, 0.75, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(ex + 3.6, ey + 2.6, 1.2, 0.7, 0, 0, TAU); g.fill();
  const mx = RX - 0.6, my = 2 + inf * 0.4;
  g.beginPath(); g.ellipse(mx, my, 1.35, 1.05 + inf * 0.3, 0, 0, TAU); g.lineWidth = 0.9; fs(g, '#ff7a9a', OL); g.fillStyle = '#c84a6a'; g.beginPath(); g.ellipse(mx + 0.2, my, 0.45, 0.4 + inf * 0.2, 0, 0, TAU); g.fill();
  // Schleife
  g.save(); g.translate(1.6, -RY - 0.2); g.rotate(0.25 + wig * 0.03);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 3.2, -2.6, s * 3.6, 0.4); g.quadraticCurveTo(s * 2, 1.6, 0, 0); g.closePath(); g.lineWidth = 0.9; fs(g, '#ff6aa6', OL); }
  g.fillStyle = '#ff9ac4'; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.strokeStyle = OL; g.lineWidth = 0.7; g.stroke(); g.restore();
  // Blasenrand + Glanz (vorn)
  g.strokeStyle = 'rgba(220,245,255,.75)'; g.lineWidth = 0.9; g.beginPath(); g.arc(0, 0, BR, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.3; g.beginPath(); g.arc(0, 0, BR - 2.2, 3.6, 4.4); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(-BR * 0.55, -BR * 0.62, 1.1, 0, TAU); g.fill();
  // kleine Bläschen steigen auf
  for (let i = 0; i < 3; i++) { const ph = (t * 0.55 + i / 3) % 1, x = Math.sin(i * 2.3 + t * 1.6) * 3 + (i - 1) * 3.4, y = -BR - ph * 12;
    g.globalAlpha = Math.sin(ph * Math.PI) * 0.85; g.strokeStyle = 'rgba(220,245,255,.95)'; g.lineWidth = 0.6; g.beginPath(); g.arc(x, y, 0.9 + i * 0.35, 0, TAU); g.stroke(); }
  g.globalAlpha = 1;
  // Herzchen beim Aufplustern
  if (inf > 0.6) { const hy = -BR - 4 - (t * 6 % 6); g.globalAlpha = (inf - 0.6) * 2.4 * (1 - (t * 6 % 6) / 6); g.fillStyle = '#ff6aa6'; g.save(); g.translate(5, hy); g.scale(0.5, 0.5); g.beginPath(); g.moveTo(0, 3); g.bezierCurveTo(-5, -1, -2.6, -5, 0, -2); g.bezierCurveTo(2.6, -5, 5, -1, 0, 3); g.fill(); g.restore(); g.globalAlpha = 1; }
  g.restore();
}
function lin2(g, y0, y1, a, b) { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; }
PETS.kugelfisch = { name: 'Blubbi der Kugelfisch', rar: 3, fly: true, cs: 3.2, desc: 'Schwebt in seiner Wasserblase hinter dir her und plustert sich zur Stachelkugel auf, wenn’s spannend wird.', price: { gems: 620, runes: 6 }, draw: petPuffer };
if (!PET_ORDER.includes('kugelfisch')) PET_ORDER.splice(1, 0, 'kugelfisch');
{ // Treffer auf den Zwerg → Blubbi plustert sich erschrocken auf
  const _hp = hurtPlayer;
  hurtPlayer = function () { const h0 = p ? p.hp : 0; const r = _hp.apply(this, arguments); try { if (p && p.hp < h0) pufHurtT = time; } catch (e) { } return r; };
}
