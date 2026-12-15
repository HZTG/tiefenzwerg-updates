'use strict';
/* =====================================================================
   Tiefenzwerg 7.2.1 – Hermes’ Botenlauf: neue Grafik
   - gestochen scharf (Zeichenfläche in voller Bildschirmauflösung)
   - vorgerenderte Kacheln mit Gras, Erde, Marmor, Basalt, Kanten & Schatten
   - mehrschichtige Parallax-Hintergründe je Welt (Olymp, Wolken, Unterwelt)
   - Hermes neu gezeichnet (größerer Kopf, Schattierung), Gegner mit Volumen
   - Staub beim Laufen/Landen, Funkeln, Glanz auf Goldblöcken, Vignette
   - HUD & Steuerknöpfe im Stil des Spiels
   ===================================================================== */
const HF = "'Grenze', system-ui, sans-serif", HFG = "'Grenze Gotisch', 'Grenze', serif", HO = '#1e120a';
const HMS = 3; // Auflösung der vorgerenderten Kacheln
const hmCvs = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const hmLin = (g, x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c)); return gr; };
function hmHash(a, b) { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

/* ---------- Farben je Welt ---------- */
const HM_ART = [
  { dirt: ['#c4874c', '#9a5e30', '#7a4622'], cap: ['#9be85e', '#5cb83c', '#3c8a2a'], capLine: '#d4ff9a', stone: '#6e4422', edge: '#5a3416', brick: ['#f4ecdc', '#d8c8a8'], brickLine: '#a8946c', plank: ['#d8a060', '#a06a34'], sky: ['#4aa0e8', '#8cc8f4', '#d8f0ff'] },
  { dirt: ['#ffffff', '#e8eaf8', '#c8cce8'], cap: ['#fff6c8', '#ecc850', '#b88a20'], capLine: '#fffbe8', stone: '#b8bede', edge: '#9a9ec8', brick: ['#e8ecff', '#c4cae8'], brickLine: '#8a90c0', plank: ['#ffffff', '#dfe2f4'], sky: ['#6a4aa8', '#e878b0', '#ffd090'] },
  { dirt: ['#4e3a40', '#3a2a30', '#241820'], cap: ['#8a4a34', '#6a3022', '#4a1e16'], capLine: '#ff9a4a', stone: '#1a1014', edge: '#120a0e', brick: ['#6a4648', '#46302e'], brickLine: '#2a1a1a', plank: ['#5a3a34', '#3a2420'], sky: ['#0a0408', '#2a0c12', '#6a1c10'] },
];

/* ---------- Kacheln vorrendern ---------- */
const HM_TC = {};
function hmTileSpr(w, key, draw) {
  const k = w + ':' + key; if (HM_TC[k]) return HM_TC[k];
  const P = 10, c = hmCvs((HM_T + P * 2) * HMS, (HM_T + P * 2) * HMS), g = c.getContext('2d');
  g.scale(HMS, HMS); g.translate(P, P); g.lineJoin = 'round'; g.lineCap = 'round'; draw(g); c.pad = P; return (HM_TC[k] = c);
}
function hmGround(w, top, lft, rgt, bot, v) {
  return hmTileSpr(w, `g${+top}${+lft}${+rgt}${+bot}${v}`, g => {
    const A = HM_ART[w], T = HM_T;
    g.fillStyle = A.dirt[1]; g.fillRect(-0.6, -0.6, T + 1.2, T + 1.2);
    if (top) { g.fillStyle = hmLin(g, 0, 0, 0, T * 0.9, [A.dirt[0], A.dirt[1]]); g.fillRect(-0.6, -0.6, T + 1.2, T * 0.9); }
    // Schichten & Steine
    g.globalAlpha = 0.5; g.fillStyle = A.dirt[2];
    for (let i = 0; i < 4; i++) { const x = hmHash(v, i) * (T - 8) + 2, y = hmHash(i, v + 7) * (T - 10) + (top ? 12 : 3), r = 1.8 + hmHash(v + i, 3) * 2.4; g.beginPath(); g.ellipse(x, y, r * 1.4, r, 0, 0, TAU); g.fill(); }
    g.globalAlpha = 0.35; g.fillStyle = w === 2 ? '#000' : '#fff'; for (let i = 0; i < 3; i++) { const x = hmHash(v + 3, i) * (T - 6) + 3, y = hmHash(i + 5, v) * (T - 12) + (top ? 13 : 4); g.beginPath(); g.ellipse(x - 0.6, y - 0.6, 1.2, 0.8, 0, 0, TAU); g.fill(); }
    g.globalAlpha = 1;
    if (w === 4) { g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.strokeRect(1.5, top ? 12 : 1.5, T - 3, T - (top ? 13.5 : 3)); g.fillStyle = 'rgba(255,220,150,.35)'; for (const [x, y] of [[4, top ? 15 : 4], [T - 4, top ? 15 : 4], [4, T - 4], [T - 4, T - 4]]) { g.beginPath(); g.arc(x, y, 1.1, 0, TAU); g.fill(); } }
    if (w === 1) { g.strokeStyle = 'rgba(150,160,210,.35)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(hmHash(v, 9) * T, top ? 12 : 0); g.bezierCurveTo(T * 0.3, T * 0.5, T * 0.7, T * 0.4, hmHash(v, 11) * T, T); g.stroke(); }
    if (w === 2 && hmHash(v, 4) < 0.55) { g.strokeStyle = 'rgba(255,110,30,.85)'; g.lineWidth = 1.2; g.shadowColor = '#ff6a1a'; g.shadowBlur = 4; const x = 6 + hmHash(v, 2) * (T - 12); g.beginPath(); g.moveTo(x, top ? 11 : 0); g.lineTo(x + 3, T * 0.45); g.lineTo(x - 2, T * 0.7); g.lineTo(x + 2, T); g.stroke(); g.shadowBlur = 0; }
    // dunkle Kanten an offenen Seiten
    const ed = A.edge; g.fillStyle = ed;
    if (lft) { g.fillStyle = hmLin(g, 0, 0, 6, 0, [ed, 'rgba(0,0,0,0)']); g.fillRect(0, 0, 6, T); g.fillStyle = HO; g.fillRect(-0.6, top ? 6 : -0.6, 1.6, T + 1.2); }
    if (rgt) { g.fillStyle = hmLin(g, T, 0, T - 6, 0, [ed, 'rgba(0,0,0,0)']); g.fillRect(T - 6, 0, 6, T); g.fillStyle = HO; g.fillRect(T - 1, top ? 6 : -0.6, 1.6, T + 1.2); }
    if (bot) { g.fillStyle = HO; g.fillRect(-0.6, T - 1, T + 1.2, 1.6); }
    if (top) {
      // Deckschicht: Gras / Goldrand / Glutkruste, über die Kachel hinaus
      g.save(); g.beginPath(); const x0 = lft ? 1.5 : -0.6, x1 = rgt ? T - 1.5 : T + 0.6;
      g.moveTo(x0, 4); for (let i = 0; i <= 6; i++) { const x = x0 + (x1 - x0) * i / 6; g.lineTo(x, i === 0 || i === 6 ? 1.6 : (i % 2 ? 0.6 : 2.4) + hmHash(v, i) * 1.2); }
      g.lineTo(x1, 10); for (let i = 6; i >= 0; i--) { const x = x0 + (x1 - x0) * i / 6; g.quadraticCurveTo(x + 2.5, 13.5 + hmHash(i, v) * 2, x, i === 0 || i === 6 ? 11 : 10 + (i % 2) * 1.5); }
      g.closePath(); g.fillStyle = hmLin(g, 0, 0, 0, 13, [A.cap[0], A.cap[1], A.cap[2]]); g.fill();
      // nur offene Seiten umranden – so läuft die Kante nahtlos weiter
      g.lineWidth = 1.5; g.strokeStyle = HO; g.beginPath(); g.moveTo(x0, 4); for (let i = 0; i <= 6; i++) { const x = x0 + (x1 - x0) * i / 6; g.lineTo(x, i === 0 || i === 6 ? 1.6 : (i % 2 ? 0.6 : 2.4) + hmHash(v, i) * 1.2); } if (rgt) g.lineTo(x1, 10); g.stroke();
      g.beginPath(); g.moveTo(x1, 10); for (let i = 6; i >= 0; i--) { const x = x0 + (x1 - x0) * i / 6; g.quadraticCurveTo(x + 2.5, 13.5 + hmHash(i, v) * 2, x, i === 0 || i === 6 ? 11 : 10 + (i % 2) * 1.5); } if (lft) g.lineTo(x0, 4); g.lineWidth = 1.1; g.strokeStyle = 'rgba(30,18,10,.6)'; g.stroke();
      g.strokeStyle = A.capLine; g.globalAlpha = 0.8; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x0 + 2, 3); g.lineTo(x1 - 2, 3); g.stroke(); g.globalAlpha = 1;
      if (w === 0) { // Grashalme & Blümchen
        for (let i = 0; i < 4; i++) { const x = 3 + hmHash(v, i + 20) * (T - 6), h = 3 + hmHash(i, v + 30) * 4; g.strokeStyle = '#3c8a2a'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, 2); g.quadraticCurveTo(x - 1, -h * 0.5, x + (i % 2 ? 2 : -2), -h); g.stroke(); }
        if (hmHash(v, 77) < 0.3) { const x = 6 + hmHash(v, 78) * (T - 12); g.strokeStyle = '#3c8a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, 2); g.lineTo(x, -5); g.stroke(); g.fillStyle = ['#fff', '#ffd84a', '#ff8ab0'][Math.floor(hmHash(v, 79) * 3)]; for (let k = 0; k < 5; k++) { const a = k * TAU / 5; g.beginPath(); g.arc(x + Math.cos(a) * 1.8, -6 + Math.sin(a) * 1.8, 1.3, 0, TAU); g.fill(); } g.fillStyle = '#f0a020'; g.beginPath(); g.arc(x, -6, 1, 0, TAU); g.fill(); }
      } else if (w === 1) { // Wolkenbausch auf dem Rand
        g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const x = 4 + i * 14 + hmHash(v, i) * 4; g.beginPath(); g.arc(x, 1, 4 + hmHash(i, v) * 2.4, Math.PI, TAU); g.fill(); }
      } else if (w === 3) { // Sand: Muscheln & Körner
        g.fillStyle = 'rgba(160,120,60,.5)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(3 + hmHash(v, i + 50) * (T - 6), 4 + hmHash(i, v + 51) * 5, 0.8, 0, TAU); g.fill(); }
        if (hmHash(v, 60) < 0.35) { const x = 6 + hmHash(v, 61) * (T - 12); g.fillStyle = hmHash(v, 62) < 0.5 ? '#ffb8a8' : '#fff0d8'; g.beginPath(); g.moveTo(x - 3, 3); g.quadraticCurveTo(x, -3, x + 3, 3); g.closePath(); g.fill(); g.strokeStyle = 'rgba(120,70,50,.7)'; g.lineWidth = 0.6; g.stroke(); }
      } else if (w === 4) { // Bronze-Nieten
        g.fillStyle = '#ffe8a0'; for (const x of [5, T - 5]) { g.beginPath(); g.arc(x, 5, 1.3, 0, TAU); g.fill(); }
      } else { // Glut
        g.shadowColor = '#ff7a2a'; g.shadowBlur = 5; g.fillStyle = '#ffb05a'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(4 + hmHash(v, i + 40) * (T - 8), 5 + hmHash(i, v + 41) * 4, 0.9, 0, TAU); g.fill(); } g.shadowBlur = 0;
      }
      g.restore();
    }
  });
}
function hmBlockSpr(w, k) {
  return hmTileSpr(w, 'b' + k, g => {
    const T = HM_T, A = HM_ART[w];
    const rr_ = (x, y, ww, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + ww, y, x + ww, y + hh, r); g.arcTo(x + ww, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + ww, y, r); g.closePath(); };
    if (k === 'gold' || k === 'used') {
      const gold = k === 'gold';
      rr_(0.5, 0.5, T - 1, T - 1, 5); g.fillStyle = gold ? hmLin(g, 0, 0, 0, T, ['#ffe680', '#f2b52e', '#c07a14']) : hmLin(g, 0, 0, 0, T, ['#a8825a', '#7a5a3a', '#5a4028']); g.fill(); g.lineWidth = 1.8; g.strokeStyle = HO; g.stroke();
      rr_(3.5, 3.5, T - 7, T - 7, 3); g.lineWidth = 1.2; g.strokeStyle = gold ? 'rgba(255,250,210,.85)' : 'rgba(255,230,200,.25)'; g.stroke();
      g.fillStyle = gold ? '#8a5210' : '#3a2818'; for (const [x, y] of [[6, 6], [T - 6, 6], [6, T - 6], [T - 6, T - 6]]) { g.beginPath(); g.arc(x, y, 1.6, 0, TAU); g.fill(); }
      if (gold) { // Lyra-Prägung
        g.save(); g.translate(T / 2, T / 2 + 1);
        const ly = () => { g.beginPath(); g.moveTo(-7, 8); g.quadraticCurveTo(-11, -2, -6, -9); g.quadraticCurveTo(-3, -6, -4.5, -2); g.moveTo(7, 8); g.quadraticCurveTo(11, -2, 6, -9); g.quadraticCurveTo(3, -6, 4.5, -2); g.moveTo(-7.5, 8); g.lineTo(7.5, 8); g.moveTo(-5, -4); g.lineTo(5, -4); g.moveTo(-2.4, -4); g.lineTo(-2.4, 8); g.moveTo(0, -4); g.lineTo(0, 8); g.moveTo(2.4, -4); g.lineTo(2.4, 8); };
        ly(); g.lineWidth = 3.2; g.strokeStyle = '#8a5210'; g.stroke(); g.translate(-0.6, -0.8); ly(); g.lineWidth = 1.6; g.strokeStyle = '#fff6c8'; g.stroke(); g.restore();
      }
    } else if (k === 'brick') {
      g.fillStyle = hmLin(g, 0, 0, 0, T, A.brick); g.fillRect(0, 0, T, T);
      g.strokeStyle = A.brickLine; g.lineWidth = 1.6;
      for (const [x, y, ww] of [[0, 0, T / 2], [T / 2, 0, T / 2], [-T / 4, T / 2, T / 2], [T / 4, T / 2, T / 2], [T * 0.75, T / 2, T / 2]]) { const xx = Math.max(0, x), w2 = Math.min(T, x + ww) - xx; g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(xx + 1, y + 1, w2 - 2, 2); g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(xx + 1, y + T / 2 - 3, w2 - 2, 2); g.strokeRect(xx + 0.8, y + 0.8, w2 - 1.6, T / 2 - 1.6); }
      g.lineWidth = 1.6; g.strokeStyle = HO; g.strokeRect(0, 0, T, T);
    } else if (k === 'plank') {
      g.save(); g.beginPath(); g.rect(-1, -2, T + 2, 14); g.clip();
      if (w === 1) { g.fillStyle = '#fff'; g.strokeStyle = '#9aa0d0'; g.lineWidth = 1.2; for (const [x, r] of [[5, 7], [16, 8.5], [28, 7.5], [38, 6]]) { g.beginPath(); g.arc(x, 6, r, 0, TAU); g.fill(); } g.restore(); g.fillStyle = 'rgba(160,170,220,.45)'; g.fillRect(0, 9, T, 3); return; }
      g.restore();
      g.fillStyle = hmLin(g, 0, 0, 0, 10, A.plank); g.fillRect(0, 0, T, 10); g.lineWidth = 1.4; g.strokeStyle = HO; g.strokeRect(0, 0, T, 10);
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(3, 4); g.lineTo(T - 8, 4); g.moveTo(8, 7); g.lineTo(T - 3, 7); g.stroke();
      g.fillStyle = w === 2 ? '#ff8a3a' : '#c8c8c8'; for (const x of [4, T - 4]) { g.beginPath(); g.arc(x, 5, 1.2, 0, TAU); g.fill(); }
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(2, 10, T - 4, 3);
    } else if (k === 'spike') {
      for (let i = 0; i < 3; i++) { const x = i * 12; g.beginPath(); g.moveTo(x + 0.5, T); g.lineTo(x + 6, T - 20); g.lineTo(x + 11.5, T); g.closePath(); g.fillStyle = hmLin(g, x, 0, x + 12, 0, ['#f4f6fa', '#a8b0bc', '#6a7280']); g.fill(); g.lineWidth = 1.4; g.strokeStyle = HO; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x + 5.6, T - 17); g.lineTo(x + 3, T - 3); g.stroke(); }
      g.fillStyle = '#4a4e58'; g.fillRect(0, T - 3, T, 3);
    }
  });
}

