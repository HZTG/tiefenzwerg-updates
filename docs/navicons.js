'use strict';
/* ================= v4.4: Neue, detailreichere Icons für die Leiste unten ================= */
const NAV_IC = {
  // Waffen: Rundschild mit gekreuzter Axt und Schwert
  armory: g => {
    g.save(); g.translate(0, 1);
    g.beginPath(); g.arc(0, 0, 14.5, 0, TAU); g.lineWidth = 2.4; fs(g, lgrad(g, '#b47a40', '#5a3414', -14, 14), OL);
    g.save(); g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.clip(); g.strokeStyle = 'rgba(40,20,8,.45)'; g.lineWidth = 1.1;
    for (const x of [-7, 0, 7]) ln(g, x, -15, x, 15); g.fillStyle = 'rgba(255,230,180,.16)'; ell(g, -5, -7, 8, 4); g.restore();
    g.strokeStyle = OL; g.lineWidth = 4.4; g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.stroke();
    g.strokeStyle = '#b8c2cc'; g.lineWidth = 2.2; g.stroke();
    g.fillStyle = '#e8eef4'; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2; circ(g, Math.cos(a) * 13, Math.sin(a) * 13, 0.8); }
    g.restore();
    g.save(); g.scale(-0.95, 0.95); UI.sword(g); g.restore();
    g.save(); g.rotate(-0.7); g.translate(0, 1); g.scale(0.72, 0.72); drawWeaponShape(g, 'axe', '#eef3f8'); g.restore();
  },
  // Truhen: halb offene Truhe, Gold leuchtet heraus
  chests: g => {
    g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(0, -2, 1, 0, -2, 17); gl.addColorStop(0, 'rgba(255,214,90,.75)'); gl.addColorStop(1, 'rgba(255,170,40,0)');
    g.fillStyle = gl; g.beginPath(); g.arc(0, -2, 20, 0, TAU); g.fill(); g.restore();
    drawChest(g, 2, 0, 6, 0.72, 0.4, 0);
    g.fillStyle = '#fff6c8'; for (const [x, y, r] of [[-10, -12, 2.6], [9, -14, 2], [12, -4, 1.5]]) { g.save(); g.translate(x, y); star5(g, r, r * 0.4); g.fill(); g.restore(); }
  },
  // Runen: Runenstein mit leuchtender Rune
  runes: g => {
    g.beginPath(); g.moveTo(-12, 15); g.lineTo(-13, -4); g.quadraticCurveTo(-13, -16, 0, -16.5); g.quadraticCurveTo(13, -16, 12.5, -3); g.lineTo(13, 15); g.closePath();
    g.lineWidth = 2.4; fs(g, lgrad(g, '#d4dbe2', '#66717c', -16, 15), OL);
    g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.22)'; ell(g, -6, -9, 5, 6); g.fillStyle = 'rgba(0,0,0,.18)'; ell(g, 8, 10, 8, 7);
    g.strokeStyle = 'rgba(40,46,54,.45)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(8, -13); g.lineTo(6, -8); g.lineTo(9, -5); g.stroke(); g.restore();
    rr(g, -14.5, 12.5, 29, 4.5, 2); g.lineWidth = 1.8; fs(g, '#4a5a3a', OL); // Moos am Fuß
    g.save(); g.shadowColor = '#5fc8ff'; g.shadowBlur = 8; g.strokeStyle = '#123a6a'; g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round';
    drawRune(g, 0, -1.6, -1, 2.4); g.strokeStyle = '#8ad8ff'; g.lineWidth = 2.8; drawRune(g, 0, -1.6, -1, 2.4); g.restore();
    g.strokeStyle = '#eafaff'; g.lineWidth = 1; g.lineCap = 'round'; drawRune(g, 0, -1.6, -1, 2.4);
  },
  // Lager: Lagerfeuer im Steinkreis
  home: g => {
    for (const [x, y, rx, ry] of [[-12, 11, 4.6, 3.4], [-4, 13.4, 4.8, 3.2], [5, 13.4, 4.8, 3.2], [12.6, 11, 4.4, 3.4]]) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.lineWidth = 1.8; fs(g, lgrad(g, '#b8b0a4', '#5a544c', y - 3, y + 3), OL); }
    for (const s of [-1, 1]) { g.save(); g.translate(0, 8); g.rotate(s * 0.42); rr(g, -13, -2.6, 26, 5.2, 2.6); g.lineWidth = 1.8; fs(g, lgrad(g, '#9a6234', '#5a3418', -3, 3), OL);
      g.fillStyle = '#d8b07a'; g.beginPath(); g.ellipse(s * 12.6, 0, 1.6, 2.4, 0, 0, TAU); g.fill(); g.restore(); }
    const fl = (w, h, c1, c2) => { g.beginPath(); g.moveTo(0, 7); g.bezierCurveTo(-w, 6, -w * 1.1, -h * 0.35, -w * 0.25, -h * 0.7); g.quadraticCurveTo(-w * 0.15, -h * 0.4, w * 0.15, -h);
      g.bezierCurveTo(w * 0.6, -h * 0.55, w * 1.15, -h * 0.25, w, 2); g.quadraticCurveTo(w * 0.8, 6, 0, 7); g.closePath(); g.fillStyle = lgrad(g, c1, c2, -h, 7); g.fill(); };
    g.save(); g.shadowColor = '#ff8a2a'; g.shadowBlur = 10; fl(10, 21, '#ffb03a', '#e8401a'); g.restore();
    g.lineWidth = 1.8; g.strokeStyle = OL; fl(10, 21, '#ffb03a', '#e8401a'); g.stroke();
    fl(6.4, 14, '#fff08a', '#ff9a2a'); fl(3.2, 8, '#ffffff', '#ffe27a');
    g.fillStyle = '#ffd36a'; for (const [x, y] of [[-8, -15], [7, -18], [11, -9]]) circ(g, x, y, 0.9);
  },
  // Götter: Donnerhammer mit Blitz
  power: g => {
    g.save(); g.shadowColor = '#ffe86a'; g.shadowBlur = 8; g.beginPath(); g.moveTo(9, -18); g.lineTo(2, -4); g.lineTo(7, -4); g.lineTo(-1, 12); g.lineTo(11, -7); g.lineTo(6, -7); g.lineTo(13, -18); g.closePath();
    g.lineWidth = 1.8; fs(g, lgrad(g, '#fff8b0', '#ffc81a', -18, 12), OL); g.restore();
    g.save(); g.rotate(-0.5);
    rr(g, -2.4, -2, 4.8, 19, 1.6); g.lineWidth = 2; fs(g, lgrad(g, '#8a5a2a', '#4a2a10', -2, 17), OL);
    g.strokeStyle = 'rgba(20,10,4,.6)'; g.lineWidth = 0.9; for (let y = 2; y < 15; y += 2.6) ln(g, -2.4, y, 2.4, y + 1.4);
    g.beginPath(); g.arc(0, 19.4, 2.6, 0, TAU); g.lineWidth = 1.6; fs(g, '#c9a24a', OL);
    rr(g, -12, -13, 24, 12, 2.4); g.lineWidth = 2.2; fs(g, lgrad(g, '#f0f4f8', '#7a8694', -13, -1), OL);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-10, -11.4, 20, 2);
    rr(g, -13.4, -14, 3.6, 14, 1.2); fs(g, '#9aa6b2', OL); rr(g, 9.8, -14, 3.6, 14, 1.2); fs(g, '#9aa6b2', OL);
    g.strokeStyle = '#3a5a8a'; g.lineWidth = 1.2; g.lineCap = 'round'; drawRune(g, 3, 0, -7, 1.1);
    g.restore();
  },
  // Outfits: Wikingerhelm mit geschwungenen Hörnern
  wardrobe: g => {
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(s * 9, 0); g.bezierCurveTo(s * 18, -1, s * 21, -8, s * 17, -18); g.quadraticCurveTo(s * 16.4, -9, s * 8, -7); g.closePath();
      g.lineWidth = 2; fs(g, lgrad(g, '#fff6e0', '#c8b48a', -18, 0), OL);
      g.strokeStyle = 'rgba(120,90,50,.55)'; g.lineWidth = 0.9; for (const k of [0.35, 0.6]) { g.beginPath(); g.moveTo(s * (9 + 8 * k), -1 - 4 * k); g.lineTo(s * (8 + 9 * k), -6 - 4 * k); g.stroke(); }
      rr(g, s > 0 ? 8 : -11, -6.6, 3, 7, 1); g.lineWidth = 1.4; fs(g, '#c9a24a', OL);
    }
    g.beginPath(); g.moveTo(-13, 4); g.quadraticCurveTo(-14, -14, 0, -15); g.quadraticCurveTo(14, -14, 13, 4); g.closePath();
    g.lineWidth = 2.2; fs(g, lgrad(g, '#eef2f6', '#6e7a86', -15, 4), OL);
    g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.45)'; ell(g, -5, -9, 4, 3); g.strokeStyle = 'rgba(40,50,60,.35)'; g.lineWidth = 1.2; ln(g, 0, -15, 0, 4); g.restore();
    rr(g, -14.5, 1, 29, 5.4, 2); g.lineWidth = 2; fs(g, lgrad(g, '#f0d27a', '#a87a2a', 1, 6.4), OL);
    g.fillStyle = '#fff2c0'; for (const x of [-10, -5, 5, 10]) circ(g, x, 3.7, 0.9);
    g.beginPath(); g.moveTo(-2.2, 5); g.lineTo(2.2, 5); g.lineTo(1.4, 15); g.lineTo(-1.4, 15); g.closePath(); g.lineWidth = 1.6; fs(g, lgrad(g, '#d8dee4', '#7a8490', 5, 15), OL);
  },
  // Glück: kleiner Automat mit drei Walzen und Hebel
  slots: g => {
    g.strokeStyle = OL; g.lineWidth = 4.4; g.lineCap = 'round'; ln(g, 15, 2, 15, -11); g.strokeStyle = '#b8c2cc'; g.lineWidth = 2; ln(g, 15, 2, 15, -11);
    g.beginPath(); g.arc(15, -12.5, 3, 0, TAU); g.lineWidth = 1.6; fs(g, lgrad(g, '#ff8a7a', '#c81a1a', -15, -9), OL);
    rr(g, -15, -9, 28, 25, 4); g.lineWidth = 2.2; fs(g, lgrad(g, '#d84a3a', '#7a1a14', -9, 16), OL);
    g.beginPath(); g.moveTo(-12, -9); g.quadraticCurveTo(-1, -19, 10, -9); g.closePath(); g.lineWidth = 2; fs(g, lgrad(g, '#ffe07a', '#c8901a', -17, -9), OL);
    g.fillStyle = '#fff6c0'; g.save(); g.translate(-1, -12.2); star5(g, 2.6, 1.1); g.fill(); g.restore();
    rr(g, -12.5, -5, 23, 12, 2); g.lineWidth = 1.8; fs(g, '#fbf4e4', OL);
    g.strokeStyle = OL; g.lineWidth = 1.2; ln(g, -4.8, -5, -4.8, 7); ln(g, 2.8, -5, 2.8, 7);
    g.beginPath(); g.arc(-8.6, 1, 2.6, 0, TAU); g.lineWidth = 1; fs(g, '#ffc82a', OL); // Münze
    g.save(); g.translate(-1, 1); for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); g.beginPath(); g.ellipse(0, -1.5, 1.3, 1.6, 0, 0, TAU); g.fillStyle = '#3ac84a'; g.fill(); g.restore(); } g.restore(); // Klee
    g.beginPath(); g.moveTo(6.6, -2); g.lineTo(9, 1); g.lineTo(6.6, 4.4); g.lineTo(4.2, 1); g.closePath(); g.lineWidth = 1; fs(g, '#4ad0ff', OL); // Juwel
    g.strokeStyle = 'rgba(232,40,40,.8)'; g.lineWidth = 0.8; ln(g, -12.5, 1, 10.5, 1);
    rr(g, -10, 10, 19, 3.4, 1.4); g.lineWidth = 1.4; fs(g, '#3a1008', OL);
  },
};
const _navUrl = {};
function navIconURL(id) {
  if (_navUrl[id]) return _navUrl[id];
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.translate(64, 64); g.scale(2.95, 2.95); g.lineJoin = 'round'; g.lineCap = 'round';
  try { NAV_IC[id](g); } catch (e) { console.warn('navIcon', id, e); }
  return (_navUrl[id] = tzBlobUrl(c.toDataURL()));
}
function navApplyIcons() {
  document.querySelectorAll('.navbar button[data-tab]').forEach(b => {
    const id = b.dataset.tab, sp = b.querySelector('span'); if (!sp || !NAV_IC[id] || sp.dataset.nav) return;
    sp.innerHTML = `<img class="ii navIc" src="${navIconURL(id)}" alt="">`; sp.dataset.nav = '1';
  });
}
navApplyIcons();
