'use strict';
/* ================= v4.7: Boss-Tab – rotierende Bosse =================
   Erster Boss: Max der Bananen-Brecher mit seinem Begleiter Manu der Mücke.
   Phase 1: Max (schlank & muskulös) packt und quetscht, Manu sitzt auf der Schulter und wirft Farbkleckse.
   Phase 2: Max verwandelt sich in MEGA-MAX, Manu löst sich, setzt die Maske auf und schießt schnelle Kleckse.
   Niederlage: Max zerrt den Zwerg in seine dunkle Kammer. Sieg: Farbklecks-Pistole, Riesenbanane, Skins & Gold. */
const BX_PAINT = ['#ff4fa3', '#36d1ff', '#9be13a', '#ffb02a', '#b06bff'];
const BX_BOSSES = {
  max: { id: 'max', name: 'Max der Bananen-Brecher', short: 'Max', p2: 'MEGA-MAX', buddy: 'Manu die Mücke', col: '#ffd83a', dark: '#3a2a08',
    desc: 'Ein Kraftpaket mit Bananenkopf. Er packt dich, quetscht dich – und Manu sorgt für Farbe.' },
};
const BX_POOL = ['max']; // weitere Bosse kommen hier dazu – es rotiert täglich zufällig
const BX_TRACK = [ // Meilensteine (Siege insgesamt)
  { n: 1, k: 'weapon', id: 'farbpistole', name: 'Farbklecks-Pistole' },
  { n: 2, k: 'weapon', id: 'riesenbanane', name: 'Riesenbanane' },
  { n: 3, k: 'cosm', id: 'manubegleiter', name: 'Manu-Begleiter' },
  { n: 5, k: 'cosm', id: 'bananenkostuem', name: 'Bananen-Kostüm' },
  { n: 8, k: 'cosm', id: 'farbspritzer', name: 'Farbspritzer-Aura' },
];

/* ---------- Zustand ---------- */
function bxState() {
  if (!save.bx || typeof save.bx !== 'object') save.bx = { wins: 0, losses: 0, fights: 0, best: 0, day: '', dayWin: false, kerker: 0 };
  const S = save.bx, k = dayKey();
  if (S.day !== k) { S.day = k; S.dayWin = false; }
  return S;
}
function bxCurId() { const k = dayKey(); let s = 0; for (const ch of k) s = (s * 31 + ch.charCodeAt(0)) >>> 0; const r = mulberry32(s ^ 0x2b7e1516)(); return BX_POOL[Math.floor(r * BX_POOL.length)] || 'max'; }
function bxLevel() { return 1 + Math.min(40, bxState().wins); }
function bxReward(L, first) {
  const gs = typeof goldScale === 'function' ? goldScale() : 1, f = first ? 1 : 0.35;
  return { gold: Math.round((900 + L * 220) * gs * f), gems: Math.round((60 + L * 6) * f), runes: first ? 3 : 1, parts: Math.round((40 + L * 3) * f), coins: first ? 2 : 0, chest: first ? 3 : -1 };
}
function bxNextIn() { const d = new Date(), n = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); const m = Math.max(0, Math.round((n - d) / 60000)); return m >= 60 ? `${Math.floor(m / 60)} Std. ${m % 60} Min.` : `${m} Min.`; }
const bxMix = (a, b, k) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); const c = s => Math.round(((A >> s) & 255) * (1 - k) + ((B >> s) & 255) * k); return `rgb(${c(16)},${c(8)},${c(0)})`; };
const bxEase = k => k < 0 ? 0 : k > 1 ? 1 : 1 - Math.pow(1 - k, 3);

/* ================= Zeichnungen ================= */
function bxSplat(g, x, y, r, col, seed, a = 1) {
  const rng = mulberry32((seed * 9973) | 0);
  g.save(); g.globalAlpha *= a; g.fillStyle = col;
  g.beginPath(); for (let i = 0; i < 14; i++) { const an = i * TAU / 14, q = r * (0.78 + rng() * 0.32); g.lineTo(x + Math.cos(an) * q, y + Math.sin(an) * q * 0.62); } g.closePath(); g.fill();
  for (let i = 0; i < 6; i++) { const an = rng() * TAU, d = r * (1.05 + rng() * 0.55), s = r * (0.1 + rng() * 0.16); g.beginPath(); g.ellipse(x + Math.cos(an) * d, y + Math.sin(an) * d * 0.62, s, s * 0.7, 0, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.18, r * 0.28, r * 0.12, -0.3, 0, TAU); g.fill();
  g.restore();
}
function bxBanana(g, len, w, ripe = 0) { // gebogene Banane, Mitte im Ursprung, zeigt nach rechts
  g.beginPath(); g.moveTo(-len / 2, 0); g.quadraticCurveTo(0, w * 1.6, len / 2, -w * 0.2); g.quadraticCurveTo(0, w * 0.15, -len / 2, 0); g.closePath();
  const gr = g.createLinearGradient(0, -w, 0, w * 1.3); gr.addColorStop(0, '#fff28a'); gr.addColorStop(0.5, ripe ? '#f0b830' : '#ffd83a'); gr.addColorStop(1, '#c8901a');
  g.lineWidth = Math.max(1, w * 0.35); g.fillStyle = gr; g.strokeStyle = OL; g.fill(); g.stroke();
  g.strokeStyle = 'rgba(150,100,20,.45)'; g.lineWidth = Math.max(0.6, w * 0.16); g.beginPath(); g.moveTo(-len * 0.4, w * 0.15); g.quadraticCurveTo(0, w * 0.95, len * 0.4, -w * 0.05); g.stroke();
  g.fillStyle = '#4a3014'; g.beginPath(); g.arc(len / 2, -w * 0.2, w * 0.28, 0, TAU); g.fill();
  g.strokeStyle = '#5a4a1a'; g.lineWidth = w * 0.45; g.beginPath(); g.moveTo(-len / 2, 0); g.lineTo(-len / 2 - w * 0.7, -w * 0.4); g.stroke();
}
function bxPeel(g, x, y, s, rot) {
  g.save(); g.translate(x, y); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(0, 3 * s, 15 * s, 5 * s, 0, 0, TAU); g.fill();
  g.rotate(rot); g.scale(s, s * 0.7);
  for (let i = 0; i < 4; i++) {
    g.save(); g.rotate(i * TAU / 4 + 0.4); g.beginPath(); g.moveTo(-3, 0); g.quadraticCurveTo(-6, -9, -1, -16); g.quadraticCurveTo(3, -10, 3, 0); g.closePath();
    g.lineWidth = 1.4; g.fillStyle = i % 2 ? '#ffd83a' : '#f4c42a'; g.strokeStyle = OL; g.fill(); g.stroke();
    g.fillStyle = '#fff4c8'; g.beginPath(); g.moveTo(-1.5, -2); g.quadraticCurveTo(-3, -8, -0.8, -12); g.quadraticCurveTo(0.8, -8, 1.2, -2); g.fill();
    g.fillStyle = '#5a3a14'; g.beginPath(); g.arc(-1, -15, 1.4, 0, TAU); g.fill(); g.restore();
  }
  g.beginPath(); g.arc(0, 0, 3.4, 0, TAU); g.lineWidth = 1.2; g.fillStyle = '#6a4a1a'; g.strokeStyle = OL; g.fill(); g.stroke();
  g.restore();
}
/* Manu die Mücke – Mitte im Ursprung, schaut nach rechts (face = -1 spiegelt).
   Schwarze Beanie, dunkler Pulli; in Phase 2 die beige Pappmaché-Schnabelmaske. */
function drawManuFig(g, s) {
  const t = s.t || 0, f = s.face || 1, ko = !!s.ko, fl = !!s.fl, mask = !!s.mask;
  g.save(); g.scale(f, 1); if (ko) g.rotate(Math.PI * 0.85);
  const body = fl ? '#ffffff' : '#7a6450', body2 = fl ? '#eeeeee' : '#4a3a2c', band = '#b8a07e';
  // Flügel (summen)
  const wa = ko ? 0.1 : Math.sin(t * 70) * 0.45;
  for (const i of [1, 0]) {
    g.save(); g.translate(-3, -7); g.rotate(-0.75 - i * 0.45 + (i ? wa : -wa) * 0.6);
    g.beginPath(); g.ellipse(0, -10, 4.6, 11.5, 0, 0, TAU); g.fillStyle = 'rgba(225,242,255,.5)'; g.fill(); g.lineWidth = 0.9; g.strokeStyle = 'rgba(110,140,170,.85)'; g.stroke();
    g.strokeStyle = 'rgba(120,150,180,.5)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(0, -1); g.lineTo(0, -19); g.moveTo(0, -8); g.lineTo(-3, -14); g.moveTo(0, -11); g.lineTo(3, -16); g.stroke(); g.restore();
  }
  // Beine
  g.strokeStyle = OL; g.lineWidth = 1.1;
  for (let i = 0; i < 3; i++) { const sw = Math.sin(t * 6 + i) * 1.5; g.beginPath(); g.moveTo(-2 + i * 3, 3); g.quadraticCurveTo(-5 + i * 4, 9, -7 + i * 5 + sw, 14); g.stroke(); }
  // Hinterleib (gestreift)
  g.save(); g.translate(-10, 4); g.rotate(0.5);
  g.beginPath(); g.ellipse(0, 0, 10, 5.8, 0, 0, TAU); const ga = g.createLinearGradient(0, -6, 0, 6); ga.addColorStop(0, body); ga.addColorStop(1, body2); g.fillStyle = ga; g.fill(); g.lineWidth = 1.3; g.strokeStyle = OL; g.stroke();
  g.save(); g.clip(); g.fillStyle = band; for (const x of [-5, 0, 5]) g.fillRect(x - 1, -7, 2, 14); g.restore();
  g.beginPath(); g.ellipse(0, 0, 10, 5.8, 0, 0, TAU); g.stroke(); g.restore();
  // Brust im dunklen Pulli (mit kleiner Katze)
  g.beginPath(); g.arc(-1, 0.5, 6.4, 0, TAU); g.fillStyle = fl ? '#fff' : lgrad(g, '#4a4c3e', '#26281e', -6, 7); g.fill(); g.lineWidth = 1.3; g.strokeStyle = OL; g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 0.8; g.beginPath(); g.arc(2.5, -2.5, 3.4, 2.2, 3.9); g.stroke();
  g.fillStyle = '#111'; g.beginPath(); g.arc(-1.5, 2.5, 1.5, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-2.9, 1.6); g.lineTo(-2.6, 0); g.lineTo(-1.9, 1.2); g.moveTo(-1.1, 1.2); g.lineTo(-0.4, 0); g.lineTo(-0.1, 1.6); g.fill();
  g.fillStyle = '#ffd84a'; g.fillRect(-2.3, 2.2, 0.6, 0.6); g.fillRect(-1.1, 2.2, 0.6, 0.6);
  // Kopf
  g.beginPath(); g.arc(6, -4, 6.8, 0, TAU); const gh = g.createRadialGradient(4, -7, 1, 6, -4, 7); gh.addColorStop(0, fl ? '#fff' : '#9a8266'); gh.addColorStop(1, body); g.fillStyle = gh; g.fill(); g.lineWidth = 1.3; g.strokeStyle = OL; g.stroke();
  const eye = (x, y, rx, ry) => {
    g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 1; g.strokeStyle = OL; g.stroke();
    if (ko) { g.lineWidth = 1; g.beginPath(); g.moveTo(x - 1.4, y - 1.4); g.lineTo(x + 1.4, y + 1.4); g.moveTo(x + 1.4, y - 1.4); g.lineTo(x - 1.4, y + 1.4); g.stroke(); return; }
    g.fillStyle = '#1a1210'; g.beginPath(); g.arc(x + rx * 0.3, y + 0.3, rx * 0.55, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + rx * 0.15, y - ry * 0.3, rx * 0.22, 0, TAU); g.fill();
  };
  if (mask) { // beige Pappmaché-Maske mit langem, nach unten gebogenem Schnabel
    const mk = fl ? '#fff' : '#d9b98c', mk2 = fl ? '#eee' : '#a8875a';
    g.beginPath(); g.moveTo(0.4, -9.6); g.quadraticCurveTo(6, -12.2, 12.6, -9.4); g.quadraticCurveTo(14.2, -6, 13.2, -3.4);
    g.quadraticCurveTo(19, -1.5, 24, 5.5); g.quadraticCurveTo(21.5, 5.2, 18, 2.6); g.quadraticCurveTo(13, 0.8, 9, 0.4); g.quadraticCurveTo(3, 0.6, 0.2, -2.6); g.closePath();
    g.fillStyle = lgrad(g, mk, mk2, -11, 6); g.fill(); g.lineWidth = 1.2; g.strokeStyle = OL; g.stroke();
    g.strokeStyle = 'rgba(120,90,50,.45)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(9, -3); g.quadraticCurveTo(15, -1, 21, 4); g.moveTo(3, -2); g.lineTo(5, -1); g.moveTo(11, -8); g.lineTo(12.5, -6); g.stroke();
    g.fillStyle = 'rgba(255,255,240,.35)'; g.beginPath(); g.ellipse(7, -9.6, 3.6, 0.9, 0, 0, TAU); g.fill();
    for (const [x, y, rx] of [[9.6, -6.2, 2.1], [4.4, -6.4, 1.6]]) { g.beginPath(); g.ellipse(x, y, rx + 0.8, 1.9, 0, 0, TAU); g.fillStyle = '#2a1a10'; g.fill(); if (!ko) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 0.5, y, 0.9, 0, TAU); g.fill(); } }
  } else {
    // Rüssel
    g.strokeStyle = OL; g.lineWidth = 2.6; g.beginPath(); g.moveTo(11, -2); g.quadraticCurveTo(16, 0, 22, 2.5); g.stroke();
    g.strokeStyle = '#a88a6a'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(11, -2); g.quadraticCurveTo(16, 0, 21.5, 2.3); g.stroke();
    eye(9, -5.4, 3, 3.5); eye(4.6, -6, 2.2, 2.9);
  }
  // schwarze Beanie mit Umschlag
  g.beginPath(); g.moveTo(-1.2, -8.2); g.quadraticCurveTo(-0.6, -17.5, 6.2, -17.4); g.quadraticCurveTo(13.4, -16.8, 13.4, -8.8); g.closePath();
  g.fillStyle = fl ? '#fff' : lgrad(g, '#3a3a42', '#141418', -18, -8); g.fill(); g.lineWidth = 1.2; g.strokeStyle = OL; g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 0.7; for (const x of [2, 5, 8, 11]) { g.beginPath(); g.moveTo(x, -9.5); g.lineTo(x - 0.3, -15.6); g.stroke(); }
  rr(g, -2.2, -11, 16.4, 4.4, 2); g.fillStyle = fl ? '#fff' : '#1e1e24'; g.fill(); g.lineWidth = 1; g.strokeStyle = OL; g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 0.6; for (let x = -0.8; x < 13.5; x += 1.5) { g.beginPath(); g.moveTo(x, -10.4); g.lineTo(x, -7.2); g.stroke(); }
  // Farbtopf (Phase 1)
  if (s.bucket) { g.save(); g.translate(2, 9); g.rotate(s.throwing ? -0.8 : 0.15); rr(g, -3.2, -3, 6.4, 6.4, 1); g.fillStyle = '#c8ccd2'; g.fill(); g.lineWidth = 1; g.strokeStyle = OL; g.stroke(); g.fillStyle = s.col || BX_PAINT[0]; g.fillRect(-3, -3, 6, 2); g.beginPath(); g.arc(1.5, -0.8, 1, 0, TAU); g.fill(); g.restore(); }
  g.restore();
}
/* Max – Füße im Ursprung. s: { t, m (0 = schlank … 1 = MEGA), pose, pk, face, fl, manu, col }
   Schwarzes T-Shirt, dunkle Shorts mit weißer Kordel, schwarze Sneaker, Uhr & Tattoo – und die Bananenmaske. */