/* ---------- Hintergründe vorrendern (Parallax-Schichten) ---------- */
const HM_BG = {}, HM_BGW = 900, HM_BGH = 16 * 36;
/* 7.4.3: Hintergründe in genau der Bildschirm-Auflösung vorrendern (kein teures Skalieren pro Bild),
   Dunst gleich mit eingebacken. HM_BGS = Pixel pro Welt-Einheit. */
let HM_BGS = 1.6; const HM_SKY = {};
function hmHaze(w) { return w === 2 ? 'rgba(20,4,8,.25)' : w === 4 ? 'rgba(20,8,4,.22)' : w === 3 ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.08)'; }
function hmBake(c, w) { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = hmHaze(w); g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; return c; }
function hmSkyDraw(g, w, Wv, H) {
  const k = w + ':' + HM_BGS + ':' + Wv; let c = HM_SKY[k];
  if (!c) { c = hmCvs((Wv + 2) * HM_BGS, (H + 2) * HM_BGS); const x = c.getContext('2d'); x.scale(HM_BGS, HM_BGS); x.fillStyle = hmLin(x, 0, 0, 0, H, HM_ART[w].sky); x.fillRect(0, 0, Wv + 2, H + 2); x.fillStyle = hmHaze(w); x.fillRect(0, 0, Wv + 2, H + 2); HM_SKY[k] = c; }
  const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(c, -1, -1, Wv + 2, H + 2); g.imageSmoothingEnabled = sm;
}
function hmLayers(g, S, Wv, after) {
  const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
  for (let li = 0; li < 3; li++) {
    const L = hmBgLayer(S.w, li), f = HM_PAR[S.w][li], off = Math.round((((S.cam * f) % HM_BGW + HM_BGW) % HM_BGW) * HM_BGS) / HM_BGS;
    for (let x = -off; x < Wv; x += HM_BGW) g.drawImage(L, x, 0, HM_BGW, HM_BGH);
    if (after) { g.imageSmoothingEnabled = sm; after(li, f); g.imageSmoothingEnabled = false; }
  }
  g.imageSmoothingEnabled = sm;
}
function hmBgLayer(w, li) {
  const k = w + ':' + li + ':' + HM_BGS; if (HM_BG[k]) return HM_BG[k];
  const S = HM_BGS, c = hmCvs(HM_BGW * S, HM_BGH * S), g = c.getContext('2d'); g.scale(S, S); g.lineJoin = 'round';
  const H = HM_BGH, Wd = HM_BGW, R = (i, j) => hmHash(i + li * 31 + w * 97, j);
  const hills = (y0, amp, n, fill, seed) => { g.beginPath(); g.moveTo(0, H); g.lineTo(0, y0); for (let i = 0; i <= n; i++) { const x = i / n * Wd, y = y0 - amp * (0.5 + 0.5 * Math.sin(i * 1.7 + seed) * Math.cos(i * 0.6 + seed)); g.quadraticCurveTo(x - Wd / n / 2, y - amp * 0.3, x, y); } g.lineTo(Wd, H); g.closePath(); g.fillStyle = fill; g.fill(); };
  if (w === 0) {
    if (li === 0) { // Olymp-Berge mit Schnee, im Dunst
      g.beginPath(); g.moveTo(0, H); const pk = [[0, 300], [110, 190], [220, 250], [330, 120], [430, 210], [540, 160], [660, 240], [780, 150], [900, 300]];
      for (const [x, y] of pk) g.lineTo(x, y); g.lineTo(Wd, H); g.closePath(); g.fillStyle = hmLin(g, 0, 120, 0, 420, ['#9ab8d8', '#b8d4ec']); g.fill();
      g.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 1; i < pk.length - 1; i++) { const [x, y] = pk[i]; if (y > 220) continue; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 26, y + 34); g.lineTo(x - 12, y + 28); g.lineTo(x - 4, y + 38); g.lineTo(x + 8, y + 26); g.lineTo(x + 24, y + 34); g.closePath(); g.fill(); }
      // Tempel auf dem Gipfel
      g.save(); g.translate(330, 122); g.fillStyle = '#e8eef8'; g.fillRect(-16, -14, 32, 3); for (let i = 0; i < 4; i++) g.fillRect(-14 + i * 9, -11, 3, 10); g.beginPath(); g.moveTo(-18, -14); g.lineTo(0, -22); g.lineTo(18, -14); g.fill(); g.restore();
    } else if (li === 1) { // Hügel mit Zypressen & Tempel
      hills(400, 70, 5, hmLin(g, 0, 300, 0, H, ['#8ccc6a', '#6aac4c']), 1.2);
      for (let i = 0; i < 9; i++) { const x = R(i, 1) * Wd, y = 360 + R(i, 2) * 40, h = 40 + R(i, 3) * 30; g.fillStyle = '#3a7a3a'; g.beginPath(); g.ellipse(x, y - h / 2, 6, h / 2, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.ellipse(x - 2, y - h / 2, 2, h / 2.4, 0, 0, TAU); g.fill(); }
      g.save(); g.translate(620, 352); const col = '#f6f2ea', sh = '#c8c0b0';
      g.fillStyle = sh; g.fillRect(-58, 0, 116, 8); g.fillStyle = col; g.fillRect(-54, -4, 108, 6);
      for (let i = 0; i < 6; i++) { g.fillStyle = hmLin(g, -50 + i * 20, 0, -42 + i * 20, 0, [col, sh]); g.fillRect(-50 + i * 19, -46, 8, 42); }
      g.fillStyle = col; g.fillRect(-56, -52, 112, 7); g.beginPath(); g.moveTo(-60, -52); g.lineTo(0, -76); g.lineTo(60, -52); g.closePath(); g.fill(); g.strokeStyle = sh; g.lineWidth = 2; g.stroke(); g.restore();
    } else { // nahe Hügel mit Olivenbüschen & Blumen
      hills(470, 50, 4, hmLin(g, 0, 400, 0, H, ['#6abf4a', '#4a9a38']), 3.1);
      for (let i = 0; i < 7; i++) { const x = R(i, 5) * Wd, y = 456 + R(i, 6) * 30; g.fillStyle = '#5a8a3a'; for (const [dx, dy, r] of [[0, 0, 14], [12, 4, 11], [-12, 5, 10], [4, -8, 10]]) { g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); } g.fillStyle = 'rgba(255,255,255,.15)'; g.beginPath(); g.arc(x - 3, y - 9, 6, 0, TAU); g.fill(); }
      for (let i = 0; i < 40; i++) { g.fillStyle = ['#fff', '#ffd84a', '#ff8ab0', '#b08aff'][i % 4]; g.beginPath(); g.arc(R(i, 8) * Wd, 490 + R(i, 9) * 80, 1.6, 0, TAU); g.fill(); }
    }
  } else if (w === 1) {
    if (li === 0) { // Wolkenbänke in Rosa/Orange
      for (let i = 0; i < 7; i++) { const x = i * 140 + R(i, 1) * 60, y = 300 + R(i, 2) * 120, s = 1 + R(i, 3);
        for (let k = 0; k < 6; k++) { g.fillStyle = `rgba(255,${200 + k * 8},${210 + k * 6},${0.35 + k * 0.05})`; g.beginPath(); g.arc(x + (k - 3) * 24 * s, y - Math.sin(k) * 14 * s, (26 + (k % 3) * 8) * s, 0, TAU); g.fill(); } }
    } else if (li === 1) { // schwebende Inseln mit Tempeln
      for (let i = 0; i < 3; i++) { const x = 140 + i * 300 + R(i, 1) * 60, y = 220 + R(i, 2) * 130;
        g.fillStyle = hmLin(g, 0, y, 0, y + 70, ['#c8b8d8', '#8a7aa8']); g.beginPath(); g.moveTo(x - 60, y); g.lineTo(x + 60, y); g.lineTo(x + 30, y + 30); g.lineTo(x + 6, y + 70); g.lineTo(x - 20, y + 34); g.closePath(); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, 62, 8, 0, 0, TAU); g.fill();
        g.fillStyle = '#f8f0ff'; g.fillRect(x - 28, y - 30, 56, 4); for (let k = 0; k < 4; k++) g.fillRect(x - 25 + k * 16, y - 26, 5, 24); g.beginPath(); g.moveTo(x - 32, y - 30); g.lineTo(x, y - 46); g.lineTo(x + 32, y - 30); g.fill(); }
    } else { // Wolkenmeer unten
      for (let i = 0; i < 14; i++) { const x = i * 70 + R(i, 4) * 30, y = 520 + R(i, 5) * 30; g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(x, y, 40 + R(i, 6) * 20, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,200,230,.5)'; g.beginPath(); g.arc(x - 8, y + 10, 34, 0, TAU); g.fill(); }
      g.fillStyle = '#fff'; g.fillRect(0, 540, Wd, 60);
    }
  } else {
    if (li === 0) { // ferne Felsnadeln
      for (let i = 0; i < 9; i++) { const x = i * 100 + R(i, 1) * 40, h = 220 + R(i, 2) * 200; g.fillStyle = hmLin(g, 0, H - h, 0, H, ['#3a1820', '#2a0e14']); g.beginPath(); g.moveTo(x - 50, H); g.lineTo(x - 14, H - h); g.lineTo(x + 6, H - h + 20); g.lineTo(x + 50, H); g.closePath(); g.fill(); }
      for (let i = 0; i < 16; i++) { const x = R(i, 3) * Wd, h = 30 + R(i, 4) * 90; g.fillStyle = '#1a080c'; g.beginPath(); g.moveTo(x - 14, 0); g.lineTo(x, h); g.lineTo(x + 14, 0); g.closePath(); g.fill(); }
    } else if (li === 1) { // Lavafälle
      for (let i = 0; i < 3; i++) { const x = 150 + i * 300; g.fillStyle = hmLin(g, x - 10, 0, x + 10, 0, ['#ff5a10', '#ffd060', '#ff5a10']); g.globalAlpha = 0.85; g.fillRect(x - 9, 60, 18, H - 60); g.globalAlpha = 0.3; g.fillStyle = '#ff6a1a'; g.fillRect(x - 30, 60, 60, H - 60); g.globalAlpha = 1;
        g.fillStyle = '#2a1016'; g.beginPath(); g.moveTo(x - 70, 40); g.lineTo(x + 70, 40); g.lineTo(x + 40, 80); g.lineTo(x - 40, 80); g.closePath(); g.fill(); }
    } else { // nahe Felsen
      hills(500, 60, 6, hmLin(g, 0, 440, 0, H, ['#3a2228', '#1a0c10']), 2);
    }
  }
  return (HM_BG[k] = hmBake(c, w));
}
const HM_PAR = [[0.12, 0.3, 0.55], [0.1, 0.28, 0.6], [0.12, 0.3, 0.55]];
function hmBg(g, S) {
  const A = HM_ART[S.w], H = HM_ROWS * HM_T, Wv = HM_VWW + 2;
  hmSkyDraw(g, S.w, Wv, H); void A;
  // Sonne / Glut
  const sx = Wv * 0.72 - S.cam * 0.02, sy = S.w === 1 ? H * 0.6 : 90;
  if (S.w < 2) { const gl = g.createRadialGradient(sx, sy, 4, sx, sy, S.w ? 190 : 110); gl.addColorStop(0, S.w ? 'rgba(255,230,160,.95)' : 'rgba(255,255,220,.95)'); gl.addColorStop(0.25, S.w ? 'rgba(255,190,120,.6)' : 'rgba(255,250,200,.45)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(sx - 200, sy - 200, 400, 400);
    g.fillStyle = S.w ? '#fff0c0' : '#fffbe0'; g.beginPath(); g.arc(sx, sy, S.w ? 40 : 26, 0, TAU); g.fill(); }
  else { const gl = g.createLinearGradient(0, H * 0.5, 0, H); gl.addColorStop(0, 'rgba(255,80,20,0)'); gl.addColorStop(1, 'rgba(255,90,20,.45)'); g.fillStyle = gl; g.fillRect(-1, H * 0.5, Wv + 2, H * 0.5); }
  // ziehende Wolken (Welt 1) – weich
  if (S.w === 0) { for (let i = 0; i < 5; i++) { const x = ((i * 230 - S.cam * 0.06 + S.t * 6) % 1150 + 1150) % 1150 - 150, y = 50 + (i * 53) % 150; g.fillStyle = 'rgba(255,255,255,.85)'; for (const [dx, dy, r] of [[0, 0, 18], [20, -8, 22], [42, 0, 17], [20, 6, 18]]) { g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); } } }
  hmLayers(g, S, Wv);
  if (S.w === 2) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { const x = (i * 97 + S.t * 14 * (i % 3 + 1)) % Wv, y = H - ((S.t * 36 * (1 + i % 4) + i * 70) % H); g.fillStyle = `rgba(255,${120 + (i % 4) * 30},40,${0.5 + Math.sin(S.t * 5 + i) * 0.3})`; g.beginPath(); g.arc(x, y, 1.4 + (i % 3) * 0.6, 0, TAU); g.fill(); } g.restore(); }
  // Dunst ist in Himmel und Ebenen eingebacken (7.4.3)
}

