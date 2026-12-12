'use strict';
/* ================= 6.5 · Mehr Anpassung für die persönlichen Skins =================
   Svea: 8 Kleidfarben, Oberteil (Strickjacke/Lederweste/Kapuzenumhang), Stiefel, Extras (Brille/Schal/Ohrringe/Halsband), Augenfarbe.
   Atze: 6 Oberteile (neu: Lederjacke, Hawaiihemd, Strickpulli), Hosen, Schuhe, Extras (Kette/Schal/Plektrum). */
const SK2_lin = (g, y0, y1, a, b) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; };
function svExtend(V) {
  const E = Object.assign({}, V);
  const DR = [null, null, null, null, ['#e07aa0', '#9a3a62'], ['#2a2630', '#100e14'], ['#c8a03a', '#8a6a1a'], ['#9a86d0', '#5e4a92']];
  if ((V.dress | 0) >= 4) E.dressC = DR[V.dress | 0];
  E.boot = ['#3a2414', '#18141a', '#8a1a1a', '#e8e4dc'][V.shoe | 0];
  E.eye = ['#6a3a1a', '#3a7a3a', '#3a6ab8', '#6a7480', '#7a4ab0'][V.ec | 0];
  const top = V.top | 0, deko = V.deko | 0;
  if (top === 1) E.blouse = ['#d8b890', '#a88a62'];
  if (top === 3) E.blouse = ['#5a2a3a', '#341420'];
  E.body = (g, t, sw) => {
    if (top === 1) { // Strickjacke, offen
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 4.4, -2.6); g.quadraticCurveTo(s * 11.6, -3, s * 12.2, 1); g.lineTo(s * 11.4, 9.6); g.lineTo(s * 4.8, 9.6); g.closePath();
        g.lineWidth = 1.1; fs(g, SK2_lin(g, -3, 10, '#e0c49a', '#b0905e'), OL);
        g.save(); g.clip(); g.strokeStyle = 'rgba(120,80,40,.35)'; g.lineWidth = 0.5; for (let y = -1; y < 10; y += 1.6) for (let x = 4; x < 12.5; x += 1.6) { const X = s * x; g.beginPath(); g.moveTo(X - 0.5, y); g.lineTo(X, y + 0.8); g.lineTo(X + 0.5, y); g.stroke(); } g.restore();
        g.strokeStyle = '#8a6a3e'; g.lineWidth = 1.2; ln(g, s * 4.8, -2.4, s * 4.8, 9.4); }
      g.fillStyle = '#5a3a20'; for (const y of [0.5, 3.6, 6.8]) circ(g, 5.6, y, 0.75);
    } else if (top === 2) { // Lederweste
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 3.4, -2.2); g.quadraticCurveTo(s * 11, -3.4, s * 11.6, 0.6); g.lineTo(s * 10.6, 7.2); g.quadraticCurveTo(s * 7, 9, s * 3.6, 6.4); g.closePath();
        g.lineWidth = 1.1; fs(g, SK2_lin(g, -3, 9, '#8a5a32', '#4a2c14'), OL);
        g.strokeStyle = 'rgba(255,220,170,.45)'; g.lineWidth = 0.45; g.setLineDash([0.8, 0.7]); g.beginPath(); g.moveTo(s * 4.4, -1.2); g.quadraticCurveTo(s * 10, -2, s * 10.6, 1); g.lineTo(s * 9.8, 6.4); g.stroke(); g.setLineDash([]); }
      g.fillStyle = '#d8b04a'; for (const s of [-1, 1]) circ(g, s * 3.9, 1.6, 0.6);
    }
    if (deko === 2) { // Wollschal
      g.beginPath(); g.moveTo(-7.6, -2.6); g.quadraticCurveTo(1, 2.4, 9.6, -2.6); g.lineTo(9.8, 0.8); g.quadraticCurveTo(1, 5.4, -7.8, 0.6); g.closePath(); g.lineWidth = 1.1; fs(g, SK2_lin(g, -3, 4, '#d83a4a', '#8a1a2a'), OL);
      g.save(); g.translate(5.4, 2.4); g.rotate(-0.15 + sw * 0.04); rr(g, -1.8, 0, 3.6, 8, 1); fs(g, SK2_lin(g, 0, 8, '#d83a4a', '#9a1e2e'), OL);
      g.strokeStyle = '#fff0e0'; g.lineWidth = 0.8; ln(g, -1.6, 2.6, 1.6, 2.6); ln(g, -1.6, 5, 1.6, 5); g.strokeStyle = '#d83a4a'; g.lineWidth = 0.6; for (const x of [-1.2, 0, 1.2]) ln(g, x, 8, x, 9.4); g.restore();
    }
    if (deko === 4) { // Sternhalsband
      g.strokeStyle = '#ffd86a'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-5.6, -2.2); g.quadraticCurveTo(1, 3.2, 7.6, -2.2); g.stroke();
      g.save(); g.translate(1, 2.4); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.8 : 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.lineWidth = 0.5; fs(g, '#ffe07a', OL);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + Math.sin(t * 4) * 0.3; if (typeof glowSpr === 'function') g.drawImage(glowSpr('#ffd86a'), -5, -5, 10, 10); g.restore();
    }
  };
  if (top === 3) E.back = (g, t, sw, walk) => { // Kapuzenumhang (Kapuze liegt hinter dem Kopf)
    const w = Math.sin(t * 4) * 1.2 + Math.abs(walk) * 2;
    g.beginPath(); g.moveTo(-8, -4); g.lineTo(6, -4); g.quadraticCurveTo(5, 7, 3, 16); g.quadraticCurveTo(-6, 18 + w * 0.3, -16 - w, 14 + w * 0.5); g.quadraticCurveTo(-15, 2, -8, -4); g.closePath();
    g.lineWidth = 1.3; fs(g, SK2_lin(g, -4, 17, '#6a2a3e', '#34121e'), OL);
    g.beginPath(); g.ellipse(-1, -13, 14.4, 13.6, -0.15, 0, TAU); fs(g, SK2_lin(g, -27, 0, '#7a3448', '#3e1624'), OL);
    g.strokeStyle = '#d8b04a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(3, 16); g.quadraticCurveTo(-6, 18 + w * 0.3, -16 - w, 14 + w * 0.5); g.stroke();
  };
  if (deko === 1 || deko === 3) E.acc = (g, t) => {
    if (deko === 1) { // runde Brille
      g.strokeStyle = OL; g.lineWidth = 1.2; for (const x of [-3, 5]) { g.beginPath(); g.arc(x, -11, 2.9, 0, TAU); g.stroke(); }
      g.strokeStyle = '#d8b04a'; g.lineWidth = 0.7; for (const x of [-3, 5]) { g.beginPath(); g.arc(x, -11, 2.9, 0, TAU); g.stroke(); }
      g.beginPath(); g.moveTo(-0.1, -11.4); g.quadraticCurveTo(1, -12.2, 2.1, -11.4); g.stroke(); ln(g, 7.9, -11.4, 9.6, -12.4);
      g.fillStyle = 'rgba(255,255,255,.35)'; for (const x of [-3, 5]) ell(g, x - 1, -12.2, 0.9, 0.5);
    } else { // Ohrringe
      const sw = Math.sin(t * 3) * 0.2; g.save(); g.translate(9.2, -6.6); g.rotate(sw); g.strokeStyle = '#ffd86a'; g.lineWidth = 0.7; ln(g, 0, 0, 0, 1.6); g.beginPath(); g.arc(0, 2.8, 1.2, 0, TAU); g.lineWidth = 0.45; fs(g, '#ff6a9a', OL); g.restore();
    }
  };
  return E;
}
/* ---------- Atze: neue Oberteile & Extras ---------- */
function ttTopExtra(g, top, t) { // im Torso-Clip
  if (top === 3) { // Lederjacke: Glanzkanten & Reißverschluss
    g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.ellipse(-4, -2, 1.6, 7, 0.15, 0, TAU); g.fill();
    g.strokeStyle = '#c8c8d2'; g.lineWidth = 0.6; ln(g, 2.8, -6, 2.4, 9); g.fillStyle = '#c8c8d2'; rr(g, 2, 1, 1.2, 1.8, 0.3); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 0.6; ln(g, -8, 2.6, 0, 3.4); g.fillStyle = '#9a9aa4'; circ(g, -6.6, 2.8, 0.45); circ(g, -2, 3.2, 0.45);
  } else if (top === 4) { // Hawaiihemd: Blüten & Blätter
    for (const [x, y, r] of [[-6, -5, 0], [2, -3, 1], [7, 3, 2], [-4, 4, 3], [3, 8, 4], [-8, 9, 5]]) {
      g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = '#1e7a4a'; g.beginPath(); g.ellipse(2.2, 0.6, 2.4, 0.9, 0.5, 0, TAU); g.fill();
      g.fillStyle = r % 2 ? '#ffd84a' : '#ff6a7a'; for (let k = 0; k < 5; k++) { const a = k * TAU / 5; g.beginPath(); g.arc(Math.cos(a) * 1.1, Math.sin(a) * 1.1, 0.9, 0, TAU); g.fill(); } g.fillStyle = '#fff4c0'; circ(g, 0, 0, 0.55); g.restore(); }
    g.strokeStyle = 'rgba(0,40,40,.45)'; g.lineWidth = 0.6; ln(g, 1, -6, 1, 10); g.fillStyle = '#f4f4f0'; for (const y of [-2, 2, 6]) circ(g, 1.7, y, 0.45);
  } else if (top === 5) { // Strickpulli: Zopfmuster
    g.strokeStyle = 'rgba(140,110,70,.55)'; g.lineWidth = 0.55;
    for (let x = -8; x <= 9; x += 3.4) for (let y = -8; y < 10; y += 2) { g.beginPath(); g.moveTo(x - 0.9, y); g.quadraticCurveTo(x, y + 1.2, x + 0.9, y); g.stroke(); }
    g.fillStyle = 'rgba(120,90,50,.2)'; g.fillRect(-12, 6.6, 24, 3);
  }
}
function ttTopOver(g, V, t) { // über dem Torso (Kragen, Extras)
  const top = V.top | 0, deko = V.deko | 0;
  if (top === 3) { // Revers der Lederjacke
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(1 + s * 1.2, -8.6); g.lineTo(1 + s * 5.6, -8.8); g.lineTo(1 + s * 3.6, -3.2); g.closePath(); g.lineWidth = 0.8; fs(g, '#2a1c14', OL); }
    g.beginPath(); g.moveTo(-2.4, -8.6); g.lineTo(1, -3.8); g.lineTo(4.4, -8.6); g.closePath(); fs(g, '#f0ece4', OL);
  }
  if (top === 4) { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(1, -6.8); g.lineTo(1 + s * 5, -9.2); g.lineTo(1 + s * 3.2, -5.4); g.closePath(); g.lineWidth = 0.8; fs(g, '#28a0a0', OL); } }
  if (top === 5) { g.beginPath(); g.moveTo(-4.6, -9); g.quadraticCurveTo(1, -6.4, 6.6, -9); g.lineTo(6.4, -7.4); g.quadraticCurveTo(1, -4.6, -4.4, -7.4); g.closePath(); g.lineWidth = 0.9; fs(g, '#d8caa8', OL); }
  if (deko === 1 || deko === 3) { g.strokeStyle = '#d8dce4'; g.lineWidth = 0.6; g.setLineDash([0.6, 0.5]); g.beginPath(); g.moveTo(-3.6, -8.4); g.quadraticCurveTo(1, -1.8, 5.6, -8.4); g.stroke(); g.setLineDash([]);
    if (deko === 3) { g.save(); g.translate(1, -4.2); g.beginPath(); g.moveTo(-1.4, -1); g.quadraticCurveTo(0, -1.8, 1.4, -1); g.quadraticCurveTo(1, 1, 0, 2); g.quadraticCurveTo(-1, 1, -1.4, -1); g.closePath(); g.lineWidth = 0.5; fs(g, '#b04aff', OL); g.restore(); }
    else { g.fillStyle = '#e8ecf2'; circ(g, 1, -4.4, 0.8); } }
  if (deko === 2) { // Wollschal
    g.beginPath(); g.moveTo(-5.4, -10); g.quadraticCurveTo(1, -6.2, 7.4, -10); g.lineTo(7.6, -7.2); g.quadraticCurveTo(1, -3, -5.6, -7.4); g.closePath(); g.lineWidth = 1; fs(g, SK2_lin(g, -10, -4, '#3a8ad8', '#1e4a8a'), OL);
    g.save(); g.translate(-3, -6.6); g.rotate(0.12 + Math.sin(t * 2) * 0.05); rr(g, -1.6, 0, 3.2, 8, 1); fs(g, SK2_lin(g, 0, 8, '#3a8ad8', '#1e4a8a'), OL); g.strokeStyle = '#f4f4f4'; g.lineWidth = 0.7; ln(g, -1.4, 3, 1.4, 3); ln(g, -1.4, 5.4, 1.4, 5.4); g.restore();
  }
}