function drawMaxFig(g, s) {
  const t = s.t || 0, m = s.m || 0, pose = s.pose || 'idle', pk = s.pk || 0, f = s.face || 1, fl = !!s.fl;
  const sk = fl ? '#ffffff' : bxMix('#f1c7a3', '#e9a27e', m), skD = fl ? '#e8e8e8' : bxMix('#c99472', '#b46a4a', m), skL = fl ? '#fff' : bxMix('#ffe0c6', '#ffc8a8', m);
  const walk = pose === 'walk' || pose === 'charge' ? Math.sin(t * (pose === 'charge' ? 16 : 9)) : 0;
  const bob = pose === 'walk' ? Math.abs(Math.cos(t * 9)) * 2.2 : pose === 'charge' ? Math.abs(Math.cos(t * 16)) * 3 : Math.sin(t * 2.2) * 1.1;
  const jit = pose === 'roar' ? Math.sin(t * 60) * 0.9 : 0;
  const hipY = -40, hipW = 11 + 4 * m, shY = -80 - 9 * m - bob, shW = 21 + 15 * m, waW = 13 + 6 * m;
  const tear = clamp((m - 0.15) / 0.45, 0, 1), TEE = fl ? '#f4f4f4' : '#232328', TEE2 = fl ? '#ddd' : '#0e0e12';
  g.save(); g.translate(jit, 0); g.lineJoin = 'round'; g.lineCap = 'round';
  const limb = (x1, y1, x2, y2, w, col) => { g.strokeStyle = OL; g.lineWidth = w + 3; ln(g, x1, y1, x2, y2); g.strokeStyle = col; g.lineWidth = w; ln(g, x1, y1, x2, y2); };
  // --- Beine & Sneaker ---
  for (const sd of [-1, 1]) {
    const lift = Math.max(0, walk * sd) * 6, fx = sd * (hipW * 0.85 + 2), fy = -7 - lift;
    limb(sd * hipW * 0.7, hipY + 6, fx, fy, 10 + 4 * m, sk);
    g.strokeStyle = skD; g.lineWidth = 2; g.globalAlpha = 0.5; ln(g, sd * hipW * 0.7 + sd * 3, hipY + 10, fx + sd * 3, fy - 4); g.globalAlpha = 1;
    g.save(); g.translate(fx + sd * 1.5, fy + 2);
    g.beginPath(); g.ellipse(0, 0, 8.5 + 2 * m, 5, 0, 0, TAU); g.fillStyle = fl ? '#fff' : '#1c1c22'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = OL; g.stroke();
    g.fillStyle = '#f2f2ee'; g.fillRect(-8.5 - 2 * m, 2, 17 + 4 * m, 2); // weiße Sohle
    g.strokeStyle = '#f2f2ee'; g.lineWidth = 0.9; for (const x of [-2, 0.5, 3]) ln(g, x - 1.2, -3, x + 1.2, -1.6); // Schnürsenkel
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-5 * sd, 0.5); g.quadraticCurveTo(0, -1.5, 5 * sd, 1); g.stroke();
    g.restore();
  }
  // Shorts (dunkelgrau) mit weißer Kordel
  g.beginPath(); g.moveTo(-waW - 1, hipY - 4); g.lineTo(waW + 1, hipY - 4); g.lineTo(hipW + 9 + 2 * m, hipY + 15); g.lineTo(2, hipY + 13); g.lineTo(0, hipY + 6); g.lineTo(-2, hipY + 13); g.lineTo(-hipW - 9 - 2 * m, hipY + 15); g.closePath();
  g.fillStyle = lgrad(g, '#4a4a52', '#26262c', hipY - 4, hipY + 15); g.fill(); g.lineWidth = 1.8; g.strokeStyle = OL; g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; ln(g, -waW + 2, hipY + 2, -hipW - 6, hipY + 13); ln(g, waW - 2, hipY + 2, hipW + 6, hipY + 13);
  g.strokeStyle = '#f4f4f0'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-1.5, hipY - 3); g.quadraticCurveTo(-3, hipY + 3, -1.8, hipY + 6); g.moveTo(1.5, hipY - 3); g.quadraticCurveTo(3, hipY + 3, 2.2, hipY + 5); g.stroke();
  // --- Arme ---
  const hands = bxHands(pose, pk, t, f, shW, shY, walk, m);
  const back = pose === 'lunge' || pose === 'squeeze' || pose === 'grab' || pose === 'throw';
  const arm = (sd, hx, hy, open) => {
    const sx = sd * (shW - 3), sy = shY + 6, mx = (sx + hx) / 2, my = (sy + hy) / 2, dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy) || 1;
    const bend = 7 + 4 * m, ex = mx + (-dy / L) * bend * sd * (dx * sd > 0 ? -1 : 1) + sd * 3, ey = my + Math.abs(dx / L) * 2 + 3;
    const ua = 11 + 8 * m, fa = 9 + 5 * m;
    limb(sx, sy, ex, ey, ua, sk); limb(ex, ey, hx, hy, fa, sk);
    // Bizeps
    g.save(); g.translate((sx + ex) / 2, (sy + ey) / 2); g.rotate(Math.atan2(ey - sy, ex - sx));
    g.beginPath(); g.ellipse(0, -1, ua * 0.62, ua * 0.58, 0, 0, TAU); g.fillStyle = sk; g.fill(); g.lineWidth = 1.5; g.strokeStyle = OL; g.stroke();
    g.fillStyle = skL; g.globalAlpha = 0.55; g.beginPath(); g.ellipse(-1, -ua * 0.25, ua * 0.32, ua * 0.18, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
    if (m > 0.45) { g.strokeStyle = 'rgba(150,60,60,.55)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-ua * 0.4, 0); g.quadraticCurveTo(-ua * 0.1, -ua * 0.35, ua * 0.2, -ua * 0.1); g.lineTo(ua * 0.4, -ua * 0.3); g.stroke(); }
    g.restore();
    // T-Shirt-Ärmel (reißt in Phase 2 ab)
    if (tear < 0.75) { const k = 0.42; g.save(); g.globalAlpha *= 1 - tear / 0.75; limb(sx, sy, sx + (ex - sx) * k, sy + (ey - sy) * k, ua + 4, TEE); g.restore(); }
    // Tattoo am Unterarm (rechte Seite) und Uhr
    const wa = Math.atan2(hy - ey, hx - ex);
    if (sd === 1 && !fl) {
      g.save(); g.translate((ex + hx) / 2, (ey + hy) / 2); g.rotate(wa); g.strokeStyle = 'rgba(30,30,50,.7)'; g.lineWidth = 0.9;
      const L2 = Math.hypot(hx - ex, hy - ey) * 0.32; g.beginPath(); g.moveTo(-L2, -fa * 0.2); g.quadraticCurveTo(-L2 * 0.3, -fa * 0.42, 0, -fa * 0.05); g.quadraticCurveTo(L2 * 0.3, fa * 0.3, L2, fa * 0.05);
      g.moveTo(-L2 * 0.6, fa * 0.25); g.lineTo(-L2 * 0.2, fa * 0.05); g.moveTo(L2 * 0.2, -fa * 0.3); g.lineTo(L2 * 0.55, -fa * 0.12); g.stroke();
      g.beginPath(); g.arc(-L2 * 0.1, fa * 0.12, fa * 0.13, 0, TAU); g.stroke(); g.restore();
    }
    const wx = hx - Math.cos(wa) * (5 + 3 * m), wy = hy - Math.sin(wa) * (5 + 3 * m);
    if (sd === 1) limb(wx - Math.cos(wa) * 1.6, wy - Math.sin(wa) * 1.6, wx + Math.cos(wa) * 1.6, wy + Math.sin(wa) * 1.6, fa + 1.2, '#18181c');
    const fr = 6.5 + 4 * m;
    if (open) { for (let i = -1; i <= 1; i++) { const a2 = wa + i * 0.5; limb(hx, hy, hx + Math.cos(a2) * fr * 1.3, hy + Math.sin(a2) * fr * 1.3, 3.4 + m, sk); } }
    g.beginPath(); g.arc(hx, hy, fr, 0, TAU); g.fillStyle = sk; g.fill(); g.lineWidth = 1.6; g.strokeStyle = OL; g.stroke();
    if (!open) { g.strokeStyle = 'rgba(110,60,40,.5)'; g.lineWidth = 0.9; for (let i = -1; i <= 1; i++) { g.beginPath(); g.arc(hx + Math.cos(wa) * fr * 0.5, hy + Math.sin(wa) * fr * 0.5 + i * fr * 0.4, fr * 0.3, -1, 1); g.stroke(); } }
  };
  if (back) arm(-f, hands[-f === -1 ? 0 : 1][0], hands[-f === -1 ? 0 : 1][1], hands.open);
  // --- Oberkörper (Haut) ---
  const torso = () => { g.beginPath(); g.moveTo(-waW, hipY - 2); g.quadraticCurveTo(-waW - 3, (hipY + shY) / 2, -shW, shY + 5); g.quadraticCurveTo(0, shY - 7, shW, shY + 5); g.quadraticCurveTo(waW + 3, (hipY + shY) / 2, waW, hipY - 2); g.closePath(); };
  torso();
  const gt = g.createLinearGradient(-shW, 0, shW, 0); gt.addColorStop(0, skD); gt.addColorStop(0.35, sk); gt.addColorStop(0.6, sk); gt.addColorStop(1, skD); g.fillStyle = gt; g.fill(); g.lineWidth = 2; g.strokeStyle = OL; g.stroke();
  const chY = shY + 14;
  const muscles = (col) => {
    g.strokeStyle = col; g.lineWidth = 1.4 + m * 0.6;
    g.beginPath(); g.moveTo(-shW * 0.78, chY - 4); g.quadraticCurveTo(-shW * 0.45, chY + 7 + m * 3, -1, chY + 3); g.moveTo(shW * 0.78, chY - 4); g.quadraticCurveTo(shW * 0.45, chY + 7 + m * 3, 1, chY + 3); g.stroke();
    g.beginPath(); g.moveTo(0, chY + 3); g.lineTo(0, hipY - 3); g.stroke();
    for (let i = 0; i < 3; i++) { const y = chY + 9 + i * ((hipY - chY - 12) / 3); g.beginPath(); g.moveTo(-waW * 0.75, y); g.quadraticCurveTo(-waW * 0.35, y + 2, -1, y); g.moveTo(waW * 0.75, y); g.quadraticCurveTo(waW * 0.35, y + 2, 1, y); g.stroke(); }
  };
  muscles('rgba(130,70,40,.55)');
  g.fillStyle = skL; g.globalAlpha = 0.5; g.beginPath(); g.ellipse(-shW * 0.42, chY - 2, shW * 0.25, 3.4, -0.2, 0, TAU); g.fill(); g.beginPath(); g.ellipse(shW * 0.42, chY - 2, shW * 0.22, 3, 0.2, 0, TAU); g.fill(); g.globalAlpha = 1;
  // --- schwarzes T-Shirt: Phase 1 ganz, beim Verwandeln reißt es ---
  if (tear < 1) {
    g.save(); torso(); g.clip();
    g.globalAlpha *= 1 - tear * 0.85;
    g.beginPath(); g.moveTo(-shW - 4, shY - 6); g.lineTo(shW + 4, shY - 6); g.lineTo(shW + 4, hipY - 3);
    for (let i = 8; i >= 0; i--) { const x = -waW - 4 + i * ((waW + 4) * 2 / 8); g.lineTo(x, hipY - 3 - (i % 2) * tear * 12 - (i === 4 ? tear * 10 : 0)); }
    g.closePath(); g.fillStyle = lgrad(g, TEE, TEE2, shY, hipY); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.1)'; muscles('rgba(255,255,255,.1)');
    g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.ellipse(-shW * 0.4, chY - 3, shW * 0.25, 4, -0.2, 0, TAU); g.fill();
    if (tear > 0) { g.globalAlpha = 1; g.strokeStyle = OL; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-5, chY + 1); g.lineTo(-2, chY + 9); g.lineTo(-6, chY + 15); g.moveTo(8, hipY - 14); g.lineTo(4, hipY - 6); g.stroke(); }
    g.restore();
    // Kragen
    g.save(); g.globalAlpha *= 1 - tear; g.beginPath(); g.moveTo(-7 - 2 * m, shY - 1); g.quadraticCurveTo(0, shY + 6, 7 + 2 * m, shY - 1); g.lineWidth = 2.4; g.strokeStyle = '#3a3a42'; g.stroke(); g.restore();
    torso(); g.lineWidth = 2; g.strokeStyle = OL; g.stroke();
    // Umhängetaschen-Gurt quer über die Brust
    g.save(); g.globalAlpha *= 1 - tear; g.strokeStyle = OL; g.lineWidth = 5; ln(g, -shW + 4, shY + 4, waW - 1, hipY - 4); g.strokeStyle = '#6a4424'; g.lineWidth = 3; ln(g, -shW + 4, shY + 4, waW - 1, hipY - 4); g.restore();
  } else { // Fetzen am Bund
    g.beginPath(); g.moveTo(-waW - 1, hipY - 2); for (let i = 0; i <= 8; i++) { const x = -waW + i * (waW * 2 / 8); g.lineTo(x, hipY - 4 - (i % 2 ? 6 : 1) - (i === 3 ? 4 : 0)); } g.lineTo(waW + 1, hipY - 2); g.closePath();
    g.fillStyle = TEE; g.fill(); g.lineWidth = 1.4; g.strokeStyle = OL; g.stroke();
  }
  // Schultern (bis zum Reißen im Shirt)
  for (const sd of [-1, 1]) { g.beginPath(); g.arc(sd * (shW - 3), shY + 6, 8 + 5.5 * m, 0, TAU); g.fillStyle = tear < 0.5 ? TEE : sk; g.fill(); g.lineWidth = 1.8; g.strokeStyle = OL; g.stroke(); g.fillStyle = tear < 0.5 ? 'rgba(255,255,255,.12)' : skL; g.globalAlpha = 0.6; g.beginPath(); g.ellipse(sd * (shW - 4) - 1, shY + 2, 4 + 2 * m, 2.4, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
  // vordere Arme
  if (back) arm(f, hands[f === -1 ? 0 : 1][0], hands[f === -1 ? 0 : 1][1], hands.open);
  else { arm(-1, hands[0][0], hands[0][1], hands.open); arm(1, hands[1][0], hands[1][1], hands.open); }
  // --- Bananenmaske ---
  bxHead(g, s, shY, m, t, f, pose, fl);
  // Manu sitzt auf der Schulter
  if (s.manu) { g.save(); g.translate(-f * (shW + 5), shY - 8 + Math.sin(t * 3) * 0.6); g.scale(1.02, 1.02); drawManuFig(g, { t, face: f, bucket: true, throwing: s.mthrow, col: s.col }); g.restore(); }
  if (pose === 'dizzy') { for (let i = 0; i < 3; i++) { const a = t * 4 + i * TAU / 3, hy = shY - 64 - 6 * m; g.save(); g.translate(Math.cos(a) * 16, hy + Math.sin(a) * 4); g.fillStyle = '#fff27a'; star5(g, 3.6, 1.5); g.fill(); g.lineWidth = 0.8; g.strokeStyle = OL; g.stroke(); g.restore(); } }
  if (pose === 'squeeze') { // glücklich beim Quetschen – mit Herzchen (wie in der Vorlage)
    const hy = shY - 70 - 6 * m - ((t * 0.8) % 1) * 10; g.save(); g.translate(f * 14, hy); g.globalAlpha *= 1 - ((t * 0.8) % 1) * 0.6; g.scale(1.3, 1.3);
    g.beginPath(); g.moveTo(0, 3); g.bezierCurveTo(-5, -1, -3, -6, 0, -3); g.bezierCurveTo(3, -6, 5, -1, 0, 3); g.fillStyle = '#ff5a8a'; g.fill(); g.lineWidth = 0.9; g.strokeStyle = OL; g.stroke(); g.restore();
  }
  g.restore();
}
function bxHands(pose, pk, t, f, shW, shY, walk, m) {
  const o = { open: false }; let L, R;
  const sw = Math.sin(t * 2.2) * 1.5;
  switch (pose) {
    case 'wind': L = [-12 - shW * 0.2, shY - 30 + Math.sin(t * 20)]; R = [12 + shW * 0.2, shY - 30 - Math.sin(t * 20)]; o.open = true; break;
    case 'lunge': case 'grab': L = [f * (shW + 30) - 4, shY + 16]; R = [f * (shW + 30) + 4, shY + 26]; o.open = true; break;
    case 'squeeze': { // ein Arm umschlingt den Zwerg (vorne), der andere drückt von hinten
      const q = Math.sin(t * 18) * 1.6; const fr = [f * (shW + 34) + q, shY + 30], bk = [f * (shW + 6), shY + 14 - q];
      if (f === 1) { L = bk; R = fr; } else { L = fr; R = bk; } break;
    }
    case 'throw': { const k = clamp(pk, 0, 1); const a = -2.6 + k * 3.4; L = [f * (shW * 0.6 + Math.cos(a) * 30), shY + 4 + Math.sin(a) * 34]; R = [f * (shW * 0.6 + Math.cos(a) * 30) + 6, shY + 10 + Math.sin(a) * 34]; o.open = k > 0.7; break; }
    case 'slam': if (pk < 0.55) { L = [-10, shY - 42]; R = [10, shY - 42]; } else { L = [-shW - 6, -12]; R = [shW + 6, -12]; } break;
    case 'clap': { const k = Math.abs(Math.sin(pk * Math.PI)); L = [-(shW + 22) * (1 - k) - 3, shY + 14]; R = [(shW + 22) * (1 - k) + 3, shY + 14]; break; }
    case 'flex': case 'roar': L = [-shW - 6, shY - 18 + sw]; R = [shW + 6, shY - 18 - sw]; break;
    case 'peel': { const k = clamp(pk, 0, 1); L = [-shW - 4, shY + 36]; R = [shW * 0.5 + Math.cos(-2 + k * 3) * 24, shY - 6 + Math.sin(-2 + k * 3) * 26]; break; }
    case 'dizzy': L = [-shW - 10, shY + 36 + Math.sin(t * 3) * 3]; R = [shW + 10, shY + 36 - Math.sin(t * 3) * 3]; break;
    case 'charge': L = [-shW - 2 + walk * 6, shY + 30]; R = [shW + 2 - walk * 6, shY + 30]; break;
    default: L = [-shW - 3 + walk * 4, shY + 38 + walk * 5 + sw]; R = [shW + 3 + walk * 4, shY + 38 - walk * 5 - sw];
  }
  return Object.assign([L, R], o);
}
/* Bananenmaske: Stiel oben zur Seite gebogen (grünlich, dunkle Spitze), unten spitz zulaufend,
   große Kulleraugen, eine dicke Braue und ein breites Grinsen mit einzelnen Zähnen. */
function bxHead(g, s, shY, m, t, f, pose, fl) {
  const H = 68 + 6 * m, top = shY - 50 - 6 * m, bot = top + H, w = 17 + 2 * m;
  g.save(); g.scale(f, 1); // nach rechts schauend zeichnen
  const path = () => { g.beginPath(); g.moveTo(-3, top + 9); g.bezierCurveTo(-w * 1.25, top + 24, -w * 1.1, bot - 26, 1, bot); g.bezierCurveTo(w * 0.85, bot - 22, w * 0.95, top + 26, 8, top + 8); g.quadraticCurveTo(2.5, top + 4, -3, top + 9); g.closePath(); };
  // Schalenlappen in Phase 2 (die Banane platzt oben auf)
  const pk2 = clamp((m - 0.3) / 0.7, 0, 1);
  if (pk2 > 0) {
    for (const [ang, l] of [[-1.25, 1], [1.15, 1], [0.1, 0.85]]) {
      g.save(); g.translate(2.5, top + 12); g.rotate(ang * pk2 + Math.sin(t * 5 + ang) * 0.08 * pk2);
      g.beginPath(); g.moveTo(-5, 0); g.quadraticCurveTo(-7, -14 * l, -1, -24 * l * pk2 - 2); g.quadraticCurveTo(5, -14 * l, 5, 0); g.closePath();
      g.fillStyle = fl ? '#fff' : '#f2d02a'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = OL; g.stroke();
      g.fillStyle = '#fff4c8'; g.beginPath(); g.moveTo(-2.5, -2); g.quadraticCurveTo(-3.5, -12 * l, -0.8, -19 * l * pk2); g.quadraticCurveTo(1.8, -12 * l, 2.5, -2); g.fill();
      g.fillStyle = '#4a3014'; g.beginPath(); g.arc(-1, -24 * l * pk2 - 1, 1.6, 0, TAU); g.fill();
      g.restore();
    }
  }
  // Stiel (grünlich, nach vorne gebogen, dunkle Spitze mit lila Rand)
  if (pk2 < 0.6) {
    g.save(); g.globalAlpha *= 1 - pk2 / 0.6;
    const st = () => { g.beginPath(); g.moveTo(-1.5, top + 10); g.quadraticCurveTo(-2.5, top - 4, 1.5, top - 13); g.quadraticCurveTo(5, top - 18, 10.5, top - 16.5); g.lineTo(11, top - 10.5); g.quadraticCurveTo(7, top - 11.5, 6, top - 6); g.quadraticCurveTo(5.5, top + 2, 7, top + 9); g.closePath(); };
    st(); g.fillStyle = fl ? '#fff' : lgrad(g, '#8a9a2a', '#d4c43a', top - 16, top + 10); g.fill(); g.lineWidth = 1.8; g.strokeStyle = OL; g.stroke();
    g.beginPath(); g.ellipse(11, top - 13.5, 2, 3.4, 0.15, 0, TAU); g.fillStyle = '#5a3a2a'; g.fill(); g.lineWidth = 1.2; g.stroke();
    g.strokeStyle = 'rgba(140,60,120,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(9, top - 17); g.quadraticCurveTo(8.2, top - 13.5, 9.2, top - 10.4); g.stroke();
    g.strokeStyle = 'rgba(60,70,10,.35)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(1, top + 6); g.quadraticCurveTo(0.5, top - 6, 4, top - 12); g.stroke();
    g.restore();
  }
  path();
  const gh = g.createLinearGradient(-w, 0, w, 0); gh.addColorStop(0, fl ? '#fff' : '#d8b41a'); gh.addColorStop(0.3, fl ? '#fff' : bxMix('#f6dc3a', '#f2c42a', m)); gh.addColorStop(0.7, fl ? '#fff' : bxMix('#eccf2e', '#e2b021', m)); gh.addColorStop(1, fl ? '#eee' : bxMix('#c09a14', '#a07a0c', m));
  g.fillStyle = gh; g.fill(); g.lineWidth = 2.2; g.strokeStyle = OL; g.stroke();
  g.save(); path(); g.clip();
  g.strokeStyle = 'rgba(150,110,10,.28)'; g.lineWidth = 1.4;
  g.beginPath(); g.moveTo(-w * 0.55, top + 18); g.bezierCurveTo(-w * 0.9, top + 40, -w * 0.6, bot - 20, 0, bot - 4); g.stroke();
  g.fillStyle = 'rgba(255,255,220,.4)'; g.beginPath(); g.ellipse(-w * 0.58, top + H * 0.42, 2.6, H * 0.24, 0.1, 0, TAU); g.fill();
  g.fillStyle = 'rgba(120,70,14,.5)'; const nsp = 1 + Math.round(m * 5);
  for (const [x, k, r] of [[-9, 0.2, 1.4], [8, 0.62, 1.2], [-11, 0.62, 1.1], [3, 0.82, 1], [-5, 0.88, 1], [10, 0.32, 1]].slice(0, nsp)) { g.beginPath(); g.ellipse(x, top + H * k, r * (1 + m * 0.4), r * 0.8 * (1 + m * 0.4), 0.5, 0, TAU); g.fill(); }
  if (pk2 > 0) { g.fillStyle = '#fff6d0'; g.beginPath(); g.ellipse(2.5, top + 6, 6 * pk2, 6 * pk2, 0, 0, TAU); g.fill(); }
  g.restore();
  // dunkle Spitze unten (Kinn)
  g.beginPath(); g.moveTo(-1.6, bot - 3); g.quadraticCurveTo(1, bot + 1.8, 3.4, bot - 3.4); g.quadraticCurveTo(1, bot - 4.6, -1.6, bot - 3); g.fillStyle = '#7a3a2a'; g.fill();
  // Gesicht
  const ey = top + H * 0.38, happy = pose === 'squeeze', rage = (m > 0.5 || pose === 'roar') && !happy;
  const eye = (x, rx, ry) => {
    if (happy) { g.strokeStyle = OL; g.lineWidth = 2; g.beginPath(); g.arc(x, ey + 1.5, rx * 0.8, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); return; }
    g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, TAU); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = OL; g.stroke();
    if (pose === 'dizzy') { g.strokeStyle = '#2a1a10'; g.lineWidth = 1; g.beginPath(); for (let a = 0; a < 9; a += 0.5) g.lineTo(x + Math.cos(a + t * 6) * a * 0.42, ey + Math.sin(a + t * 6) * a * 0.42); g.stroke(); return; }
    if (rage && !fl) { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ff3a2a'), x - 8, ey - 8, 16, 16); g.restore(); g.fillStyle = '#e8241a'; g.beginPath(); g.arc(x + 0.8, ey + 0.4, rx * 0.62, 0, TAU); g.fill(); }
    g.fillStyle = '#140c08'; g.beginPath(); g.arc(x + 0.9, ey + 0.4, rage ? rx * 0.3 : rx * 0.55, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 0.2, ey - ry * 0.32, rx * 0.2, 0, TAU); g.fill();
  };
  eye(-4.2, 4.6, 5.2); eye(7.2, 3.6, 4.8);
  // eine dicke, schelmische Braue (über dem hinteren Auge), in Phase 2 beide wütend
  g.strokeStyle = '#2a1a10'; g.lineWidth = 2.6 + m; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-9.5, ey - 7.5); g.quadraticCurveTo(-5, ey - 9.5, -0.5, ey - 5.6); g.stroke();
  if (rage) { g.beginPath(); g.moveTo(11, ey - 8); g.quadraticCurveTo(8, ey - 8, 4, ey - 5.4); g.stroke(); }
  // breites Grinsen mit einzelnen Zähnen
  const my = ey + 13, open = pose === 'roar' || (pose === 'slam' && (s.pk || 0) > 0.5) ? 1 : happy ? 0.35 : 0.55;
  g.beginPath(); g.moveTo(-10.5, my - 3); g.quadraticCurveTo(-1, my + 2, 11, my - 6.5);
  g.quadraticCurveTo(1, my + 6 + open * 6, -10.5, my - 3); g.closePath();
  g.fillStyle = '#3a1410'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = OL; g.stroke();
  g.save(); g.beginPath(); g.moveTo(-10.5, my - 3); g.quadraticCurveTo(-1, my + 2, 11, my - 6.5); g.quadraticCurveTo(1, my + 6 + open * 6, -10.5, my - 3); g.closePath(); g.clip();
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 6; i++) { const x = -9 + i * 3.4, y = my - 3 + (i * 3.4 - 9) * -0.17 + Math.pow((i - 2.6) / 2.6, 2) * 0.8; rr(g, x, y - 1.6, 2.8, 3.4, 0.7); g.fill(); }
  for (let i = 0; i < 5; i++) { const x = -7 + i * 3.4, y = my + 2.6 + open * 4.5 - i * 0.65; rr(g, x, y - 1.6, 2.8, 3.2, 0.7); g.fill(); }
  g.restore();
  if (m > 0.5) { g.strokeStyle = 'rgba(170,40,30,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-w * 0.95, ey - 12); g.lineTo(-w * 0.75, ey - 15); g.lineTo(-w * 0.9, ey - 17.5); g.stroke(); }
  g.restore();
}