/* ---------- Kacheln zeichnen ---------- */
function hmDrawTiles(g, S) {
  const L = S.L, w = S.w, c0 = Math.max(0, Math.floor(S.cam / HM_T) - 1), c1 = Math.min(L.w - 1, c0 + Math.ceil(HM_VWW / HM_T) + 2);
  const gr = ch => ch === '#';
  const put = (spr, x, y) => { const P = spr.pad; g.drawImage(spr, x - P, y - P, HM_T + P * 2, HM_T + P * 2); };
  // Schatten unter Kanten (Tiefe)
  for (let r = 0; r < HM_ROWS; r++) for (let c = c0; c <= c1; c++) {
    const ch = L.t[r][c]; if (ch === '.' || ch === 'X') continue;
    let x = c * HM_T, y = r * HM_T; const pop = S.pops.find(q => q.c === c && q.r === r); if (pop) y -= Math.sin(pop.t / 0.2 * Math.PI) * 8;
    if (ch === '#') { const v = Math.floor(hmHash(c, r) * 6); const up = hmTile(L, c, r - 1); put(hmGround(w, !hmSolid(up) || up === 'X', !gr(hmTile(L, c - 1, r)) && c > 0, !gr(hmTile(L, c + 1, r)), r < HM_ROWS - 1 && !gr(hmTile(L, c, r + 1)), v), x, y); }
    else if (ch === '=') put(hmBlockSpr(w, 'brick'), x, y);
    else if (ch === '?' || ch === '!' || ch === 'W' || ch === '*') {
      if (!hmSolid(hmTile(L, c, r + 1))) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 3, y + HM_T, HM_T - 6, 4); }
      put(hmBlockSpr(w, 'gold'), x, y);
      // Glanz, der über den Block wandert
      const ph = ((S.t * 0.7 + c * 0.13) % 2.2); if (ph < 1) { g.save(); g.beginPath(); g.rect(x + 1, y + 1, HM_T - 2, HM_T - 2); g.clip(); g.globalCompositeOperation = 'lighter'; const sx = x - 20 + ph * (HM_T + 40); g.fillStyle = hmLin(g, sx - 10, 0, sx + 10, 0, ['rgba(255,255,255,0)', 'rgba(255,255,220,.55)', 'rgba(255,255,255,0)']); g.beginPath(); g.moveTo(sx - 10, y + HM_T); g.lineTo(sx + 4, y); g.lineTo(sx + 14, y); g.lineTo(sx, y + HM_T); g.closePath(); g.fill(); g.restore(); }
    }
    else if (ch === 'U') put(hmBlockSpr(w, 'used'), x, y);
    else if (ch === '-') put(hmBlockSpr(w, 'plank'), x, y);
    else if (ch === '^') put(hmBlockSpr(w, 'spike'), x, y);
    else if (ch === 'L') {
      const top = hmTile(L, c, r - 1) !== 'L';
      const LQ = HM_ART[w].liq || ['#ffd25a', '#ff7a1a', '#e83a0a', '#a01a06'];
      g.fillStyle = hmLin(g, 0, y, 0, y + HM_T, [LQ[1], LQ[2], LQ[3]]); g.fillRect(x - 0.5, y + (top ? 9 : 0), HM_T + 1, HM_T - (top ? 9 : 0) + 0.5);
      if (top) {
        g.fillStyle = LQ[0]; g.beginPath(); g.moveTo(x - 0.5, y + 14); for (let k = 0; k <= 6; k++) g.lineTo(x + k * 6, y + 9 + Math.sin(S.t * 4 + c * 1.3 + k) * 2.4); g.lineTo(x + HM_T + 0.5, y + 14); g.closePath(); g.fill();
        if (hmHash(c, Math.floor(S.t * 1.5)) < 0.25) { const ph = (S.t * 1.5) % 1, bx = x + 8 + hmHash(c, 3) * 20; g.fillStyle = `rgba(255,220,120,${1 - ph})`; g.beginPath(); g.arc(bx, y + 10 - ph * 10, 2 + ph * 3, 0, TAU); g.fill(); }
        if (w !== 3) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = w === 4 ? 'rgba(255,190,60,.2)' : 'rgba(255,120,30,.22)'; g.fillRect(x, y - 30, HM_T, 40); g.restore(); }
      } else { g.fillStyle = 'rgba(255,200,80,.25)'; g.beginPath(); g.arc(x + 10 + Math.sin(S.t + c) * 4, y + 14, 3, 0, TAU); g.fill(); }
    }
  }
  // Boss-Sperre: Energietor
  for (let r = 0; r < HM_ROWS; r++) for (let c = c0; c <= c1; c++) if (L.t[r][c] === 'X') { const x = c * HM_T, y = r * HM_T; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = hmLin(g, x + 6, 0, x + 30, 0, ['rgba(255,200,60,0)', `rgba(255,220,100,${0.55 + Math.sin(S.t * 6 + r) * 0.2})`, 'rgba(255,200,60,0)']); g.fillRect(x + 6, y, 24, HM_T); g.restore(); }
}

