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
  if (s.manu) { g.save(); g.translate(-f * (shW + 3), shY - 6 + Math.sin(t * 3) * 0.6); g.scale(0.82, 0.82); drawManuFig(g, { t, face: f, bucket: true, throwing: s.mthrow, col: s.col }); g.restore(); }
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
EN.bmanu = { name: 'Manu die Mücke', r: 15, hp: 500, dmg: 40, speed: 150, xp: 0, gold: 0, fly: true };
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
const BX_P1 = ['grab', 'slam', 'peel', 'grab', 'slam', 'grab', 'peel'];
const BX_P2 = ['grab', 'charge', 'slam', 'peel', 'grab', 'clap', 'charge', 'grab'];
function bxMaxDims(e) { const m = e.m || 0, sc = (0.98 + 0.24 * m) * 1.16; return { sc, m, shW: 21 + 15 * m, shY: -80 - 9 * m, fy: e.y + e.r * 0.78 }; }
function bxHandPos(e) { const D = bxMaxDims(e); return { x: e.x + e.face * (D.shW + 16) * D.sc, y: D.fy + (D.shY + 24) * D.sc }; }
AI.bmax = function (e, dt, sm) {
  const B = bxB(); if (!B) return;
  e.t -= dt; e.anim += dt; e.pk = (e.pk || 0) + dt;
  const d = dist(e, p), a = angTo(e, p), P2 = e.ph === 2;
  if (e.state !== 'hold' && e.state !== 'throw' && e.state !== 'lunge') e.face = p.x >= e.x ? 1 : -1;
  if (e.ph === 1 && e.hp <= e.maxHp * 0.5 && e.state !== 'transform' && e.state !== 'hold' && e.state !== 'throw') { bxTransformStart(e); return; }
  const go = (st, t) => { e.state = st; e.t = t; e.pk = 0; };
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
  addText(p.x, p.y - 60, 'GEPACKT!', '#ff7a5a', true); addText(p.x, p.y - 36, 'Rüttel dich frei!', '#ffffff', false); sfx('hurt'); shake = 8;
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
      B.corpse = { x: e.x, y: e.y, face: e.face, m: e.m, t: 0, r: e.r, manu: mn ? { x: mn.x, y: mn.y } : { x: e.x - 40, y: e.y - 90 } };
      B.blobs = []; B.peels = []; B.puddles = []; hazards = []; ebullets = []; B.won = true; B.time = roomTime;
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
  };
  const _hud = drawHUD;
  drawHUD = function () {
    const B = bxB(); if (!B) return _hud();
    const x0 = 352, y0 = 58, y1 = 102;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(x0, y0, W - x0, y1 - y0); ctx.clip('evenodd'); _hud(); ctx.restore();
    const gr = ctx.createLinearGradient(0, 0, 0, 138); gr.addColorStop(0, 'rgba(10,6,3,.95)'); gr.addColorStop(0.75, 'rgba(10,6,3,.6)'); gr.addColorStop(1, 'rgba(10,6,3,0)');
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, W - x0, y1 - y0); ctx.clip(); ctx.fillStyle = gr; ctx.fillRect(x0, y0, W - x0, y1 - y0);
    hudText(`{skull} Boss · Stufe ${B.lvl}`, W - 14, 74, '800 12px system-ui, sans-serif', '#ffd83a', 'right');
    const e = bxMax(), ph = e ? e.ph : 2;
    for (let i = 1; i <= 2; i++) { const x = W - 14 - (2 - i) * 22 - 7, y = 90, cur = i === ph, done = i < ph || B.won; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.rect(-6.5, -6.5, 13, 13); ctx.fillStyle = done ? '#9be070' : cur ? '#ffd34d' : '#4a1512'; ctx.fill(); ctx.lineWidth = cur ? 2.4 : 1.4; ctx.strokeStyle = cur ? `rgba(255,240,180,${0.6 + Math.sin(time * 6) * 0.4})` : '#ff6a4a'; ctx.stroke(); ctx.restore(); }
    hudText('Phase', W - 14 - 50, 94, '800 10px system-ui, sans-serif', '#e9d2ad', 'right');
    ctx.restore();
  };
  const _deb = drawEBullet;
  drawEBullet = function (b) {
    if (b.kind !== 'banana') return _deb(b);
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(time * 12 + (b.x + b.y) * 0.01); bxBanana(ctx, 20, 5); ctx.restore();
  };
}
function bxDrawMax(e) {
  const B = bxB(), D = bxMaxDims(e);
  ctx.save();
  if (e.spawnT > 0) ctx.globalAlpha = clamp(1 - e.spawnT / 1.0, 0.05, 1);
  ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.beginPath(); ctx.ellipse(e.x, D.fy, (34 + 14 * D.m) * D.sc, 10 * D.sc, 0, 0, TAU); ctx.fill();
  if (e.state === 'transform' || e.ph === 2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = 90 + Math.sin(time * 6) * 8; ctx.globalAlpha = e.state === 'transform' ? 0.6 : 0.22; ctx.drawImage(glowSpr('#ff9a2a'), e.x - r, e.y - 40 - r, r * 2, r * 2); ctx.restore(); }
  ctx.translate(e.x, D.fy); ctx.scale(D.sc, D.sc);
  drawMaxFig(ctx, { t: e.anim || time, m: D.m, pose: e.pose || 'idle', pk: e.state === 'slam' ? e.pk / 1.25 : e.state === 'throw' ? e.pk / 0.45 : e.state === 'peel' ? e.pk / 0.9 : e.state === 'clap' ? e.pk / 0.9 : e.pk, face: e.face || 1, fl: e.flash > 0, manu: e.ph === 1 && !(B && B.detached), mthrow: B && B.mthrow > 0, col: B && B.manuCol });
  ctx.restore();
}
function bxDrawManu(e) {
  ctx.save();
  const ko = e.ko > 0, y = ko ? e.y + 26 : e.y;
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(e.x, e.y + 30, 12, 4, 0, 0, TAU); ctx.fill();
  ctx.translate(e.x, y); ctx.scale(1.25, 1.25);
  drawManuFig(ctx, { t: time, face: e.face, mask: true, ko, fl: e.flash > 0 });
  ctx.restore();
  if (ko) for (let i = 0; i < 3; i++) { const a = time * 5 + i * TAU / 3; ctx.save(); ctx.translate(e.x + Math.cos(a) * 12, y - 14 + Math.sin(a) * 3); ctx.fillStyle = '#fff27a'; star5(ctx, 2.6, 1.1); ctx.fill(); ctx.restore(); }
  else { const w = 30, f = clamp(e.hp / e.maxHp, 0, 1); ctx.fillStyle = 'rgba(0,0,0,.65)'; rr(ctx, e.x - w / 2 - 1, e.y - 34, w + 2, 5, 2); ctx.fill(); ctx.fillStyle = '#ff6ab8'; rr(ctx, e.x - w / 2, e.y - 33, Math.max(1, w * f), 3, 1.5); ctx.fill(); }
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
function bxDoorPos() { return { x: R.x + 100, y: R.y }; }
function bxDrawDoor(B) {
  const D = bxDoorPos(), op = B.cut ? clamp(B.cut.door || 0, 0, 1) : 0, x = D.x - 34, y = D.y - 50, w = 68, h = 54;
  ctx.save();
  ctx.fillStyle = '#050304'; ctx.fillRect(x, y, w, h);
  if (op > 0) { const g2 = ctx.createRadialGradient(D.x, y + h, 4, D.x, y + h, 60); g2.addColorStop(0, `rgba(120,40,160,${0.5 * op})`); g2.addColorStop(1, 'rgba(60,10,80,0)'); ctx.fillStyle = g2; ctx.fillRect(x - 20, y, w + 40, h + 30); for (const ex of [-10, 10]) { ctx.fillStyle = `rgba(255,220,90,${op * (0.6 + Math.sin(time * 3) * 0.3)})`; ctx.beginPath(); ctx.ellipse(D.x + ex, y + 22, 3, 1.6, 0, 0, TAU); ctx.fill(); } }
  // Türflügel (schwingen auf)
  const dw = w / 2 * (1 - op * 0.85);
  for (const sd of [-1, 1]) { const dx = sd < 0 ? x : x + w - dw; ctx.fillStyle = '#3a2416'; ctx.fillRect(dx, y, dw, h); ctx.strokeStyle = '#1a0e06'; ctx.lineWidth = 1.5; ctx.strokeRect(dx, y, dw, h); ctx.fillStyle = '#5a5a62'; ctx.fillRect(dx, y + 12, dw, 4); ctx.fillRect(dx, y + 36, dw, 4); }
  ctx.fillStyle = '#4a3020'; ctx.fillRect(x - 6, y - 10, w + 12, 10); ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.strokeRect(x - 6, y - 10, w + 12, 10);
  ctx.fillStyle = '#ffd83a'; ctx.font = '900 7px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('MAX’ KAMMER', D.x, y - 2.5);
  ctx.restore();
}
/* --- Niederlage: Max zerrt den Zwerg in seine Kammer --- */
{
  const _pd = playerDied;
  playerDied = function () {
    const B = bxB(); if (!B) return _pd();
    const e = bxMax();
    state = 'bxlose'; joy = null; B.grab = null; B.fly = null; B.slip = null; B.blobs = []; hazards = []; ebullets = [];
    B.cut = { t: 0, ph: 0, rot: Math.PI / 2, stars: true, door: 0, said: {} };
    if (e) { e.state = 'cut'; e.boss = false; } // Boss-Leiste ausblenden, damit man die Szene sieht
    if (!e) { B.cut.t = 99; }
    p.hp = 0;
  };
}
function bxCutTick(dt) {
  const B = bxB(), C = B.cut; if (!C) return;
  C.t += dt; updateParts(dt); if (typeof updateAmbient === 'function') updateAmbient(dt);
  const e = bxMax(), D = bxDoorPos(), say = (k, x, y, txt, col, big) => { if (C.said[k]) return; C.said[k] = 1; const hw = Math.min(W / 2 - 8, txt.length * (big ? 5.6 : 4.2) + 10); addText(clamp(x, hw, W - hw), Math.max(R.y + 40, y), txt, col || '#fff', big); };
  for (const o of enemies) if (o.type === 'bmanu') { o.ko = 0; o.sleep = false; o.x += (p.x + 60 - o.x) * dt * 1.5; o.y += (p.y - 70 - o.y) * dt * 1.5; o.face = -1; }
  if (!e || C.t > 9) { bxLoseEnd(); return; }
  e.anim += dt;
  if (C.ph === 0) { // Zwerg liegt benommen, Max kommt
    e.pose = 'walk'; e.face = p.x >= e.x ? 1 : -1;
    const H = bxHandPos(e), dx = p.x - H.x, dy = p.y - 4 - H.y, dd = Math.hypot(dx, dy);
    if (dd > 6 && C.t < 2.6) { const sp = Math.min(dd, 150 * dt); e.x += dx / dd * sp; e.y += dy / dd * sp; }
    else { C.ph = 1; C.t1 = C.t; C.stars = false; say('h', e.x, e.y - 130, 'Ab in die Kammer mit dir!', '#ffe08a', true); }
    say('a', p.x, p.y - 40, 'Uff…', '#ffffff', false);
  } else if (C.ph === 1) { // wegtragen – der Zwerg wehrt sich witzig
    e.pose = 'squeeze'; const tx = D.x + 34, ty = D.y + 112, dx = tx - e.x, dy = ty - e.y, dd = Math.hypot(dx, dy);
    e.face = dx >= 0 ? 1 : -1;
    if (dd > 8) { const sp = Math.min(dd, 120 * dt); e.x += dx / dd * sp; e.y += dy / dd * sp; e.pose = 'walk'; }
    const H = bxHandPos(e); p.x = H.x; p.y = H.y + 2;
    const lt = C.t - C.t1; C.rot = Math.sin(lt * 16) * 0.55; C.sx = 1; C.sy = 1; p.face = Math.sin(lt * 8) > 0 ? 1 : -1;
    say('b', p.x, p.y - 44, 'Lass mich runter!', '#ffffff', true);
    if (lt > 0.9) { say('c', e.x, e.y - 125, 'BONK!', '#ffd34d', true); if (!C.bonk) { C.bonk = 1; spark(e.x, e.y - 110, '#ffffff', 10, 160, 3, 0.4); sfx('hit'); } }
    if (lt > 1.4) say('d', e.x + 10, e.y - 145, '…', '#ffe08a', true);
    if (lt > 1.9) say('e', p.x, p.y - 44, pick(['Ich hab Bart-Kung-Fu!', 'Mein Anwalt hört davon!', 'Ich bin kitzelig!']), '#ffffff', false);
    if (dd <= 8 && lt > 2.2) { C.ph = 2; C.t2 = C.t; }
  } else if (C.ph === 2) { // Zwerg klammert sich an den Türrahmen
    const lt = C.t - C.t2; C.door = clamp(lt / 0.4, 0, 1); e.pose = 'squeeze'; e.face = -1;
    p.x = D.x - 36 + Math.sin(lt * 30) * 1.5; p.y = D.y + 34; C.rot = -0.25; C.sx = 1 + clamp(lt / 0.6, 0, 1) * 0.55; C.sy = 1 / C.sx;
    say('f', p.x, p.y - 44, 'NEEEIN! Nicht in die Kammer!', '#ffffff', true);
    if (lt > 1.4) { C.ph = 3; C.t3 = C.t; C.hide = true; e.hp = e.hp; shake = 14; sfx('door'); say('g', D.x, D.y + 20, '*ZERR*', '#ffd34d', true); }
  } else if (C.ph === 3) { // Tür zu, Geräusche
    const lt = C.t - C.t3; C.door = clamp(1 - lt / 0.25, 0, 1); e.alpha = 0; e.x = D.x; e.y = D.y - 200;
    if (lt > 0.5) say('i', D.x, D.y + 10, '*RUMS*', '#ffffff', true);
    if (lt > 1.1) say('j', D.x + 30, D.y + 30, '*Quietsch* … *Bonk*', '#e9d2ad', false);
    if (lt > 1.6 && !C.peel) { C.peel = 1; B.peels.push({ x0: D.x, y0: D.y + 10, x: D.x + rand(40, 120), y: D.y + rand(90, 160), t: 0, T: 0.6, life: 10, rot: rand(0, TAU) }); }
    for (const q of B.peels) if (q.t < q.T) q.t += dt;
    if (lt > 2.4) say('k', D.x + 20, D.y + 60, 'Hihihi! 🦟', '#ffb0e0', false);
    if (lt > 3.0) bxLoseEnd();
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
    <div class="center small" style="margin-top:.3rem;color:#ffd83a">Tipp: ${pick(['Locke Max über seine eigenen Bananenschalen – er rutscht aus!', 'Gepackt? Rüttle den Stick schnell hin und her!', 'Wenn Max die Arme hebt: zur Seite ausweichen!', 'Manu lässt sich kurz k.o. schlagen – dann hast du Ruhe.'])}</div>`;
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
        ${X.got.length ? `<div class="bxGot">${X.got.map(M => `<div class="bxGotI">${bxRewardArt(M, 70)}<b>${M.name}</b><span class="small">${M.k === 'weapon' ? 'Mythische Waffe' : 'Kosmetik-Skin'}</span></div>`).join('')}</div>` : ''}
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
  return `<canvas class="cosv" width="${sz + 30}" height="${sz + 30}" data-c="${M.id}" style="width:${sz}px;height:${sz}px"></canvas>`;
}
function bxPaintAll(root) {
  (root || document).querySelectorAll('canvas.bxCv').forEach(c => {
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
      <div class="bxPh"><canvas class="bxCv" width="160" height="160" data-bx="p1"></canvas><div><b>Phase 1 · Max & Manu</b><span class="small">Max packt und quetscht dich. Manu sitzt auf seiner Schulter und wirft Farbkleckse – die Pfützen machen dich langsam. Max wirft Bananenschalen.</span></div></div>
      <div class="bxPh p2"><canvas class="bxCv" width="160" height="160" data-bx="p2"></canvas><div><b>Phase 2 · MEGA-MAX</b><span class="small">Bei halber Kraft verwandelt sich Max. Manu setzt die Maske auf und schießt schnelle Kleckse. Max stürmt los, packt dich – und wirft dich durch den Raum!</span></div></div>
    </div>
    <div class="bxTips"><span>{star} Locke Max über seine eigenen Schalen – er rutscht aus.</span><span>{star} Gepackt? Stick schnell hin und her rütteln!</span><span>{star} Hebt Max die Arme: seitlich ausweichen.</span></div>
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
function symTagSafe() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.translate(32, 62); g.scale(0.36, 0.36); drawMaxFig(g, { t: 0, m: 0, pose: 'idle', face: 1 }); return `<img src="${c.toDataURL()}" alt="" style="width:2.6rem;height:2.6rem">`; }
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