/* ================= Arena & Kampf ================= */
EN.bmax = { name: 'Max', r: 46, hp: 4000, dmg: 80, speed: 84, xp: 0, gold: 0, boss: true };
EN.bmanu = { name: 'Manu die Mücke', r: 21, hp: 500, dmg: 40, speed: 150, xp: 0, gold: 0, fly: true };
let bxPending = null;
function bxB() { return run && run.bx; }
function bxMax() { return enemies.find(e => e.type === 'bmax' && e.hp > 0); }
function bxArena() {
  const B = CHAPTERS[0];
  return Object.assign({}, B, { name: 'Max’ Bananen-Gewölbe', short: 'Bananen-Gewölbe', floor: '#5a4632', wall: '#1e140c', rock: '#7a6448', accent: '#ffd83a', glow: '#ffe08a', dark: 'rgba(14,9,4,0.38)', boss: 'Max' });
}
function bxStart() {
  const S = bxState(); S.fights++; persist();
  const b = baseStats(), WT = WTYPES[b.item.type] || {};
  const dps = b.atk * b.aspd * (1 + b.crit * (b.critMul - 1)) * (WT.count || 1) * (WT.aoe ? 1.25 : 1) * 1.35;
  const L = bxLevel(), lvF = 1 + (L - 1) * 0.06, dF = 1 + (L - 1) * 0.025;
  bxPending = { id: bxCurId(), lvl: L, hp: Math.max(1500, dps * 44 * lvF), dmg: b.hp * dF, t0: 0 };
  startRun(Math.max(1, Math.min(CHAPTERS.length, save.unlocked)));
  levelQueue += 3;
  setTimeout(() => { if (state === 'play' && levelQueue > 0) showLevelUp(); }, 900);
  toast('{skull} Max der Bananen-Brecher erwartet dich!', '#ffd83a');
}
{
  const _mp = makePlayer;
  makePlayer = function () {
    if (bxPending && run && !run.bx) { run.bx = Object.assign(bxPending, { blobs: [], peels: [], puddles: [], grab: null, fly: null, slip: null, stun: 0, manuT: 2.2, corpse: null, cut: null }); bxPending = null; CH = bxArena(); }
    return _mp();
  };
  const _rk = rk; rk = function () { return run && run.bx ? 1 : _rk(); };
  const _mr = moreRooms; moreRooms = function () { return run && run.bx ? false : _mr(); };
  const _br = buildRoom;
  buildRoom = function () {
    _br();
    const B = bxB(); if (!B) return;
    enemies = []; hazards = []; pickups = []; obstacles = [];
    floorCanvas = renderFloor();
    const e = spawnEnemy('bmax', W / 2, R.y + 250, 1.0);
    e.maxHp = e.hp = B.hp; e.dmg = B.dmg * 0.075; e.ph = 1; e.m = 0; e.face = 1; e.anim = 0; e.cyc = 0; e.name = BX_BOSSES.max.name; e.t = 1.6; e.state = 'intro';
    B.manuCol = pick(BX_PAINT);
    addText(e.x, e.y - 120, 'Na, Kleiner? Zeit für Bananen-Power!', '#ffe08a', true);
  };
  const _rf = renderFloor;
  renderFloor = function () {
    const c = _rf(); if (!bxB()) return c;
    const g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0);
    const rng = mulberry32(4711);
    // bunte Farbspritzer & Bananen-Wappen im Boden
    for (let i = 0; i < 26; i++) bxSplat(g, R.x + 20 + rng() * (R.w - 40), R.y + 30 + rng() * (R.h - 60), 6 + rng() * 16, BX_PAINT[(rng() * 5) | 0], i + 1, 0.32);
    const cx = W / 2, cy = R.y + R.h * 0.5;
    g.save(); g.globalAlpha = 0.28; g.strokeStyle = '#ffd83a'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, 150, 0, TAU); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, 136, 0, TAU); g.stroke();
    g.translate(cx, cy); g.rotate(-0.5); g.scale(4.2, 4.2); bxBanana(g, 40, 9); g.restore();
    lights.push({ x: cx, y: cy, r: 300, a: 0.55 });
    return c;
  };
}
/* --- Max' KI --- */
const BX_P1 = ['grab', 'slam', 'pillar', 'peel', 'grab', 'pillar', 'slam', 'grab', 'peel'];
const BX_P2 = ['grab', 'charge', 'pillar', 'slam', 'peel', 'grab', 'clap', 'pillar', 'charge', 'grab'];
function bxMaxDims(e) { const m = e.m || 0, sc = (0.98 + 0.24 * m) * 1.16; return { sc, m, shW: 21 + 15 * m, shY: -80 - 9 * m, fy: e.y + e.r * 0.78 }; }
function bxHandPos(e) { const D = bxMaxDims(e); return { x: e.x + e.face * (D.shW + 16) * D.sc, y: D.fy + (D.shY + 24) * D.sc }; }
AI.bmax = function (e, dt, sm) {
  const B = bxB(); if (!B) return;
  e.t -= dt; e.anim += dt; e.pk = (e.pk || 0) + dt;
  const d = dist(e, p), a = angTo(e, p), P2 = e.ph === 2;
  if (e.state !== 'hold' && e.state !== 'throw' && e.state !== 'lunge') e.face = p.x >= e.x ? 1 : -1;
  if (e.ph === 1 && e.hp <= e.maxHp * 0.5 && e.state !== 'transform' && e.state !== 'hold' && e.state !== 'throw') { bxTransformStart(e); return; }
  const go = (st, t) => { e.state = st; e.t = t; e.pk = 0; e.pkN = null; };
  switch (e.state) {
    case 'intro': e.pose = 'flex'; if (e.t <= 0) go('walk', 0.8); break;
    case 'idle': go('walk', 1.0); break;
    case 'walk': {
      e.pose = 'walk';
      const want = P2 ? 70 : 85, dir = d > want ? 1 : -0.3, sp = e.speed * sm * (P2 ? 1.28 : 1);
      mv(e, Math.cos(a) * sp * dt * dir, Math.sin(a) * sp * dt * dir);
      if (e.t <= 0) {
        const pat = (P2 ? BX_P2 : BX_P1)[e.cyc++ % (P2 ? BX_P2 : BX_P1).length];
        if (pat === 'grab') { go('wind', P2 ? 0.62 : 0.78); e.ang = a; addText(e.x, e.y - 130 * bxMaxDims(e).sc, '!', '#ff5a3a', true); sfx('alarm'); }
        else if (pat === 'slam') { go('slam', 1.25); e.slamDone = false; addHz({ type: 'circle', x: e.x, y: e.y + 10, r: P2 ? 150 : 118, t: 0.72, dmg: e.dmg * 1.7, rgb: '255,210,60', ring: P2 ? 14 : 10, src: e }); }
        else if (pat === 'peel') { go('peel', 0.9); e.peelN = P2 ? 5 : 3; }
        else if (pat === 'charge') { go('aim', 0.7); e.ang = a; addText(e.x, e.y - 140, 'MAAAX!', '#ff8a3a', true); sfx('alarm'); }
        else if (pat === 'clap') { go('clap', 0.9); e.clapDone = 0; }
        else if (pat === 'pillar') { const q = bxNearPillar(e); if (q) { e.pil = q; go('topil', 2.6); } else { go('slam', 1.25); e.slamDone = false; addHz({ type: 'circle', x: e.x, y: e.y + 10, r: P2 ? 150 : 118, t: 0.72, dmg: e.dmg * 1.7, rgb: '255,210,60', ring: P2 ? 14 : 10, src: e }); } }
      }
      break;
    }
    case 'wind': e.pose = 'wind'; if (e.t > 0.16) e.ang = a; if (e.t <= 0) { go('lunge', P2 ? 0.42 : 0.38); sfx('throw'); } break;
    case 'lunge': {
      e.pose = 'lunge'; e.face = Math.cos(e.ang) >= 0 ? 1 : -1;
      const want = (P2 ? 540 : 440) * dt, moved = mv(e, Math.cos(e.ang) * want, Math.sin(e.ang) * want);
      if (Math.random() < 0.6) parts.push({ x: e.x + rand(-16, 16), y: e.y + 30, vx: 0, vy: 0, life: 0.3, max: 0.3, col: 'rgba(200,170,110,.5)', size: 6 });
      if (bxPeelHit(e, 26)) { bxMaxSlip(e); break; }
      const H = bxHandPos(e);
      if (!B.grab && !B.fly && p.inv <= 0.05 && !cheats().god && (Math.hypot(H.x - p.x, H.y - p.y) < p.r + 22 || d < e.r + p.r + 6)) { bxGrab(e); break; }
      if (e.t <= 0 || moved < want * 0.3) { go('dizzy', P2 ? 0.7 : 1.0); addText(e.x, e.y - 110, 'Daneben!', '#ffe14a', true); }
      break;
    }
    case 'topil': { // zum Pfeiler stapfen
      const q = e.pil; if (!q || q.st !== 'up') { go('walk', 0.4); break; }
      e.pose = 'walk'; const dx = q.x - e.x, dy = q.y - (e.y + e.r * 0.6), dd = Math.hypot(dx, dy) || 1; e.face = dx >= 0 ? 1 : -1;
      if (dd < e.r + q.r + 10) { go('rip', 0.95); q.st = 'held'; e.held = q; e.face = dx >= 0 ? 1 : -1; addText(q.x, q.y - 100, 'RRRRIP!', '#ffd34d', true); sfx('boom'); shake = 10; bxDust(q.x, q.y, 16); }
      else if (e.t <= 0) go('walk', 0.5);
      else { const sp = e.speed * 1.4 * sm * dt; mv(e, dx / dd * sp, dy / dd * sp); }
      break;
    }
    case 'rip': e.pose = 'wind'; if (e.t <= 0) { e.ang = a; if (Math.random() < (P2 ? 0.5 : 0.4)) { go('proll', P2 ? 0.6 : 0.75); addText(e.x, e.y - 150, 'Kegeln!', '#ffb08a', true); } else { go('psmash', P2 ? 0.7 : 0.85); addText(e.x, e.y - 150, 'HAU-RUCK!', '#ffb08a', true); } sfx('alarm'); } break;
    case 'psmash': { // Pfeiler über dem Kopf – dann voll auf den Boden
      const T = P2 ? 0.7 : 0.85; e.pose = 'slam'; if (e.pk < T * 0.65) e.ang = a; e.face = Math.cos(e.ang) >= 0 ? 1 : -1; e.pkN = Math.min(0.5, e.pk / T * 0.5);
      if (e.t <= 0) {
        const L = P2 ? 290 : 250, Wd = 70, ox = e.x, oy = e.y + 20, c = Math.cos(e.ang), s2 = Math.sin(e.ang), rx = (p.x - ox) * c + (p.y - oy) * s2, ry = -(p.x - ox) * s2 + (p.y - oy) * c;
        if (rx > 0 && rx < L + 10 && Math.abs(ry) < Wd / 2 + p.r * 0.5 && !B.fly) { hurtPlayer(e.dmg * 1.9); addText(p.x, p.y - 44, 'ZERMATSCHT!', '#ff7a5a', true); }
        B.cracks.push({ x: ox, y: oy, ang: e.ang, L, life: 4.5, seed: Math.random() * 9 });
        for (let i = 0; i < 8; i++) bxDust(ox + c * (30 + i * L / 8), oy + s2 * (30 + i * L / 8), 3);
        const q = e.held; e.held = null; if (q) bxBreakPillar(q, ox + c * L * 0.7, oy + s2 * L * 0.7, 'KRAWUMM!');
        shake = 18; effects.push({ type: 'ring', x: ox + c * L * 0.6, y: oy + s2 * L * 0.6, r: 90, life: 0.35, max: 0.35, col: '255,220,140' });
        go('pafter', 0.55);
      }
      break;
    }
    case 'pafter': e.pose = 'slam'; e.pkN = 1; if (e.t <= 0) go('walk', 0.8); break;
    case 'proll': { // Pfeiler als Walze losrollen lassen
      const T = P2 ? 0.6 : 0.75; e.pose = 'throw'; if (e.pk < T * 0.7) e.ang = a; e.face = Math.cos(e.ang) >= 0 ? 1 : -1; e.pkN = Math.min(1, e.pk / T) * 0.35;
      if (e.t <= 0) {
        const q = e.held; e.held = null;
        if (q) B.rolls.push({ q, x: e.x + Math.cos(e.ang) * 44, y: e.y + 26 + Math.sin(e.ang) * 44, ang: e.ang, spd: P2 ? 420 : 330, hl: 46, r: q.r, b: P2 ? 1 : 0, t: 0, rot: 0, hit: false, dmg: e.dmg * 1.5 });
        sfx('throw'); shake = 8; go('pafter2', 0.45);
      }
      break;
    }
    case 'pafter2': e.pose = 'throw'; e.pkN = Math.min(1, 0.35 + e.pk / 0.45 * 0.65); if (e.t <= 0) go('walk', 0.8); break;
    case 'hold': e.pose = 'squeeze'; break; // Ablauf steuert bxUpdateGrab
    case 'throw': e.pose = 'throw'; if (e.t <= 0) { go('walk', 1.1); e.pose = 'walk'; } break;
    case 'slam': {
      e.pose = 'slam';
      if (!e.slamDone && e.pk > 0.72) { e.slamDone = true; shake = Math.max(shake, 12); if (P2) addHz({ type: 'wave', x: e.x, y: e.y, r: e.r, spd: 250, w: 22, t: 0.05, dmg: e.dmg * 1.1, rgb: '255,200,60', gap: a + Math.PI + rand(-0.6, 0.6), gw: 1.25 }); }
      if (e.t <= 0) go('walk', P2 ? 0.8 : 1.2);
      break;
    }
    case 'peel': {
      e.pose = 'peel';
      if (e.peelN > 0 && e.pk > 0.35 + (3 - e.peelN) * 0.08) { e.peelN--; bxThrowPeel(e); }
      if (e.t <= 0) go('walk', P2 ? 0.8 : 1.2);
      break;
    }
    case 'aim': e.pose = 'wind'; if (e.t > 0.18) e.ang = a; if (e.t <= 0) { go('charge', 1.05); sfx('boom'); } break;
    case 'charge': {
      e.pose = 'charge'; e.face = Math.cos(e.ang) >= 0 ? 1 : -1;
      const want = 560 * dt, moved = mv(e, Math.cos(e.ang) * want, Math.sin(e.ang) * want);
      if (Math.random() < 0.8) parts.push({ x: e.x + rand(-20, 20), y: e.y + 34, vx: 0, vy: 0, life: 0.35, max: 0.35, col: 'rgba(255,210,90,.55)', size: 7 });
      if (bxPeelHit(e, 28)) { bxMaxSlip(e); break; }
      const H = bxHandPos(e);
      if (!B.grab && !B.fly && p.inv <= 0.05 && !cheats().god && Math.hypot(H.x - p.x, H.y - p.y) < p.r + 18) { bxGrab(e); break; }
      if (e.t <= 0 || moved < want * 0.4) {
        if (moved < want * 0.4) { shake = 14; sfx('boom'); spark(e.x, e.y, '#ffe08a', 20, 240, 4, 0.5); for (let i = 0; i < 12; i++) shootE(e, i * TAU / 12, 200, 9, 'banana'); addText(e.x, e.y - 120, 'Autsch!', '#ffe14a', true); go('dizzy', 1.15); }
        else go('walk', 0.7);
      }
      break;
    }
    case 'clap': {
      e.pose = 'clap'; const k = e.pk / 0.9;
      if (e.clapDone === 0 && k > 0.45) { e.clapDone = 1; sfx('boom'); shake = 8; const n = 7; for (let i = 0; i < n; i++) shootE(e, a + (i - (n - 1) / 2) * 0.2, 250, 9, 'banana'); effects.push({ type: 'ring', x: e.x, y: e.y - 60, r: 60, life: 0.3, max: 0.3, col: '255,230,120' }); }
      if (e.t <= 0) go('walk', 0.8);
      break;
    }
    case 'dizzy': e.pose = 'dizzy'; if (e.slide > 0) { e.slide -= dt; mv(e, e.svx * dt, e.svy * dt); e.svx *= 0.92; e.svy *= 0.92; } if (e.t <= 0) go('walk', 0.9); break;
    case 'transform': bxTransformTick(e, dt); break;
  }
  // Manu auf der Schulter wirft Farbkleckse (Phase 1)
  if (e.ph === 1 && e.state !== 'transform') {
    B.manuT -= dt;
    if (B.manuT <= 0) {
      B.manuT = e.hp < e.maxHp * 0.75 ? 2.1 : 2.6;
      const D = bxMaxDims(e), sx = e.x - e.face * (D.shW + 3) * D.sc, sy = D.fy + (D.shY - 10) * D.sc;
      const tx = clamp(p.x + rand(-28, 28), R.x + 30, R.x + R.w - 30), ty = clamp(p.y + rand(-28, 28), R.y + 30, R.y + R.h - 30);
      B.blobs.push({ x0: sx, y0: sy, x1: tx, y1: ty, t: 0, T: 0.95, r: 36, big: true, col: B.manuCol, dmg: e.dmg * 0.95, seed: Math.random() * 999 });
      B.manuCol = pick(BX_PAINT); B.mthrow = 0.35;
      if (Math.random() < 0.3) addText(sx, sy - 20, pick(['Bzzz!', 'Farbe marsch!', 'Hihi!']), '#ffb0e0', false);
    }
  }
  if (B.mthrow > 0) B.mthrow -= dt;
};
function bxPeelHit(o, r) { const B = bxB(); for (let i = 0; i < B.peels.length; i++) { const q = B.peels[i]; if (q.t < q.T) continue; if (Math.hypot(q.x - o.x, q.y - (o.y + (o === p ? 10 : 30))) < r) { B.peels.splice(i, 1); return q; } } return null; }
function bxMaxSlip(e) {
  e.state = 'dizzy'; e.t = 2.1; e.pk = 0; e.slide = 0.45; e.svx = Math.cos(e.ang) * 300; e.svy = Math.sin(e.ang) * 300;
  addText(e.x, e.y - 120, 'AUSGERUTSCHT!', '#ffe14a', true); shake = Math.max(shake, 8); sfx('boom');
  spark(e.x, e.y + 30, '#ffd83a', 14, 200, 4, 0.5);
  if (Math.random() < 0.5) setTimeout(() => { const m = bxMax(); if (m && bxB()) addText(m.x, m.y - 140, pick(['Wer hat die da hingelegt?!', 'Meine eigene Schale…', 'Das zählt nicht!']), '#ffe08a', false); }, 700);
}
function bxThrowPeel(e) {
  const B = bxB(); if (B.peels.length >= 8) B.peels.shift();
  const an = rand(0, TAU), dd = rand(50, 170);
  const x = clamp(p.x + Math.cos(an) * dd, R.x + 30, R.x + R.w - 30), y = clamp(p.y + Math.sin(an) * dd, R.y + 40, R.y + R.h - 30);
  B.peels.push({ x0: e.x, y0: e.y - 70, x, y, t: 0, T: 0.6, life: 16, rot: rand(0, TAU) }); sfx('throw');
}
function bxGrab(e) {
  const B = bxB(), P2 = e.ph === 2;
  e.state = 'hold'; e.pk = 0; e.t = 9;
  B.grab = { e, t: P2 ? 1.5 : 2.0, tick: 0.25, last: 0, n: 0, dmg: e.dmg * (P2 ? 0.55 : 0.45), toss: P2 };
  B.gfx = { t: 0, x: p.x, y: p.y - 14, ang: rand(-0.2, 0.2) }; B.flashT = 0.16; B.heartT = 0.1; sfx('hurt'); sfx('boom'); shake = 13;
}
function bxRelease(throwIt) {
  const B = bxB(), G = B && B.grab; if (!G) return; B.grab = null;
  const e = G.e;
  if (throwIt && e.hp > 0) {
    // Wurf durch den Raum
    const ang = Math.atan2(R.y + R.h / 2 - e.y, W / 2 - e.x) + rand(-0.7, 0.7), dd = rand(230, 300);
    const x1 = clamp(e.x + Math.cos(ang) * dd, R.x + 40, R.x + R.w - 40), y1 = clamp(e.y + Math.sin(ang) * dd, R.y + 60, R.y + R.h - 40);
    B.fly = { x0: p.x, y0: p.y, x1, y1, t: 0, T: 0.75, dmg: e.dmg * 1.2 };
    e.state = 'throw'; e.t = 0.6; e.pk = 0; addText(e.x, e.y - 130, pick(['Flieg, Kleiner!', 'Weitwurf!', 'Und tschüss!']), '#ffe08a', true); sfx('throw');
  } else {
    const a = angTo(e, p), push = 70; p.x = clamp(p.x + Math.cos(a) * push, R.x + 20, R.x + R.w - 20); p.y = clamp(p.y + Math.sin(a) * push + 20, R.y + 20, R.y + R.h - 20);
    p.inv = 0.9;
    if (e.hp > 0) { e.state = 'walk'; e.t = 1.4; e.pk = 0; if (G.free) { addText(p.x, p.y - 50, 'Befreit!', '#9be070', true); e.state = 'dizzy'; e.t = 0.7; } else addText(e.x, e.y - 130, pick(['Hehe! Bananen-Power!', 'Noch eine Runde?', 'Zu weich!']), '#ffe08a', false); }
  }
}
function bxTransformStart(e) {
  const B = bxB(); if (B.grab) bxRelease(false);
  if (e.held) { bxBreakPillar(e.held, e.x, e.y - 20, null); e.held = null; } e.pkN = null;
  e.state = 'transform'; e.t = 2.8; e.pk = 0; e.tf = 0; e.hp = e.maxHp * 0.5; e.pose = 'roar';
  B.blobs = []; ebullets = []; hazards = [];
  addText(e.x, e.y - 130, 'Jetzt reicht’s…', '#ffb08a', true); sfx('alarm');
}
function bxTransformTick(e, dt) {
  const B = bxB(); e.tf = clamp(1 - e.t / 2.8, 0, 1);
  e.m = bxEase((e.tf - 0.2) / 0.6); e.pose = e.tf < 0.25 ? 'flex' : 'roar';
  shake = Math.max(shake, 3 + e.m * 8);
  if (Math.random() < 0.5) parts.push({ x: e.x + rand(-40, 40), y: e.y + rand(-80, 20), vx: rand(-120, 120), vy: rand(-160, -40), life: 0.6, max: 0.6, col: Math.random() < 0.5 ? 'rgba(255,216,58,.9)' : 'rgba(240,240,230,.9)', size: rand(3, 7) });
  if (!B.detached && e.tf > 0.35) { // Manu löst sich, setzt die Maske auf
    B.detached = true;
    const D = bxMaxDims(e), mx = e.x - e.face * (D.shW + 3) * D.sc, my = D.fy + (D.shY - 10) * D.sc;
    const mn = spawnEnemy('bmanu', mx, my, 0.05); mn.maxHp = mn.hp = e.maxHp * 0.13; mn.dmg = e.dmg * 0.8; mn.oa = rand(0, TAU); mn.t = 1.4; mn.state = 'fly'; mn.face = e.face; mn.ko = 0;
    addText(mx, my - 30, 'Manu: Bzzz – jetzt mit Maske!', '#ffb0e0', true);
  }
  if (!e.roared && e.tf > 0.6) { e.roared = true; addText(e.x, e.y - 160, 'MAAAAAX!!', '#ff6a3a', true); sfx('boom'); shake = 18; effects.push({ type: 'flash', life: 0.25, max: 0.25 }); }
  if (e.t <= 0) {
    e.ph = 2; e.m = 1; e.r = 57; e.speed = EN.bmax.speed * 1.1; e.name = BX_BOSSES.max.p2; e.state = 'walk'; e.t = 1.0; e.pk = 0;
    addHz({ type: 'wave', x: e.x, y: e.y, r: e.r, spd: 230, w: 24, t: 0.05, dmg: e.dmg * 1.1, rgb: '255,170,60', gap: angTo(e, p) + Math.PI, gw: 1.3 });
    toast('{warn} MEGA-MAX! Pass auf, er wirft dich jetzt!', '#ff8a3a');
  }
}
/* --- Manu (Phase 2) --- */
AI.bmanu = function (e, dt, sm) {
  const B = bxB(); if (!B) return;
  e.t -= dt; e.face = p.x >= e.x ? 1 : -1;
  if (e.ko > 0) {
    e.ko -= dt; e.sleep = true;
    if (e.ko <= 0) { e.sleep = false; e.hp = e.maxHp * 0.5; addText(e.x, e.y - 30, 'Bzzz… weiter geht’s!', '#ffb0e0', true); }
    return;
  }
  e.oa += dt * 0.9;
  const rad = 175 + Math.sin(time * 0.7) * 35, tx = clamp(p.x + Math.cos(e.oa) * rad, R.x + 30, R.x + R.w - 30), ty = clamp(p.y + Math.sin(e.oa) * rad * 0.8 - 30, R.y + 40, R.y + R.h - 40);
  const dx = tx - e.x, dy = ty - e.y, dd = Math.hypot(dx, dy) || 1, sp = Math.min(dd, e.speed * sm * dt);
  e.x += dx / dd * sp; e.y += dy / dd * sp + Math.sin(time * 6 + e.seed) * 0.6;
  if (e.t <= 0) {
    e.t = 1.55; e.burst = 3; e.bt = 0;
  }
  if (e.burst > 0) {
    e.bt -= dt;
    if (e.bt <= 0) {
      e.bt = 0.13; e.burst--;
      const sx = e.x + e.face * 18, sy = e.y + 2, lead = 0.25;
      const tx2 = clamp(p.x + rand(-34, 34), R.x + 20, R.x + R.w - 20), ty2 = clamp(p.y + rand(-34, 34), R.y + 20, R.y + R.h - 20);
      B.blobs.push({ x0: sx, y0: sy, x1: tx2, y1: ty2, t: 0, T: 0.42 + lead * 0.2, r: 16, big: false, col: pick(BX_PAINT), dmg: e.dmg * 0.7, seed: Math.random() * 999 });
      sfx('shoot');
    }
  }
};
/* --- Treffer & Tod --- */
{
  const _dm = damageEnemy;
  damageEnemy = function (e, d, crit, silent) {
    if (e && e.type === 'bmanu' && e.ko > 0) return;
    if (e && e.type === 'bmax') {
      if (e.state === 'transform' || e.state === 'intro') { if (Math.random() < 0.08) addText(e.x, e.y - 100, 'IMMUN', '#cfd6dc', false); return; }
      if (e.ph === 1) { const buf = e.maxHp * 20; e.hp += buf; _dm(e, d, crit, silent); e.hp -= buf; if (e.hp < e.maxHp * 0.5) e.hp = e.maxHp * 0.5 - 0.01; return; }
    }
    return _dm(e, d, crit, silent);
  };
  const _ke = killEnemy;
  killEnemy = function (e) {
    const B = bxB();
    if (B && e.type === 'bmanu') { e.hp = 1; e.ko = 6; e.sleep = true; addText(e.x, e.y - 30, 'Manu ist k.o.!', '#ffb0e0', true); spark(e.x, e.y, '#ff9ad8', 14, 180, 3, 0.5); return; }
    _ke(e);
    if (B && e.type === 'bmax') {
      if (B.grab) bxRelease(false); B.fly = null;
      const mn = enemies.find(o => o.type === 'bmanu');
      if (e.held) { bxBreakPillar(e.held, e.x, e.y, null); e.held = null; } B.rolls = [];
      B.corpse = { x: e.x, y: e.y, face: e.face, m: e.m, t: 0, r: e.r, manu: mn ? { x: mn.x, y: mn.y } : { x: e.x - 40, y: e.y - 90 } };
      B.blobs = []; B.peels = []; B.puddles = []; hazards = []; ebullets = []; B.scrCharge = null; B.scrShot = null; B.won = true; B.time = roomTime;
      addText(e.x, e.y - 130, 'Uff… meine Schale…', '#ffe08a', true);
    }
  };
}
/* --- Spieler: gepackt, geworfen, ausgerutscht, verlangsamt --- */
function bxHurt(dmg) { const iv = p.inv; p.inv = 0; hurtPlayer(dmg); if (state === 'play') p.inv = Math.max(p.inv, Math.min(iv, 0.3)); }
{
  const _up = updatePlayer;
  updatePlayer = function (dt) {
    const B = bxB(); if (!B) return _up(dt);
    if (B.grab) { bxUpdateGrab(dt); return; }
    if (B.fly) {
      const F = B.fly; F.t += dt; const k = clamp(F.t / F.T, 0, 1);
      p.x = F.x0 + (F.x1 - F.x0) * k; p.y = F.y0 + (F.y1 - F.y0) * k; p.inv = Math.max(p.inv, 0.2); p.flyH = Math.sin(k * Math.PI) * 90; p.spinA = k * TAU * 1.5 * (F.x1 > F.x0 ? 1 : -1);
      if (k >= 1) {
        B.fly = null; p.flyH = 0; p.spinA = 0; p.inv = 0; bxHurt(F.dmg); if (state !== 'play') return;
        shake = 14; sfx('boom'); spark(p.x, p.y + 10, '#c9a27a', 16, 200, 4, 0.5); effects.push({ type: 'ring', x: p.x, y: p.y + 10, r: 50, life: 0.35, max: 0.35, col: '200,170,120' }); addDecal(p.x, p.y + 12, 22, '#140d08');
        addText(p.x, p.y - 50, pick(['KLATSCH!', 'Aua!', 'Bruchlandung!']), '#ffffff', true); B.stun = 0.4; p.inv = 0.8;
      }
      return;
    }
    if (B.stun > 0) { B.stun -= dt; p.inv = Math.max(0, p.inv - dt); p.moving = false; return; }
    if (B.slip) {
      const S = B.slip; S.t -= dt; p.x += S.vx * dt; p.y += S.vy * dt; S.vx *= 0.97; S.vy *= 0.97; clampRoom(p, false); p.spinA = (p.spinA || 0) + dt * 14; p.inv = Math.max(0, p.inv - dt); p.moving = true;
      if (S.t <= 0) { B.slip = null; p.spinA = 0; }
      return;
    }
    const q = bxPeelHit(p, 17);
    if (q) {
      const inp = getInput(), mag = Math.hypot(inp.x, inp.y) || 1, ax = mag > 0.1 ? inp.x / mag : 0, ay = mag > 0.1 ? inp.y / mag : -1;
      B.slip = { vx: ax * 330, vy: ay * 330, t: 0.62 }; addText(p.x, p.y - 44, pick(['Hoppla!', 'Uiii!', 'Huch!']), '#ffe14a', true); sfx('throw');
      return;
    }
    let slow = false; for (const u of B.puddles) if (u.slow && Math.hypot(u.x - p.x, (u.y - p.y - 10) / 0.62) < u.r) { slow = true; break; }
    if (slow) { const sp = p.speed; p.speed *= 0.58; try { _up(dt); } finally { p.speed = sp; } if (p.moving && Math.random() < dt * 8) parts.push({ x: p.x + rand(-6, 6), y: p.y + 14, vx: 0, vy: -10, life: 0.4, max: 0.4, col: 'rgba(255,120,200,.6)', size: 4 }); return; }
    _up(dt);
  };
}
function bxUpdateGrab(dt) {
  const B = bxB(), G = B.grab, e = G.e;
  if (!e || e.hp <= 0) { bxRelease(false); return; }
  const H = bxHandPos(e); p.x = H.x; p.y = H.y + 4; p.inv = Math.max(p.inv, 0.15); p.moving = false;
  G.t -= dt; G.tick -= dt;
  // Rütteln: jeder Richtungswechsel des Sticks / jede Taste befreit schneller
  const inp = getInput(), dir = Math.abs(inp.x) > Math.abs(inp.y) ? (inp.x > 0.3 ? 1 : inp.x < -0.3 ? 2 : 0) : (inp.y > 0.3 ? 3 : inp.y < -0.3 ? 4 : 0);
  if (dir && dir !== G.last) { G.t -= 0.2; G.n++; if (G.n % 2 === 0) addText(p.x + rand(-14, 14), p.y - 40, pick(['Zappel!', 'Rüttel!', 'Lass los!']), '#ffffff', false); }
  if (dir) G.last = dir;
  if (G.tick <= 0) { G.tick = 0.5; const was = p.hp; bxHurt(G.dmg); if (state !== 'play') return; if (p.hp < was) addText(p.x, p.y - 56, 'QUETSCH!', '#ffb04a', true); shake = Math.max(shake, 6); }
  if (G.t <= 0) { G.free = G.n >= 6 && !G.toss; bxRelease(G.toss && G.n < 8); }
}
/* --- Kleckse, Schalen, Pfützen --- */
function bxTick(dt) {
  const B = bxB(); if (!B) return;
  for (let i = B.blobs.length - 1; i >= 0; i--) {
    const b = B.blobs[i]; b.t += dt;
    if (b.t >= b.T) {
      B.blobs.splice(i, 1);
      if (Math.hypot(b.x1 - p.x, (b.y1 - p.y - 8) / 0.75) < b.r + p.r * 0.4) hurtPlayer(b.dmg);
      if (state !== 'play') return;
      B.puddles.push({ x: b.x1, y: b.y1, r: b.big ? b.r * 0.95 : b.r * 0.9, col: b.col, life: b.big ? 5 : 1.8, max: b.big ? 5 : 1.8, slow: b.big, seed: b.seed });
      if (B.puddles.length > 30) B.puddles.shift();
      for (let k = 0; k < (b.big ? 10 : 4); k++) parts.push({ x: b.x1, y: b.y1, vx: rand(-140, 140), vy: rand(-140, 40), life: 0.4, max: 0.4, col: b.col, size: rand(3, 6) });
      if (b.big) { sfx('hit'); effects.push({ type: 'ring', x: b.x1, y: b.y1, r: b.r * 1.2, life: 0.3, max: 0.3, col: hexRgb(b.col) }); }
    }
  }
  for (let i = B.puddles.length - 1; i >= 0; i--) { const u = B.puddles[i]; u.life -= dt; if (u.life <= 0) B.puddles.splice(i, 1); }
  for (let i = B.peels.length - 1; i >= 0; i--) { const q = B.peels[i]; if (q.t < q.T) q.t += dt; else { q.life -= dt; if (q.life <= 0) B.peels.splice(i, 1); } }
  if (B.corpse) B.corpse.t += dt;
  if (B.gfx) { B.gfx.t += dt; if (B.gfx.t > 0.9) B.gfx = null; }
  if (B.flashT > 0) B.flashT -= dt;
  B.hearts = B.hearts || [];
  if (B.grab) { B.heartT -= dt; if (B.heartT <= 0) { B.heartT = 0.32; const e = B.grab.e, M = bxMaxDims(e); B.hearts.push({ x: e.x + rand(-18, 18), y: M.fy + (M.shY - 40) * M.sc, t: 0, vx: rand(-20, 20), s: rand(0.8, 1.3) }); } }
  for (let i = B.hearts.length - 1; i >= 0; i--) { const h = B.hearts[i]; h.t += dt; h.x += h.vx * dt; h.y -= 46 * dt; if (h.t > 1.1) B.hearts.splice(i, 1); }
  bxScreenTick(B, dt);
  bxPillarTick(B, dt);
}
/* ================= Pfeiler: Max reißt sie aus dem Boden ================= */
function bxMakePillars() { return [[R.x + 385, R.y + 300], [R.x + 105, R.y + 520], [R.x + 395, R.y + 625]].map(([x, y]) => ({ x, y, r: 21, st: 'up', t: 0 })); }
function bxNearPillar(e) { const B = bxB(); let best = null, bd = 1e9; for (const q of B.pillars || []) if (q.st === 'up') { const d = Math.hypot(q.x - e.x, q.y - e.y); if (d < bd) { bd = d; best = q; } } return best; }
function bxDust(x, y, n, col) { for (let i = 0; i < n; i++) parts.push({ x: x + rand(-18, 18), y: y + rand(-8, 8), vx: rand(-130, 130), vy: rand(-150, -20), life: 0.6, max: 0.6, col: col || 'rgba(170,150,120,.75)', size: rand(4, 8) }); }
function bxBreakPillar(q, x, y, txt) {
  q.st = 'gone'; q.t = 16; q.hx = x; q.hy = y; bxDust(x, y, 18); spark(x, y - 20, '#c9b89a', 16, 220, 4, 0.5); shake = Math.max(shake, 10); sfx('boom');
  for (let i = 0; i < 10; i++) parts.push({ x: x + rand(-14, 14), y: y - rand(0, 40), vx: rand(-200, 200), vy: rand(-260, -60), life: 0.8, max: 0.8, col: '#8a8076', size: rand(4, 7) });
  if (txt) addText(x, y - 80, txt, '#ffd34d', true);
}
function bxPillarBody(g, x, y, ang, hl, r, rot, glow) { // liegender Pfeiler (Walze), quer zu ang
  g.save(); g.translate(x, y); g.rotate(ang);
  if (glow) { g.shadowColor = 'rgba(255,80,50,.8)'; g.shadowBlur = 14; }
  const gr = g.createLinearGradient(-r, 0, r, 0); gr.addColorStop(0, '#9a9286'); gr.addColorStop(0.45, '#cfc6b6'); gr.addColorStop(1, '#6a6258');
  g.fillStyle = gr; g.fillRect(-r, -hl, r * 2, hl * 2); g.shadowBlur = 0; g.lineWidth = 2; g.strokeStyle = '#2a2420'; g.strokeRect(-r, -hl, r * 2, hl * 2);
  g.strokeStyle = 'rgba(40,30,20,.45)'; g.lineWidth = 1.5; // Rillen drehen sich beim Rollen
  for (let i = 0; i < 4; i++) { const xx = ((i * r * 0.55 + rot * r) % (r * 2.2)) - r * 1.1; if (Math.abs(xx) < r - 1) { g.beginPath(); g.moveTo(xx, -hl + 2); g.lineTo(xx, hl - 2); g.stroke(); } }
  for (const sy of [-1, 1]) { g.fillStyle = '#857c70'; g.beginPath(); g.ellipse(0, sy * hl, r + 3, 6, 0, 0, TAU); g.fill(); g.strokeStyle = '#2a2420'; g.lineWidth = 2; g.stroke(); }
  g.fillStyle = '#ffd83a'; g.globalAlpha = 0.55; g.beginPath(); g.arc(0, 0, 6, 0.6, Math.PI - 0.6); g.lineWidth = 3; g.strokeStyle = '#ffd83a'; g.stroke(); g.globalAlpha = 1;
  g.restore();
}
function bxPillarStand(g, q) { // stehender Pfeiler
  const k = q.st === 'rise' ? clamp(1 - q.t / 1.0, 0, 1) : 1, H = 74 * k, r = q.r, x = q.x, y = q.y;
  g.save();
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + 4, y + 4, r + 8, 9, 0, 0, TAU); g.fill();
  g.fillStyle = '#5a5248'; g.beginPath(); g.ellipse(x, y, r + 6, 9, 0, 0, TAU); g.fill(); g.strokeStyle = '#2a2420'; g.lineWidth = 2; g.stroke();
  const gr = g.createLinearGradient(x - r, 0, x + r, 0); gr.addColorStop(0, '#8a8276'); gr.addColorStop(0.4, '#cfc6b6'); gr.addColorStop(1, '#5e564c');
  g.fillStyle = gr; g.fillRect(x - r, y - H, r * 2, H); g.strokeRect(x - r, y - H, r * 2, H);
  g.strokeStyle = 'rgba(40,30,20,.4)'; g.lineWidth = 1.2; for (let yy = y - 18; yy > y - H + 6; yy -= 18) { g.beginPath(); g.moveTo(x - r, yy); g.lineTo(x + r, yy); g.stroke(); }
  g.beginPath(); g.moveTo(x - 6, y - H * 0.55); g.lineTo(x - 2, y - H * 0.45); g.lineTo(x - 7, y - H * 0.32); g.stroke();
  g.fillStyle = '#9a9286'; g.fillRect(x - r - 4, y - H - 8, r * 2 + 8, 9); g.strokeStyle = '#2a2420'; g.lineWidth = 2; g.strokeRect(x - r - 4, y - H - 8, r * 2 + 8, 9);
  g.fillStyle = '#d8d0c0'; g.beginPath(); g.ellipse(x, y - H - 8, r + 4, 5, 0, 0, TAU); g.fill(); g.stroke();
  if (q.st === 'rise') bxDustFloor(g, x, y);
  g.restore();
}
function bxDustFloor(g, x, y) { g.fillStyle = 'rgba(160,140,110,.35)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + Math.sin(time * 7 + i * 2) * 26, y + Math.cos(time * 5 + i) * 6, 7 + i, 0, TAU); g.fill(); } }
function bxDrawPillarsFloor(B) {
  for (const c of B.cracks || []) { // Risse im Boden nach dem Schlag
    ctx.save(); ctx.globalAlpha = clamp(c.life / 1.5, 0, 1) * 0.8; ctx.translate(c.x, c.y); ctx.rotate(c.ang); ctx.strokeStyle = '#1a120a'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(10, 0); for (let i = 1; i <= 10; i++) ctx.lineTo(10 + i * c.L / 10, Math.sin(i * 2.7 + c.seed) * 9); ctx.stroke();
    ctx.lineWidth = 2; for (let i = 2; i < 10; i += 3) { const bx = 10 + i * c.L / 10, by = Math.sin(i * 2.7 + c.seed) * 9; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 14, by + (i % 2 ? 16 : -16)); ctx.stroke(); }
    ctx.restore();
  }
  for (const q of B.pillars || []) {
    if (q.st === 'up' || q.st === 'rise') bxPillarStand(ctx, q);
    else { ctx.fillStyle = 'rgba(10,6,3,.55)'; ctx.beginPath(); ctx.ellipse(q.x, q.y, q.r + 6, 9, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#6a6258'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(q.x + Math.cos(i * 1.3) * (q.r + 8), q.y + Math.sin(i * 1.3) * 8, 3, 0, TAU); ctx.fill(); } }
  }
  const e = bxMax();
  if (e && (e.state === 'psmash' || e.state === 'proll')) { // Vorwarnung
    const sm = e.state === 'psmash', L = sm ? (e.ph === 2 ? 290 : 250) : 700, Wd = sm ? 70 : 110, al = 0.2 + Math.sin(time * 22) * 0.08;
    ctx.save(); ctx.translate(e.x, e.y + 20); ctx.rotate(e.ang); ctx.fillStyle = `rgba(255,60,40,${al})`; ctx.fillRect(10, -Wd / 2, L, Wd);
    ctx.strokeStyle = 'rgba(255,90,60,.7)'; ctx.lineWidth = 2; ctx.setLineDash([10, 7]); ctx.strokeRect(10, -Wd / 2, L, Wd); ctx.setLineDash([]); ctx.restore();
  }
}
function bxDrawRolls(B) { for (const o of B.rolls || []) bxPillarBody(ctx, o.x, o.y - 10, o.ang, o.hl, o.r, o.rot, false); }
function bxDrawHeld(e, D) { // Pfeiler in Max’ Händen
  const q = e.held; if (!q) return;
  const top = D.fy + (D.shY - 62) * D.sc;
  if (e.state === 'rip') { const k = bxEase(e.pk / 0.95), x = q.x + (e.x - q.x) * k, y = (q.y - 37) + (top - 6 - (q.y - 37)) * k + Math.sin(time * 40) * (1 - k) * 2; bxPillarBody(ctx, x, y, (1 - k) * Math.PI / 2 + Math.PI / 2, 37 + 8 * k, q.r, 0, false); if (k < 0.5) bxDustFloor(ctx, q.x, q.y); }
  else if (e.state === 'psmash') bxPillarBody(ctx, e.x + Math.sin(time * 30) * 1.5, top - 8, Math.PI / 2, 46, q.r, 0, true);
  else if (e.state === 'proll') bxPillarBody(ctx, e.x + Math.cos(e.ang) * 34, D.fy + (D.shY + 16) * D.sc + Math.sin(e.ang) * 20, e.ang, 46, q.r, 0, true);
}
function bxPillarTick(B, dt) {
  if (!B.pillars) B.pillars = bxMakePillars();
  B.cracks = B.cracks || []; B.rolls = B.rolls || [];
  for (let i = B.cracks.length - 1; i >= 0; i--) { B.cracks[i].life -= dt; if (B.cracks[i].life <= 0) B.cracks.splice(i, 1); }
  const e = bxMax();
  if (e && e.held && !['rip', 'psmash', 'proll', 'cut'].includes(e.state)) { bxBreakPillar(e.held, e.x, e.y - 20, null); e.held = null; }
  for (const q of B.pillars) {
    if (q.st === 'gone') { q.t -= dt; if (q.t <= 0 && Math.hypot(p.x - q.x, p.y - q.y) > 50 && (!e || Math.hypot(e.x - q.x, e.y - q.y) > 70)) { q.st = 'rise'; q.t = 1.0; sfx('door'); } }
    else if (q.st === 'rise') { q.t -= dt; if (Math.random() < 0.4) bxDust(q.x, q.y, 1); if (q.t <= 0) q.st = 'up'; }
    if (q.st !== 'up') continue;
    // Zwerg kann nicht durch Pfeiler laufen
    { const dx = p.x - q.x, dy = (p.y - q.y) * 1.4, dd = Math.hypot(dx, dy), mn = q.r + p.r * 0.7; if (dd < mn && dd > 0.01 && !B.grab && !B.fly) { p.x = q.x + dx / dd * mn; p.y = q.y + dy / dd * mn / 1.4; } }
    if (e && e.hp > 0 && e.state !== 'topil' && e.state !== 'rip' && e.state !== 'transform') {
      const dx = e.x - q.x, dy = (e.y + e.r * 0.6 - q.y) * 1.4, dd = Math.hypot(dx, dy), mn = q.r + e.r * 0.75;
      if (dd < mn) {
        if (e.state === 'lunge') { bxBreakPillar(q, q.x, q.y, 'BONK! Pfeiler!'); e.state = 'dizzy'; e.t = 1.5; e.pk = 0; e.slide = 0; addText(e.x, e.y - 130, 'Aua…', '#ffe08a', true); }
        else if (e.state === 'charge') { bxBreakPillar(q, q.x, q.y, 'KRACH!'); e.state = 'dizzy'; e.t = 1.3; e.pk = 0; e.slide = 0; }
        else if (dd > 0.01) { e.x = q.x + dx / dd * mn; e.y = q.y + dy / dd * mn / 1.4 - e.r * 0.6; }
      }
    }
  }
  for (let i = B.rolls.length - 1; i >= 0; i--) { // rollende Pfeiler
    const o = B.rolls[i]; o.t += dt; let cx = Math.cos(o.ang), cy = Math.sin(o.ang);
    o.x += cx * o.spd * dt; o.y += cy * o.spd * dt; o.rot += o.spd * dt / o.r;
    if (Math.random() < 0.5) bxDust(o.x, o.y, 1);
    let wall = false;
    if (o.x < R.x + o.r || o.x > R.x + R.w - o.r) { wall = true; o.x = clamp(o.x, R.x + o.r, R.x + R.w - o.r); cx = -cx; }
    if (o.y < R.y + 30 || o.y > R.y + R.h - o.r) { wall = true; o.y = clamp(o.y, R.y + 30, R.y + R.h - o.r); cy = -cy; }
    if (wall) { shake = Math.max(shake, 6); sfx('hit'); if (o.b > 0) { o.b--; o.ang = Math.atan2(cy, cx); o.hit = false; addText(o.x, o.y - 40, 'Bumm!', '#ffd34d', false); } else { B.rolls.splice(i, 1); bxBreakPillar(o.q, o.x, o.y, 'KRACH!'); continue; } }
    if (o.t > 6) { B.rolls.splice(i, 1); bxBreakPillar(o.q, o.x, o.y, null); continue; }
    // Treffer: Abstand zur Walze (quer zur Laufrichtung)
    const px = -Math.sin(o.ang), py = Math.cos(o.ang), rx = p.x - o.x, ry = p.y - o.y, along = clamp(rx * px + ry * py, -o.hl, o.hl), qx = o.x + px * along, qy = o.y + py * along;
    if (!o.hit && Math.hypot(p.x - qx, p.y - qy) < o.r + p.r * 0.7 && !B.grab && !B.fly) { o.hit = true; hurtPlayer(o.dmg); p.x += Math.cos(o.ang) * 30; p.y += Math.sin(o.ang) * 30; addText(p.x, p.y - 40, 'PLATT!', '#ff7a5a', true); }
    for (const mn of enemies) if (mn.type === 'bmanu' && !(mn.ko > 0)) { const mx = mn.x - o.x, my = mn.y + 20 - o.y, al = clamp(mx * px + my * py, -o.hl, o.hl); if (Math.hypot(mn.x - (o.x + px * al), mn.y + 20 - (o.y + py * al)) < o.r + 14) { addText(mn.x, mn.y - 40, 'Manu: Aua!', '#ffb0e0', true); damageEnemy(mn, mn.hp + 1); } }
  }
}
/* --- Manus Farbattacke: klatscht ab und zu Farbe direkt auf den Bildschirm --- */
function bxManuSrc(B) {
  const mn = enemies.find(o => o.type === 'bmanu');
  if (mn) return mn.ko > 0 ? null : { x: mn.x + mn.face * 16, y: mn.y, mn };
  const e = bxMax(); if (!e || e.ph !== 1 || B.detached || e.state === 'transform' || e.state === 'intro') return null;
  const D = bxMaxDims(e); return { x: e.x - e.face * (D.shW + 3) * D.sc, y: D.fy + (D.shY - 10) * D.sc };
}
function bxScreenTick(B, dt) {
  B.scr = B.scr || []; for (let i = B.scr.length - 1; i >= 0; i--) { const s = B.scr[i]; s.t += dt; if (s.t >= s.life) B.scr.splice(i, 1); }
  if (B.scrShot) { const S = B.scrShot; S.t += dt; if (S.t >= S.T) { B.scrShot = null; bxSplatScreen(B, S.col); } }
  if (B.won) return;
  const e = bxMax(), P2 = e && e.ph === 2;
  if (B.scrCharge) {
    const C = B.scrCharge, src = bxManuSrc(B); C.t -= dt;
    if (!src || (C.mn && C.mn.hp < C.hp0 - C.mn.maxHp * 0.07)) { // getroffen: Attacke abgebrochen
      if (src) addText(src.x, src.y - 30, 'Pfff! Verschluckt…', '#ffb0e0', true);
      B.scrCharge = null; B.scrT = 6; return;
    }
    C.x = src.x; C.y = src.y;
    if (C.t <= 0) { B.scrCharge = null; B.scrShot = { x0: src.x, y0: src.y, t: 0, T: 0.4, col: C.col }; B.scrT = P2 ? rand(9, 12) : rand(13, 16); sfx('shoot'); }
    return;
  }
  B.scrT = (B.scrT == null ? 8 : B.scrT) - dt;
  if (B.scrT <= 0 && !B.grab && !B.fly) {
    const src = bxManuSrc(B); if (!src) { B.scrT = 2; return; }
    B.scrCharge = { t: 1.1, T: 1.1, x: src.x, y: src.y, col: pick(BX_PAINT), mn: src.mn || null, hp0: src.mn ? src.mn.hp : 0 };
    addText(src.x, src.y - 34, src.mn ? 'Bzzz… Augen zu!' : 'Manu: Achtung, Farbe!', '#ff9ad8', true); sfx('alarm');
  }
}
function bxSplatScreen(B, col) {
  shake = Math.max(shake, 6); sfx('hit');
  const n = 3, used = [];
  for (let i = 0; i < n; i++) {
    let x, y, tries = 0;
    do { x = rand(R.x + 50, R.x + R.w - 50); y = rand(R.y + 80, R.y + R.h - 80); tries++; }
    while (tries < 30 && (Math.hypot(x - p.x, y - p.y) < 85 || used.some(u => Math.hypot(u[0] - x, u[1] - y) < 150)));
    used.push([x, y]);
    const r = rand(78, 112), c = i === 0 ? col : pick(BX_PAINT), blobs = [], drips = [];
    for (let k = 0; k < 9; k++) { const a = rand(0, TAU), d = r * rand(0.25, 0.75); blobs.push([Math.cos(a) * d, Math.sin(a) * d, r * rand(0.28, 0.5)]); }
    for (let k = 0; k < 7; k++) { const a = rand(0, TAU), d = r * rand(1.0, 1.5); blobs.push([Math.cos(a) * d, Math.sin(a) * d, rand(5, 11)]); }
    for (let k = 0; k < 3; k++) drips.push([rand(-r * 0.6, r * 0.6), rand(6, 10), rand(40, 110)]);
    B.scr.push({ x, y, r, col: c, blobs, drips, t: 0, life: 4.2, rot: rand(0, TAU) });
  }
  toast('{warn} Manu hat dich vollgekleckst!', '#ff9ad8');
}
function bxDrawScreen(B) {
  if (B.flashT > 0) { ctx.save(); ctx.globalAlpha = clamp(B.flashT * 3.5, 0, 0.55); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (B.gfx) bxDrawGrabFx(B.gfx);
  if (B.scrShot) { // Klecks fliegt auf die Kamera zu und wird riesig
    const S = B.scrShot, k = clamp(S.t / S.T, 0, 1), x = S.x0 + (W / 2 - S.x0) * k * 0.6, y = S.y0 + (H / 2 - S.y0) * k * 0.6, r = 8 + k * k * 110;
    ctx.save(); ctx.globalAlpha = 0.95; ctx.fillStyle = S.col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, TAU); ctx.fill(); ctx.restore();
  }
  if (!B.scr || !B.scr.length) return;
  ctx.save();
  for (const s of B.scr) {
    const a = Math.min(1, (s.life - s.t) / 1.3) * 0.94, pop = s.t < 0.12 ? 0.6 + s.t / 0.12 * 0.4 : 1, dr = clamp((s.t - 0.4) / 3, 0, 1);
    ctx.globalAlpha = a; ctx.save(); ctx.translate(s.x, s.y); ctx.scale(pop, pop); ctx.fillStyle = s.col;
    ctx.beginPath(); ctx.arc(0, 0, s.r * 0.62, 0, TAU); ctx.fill();
    for (const [bx, by, br] of s.blobs) { ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.fill(); }
    for (const [dx, dw, dl] of s.drips) { const L = s.r * 0.4 + dl * dr; ctx.beginPath(); ctx.moveTo(dx - dw / 2, 0); ctx.lineTo(dx - dw / 2, L); ctx.arc(dx, L, dw / 2, Math.PI, 0, true); ctx.lineTo(dx + dw / 2, 0); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.ellipse(-s.r * 0.22, -s.r * 0.24, s.r * 0.22, s.r * 0.12, -0.6, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.beginPath(); ctx.arc(s.r * 0.15, s.r * 0.18, s.r * 0.35, 0, TAU); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
function bxHeart(g, x, y, r) {
  g.beginPath(); g.moveTo(x, y + r * 0.9); g.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.7, y - r * 1.3, x, y - r * 0.45); g.bezierCurveTo(x + r * 0.7, y - r * 1.3, x + r * 1.5, y - r * 0.1, x, y + r * 0.9); g.closePath();
  g.fillStyle = '#ff4f8a'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#5a0a24'; g.stroke(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(x - r * 0.45, y - r * 0.45, r * 0.22, 0, TAU); g.fill();
}
function bxAnger(g, x, y, r) { // rotes Ärger-Zeichen wie auf der Vorlage
  g.save(); g.translate(x, y); g.strokeStyle = '#e8202a'; g.lineWidth = r * 0.32; g.lineCap = 'round';
  for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); g.beginPath(); g.moveTo(r * 0.25, -r); g.quadraticCurveTo(r * 0.3, -r * 0.3, r, -r * 0.25); g.stroke(); g.restore(); }
  g.restore();
}
function bxDrawGrabFx(F) { // Comic-Einschlag beim Zupacken
  const t = F.t, k = t < 0.12 ? t / 0.12 * 1.25 : t < 0.25 ? 1.25 - (t - 0.12) / 0.13 * 0.25 : 1, a = clamp((0.9 - t) / 0.3, 0, 1);
  ctx.save(); ctx.translate(F.x, F.y); ctx.globalAlpha = a;
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 14; i++) { const an = i / 14 * TAU + 0.1, r0 = 46 + t * 90, r1 = r0 + 26; ctx.beginPath(); ctx.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); ctx.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); ctx.stroke(); }
  ctx.rotate(F.ang); ctx.scale(k * 1.2, k * 1.2);
  const spike = (R1, R2, n) => { ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const an = i / (n * 2) * TAU, r = i % 2 ? R2 : R1 * (0.9 + ((i * 37) % 7) / 30); ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r * 0.8); } ctx.closePath(); };
  spike(58, 30, 12); ctx.fillStyle = '#ff3a2a'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#1a0e06'; ctx.stroke();
  spike(44, 24, 12); ctx.fillStyle = '#ffd83a'; ctx.fill();
  ctx.font = '900 21px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 5; ctx.strokeStyle = '#1a0e06'; ctx.strokeText('GEPACKT!', 0, 1); ctx.fillStyle = '#ffffff'; ctx.fillText('GEPACKT!', 0, 1);
  ctx.restore();
}
function bxDrawScrCharge(B) {
  const C = B.scrCharge; if (!C) return;
  const k = 1 - C.t / C.T, r = 4 + k * 13 + Math.sin(time * 30) * 1.2;
  ctx.save(); ctx.strokeStyle = `rgba(255,120,200,${0.4 + k * 0.5})`; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.arc(C.x, C.y, 24 + (1 - k) * 18, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = C.col; ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(C.x, C.y - 2, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(C.x - r * 0.35, C.y - 2 - r * 0.35, r * 0.3, 0, TAU); ctx.fill();
  ctx.restore();
}
{
  const _u = update;
  update = function (dt) {
    _u(dt);
    const B = bxB(); if (!B) return;
    if (state === 'play') bxTick(dt);
    else if (state === 'bxlose') bxCutTick(dt);
  };
}
/* --- Zeichnen --- */
{
  const _dlf = drawLiveFloor;
  drawLiveFloor = function () {
    _dlf();
    const B = bxB(); if (!B) return;
    bxDrawDoor(B);
    bxDrawPillarsFloor(B);
    for (const u of B.puddles) bxSplat(ctx, u.x, u.y, u.r, u.col, u.seed, clamp(u.life / 0.6, 0, 1) * (u.slow ? 0.85 : 0.75));
    for (const q of B.peels) if (q.t >= q.T) bxPeel(ctx, q.x, q.y, 1.1, q.rot);
    for (const b of B.blobs) { const k = clamp(b.t / b.T, 0, 1); ctx.strokeStyle = `rgba(${hexRgb(b.col)},${0.35 + k * 0.5})`; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.ellipse(b.x1, b.y1, b.r, b.r * 0.62, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = `rgba(${hexRgb(b.col)},${0.08 + k * 0.18})`; ctx.beginPath(); ctx.ellipse(b.x1, b.y1, b.r * k, b.r * 0.62 * k, 0, 0, TAU); ctx.fill(); }
    const e = bxMax();
    if (e && (e.state === 'wind' || e.state === 'aim')) { // Vorwarnung: Ansprung / Sturmlauf
      const len = e.state === 'aim' ? 600 : (e.ph === 2 ? 230 : 170), w = e.state === 'aim' ? 70 : 60, al = 0.18 + Math.sin(time * 24) * 0.08;
      ctx.save(); ctx.translate(e.x, e.y + 20); ctx.rotate(e.ang); ctx.fillStyle = `rgba(255,70,40,${al})`; ctx.fillRect(0, -w / 2, len, w);
      ctx.strokeStyle = 'rgba(255,90,60,.7)'; ctx.lineWidth = 2; ctx.setLineDash([10, 7]); ctx.lineDashOffset = -time * 90; ctx.strokeRect(0, -w / 2, len, w); ctx.setLineDash([]); ctx.restore();
    }
    if (B.corpse) bxDrawCorpse(B.corpse);
  };
  const _dr = runeDraw;
  runeDraw = function () {
    _dr();
    const B = bxB(); if (!B) return;
    bxDrawRolls(B);
    bxDrawScrCharge(B);
    for (const h of B.hearts || []) { ctx.save(); ctx.globalAlpha = Math.min(1, (1.1 - h.t) / 0.4); ctx.translate(h.x, h.y); ctx.scale(h.s * (h.t < 0.15 ? h.t / 0.15 : 1), h.s * (h.t < 0.15 ? h.t / 0.15 : 1)); bxHeart(ctx, 0, 0, 7); ctx.restore(); }
    for (const b of B.blobs) { // fliegende Kleckse im Bogen
      const k = clamp(b.t / b.T, 0, 1), x = b.x0 + (b.x1 - b.x0) * k, y = b.y0 + (b.y1 - b.y0) * k - Math.sin(k * Math.PI) * (b.big ? 120 : 36), s = b.big ? 9 : 5.5;
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(b.x0 + (b.x1 - b.x0) * k, b.y0 + (b.y1 - b.y0) * k + 6, s, s * 0.4, 0, 0, TAU); ctx.fill();
      ctx.save(); ctx.translate(x, y); ctx.rotate(time * 8 + b.seed);
      ctx.beginPath(); ctx.ellipse(0, 0, s * 1.15, s * 0.9, 0, 0, TAU); ctx.fillStyle = b.col; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = OL; ctx.stroke();
      ctx.beginPath(); ctx.arc(s * 0.9, s * 0.5, s * 0.35, 0, TAU); ctx.fillStyle = b.col; ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(-s * 0.35, -s * 0.3, s * 0.35, s * 0.2, -0.4, 0, TAU); ctx.fill(); ctx.restore();
    }
    for (const q of B.peels) if (q.t < q.T) { const k = q.t / q.T, x = q.x0 + (q.x - q.x0) * k, y = q.y0 + (q.y - q.y0) * k - Math.sin(k * Math.PI) * 90; ctx.save(); ctx.translate(x, y); ctx.rotate(k * 9); bxPeel(ctx, 0, 0, 0.9, 0); ctx.restore(); }
  };
  const _den = drawEnemy;
  drawEnemy = function (e) {
    if (e.type === 'bmax') return bxDrawMax(e);
    if (e.type === 'bmanu') return bxDrawManu(e);
    return _den(e);
  };
  const _dp = drawPlayer;
  drawPlayer = function () {
    const B = bxB(); if (!B || (!B.grab && !B.fly && !B.slip && !B.cut && !(B.stun > 0))) return _dp();
    ctx.save();
    if (B.cut && B.cut.hide) { ctx.restore(); return; }
    const h = p.flyH || 0;
    if (h) { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 14, 14, 5, 0, 0, TAU); ctx.fill(); }
    ctx.translate(p.x, p.y - h);
    if (B.grab) { const q = Math.sin(time * 18); ctx.scale(0.78 + q * 0.04, 1.12 - q * 0.04); ctx.rotate(Math.sin(time * 22) * 0.18); }
    else if (B.cut) { const C = B.cut; ctx.rotate(C.rot || 0); ctx.scale(C.sx || 1, C.sy || 1); }
    else if (B.stun > 0) { ctx.rotate(Math.sin(time * 30) * 0.1); }
    else if (p.spinA) ctx.rotate(p.spinA);
    ctx.translate(-p.x, -p.y);
    _dp();
    ctx.restore();
    if (B.stun > 0 || (B.cut && B.cut.stars)) for (let i = 0; i < 3; i++) { const a = time * 5 + i * TAU / 3; ctx.save(); ctx.translate(p.x + Math.cos(a) * 14, p.y - 34 + Math.sin(a) * 4); ctx.fillStyle = '#fff27a'; star5(ctx, 3, 1.3); ctx.fill(); ctx.restore(); }
    if (B.grab) { bxAnger(ctx, p.x + 14, p.y - 36 + Math.sin(time * 12) * 1.5, 6 + Math.abs(Math.sin(time * 8)) * 1.6); ctx.save(); ctx.globalAlpha = 0.6 + Math.sin(time * 10) * 0.35; drawRich(ctx, '◀ Rütteln! ▶', p.x, p.y + 34, '900 12px system-ui, sans-serif', '#ffffff', 'center'); ctx.restore(); }
  };
  const _hud = drawHUD;
  drawHUD = function () {
    const B = bxB(); if (!B) return _hud();
    bxDrawScreen(B);
    const x0 = 352, y0 = 58, y1 = 102;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(x0, y0, W - x0, y1 - y0); ctx.clip('evenodd'); _hud(); ctx.restore();
    const gr = ctx.createLinearGradient(0, 0, 0, 138); gr.addColorStop(0, 'rgba(10,6,3,.95)'); gr.addColorStop(0.75, 'rgba(10,6,3,.6)'); gr.addColorStop(1, 'rgba(10,6,3,0)');
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, W - x0, y1 - y0); ctx.clip(); ctx.fillStyle = gr; ctx.fillRect(x0, y0, W - x0, y1 - y0);
    hudText(`{skull} Boss · Stufe ${B.lvl}`, W - 14, 74, '800 12px system-ui, sans-serif', '#ffd83a', 'right');
    const e = bxMax(), ph = e ? e.ph : 2;
    for (let i = 1; i <= 2; i++) { const x = W - 14 - (2 - i) * 22 - 7, y = 90, cur = i === ph, done = i < ph || B.won; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.rect(-6.5, -6.5, 13, 13); ctx.fillStyle = done ? '#9be070' : cur ? '#ffd34d' : '#4a1512'; ctx.fill(); ctx.lineWidth = cur ? 2.4 : 1.4; ctx.strokeStyle = cur ? `rgba(255,240,180,${0.6 + Math.sin(time * 6) * 0.4})` : '#ff6a4a'; ctx.stroke(); ctx.restore(); }
    hudText('Phase', W - 14 - 50, 94, '800 10px system-ui, sans-serif', '#e9d2ad', 'right');
    ctx.restore();
    if (B.cut) bxDrawBubbles(B);
  };
  const _deb = drawEBullet;
  drawEBullet = function (b) {
    if (b.kind !== 'banana') return _deb(b);
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(time * 12 + (b.x + b.y) * 0.01); bxBanana(ctx, 20, 5); ctx.restore();
  };
}
function bxDrawMax(e) {
  const B = bxB(), D = bxMaxDims(e);
  if (e.alpha === 0) return;
  ctx.save();
  if (e.alpha != null) ctx.globalAlpha = e.alpha;
  if (e.hopS) D.sc *= e.hopS;
  if (e.spawnT > 0) ctx.globalAlpha = clamp(1 - e.spawnT / 1.0, 0.05, 1);
  if (e.state === 'wind') { // rotes Aufglühen hinter den erhobenen Pranken
    const gy = D.fy + (D.shY - 34) * D.sc, R0 = 74 * D.sc, gr = ctx.createRadialGradient(e.x, gy, 4, e.x, gy, R0); gr.addColorStop(0, `rgba(255,60,40,${0.5 + Math.sin(time * 24) * 0.15})`); gr.addColorStop(1, 'rgba(255,60,40,0)');
    ctx.fillStyle = gr; ctx.fillRect(e.x - R0, gy - R0, R0 * 2, R0 * 2);
  }
  if (e.state === 'lunge' || e.state === 'charge') { // Nachbilder beim Hechtsprung
    e.trail = e.trail || []; e.trail.push({ x: e.x, y: D.fy }); if (e.trail.length > 10) e.trail.shift();
    for (let i = 1; i < e.trail.length - 2; i += 4) { const T = e.trail[i]; ctx.save(); ctx.globalAlpha = 0.1 + i * 0.02; ctx.translate(T.x, T.y); ctx.scale(D.sc, D.sc); drawMaxFig(ctx, { t: e.anim || time, m: D.m, pose: e.pose || 'lunge', face: e.face || 1, fl: true }); ctx.restore(); }
  } else e.trail = null;
  ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.beginPath(); ctx.ellipse(e.x, D.fy, (34 + 14 * D.m) * D.sc, 10 * D.sc, 0, 0, TAU); ctx.fill();
  if (e.state === 'transform' || e.ph === 2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = 90 + Math.sin(time * 6) * 8; ctx.globalAlpha = e.state === 'transform' ? 0.6 : 0.22; ctx.drawImage(glowSpr('#ff9a2a'), e.x - r, e.y - 40 - r, r * 2, r * 2); ctx.restore(); }
  ctx.translate(e.x, D.fy); ctx.scale(D.sc, D.sc);
  const heldFirst = e.held && e.state === 'proll' && Math.sin(e.ang) < 0; if (heldFirst) { ctx.save(); ctx.globalAlpha = 1; bxDrawHeld(e, D); ctx.restore(); }
  drawMaxFig(ctx, { t: e.anim || time, m: D.m, pose: e.pose || 'idle', pk: e.pkN != null ? e.pkN : e.state === 'slam' ? e.pk / 1.25 : e.state === 'throw' ? e.pk / 0.45 : e.state === 'peel' ? e.pk / 0.9 : e.state === 'clap' ? e.pk / 0.9 : e.pk, face: e.face || 1, fl: e.flash > 0, manu: e.ph === 1 && !(B && B.detached), mthrow: B && B.mthrow > 0, col: B && B.manuCol });
  ctx.restore();
  if (e.held && !heldFirst) bxDrawHeld(e, D);
}
function bxDrawManu(e) {
  ctx.save();
  const ko = e.ko > 0, y = ko ? e.y + 26 : e.y;
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(e.x, e.y + 38, 17, 5, 0, 0, TAU); ctx.fill();
  if (!ko) { const gl = ctx.createRadialGradient(e.x, y, 4, e.x, y, 38); gl.addColorStop(0, 'rgba(255,110,200,.38)'); gl.addColorStop(1, 'rgba(255,110,200,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(e.x, y, 38, 0, TAU); ctx.fill(); }
  ctx.translate(e.x, y); ctx.scale(1.75, 1.75);
  drawManuFig(ctx, { t: time, face: e.face, mask: true, ko, fl: e.flash > 0 });
  ctx.restore();
  if (ko) for (let i = 0; i < 3; i++) { const a = time * 5 + i * TAU / 3; ctx.save(); ctx.translate(e.x + Math.cos(a) * 12, y - 14 + Math.sin(a) * 3); ctx.fillStyle = '#fff27a'; star5(ctx, 2.6, 1.1); ctx.fill(); ctx.restore(); }
  else { const w = 36, f = clamp(e.hp / e.maxHp, 0, 1); ctx.fillStyle = 'rgba(0,0,0,.65)'; rr(ctx, e.x - w / 2 - 1, e.y - 44, w + 2, 5, 2); ctx.fill(); ctx.fillStyle = '#ff6ab8'; rr(ctx, e.x - w / 2, e.y - 43, Math.max(1, w * f), 3, 1.5); ctx.fill(); }
}
function bxDrawCorpse(C) {
  // Max rutscht auf einer Bananenschale aus und liegt platt da, Manu fliegt heulend davon
  const k = clamp(C.t / 0.6, 0, 1), sc = 0.98 + 0.24 * C.m, fy = C.y + C.r * 0.78;
  ctx.save(); ctx.translate(C.x, fy);
  if (C.t < 0.9) { ctx.save(); ctx.translate(C.face * (20 + C.t * 160), -C.t * 140 + C.t * C.t * 200); ctx.rotate(C.t * 12); bxPeel(ctx, 0, 0, 1, 0); ctx.restore(); }
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(-C.face * 50 * k * sc, 0, (40 + 40 * k) * sc, 12 * sc, 0, 0, TAU); ctx.fill();
  ctx.rotate(-C.face * 1.45 * bxEase(k)); ctx.scale(sc, sc);
  drawMaxFig(ctx, { t: time, m: C.m, pose: 'dizzy', face: C.face });
  ctx.restore();
  const mt = C.t; if (mt < 3) { const mx = C.manu.x + mt * 60 * -C.face, my = C.manu.y - mt * 70; ctx.save(); ctx.translate(mx, my); ctx.scale(1.2, 1.2); drawManuFig(ctx, { t: time, face: -C.face, mask: C.m > 0.5 }); ctx.restore(); if (mt > 0.3 && mt < 2.4 && Math.floor(mt * 2) % 2 === 0) { ctx.globalAlpha = 0.9; drawRich(ctx, 'Maaax! 😭', mx, my - 26, '900 13px system-ui, sans-serif', '#ffb0e0', 'center'); ctx.globalAlpha = 1; } }
}
function bxDoorPos() { return { x: R.x + 130, y: R.y + 255 }; }
/* Bodenluke „MAX’ KAMMER“: im Kampf geschlossen, bei einer Niederlage geht sie auf */
function bxDrawDoor(B) {
  const D = bxDoorPos(), C = B.cut, op = C ? clamp(C.door || 0, 0, 1) : 0, w = 108, h = 62, x = D.x - w / 2, y = D.y - h / 2;
  ctx.save(); ctx.lineJoin = 'round';
  // Schild an einem Pfosten
  ctx.fillStyle = '#3a2416'; ctx.fillRect(D.x - 2, y - 34, 5, 30); ctx.strokeStyle = '#1a0e06'; ctx.lineWidth = 1; ctx.strokeRect(D.x - 2, y - 34, 5, 30);
  ctx.save(); ctx.translate(D.x, y - 38); ctx.rotate(-0.05 + Math.sin(time * 1.3) * 0.02); ctx.fillStyle = '#5a3a22'; rr(ctx, -44, -12, 88, 21, 4); ctx.fill(); ctx.strokeStyle = '#1a0e06'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffd83a'; ctx.font = '900 11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('MAX’ KAMMER', 0, -1); ctx.restore();
  // dezentes lila Leuchten aus den Ritzen
  { const gl = ctx.createRadialGradient(D.x, D.y, 10, D.x, D.y, w * 0.8); gl.addColorStop(0, `rgba(150,60,200,${0.16 + Math.sin(time * 2) * 0.05 + op * 0.25})`); gl.addColorStop(1, 'rgba(150,60,200,0)'); ctx.fillStyle = gl; ctx.fillRect(D.x - w, D.y - w, w * 2, w * 2); }
  // Steinrand
  ctx.fillStyle = 'rgba(0,0,0,.35)'; rr(ctx, x - 7, y - 4, w + 14, h + 14, 12); ctx.fill();
  ctx.fillStyle = '#6a6258'; rr(ctx, x - 7, y - 7, w + 14, h + 14, 12); ctx.fill(); ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x - 7 + i * (w + 14) / 6, y - 7); ctx.lineTo(x - 7 + i * (w + 14) / 6, y - 1); ctx.moveTo(x - 7 + i * (w + 14) / 6, y + h + 1); ctx.lineTo(x - 7 + i * (w + 14) / 6, y + h + 7); ctx.stroke(); }
  // Loch
  ctx.fillStyle = '#050304'; rr(ctx, x, y, w, h, 6); ctx.fill();
  if (op > 0) {
    ctx.save(); rr(ctx, x, y, w, h, 6); ctx.clip();
    const g2 = ctx.createRadialGradient(D.x, D.y + 8, 3, D.x, D.y, 60); g2.addColorStop(0, `rgba(140,50,180,${0.55 * op})`); g2.addColorStop(1, 'rgba(40,8,60,0)'); ctx.fillStyle = g2; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = `rgba(255,255,255,${0.12 * op})`; for (let i = 0; i < 4; i++) ctx.fillRect(x + 10, y + 8 + i * 11, w - 20, 2); // Treppenstufen
    if (!C || !C.armT) for (const ex of [-11, 11]) { ctx.fillStyle = `rgba(255,220,90,${op * (0.6 + Math.sin(time * 3) * 0.3)})`; ctx.beginPath(); ctx.ellipse(D.x + ex, D.y + 6, 3.4, Math.abs(Math.sin(time * 0.9)) > 0.08 ? 1.8 : 0.3, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  // Klappen: aufgeklappt liegen sie neben dem Loch
  const flap = (fx, fw, flip) => {
    if (fw < 0.5) return;
    ctx.fillStyle = flip ? '#2e1c10' : '#4a2e1a'; ctx.fillRect(fx, y, fw, h); ctx.strokeStyle = '#1a0e06'; ctx.lineWidth = 1.5; ctx.strokeRect(fx, y, fw, h);
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(fx, y + i * h / 4); ctx.lineTo(fx + fw, y + i * h / 4); ctx.stroke(); }
    ctx.fillStyle = '#5a5a62'; ctx.fillRect(fx, y + 9, fw, 4); ctx.fillRect(fx, y + h - 13, fw, 4);
  };
  const half = w / 2;
  if (op < 0.5) { const k = 1 - op * 2; flap(x, half * k, false); flap(x + w - half * k, half * k, false); }
  else { const k = (op - 0.5) * 2 * 0.85; flap(x - half * k - 7, half * k, true); flap(x + w + 7, half * k, true); }
  if (op === 0) { // gemalte Banane + Griff auf der geschlossenen Luke
    ctx.strokeStyle = '#1a0e06'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(D.x, y); ctx.lineTo(D.x, y + h); ctx.stroke();
    ctx.save(); ctx.translate(D.x, D.y); ctx.globalAlpha = 0.75; ctx.strokeStyle = '#ffd83a'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -12, 18, 0.5, Math.PI - 0.5); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = '#8a8a92'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(D.x - 6, D.y + 14, 4, 0, Math.PI); ctx.stroke(); ctx.beginPath(); ctx.arc(D.x + 6, D.y + 14, 4, 0, Math.PI); ctx.stroke();
  }
  // Max’ Arm greift aus der Luke nach dem Zwerg
  if (C && C.armT > 0 && !C.hide) {
    const k = clamp(C.armT / 0.5, 0, 1), sx = D.x + 6, sy = D.y + 6, tx = sx + (p.x - sx) * k, ty = sy + (p.y + 12 - sy) * k;
    ctx.lineCap = 'round'; ctx.strokeStyle = OL; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.strokeStyle = '#e9a27e'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(tx, ty); ctx.stroke();
    const mx = sx + (tx - sx) * 0.62, my = sy + (ty - sy) * 0.62; ctx.strokeStyle = '#111'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(mx, my - 2); ctx.lineTo(mx, my + 2); ctx.stroke();
    ctx.fillStyle = '#e9a27e'; ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(tx, ty, 8.5, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
/* --- Niederlage: Max zerrt den Zwerg in seine Kammer --- */
{
  const _pd = playerDied;
  playerDied = function () {
    const B = bxB(); if (!B) return _pd();
    const e = bxMax();
    state = 'bxlose'; joy = null; B.scrCharge = null; B.scrShot = null; B.scr = []; B.grab = null; B.fly = null; B.slip = null; B.blobs = []; hazards = []; ebullets = [];
    B.cut = { t: 0, ph: 0, rot: Math.PI / 2, stars: true, door: 0, said: {} };
    if (e) { e.state = 'cut'; e.boss = false; } // Boss-Leiste ausblenden, damit man die Szene sieht
    if (!e) { B.cut.t = 99; }
    p.hp = 0;
  };
}
/* Sprechblasen für die Kammer-Szene: bleiben lange genug stehen, damit man sie lesen kann */
function bxSay(C, k, who, txt, dur, kind) { if (C.said[k]) return; C.said[k] = 1; (C.bub = C.bub || []).push({ who, txt, dur, t: 0, kind: kind || 'talk' }); }
function bxSpeakerPos(who) {
  const B = bxB(), D = bxDoorPos(), e = enemies.find(o => o.type === 'bmax');
  if (who === 'p') return { x: p.x, y: p.y - 46 };
  if (who === 'max' && e) { const M = bxMaxDims(e); return { x: e.x, y: M.fy + (M.shY - 76) * M.sc }; }
  if (who === 'manu') { const o = enemies.find(q => q.type === 'bmanu'); if (o) return { x: o.x, y: o.y - 26 }; }
  return { x: D.x + 10, y: D.y - 40 };
}
function bxDrawImpact(C) { // Impact-Frame: Luke knallt zu
  const D = bxDoorPos(), k = 1 - C.impact / C.impT, inv = k > 0.33 && k < 0.62, bg = inv ? '#ffffff' : '#000000', fg = inv ? '#000000' : '#ffffff';
  ctx.save(); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = fg; // Speedlines, die auf die Luke zulaufen
  for (let i = 0; i < 46; i++) { const a = i / 46 * TAU + ((i * 97) % 13) * 0.02, r0 = 70 + ((i * 53) % 40), r1 = 900, wd = 0.012 + ((i * 31) % 5) * 0.004;
    ctx.beginPath(); ctx.moveTo(D.x + Math.cos(a) * r0, D.y + Math.sin(a) * r0); ctx.lineTo(D.x + Math.cos(a - wd) * r1, D.y + Math.sin(a - wd) * r1); ctx.lineTo(D.x + Math.cos(a + wd) * r1, D.y + Math.sin(a + wd) * r1); ctx.closePath(); ctx.fill(); }
  // Silhouette der Luke + Schild
  ctx.fillStyle = fg; rr(ctx, D.x - 62, D.y - 38, 124, 76, 12); ctx.fill(); ctx.fillStyle = bg; rr(ctx, D.x - 54, D.y - 31, 108, 62, 6); ctx.fill(); ctx.fillStyle = fg; ctx.fillRect(D.x - 2, D.y - 31, 4, 62);
  ctx.fillRect(D.x - 2.5, D.y - 65, 5, 30); rr(ctx, D.x - 44, D.y - 81, 88, 21, 4); ctx.fill();
  // fette Schrift
  const sc = 1 + (1 - k) * 0.35; ctx.translate(W / 2, D.y + 150); ctx.rotate(-0.08); ctx.scale(sc, sc);
  ctx.font = '900 64px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 10; ctx.strokeStyle = '#d6201a'; ctx.strokeText('RUMS!', 0, 0); ctx.fillStyle = fg; ctx.fillText('RUMS!', 0, 0);
  ctx.restore();
}
function bxDrawBubbles(B) {
  const C = B.cut; if (!C) return;
  if (C.impact > 0) { bxDrawImpact(C); return; }
  if (!C.bub) return;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const b of C.bub) {
    const P = bxSpeakerPos(b.who), a = Math.min(1, b.t / 0.15, (b.dur - b.t) / 0.3); if (a <= 0) continue;
    const pop = b.t < 0.18 ? 0.7 + b.t / 0.18 * 0.3 : 1;
    if (b.kind === 'sfx') { // Geräusch: große gelbe Schrift ohne Blase
      ctx.globalAlpha = a; ctx.save(); ctx.translate(clamp(P.x, 90, W - 90), Math.max(R.y + 30, P.y + (b.who === 'door' ? 48 : 0)) - b.t * 8); ctx.scale(pop, pop); ctx.rotate(Math.sin(b.t * 9) * 0.04);
      ctx.font = '900 22px system-ui, sans-serif'; ctx.lineWidth = 5; ctx.strokeStyle = '#1a0e06'; ctx.strokeText(b.txt, 0, 0); ctx.fillStyle = '#ffd34d'; ctx.fillText(b.txt, 0, 0); ctx.restore(); continue;
    }
    const col = b.who === 'max' ? '#fff3c4' : b.who === 'manu' ? '#ffe0f2' : '#ffffff';
    ctx.font = '800 14px system-ui, sans-serif';
    const tw = ctx.measureText(b.txt.replace(/\{\w+\}/g, '')).width, bw = tw + 22, bh = 28;
    const tipX = P.x, tipY = Math.max(R.y + 34 + bh, P.y), bx = clamp(P.x - bw / 2, 8, W - 8 - bw), by = tipY - 10 - bh;
    ctx.globalAlpha = a; ctx.save(); ctx.translate(tipX, tipY); ctx.scale(pop, pop); ctx.translate(-tipX, -tipY);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; rr(ctx, bx + 2, by + 3, bw, bh, 10); ctx.fill();
    ctx.beginPath(); ctx.moveTo(clamp(tipX - 7, bx + 10, bx + bw - 24), by + bh - 1); ctx.lineTo(tipX, tipY); ctx.lineTo(clamp(tipX + 7, bx + 24, bx + bw - 10), by + bh - 1); ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = '#1a0e06'; ctx.lineWidth = 2; ctx.stroke();
    rr(ctx, bx, by, bw, bh, 10); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(clamp(tipX - 6, bx + 11, bx + bw - 23), by + bh - 1.5); ctx.lineTo(clamp(tipX + 6, bx + 23, bx + bw - 11), by + bh - 1.5); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#2a1a0c'; drawRich(ctx, b.txt, bx + bw / 2, by + bh / 2 + 1, '800 14px system-ui, sans-serif', '#2a1a0c', 'center', false);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  if (C.t > 1.2 && !B.ended) { ctx.globalAlpha = 0.55 + Math.sin(time * 3) * 0.2; ctx.font = '700 12px system-ui, sans-serif'; ctx.fillStyle = '#e9d2ad'; ctx.fillText('Tippen zum Überspringen', W / 2, R.y + R.h - 16); }
  ctx.restore();
}
cv.addEventListener('pointerdown', () => { const B = bxB(); if (state === 'bxlose' && B && B.cut && B.cut.t > 1.2) bxLoseEnd(); });
function bxCutTick(dt) {
  const B = bxB(), C = B.cut; if (!C) return;
  C.t += dt; updateParts(dt); if (typeof updateAmbient === 'function') updateAmbient(dt);
  if (C.impact > 0) { C.impact -= dt; if (C.impact <= 0) bxSay(C, 'i', 'door', '*RUMS*', 1.8, 'sfx'); return; }
  if (C.bub) { for (const b of C.bub) b.t += dt; C.bub = C.bub.filter(b => b.t < b.dur); }
  const e = bxMax(), D = bxDoorPos(), say = (k, who, txt, dur, kind) => bxSay(C, k, who, txt, dur, kind);
  for (const o of enemies) o.flash = 0;
  for (const o of enemies) if (o.type === 'bmanu') { o.ko = 0; o.sleep = false; o.x += (p.x + 60 - o.x) * dt * 1.5; o.y += (p.y - 70 - o.y) * dt * 1.5; o.face = -1; }
  if (!e || C.t > 40) { bxLoseEnd(); return; }
  e.anim += dt;
  if (C.ph === 0) { // Zwerg liegt benommen, Max kommt gemütlich herüber
    e.pose = 'walk'; e.face = p.x >= e.x ? 1 : -1;
    say('a', 'p', 'Uff… alles dreht sich…', 2.4);
    const H = bxHandPos(e), dx = p.x - H.x, dy = p.y - 4 - H.y, dd = Math.hypot(dx, dy);
    if (dd > 6 && C.t < 4.5) { const sp = Math.min(dd, 140 * dt); e.x += dx / dd * sp; e.y += dy / dd * sp; }
    else if (C.t > 2.4) { C.ph = 1; C.t1 = C.t; C.stars = false; e.pose = 'squeeze'; say('h', 'max', 'Ab in die Kammer mit dir!', 2.4); }
  } else if (C.ph === 1) { // hochheben, zur Luke tragen – der Zwerg wehrt sich witzig
    const lt = C.t - C.t1, tx = D.x + 100, ty = D.y + 12, dx = tx - e.x, dy = ty - e.y, dd = Math.hypot(dx, dy);
    e.pose = 'squeeze'; e.face = dx >= 0 ? 1 : -1;
    if (lt > 1.6 && dd > 8) { const sp = Math.min(dd, 85 * dt); e.x += dx / dd * sp; e.y += dy / dd * sp; e.pose = 'walk'; }
    if (dd <= 8) e.face = -1;
    const H = bxHandPos(e); p.x = H.x; p.y = H.y + 2;
    C.rot = Math.sin(lt * 14) * 0.5; C.sx = 1; C.sy = 1; p.face = Math.sin(lt * 7) > 0 ? 1 : -1;
    if (lt > 0.9) say('b', 'p', 'Lass mich runter!', 2.2);
    if (lt > 3.3) { say('c', 'max', 'BONK!', 1.4, 'sfx'); if (!C.bonk) { C.bonk = 1; const M = bxSpeakerPos('max'); spark(M.x, M.y + 20, '#ffffff', 12, 160, 3, 0.45); sfx('hit'); shake = 5; } }
    if (lt > 4.0) say('d', 'max', '…', 1.6);
    if (lt > 5.8) say('e', 'p', pick(['Ich hab Bart-Kung-Fu!', 'Mein Anwalt hört davon!', 'Ich bin kitzelig!', 'Ich beiße! Wirklich!']), 2.6);
    if (lt > 8.6) say('m', 'manu', 'Bzzz… gleich hat er dich!', 2.2);
    if ((dd <= 8 && lt > 9.0) || lt > 13) { C.ph = 2; C.t2 = C.t; e.x = tx; e.y = ty; e.face = -1; C.hx = e.x; C.hy = e.y; C.px = p.x; C.py = p.y; }
  } else if (C.ph === 2) { // Luke auf, Max hüpft hinein, sein Arm zieht den Zwerg nach
    const lt = C.t - C.t2; C.door = clamp(lt / 0.6, 0, 1);
    // Zwerg wird an den Lukenrand gesetzt und klammert sich fest
    const rx = D.x - 4, ry = D.y - 44, kp = clamp(lt / 0.5, 0, 1);
    p.x = C.px + (rx - C.px) * kp + (lt > 1.6 ? Math.sin(lt * 30) * 1.5 : 0); p.y = C.py + (ry - C.py) * kp;
    if (lt < 0.8) { e.pose = 'squeeze'; }
    else { // Max springt in die Luke
      const k = clamp((lt - 0.8) / 0.8, 0, 1); e.pose = 'roar';
      e.x = C.hx + (D.x - C.hx) * k; e.y = C.hy + (D.y - 30 - C.hy) * k - Math.sin(k * Math.PI) * 70; e.alpha = 1 - clamp((k - 0.65) / 0.35, 0, 1); e.hopS = 1 - k * 0.35;
      if (k >= 1 && !C.inHole) { C.inHole = 1; shake = 8; sfx('hit'); say('w', 'door', '*PLUMPS*', 1.4, 'sfx'); }
    }
    if (C.inHole) { C.armT = (C.armT || 0) + dt; const s2 = clamp((C.armT - 0.4) / 1.6, 0, 1); C.rot = 0; C.sy = 1 + s2 * 0.6; C.sx = 1 / Math.sqrt(C.sy); p.y = ry + s2 * 8; }
    else { C.rot = Math.sin(lt * 10) * 0.2; C.sx = 1; C.sy = 1; }
    if (lt > 0.9) say('f', 'p', 'NEEEIN! Nicht in die Kammer!', 2.8);
    if (lt > 3.9) say('n', 'door', 'Max: Nur ein bisschen kuscheln! ♥', 2.6, 'talk');
    if (lt > 6.6) { C.ph = 3; C.t3 = C.t; C.hide = true; shake = 14; sfx('door'); say('g', 'door', '*ZERR*', 1.3, 'sfx'); }
  } else if (C.ph === 3) { // Luke zu, nur noch Geräusche
    const lt = C.t - C.t3; C.door = clamp(1 - (lt - 0.35) / 0.3, 0, 1); e.alpha = 0;
    if (lt > 0.65 && !C.slam) { C.slam = 1; C.door = 0; C.impact = 0.42; C.impT = 0.42; shake = 20; sfx('boom'); sfx('door'); if (navigator.vibrate) try { navigator.vibrate(60); } catch (_) {} return; }
    if (lt > 3.0) say('j', 'door', '*Quietsch* … *Bonk*', 2.2, 'sfx');
    if (lt > 4.6 && !C.peel) { C.peel = 1; C.door = 0; B.peels.push({ x0: D.x, y0: D.y, x: D.x + rand(60, 140), y: D.y + rand(70, 150), t: 0, T: 0.6, life: 14, rot: rand(0, TAU) }); }
    for (const q of B.peels) if (q.t < q.T) q.t += dt;
    if (lt > 5.4) say('k', 'manu', 'Hihihi! 🦟', 2.4);
    if (lt > 8.0) bxLoseEnd();
  }
}
function bxLoseEnd() {
  const B = bxB(); if (!B || B.ended) return; B.ended = true;
  const S = bxState(); S.losses++; S.kerker = (S.kerker || 0) + 1; persist();
  state = 'dead';
  const html = `<div class="reward">{skull} Max hat dich in seine Kammer gezerrt!</div>
    <div class="center bxLoseArt"><canvas class="bxCv" width="220" height="150" data-bx="kammer"></canvas></div>
    <div class="center small">Was dort drin passiert, bleibt in der Kammer. Man hört nur Bananen-Geräusche…</div>
    <div class="row"><span class="grow">In die Kammer gezerrt</span><b>${S.kerker}×</b></div>
    <div class="center small" style="margin-top:.3rem;color:#ffd83a">Tipp: ${pick(['Locke Max über seine eigenen Bananenschalen – er rutscht aus!', 'Gepackt? Rüttle den Stick schnell hin und her!', 'Wenn Max die Arme hebt: zur Seite ausweichen!', 'Versteck dich hinter einem Pfeiler – Max knallt beim Sprung dagegen!', 'Triff Manu, während er Farbe sammelt – dann klatscht er dir nichts auf den Bildschirm.', 'Manu lässt sich kurz k.o. schlagen – dann hast du Ruhe.'])}</div>`;
  showPanel('{skull} Niederlage', html, [
    { label: '↻ Nochmal!', cls: 'gold', fn: () => { endRun(false); bxStart(); } },
    { label: '{camp} Zum Lager', cls: 'red', fn: () => { endRun(false); showResult(false); } },
  ]);
  bxPaintAll($('panelBody'));
}
/* --- Ergebnis & Belohnung --- */
{
  const _er = endRun;
  endRun = function (win) {
    const B = bxB(); if (!B) return _er(win);
    const had = save.cleared[run.ch], un = save.unlocked;
    save.cleared[run.ch] = true;
    _er(win);
    if (had) save.cleared[run.ch] = had; else delete save.cleared[run.ch];
    save.unlocked = un;
    if (win && B.won) {
      const S = bxState(), first = !S.dayWin, rw = bxReward(B.lvl, first);
      S.wins++; S.dayWin = true; const tm = Math.round(B.time || roomTime); if (!S.best || tm < S.best) S.best = tm;
      save.gold += rw.gold; save.gems += rw.gems; save.runes += rw.runes; save.parts += rw.parts; save.slotCoins = (save.slotCoins || 0) + rw.coins; if (rw.chest >= 0) save.pending.push(rw.chest);
      const got = [];
      for (const M of BX_TRACK) if (S.wins >= M.n && !(S.got || []).includes(M.id)) {
        S.got = (S.got || []).concat(M.id);
        if (M.k === 'weapon') addToInv({ uid: save.nextUid++, type: M.id, rar: 4, lvl: 1 });
        else if (M.k === 'pet') { if (typeof petGive === 'function') petGive(M.id); }
        else if (!save.cosm.includes(M.id)) save.cosm.push(M.id);
        got.push(M);
      }
      lastReward.bx = { rw, got, first, time: tm, lvl: B.lvl };
    }
    persist();
  };
  const _sr = showResult;
  showResult = function (win) {
    _sr(win);
    const B = bxB(); if (!B) return;
    const head = $('panelBody').querySelector('.reward'), X = lastReward.bx;
    $('panelTitle').textContent = win ? 'Max besiegt!' : 'Ergebnis';
    if (head) head.innerHTML = win ? `{trophy} Max der Bananen-Brecher ist platt! <span style="color:#ffd83a">Stufe ${B.lvl}</span>` : 'Max nicht besiegt';
    if (win && X) {
      const box = document.createElement('div'); box.className = 'dbReward bxRw';
      box.innerHTML = `<div class="sec">{crown} Boss-Beute${X.first ? '' : ' <span class="small">(heute schon besiegt – kleinere Beute)</span>'}</div>
        ${X.got.length ? `<div class="bxGot">${X.got.map(M => `<div class="bxGotI">${bxRewardArt(M, 70)}<b>${M.name}</b><span class="small">${M.k === 'weapon' ? 'Mythische Waffe' : M.k === 'pet' ? 'Begleiter' : 'Kosmetik-Skin'}</span></div>`).join('')}</div>` : ''}
        ${X.rw.chest >= 0 ? `<div class="dbRw">${chestCanvas(X.rw.chest, 74, 58)}<span><b>${CHESTS[X.rw.chest].name}</b><br><span class="small">wartet bei den Truhen</span></span></div>` : ''}
        <div class="dbRw"><span class="pill">{gold} +${fmt(X.rw.gold)}</span><span class="pill">{gem} +${X.rw.gems}</span><span class="pill">{rune} +${X.rw.runes}</span><span class="pill">{parts} +${X.rw.parts}</span>${X.rw.coins ? `<span class="pill">{lcoin} +${X.rw.coins}</span>` : ''}</div>
        <div class="small center">Zeit: ${X.time} s · Nächstes Mal ist Max eine Stufe stärker.</div>`;
      $('panelBody').prepend(box); if (typeof fixIcons === 'function') fixIcons(box); else box.innerHTML = rich(box.innerHTML); paintCanvases(box); bxPaintAll(box);
    }
  };
}

/* ================= Waffen: Farbklecks-Pistole & Riesenbanane ================= */
{
  const P = WTYPES.crossbow, Bm = WTYPES.bomb;
  WTYPES.farbpistole = Object.assign({}, P, { name: 'Farbklecks-Pistole', cls: 'Fernkampf', ic: '{w_farbpistole}', base: 'crossbow', proj: 'orb', col: '#ff4fa3', tint: '#ff4fa3', slot: true, paint: true, atk: 0.82, aspd: 1.55, spd: 640, crit: 0.08,
    aoe: { r: 40, mul: 0.45 }, desc: 'Manus Waffe: schnelle Farbkleckse, Spritzschaden & verlangsamt' });
  WTYPES.riesenbanane = Object.assign({}, Bm, { name: 'Riesenbanane', ic: '{w_riesenbanane}', base: 'bomb', tint: '#ffd83a', slot: true, banana: true, atk: 1.75, aspd: 0.56, spd: 380,
    aoe: { r: 72, mul: 0.85 }, desc: 'Zerplatzt in 6 kleine Bananen, die weiterfliegen' });
  LEGEND_NAMES.farbpistole = MYTHIC_NAMES.farbpistole = 'Farbklecks-Pistole';
  LEGEND_NAMES.riesenbanane = MYTHIC_NAMES.riesenbanane = 'Riesenbanane';
  if (typeof W_HEAD !== 'undefined') { W_HEAD.farbpistole = W_HEAD.crossbow; W_HEAD.riesenbanane = W_HEAD.bomb; }
  WF.farbpistole = g => {
    g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ff4fa3'), -14, -20, 28, 28); g.restore();
    // Griff
    g.beginPath(); g.moveTo(-3.5, 2); g.lineTo(3, 2); g.lineTo(5, 15); g.quadraticCurveTo(0, 17, -3, 15); g.closePath(); g.lineWidth = 1.3; fs(g, lgrad(g, '#7a4ad8', '#3a1a7a', 2, 16), OL);
    g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 0.7; for (const y of [6, 9, 12]) ln(g, -2, y, 3.4, y - 0.4);
    // Abzug
    g.beginPath(); g.arc(-4.6, 4, 2.6, -0.3, 2.2); g.lineWidth = 1.1; g.strokeStyle = OL; g.stroke();
    // Körper & Lauf
    rr(g, -5, -6, 10, 9, 2.5); g.lineWidth = 1.3; fs(g, lgrad(g, '#ffd84a', '#d88a1a', -6, 3), OL);
    rr(g, -2.2, -17, 4.4, 12, 1.5); g.lineWidth = 1.2; fs(g, lgrad(g, '#36d1ff', '#1a6ab8', -17, -5, -2, 2), OL);
    rr(g, -3.4, -19.5, 6.8, 3.4, 1.4); g.lineWidth = 1.1; fs(g, '#ff4fa3', OL);
    // Farbtank (Glaskugel)
    g.beginPath(); g.arc(4.5, -8, 4.4, 0, TAU); g.lineWidth = 1.2; fs(g, 'rgba(255,255,255,.55)', OL);
    g.save(); g.beginPath(); g.arc(4.5, -8, 3.6, 0, TAU); g.clip(); g.fillStyle = '#ff4fa3'; g.fillRect(0, -8 + Math.sin((typeof time !== 'undefined' ? time : 0) * 3) * 0.8, 9, 6); g.fillStyle = '#9be13a'; g.fillRect(0, -6.5, 4.5, 4); g.restore();
    g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(3.2, -9.6, 1.1, 0, TAU); g.fill();
    // Tropfen am Lauf
    g.fillStyle = '#9be13a'; g.beginPath(); g.moveTo(-3.4, -16); g.quadraticCurveTo(-5, -12.5, -3.6, -11.6); g.quadraticCurveTo(-2.4, -12.5, -3.4, -16); g.fill();
  };
  WF.riesenbanane = g => {
    g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ffd83a'), -18, -18, 36, 36); g.restore();
    g.save(); g.rotate(-0.85); bxBanana(g, 34, 8); g.restore();
    g.save(); g.translate(5, 6); g.rotate(-1.1); g.scale(0.5, 0.5); bxBanana(g, 30, 7); g.restore();
  };
  const _ds = drawShot;
  drawShot = function (s) {
    const wt = WTYPES[s.kind];
    if (s.mini) { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.spin); bxBanana(ctx, 16, 4); ctx.restore(); return; }
    if (wt && wt.paint) {
      if (!s.pc) s.pc = pick(BX_PAINT);
      const va = Math.atan2(s.vy, s.vx), r = s.r * 0.95;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(glowSpr(s.pc), s.x - r * 2.4, s.y - r * 2.4, r * 4.8, r * 4.8); ctx.restore();
      for (let k = 3; k >= 1; k--) { ctx.globalAlpha = 0.18 * (4 - k); ctx.fillStyle = s.pc; ctx.beginPath(); ctx.arc(s.x - s.vx * 0.012 * k, s.y - s.vy * 0.012 * k, r * (1 - k * 0.15), 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1; ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(va);
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.25, r * 0.85, 0, 0, TAU); ctx.fillStyle = s.pc; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = OL; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.beginPath(); ctx.ellipse(r * 0.2, -r * 0.3, r * 0.4, r * 0.2, 0, 0, TAU); ctx.fill(); ctx.restore();
      return;
    }
    return _ds(s);
  };
  const _he = hitEnemy;
  hitEnemy = function (e, s) {
    const ex = e.x, ey = e.y; _he(e, s);
    if (s && WTYPES[s.kind] && WTYPES[s.kind].paint) {
      e.slow = Math.max(e.slow || 0, 1.2);
      if (!run || !run.bx || run.bx.puddles.length < 30) bxPaintFx(ex, ey, s.pc || pick(BX_PAINT));
    }
  };
  const _dt = detonate;
  detonate = function (s) {
    _dt(s);
    const wt = WTYPES[s.kind]; if (!wt || !wt.banana || s.mini) return;
    const a0 = rand(0, TAU);
    for (let i = 0; i < 6; i++) { const a = a0 + i * TAU / 6; pshots.push({ x: s.x, y: s.y, vx: Math.cos(a) * 400, vy: Math.sin(a) * 400, r: 7, spin: a, kind: s.kind, bounce: 0, rico: 0, pierce: false, hit: new Set(), life: 0.5, life0: 0.5, t: 0, out: 0, back: false, dm: 0.42 * (s.dm || 1), homing: false, bomb: false, mini: true, shard: true }); }
    for (let i = 0; i < 8; i++) parts.push({ x: s.x, y: s.y, vx: rand(-120, 120), vy: rand(-120, 60), life: 0.5, max: 0.5, col: 'rgba(255,230,140,.85)', size: rand(3, 6) });
  };
}
const bxFx = [];
function bxPaintFx(x, y, col) { bxFx.push({ x, y: y + 6, col, life: 1.6, r: rand(12, 18), seed: Math.random() * 999 }); if (bxFx.length > 40) bxFx.shift(); }
{
  const _dlf2 = drawLiveFloor;
  drawLiveFloor = function () {
    _dlf2();
    for (let i = bxFx.length - 1; i >= 0; i--) { const f = bxFx[i]; f.life -= 1 / 60; if (f.life <= 0) { bxFx.splice(i, 1); continue; } bxSplat(ctx, f.x, f.y, f.r, f.col, f.seed, clamp(f.life / 0.6, 0, 1) * 0.7); }
  };
}
/* mythische Animation (Farbe / Bananen) */
if (typeof MY_THEME !== 'undefined') {
  MY_THEME.paint = { col: '#ff4fa3', name: 'Farbexplosion · Manus Werk' };
  MY_THEME.banana = { col: '#ffd83a', name: 'Bananenregen · Max’ Erbe' };
  MY_DRAW.bxp = function (g, f, k) { g.globalAlpha = (1 - k); g.fillStyle = f.col; g.beginPath(); g.arc(f.x, f.y, f.s * (1 - k * 0.4), 0, TAU); g.fill(); };
  MY_DRAW.bxb = function (g, f, k) { g.globalAlpha = (1 - k); g.save(); g.translate(f.x, f.y); g.rotate(f.r + k * 6); bxBanana(g, f.s * 2.4, f.s * 0.6); g.restore(); };
  MY_FLY.paint = (s) => ({ every: 0.05, emit: () => myAdd({ k: 'bxp', x: s.x + rand(-4, 4), y: s.y + rand(-4, 4), vx: rand(-20, 20), vy: rand(10, 50), s: rand(2, 4), col: pick(BX_PAINT), life: 0.5 }) });
  MY_HIT.paint = (x, y) => { for (let i = 0; i < hkMany(12); i++) myAdd({ k: 'bxp', x, y, vx: rand(-170, 170), vy: rand(-220, -40), grav: 520, s: rand(2.5, 5), col: pick(BX_PAINT), life: 0.7 }); };
  MY_FLY.banana = (s) => ({ every: 0.09, emit: () => myAdd({ k: 'bxb', x: s.x, y: s.y, vx: rand(-20, 20), vy: rand(-10, 30), s: 5, r: rand(0, TAU), life: 0.5 }) });
  MY_HIT.banana = (x, y) => { for (let i = 0; i < hkMany(6); i++) myAdd({ k: 'bxb', x, y, vx: rand(-150, 150), vy: rand(-240, -60), grav: 560, s: rand(4, 6), r: rand(0, TAU), life: 0.8 }); };
  MY_GAP.paint = 0.12; MY_GAP.banana = 0.2;
  const _ho = hkOrigin;
  hkOrigin = function (kind) { const w = WTYPES[kind]; return w && w.paint ? 'paint' : w && w.banana ? 'banana' : _ho(kind); };
}

/* ================= Kosmetik-Skins ================= */
Object.assign(COSM, {
  manubegleiter: { m: 'loki', boss: 'max', rar: 4, name: 'Manu-Begleiter', desc: 'Manu die Mücke summt um dich herum',
    back(g, t) { const a = t * 1.7; if (Math.sin(a) >= 0) return; g.save(); g.translate(Math.cos(a) * 22, -24 + Math.sin(a) * 6 + Math.sin(t * 5) * 2); g.scale(0.55, 0.55); drawManuFig(g, { t, face: Math.cos(a + 1.57) >= 0 ? 1 : -1 }); g.restore(); },
    front(g, t) { const a = t * 1.7; if (Math.sin(a) < 0) return; g.save(); g.translate(Math.cos(a) * 22, -24 + Math.sin(a) * 6 + Math.sin(t * 5) * 2); g.scale(0.6, 0.6); drawManuFig(g, { t, face: Math.cos(a + 1.57) >= 0 ? 1 : -1 }); g.restore(); } },
  bananenkostuem: { m: 'loki', boss: 'max', rar: 4, name: 'Bananen-Kostüm', desc: 'Ein Bananenkopf wie Max – mit Schalen-Kragen',
    back(g, t) { // Schalen-Kragen
      for (const [a, l] of [[-1.1, 1], [1.1, 1], [-0.5, 0.8], [0.5, 0.8]]) { g.save(); g.translate(0, -4); g.rotate(a + Math.sin(t * 3 + a) * 0.05); g.beginPath(); g.moveTo(-3.5, 0); g.quadraticCurveTo(-5, -10 * l, -0.6, -17 * l); g.quadraticCurveTo(3.5, -10 * l, 3.5, 0); g.closePath(); g.lineWidth = 1.2; fs(g, '#ffd83a', OL); g.fillStyle = '#fff4c8'; g.beginPath(); g.moveTo(-1.8, -1); g.quadraticCurveTo(-2.6, -8 * l, -0.5, -13 * l); g.quadraticCurveTo(1.4, -8 * l, 1.8, -1); g.fill(); g.restore(); }
    },
    front(g, t) { // Bananenhaube mit Gesichtsöffnung
      g.save(); g.translate(0, -1);
      g.beginPath(); g.moveTo(-15, -14); g.bezierCurveTo(-19, -30, -10, -46, 1, -50); g.lineTo(5, -49); g.bezierCurveTo(14, -42, 18, -28, 15, -14);
      g.quadraticCurveTo(15, -8, 11, -6); g.lineTo(11, -18); g.quadraticCurveTo(0, -27, -11, -18); g.lineTo(-11, -6); g.quadraticCurveTo(-15, -8, -15, -14); g.closePath();
      const gr = g.createLinearGradient(-16, 0, 16, 0); gr.addColorStop(0, '#fff27e'); gr.addColorStop(0.5, '#ffd83a'); gr.addColorStop(1, '#d4a01c'); g.fillStyle = gr; g.fill(); g.lineWidth = 1.4; g.strokeStyle = OL; g.stroke();
      g.strokeStyle = 'rgba(150,100,10,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-7, -24); g.quadraticCurveTo(-6, -40, 2, -48); g.moveTo(7, -24); g.quadraticCurveTo(9, -38, 4, -48); g.stroke();
      g.fillStyle = 'rgba(100,60,14,.5)'; for (const [x, y] of [[-10, -32], [9, -36], [-4, -42]]) { g.beginPath(); g.ellipse(x, y, 1.4, 1, 0.4, 0, TAU); g.fill(); }
      g.strokeStyle = OL; g.lineWidth = 3.6; ln(g, 3, -49, 6, -56); g.strokeStyle = '#7a6a2a'; g.lineWidth = 2; ln(g, 3, -49, 6, -56); g.fillStyle = '#3a2810'; g.beginPath(); g.arc(6, -56.5, 1.5, 0, TAU); g.fill();
      g.restore();
    } },
  farbspritzer: { m: 'loki', boss: 'max', rar: 3, name: 'Farbspritzer-Aura', desc: 'Bunte Kleckse spritzen um deine Füße',
    back(g, t) { for (let i = 0; i < 5; i++) { const ph = (t * 0.6 + i / 5) % 1, a = i * 1.26 + Math.floor(t * 0.6 + i / 5) * 2.1; bxSplat(g, Math.cos(a) * 16, 15 + Math.sin(a) * 4, 5 * (0.4 + ph * 0.6), BX_PAINT[i], i + Math.floor(t * 0.6 + i / 5) * 7, 1 - ph); } },
    front(g, t) { if (GFX.particles === 0) return; for (let i = 0; i < 4; i++) { const ph = (t * 1.1 + i / 4) % 1, x = Math.sin(i * 2.3 + Math.floor(t * 1.1 + i / 4)) * 14; g.globalAlpha = 1 - ph; g.fillStyle = BX_PAINT[(i + 2) % 5]; g.beginPath(); g.arc(x, 12 - Math.sin(ph * Math.PI) * 22, 2.2, 0, TAU); g.fill(); g.globalAlpha = 1; } } },
});
{ const _gcm = gmCosmMissing; gmCosmMissing = function (m) { return _gcm(m).filter(id => !COSM[id] || !COSM[id].boss); }; }
{
  const _rw = renderWardrobe;
  renderWardrobe = function () {
    _rw();
    document.querySelectorAll('#pageBody .cosCard canvas[data-c]').forEach(cv => {
      const C = COSM[cv.dataset.c]; if (!C || !C.boss) return;
      const tag = cv.parentElement.querySelector('.slotDq'); if (!tag) return;
      const M = BX_TRACK.find(x => x.id === cv.dataset.c);
      tag.innerHTML = rich(`{skull} Boss-Belohnung: Max${M ? ` (${M.n}. Sieg)` : ''}`); tag.removeAttribute('data-gm'); tag.onclick = () => setTab('boss');
    });
  };
}

/* ================= Boss-Tab ================= */
function bxRewardArt(M, sz) {
  if (M.k === 'weapon') return weaponCanvas({ type: M.id, rar: 4 }, sz);
  if (M.k === 'pet') return `<canvas class="petv" width="${sz + 30}" height="${sz + 30}" data-p="${M.id}" style="width:${sz}px;height:${sz}px"></canvas>`;
  return `<canvas class="cosv" width="${sz + 30}" height="${sz + 30}" data-c="${M.id}" style="width:${sz}px;height:${sz}px"></canvas>`;
}
function bxPaintAll(root) {
  (root || document).querySelectorAll('canvas.bxCv').forEach(c => {
    if (typeof cvVisible === 'function') { if (c._vis !== undefined && !cvVisible(c)) return; cvVisible(c); } // 7.4.6: nur Sichtbares malen
    const g = c.getContext('2d'), k = c.dataset.bx, W_ = c.width, H_ = c.height, t = time;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W_, H_);
    if (k === 'p1' || k === 'p2') {
      const gl = g.createRadialGradient(W_ / 2, H_ * 0.55, 10, W_ / 2, H_ * 0.55, W_ * 0.6); gl.addColorStop(0, k === 'p2' ? 'rgba(255,140,40,.45)' : 'rgba(255,216,58,.35)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.fillRect(0, 0, W_, H_);
      const sc = H_ / (k === 'p2' ? 190 : 165); g.save(); g.translate(W_ / 2 - (k === 'p2' ? 0 : 6), H_ - 12); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, 0, 50 * sc, 11 * sc, 0, 0, TAU); g.fill(); g.scale(sc, sc);
      const cyc = (t % 6) / 6, pose = k === 'p2' ? (cyc < 0.5 ? 'roar' : 'flex') : (cyc < 0.6 ? 'idle' : 'flex');
      drawMaxFig(g, { t, m: k === 'p2' ? 1 : 0, pose, face: 1, manu: k === 'p1', col: BX_PAINT[Math.floor(t) % 5] }); g.restore();
      if (k === 'p2') { g.save(); g.translate(W_ * 0.16, H_ * 0.3 + Math.sin(t * 2) * 5); g.scale(sc * 1.5, sc * 1.5); drawManuFig(g, { t, face: 1, mask: true }); g.restore(); }
    } else if (k === 'kammer') {
      g.fillStyle = '#1a120c'; g.fillRect(0, 0, W_, H_);
      g.save(); g.translate(W_ / 2, H_ - 10);
      g.fillStyle = '#050304'; g.fillRect(-46, -110, 92, 110); g.fillStyle = '#3a2416'; g.fillRect(-46, -110, 14, 110); g.fillRect(32, -110, 14, 110);
      g.fillStyle = '#4a3020'; g.fillRect(-56, -124, 112, 14); g.fillStyle = '#ffd83a'; g.font = '900 10px system-ui'; g.textAlign = 'center'; g.fillText('MAX’ KAMMER', 0, -113);
      for (const ex of [-12, 12]) { g.fillStyle = `rgba(255,220,90,${0.7 + Math.sin(t * 3) * 0.3})`; g.beginPath(); g.ellipse(ex, -70, 4, 2, 0, 0, TAU); g.fill(); }
      const bob = Math.sin(t * 8) * 3; g.save(); g.translate(-30, -30 + bob); g.rotate(-0.4 + Math.sin(t * 10) * 0.2);
      drawDwarf(g, 0, 0, 1, 1.1, outfitObj(), { t, weapon: null }); g.restore();
      g.save(); g.translate(-42, -26 + bob); g.fillStyle = '#ffd83a'; g.strokeStyle = OL; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, 3.6, 0, TAU); g.fill(); g.stroke(); g.restore();
      bxPeel(g, 52, -6, 1, t * 0.3);
      g.restore();
    }
  });
}
setInterval(() => { if ((state === 'menu' && curTab === 'boss') || (state === 'dead' && !$('panel').classList.contains('hidden'))) bxPaintAll(document); }, 60);
function renderBoss() {
  const S = bxState(), id = bxCurId(), Bo = BX_BOSSES[id], L = bxLevel(), rw = bxReward(L, !S.dayWin);
  const track = BX_TRACK.map(M => { const own = (S.got || []).includes(M.id); return `<div class="bxT${own ? ' own' : S.wins + 1 === M.n ? ' next' : ''}"><i>${M.n}</i>${bxRewardArt(M, 54)}<b>${M.name}</b><span class="small">${own ? '{check} erhalten' : `${M.n}. Sieg`}</span></div>`; }).join('');
  const others = BX_POOL.length < 4 ? Array.from({ length: 3 }, () => '<div class="bxSoon"><b>?</b><span class="small">bald</span></div>').join('') : '';
  const cosOwn = BX_TRACK.filter(M => M.k === 'cosm' && save.cosm.includes(M.id));
  pageSet('{skull} Bosse', `
    <div class="bxHero" style="--bc:${Bo.col}">
      <div class="bxRot"><span>{star} Boss des Tages</span><small>Wechsel in ${bxNextIn()}</small></div>
      <div class="bxStage"><canvas class="bxCv" width="300" height="300" data-bx="p1"></canvas></div>
      <div class="bxName"><b>${Bo.name}</b><span>mit ${Bo.buddy}</span></div>
      <div class="small center bxDesc">${Bo.desc}</div>
      <div class="bxStats"><span><b>${L}</b><small>Stufe</small></span><span><b>${S.wins}</b><small>Siege</small></span><span><b>${S.best ? S.best + ' s' : '–'}</b><small>Bestzeit</small></span><span><b>${S.kerker || 0}×</b><small>in der Kammer</small></span></div>
      <button class="btn gold bxGo" id="bxGo">{skull} Kampf beginnen</button>
      <div class="small center">${S.dayWin ? 'Heute schon besiegt – Wiederholung gibt kleinere Beute.' : 'Erster Sieg heute: volle Boss-Beute!'}</div>
    </div>
    <div class="sec">{scroll} Die zwei Phasen</div>
    <div class="bxPhases">
      <div class="bxPh"><canvas class="bxCv" width="160" height="160" data-bx="p1"></canvas><div><b>Phase 1 · Max & Manu</b><span class="small">Max packt und quetscht dich. Manu sitzt auf seiner Schulter und wirft Farbkleckse – die Pfützen machen dich langsam. Max wirft Bananenschalen und reißt Pfeiler aus dem Boden, um damit zuzuschlagen oder sie rollen zu lassen. Manchmal klatscht Manu dir Farbe auf den Bildschirm!</span></div></div>
      <div class="bxPh p2"><canvas class="bxCv" width="160" height="160" data-bx="p2"></canvas><div><b>Phase 2 · MEGA-MAX</b><span class="small">Bei halber Kraft verwandelt sich Max. Manu setzt die Maske auf und schießt schnelle Kleckse. Max stürmt los, packt dich – und wirft dich durch den Raum! Seine Pfeiler-Walzen prallen jetzt einmal von der Wand ab.</span></div></div>
    </div>
    <div class="bxTips"><span>{star} Locke Max über seine eigenen Schalen – er rutscht aus.</span><span>{star} Gepackt? Stick schnell hin und her rütteln!</span><span>{star} Hebt Max die Arme: seitlich ausweichen.</span><span>{star} Stell dich hinter einen Pfeiler – springt Max, knallt er dagegen.</span><span>{star} Triff Manu, während er Farbe sammelt – dann verschluckt er sich.</span></div>
    <div class="sec">{crown} Belohnung pro Sieg</div>
    <div class="dbRw bxPills"><span class="pill">{gold} ${fmt(rw.gold)}</span><span class="pill">{gem} ${rw.gems}</span><span class="pill">{rune} ${rw.runes}</span><span class="pill">{parts} ${rw.parts}</span>${rw.coins ? `<span class="pill">{lcoin} ${rw.coins}</span>` : ''}${rw.chest >= 0 ? `<span class="pill">{chest} ${CHESTS[rw.chest].name}</span>` : ''}</div>
    <div class="sec">{trophy} Meilensteine</div>
    <div class="bxTrack">${track}</div>
    ${cosOwn.length ? `<div class="sec">{star} Deine Boss-Skins</div><div class="soGrid">${cosOwn.map(M => { const on = save.cosmOn === M.id; return `<div class="soCard cosCard r4" style="--rc:${RARITY[4].col}"><canvas class="cosv" width="96" height="96" data-c="${M.id}"></canvas><b>${M.name}</b><button class="btn ${on ? '' : 'green'} mini" data-bxc="${M.id}">${on ? 'Ablegen' : 'Anlegen'}</button></div>`; }).join('')}</div>` : ''}
    <div class="sec">{skull} Weitere Bosse</div>
    <div class="bxPool"><div class="bxSoon on">${symTagSafe()}<b>Max</b><span class="small">jetzt</span></div>${others}</div>`);
  const pb = $('pageBody');
  $('bxGo').onclick = () => { sfx('click'); bxStart(); };
  pb.querySelectorAll('[data-bxc]').forEach(b => b.onclick = () => { const id2 = b.dataset.bxc; save.cosmOn = save.cosmOn === id2 ? null : id2; persist(); sfx('buy'); renderPage(); });
  bxPaintAll(pb); if (typeof gmPaintCosm === 'function') gmPaintCosm(pb);
}
let symTagUrl = '';
function symTagSafe() { if (!symTagUrl) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.translate(32, 62); g.scale(0.36, 0.36); drawMaxFig(g, { t: 0, m: 0, pose: 'idle', face: 1 }); symTagUrl = tzBlobUrl(c.toDataURL()); } return `<img src="${symTagUrl}" alt="" style="width:2.6rem;height:2.6rem">`; }
{
  const _rp = renderPage;
  renderPage = function () {
    if (curTab !== 'boss') return _rp();
    renderBoss(); paintCanvases($('pageBody')); updateMenu();
  };
}
setInterval(() => { if (state === 'menu' && curTab === 'boss') { const c = document.querySelectorAll('#pageBody canvas.cosv'); if (c.length && typeof gmPaintCosm === 'function') gmPaintCosm($('pageBody')); } }, 90);
/* Leiste: Boss-Knopf */
if (typeof NAV_IC !== 'undefined') {
  NAV_IC.boss = g => {
    g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(0, -2, 1, 0, -2, 18); gl.addColorStop(0, 'rgba(255,90,40,.55)'); gl.addColorStop(1, 'rgba(255,60,20,0)'); g.fillStyle = gl; g.beginPath(); g.arc(0, -2, 20, 0, TAU); g.fill(); g.restore();
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 7, -10); g.quadraticCurveTo(sd * 16, -12, sd * 15, -22); g.quadraticCurveTo(sd * 11, -15, sd * 4, -13); g.closePath(); g.lineWidth = 1.8; fs(g, lgrad(g, '#fff4dc', '#b8a080', -22, -10), OL); }
    g.beginPath(); g.moveTo(-12, -2); g.bezierCurveTo(-13, -16, 13, -16, 12, -2); g.lineTo(10, 5); g.lineTo(7, 6); g.lineTo(6, 12); g.lineTo(-6, 12); g.lineTo(-7, 6); g.lineTo(-10, 5); g.closePath();
    g.lineWidth = 2.2; fs(g, lgrad(g, '#fbf4e4', '#b8a888', -14, 12), OL);
    for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * 5, -3, 3.6, 3, sd * 0.3, 0, TAU); g.fillStyle = '#1a0a08'; g.fill(); g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ff4a2a'), sd * 5 - 5, -8, 10, 10); g.restore(); g.fillStyle = '#ff5a3a'; g.beginPath(); g.arc(sd * 5, -3, 1.3, 0, TAU); g.fill(); }
    g.beginPath(); g.moveTo(0, 1); g.lineTo(-1.8, 4.5); g.lineTo(1.8, 4.5); g.closePath(); g.fillStyle = '#2a1a10'; g.fill();
    g.strokeStyle = OL; g.lineWidth = 1.2; for (const x of [-3.5, 0, 3.5]) ln(g, x, 7, x, 11.5);
    g.save(); g.translate(9, 11); g.rotate(-0.5); g.scale(0.7, 0.7); bxBanana(g, 18, 5); g.restore();
  };
  if (typeof navApplyIcons === 'function') navApplyIcons();
}