/* ---------- Hermes neu ---------- */
function hmDrawHermes(g, face, t, st) {
  st = st || {};
  const run = st.run || 0, air = st.air, ph = t * 15, O = HO;
  const skin = '#f2bf8a', skinD = '#d09060', skinS = '#b87848';
  g.save(); g.scale(face, 1); g.lineJoin = 'round'; g.lineCap = 'round';
  // Schatten am Boden
  if (!air) { g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(0, 0.5, 11, 2.6, 0, 0, TAU); g.fill(); }
  const lg = air ? 0.6 : Math.sin(ph) * 0.75 * run, wf = Math.sin(t * (air || run ? 28 : 9)) * 0.4, wb = st.wings ? 1.5 : 1;
  const leg = (s, a, back) => {
    g.save(); g.translate(s * 3.2, -13); g.rotate(a);
    g.strokeStyle = O; g.lineWidth = 6.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 10.5); g.stroke(); g.strokeStyle = back ? skinD : skin; g.lineWidth = 3.8; g.stroke();
    // Sandale mit Riemen
    g.beginPath(); g.ellipse(1.8, 11.6, 4.6, 2.1, 0, 0, TAU); g.fillStyle = '#b8782a'; g.fill(); g.lineWidth = 1.3; g.strokeStyle = O; g.stroke();
    g.strokeStyle = '#8a5418'; g.lineWidth = 1; g.beginPath(); g.moveTo(-1.6, 7); g.lineTo(1.6, 9); g.moveTo(-1.6, 4); g.lineTo(1.6, 6); g.stroke();
    // Fußflügel
    g.save(); g.translate(-2.4, 8.4); g.rotate(-0.6 + wf); g.scale(wb, wb);
    if (st.wings) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(140,220,255,.5)'; g.beginPath(); g.arc(-5, -2, 7, 0, TAU); g.fill(); g.restore(); }
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-4, -7.5, -11, -5.5); g.quadraticCurveTo(-8.4, -3.4, -10.4, -1.6); g.quadraticCurveTo(-6.8, -0.8, -8.4, 1.2); g.quadraticCurveTo(-4, 2, 0, 1.6); g.closePath();
    g.fillStyle = hmLin(g, -10, -6, 0, 1, ['#ffffff', '#dfe8f4']); g.fill(); g.lineWidth = 1.1; g.strokeStyle = O; g.stroke();
    g.strokeStyle = 'rgba(120,140,170,.6)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-1, 0); g.lineTo(-7, -3.4); g.stroke();
    g.restore(); g.restore();
  };
  leg(-1, -lg, true);
  // Umhang
  g.save(); g.translate(-3, -27); g.rotate(-0.25 - run * 0.45 - (air ? 0.35 : 0) + Math.sin(t * 10) * 0.07);
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-8, 7, -10, 17); g.quadraticCurveTo(-6, 15.4, -3, 17); g.quadraticCurveTo(-1, 9, 4, 0.6); g.closePath();
  g.fillStyle = hmLin(g, -10, 0, 4, 0, ['#8a1e1a', '#d0402e']); g.fill(); g.lineWidth = 1.4; g.strokeStyle = O; g.stroke(); g.restore();
  leg(1, lg, false);
  // Chiton (Tunika)
  g.beginPath(); g.moveTo(-7.4, -27.5); g.lineTo(7.4, -27.5); g.quadraticCurveTo(9.4, -19, 9.6, -12.4); g.quadraticCurveTo(4.6, -10.4, 0, -11.8); g.quadraticCurveTo(-4.6, -10.4, -9.6, -12.4); g.quadraticCurveTo(-9.4, -19, -7.4, -27.5); g.closePath();
  g.fillStyle = hmLin(g, -8, 0, 8, 0, ['#d8d4cc', '#fbf9f4', '#e8e4dc']); g.fill(); g.lineWidth = 1.7; g.strokeStyle = O; g.stroke();
  g.strokeStyle = 'rgba(150,140,120,.5)'; g.lineWidth = 0.7; for (const x of [-4, 0, 4]) { g.beginPath(); g.moveTo(x, -19); g.lineTo(x * 1.2, -12.6); g.stroke(); }
  g.strokeStyle = '#2f6ac0'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-9.2, -13.4); g.quadraticCurveTo(-4.6, -11.6, 0, -12.8); g.quadraticCurveTo(4.6, -11.6, 9.2, -13.4); g.stroke();
  g.fillStyle = hmLin(g, 0, -21, 0, -18.4, ['#ffe27a', '#c88a1a']); g.fillRect(-8, -21, 16, 2.8); g.strokeStyle = O; g.lineWidth = 0.9; g.strokeRect(-8, -21, 16, 2.8);
  // Taschenriemen + Botentasche
  g.strokeStyle = '#6a3e1c'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(5, -27); g.lineTo(-6, -17); g.stroke();
  g.save(); g.translate(-7.4, -16.4); g.rotate(0.1);
  g.beginPath(); g.moveTo(-4.4, -3.4); g.lineTo(4.4, -3.4); g.lineTo(4, 3.6); g.quadraticCurveTo(0, 4.6, -4, 3.6); g.closePath(); g.fillStyle = hmLin(g, 0, -3, 0, 4, ['#b8783c', '#7a4a22']); g.fill(); g.lineWidth = 1.2; g.strokeStyle = O; g.stroke();
  g.fillStyle = '#f6ecd0'; g.save(); g.rotate(-0.25); g.fillRect(-2.6, -5.8, 5.4, 3); g.restore(); g.fillStyle = '#c0281e'; g.beginPath(); g.arc(0, 0.2, 1, 0, TAU); g.fill();
  g.restore();
  // Arme
  const arm = air ? -1.2 : Math.sin(ph + Math.PI) * 0.85 * run, thr = st.throwT > 0 ? -1.7 : 0;
  const armD = (s, a) => { g.save(); g.translate(s * 6.4, -25.6); g.rotate(a); g.strokeStyle = O; g.lineWidth = 5.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 9); g.stroke(); g.strokeStyle = s < 0 ? skinD : skin; g.lineWidth = 3.4; g.stroke();
    g.fillStyle = '#e8b830'; g.beginPath(); g.ellipse(0, 6.4, 2.1, 1, 0, 0, TAU); g.fill();
    if (s > 0 && st.bolt) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,230,90,${0.55 + Math.sin(t * 22) * 0.3})`; g.beginPath(); g.arc(0, 10.5, 5, 0, TAU); g.fill(); g.restore(); }
    g.restore(); };
  armD(-1, arm); armD(1, thr || -arm);
  // Kopf (groß, wie die Zwerge)
  g.save(); g.translate(0.6, -35.5); g.rotate(air ? -0.05 : Math.sin(ph) * 0.03 * run);
  g.fillStyle = skinS; g.beginPath(); g.arc(0, 0, 9.6, 0, TAU); g.fill();
  g.fillStyle = hmLin(g, -6, -8, 6, 8, ['#ffd8aa', skin, skinD]); g.beginPath(); g.arc(0, -0.4, 9.2, 0, TAU); g.fill(); g.lineWidth = 1.8; g.strokeStyle = O; g.beginPath(); g.arc(0, 0, 9.6, 0, TAU); g.stroke();
  // Locken
  g.fillStyle = '#5a3418'; for (const [x, y, r] of [[-7.6, -2, 3.6], [-6.4, -6.4, 3.8], [-2, -8.4, 3.8], [3, -8, 3.4], [-8.6, 2.6, 3], [-6, 5, 2.4]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  g.fillStyle = '#7a4a24'; for (const [x, y] of [[-6.8, -6.8], [-2.4, -9], [-8.2, -1.6]]) { g.beginPath(); g.arc(x, y, 1.4, 0, TAU); g.fill(); }
  // Ohr
  g.fillStyle = skin; g.beginPath(); g.ellipse(-2.6, 1, 2, 2.6, 0, 0, TAU); g.fill(); g.lineWidth = 1; g.strokeStyle = O; g.stroke();
  // Gesicht
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(4.4, -0.4, 2.4, 2.9, 0, 0, TAU); g.fill(); g.lineWidth = 0.9; g.strokeStyle = O; g.stroke();
  g.fillStyle = '#3a6ab0'; g.beginPath(); g.arc(5.1, -0.1, 1.6, 0, TAU); g.fill(); g.fillStyle = '#10080a'; g.beginPath(); g.arc(5.3, 0, 0.85, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(5.7, -0.7, 0.5, 0, TAU); g.fill();
  g.strokeStyle = '#4a2a14'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(2.4, -4); g.quadraticCurveTo(4.6, -5.2, 7, -4.2); g.stroke();
  g.strokeStyle = O; g.lineWidth = 1.1; g.beginPath(); g.moveTo(8.6, 0.8); g.quadraticCurveTo(9.8, 2.2, 8.4, 2.8); g.stroke();
  g.beginPath(); g.moveTo(3.4, 4.6); g.quadraticCurveTo(5.6, 6.4, 7.8, 4.4); g.stroke();
  g.fillStyle = 'rgba(255,120,110,.4)'; g.beginPath(); g.ellipse(2.6, 3.2, 1.9, 1.2, 0, 0, TAU); g.fill();
  // Flügelhut
  g.save(); g.translate(-0.6, -7.8);
  for (const s of [-1, 1]) { g.save(); g.translate(s * 5.8, -2.6); g.scale(s, 1); g.rotate(-0.25 + wf * 0.55);
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(4.4, -7.4, 11, -7.6); g.quadraticCurveTo(8.6, -4.4, 10.6, -3); g.quadraticCurveTo(6.6, -2, 8.6, 0.4); g.quadraticCurveTo(4, 1.6, 0, 1.2); g.closePath();
    g.fillStyle = hmLin(g, 0, -7, 0, 1, ['#ffffff', '#dde6f2']); g.fill(); g.lineWidth = 1; g.strokeStyle = O; g.stroke();
    g.strokeStyle = 'rgba(120,140,170,.6)'; g.lineWidth = 0.55; g.beginPath(); g.moveTo(1, 0); g.lineTo(8, -5); g.moveTo(1, 0.6); g.lineTo(7, -2); g.stroke(); g.restore(); }
  g.beginPath(); g.ellipse(0, 0.4, 12, 3, -0.05, 0, TAU); g.fillStyle = hmLin(g, 0, -2, 0, 3, ['#f0c050', '#b07a1a']); g.fill(); g.lineWidth = 1.3; g.strokeStyle = O; g.stroke();
  g.beginPath(); g.ellipse(0, -2, 7, 4.8, 0, Math.PI, TAU); g.closePath(); g.fillStyle = hmLin(g, 0, -7, 0, -1, ['#f6cc5a', '#c08a24']); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(-2.4, -4.6, 2.6, 1, -0.3, 0, TAU); g.fill();
  if (st.laurel) { g.strokeStyle = '#2a6a1a'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, -0.6, 8, 2.4, 0, 0.05, Math.PI - 0.05); g.stroke(); for (let i = 0; i < 8; i++) { const a = 0.2 + i * 0.39; g.save(); g.translate(Math.cos(a) * 8, -0.6 + Math.sin(a) * 2.4); g.rotate(a + 1.1); g.fillStyle = i % 2 ? '#6ad04a' : '#4ab03a'; g.beginPath(); g.ellipse(0, 0, 2.6, 1.2, 0, 0, TAU); g.fill(); g.restore(); } }
  g.restore();
  g.restore();
  g.restore();
}

/* ---------- Gegner mit Volumen ---------- */
const _hmDrawEnt0 = hmDrawEnt;
hmDrawEnt = function (g, e, w, t) {
  // Bodenschatten
  if (!e.dead && (e.k === 'walk' || e.k === 'spike')) { g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(e.x, e.y + 0.5, 14, 3, 0, 0, TAU); g.fill(); }
  if (e.k === 'bird' || e.k === 'ghost') { g.save(); g.globalAlpha = 0.18; g.fillStyle = '#000'; g.beginPath(); g.ellipse(e.x, e.y + 26, 10, 2.4, 0, 0, TAU); g.fill(); g.restore(); }
  if (e.k === 'plat') {
    g.save(); g.translate(e.x, e.y); const x0 = -e.w / 2;
    if (w === 1) { g.fillStyle = 'rgba(160,170,220,.5)'; g.beginPath(); g.ellipse(0, 8, e.w / 2, 6, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(x0 + 9 + i * (e.w - 18) / 5, -1 + (i % 2) * 2, 10, 0, TAU); g.fill(); } g.strokeStyle = '#ecc850'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + 6, 6); g.lineTo(-x0 - 6, 6); g.stroke(); }
    else { const A = HM_ART[w]; g.fillStyle = hmLin(g, 0, -8, 0, 8, w === 2 ? ['#6a4a4a', '#3a2424'] : ['#e8c890', '#a87a44']); g.beginPath(); g.moveTo(x0, -8); g.lineTo(-x0, -8); g.lineTo(-x0 - 6, 6); g.lineTo(x0 + 6, 6); g.closePath(); g.fill(); g.lineWidth = 1.8; g.strokeStyle = HO; g.stroke();
      g.fillStyle = w === 2 ? 'rgba(255,120,40,.7)' : 'rgba(255,255,255,.35)'; g.fillRect(x0 + 3, -6.4, e.w - 6, 2); g.fillStyle = A.edge; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * (e.w / 2 - 10), 0, 2, 0, TAU); g.fill(); }
      if (w === 2) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,90,20,.3)'; g.beginPath(); g.ellipse(0, 14, e.w / 2, 8, 0, 0, TAU); g.fill(); g.restore(); } }
    g.restore(); return;
  }
  if (e.k === 'lavab') {
    g.save(); g.translate(e.x, e.y); g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(0, 0, 4, 0, 0, 26); gl.addColorStop(0, 'rgba(255,160,40,.7)'); gl.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = gl; g.beginPath(); g.arc(0, 0, 26, 0, TAU); g.fill(); g.restore();
    if (e.vy > 0) for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(255,${140 + i * 30},40,${0.6 - i * 0.18})`; g.beginPath(); g.arc(e.x + Math.sin(t * 20 + i) * 3, e.y - 12 - i * 9, 6 - i * 1.5, 0, TAU); g.fill(); }
  }
  if (e.k === 'ghost') { g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(e.x, e.y, 4, e.x, e.y, 32); gl.addColorStop(0, 'rgba(140,255,220,.35)'); gl.addColorStop(1, 'rgba(80,200,255,0)'); g.fillStyle = gl; g.beginPath(); g.arc(e.x, e.y, 32, 0, TAU); g.fill(); g.restore(); }
  _hmDrawEnt0(g, e, w, t);
  // Glanzpunkt auf Läufern
  if (!e.dead && e.k === 'walk' && w !== 1) { g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(e.x + 3, e.y - 24, 2.4, 3.6, 0.3, 0, TAU); g.fill(); }
};
/* Münzen: Drachmen mit Prägung und Funkeln */
function hmCoin(g, x, y, t, flat) {
  const sq = flat ? 1 : Math.cos(t * 3 + x * 0.05), w = Math.abs(sq) * 0.85 + 0.15;
  g.save(); g.translate(x, y); g.scale(w, 1);
  g.fillStyle = '#8a5a10'; g.beginPath(); g.arc(0.8, 0.8, 9, 0, TAU); g.fill();
  g.fillStyle = hmLin(g, -8, -8, 8, 8, sq > 0 ? ['#fff2a0', '#ffc830', '#d08a10'] : ['#e0a020', '#c07a10', '#a06008']); g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); g.lineWidth = 1.4; g.strokeStyle = HO; g.stroke();
  g.strokeStyle = sq > 0 ? 'rgba(160,100,10,.8)' : 'rgba(255,220,120,.5)'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, 6, 0, TAU); g.stroke();
  if (sq > 0) { g.fillStyle = '#b07010'; g.beginPath(); g.moveTo(0, -3.6); g.lineTo(3, 2.6); g.lineTo(-3, 2.6); g.closePath(); g.fill(); }
  g.restore();
  const sp = (t * 0.8 + x * 0.013) % 3; if (sp < 0.35) { const k = Math.sin(sp / 0.35 * Math.PI); g.save(); g.translate(x + 4, y - 5); g.fillStyle = `rgba(255,255,255,${k})`; g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.lineTo(Math.cos(a) * 5 * k, Math.sin(a) * 5 * k); g.lineTo(Math.cos(a + 0.78) * 1.2, Math.sin(a + 0.78) * 1.2); } g.closePath(); g.fill(); g.restore(); }
}

/* ---------- Staub & Landungen ---------- */
{
  const _u = hmUpdate;
  hmUpdate = function (dt) {
    const S = HM.S, p0 = S && S.p, wasG = p0 && p0.ground, vy0 = p0 ? p0.vy : 0;
    _u.apply(this, arguments);
    if (!S || !S.p || S.phase !== 'play' || S.paused) return;
    const p = S.p;
    S.dust = (S.dust || []).filter(d => (d.t += dt) < d.life);
    for (const d of S.dust) { d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= 0.92; d.vy *= 0.92; }
    if (p.ground && Math.abs(p.vx) > 170 && (S.dustT = (S.dustT || 0) - dt) <= 0) { S.dustT = 0.07; S.dust.push({ x: p.x - p.face * 6, y: p.y - 2, vx: -p.face * rand(20, 60), vy: -rand(10, 30), r: rand(3, 5), t: 0, life: 0.45 }); }
    if (!wasG && p.ground && vy0 > 400) for (let i = 0; i < 8; i++) S.dust.push({ x: p.x + rand(-6, 6), y: p.y - 2, vx: (i % 2 ? 1 : -1) * rand(40, 120), vy: -rand(10, 40), r: rand(3, 6), t: 0, life: 0.5 });
    if (wasG && !p.ground && p.vy < -300) for (let i = 0; i < 4; i++) S.dust.push({ x: p.x + rand(-5, 5), y: p.y - 1, vx: rand(-40, 40), vy: rand(-10, 10), r: rand(2.5, 4), t: 0, life: 0.35 });
  };
}

/* ---------- Ziel-Tor: Grauhall-Portal ---------- */
function hmGoal(g, S) {
  const gx = S.L.goalX, gy = (HM_ROWS - 2) * HM_T, t = S.t;
  g.save(); g.translate(gx, gy);
  g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(0, -80, 10, 0, -80, 110); gl.addColorStop(0, `rgba(255,230,150,${0.45 + Math.sin(t * 3) * 0.1})`); gl.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = gl; g.fillRect(-110, -200, 220, 200); g.restore();
  // Portal-Licht
  g.fillStyle = hmLin(g, 0, -150, 0, 0, ['rgba(255,250,220,.9)', 'rgba(255,220,140,.55)', 'rgba(255,200,100,.25)']); g.fillRect(-30, -148, 60, 148);
  for (let i = 0; i < 6; i++) { const ph = (t * 0.6 + i / 6) % 1; g.fillStyle = `rgba(255,255,255,${(1 - ph) * 0.8})`; g.beginPath(); g.arc(-22 + (i * 9) % 44, -ph * 140, 1.6, 0, TAU); g.fill(); }
  // Säulen
  for (const s of [-1, 1]) { const x = s * 42;
    g.fillStyle = hmLin(g, x - 9, 0, x + 9, 0, ['#c8c0b0', '#fbf8f0', '#d8d0c0']); g.fillRect(x - 9, -146, 18, 146); g.lineWidth = 1.6; g.strokeStyle = HO; g.strokeRect(x - 9, -146, 18, 146);
    g.strokeStyle = 'rgba(150,140,120,.6)'; g.lineWidth = 1; for (const dx of [-4, 0, 4]) { g.beginPath(); g.moveTo(x + dx, -140); g.lineTo(x + dx, -6); g.stroke(); }
    g.fillStyle = '#e8e0d0'; g.fillRect(x - 12, -152, 24, 7); g.strokeRect(x - 12, -152, 24, 7); g.fillRect(x - 12, -6, 24, 6); g.strokeRect(x - 12, -6, 24, 6); }
  // Giebel
  g.beginPath(); g.moveTo(-62, -152); g.lineTo(0, -186); g.lineTo(62, -152); g.closePath(); g.fillStyle = hmLin(g, 0, -186, 0, -152, ['#fbf8f0', '#d8d0c0']); g.fill(); g.lineWidth = 1.8; g.strokeStyle = HO; g.stroke();
  g.fillStyle = '#e8b830'; g.fillRect(-58, -160, 116, 8); g.strokeRect(-58, -160, 116, 8);
  g.font = `800 10px ${HF}`; g.textAlign = 'center'; g.fillStyle = '#6a4210'; g.fillText('GRAUHALL', 0, -153);
  // Flügelstab auf der Spitze
  g.save(); g.translate(0, -200 + Math.sin(t * 2.4) * 3); g.fillStyle = '#e8b830'; g.fillRect(-2, 0, 4, 18); g.strokeStyle = HO; g.lineWidth = 1; g.strokeRect(-2, 0, 4, 18);
  for (const s of [-1, 1]) { g.save(); g.scale(s, 1); g.rotate(Math.sin(t * 5) * 0.15); g.beginPath(); g.moveTo(2, 4); g.quadraticCurveTo(12, -6, 20, -3); g.quadraticCurveTo(14, 2, 18, 5); g.quadraticCurveTo(10, 8, 2, 8); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.stroke(); g.restore(); }
  g.beginPath(); g.arc(0, 0, 4.4, 0, TAU); g.fillStyle = '#ffe070'; g.fill(); g.stroke(); g.restore();
  g.restore();
}
function hmFlag(g, C, t) {
  g.fillStyle = hmLin(g, C.x - 2, 0, C.x + 2, 0, ['#8a6a4a', '#c8a070']); g.fillRect(C.x - 2, C.y - 84, 4, 84); g.lineWidth = 1; g.strokeStyle = HO; g.strokeRect(C.x - 2, C.y - 84, 4, 84);
  g.fillStyle = '#e8b830'; g.beginPath(); g.arc(C.x, C.y - 86, 3.4, 0, TAU); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(C.x + 2, C.y - 82); for (let i = 0; i <= 6; i++) g.lineTo(C.x + 2 + i * 5, C.y - 82 + Math.sin(t * 6 + i * 0.8) * 2.4 * (i / 6)); for (let i = 6; i >= 0; i--) g.lineTo(C.x + 2 + i * 5, C.y - 62 + Math.sin(t * 6 + i * 0.8) * 2.4 * (i / 6));
  g.closePath(); g.fillStyle = C.on ? '#3ab0e8' : '#b8b0a8'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = HO; g.stroke();
  if (C.on) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(C.x + 12, C.y - 72); g.quadraticCurveTo(C.x + 18, C.y - 80, C.x + 24, C.y - 76); g.quadraticCurveTo(C.x + 18, C.y - 72, C.x + 12, C.y - 72); g.fill(); }
}

/* ---------- Steuerknöpfe & HUD ---------- */
function hmIcon(g, k) {
  g.fillStyle = '#fff3dc'; g.strokeStyle = HO; g.lineWidth = 3; g.lineJoin = 'round';
  if (k === 'l' || k === 'r') { g.save(); if (k === 'l') g.scale(-1, 1); g.beginPath(); g.moveTo(-12, -18); g.lineTo(16, 0); g.lineTo(-12, 18); g.quadraticCurveTo(-6, 0, -12, -18); g.closePath(); g.stroke(); g.fill(); g.restore(); }
  else if (k === 'j') { g.beginPath(); g.moveTo(0, -24); g.lineTo(16, -2); g.lineTo(6, -2); g.lineTo(6, 18); g.lineTo(-6, 18); g.lineTo(-6, -2); g.lineTo(-16, -2); g.closePath(); g.stroke(); g.fill();
    for (const s of [-1, 1]) { g.save(); g.translate(s * 8, 8); g.scale(s, 1); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(10, -10, 20, -8); g.quadraticCurveTo(14, -3, 18, 0); g.quadraticCurveTo(10, 4, 0, 4); g.closePath(); g.fillStyle = '#dfe8f4'; g.lineWidth = 2; g.stroke(); g.fill(); g.restore(); } }
  else { g.beginPath(); g.moveTo(4, -20); g.lineTo(-10, 3); g.lineTo(0, 3); g.lineTo(-5, 20); g.lineTo(11, -4); g.lineTo(1, -4); g.closePath(); g.fillStyle = '#ffe050'; g.stroke(); g.fill(); }
}
/* 7.5.4: Steuerleiste nur neu zeichnen, wenn sich ein Knopf ändert */
const HM_CTLC = new Map();
function hmDrawCtl(g, S) {
  const y0 = HM_GY + HM_ROWS * HM_T, K = HM.cv ? HM.cv.width / HM_VW : 1;
  const key = (hmIn('l') ? 1 : 0) + (hmIn('r') ? 2 : 0) + (hmIn('j') ? 4 : 0) + (S.p.bolt ? 8 : 0) + ':' + K.toFixed(3);
  if (HM.noCtl) return hmDrawCtlRaw(g, S);
  let c = HM_CTLC.get(key);
  if (!c) {
    if (HM_CTLC.size > 24) HM_CTLC.clear();
    c = document.createElement('canvas'); c.width = Math.ceil(HM_VW * K); c.height = Math.ceil((HM_VH - y0) * K);
    const x = c.getContext('2d'); x.scale(c.width / HM_VW, c.height / (HM_VH - y0)); x.translate(0, -y0);
    hmDrawCtlRaw(x, S); HM_CTLC.set(key, c);
  }
  g.drawImage(c, 0, y0, HM_VW, HM_VH - y0);
}
function hmDrawCtlRaw(g, S) {
  const y0 = HM_GY + HM_ROWS * HM_T;
  g.fillStyle = hmLin(g, 0, y0, 0, HM_VH, ['#3a2416', '#21140c', '#140a06']); g.fillRect(0, y0, HM_VW, HM_VH - y0);
  g.globalAlpha = 0.12; g.strokeStyle = '#000'; g.lineWidth = 2; for (let y = y0 + 24; y < HM_VH; y += 28) { g.beginPath(); g.moveTo(0, y); g.lineTo(HM_VW, y); g.stroke(); } g.globalAlpha = 1;
  g.fillStyle = hmLin(g, 0, y0, 0, y0 + 8, ['#ffe08a', '#a8701c']); g.fillRect(0, y0, HM_VW, 5); g.fillStyle = HO; g.fillRect(0, y0 + 5, HM_VW, 2);
  const btn = (B, k, on, col) => { g.save(); g.translate(B.x, B.y + (on ? 3 : 0));
    g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(0, on ? 2 : 6, B.r, 0, TAU); g.fill();
    g.fillStyle = hmLin(g, 0, -B.r, 0, B.r, ['#ffe08a', '#c8901e', '#7a4a10']); g.beginPath(); g.arc(0, 0, B.r, 0, TAU); g.fill(); g.lineWidth = 2.4; g.strokeStyle = HO; g.stroke();
    g.fillStyle = on ? hmLin(g, 0, -B.r, 0, B.r, [col[0], col[1]]) : hmLin(g, 0, -B.r, 0, B.r, ['#5a3a22', '#2a1a0e']); g.beginPath(); g.arc(0, 0, B.r - 7, 0, TAU); g.fill(); g.lineWidth = 1.6; g.strokeStyle = 'rgba(0,0,0,.6)'; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.ellipse(0, -B.r * 0.42, B.r * 0.6, B.r * 0.26, 0, 0, TAU); g.fill();
    g.scale(B.r / 56, B.r / 56); hmIcon(g, k); g.restore(); };
  btn(HM_BTN.l, 'l', hmIn('l'), ['#c8901e', '#7a5010']); btn(HM_BTN.r, 'r', hmIn('r'), ['#c8901e', '#7a5010']); btn(HM_BTN.j, 'j', hmIn('j'), ['#5ac85a', '#2a7a2a']);
  if (S.p.bolt) btn(HM_BTN.b, 'b', false, ['#ffe050', '#c8a010']);
  g.font = `700 15px ${HF}`; g.textAlign = 'center'; g.fillStyle = 'rgba(255,224,170,.55)'; g.fillText('laufen', 145, 908); g.fillText('springen · halten = höher', HM_BTN.j.x - 30, 930);
}
function hmHud(g, S) {
  const p = S.p;
  g.fillStyle = hmLin(g, 0, 0, 0, HM_GY, ['#3a2416', '#1e120a']); g.fillRect(0, 0, HM_VW, HM_GY);
  g.fillStyle = hmLin(g, 0, HM_GY - 6, 0, HM_GY, ['#ffe08a', '#a8701c']); g.fillRect(0, HM_GY - 5, HM_VW, 5); g.fillStyle = HO; g.fillRect(0, HM_GY, HM_VW, 2);
  g.textAlign = 'left'; g.font = `900 21px ${HFG}`; g.lineWidth = 4; g.strokeStyle = HO; const ttl = `${HM_WORLDS[S.w].name} · ${S.l + 1}`; g.strokeText(ttl, 14, 30); g.fillStyle = '#ffe0a0'; g.fillText(ttl, 14, 30);
  hmCoin(g, 24, 62, 0, true); g.font = `800 19px ${HF}`; g.strokeText(String(S.coins), 40, 69); g.fillStyle = '#ffd34d'; g.fillText(String(S.coins), 40, 69);
  g.font = `700 17px ${HF}`; g.fillStyle = '#fff3dc'; g.strokeText(`${S.time.toFixed(0)} s`, 96, 69); g.fillText(`${S.time.toFixed(0)} s`, 96, 69);
  for (let i = 0; i < 3; i++) { g.save(); g.translate(176 + i * 30, 56); g.scale(0.9, 0.9); hmDrawScroll(g, 0, 0, 0, !S.got[i]); g.restore(); }
  const pw = []; if (p.laurel) pw.push('laurel'); if (p.wings) pw.push('wings'); if (p.bolt) pw.push('bolt'); if (p.nectar > 0) pw.push('nectar');
  pw.forEach((k, i) => { g.save(); g.translate(290 + i * 36, 52); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(0, 0, 16, 0, TAU); g.fill(); g.scale(0.8, 0.8); hmDrawPow(g, k, 0, 0, S.t); g.restore(); });
  g.save(); g.translate(HM_VW - 42, 46); g.fillStyle = hmLin(g, 0, -24, 0, 24, ['#ffe08a', '#a8701c']); g.beginPath(); g.arc(0, 0, 24, 0, TAU); g.fill(); g.lineWidth = 2; g.strokeStyle = HO; g.stroke();
  g.fillStyle = '#3a2416'; g.beginPath(); g.arc(0, 0, 18, 0, TAU); g.fill(); g.fillStyle = '#fff3dc'; g.fillRect(-8, -9, 5.4, 18); g.fillRect(2.6, -9, 5.4, 18); g.restore();
}
function hmPanel(g, x, y, w, h) {
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + 4, y + 6, w, h);
  g.fillStyle = hmLin(g, 0, y, 0, y + h, ['#4a2e1a', '#2a180c']); g.fillRect(x, y, w, h);
  g.lineWidth = 4; g.strokeStyle = '#c8901e'; g.strokeRect(x + 2, y + 2, w - 4, h - 4); g.lineWidth = 1.6; g.strokeStyle = HO; g.strokeRect(x, y, w, h); g.strokeStyle = 'rgba(255,230,160,.35)'; g.strokeRect(x + 7, y + 7, w - 14, h - 14);
  g.fillStyle = '#e8b830'; for (const [cx, cy] of [[x + 12, y + 12], [x + w - 12, y + 12], [x + 12, y + h - 12], [x + w - 12, y + h - 12]]) { g.beginPath(); g.arc(cx, cy, 3, 0, TAU); g.fill(); }
}

/* ---------- Gesamtbild ---------- */
hmDraw = function () {
  const S = HM.S; if (!S) return; const L = S.L, p = S.p, cv = HM.cv;
  // gestochen scharf: Zeichenfläche an echte Pixel anpassen
  if (!HM.rcW || (HM.rcN = (HM.rcN || 0) + 1) % 30 === 0) HM.rcW = cv.getBoundingClientRect().width;
  const dpr = Math.min(HM.rs || 2.5, window.devicePixelRatio || 1), want = Math.max(Math.round(540 * Math.min(1, HM.rs || 1)), Math.round(HM.rcW * dpr));
  if (cv.width !== want) { cv.width = want; cv.height = Math.round(want * HM_VH / HM_VW); }
  const g = HM.g, K = cv.width / HM_VW;
  { const bgs = Math.round(K * HM_Z * 1000) / 1000; if (bgs !== HM_BGS) { HM_BGS = bgs; for (const q in HM_BG) delete HM_BG[q]; for (const q in HM_SKY) delete HM_SKY[q]; } }
  g.setTransform(K, 0, 0, K, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.fillStyle = '#140a06'; g.fillRect(0, 0, HM_VW, HM_VH);
  g.save(); g.translate(0, HM_GY); g.beginPath(); g.rect(0, 0, HM_VW, HM_ROWS * HM_T); g.clip();
  if (S.shake > 0) { const k = S.shake * 10; g.translate(rand(-k, k), rand(-k, k)); }
  g.scale(HM_Z, HM_Z); const cy = Math.round((S.camY || 0) * 2) / 2, cx = Math.round(S.cam * 2) / 2;
  g.save(); g.translate(0, -cy); hmBg(g, S); g.restore();
  g.save(); g.translate(-cx, -cy);
  hmDrawTiles(g, S);
  for (const C of L.check) hmFlag(g, C, S.t);
  if (L.goalX) hmGoal(g, S);
  for (const c of L.coins) if (!c.got && c.x > S.cam - 30 && c.x < S.cam + HM_VWW + 30) hmCoin(g, c.x, c.y, S.t);
  for (const s of L.scrolls) if (s.x > S.cam - 30 && s.x < S.cam + HM_VWW + 30) hmDrawScroll(g, s.x, s.y, S.t, s.got);
  for (const q of S.pows) hmDrawPow(g, q.k, q.x, q.y, S.t);
  for (const e of L.ents) if (e.x > S.cam - 80 && e.x < S.cam + HM_VWW + 80) hmDrawEnt(g, e, S.w, S.t);
  if (L.boss) { const B = L.boss; if (!B.dead && !B.fly) { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(B.x, B.y + 1, 46, 6, 0, 0, TAU); g.fill(); } hmDrawBoss(g, B, S.w, S.t); }
  for (const b of S.bolts) { g.save(); g.translate(b.x, b.y); g.rotate(b.t * 14); g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(0, 0, 2, 0, 0, 18); gl.addColorStop(0, 'rgba(255,250,180,.9)'); gl.addColorStop(1, 'rgba(255,220,60,0)'); g.fillStyle = gl; g.beginPath(); g.arc(0, 0, 18, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; hmDrawPow(g, 'bolt', 0, 0, 0); g.restore(); }
  for (const d of S.dust || []) { const a = 1 - d.t / d.life; g.fillStyle = S.w === 2 ? `rgba(120,90,90,${a * 0.6})` : S.w === 1 ? `rgba(255,255,255,${a * 0.8})` : `rgba(230,210,170,${a * 0.7})`; g.beginPath(); g.arc(d.x, d.y, d.r * (1.4 - a * 0.4), 0, TAU); g.fill(); }
  if (save.petOn && typeof petDrawAt === 'function' && PETS[save.petOn]) try { petDrawAt(g, save.petOn, S.pet.x, S.pet.y, 1.1, S.pet.face, S.t, true); } catch (e) { }
  if (!(p.inv > 0 && !p.dead && Math.floor(S.t * 16) % 2)) {
    g.save(); g.translate(p.x, p.y); if (p.dead) { g.translate(0, -20); g.rotate(p.dead * 6); g.translate(0, 20); }
    if (p.nectar > 0) { g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(0, -22, 4, 0, -22, 34); gl.addColorStop(0, `hsla(${(S.t * 400) % 360},90%,70%,.6)`); gl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.beginPath(); g.arc(0, -22, 34, 0, TAU); g.fill(); g.restore(); }
    const stx = p.ground ? 1 : 0.95, sty = p.ground ? 1 : 1.06; g.scale(stx, sty);
    hmDrawHermes(g, p.face, S.t, { run: p.ground ? Math.min(1, Math.abs(p.vx) / HM_RUN) : 0, air: !p.ground, laurel: p.laurel, wings: p.wings, bolt: p.bolt, throwT: p.throwT });
    g.restore();
  }
  for (const f of S.fx) {
    const a = Math.max(0, 1 - f.t / 0.9);
    if (f.k === 'coin') hmCoin(g, f.x, f.y, f.t * 6);
    else if (f.k === 'brick') { g.save(); g.translate(f.x, f.y); g.rotate(f.t * 8); g.fillStyle = HM_ART[S.w].brick[0]; g.fillRect(-6, -5, 12, 10); g.lineWidth = 1.2; g.strokeStyle = HO; g.strokeRect(-6, -5, 12, 10); g.restore(); }
    else if (f.k === 'feather') { g.save(); g.globalAlpha = a; g.translate(f.x, f.y); g.rotate(f.t * 6); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, 6, 2.2, 0, 0, TAU); g.fill(); g.strokeStyle = '#9ab'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-6, 0); g.lineTo(6, 0); g.stroke(); g.restore(); }
    else if (f.k === 'wave') { g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'lighter'; g.fillStyle = hmLin(g, 0, f.y - 26, 0, f.y, ['rgba(255,220,120,0)', 'rgba(255,200,80,.9)']); g.beginPath(); g.moveTo(f.x - 18, f.y); g.quadraticCurveTo(f.x, f.y - 34, f.x + 18, f.y); g.closePath(); g.fill(); g.restore(); }
    else { g.save(); g.globalAlpha = a; g.fillStyle = f.col; g.beginPath(); g.arc(f.x, f.y, 3, 0, TAU); g.fill(); g.restore(); }
  }
  for (const T of S.texts) { g.globalAlpha = Math.min(1, (1.2 - T.t) / 0.4); g.font = `900 ${T.big ? 21 : 16}px ${HF}`; g.textAlign = 'center'; g.lineWidth = 4.5; g.strokeStyle = HO; g.strokeText(T.txt, T.x, T.y); g.fillStyle = T.col; g.fillText(T.txt, T.x, T.y); g.globalAlpha = 1; }
  g.restore();
  // Vignette
  g.setTransform(K, 0, 0, K, 0, K * HM_GY);
  const vg = g.createRadialGradient(HM_VW / 2, HM_ROWS * HM_T * 0.5, HM_VW * 0.35, HM_VW / 2, HM_ROWS * HM_T * 0.5, HM_VW * 0.85); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, S.w === 2 ? 'rgba(0,0,0,.5)' : 'rgba(20,10,30,.28)'); g.fillStyle = vg; g.fillRect(0, 0, HM_VW, HM_ROWS * HM_T);
  // Boss-Leiste
  if (L.boss && L.boss.awake && !L.boss.dead) { const B = L.boss, x = 90, w = 360;
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x - 4, 12, w + 8, 30); g.fillStyle = '#3a0a0a'; g.fillRect(x, 16, w, 22);
    g.fillStyle = hmLin(g, 0, 16, 0, 38, ['#ff7a5a', '#d0281a', '#8a1008']); g.fillRect(x, 16, w * Math.max(0, B.hp / B.max), 22); g.lineWidth = 2; g.strokeStyle = '#e8b830'; g.strokeRect(x - 2, 14, w + 4, 26);
    g.font = `900 16px ${HFG}`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = HO; g.strokeText(HM_WORLDS[S.w].boss, HM_VW / 2, 33); g.fillStyle = '#fff3dc'; g.fillText(HM_WORLDS[S.w].boss, HM_VW / 2, 33); }
  g.restore();
  g.setTransform(K, 0, 0, K, 0, 0);
  hmHud(g, S); hmDrawCtl(g, S);
  if (S.phase === 'intro' || S.paused) {
    g.fillStyle = 'rgba(10,5,2,.45)'; g.fillRect(0, HM_GY, HM_VW, HM_ROWS * HM_T);
    hmPanel(g, 34, 196, HM_VW - 68, 310); g.textAlign = 'center';
    if (S.paused) { g.font = `900 34px ${HFG}`; g.fillStyle = '#ffd34d'; g.fillText('Pause', HM_VW / 2, 268); g.font = `700 19px ${HF}`; g.fillStyle = '#fff3dc'; g.fillText('Tippen zum Weiterspielen', HM_VW / 2, 318);
      g.fillStyle = hmLin(g, 0, 385, 0, 445, ['#e8584a', '#9a2018']); g.fillRect(HM_VW / 2 - 150, 385, 300, 60); g.lineWidth = 2; g.strokeStyle = HO; g.strokeRect(HM_VW / 2 - 150, 385, 300, 60); g.fillStyle = '#fff'; g.font = `800 22px ${HF}`; g.fillText('Level verlassen', HM_VW / 2, 423); }
    else { g.font = `900 30px ${HFG}`; g.fillStyle = '#ffd34d'; g.fillText(HM_WORLDS[S.w].name, HM_VW / 2, 250); g.font = `800 18px ${HF}`; g.fillStyle = '#e8c898'; g.fillText(`Level ${S.l + 1}${S.l === 3 ? ' · Boss: ' + HM_WORLDS[S.w].boss : ''}`, HM_VW / 2, 278);
      g.font = `600 18px ${HF}`; g.fillStyle = '#fff3dc';
      const lines = typeof hxIntroLines === 'function' && hxIntroLines(S) || (S.l === 3 ? ['Spring dem Stier auf den Rücken!', 'Weich seinem Ansturm aus –', S.w ? 'und spring über die Schockwellen.' : 'prallt er an die Wand, ist er benommen.'] : ['Bring den Brief zum Tor von Grauhall!', 'Finde die 3 Schriftrollen.', 'Stoß goldene Blöcke von unten an.']);
      lines.forEach((t, i) => g.fillText(t, HM_VW / 2, 330 + i * 30));
      g.font = `900 23px ${HF}`; g.fillStyle = `rgba(255,220,120,${0.7 + Math.sin(S.t * 4) * 0.3})`; g.fillText('Tippen zum Starten', HM_VW / 2, 478); }
  }
};
/* Vorschau im Menü ebenfalls schärfer und schöner */
hmPreview = function (c) {
  if (!c) return; const g = c.getContext('2d'), W_ = c.width, H_ = c.height, t = time;
  g.setTransform(1, 0, 0, 1, 0, 0); const sc = H_ / 220; g.scale(sc, sc); const w = W_ / sc;
  const fake = { w: 0, cam: t * 70, t, L: null };
  g.save(); g.translate(0, -356); hmBg(g, fake); g.restore();
  const off = (t * 70) % HM_T;
  for (let i = -1; i < w / HM_T + 1; i++) { const spr = hmGround(0, true, false, false, false, ((i + Math.floor(t * 70 / HM_T)) % 6 + 6) % 6); g.drawImage(spr, i * HM_T - off - spr.pad, 184 - spr.pad, HM_T + spr.pad * 2, HM_T + spr.pad * 2); }
  const bx = w * 0.62; g.drawImage(hmBlockSpr(0, 'gold'), bx - 10, 90 - 10, HM_T + 20, HM_T + 20);
  const jp = (t * 1.2) % 1, jy = 184 - Math.sin(jp * Math.PI) * 64;
  g.save(); g.translate(w * 0.38, jy); g.scale(1.5, 1.5); hmDrawHermes(g, 1, t, { run: 1, air: jp > 0.04 && jp < 0.96 }); g.restore();
  g.save(); g.translate(w * 0.82, 184); g.scale(1.3, 1.3); hmDrawEnt(g, { k: 'walk', x: 0, y: 0, face: -1 }, 0, t); g.restore();
  hmCoin(g, w * 0.2, 120 + Math.sin(t * 3) * 4, t); hmCoin(g, w * 0.26, 110 + Math.sin(t * 3 + 1) * 4, t + 0.3);
  hmDrawScroll(g, w * 0.9, 70 + Math.sin(t * 2) * 6, t, false);
};
