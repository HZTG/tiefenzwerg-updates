'use strict';
/* ================= v6.9: Zweiter Boss – Magnus Qualmus, der Bong-Dschinn =================
   Phase 1 · Magnus der Papier-Ronin: Papier-Rüstung, Papierhörner, Papierschwert mit Klebeband-Griff – und immer eine Tüte im Mundwinkel.
     Iai-Sprint, Papierflieger, Origami-Wirbel, Rauchkringel, erweckt seine Kunstwerke – und gönnt sich Züge an der Riesen-Bong.
   Phase 2 · Magnus Qualmus, der Bong-Dschinn: taucht in die Bong und steigt als Dschinn mit Baskenmütze, Weste und Umhang wieder auf.
     Drei Wünsche, Blubberblasen, Glutregen, Spiral-Kunst, Rauchschnitt – und der große Sog.
   Rauch benebelt: Bild verschwimmt, Farben laufen durch. Niederlage: Magnus raucht die Bong – und zieht dich hinein. */
const QM_ID = 'magnus';
const QM = { name: 'Magnus Qualmus', p1: 'Magnus der Papier-Ronin', p2: 'Magnus Qualmus · Bong-Dschinn', col: '#7dffa0', dark: '#0e2414',
  desc: 'Künstler, Papier-Samurai und Teilzeit-Dschinn. Wer ihn reizt, landet im Blubberwasser.' };
const QM_TRACK = [
  { n: 1, k: 'weapon', id: 'papierschwert', name: 'Papierschwert' },
  { n: 2, k: 'cosm', id: 'papierruestung', name: 'Papier-Rüstung' },
  { n: 3, k: 'weapon', id: 'blubberbong', name: 'Blubber-Bong' },
  { n: 5, k: 'pet', id: 'minidschinn', name: 'Mini-Dschinn (Begleiter)' },
  { n: 8, k: 'cosm', id: 'qmaura', name: 'Qualm-Aura' },
];
const QM_SMOKE = ['#9ad8a8', '#b6e8c0', '#7fc79a', '#cfe9d4'];
const QM_PSY = ['#ff4fd8', '#8a5cff', '#3ad0ff', '#7dff6a', '#ffd23a', '#ff6a3a'];
const QM_HAIR = '#b88a52', QM_HAIR_D = '#7a5430', QM_HAIR_L = '#e0b878', QM_SKIN = '#efc3a0', QM_SKIN_D = '#c8906c', QM_GSKIN = '#8fe0bc', QM_GSKIN_D = '#4fa884', QM_GOLD = '#ffcf4a';

function qmState() {
  if (!save.mgb || typeof save.mgb !== 'object') save.mgb = { wins: 0, losses: 0, fights: 0, best: 0, day: '', dayWin: false, bong: 0, got: [] };
  const S = save.mgb, k = dayKey(); if (S.day !== k) { S.day = k; S.dayWin = false; } if (!S.got) S.got = [];
  return S;
}
function qmLevel() { return 1 + Math.min(40, qmState().wins); }
function qmSel() { return save.bxSel === 'max' ? 'max' : 'magnus'; }

/* ================= Zeichnungen ================= */
function qmSword(g, len, glow, t) { // Papierschwert: Spitze nach +x, Griff bei 0
  g.save(); g.lineJoin = 'round';
  if (glow) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55 + Math.sin((t || 0) * 6) * 0.15; g.strokeStyle = '#7dffa0'; g.lineWidth = 9; ln(g, 6, 0, len, 0); g.restore(); }
  // Griff mit Kreppband
  rr(g, -22, -3.2, 22, 6.4, 2.6); g.lineWidth = 1.4; fs(g, lgrad(g, '#f3e2b0', '#cdb27a', -3, 3), OL);
  g.strokeStyle = 'rgba(120,90,40,.55)'; g.lineWidth = 0.8; for (let x = -19; x < 0; x += 3.6) ln(g, x, -3, x + 1.2, 3);
  // Papier-Stichblatt (gerollter Ring)
  rr(g, -1.5, -5.6, 5.5, 11.2, 2); g.lineWidth = 1.3; fs(g, '#fbfbf6', OL); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 0.7; ln(g, 1.2, -5, 1.2, 5);
  // Klinge mit schräger Spitze (Tanto) und Mittelfalz
  g.beginPath(); g.moveTo(4, -3.6); g.lineTo(len - 9, -3.6); g.lineTo(len, 1.2); g.lineTo(len - 4, 3.6); g.lineTo(4, 3.6); g.closePath();
  g.lineWidth = 1.4; fs(g, lgrad(g, '#ffffff', '#dfe2e6', -4, 4), OL);
  g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 0.8; ln(g, 5, 0.2, len - 6, 0.6); ln(g, len - 9, -3.4, len - 6, 0.6);
  g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(6, -3, len * 0.55, 1.1);
  // rote Klebeband-Markierung
  g.fillStyle = '#d6283a'; g.fillRect(len * 0.6, -3.5, len * 0.1, 7); g.strokeStyle = OL; g.lineWidth = 0.8; g.strokeRect(len * 0.6, -3.5, len * 0.1, 7);
  g.restore();
}
function qmPaperFlap(g, x, y, w, h, rot, shade) { // gefalteter Papier-Schoß
  g.save(); g.translate(x, y); g.rotate(rot);
  g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0); g.lineTo(w * 0.35, h * 0.72); g.lineTo(0, h); g.lineTo(-w * 0.45, h * 0.6); g.closePath();
  g.lineWidth = 1.3; fs(g, shade ? '#e8eaec' : '#fbfbf8', OL);
  g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 0.8; ln(g, 0, 0, 0, h); ln(g, -w * 0.45, h * 0.6, w * 0.1, h * 0.2);
  g.fillStyle = 'rgba(0,0,0,.08)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, 0); g.lineTo(w * 0.35, h * 0.72); g.lineTo(0, h); g.closePath(); g.fill();
  g.restore();
}
function qmHead(g, s, hy, ph) { // Kopf: Vokuhila, Brille, Bärtchen; Ph1 Bandana + Papierhörner, Ph2 Baskenmütze
  const t = s.t || 0, fl = s.fl;
  const sk = fl ? '#fff' : ph === 2 ? QM_GSKIN : QM_SKIN, skD = fl ? '#eee' : ph === 2 ? QM_GSKIN_D : QM_SKIN_D;
  g.save(); g.translate(0, hy); g.rotate(s.tilt || 0);
  // langer Nacken-Teil der Frisur (hinten)
  g.beginPath(); g.moveTo(-9, -6); g.quadraticCurveTo(-15, 8, -12, 22); g.quadraticCurveTo(-6, 26, -2, 18); g.quadraticCurveTo(-4, 6, -2, -2); g.closePath();
  g.lineWidth = 1.5; fs(g, fl ? '#fff' : lgrad(g, QM_HAIR, QM_HAIR_D, -6, 24), OL);
  g.strokeStyle = '#c8283a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(-9, 12, -7, 24); g.stroke(); // rote Strähne
  // Gesicht
  g.beginPath(); g.moveTo(-8, -10); g.quadraticCurveTo(-10, 4, -5, 12); g.quadraticCurveTo(1, 17, 7, 12); g.quadraticCurveTo(11, 3, 10, -9); g.quadraticCurveTo(1, -15, -8, -10); g.closePath();
  g.lineWidth = 1.6; fs(g, sk, OL);
  g.fillStyle = skD; g.globalAlpha = 0.35; g.beginPath(); g.ellipse(-6, 4, 2.4, 4.6, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
  // Ohr mit Ring
  g.beginPath(); g.ellipse(-8.6, -1, 2.2, 3.4, 0, 0, TAU); g.lineWidth = 1.2; fs(g, sk, OL); g.strokeStyle = '#d8d8e0'; g.lineWidth = 0.9; g.beginPath(); g.arc(-8.4, 2.6, 1.3, 0, TAU); g.stroke();
  // Bärtchen: schmaler Schnurrbart + Kinnbart
  const beard = fl ? '#ddd' : '#8a6034';
  g.strokeStyle = beard; g.lineWidth = 1.5; g.beginPath(); g.moveTo(1, 6.2); g.quadraticCurveTo(5, 5, 9, 6.6); g.stroke();
  g.beginPath(); g.moveTo(3, 11.5); if (ph === 2) { g.quadraticCurveTo(4, 20, 9, 25 + Math.sin(t * 3) * 1.5); g.quadraticCurveTo(7, 18, 8, 11.6); } else g.quadraticCurveTo(5.5, 17.5, 8, 11.6); g.fillStyle = beard; g.fill();
  // Mund (+ Tüte in Ph1)
  g.strokeStyle = '#6a3a2a'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(3, 9); g.quadraticCurveTo(6, s.cough ? 11 : 9.8, 9, 9); g.stroke();
  if (s.cough) { g.fillStyle = '#3a1a14'; g.beginPath(); g.ellipse(6, 9.6, 2.4, 1.8, 0, 0, TAU); g.fill(); }
  if (s.joint && !s.cough) {
    g.save(); g.translate(9, 9.2); g.rotate(0.22); rr(g, 0, -1.1, 10, 2.2, 1); g.lineWidth = 0.9; fs(g, '#f6f3ea', OL);
    g.fillStyle = '#d8c8a0'; g.fillRect(0, -1, 2.4, 2);
    g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ff7a2a'), 6, -5, 9, 9); g.restore();
    g.fillStyle = '#ff8a3a'; g.beginPath(); g.arc(10.2, 0, 1.3, 0, TAU); g.fill(); g.restore();
  }
  // Augen + Brille
  const ex = 1.5, ey = -1.6;
  g.fillStyle = '#2a1a12'; g.beginPath(); g.arc(ex, ey, 1.2, 0, TAU); g.arc(ex + 6.6, ey - 0.2, 1.2, 0, TAU); g.fill();
  if (ph === 2 && !fl) { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#7dffa0'), ex - 5, ey - 5, 10, 10); g.drawImage(glowSpr('#7dffa0'), ex + 1.6, ey - 5, 10, 10); g.restore(); }
  g.strokeStyle = '#1c1612'; g.lineWidth = 1.2; rr(g, ex - 3.6, ey - 2.8, 6, 5, 1.2); g.stroke(); rr(g, ex + 3.4, ey - 3, 6, 5, 1.2); g.stroke(); ln(g, ex + 2.4, ey - 1, ex + 3.4, ey - 1.2); ln(g, ex - 3.6, ey - 1.4, -8, -2.4);
  g.fillStyle = 'rgba(200,230,255,.22)'; g.fillRect(ex - 3, ey - 2.2, 4.8, 3.8); g.fillRect(ex + 4, ey - 2.4, 4.8, 3.8);
  if (s.visor && !fl) { g.save(); g.globalAlpha = 0.85; g.fillStyle = '#ff2a3a'; rr(g, ex - 5, ey - 3.6, 16, 6.4, 1); g.fill(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(glowSpr('#ff2a3a'), ex - 6, ey - 10, 20, 20); g.restore(); }
  // Haar oben: wuscheliges Volumen
  const hair = fl ? '#fff' : QM_HAIR;
  g.beginPath(); g.moveTo(-11, -4); g.quadraticCurveTo(-16, -14, -11, -20); g.quadraticCurveTo(-10, -28, -2, -27); g.quadraticCurveTo(4, -31, 9, -26);
  g.quadraticCurveTo(16, -25, 14, -16); g.quadraticCurveTo(17, -11, 12, -7); g.quadraticCurveTo(4, -13, -4, -10); g.quadraticCurveTo(-9, -9, -11, -4); g.closePath();
  g.lineWidth = 1.6; fs(g, hair, OL);
  if (!fl) { g.strokeStyle = QM_HAIR_L; g.lineWidth = 1; for (const [a, b, c, d] of [[-8, -20, -3, -24], [0, -24, 5, -27], [7, -22, 12, -19], [-11, -12, -7, -17]]) ln(g, a, b, c, d);
    g.strokeStyle = QM_HAIR_D; for (const [a, b, c, d] of [[-5, -15, 0, -19], [4, -17, 9, -15]]) ln(g, a, b, c, d); }
  if (ph === 1) {
    // schwarzes Paisley-Bandana
    g.beginPath(); g.moveTo(-12, -10); g.quadraticCurveTo(1, -17, 13, -11); g.lineTo(13, -6.5); g.quadraticCurveTo(1, -12, -12, -5.5); g.closePath(); g.lineWidth = 1.3; fs(g, '#16141a', OL);
    g.fillStyle = 'rgba(240,240,240,.85)'; for (const [x, y] of [[-8, -9.6], [-3, -11.2], [2.5, -11.8], [7.5, -10.8], [11, -9.2]]) { g.beginPath(); g.ellipse(x, y, 1.1, 0.7, 0.4, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(240,240,240,.6)'; g.lineWidth = 0.5; g.beginPath(); g.arc(0, -10.6, 1.8, 0.4, 3.6); g.stroke();
    g.fillStyle = '#16141a'; g.beginPath(); g.moveTo(-12, -9); g.lineTo(-19, -5 + Math.sin(t * 4) * 1.5); g.lineTo(-17, -2); g.closePath(); g.fill(); g.lineWidth = 1; g.strokeStyle = OL; g.stroke();
    // Papier-Hörner (Origami)
    for (const sd of [-1, 1]) {
      g.save(); g.translate(sd * 9.5 + 1, -11.5); g.scale(sd, 1);
      g.beginPath(); g.moveTo(-2, 2.5); g.lineTo(20, -7); g.lineTo(3, -4.5); g.closePath(); g.lineWidth = 1.3; fs(g, '#fbfbf8', OL);
      g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.moveTo(-2, 2.5); g.lineTo(20, -7); g.lineTo(2, -0.5); g.closePath(); g.fill();
      g.restore();
    }
  } else {
    // goldener Ohrring
    g.strokeStyle = fl ? '#fff' : QM_GOLD; g.lineWidth = 1.6; g.beginPath(); g.arc(-8.6, 4.6, 3, 0, TAU); g.stroke();
    // Dschinn-Turban um den Kopf, darauf schräg die Baskenmütze
    g.beginPath(); g.moveTo(-13, -8); g.quadraticCurveTo(-15, -20, -4, -22); g.quadraticCurveTo(9, -24, 15, -16); g.quadraticCurveTo(16, -10, 13, -7); g.quadraticCurveTo(0, -13, -13, -8); g.closePath();
    g.lineWidth = 1.5; fs(g, fl ? '#fff' : lgrad(g, '#9a4ad0', '#4a1a7a', -22, -7), OL);
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1; for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(-12 + k * 2, -10 - k * 3); g.quadraticCurveTo(1, -16 - k * 3, 14 - k, -10 - k * 2); g.stroke(); }
    g.strokeStyle = fl ? '#fff' : QM_GOLD; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-13, -8.5); g.quadraticCurveTo(0, -13.5, 13, -7.5); g.stroke();
    g.beginPath(); g.ellipse(4, -21, 14, 6.4, -0.22, 0, TAU); g.lineWidth = 1.5; fs(g, '#1a1820', OL);
    g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.ellipse(1, -24, 7, 2.2, -0.22, 0, TAU); g.fill();
    g.strokeStyle = OL; g.lineWidth = 1.6; ln(g, 5, -27, 6, -30.5);
    // Juwel mit Feder
    g.strokeStyle = fl ? '#fff' : '#ff7ad8'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(3, -15); g.quadraticCurveTo(-2, -30, 6 + Math.sin(t * 3) * 2, -38); g.stroke();
    g.strokeStyle = fl ? '#fff' : '#ffd0f0'; g.lineWidth = 0.8; for (let i = 0; i < 5; i++) { const y = -19 - i * 3.6; ln(g, 1 + i * 0.4, y, -2 + i * 0.3, y - 3); }
    if (!fl) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7 + Math.sin(t * 5) * 0.25; g.drawImage(glowSpr('#7dffa0'), -6, -25, 18, 18); g.restore(); }
    g.beginPath(); g.moveTo(3, -19.5); g.lineTo(6.5, -15.5); g.lineTo(3, -11.5); g.lineTo(-0.5, -15.5); g.closePath(); g.lineWidth = 1.2; fs(g, fl ? '#fff' : '#3aff8a', QM_GOLD);
    g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(2, -18, 1.4, 1.4);
  }
  g.restore();
}
function qmArm(g, sx, sy, hx, hy, col, w, fl) {
  const mx = (sx + hx) / 2, my = (sy + hy) / 2 + 4;
  g.strokeStyle = OL; g.lineWidth = w + 3; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my, hx, hy); g.stroke();
  g.strokeStyle = fl ? '#fff' : col; g.lineWidth = w; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my, hx, hy); g.stroke();
  return { mx, my };
}
/* Pose → Handpositionen und Schwertwinkel (Figur blickt nach rechts) */
function qmPose(s) {
  const t = s.t || 0, pose = s.pose || 'idle', pk = s.pk || 0;
  const P = { fh: [14, -64], bh: [-12, -60], sw: -1.1, lean: 0, swordIn: 'f' };
  if (s.ph === 2 && (pose === 'idle' || pose === 'walk')) { P.fh = [-7, -77]; P.bh = [9, -79]; P.sw = -1.45; P.cross = true; return P; }
  switch (pose) {
    case 'walk': P.fh = [15, -62 + Math.sin(t * 9) * 2]; P.bh = [-12 - Math.sin(t * 9) * 3, -62]; P.sw = -0.35; break;
    case 'aim': P.fh = [-14, -66]; P.bh = [-6, -68]; P.sw = Math.PI - 0.15; P.lean = 0.18; break;
    case 'dash': P.fh = [26, -80]; P.bh = [-16, -72]; P.sw = -0.05; P.lean = 0.3; break;
    case 'spin': { const a = t * 22; P.fh = [Math.cos(a) * 18, -74 + Math.sin(a) * 8]; P.bh = [-12, -64]; P.sw = a; break; }
    case 'throw': P.fh = [10, -66]; P.bh = [24 - pk * 4, -92 + pk * 10]; P.sw = -0.6; break;
    case 'zug': P.fh = [18, -70]; P.bh = [18, -102]; P.sw = 1.25; P.lean = 0.42; break;
    case 'cough': P.fh = [14, -60]; P.bh = [12, -96]; P.sw = 1.3; P.lean = 0.25 + Math.sin(t * 22) * 0.06; break;
    case 'cast': P.fh = [20, -84]; P.bh = [-22, -96 + Math.sin(t * 6) * 3]; P.sw = -0.9; break;
    case 'slash': P.fh = [28 - pk * 10, -92 + pk * 40]; P.bh = [-14, -70]; P.sw = -1.3 + pk * 2.2; break;
    case 'jump': P.fh = [10, -104]; P.bh = [-10, -104]; P.sw = -1.5; break;
    case 'flex': P.fh = [22, -100]; P.bh = [-20, -78]; P.sw = -1.4; break;
    default: P.fh = [13, -62 + Math.sin(t * 2) * 1]; P.bh = [-12, -61]; P.sw = -2.05; // Schwert auf der Schulter
  }
  return P;
}
function drawMagnusFig(g, s) {
  const t = s.t || 0, pose = s.pose || 'idle', fl = !!s.fl, ph = s.ph || 1;
  const P = qmPose(s), walk = pose === 'walk' ? Math.sin(t * 9) : pose === 'dash' ? Math.sin(t * 18) : 0;
  const bob = ph === 2 ? Math.sin(t * 2.4) * 4 : pose === 'walk' ? Math.abs(Math.cos(t * 9)) * 2 : Math.sin(t * 2.2) * 0.8;
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  g.translate(0, -bob);
  if (ph === 1) {
    // Beine: Westernstiefel, gestreifte Socken, weite 3/4-Hose
    for (const sd of [-1, 1]) {
      const lift = Math.max(0, walk * sd) * 7, kx = sd * 6 + walk * sd * 4, fy = -lift;
      g.save(); g.translate(kx, fy);
      g.fillStyle = fl ? '#fff' : '#f4f4f2'; g.strokeStyle = OL; g.lineWidth = 1.3; rr(g, -3.4, -26, 7, 14, 2); g.fill(); g.stroke();
      g.fillStyle = '#1a1a1e'; g.fillRect(-3.4, -24, 7, 1.6); g.fillRect(-3.4, -21, 7, 1.6);
      g.beginPath(); g.moveTo(-4.6, -14); g.lineTo(4.6, -14); g.lineTo(5, -4); g.lineTo(13, -2.5); g.quadraticCurveTo(14.5, 0.5, 11, 1); g.lineTo(-5, 1); g.closePath();
      g.lineWidth = 1.4; fs(g, fl ? '#fff' : lgrad(g, '#4a4a32', '#22221a', -14, 1), OL);
      g.strokeStyle = 'rgba(210,200,150,.45)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-2, -11); g.quadraticCurveTo(2, -8, 0, -5); g.quadraticCurveTo(-2, -3, 2, -2); g.stroke();
      g.restore();
    }
    // Hose
    g.beginPath(); g.moveTo(-12, -56); g.lineTo(12, -56); g.lineTo(15 + walk * 2, -24); g.lineTo(2, -25); g.lineTo(0, -40); g.lineTo(-2, -25); g.lineTo(-15 - walk * 2, -24); g.closePath();
    g.lineWidth = 1.6; fs(g, fl ? '#fff' : lgrad(g, '#26262c', '#101014', -56, -24), OL);
    g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1; ln(g, -7, -50, -11, -27); ln(g, 7, -50, 11, -27);
    // Papier-Schöße
    qmPaperFlap(g, -9, -57, 14, 28, 0.16 + Math.sin(t * 3) * 0.04, true);
    qmPaperFlap(g, 8, -57, 15, 31, -0.12 - walk * 0.1, false);
  } else {
    // Rauchschweif statt Beinen
    const tail = s.tail != null ? s.tail : 1;
    for (let i = 22; i >= 0; i--) {
      const k = i / 22, x = Math.sin(t * 2 + k * 6) * 12 * k + k * k * 26, y = -40 + (k * 64 - k * k * 14) * tail, r = (17 - k * 14) * (0.9 + Math.sin(t * 5 + i) * 0.08);
      g.fillStyle = fl ? '#fff' : `rgba(${i % 3 === 0 ? '120,210,170' : i % 2 ? '154,216,168' : '190,236,200'},${0.9 - k * 0.55})`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    }
    if (!fl) { g.strokeStyle = 'rgba(230,255,240,.5)'; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i <= 20; i++) { const k = i / 20; g.lineTo(Math.sin(t * 2 + k * 6) * 12 * k + k * k * 26 - 4, -36 + (k * 64 - k * k * 14) * tail); } g.stroke();
      for (let i = 0; i < 5; i++) { const ph_ = (t * 0.7 + i / 5) % 1, a = i * 1.3 + t; g.save(); g.globalAlpha = Math.sin(ph_ * Math.PI); g.translate(Math.cos(a) * 30, -60 - ph_ * 70 + Math.sin(a) * 10); g.fillStyle = i % 2 ? QM_GOLD : '#ffffff'; star5(g, 2.8, 1); g.fill(); g.restore(); } }
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35; g.drawImage(glowSpr('#7dffa0'), -40, -60, 80, 80); g.restore();
    // weite beige Hose, die im Rauch verschwindet
    g.beginPath(); g.moveTo(-13, -58); g.lineTo(13, -58); g.quadraticCurveTo(17, -46, 10, -36); g.quadraticCurveTo(0, -30, -10, -36); g.quadraticCurveTo(-17, -46, -13, -58); g.closePath();
    g.lineWidth = 1.5; fs(g, fl ? '#fff' : lgrad(g, '#d8c8a0', 'rgba(200,190,150,.4)', -58, -32), OL);
    g.fillStyle = 'rgba(120,60,140,.25)'; g.beginPath(); g.ellipse(-5, -44, 3, 2, 0.5, 0, TAU); g.fill(); g.fillStyle = 'rgba(60,120,200,.22)'; g.beginPath(); g.ellipse(6, -40, 2.4, 1.8, 0, 0, TAU); g.fill();
  }
  g.save(); g.translate(0, -56); g.rotate(P.lean); g.translate(0, 56);
  // Umhang (Ph2) hinter dem Körper
  if (ph === 2) {
    const wv = Math.sin(t * 3) * 4;
    g.beginPath(); g.moveTo(-15, -96); g.quadraticCurveTo(-30 - wv, -60, -26 + wv, -30); g.lineTo(-8, -40); g.lineTo(10, -34); g.quadraticCurveTo(22, -60, 15, -96); g.closePath();
    g.lineWidth = 1.6; fs(g, fl ? '#fff' : lgrad(g, '#24222a', '#0c0b10', -96, -30), OL);
  }
  // hinterer Arm
  const shY = -95, armC = ph === 2 ? QM_GSKIN : QM_SKIN, skinC = fl ? '#fff' : armC;
  const cuff = (sx, sy, hx, hy) => { if (ph !== 2) return; const x = sx + (hx - sx) * 0.8, y = sy + (hy - sy) * 0.8 + 1, a = Math.atan2(hy - sy, hx - sx); g.save(); g.translate(x, y); g.rotate(a); rr(g, -3, -4.4, 6, 8.8, 1.6); g.lineWidth = 1; fs(g, fl ? '#fff' : lgrad(g, '#fff0a0', '#c89a1a', -4, 4), OL); g.restore(); };
  const backArm = () => {
  qmArm(g, -12, shY + 3, P.bh[0], P.bh[1], armC, 5.4, fl);
  if (ph === 2) { g.save(); const k = 0.45; g.strokeStyle = OL; g.lineWidth = 10; ln(g, -12, shY + 3, -12 + (P.bh[0] + 12) * k, shY + 3 + (P.bh[1] - shY - 3) * k); g.strokeStyle = fl ? '#fff' : '#ece4d0'; g.lineWidth = 7.4; ln(g, -12, shY + 3, -12 + (P.bh[0] + 12) * k, shY + 3 + (P.bh[1] - shY - 3) * k); g.restore(); }
  cuff(-12, shY + 3, P.bh[0], P.bh[1]); g.fillStyle = skinC; g.strokeStyle = OL; g.lineWidth = 1.2; g.beginPath(); g.arc(P.bh[0], P.bh[1], 3.6, 0, TAU); g.fill(); g.stroke();
  if (ph === 2 && pose !== 'zug' && pose !== 'cough') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6; g.drawImage(glowSpr('#7dffa0'), P.bh[0] - 9, P.bh[1] - 9, 18, 18); g.restore(); }
  };
  if (!P.cross) backArm();
  // Torso
  if (ph === 1) {
    g.beginPath(); g.moveTo(-15, -96); g.quadraticCurveTo(0, -100, 15, -96); g.lineTo(12, -58); g.lineTo(-12, -58); g.closePath();
    g.lineWidth = 1.7; fs(g, fl ? '#fff' : lgrad(g, '#24242a', '#121216', -96, -58), OL);
    // Papier-Schuppenpanzer: Schärpe von der Schulter zur Hüfte + Brustschuppen
    const sc = (x, y, w, h, r) => { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.lineWidth = 0.9; fs(g, fl ? '#fff' : '#f8f8f4', 'rgba(60,60,60,.7)'); g.restore(); };
    for (let i = 0; i < 7; i++) { const k = i / 6; sc(-11 + k * 21, -93 + k * 33, 9, 7, 0.7 + (i % 2) * 0.15); sc(-8 + k * 19, -91 + k * 30, 8, 6, 0.55); }
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) sc(-9 + c * 6 + r * 2, -88 + r * 6, 6, 5, 0.1 * (c - 1));
    g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.moveTo(-13, -60); g.lineTo(12, -60); g.lineTo(12, -66); g.lineTo(-13, -64); g.closePath(); g.fill();
    // rote Schärpe
    g.beginPath(); g.moveTo(-13, -62); g.lineTo(13, -63); g.lineTo(13, -56); g.lineTo(-13, -55); g.closePath(); g.lineWidth = 1.3; fs(g, fl ? '#fff' : '#8a1a24', OL);
    g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(-12, -61.5, 24, 1.4);
    // Papier-Schulterstück
    qmPaperFlap(g, 13, -97, 12, 12, -1.2, false);
  } else {
    // weißes Hemd, schwarze Weste, Nietengürtel
    g.beginPath(); g.moveTo(-15, -96); g.quadraticCurveTo(0, -100, 15, -96); g.lineTo(13, -58); g.lineTo(-13, -58); g.closePath();
    g.lineWidth = 1.7; fs(g, fl ? '#fff' : '#ece4d0', OL);
    g.beginPath(); g.moveTo(-14, -94); g.lineTo(-4, -94); g.lineTo(0, -80); g.lineTo(4, -94); g.lineTo(14, -94); g.lineTo(13, -56); g.lineTo(2, -52); g.lineTo(-2, -52); g.lineTo(-13, -56); g.closePath();
    g.lineWidth = 1.5; fs(g, fl ? '#fff' : lgrad(g, '#2a2a36', '#121218', -94, -52), OL);
    g.fillStyle = '#d8d8e0'; for (const y of [-76, -69, -62]) { g.beginPath(); g.arc(0.6, y, 1.2, 0, TAU); g.fill(); }
    g.beginPath(); g.moveTo(-4, -95); g.lineTo(0, -88); g.lineTo(4, -95); g.lineTo(2, -99); g.lineTo(-2, -99); g.closePath(); g.lineWidth = 1; fs(g, fl ? '#fff' : '#f4eedc', OL);
    rr(g, -14, -60, 28, 5, 1.5); g.lineWidth = 1.2; fs(g, '#16161a', OL); g.fillStyle = '#cfd4dc'; for (let x = -12; x < 13; x += 3.2) { g.beginPath(); g.arc(x, -57.5, 0.9, 0, TAU); g.fill(); }
    // goldene Schärpe mit Knoten
    g.fillStyle = fl ? '#fff' : QM_GOLD; g.strokeStyle = OL; g.lineWidth = 1; g.beginPath(); g.moveTo(-14, -62); g.lineTo(14, -63); g.lineTo(14, -59); g.lineTo(-14, -58); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(9, -60); g.quadraticCurveTo(13, -50, 10 + Math.sin(t * 3) * 2, -42); g.lineTo(7, -44); g.quadraticCurveTo(9, -52, 6, -60); g.closePath(); g.fill(); g.stroke();
    // Perlenkette
    g.fillStyle = '#f4f4f0'; for (let i = 0; i < 9; i++) { const a = 0.4 + i * 0.29; g.beginPath(); g.arc(Math.cos(a) * 8 - 0.5, -97 + Math.sin(a) * 6, 0.9, 0, TAU); g.fill(); }
  }
  if (P.cross) backArm();
  // Hals + Kette
  g.fillStyle = skinC; g.strokeStyle = OL; g.lineWidth = 1.3; rr(g, -3.5, -104, 7, 9, 2); g.fill(); g.stroke();
  if (ph === 1) { g.strokeStyle = '#2a2016'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-4, -98); g.quadraticCurveTo(0, -88, 4, -98); g.stroke(); g.fillStyle = '#9aa0a8'; g.beginPath(); g.moveTo(-0.5, -90); g.lineTo(1.5, -86); g.lineTo(-1.5, -86); g.closePath(); g.fill(); }
  // Kopf
  qmHead(g, Object.assign({}, s, { joint: ph === 1 && s.joint !== false, tilt: pose === 'zug' ? 0.32 : pose === 'cough' ? 0.25 : 0 }), -114, ph);
  // vorderer Arm mit Schwert
  const fh = P.fh;
  qmArm(g, 12, shY + 3, fh[0], fh[1], armC, 5.6, fl);
  if (ph === 1) { // Papier-Armband mit Zackenkante
    const ax = 12 + (fh[0] - 12) * 0.3, ay = shY + 3 + (fh[1] - shY - 3) * 0.3;
    g.save(); g.translate(ax, ay); g.rotate(Math.atan2(fh[1] - shY, fh[0] - 12) + Math.PI / 2);
    g.beginPath(); g.moveTo(-5, -3); for (let i = 0; i <= 4; i++) g.lineTo(-5 + i * 2.5, i % 2 ? -5 : -3); g.lineTo(5, 3); for (let i = 4; i >= 0; i--) g.lineTo(-5 + i * 2.5, i % 2 ? 5 : 3); g.closePath();
    g.lineWidth = 1; fs(g, '#fbfbf8', OL); g.restore();
  } else { const k = 0.45; g.strokeStyle = OL; g.lineWidth = 10; ln(g, 12, shY + 3, 12 + (fh[0] - 12) * k, shY + 3 + (fh[1] - shY - 3) * k); g.strokeStyle = fl ? '#fff' : '#ece4d0'; g.lineWidth = 7.4; ln(g, 12, shY + 3, 12 + (fh[0] - 12) * k, shY + 3 + (fh[1] - shY - 3) * k); }
  if (!s.noSword) { g.save(); if (P.cross) { g.translate(30, -74 + Math.sin(t * 2.2) * 4); g.rotate(-1.62 + Math.sin(t * 1.4) * 0.08); g.translate(-18, 0); } else { g.translate(fh[0], fh[1]); g.rotate(P.sw); } qmSword(g, 58, ph === 2, t); g.restore(); }
  cuff(12, shY + 3, fh[0], fh[1]); g.fillStyle = skinC; g.strokeStyle = OL; g.lineWidth = 1.2; g.beginPath(); g.arc(fh[0], fh[1], 3.8, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = '#c8ccd4'; g.beginPath(); g.arc(fh[0] + 1.5, fh[1] + 1.4, 1.1, 0, TAU); g.fill(); // Ring
  g.restore();
  g.restore();
}

/* Riesen-Bong (Ursprung: Boden-Mitte), Höhe ~150 */
function qmDrawBong(g, x, y, sc, st) {
  st = st || {}; const t = st.t != null ? st.t : time, glow = st.glow || 0, bub = st.bub || 0;
  g.save(); g.translate(x, y); g.scale(sc, sc); g.lineJoin = 'round';
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, 2, 40, 10, 0, 0, TAU); g.fill();
  // Fuß-Kolben
  g.beginPath(); g.moveTo(-14, -62); g.lineTo(-14, -52); g.quadraticCurveTo(-38, -40, -36, -16); g.quadraticCurveTo(-34, 2, 0, 2); g.quadraticCurveTo(34, 2, 36, -16); g.quadraticCurveTo(38, -40, 14, -52); g.lineTo(14, -62); g.closePath();
  g.fillStyle = 'rgba(170,240,200,.16)'; g.fill();
  // Wasser
  g.save(); g.clip();
  const wl = -26 + Math.sin(t * 3) * 1.2 - bub * 3;
  g.fillStyle = st.water || 'rgba(90,210,150,.5)'; g.fillRect(-40, wl, 80, 40);
  g.strokeStyle = 'rgba(220,255,235,.6)'; g.lineWidth = 1.2; g.beginPath(); for (let i = -40; i <= 40; i += 4) g.lineTo(i, wl + Math.sin(t * 6 + i * 0.3) * (1 + bub * 2)); g.stroke();
  const nb = 6 + Math.floor(bub * 14);
  for (let i = 0; i < nb; i++) { const ph = (t * (1.2 + bub * 2.4) + i * 0.37) % 1, bx = -24 + ((i * 37) % 48) + Math.sin(t * 4 + i) * 2, by = -2 - ph * (wl + 2) * -1 - ph * 0; const yy = -2 + (wl + 2) * ph;
    g.strokeStyle = `rgba(230,255,240,${0.75 * (1 - ph * 0.4)})`; g.lineWidth = 1; g.beginPath(); g.arc(bx, yy, 1.4 + (i % 3) + bub * 1.5, 0, TAU); g.stroke(); }
  if (st.inside) st.inside(g, wl);
  g.restore();
  g.lineWidth = 2.2; g.strokeStyle = 'rgba(20,40,30,.9)'; g.beginPath(); g.moveTo(-14, -62); g.lineTo(-14, -52); g.quadraticCurveTo(-38, -40, -36, -16); g.quadraticCurveTo(-34, 2, 0, 2); g.quadraticCurveTo(34, 2, 36, -16); g.quadraticCurveTo(38, -40, 14, -52); g.lineTo(14, -62); g.stroke();
  // Rohr
  g.beginPath(); g.rect(-13, -150, 26, 90); g.fillStyle = 'rgba(170,240,200,.14)'; g.fill(); g.lineWidth = 2.2; g.stroke();
  g.strokeStyle = 'rgba(30,60,40,.55)'; g.lineWidth = 1.4; for (const yy of [-118, -112]) { ln(g, -13, yy, -7, yy + 3); ln(g, 13, yy, 7, yy + 3); } // Eis-Kerben
  // Mundstück
  g.beginPath(); g.ellipse(0, -150, 15, 4.5, 0, 0, TAU); g.fillStyle = 'rgba(200,255,225,.3)'; g.fill(); g.lineWidth = 2; g.stroke();
  // Glanzlichter
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2.4; ln(g, -8, -142, -8, -70); g.beginPath(); g.arc(0, -22, 28, 3.6, 4.4); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1.4; ln(g, 7, -140, 7, -100);
  // Sticker: Spirale & Smiley
  g.save(); g.translate(6, -92); g.fillStyle = '#ff4fd8'; g.beginPath(); g.arc(0, 0, 5.5, 0, TAU); g.fill(); g.strokeStyle = '#2a0a2a'; g.lineWidth = 1; g.beginPath(); for (let a = 0; a < 12; a += 0.3) g.lineTo(Math.cos(a) * a * 0.42, Math.sin(a) * a * 0.42); g.stroke(); g.restore();
  // Chillum/Steckrohr mit Kopf
  // Steckrohr taucht ins Wasser, der Kopf ragt links schräg aus dem Kolben
  g.save(); g.translate(QM_STEM.x, QM_STEM.y); g.rotate(QM_STEM.a);
  g.beginPath(); g.rect(-3, -40, 6, 44); g.fillStyle = 'rgba(170,240,200,.25)'; g.fill(); g.strokeStyle = 'rgba(20,40,30,.9)'; g.lineWidth = 1.8; g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1; ln(g, -1.5, -36, -1.5, -2); g.strokeStyle = 'rgba(20,40,30,.9)'; g.lineWidth = 1.8;
  g.beginPath(); g.moveTo(-9, -52); g.lineTo(9, -52); g.lineTo(4, -39); g.lineTo(-4, -39); g.closePath(); g.fillStyle = 'rgba(180,250,210,.35)'; g.fill(); g.stroke();
  // Kraut & Glut im Kopf
  g.fillStyle = '#3a5a2a'; g.beginPath(); g.ellipse(0, -51, 7.5, 2.4, 0, 0, TAU); g.fill();
  if (glow > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = glow; g.drawImage(glowSpr('#ff7a2a'), -18, -68, 36, 36); g.restore(); g.fillStyle = `rgba(255,${120 + glow * 80},40,${0.6 + glow * 0.4})`; g.beginPath(); g.ellipse(0, -51, 6, 2, 0, 0, TAU); g.fill(); }
  g.restore();
  // Rauch im Rohr
  if (st.smoke) { g.save(); g.globalAlpha = st.smoke * 0.75; g.fillStyle = '#cfe9d4'; for (let i = 0; i < 6; i++) { const yy = -64 - ((t * 60 + i * 15) % 86); g.beginPath(); g.arc(Math.sin(t * 3 + i) * 4, yy, 7 + i % 3, 0, TAU); g.fill(); } g.restore(); }
  g.restore();
}
/* Kunst: Kreide-Pirat (Skelett im Pastell-Stil auf schwarzem Grund) */
function qmDrawPirat(g, t, pose, fl) {
  const walk = pose === 'walk' ? Math.sin(t * 8) : 0, sw = pose === 'swing';
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  const chalk = (col, w) => { g.strokeStyle = fl ? '#fff' : col; g.lineWidth = w; };
  // Stiefel
  for (const sd of [-1, 1]) { const l = Math.max(0, walk * sd) * 4; g.fillStyle = fl ? '#fff' : '#a0603a'; g.beginPath(); g.moveTo(sd * 5 - 4, -12 - l); g.lineTo(sd * 5 + 4, -12 - l); g.lineTo(sd * 5 + 7, -l); g.lineTo(sd * 5 - 4, -l); g.closePath(); g.fill(); chalk('#2a160a', 1); g.stroke(); }
  // Knochenbeine
  chalk('#ecece4', 2.4); ln(g, -4, -12, -3, -26); ln(g, 5, -12, 3, -26);
  // Schärpe pink/lila
  g.fillStyle = fl ? '#fff' : '#d0408a'; g.beginPath(); g.moveTo(-9, -30); g.lineTo(9, -31); g.lineTo(11, -24); g.lineTo(4, -12 + Math.sin(t * 5) * 1); g.lineTo(-2, -26); g.lineTo(-9, -24); g.closePath(); g.fill();
  chalk('#5a68d8', 1); ln(g, -6, -28, 6, -29); ln(g, 3, -22, 4, -14);
  // gelber Mantel
  g.fillStyle = fl ? '#fff' : '#e8d48a'; g.beginPath(); g.moveTo(-10, -48); g.lineTo(10, -48); g.lineTo(13, -26); g.lineTo(8, -30); g.lineTo(-8, -30); g.lineTo(-13, -26); g.closePath(); g.fill(); chalk('#8a6a2a', 1.1); g.stroke();
  // Rippen
  chalk('#f4f4ec', 1.4); for (let i = 0; i < 4; i++) ln(g, -4, -44 + i * 3.4, 4, -44 + i * 3.4); ln(g, 0, -46, 0, -32);
  // Arme + Säbel
  chalk('#ecece4', 2.2); ln(g, -9, -46, -13, -32 + walk * 2);
  const ha = sw ? -1.6 + Math.min(1, (t % 1) * 3) * 2.4 : -0.6 + walk * 0.2;
  const hx = 9 + Math.cos(ha) * 10, hy = -44 + Math.sin(ha) * 10; ln(g, 9, -46, hx, hy);
  g.save(); g.translate(hx, hy); g.rotate(ha - 0.4); chalk('#dfe6ee', 2.2); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(10, -3, 18, -9); g.stroke(); chalk('#8a6a2a', 2); ln(g, -1, -3, 1, 3); g.restore();
  // Totenkopf mit Bandana (rot-blau gestreift) und Haaren
  g.fillStyle = fl ? '#fff' : '#7a4a2a'; g.beginPath(); g.ellipse(0, -52, 10, 7, 0, 0, TAU); g.fill();
  g.fillStyle = fl ? '#fff' : '#f0f0ea'; g.beginPath(); g.ellipse(0, -55, 7, 8, 0, 0, TAU); g.fill(); g.fillRect(-4.5, -50, 9, 5);
  g.fillStyle = '#1a1414'; g.beginPath(); g.ellipse(-2.6, -56, 2, 2.4, 0, 0, TAU); g.ellipse(2.6, -56, 2, 2.4, 0, 0, TAU); g.fill(); g.fillRect(-0.6, -53, 1.2, 2);
  chalk('#1a1414', 0.8); for (let x = -3; x <= 3; x += 1.5) ln(g, x, -48, x, -46);
  g.fillStyle = fl ? '#fff' : '#c8304a'; g.beginPath(); g.moveTo(-8, -60); g.quadraticCurveTo(0, -67, 8, -60); g.lineTo(8, -58); g.lineTo(-8, -58); g.closePath(); g.fill();
  chalk('#4a5ad0', 1.2); ln(g, -7, -61, 7, -61); ln(g, -6, -63, 6, -63);
  // Kreide-Krümel am Rand
  if (!fl) { g.fillStyle = 'rgba(255,255,250,.75)'; const rng = mulberry32(7 + Math.floor(t * 6)); for (let i = 0; i < 14; i++) g.fillRect(-12 + rng() * 24, -66 + rng() * 66, 1.2, 1.2); }
  g.restore();
}
/* Kunst: Strudel-Auge (rot-grün gestreifte Form mit Auge, Spiralen) */
function qmDrawAuge(g, t, fl, look) {
  g.save(); g.rotate(Math.sin(t * 2) * 0.15);
  const N = 7; for (let i = 0; i < N; i++) { const a = i / N * TAU + t * 0.8, r = 15; g.save(); g.rotate(a);
    g.beginPath(); g.moveTo(4, -3); g.quadraticCurveTo(r, -8, r + 4, 0); g.quadraticCurveTo(r, 8, 4, 3); g.closePath(); g.fillStyle = fl ? '#fff' : (i % 2 ? '#d8303a' : '#2a8a4a'); g.fill();
    g.strokeStyle = '#140808'; g.lineWidth = 1; g.stroke(); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 0.7; ln(g, 7, 0, r + 1, 0); g.restore(); }
  g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.lineWidth = 1.4; fs(g, fl ? '#fff' : '#f4eee0', OL);
  const lx = Math.cos(look || 0) * 3, ly = Math.sin(look || 0) * 3;
  g.fillStyle = fl ? '#fff' : '#e07a2a'; g.beginPath(); g.arc(lx, ly, 5, 0, TAU); g.fill();
  g.strokeStyle = '#7a3a0a'; g.lineWidth = 0.6; for (let i = 0; i < 10; i++) { const a = i * TAU / 10; ln(g, lx + Math.cos(a) * 2, ly + Math.sin(a) * 2, lx + Math.cos(a) * 4.6, ly + Math.sin(a) * 4.6); }
  g.fillStyle = '#100808'; g.beginPath(); g.ellipse(lx, ly, 2.2, 3, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(lx - 1.4, ly - 1.6, 1, 0, TAU); g.fill();
  g.restore();
}
function qmSpiral(g, x, y, r, col, a0, w) { g.save(); g.translate(x, y); g.rotate(a0 || 0); g.strokeStyle = col; g.lineWidth = w || 2; g.beginPath(); for (let a = 0; a < 16; a += 0.25) { const q = a / 16 * r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.stroke(); g.restore(); }
function qmLeaf(g, x, y, s, rot, col) { // 7-fingriges Blatt (Deko im Rauch)
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.fillStyle = col;
  for (let i = -3; i <= 3; i++) { const a = i * 0.42 - Math.PI / 2, L = 10 - Math.abs(i) * 2; g.save(); g.rotate(a + Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-1.6, -L * 0.5, 0, -L); g.quadraticCurveTo(1.6, -L * 0.5, 0, 0); g.fill(); g.restore(); }
  g.restore();
}

/* ================= Kampf: Zustand & Aufbau ================= */
EN.qmag = { name: 'Magnus', r: 30, hp: 4000, dmg: 70, speed: 92, xp: 0, gold: 0, boss: true };
EN.qmpirat = { name: 'Kreide-Pirat', r: 15, hp: 300, dmg: 30, speed: 96, xp: 0, gold: 0 };
EN.qmauge = { name: 'Strudel-Auge', r: 16, hp: 260, dmg: 26, speed: 70, xp: 0, gold: 0, fly: true };
let qmPending = null;
function qmB() { return run && run.qm; }
function qmMag() { return enemies.find(e => e.type === 'qmag' && e.hp > 0); }
function qmBong() { return { x: W / 2, y: R.y + 212, sc: 0.9 }; } // 7.1.1: tiefer, damit die Boss-Leiste das Mundstück nicht verdeckt
const QM_STEM = { x: -6, y: -18, a: -0.8 }; // Steckrohr: Fuß im Wasser, Winkel nach links oben
function qmBowl() { const b = qmBong(); return { x: b.x + (QM_STEM.x + Math.sin(QM_STEM.a) * 51) * b.sc, y: b.y + (QM_STEM.y - Math.cos(QM_STEM.a) * 51) * b.sc }; }
function qmMouth() { const b = qmBong(); return { x: b.x, y: b.y - 150 * b.sc }; }
function qmEasels() { return [{ x: R.x + 84, y: R.y + 330, k: 'pirat' }, { x: R.x + R.w - 84, y: R.y + 330, k: 'auge' }]; }
function qmArena() {
  const B = CHAPTERS[0];
  return Object.assign({}, B, { name: 'Magnus’ Qualm-Atelier', short: 'Qualm-Atelier', floor: '#2a1e30', wall: '#120a18', rock: '#4a3a52', accent: '#7dffa0', glow: '#b6ffcc', dark: 'rgba(12,4,20,0.42)', boss: 'Magnus' });
}
/* tatsächlicher Schaden pro Sekunde des Spielers (inkl. Lauf-Upgrades & Boss-Bonus) */
function qmPDps() {
  const WT = WTYPES[p.wtype] || {};
  const v = p.atk * p.atkSpd * (1 + Math.min(1, p.crit || 0) * ((p.critMul || 2) - 1)) * (WT.count || 1) * (WT.aoe ? 1.25 : 1) * 1.35 * (p.bossMul || 1);
  return Number.isFinite(v) ? Math.max(1, v) : 1; // nie NaN: sonst würde auch die Treffer-Obergrenze NaN
}
function qmStart() {
  const S = qmState(); S.fights++; persist();
  const b = baseStats(), WT = WTYPES[b.item.type] || {};
  let dps = b.atk * b.aspd * (1 + Math.min(1, b.crit || 0) * ((b.critMul || 2) - 1)) * (WT.count || 1) * (WT.aoe ? 1.25 : 1) * 1.35;
  if (!Number.isFinite(dps) || dps <= 0) dps = 40;
  const L = qmLevel(), lvF = 1 + (L - 1) * 0.06, dF = 1 + (L - 1) * 0.025;
  qmPending = { id: QM_ID, lvl: L, hp: Math.max(1500, dps * 44 * lvF), dmg: (Number.isFinite(b.hp) && b.hp > 0 ? b.hp : 400) * dF };
  startRun(Math.max(1, Math.min(CHAPTERS.length, save.unlocked)));
  levelQueue += 3;
  const B = qmB(); if (B && B.intro) { state = 'qmintro'; joy = null; }
  else setTimeout(() => { if (state === 'play' && levelQueue > 0) showLevelUp(); }, 900);
}
{
  const _mp = makePlayer;
  makePlayer = function () {
    if (qmPending && run && !run.qm) {
      run.qm = Object.assign(qmPending, { clouds: [], rings: [], haze: 0, high: 0, hitFx: 0, hueA: 0, cut: null, corpse: null, suck: 0, bub: 0, glow: 0, zug: null, wish: null, said: {}, cyc: 0, artGlow: [0, 0], lights: [] });
      qmPending = null; CH = qmArena();
    }
    return _mp.apply(this, arguments);
  };
  const _rk = rk; rk = function () { return run && run.qm ? 1 : _rk.apply(this, arguments); };
  const _mr = moreRooms; moreRooms = function () { return run && run.qm ? false : _mr.apply(this, arguments); };
  const _br = buildRoom;
  buildRoom = function () {
    const r = _br.apply(this, arguments);
    const B = qmB(); if (!B) return r;
    enemies = []; hazards = []; pickups = []; ebullets = []; obstacles = [];
    if (typeof roomZones !== 'undefined') roomZones = [];
    if (typeof ev67 !== 'undefined') ev67 = null;
    toasts = toasts.filter(t => !/erwacht|stellt sich|Beute möglich|Hinterhalt|Elite-Rudel|Blutmond|Steinschlag/.test(t.txt));
    const bo = qmBong(); obstacles = [{ x: bo.x - 27, y: bo.y - 30, w: 54, h: 32 }];
    floorCanvas = renderFloor();
    p.x = W / 2; p.y = R.y + R.h - 90;
    const e = spawnEnemy('qmag', W / 2, R.y + 330, 1.0);
    B.dps0 = B.dpsBase = qmPDps(); B.hp = Math.max(B.hp, B.dps0 * 44 * (1 + (B.lvl - 1) * 0.06)); B.hpBase = B.hp;
    e.maxHp = e.hp = B.hp; e.dmg = B.dmg * 0.075; e.ph = 1; e.face = 1; e.anim = 0; e.name = QM.p1; e.t = 99; e.state = 'intro'; e.pose = 'idle';
    e.alpha = 0; e.sleep = true; e.boss = false; B.intro = { t: 0, caps: [], said: {}, high: 0, bolts: [] };
    return r;
  };
  const _rf = renderFloor;
  renderFloor = function () {
    const c = _rf.apply(this, arguments); if (!qmB()) return c;
    const g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0);
    if (typeof glowProps !== 'undefined') glowProps = []; if (typeof emitters !== 'undefined') emitters = [];
    qmPaintFloor(g);
    lights = [{ x: W / 2, y: R.y + 150, r: 210, a: 0.5 }, { x: W / 2, y: R.y + R.h * 0.55, r: 300, a: 0.5 }, { x: R.x + 58, y: R.y + 290, r: 90, a: 0.4 }, { x: R.x + R.w - 58, y: R.y + 290, r: 90, a: 0.4 }];
    return c;
  };
}
/* --- Mal-Werkzeuge für den Boden: Pinselstriche mit Borsten, Kreide, Leinwand --- */
function qmBrush(g, rng, x, y, len, w, ang, col, alpha) {
  g.save(); g.translate(x, y); g.rotate(ang); g.lineCap = 'round';
  const n = Math.max(4, Math.round(w / 1.6));
  for (let i = 0; i < n; i++) { const off = (i / (n - 1) - 0.5) * w, l0 = rng() * len * 0.12, l1 = len * (0.82 + rng() * 0.18), bend = (rng() - 0.5) * w * 0.6;
    g.globalAlpha = (alpha || 0.6) * (0.55 + rng() * 0.45); g.strokeStyle = col; g.lineWidth = 1.2 + rng() * 1.6;
    g.beginPath(); g.moveTo(l0, off); g.quadraticCurveTo(len * 0.5, off + bend, l1, off * (0.6 + rng() * 0.3)); g.stroke(); }
  g.restore();
}
function qmPaintSwirl(g, rng, x, y, r, cols, rot, op) {
  op = op || 1; // dicke gemalte Spirale (Skizzenbuch-Stil)
  g.save(); g.translate(x, y); g.rotate(rot || 0); g.lineCap = 'round'; g.lineJoin = 'round';
  for (let k = 0; k < cols.length; k++) { const c = cols[k]; for (let pass = 0; pass < 3; pass++) {
    g.strokeStyle = c; g.globalAlpha = (0.5 + rng() * 0.3) * op; g.lineWidth = r * 0.11 - pass * 1.2 + (rng() - 0.5); g.beginPath();
    for (let a = 0; a < 15; a += 0.2) { const q = (a / 15) * r * (1 - k * 0.12) + (rng() - 0.5) * 1.6; g.lineTo(Math.cos(a + k * 0.9) * q, Math.sin(a + k * 0.9) * q); } g.stroke(); } }
  g.globalAlpha = 0.9 * op; g.strokeStyle = '#120a16'; g.lineWidth = 1.4; g.beginPath(); for (let a = 0; a < 15; a += 0.2) { const q = (a / 15) * r * 1.04; g.lineTo(Math.cos(a - 0.15) * q, Math.sin(a - 0.15) * q); } g.stroke();
  g.restore();
}
function qmChalkify(c, seed) { // Kreide: Körnung ausradieren
  const g = c.getContext('2d'), rng = mulberry32(seed); g.save(); g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < c.width * c.height / 9; i++) { g.globalAlpha = 0.25 + rng() * 0.6; g.fillRect(rng() * c.width, rng() * c.height, 1 + rng() * 1.6, 1 + rng() * 1.2); }
  g.globalAlpha = 0.35; g.lineWidth = 1; for (let i = 0; i < 60; i++) { const x = rng() * c.width, y = rng() * c.height; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6 + rng() * 14, y + (rng() - 0.5) * 3); g.stroke(); }
  g.restore(); return c;
}
const qmMural = {};
function qmMuralImg(k) { // die zwei großen Kunstwerke, direkt auf den Boden gemalt
  if (qmMural[k]) return qmMural[k];
  const c = document.createElement('canvas'), Wc = 150, Hc = 176; c.width = Wc * 2; c.height = Hc * 2; const g = c.getContext('2d'); g.scale(2, 2); const rng = mulberry32(k === 'pirat' ? 77 : 99);
  g.lineJoin = 'round'; g.lineCap = 'round';
  if (k === 'pirat') { // Kreidetafel mit Piraten-Skelett, Pastell-Kreide
    g.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40 * TAU, rx = Wc / 2 - 3 - rng() * 5, ry = Hc / 2 - 3 - rng() * 5; g.lineTo(Wc / 2 + Math.cos(t) * rx * 1.05, Hc / 2 + Math.sin(t) * ry * 1.02); } g.closePath();
    g.fillStyle = '#121416'; g.fill(); g.save(); g.clip();
    for (let i = 0; i < 26; i++) qmBrush(g, rng, rng() * Wc - 20, rng() * Hc, 60 + rng() * 60, 10, (rng() - 0.5) * 0.6, 'rgba(255,255,255,.05)', 0.5);
    const tmp = document.createElement('canvas'); tmp.width = Wc * 2; tmp.height = Hc * 2; const t2 = tmp.getContext('2d'); t2.scale(2, 2);
    t2.save(); t2.translate(Wc / 2, Hc - 18); t2.scale(2.1, 2.1); qmDrawPirat(t2, 0.35, 'idle', false); t2.restore();
    // Kreide-Schraffur & Sterne um den Piraten
    t2.strokeStyle = '#ffe9a0'; t2.lineWidth = 1.4; for (let i = 0; i < 6; i++) { const x = 14 + rng() * (Wc - 28), y = 12 + rng() * 40; t2.beginPath(); for (let j = 0; j < 5; j++) { const a = j * 2.513 - Math.PI / 2; t2.lineTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5); } t2.closePath(); t2.stroke(); }
    t2.strokeStyle = '#7ad0ff'; t2.lineWidth = 2; t2.beginPath(); for (let x = 6; x < Wc - 6; x += 3) t2.lineTo(x, Hc - 14 + Math.sin(x * 0.25) * 3); t2.stroke();
    t2.strokeStyle = '#ff8ac8'; t2.font = '900 13px system-ui'; t2.fillStyle = '#ff8ac8'; t2.save(); t2.translate(14, 22); t2.rotate(-0.12); t2.fillText('ARRR!', 0, 0); t2.restore();
    qmChalkify(tmp, 5); g.drawImage(tmp, 0, 0, Wc, Hc);
    g.restore();
    g.strokeStyle = '#6a4a2a'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40 * TAU; g.lineTo(Wc / 2 + Math.cos(t) * (Wc / 2 - 3), Hc / 2 + Math.sin(t) * (Hc / 2 - 3)); } g.stroke();
  } else { // Leinwand mit Strudel-Auge, Spiralen, Wellen & Segelboot in dicker Farbe
    rr(g, 4, 4, Wc - 8, Hc - 8, 4); g.fillStyle = '#efe6d2'; g.fill(); g.save(); rr(g, 4, 4, Wc - 8, Hc - 8, 4); g.clip();
    g.strokeStyle = 'rgba(120,100,70,.12)'; g.lineWidth = 0.6; for (let x = 4; x < Wc; x += 2.2) ln(g, x, 4, x, Hc); for (let y = 4; y < Hc; y += 2.2) ln(g, 4, y, Wc, y);
    for (let i = 0; i < 14; i++) qmBrush(g, rng, rng() * Wc - 30, rng() * Hc, 70 + rng() * 50, 14, (rng() - 0.5) * 0.8, pick(['#d8c4f0', '#c8e8f8', '#f8d8e8', '#e0f0c8']), 0.45);
    qmPaintSwirl(g, rng, 34, 36, 30, ['#8a5cff', '#ff4fd8'], 0.3); qmPaintSwirl(g, rng, Wc - 32, Hc - 44, 26, ['#ff7a3a', '#ffd23a'], 2);
    for (let k = 0; k < 3; k++) { g.strokeStyle = ['#2a6aff', '#3ad0ff', '#1a3a9a'][k]; g.lineWidth = 4; g.globalAlpha = 0.8; g.beginPath(); for (let x = 0; x < Wc; x += 3) g.lineTo(x, Hc - 26 + k * 6 + Math.sin(x * 0.12 + k) * 4); g.stroke(); }
    g.globalAlpha = 1; g.save(); g.translate(Wc / 2 + 4, Hc / 2 - 4); g.scale(2.2, 2.2); qmDrawAuge(g, 0.2, false, 0.7); g.restore();
    g.save(); g.translate(24, Hc - 34); g.fillStyle = '#3a2010'; g.beginPath(); g.moveTo(-14, 0); g.lineTo(14, 0); g.lineTo(9, 7); g.lineTo(-9, 7); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -1); g.lineTo(0, -22); g.lineTo(11, -2); g.closePath(); g.fill(); g.strokeStyle = '#3a2010'; g.lineWidth = 1; g.stroke(); g.restore();
    for (const [x, y] of [[Wc - 30, 22], [22, Hc - 70], [Wc - 18, 70]]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, 7, 4.5, 0, 0, TAU); g.fill(); g.strokeStyle = '#120a16'; g.lineWidth = 1.2; g.stroke(); g.fillStyle = '#2a8a4a'; g.beginPath(); g.arc(x, y, 2.6, 0, TAU); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(x, y, 1.1, 0, TAU); g.fill(); }
    for (let i = 0; i < 40; i++) { g.fillStyle = qmPsy(i); g.globalAlpha = 0.7; g.beginPath(); g.arc(rng() * Wc, rng() * Hc, 0.8 + rng() * 2.2, 0, TAU); g.fill(); }
    g.restore(); g.globalAlpha = 1;
    rr(g, 4, 4, Wc - 8, Hc - 8, 4); g.lineWidth = 3; g.strokeStyle = '#2a1a10'; g.stroke();
  }
  return (qmMural[k] = c);
}
function qmProps(g, rng) { // Atelier-Kram: Farbtuben, Pinsel, Palette, Papierknäuel, Origami, Spraydosen, Sitzsack, Lavalampe
  const tube = (x, y, r, col) => { g.save(); g.translate(x, y); g.rotate(r); rr(g, -9, -3, 16, 6, 2); g.lineWidth = 1; fs(g, '#e8e8ec', OL); g.fillStyle = col; g.fillRect(-6, -3, 8, 6); g.fillStyle = '#2a2a2a'; g.fillRect(7, -2, 4, 4); g.fillStyle = col; g.beginPath(); g.arc(14, 0, 3, 0, TAU); g.fill(); g.restore(); };
  const brush = (x, y, r, col) => { g.save(); g.translate(x, y); g.rotate(r); g.strokeStyle = OL; g.lineWidth = 3.6; ln(g, -14, 0, 10, 0); g.strokeStyle = '#c88a4a'; g.lineWidth = 2.2; ln(g, -14, 0, 8, 0); g.fillStyle = '#b8b8c0'; g.fillRect(8, -1.6, 4, 3.2); g.fillStyle = col; g.beginPath(); g.moveTo(12, -1.8); g.quadraticCurveTo(19, 0, 12, 1.8); g.fill(); g.restore(); };
  const paper = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#f4f2ea'; g.strokeStyle = 'rgba(60,60,60,.7)'; g.lineWidth = 0.8; g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, q = 6 + rng() * 3; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); for (let i = 0; i < 3; i++) ln(g, (rng() - 0.5) * 8, (rng() - 0.5) * 8, (rng() - 0.5) * 8, (rng() - 0.5) * 8); g.restore(); };
  const crane = (x, y, r) => { g.save(); g.translate(x, y); g.rotate(r); g.lineWidth = 0.9; g.beginPath(); g.moveTo(-12, 0); g.lineTo(0, -10); g.lineTo(3, 0); g.closePath(); fs(g, '#fbfbf6', OL); g.beginPath(); g.moveTo(3, 0); g.lineTo(14, -6); g.lineTo(6, 2); g.closePath(); fs(g, '#d6283a', OL); g.beginPath(); g.moveTo(-12, 0); g.lineTo(-16, -8); g.lineTo(-9, -1); g.closePath(); fs(g, '#fbfbf6', OL); g.restore(); };
  const spray = (x, y, col) => { g.save(); g.translate(x, y); rr(g, -5, -16, 10, 17, 2); g.lineWidth = 1.2; fs(g, col, OL); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-3.5, -14, 2, 13); g.fillStyle = '#e8e8ec'; g.fillRect(-3, -20, 6, 4); g.strokeRect(-3, -20, 6, 4); g.restore(); };
  // Palette mit Farbklecksen
  const pal = (x, y) => { g.save(); g.translate(x, y); g.rotate(-0.3); g.beginPath(); g.ellipse(0, 0, 22, 15, 0, 0, TAU); g.lineWidth = 1.4; fs(g, '#c89a5a', OL); g.fillStyle = '#2a1a10'; g.beginPath(); g.ellipse(-12, 4, 4, 3, 0, 0, TAU); g.fill();
    QM_PSY.forEach((c, i) => { const a = -2.4 + i * 0.75; g.fillStyle = c; g.beginPath(); g.arc(Math.cos(a) * 14, Math.sin(a) * 9, 3.4, 0, TAU); g.fill(); }); g.restore(); };
  pal(R.x + 70, R.y + R.h - 110); brush(R.x + 104, R.y + R.h - 96, -0.6, '#ff4fd8'); brush(R.x + 48, R.y + R.h - 140, 0.4, '#3ad0ff');
  tube(R.x + R.w - 96, R.y + R.h - 128, 0.6, '#7dff6a'); tube(R.x + R.w - 120, R.y + R.h - 110, -0.3, '#ff4fd8'); tube(R.x + 150, R.y + 470, 1.2, '#ffd23a');
  spray(R.x + R.w - 40, R.y + R.h - 140, '#8a5cff'); spray(R.x + R.w - 26, R.y + R.h - 128, '#ff6a3a'); spray(R.x + 34, R.y + 520, '#3ad0ff');
  for (let i = 0; i < 9; i++) paper(R.x + 40 + rng() * (R.w - 80), R.y + 420 + rng() * (R.h - 470), 0.8 + rng() * 0.5);
  crane(R.x + R.w - 70, R.y + 520, 0.3); crane(R.x + 200, R.y + R.h - 60, -0.4); crane(R.x + 90, R.y + 200, 0.2);
  // Papierflieger-Reste & Klebeband-Rolle
  g.save(); g.translate(R.x + R.w - 170, R.y + 230); g.rotate(0.7); g.beginPath(); g.moveTo(12, 0); g.lineTo(-9, -8); g.lineTo(-5, 0); g.lineTo(-9, 8); g.closePath(); g.lineWidth = 1; fs(g, '#fbfbf6', OL); g.restore();
  g.save(); g.translate(R.x + 230, R.y + 610); g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.lineWidth = 5; g.strokeStyle = '#e8d6a8'; g.stroke(); g.lineWidth = 1; g.strokeStyle = OL; g.beginPath(); g.arc(0, 0, 11.5, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, 6.5, 0, TAU); g.stroke(); g.restore();
  // Sitzsäcke
  for (const [x, y, c] of [[R.x + 46, R.y + 640, '#6a2a8a'], [R.x + R.w - 48, R.y + 690, '#2a7a5a']]) { g.save(); g.translate(x, y); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, 10, 26, 7, 0, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(-24, 8); g.quadraticCurveTo(-28, -16, -4, -20); g.quadraticCurveTo(24, -22, 24, 6); g.quadraticCurveTo(0, 16, -24, 8); g.lineWidth = 1.6; fs(g, lgrad(g, c, '#1a0a20', -20, 12), OL);
    g.strokeStyle = 'rgba(255,255,255,.15)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-14, -8); g.quadraticCurveTo(0, -2, 12, -10); g.stroke(); g.restore(); }
}
function qmPaintFloor(g) {
  const rng = mulberry32(6969), X0 = R.x, Y0 = R.y, Wd = R.w, Hd = R.h;
  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();
  const wg = g.createLinearGradient(0, 0, 0, Y0); wg.addColorStop(0, '#0a0610'); wg.addColorStop(1, '#1c1226'); g.fillStyle = wg; g.fillRect(0, 0, W, Y0 + 4);
  g.save(); g.beginPath(); g.rect(X0, Y0, Wd, Hd); g.clip();
  // Grund: dunkle, bemalte Leinwand
  const fg = g.createRadialGradient(W / 2, Y0 + Hd * 0.5, 40, W / 2, Y0 + Hd * 0.5, Hd * 0.75); fg.addColorStop(0, '#2c1f38'); fg.addColorStop(1, '#110a18'); g.fillStyle = fg; g.fillRect(X0, Y0, Wd, Hd);
  // breite Pinselstriche in Nachtfarben
  for (let i = 0; i < 90; i++) qmBrush(g, rng, X0 - 40 + rng() * (Wd + 40), Y0 + rng() * Hd, 90 + rng() * 140, 16 + rng() * 18, (rng() - 0.5) * 0.9, pick(['#3a2456', '#2a1a40', '#1a2a46', '#3a1a3a', '#1e3a36', '#46264a']), 0.35);
  // Leinwand-Struktur
  g.strokeStyle = 'rgba(255,240,220,.035)'; g.lineWidth = 0.7; for (let x = X0; x < X0 + Wd; x += 3) ln(g, x, Y0, x, Y0 + Hd); for (let y = Y0; y < Y0 + Hd; y += 3) ln(g, X0, y, X0 + Wd, y);
  // gemalte Skizzenbuch-Motive in kräftiger Farbe
  qmPaintSwirl(g, rng, X0 + 120, Y0 + 540, 64, ['#8a5cff', '#ff4fd8', '#3ad0ff'], 0.4, 0.5);
  qmPaintSwirl(g, rng, X0 + Wd - 105, Y0 + 640, 56, ['#ff7a3a', '#ffd23a'], 1.9, 0.42);
  qmPaintSwirl(g, rng, X0 + 270, Y0 + 735, 40, ['#7dff6a', '#3ad0ff'], 3, 0.45);
  qmPaintSwirl(g, rng, X0 + Wd - 150, Y0 + 440, 34, ['#ff4fd8', '#8a5cff'], 4.2, 0.45);
  for (let k = 0; k < 4; k++) { g.strokeStyle = ['#2a6aff', '#3ad0ff', '#1a4ad0', '#7ae0ff'][k]; g.lineWidth = 5 - k * 0.6; g.globalAlpha = 0.38; g.lineCap = 'round'; g.beginPath(); for (let x = X0 + 250; x < X0 + Wd + 10; x += 3) g.lineTo(x, Y0 + 500 + k * 9 + Math.sin(x * 0.05 + k * 0.7) * 8); g.stroke(); }
  for (let k = 0; k < 3; k++) { g.strokeStyle = ['#ff6a3a', '#ffb02a', '#ff3a6a'][k]; g.lineWidth = 4.5; g.globalAlpha = 0.35; g.beginPath(); for (let x = X0 - 10; x < X0 + 230; x += 3) g.lineTo(x, Y0 + 790 + k * 9 + Math.sin(x * 0.07 + k) * 7); g.stroke(); }
  g.globalAlpha = 1;
  // verstreute Augen, Sterne, Farbspritzer
  for (let i = 0; i < 10; i++) { const x = X0 + 30 + rng() * (Wd - 60), y = Y0 + 380 + rng() * (Hd - 420); g.save(); g.globalAlpha = 0.55; g.fillStyle = '#efe6d2'; g.beginPath(); g.ellipse(x, y, 6, 3.6, 0, 0, TAU); g.fill(); g.fillStyle = pick(['#2a8a4a', '#8a5cff', '#e07a2a']); g.beginPath(); g.arc(x, y, 2.2, 0, TAU); g.fill(); g.restore(); }
  for (let i = 0; i < 70; i++) { const x = X0 + rng() * Wd, y = Y0 + rng() * Hd, r = 0.8 + rng() * 3.2; g.globalAlpha = 0.5 + rng() * 0.4; g.fillStyle = qmPsy(i); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); if (r > 2.6) { g.beginPath(); g.arc(x + r * 1.6, y + r * 0.6, r * 0.4, 0, TAU); g.fill(); } }
  g.globalAlpha = 1;
  // Kreide-Kreis
  g.save(); g.globalAlpha = 0.22; g.strokeStyle = '#d8ffe0'; g.lineWidth = 2.6; g.setLineDash([12, 8]); g.beginPath(); g.ellipse(W / 2, Y0 + Hd * 0.52, 190, 150, 0, 0, TAU); g.stroke(); g.setLineDash([]); g.restore();
  // die zwei großen Werke, in den Boden gemalt
  for (const E of qmEasels()) { // dezent: kleiner, verblasst und mit weichen Rändern in den Boden eingearbeitet
    const img = qmMuralImg(E.k), w = 104, h = 122, c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const q = c.getContext('2d');
    q.drawImage(img, 0, 0, c.width, c.height); q.globalCompositeOperation = 'destination-in';
    const gr = q.createRadialGradient(w, h, Math.min(w, h) * 0.55, w, h, Math.max(w, h) * 1.05); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(0, 0, c.width, c.height);
    g.save(); g.translate(E.x, E.y); g.rotate(E.k === 'pirat' ? -0.06 : 0.05); g.globalAlpha = 0.38; g.drawImage(c, -w / 2, -h / 2, w, h); g.restore(); }
  // Teppich unter der Bong
  const bo = qmBong(); g.save(); g.translate(bo.x, bo.y); g.fillStyle = '#3a1a2e'; g.beginPath(); g.ellipse(0, 0, 96, 32, 0, 0, TAU); g.fill();
  for (let i = 0; i < 3; i++) { g.strokeStyle = ['#ffd23a', '#ff4fd8', '#7dffa0'][i]; g.lineWidth = 2 - i * 0.4; g.beginPath(); g.ellipse(0, 0, 88 - i * 8, 28 - i * 3, 0, 0, TAU); g.stroke(); }
  for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; g.fillStyle = qmPsy(i); g.beginPath(); g.arc(Math.cos(a) * 92, Math.sin(a) * 30, 2.2, 0, TAU); g.fill(); }
  g.restore();
  qmProps(g, rng);
  // Moos-Ränder mit Steinchen und Pilzen (Diorama)
  for (let i = 0; i < 150; i++) { const side = i % 4, k = rng(); let x, y; if (side === 0) { x = X0 + k * Wd; y = Y0 + rng() * 16; } else if (side === 1) { x = X0 + k * Wd; y = Y0 + Hd - rng() * 16; } else if (side === 2) { x = X0 + rng() * 16; y = Y0 + k * Hd; } else { x = X0 + Wd - rng() * 16; y = Y0 + k * Hd; }
    g.fillStyle = ['#2f5a24', '#3f7a2a', '#244a1c', '#5a8a2a', '#6a9a3a'][(rng() * 5) | 0]; g.beginPath(); g.arc(x, y, 3 + rng() * 7, 0, TAU); g.fill(); }
  for (let i = 0; i < 26; i++) { const side = i % 2, x = side ? X0 + 6 + rng() * 10 : X0 + Wd - 6 - rng() * 10, y = Y0 + 40 + rng() * (Hd - 80); g.fillStyle = pick(['#6a6070', '#8a8090', '#4a4250']); g.beginPath(); g.ellipse(x, y, 3 + rng() * 4, 2 + rng() * 3, rng(), 0, TAU); g.fill(); }
  for (let i = 0; i < 10; i++) { const x = rng() < 0.5 ? X0 + 12 + rng() * 14 : X0 + Wd - 12 - rng() * 14, y = Y0 + 60 + rng() * (Hd - 120); g.strokeStyle = '#efe6d2'; g.lineWidth = 2; ln(g, x, y, x, y - 6); g.fillStyle = pick(['#d8303a', '#ff7ad8', '#ffd23a']); g.beginPath(); g.arc(x, y - 7, 4, Math.PI, 0); g.fill(); g.fillStyle = '#fff'; g.fillRect(x - 2, y - 9, 1.4, 1.4); }
  for (const [x, y, s] of [[X0 + 22, Y0 + Hd - 26, 1.2], [X0 + Wd - 30, Y0 + Hd - 40, 1], [X0 + Wd - 24, Y0 + 120, 0.9], [X0 + 26, Y0 + 150, 0.8], [X0 + Wd - 22, Y0 + 400, 0.8], [X0 + 20, Y0 + 760, 0.9]]) {
    g.fillStyle = 'rgba(240,240,245,.88)'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.1) * 12 * s, y + Math.sin(k * 1.7) * 6 * s, (8 + (k % 3) * 3) * s, 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(180,180,200,.4)'; g.beginPath(); g.ellipse(x, y + 7 * s, 18 * s, 5 * s, 0, 0, TAU); g.fill(); }
  for (const [x, y] of [[X0 + 30, Y0 + 40], [X0 + Wd - 30, Y0 + 42], [X0 + 40, Y0 + Hd - 70], [X0 + Wd - 44, Y0 + Hd - 86], [X0 + 26, Y0 + 300], [X0 + Wd - 26, Y0 + 560]]) {
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y + 10, 14, 4, 0, 0, TAU); g.fill();
    for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * 0.28; g.strokeStyle = k % 2 ? '#3a8a3a' : '#5aaa4a'; g.lineWidth = 3; g.lineCap = 'round'; ln(g, x, y - 2, x + Math.cos(a) * 22, y - 2 + Math.sin(a) * 26); }
    rr(g, x - 9, y - 4, 18, 14, 3); g.lineWidth = 1.4; fs(g, '#b86a3a', OL); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x - 7, y - 2, 14, 2); }
  for (const [x, y] of [[X0 + 14, Y0 + 430], [X0 + Wd - 14, Y0 + 300], [X0 + Wd - 14, Y0 + 800]]) {
    g.save(); g.translate(x, y); rr(g, -4, -60, 8, 62, 3); g.save(); g.clip(); for (let k = -80; k < 10; k += 8) { g.fillStyle = (k / 8) % 2 ? '#d8303a' : '#2a9a4a'; g.beginPath(); g.moveTo(-6, k); g.lineTo(6, k - 6); g.lineTo(6, k + 2); g.lineTo(-6, k + 8); g.fill(); } g.restore();
    rr(g, -4, -60, 8, 62, 3); g.lineWidth = 1.3; g.strokeStyle = OL; g.stroke(); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(0, -62, 4, 0, TAU); g.fill(); g.stroke(); g.restore(); }
  const sg = g.createLinearGradient(0, Y0, 0, Y0 + 60); sg.addColorStop(0, 'rgba(0,0,0,.55)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.fillRect(X0, Y0, Wd, 60);
  g.restore();
  // Lichterkette-Draht
  g.strokeStyle = '#1a1a14'; g.lineWidth = 1.4; g.beginPath(); for (let x = X0; x <= X0 + Wd; x += 4) g.lineTo(x, Y0 + 6 + Math.sin((x - X0) / Wd * Math.PI * 4) * 5 + 5); g.stroke();
  // Wand: Tür mit Schnurrbart, rotes Spiral-Banner, Graffiti-Spiralen
  g.save(); g.translate(X0 + 130, Y0 - 4); rr(g, -26, -56, 52, 60, 6); g.lineWidth = 2; fs(g, lgrad(g, '#5a3a5a', '#2a1a2e', -56, 4), OL);
  g.strokeStyle = '#1a1018'; g.lineWidth = 1.2; ln(g, 0, -52, 0, 2); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(9, -24, 2.4, 0, TAU); g.fill();
  g.fillStyle = '#1a1018'; g.beginPath(); g.moveTo(0, -36); g.quadraticCurveTo(-10, -42, -18, -34); g.quadraticCurveTo(-10, -37, 0, -32); g.quadraticCurveTo(10, -37, 18, -34); g.quadraticCurveTo(10, -42, 0, -36); g.fill(); g.restore();
  g.save(); g.translate(X0 + Wd - 110, Y0 - 70); g.beginPath(); g.moveTo(-28, 0); g.lineTo(28, 0); g.lineTo(28, 62); g.lineTo(0, 52); g.lineTo(-28, 62); g.closePath(); g.lineWidth = 1.8; fs(g, lgrad(g, '#c8283a', '#7a1020', 0, 62), OL);
  g.fillStyle = '#f4eee0'; g.beginPath(); g.arc(0, 26, 15, 0, TAU); g.fill(); qmSpiral(g, 0, 26, 13, '#1a1018', 0.4, 2.2); g.strokeStyle = '#ffd23a'; g.lineWidth = 2; ln(g, -32, 0, 32, 0); g.restore();
  g.restore();
}
function qmPsy(i) { return QM_PSY[((i % QM_PSY.length) + QM_PSY.length) % QM_PSY.length]; }
function qmSay(e, txt, col) { addText(e.x, e.y - 130, txt, col || '#b6ffcc', true); }

/* ================= Magnus' KI ================= */
const QM_P1 = ['dash', 'planes', 'rings', 'art', 'spin', 'zug', 'dash', 'planes', 'spin', 'rings', 'art', 'zug'];
const QM_P2 = ['wish', 'bubbles', 'beam', 'spiral', 'zug', 'embers', 'dash', 'wish', 'rings', 'spiral', 'bubbles', 'beam', 'zug', 'embers'];
function qmMinions() { return enemies.filter(o => (o.type === 'qmpirat' || o.type === 'qmauge') && o.hp > 0).length; }
function qmHandPos(e) { const sc = 1.05, P = qmPoseOf(e); return { x: e.x + e.face * P.fh[0] * sc, y: qmFeetY(e) + P.fh[1] * sc }; }
function qmFeetY(e) { return e.ph === 2 ? e.y + 2 : e.y + e.r * 0.8; }
function qmPoseOf(e) { return qmPose({ t: e.anim || 0, pose: e.pose || 'idle', pk: e.pk || 0 }); }
function qmGo(e, st, t, pose) { e.state = st; e.t = t; e.tt = 0; if (pose) e.pose = pose; e.st = 0; e.n = 0; }
function qmNext(e) {
  const B = qmB(), L = e.ph === 1 ? QM_P1 : QM_P2;
  for (let tries = 0; tries < 4; tries++) {
    const a = L[B.cyc++ % L.length];
    if (a === 'art' && qmMinions() >= 3) continue;
    if (a === 'zug' && roomTime - (B.lastZug || -99) < 14) continue;
    return qmBegin(e, a);
  }
  qmBegin(e, 'rings');
}
function qmBegin(e, a) {
  const B = qmB(), P2 = e.ph === 2;
  e.face = p.x >= e.x ? 1 : -1;
  switch (a) {
    case 'dash': qmGo(e, 'aim', P2 ? 0.62 : 0.8, 'aim'); e.ang = angTo(e, p); e.n = P2 ? 2 : 1; e.visor = 1; sfx('throw'); break;
    case 'planes': qmGo(e, 'planes', P2 ? 1.6 : 1.4, 'throw'); qmSay(e, pick(['Papierflieger-Post!', 'Luftpost für dich!', 'Origami-Geschwader!'])); break;
    case 'spin': qmGo(e, 'spin', P2 ? 1.6 : 1.3, 'spin'); break;
    case 'rings': qmGo(e, 'rings', P2 ? 1.8 : 1.5, 'idle'); qmSay(e, pick(['Kringel gefällig?', 'Puff, puff…', 'Chill mal!'])); break;
    case 'art': qmGo(e, 'art', 1.2, 'cast'); qmSay(e, pick(['Kunst, erwache!', 'Meine Bilder leben!', 'Ahoi, Kreide-Crew!']), '#ffe08a'); break;
    case 'zug': qmGo(e, 'tozug', 2.6, 'walk'); qmSay(e, pick(['Moment… kurz ’nen Zug.', 'Pause! Zeit für die Bong.', 'Ich brauch Inspiration…'])); break;
    case 'wish': { qmGo(e, 'wish', 1.7, 'cast'); const opts = ['rauch', 'kumpels', 'zug'].filter(k => k !== B.lastWish); B.wishK = pick(opts); B.lastWish = B.wishK;
      B.wish = { k: B.wishK, t: 0, txt: { rauch: 'Wunsch 1: Mehr Rauch!', kumpels: 'Wunsch 2: Kumpels!', zug: 'Wunsch 3: Nur ein Zug…' }[B.wishK] }; sfx('door'); break; }
    case 'bubbles': qmGo(e, 'bubbles', 1.5, 'cast'); qmSay(e, 'Blubb, blubb, Baby!'); break;
    case 'embers': qmGo(e, 'embers', 1.3, 'flex'); qmSay(e, pick(['Glut aus dem Kopf!', 'Asche zu Asche!']), '#ffb06a'); break;
    case 'spiral': qmGo(e, 'spiral', 2.0, 'cast'); qmSay(e, pick(['Schau tief in die Spirale…', 'Kunst dreht sich!']), '#ff9af0'); break;
    case 'beam': qmGo(e, 'beam', 1.5, 'aim'); e.ang = angTo(e, p); break;
  }
}
function qmPlane(e, home) { const H = qmHandPos(e), a = angTo(H, p) + rand(-0.5, 0.5); const b = shootE({ x: H.x, y: H.y, r: 2 }, a, 210, 9, 'qplane', 0.75); b.home = home; b.life = 4.5; return b; }
function qmCloud(x, y, r, life) { const B = qmB(); B.clouds.push({ x: clamp(x, R.x + 30, R.x + R.w - 30), y: clamp(y, R.y + 60, R.y + R.h - 30), r: r || rand(46, 62), t: 0, life: life || 7, seed: Math.random() * 99 }); if (B.clouds.length > 14) B.clouds.shift(); }
function qmRing(x, y, a, spd, dmg, big) { const B = qmB(); B.rings.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r: big ? 18 : 12, gr: big ? 16 : 11, life: 3.2, dmg, hit: false }); }
function qmMouthPos(e) { const sc = 1.05; return { x: e.x + e.face * 9 * sc, y: qmFeetY(e) - 105 * sc }; }
function qmSpawnArt(kind, i) {
  const B = qmB(), Es = qmEasels(), E = Es[i] || Es[0];
  const o = spawnEnemy(kind, E.x + rand(-30, 30), E.y + rand(-20, 40), 0.6);
  const scale = kind === 'qmauge' ? 0.018 : 0.022;
  o.maxHp = o.hp = Math.max(120, B.hp * scale); o.dmg = B.dmg * (kind === 'qmauge' ? 0.045 : 0.055); o.cd = 1; o.anim = rand(0, 5); o.face = 1;
  B.artGlow[i] = 1.4; spark(E.x, E.y, '#fff8e0', 14, 160, 3, 0.5); effects.push({ type: 'ring', x: E.x, y: E.y, r: 70, life: 0.4, max: 0.4, col: '255,240,200' });
  return o;
}
AI.qmag = function (e, dt, sm) {
  const B = qmB(); if (!B) return;
  e.anim = (e.anim || 0) + dt; e.tt = (e.tt || 0) + dt; if (e.vuln > 0) e.vuln -= dt; if (e.visor > 0 && e.state !== 'aim' && e.state !== 'dash') e.visor -= dt * 3;
  if (e.state === 'cut' || e.state === 'dead') return;
  if (e.ph === 1 && e.state !== 'transform' && e.hp <= e.maxHp * 0.5 + 0.5) { qmTransformStart(e); return; }
  if (e.state === 'transform') { qmTransformTick(e, dt); return; }
  const P2 = e.ph === 2, d = dist(e, p);
  e.t -= dt;
  switch (e.state) {
    case 'intro': e.pose = 'idle'; e.face = p.x >= e.x ? 1 : -1; if (e.t <= 0) qmGo(e, 'move', 1.0, 'walk'); break;
    case 'move': {
      e.face = p.x >= e.x ? 1 : -1;
      const want = P2 ? 200 : 170, a = angTo(p, e), tx = p.x + Math.cos(a) * want, ty = p.y + Math.sin(a) * want * 0.8, dx = tx - e.x, dy = ty - e.y, dd = Math.hypot(dx, dy);
      if (dd > 14) { const sp = e.speed * sm * (P2 ? 1.15 : 1) * dt; mv(e, dx / dd * Math.min(sp, dd), dy / dd * Math.min(sp, dd)); e.pose = 'walk'; } else e.pose = 'idle';
      if (e.t <= 0) qmNext(e);
      break;
    }
    case 'recover': e.pose = 'idle'; if (e.t <= 0) qmGo(e, 'move', P2 ? 0.8 : 1.1, 'walk'); break;
    case 'aim': {
      e.visor = 1; e.pose = 'aim';
      if (e.tt < (P2 ? 0.35 : 0.45)) { const ta = angTo(e, p); let df = ta - e.ang; df = Math.atan2(Math.sin(df), Math.cos(df)); e.ang += clamp(df, -3 * dt, 3 * dt); }
      e.face = Math.cos(e.ang) >= 0 ? 1 : -1;
      if (e.t <= 0) { qmGo(e, 'dash', 0.42, 'dash'); e.hitD = false; sfx('whoosh'); addText(e.x, e.y - 110, 'IAI!', '#ff6a6a', true); }
      break;
    }
    case 'dash': {
      const sp = (P2 ? 700 : 640) * dt; mv(e, Math.cos(e.ang) * sp, Math.sin(e.ang) * sp); e.visor = 1;
      if (Math.random() < 0.8) parts.push({ x: e.x + rand(-10, 10), y: e.y + rand(-30, 20), vx: -Math.cos(e.ang) * 60, vy: -Math.sin(e.ang) * 60, life: 0.4, max: 0.4, col: P2 ? 'rgba(160,255,190,.8)' : 'rgba(255,255,255,.85)', size: rand(3, 6) });
      if (!e.hitD && d < e.r + p.r + 14) { e.hitD = true; hurtPlayer(e.dmg * 1.6); if (state !== 'play') return; addText(p.x, p.y - 40, 'Papierschnitt!', '#ffffff', true); }
      if (e.t <= 0) { e.n = (e.n || 1) - 1; if (e.n > 0) { const n = e.n; qmGo(e, 'aim', 0.38, 'aim'); e.n = n; e.ang = angTo(e, p); } else qmGo(e, 'recover', 0.55, 'idle'); }
      break;
    }
    case 'planes': {
      e.pose = 'throw'; e.pk = (e.tt * 3.4) % 1; e.st -= dt;
      if (e.st <= 0) { e.st = P2 ? 0.28 : 0.34; qmPlane(e, P2 ? 2.2 : 1.7); sfx('throw'); }
      if (e.t <= 0) qmGo(e, 'recover', 0.4, 'idle');
      break;
    }
    case 'spin': {
      e.pose = 'spin'; const dd = Math.max(1, d); mv(e, (p.x - e.x) / dd * 40 * dt, (p.y - e.y) / dd * 40 * dt);
      const waves = P2 ? [0.25, 0.75, 1.25] : [0.3, 0.95];
      for (const w of waves) if (e.tt >= w && e.n < waves.indexOf(w) + 1) { e.n++; const N = P2 ? 12 : 10, a0 = rand(0, TAU); for (let i = 0; i < N; i++) { const b = shootE(e, a0 + i * TAU / N, P2 ? 215 : 190, 9, 'qshur', 0.7); b.spin = rand(0, TAU); } sfx('shoot'); }
      if (e.t <= 0) qmGo(e, 'recover', 0.45, 'idle');
      break;
    }
    case 'rings': {
      e.pose = 'idle'; e.face = p.x >= e.x ? 1 : -1; const M = qmMouthPos(e);
      const times = P2 ? [0.3, 0.6, 0.9, 1.2, 1.5] : [0.3, 0.75, 1.2];
      if (e.n < times.length && e.tt >= times[e.n]) { const a = angTo(M, p) + (P2 ? (e.n - 2) * 0.22 : rand(-0.12, 0.12)); qmRing(M.x, M.y, a, P2 ? 165 : 150, e.dmg * 0.85, P2 && e.n % 2 === 0); e.n++; sfx('throw'); }
      if (e.t <= 0) qmGo(e, 'recover', 0.4, 'idle');
      break;
    }
    case 'art': {
      e.pose = 'cast';
      if (e.n === 0 && e.tt > 0.55) { e.n = 1; qmSpawnArt('qmpirat', 0); if (qmMinions() < 3) qmSpawnArt('qmpirat', 1); sfx('door'); }
      if (e.t <= 0) qmGo(e, 'move', 1.0, 'walk');
      break;
    }
    case 'tozug': {
      const bo = qmBong(), tx = bo.x + 36, ty = bo.y - 15 - e.r * 0.8 + 0, dx = tx - e.x, dy = ty - e.y, dd = Math.hypot(dx, dy);
      e.pose = 'walk'; e.face = dx >= 0 ? 1 : -1;
      if (dd > 4 && e.t > 0) { const sp = Math.min(dd, 230 * dt); e.x += dx / dd * sp; e.y += dy / dd * sp; }
      else { e.x = tx; e.y = ty; qmGo(e, 'zug', P2 ? 2.4 : 2.6, 'zug'); e.face = -1; B.lastZug = roomTime; B.zug = { dmg: 0, need: e.maxHp * (P2 ? 0.065 : 0.05), T: e.t }; addText(e.x, e.y - 140, 'Stör seinen Zug!', '#ffd23a', true); }
      break;
    }
    case 'zug': {
      e.pose = 'zug'; e.face = -1; B.glow = Math.min(1, B.glow + dt * 2); B.bub = Math.min(1, B.bub + dt * 1.5);
      if (B.zug && B.zug.dmg >= B.zug.need) { // verschluckt!
        B.zug = null; qmGo(e, 'cough', 2.4, 'cough'); e.vuln = 2.4; e.face = 1; B.glow = 0;
        addText(e.x, e.y - 140, '*HUST* *HUST*', '#c8ffd4', true); sfx('hit'); shake = 6;
        for (let i = 0; i < 3; i++) qmCloud(e.x + rand(-40, 40), e.y + rand(-10, 40), 34, 3);
        break;
      }
      if (e.t <= 0) { B.zug = null; qmGo(e, 'exhale', 1.1, 'cast'); e.face = p.x >= e.x ? 1 : -1; B.glow = 0;
        e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.03); addText(e.x, e.y - 140, 'Aaaah… +3 %', '#9dffb4', true);
        const n = P2 ? 6 : 4; for (let i = 0; i < n; i++) { const a = rand(0, TAU), r = rand(50, 170); qmCloud(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.8); }
        const M = qmMouthPos(e); for (let i = -1; i <= 1; i++) qmRing(M.x, M.y, angTo(M, p) + i * 0.32, 175, e.dmg * 0.8, true);
        if (P2) addHz({ type: 'wave', x: e.x, y: e.y, r: 20, spd: 240, w: 26, gap: angTo(e, p) + Math.PI, gw: 1.3, t: 0.3, dmg: e.dmg * 0.9, rgb: '150,255,180', rainbow: true });
        sfx('boom'); }
      break;
    }
    case 'cough': { e.pose = 'cough'; if (Math.random() < dt * 6) { const M = qmMouthPos(e); parts.push({ x: M.x, y: M.y, vx: e.face * rand(30, 90), vy: rand(-40, 10), life: 0.8, max: 0.8, col: 'rgba(190,240,200,.7)', size: rand(6, 11) }); } if (e.t <= 0) qmGo(e, 'move', 0.8, 'walk'); break; }
    case 'exhale': e.pose = 'cast'; if (e.t <= 0) qmGo(e, 'move', 1.0, 'walk'); break;
    case 'wish': {
      e.pose = 'cast'; if (B.wish) B.wish.t += dt;
      if (e.n === 0 && e.tt > 0.85) { e.n = 1; const k = B.wishK;
        if (k === 'rauch') { for (let i = 0; i < 5; i++) { const a = rand(0, TAU), r = rand(40, 190); qmCloud(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); } addText(e.x, e.y - 140, 'Gewährt!', '#b6ffcc', true); }
        else if (k === 'kumpels') { if (qmMinions() < 4) qmSpawnArt('qmpirat', 0); if (qmMinions() < 4) qmSpawnArt('qmauge', 1); if (qmMinions() < 4) qmSpawnArt('qmpirat', 1); }
        else { B.suck = 3.6; addText(W / 2, R.y + 200, 'SOOOG!', '#9dffb4', true); sfx('whoosh'); }
      }
      if (e.t <= 0) { B.wish = null; qmGo(e, 'move', 1.0, 'walk'); }
      break;
    }
    case 'bubbles': {
      e.pose = 'cast'; const times = [0.2, 0.7, 1.2];
      if (e.n < 3 && e.tt >= times[e.n]) { e.n++; const H = { x: e.x - e.face * 22, y: qmFeetY(e) - 100 }, a0 = angTo(H, p); for (let i = -3; i <= 3; i++) { const b = shootE({ x: H.x, y: H.y, r: 1 }, a0 + i * 0.2 + (e.n % 2) * 0.1, rand(140, 175), 11, 'qbub', 0.65); b.life = rand(1.3, 1.8); } sfx('shoot'); }
      if (e.t <= 0) qmGo(e, 'recover', 0.4, 'idle');
      break;
    }
    case 'embers': {
      e.pose = 'flex';
      if (e.n === 0 && e.tt > 0.2) { e.n = 1; addHz({ type: 'circle', x: p.x, y: p.y, r: 38, t: 1.1, dmg: e.dmg * 1.25, rgb: '255,140,60', fall: true });
        for (let i = 0; i < 6; i++) { const a = rand(0, TAU), r = rand(70, 170); addHz({ type: 'circle', x: clamp(p.x + Math.cos(a) * r, R.x + 30, R.x + R.w - 30), y: clamp(p.y + Math.sin(a) * r, R.y + 40, R.y + R.h - 30), r: 34, t: 1.0 + i * 0.12, dmg: e.dmg * 1.1, rgb: i % 2 ? '255,110,200' : '255,140,60', fall: true }); } }
      if (e.t <= 0) qmGo(e, 'move', 0.9, 'walk');
      break;
    }
    case 'spiral': {
      e.pose = 'cast'; e.st -= dt;
      if (e.st <= 0) { e.st = 0.1; const a = e.tt * 3.1; for (const o of [0, Math.PI]) { const b = shootE({ x: e.x, y: e.y - 40, r: 1 }, a + o, 165, 8, 'qswirl', 0.6); b.col = qmPsy(Math.floor(e.tt * 10)); } }
      if (e.t <= 0) qmGo(e, 'recover', 0.4, 'idle');
      break;
    }
    case 'beam': {
      e.pose = 'aim'; e.face = Math.cos(e.ang) >= 0 ? 1 : -1;
      const fire = (k) => { const a = angTo(e, p) + (k ? rand(-0.25, 0.25) : 0); e.ang = a; addHz({ type: 'beam', x: e.x, y: e.y - 20, a, w: 46, t: 0.85, dmg: e.dmg * 1.4, rgb: '125,255,160' }); };
      if (e.n === 0) { e.n = 1; fire(0); }
      if (e.n === 1 && e.tt > 0.55) { e.n = 2; fire(1); addText(e.x, e.y - 130, 'Rauchschnitt!', '#9dffb4', true); }
      if (e.t <= 0) qmGo(e, 'recover', 0.4, 'idle');
      break;
    }
    default: qmGo(e, 'move', 1, 'walk');
  }
};
function qmTransformStart(e) {
  const B = qmB(); qmGo(e, 'transform', 99, 'flex'); e.x0 = e.x; e.y0 = e.y; ebullets = []; hazards = []; B.zug = null; B.suck = 0; B.wish = null; B.glow = 0;
  e.hp = e.maxHp * 0.5; qmSay(e, 'Papier ist geduldig – ich nicht!', '#ffffff'); sfx('boom'); shake = 10;
}
function qmTransformTick(e, dt) {
  const B = qmB(), T = e.tt, bo = qmBong(), M = qmMouth();
  if (T < 1.0) { e.pose = 'flex'; e.face = 1; if (Math.random() < dt * 22) parts.push({ x: e.x + rand(-26, 26), y: e.y + rand(-70, 10), vx: rand(-180, 180), vy: rand(-220, -40), life: 0.9, max: 0.9, col: pick(['#ffffff', '#f2f2ee', '#e6e8ea']), size: rand(4, 8) }); }
  else if (T < 1.9) { const k = (T - 1.0) / 0.9; e.pose = 'jump'; e.x = e.x0 + (M.x - e.x0) * k; e.y = e.y0 + (M.y + 40 - e.y0) * k - Math.sin(k * Math.PI) * 120; e.hopS = 1 - k * 0.8; e.alpha = 1 - clamp((k - 0.7) / 0.3, 0, 1);
    if (!e.said1 && k > 0.2) { e.said1 = 1; qmSay(e, 'Ab in die Bong!', '#b6ffcc'); } }
  else if (T < 3.0) { e.alpha = 0; B.bub = 1; B.glow = 1; shake = Math.max(shake, 3); if (!e.said2) { e.said2 = 1; addText(bo.x, bo.y - 150, 'BLUBB BLUBB BLUBB', '#9dffb4', true); sfx('hit'); } }
  else if (T < 4.3) {
    if (!e.boom) { e.boom = 1; e.ph = 2; e.name = QM.p2; e.alpha = 1; e.hopS = 1; shake = 18; sfx('boom'); B.glow = 0;
      for (let i = 0; i < 4; i++) effects.push({ type: 'ring', x: M.x, y: M.y, r: 60 + i * 50, life: 0.5 + i * 0.1, max: 0.5 + i * 0.1, col: i % 2 ? '255,120,230' : '125,255,160' });
      for (let i = 0; i < 40; i++) parts.push({ x: M.x, y: M.y, vx: rand(-260, 260), vy: rand(-260, 120), life: 1.1, max: 1.1, col: pick(['rgba(160,255,190,.8)', 'rgba(255,140,230,.7)', 'rgba(140,200,255,.7)']), size: rand(6, 14) });
      for (let i = 0; i < 3; i++) qmCloud(rand(R.x + 80, R.x + R.w - 80), rand(R.y + 300, R.y + 700), 50, 5);
      B.haze += 0.45; B.hitFx = 1.2;
      addText(W / 2, R.y + 120, 'MAGNUS QUALMUS', '#7dffa0', true); setTimeout(() => { if (qmB()) addText(W / 2, R.y + 150, 'der Bong-Dschinn!', '#ffb0f0', true); }, 400); }
    const k = (T - 3.0) / 1.3; e.x = M.x; e.y = M.y + 60 + k * 120; e.tail = k; e.pose = 'cast';
  } else { e.tail = 1; qmGo(e, 'move', 0.8, 'walk'); qmSay(e, pick(['Dein Wunsch ist mir… egal!', 'Jetzt wird’s neblig!']), '#b6ffcc'); }
}
/* --- Kunst-Gegner --- */
AI.qmpirat = function (e, dt, sm) {
  e.anim = (e.anim || 0) + dt; e.cd = (e.cd || 0) - dt; const d = dist(e, p);
  if (e.state === 'swing') { e.t -= dt; if (e.t <= 0.15 && !e.hit) { e.hit = true; const a = angTo(e, p); mv(e, Math.cos(a) * 18, Math.sin(a) * 18); if (dist(e, p) < 44) hurtPlayer(e.dmg * 1.3); } if (e.t <= 0) { e.state = 'walk'; e.cd = 1.3; } return; }
  e.face = p.x >= e.x ? 1 : -1;
  if (d < 46 && e.cd <= 0) { e.state = 'swing'; e.t = 0.5; e.hit = false; e.anim = 0; return; }
  const a = angTo(e, p) + Math.sin(e.anim * 2 + e.seed) * 0.3; mv(e, Math.cos(a) * e.speed * sm * dt, Math.sin(a) * e.speed * sm * dt); e.state = 'walk';
};
AI.qmauge = function (e, dt, sm) {
  e.anim = (e.anim || 0) + dt; e.cd = (e.cd || 0) - dt;
  const a = angTo(p, e) + dt * 0.6, want = 150, tx = p.x + Math.cos(a) * want, ty = p.y + Math.sin(a) * want, dx = tx - e.x, dy = ty - e.y, dd = Math.hypot(dx, dy);
  if (dd > 4) mv(e, dx / dd * Math.min(dd, e.speed * sm * dt), dy / dd * Math.min(dd, e.speed * sm * dt));
  if (e.cd <= 0) { e.cd = 2.3; const a0 = angTo(e, p); for (let i = -1; i <= 1; i++) { const b = shootE(e, a0 + i * 0.26, 165, 8, 'qswirl', 0.7); b.col = qmPsy(i + 2); } }
};

/* ================= Treffer, Tod, Rauch & Benebelt ================= */
{
  const _dm = damageEnemy;
  damageEnemy = function (e, d, crit, silent) {
    const B = qmB();
    if (B && e && e.type === 'qmag') {
      if (e.state === 'intro' || e.state === 'transform' || e.state === 'cut') { if (Math.random() < 0.08) addText(e.x, e.y - 100, 'IMMUN', '#cfd6dc', false); return; }
      if (e.vuln > 0) { d *= 1.6; if (Math.random() < 0.12) addText(e.x + rand(-20, 20), e.y - 90, '×1,6!', '#ffd23a', false); }
      if (!Number.isFinite(d) || d <= 0) return;
      d = Math.min(d, e.maxHp * (e.vuln > 0 ? 0.07 : 0.045)); // kein Riesentreffer räumt eine ganze Phase ab
      const before = e.hp; let r;
      if (e.ph === 1) { const buf = e.maxHp * 20; e.hp += buf; r = _dm(e, d, crit, silent); e.hp -= buf; if (e.hp < e.maxHp * 0.5) e.hp = e.maxHp * 0.5 - 0.01; }
      else r = _dm(e, d, crit, silent);
      if (B.zug && e.state === 'zug') B.zug.dmg += Math.max(0, before - e.hp);
      return r;
    }
    return _dm(e, d, crit, silent);
  };
  const _ke = killEnemy;
  killEnemy = function (e) {
    const B = qmB();
    const r = _ke(e);
    if (B && e.type === 'qmag') {
      enemies = enemies.filter(o => o.type !== 'qmpirat' && o.type !== 'qmauge');
      B.corpse = { x: e.x, y: e.y, face: e.face || 1, ph: e.ph, t: 0, said: {}, shards: [], puffs: [], hit: [] };
      B.rings = []; B.clouds = []; hazards = []; ebullets = []; B.zug = null; B.suck = 0; B.wish = null; B.won = true; B.time = roomTime;
      B.hitFx = 0.7; B.haze = 0; B.high = 0;
      addText(e.x, e.y - 130, 'Hust… zu viel… Kunst…', '#b6ffcc', true);
    }
    return r;
  };
  const _gi = getInput;
  getInput = function () {
    const v = _gi.apply(this, arguments), B = qmB();
    if (!B || state !== 'play' || (!v.x && !v.y)) return v;
    const I = qmHighI(B); if (I < 0.12) return v;
    const a = Math.sin(time * 1.7) * 0.75 * I + Math.sin(time * 4.3) * 0.18 * I, c = Math.cos(a), s = Math.sin(a);
    return { x: v.x * c - v.y * s, y: v.x * s + v.y * c };
  };
  const _up = updatePlayer;
  updatePlayer = function (dt) {
    const B = qmB(); if (!B || state !== 'play') return _up.apply(this, arguments);
    const inC = B.inCloud, sp = p.speed; if (inC) p.speed *= 0.72;
    try { _up.apply(this, arguments); } finally { p.speed = sp; }
    if (B.suck > 0 && state === 'play') { const bo = qmBong(), dx = bo.x - p.x, dy = bo.y + 6 - p.y, d = Math.max(1, Math.hypot(dx, dy)), f = 135 + 9000 / (d + 40);
      p.x += dx / d * f * dt; p.y += dy / d * f * dt; for (const o of obstacles) pushOut(p, o); clampRoom(p, false); }
  };
}
function qmVisI(B) { return B.cut ? (B.cut.high || 0) : state === 'qmintro' && B.intro ? (B.intro.high || 0) : qmHighI(B); }
function qmHighI(B) { return Math.min(1, Math.max(B.high > 0 ? Math.min(1, B.high / 1.2) : 0, B.haze * 0.45, B.hitFx * 0.6)); }
function qmHazeHit(B, amt) { B.haze = Math.min(1.4, B.haze + amt); B.hitFx = Math.max(B.hitFx, 1); }
function qmTick(dt) {
  const B = qmB(); if (!B) return;
  if (B.intro) { qmIntroEnd(); return; }
  { const e = qmMag(), cur = qmPDps(); // wird der Zwerg im Lauf stärker, wächst Magnus mit (bis ×3)
    if (e && B.dps0 && cur > B.dps0 * 1.04) { const k = Math.min(cur, B.dpsBase * 3) / B.dps0; if (k > 1) { e.maxHp *= k; e.hp *= k; B.hp = e.maxHp; } B.dps0 = Math.max(B.dps0, Math.min(cur, B.dpsBase * 3)); } }
  // Rauchwolken
  B.inCloud = false;
  for (let i = B.clouds.length - 1; i >= 0; i--) { const c = B.clouds[i]; c.t += dt; if (c.t > c.life) { B.clouds.splice(i, 1); continue; }
    if (Math.hypot(p.x - c.x, (p.y - c.y) / 0.7) < c.r * 0.85) B.inCloud = true; }
  if (B.inCloud) { B.haze = Math.min(1.4, B.haze + dt * 0.42); if (Math.random() < dt * 3) addText(p.x + rand(-10, 10), p.y - 40, pick(['*hust*', '~', 'woah…']), '#c8ffd4', false); }
  else B.haze = Math.max(0, B.haze - dt * (B.high > 0 ? 0.05 : 0.11));
  // Rauchkringel
  for (let i = B.rings.length - 1; i >= 0; i--) { const q = B.rings[i]; q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r = Math.min(q.gr * 2.2, q.r + dt * 9);
    if (q.life <= 0 || q.x < R.x - 40 || q.x > R.x + R.w + 40 || q.y < R.y - 40 || q.y > R.y + R.h + 40) { B.rings.splice(i, 1); continue; }
    if (!q.hit && Math.hypot(p.x - q.x, p.y - q.y) < q.r * 0.8 + p.r * 0.6) { q.hit = true; q.life = Math.min(q.life, 0.35); hurtPlayer(q.dmg); if (state !== 'play') return; qmHazeHit(B, 0.42); } }
  // Benebelt
  if (B.haze >= 1 && !(B.high > 0)) { B.high = 4.5; B.haze = 0.35; addText(p.x, p.y - 56, 'BENEBELT!', '#ff9af0', true); sfx('magic'); }
  if (B.high > 0) B.high -= dt; if (B.hitFx > 0) B.hitFx = Math.max(0, B.hitFx - dt * 0.9);
  // Sog zur Bong
  if (B.suck > 0) { B.suck -= dt; const bo = qmBong();
    if (Math.random() < dt * 30) { const a = rand(0, TAU), r = rand(120, 260); parts.push({ x: bo.x + Math.cos(a) * r, y: bo.y + Math.sin(a) * r * 0.7, vx: -Math.cos(a) * r * 1.6, vy: -Math.sin(a) * r * 1.1, life: 0.6, max: 0.6, col: pick(['rgba(160,255,190,.7)', 'rgba(255,160,240,.6)']), size: rand(3, 6) }); }
    if (Math.hypot(p.x - bo.x, p.y - bo.y) < 52) { B.suck = 0; const e = qmMag(); hurtPlayer((e ? e.dmg : B.dmg * 0.075) * 1.1); if (state !== 'play') return; B.haze = 1.05; B.hitFx = 1.2; p.y = Math.min(R.y + R.h - 30, p.y + 110); addText(p.x, p.y - 50, 'BLUBB! *hust*', '#9dffb4', true); shake = 10; sfx('boom'); } }
  // Blasen platzen
  for (const b of ebullets) if (b.kind === 'qbub' && !b.popped && b.life < 0.09) { b.popped = true; b.life = -1; for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + rand(0, 1); ebullets.push({ x: b.x, y: b.y, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, r: 5, kind: 'qdrop', dmg: b.dmg * 0.5, life: 1.1 }); } }
  for (const b of ebullets) if (b.kind === 'qbub' && b.life < 0) { b.life = 0; }
  B.artGlow[0] = Math.max(0, B.artGlow[0] - dt); B.artGlow[1] = Math.max(0, B.artGlow[1] - dt);
  const e = qmMag(); if (!e || (e.state !== 'zug' && e.state !== 'transform')) { B.bub = Math.max(0.15, B.bub - dt * 0.6); B.glow = Math.max(0, B.glow - dt * 2); }
  if (e && e.state === 'transform') e.sleep = e.alpha === 0; else if (e) e.sleep = false;
  if (B.corpse) qmWinTick(B, dt);
}
/* CSS-Filter: verschwommen, regenbogenbunt, übersättigt */
let qmFiltS = '';
function qmFilter(dt) {
  const B = qmB(); let s = '';
  if (B && (state === 'play' || state === 'qmlose' || state === 'qmintro' || state === 'win' || state === 'pause' || state === 'levelup')) {
    const I = qmVisI(B);
    B.hueA = (B.hueA || 0) + dt * (1.2 + I * 1.6);
    if (I > 0.03 && (typeof GFX === 'undefined' || GFX.particles !== 0 || true)) {
      const bl = Math.round(I * 9) / 10, hue = Math.round(Math.sin(B.hueA) * 130 * I), sat = Math.round((1 + I * 0.9) * 10) / 10;
      s = `blur(${bl}px) hue-rotate(${hue}deg) saturate(${sat})`;
    }
  }
  if (s !== qmFiltS) { qmFiltS = s; cv.style.filter = s; }
}
{
  const _u = update;
  update = function (dt) {
    _u.apply(this, arguments);
    const B = qmB();
    if (B) { if (state === 'play') qmTick(dt); else if (state === 'qmlose') qmCutTick(dt); else if (state === 'qmintro') qmIntroTick(dt); }
    qmFilter(dt);
  };
}

/* ================= Zeichnen im Kampf ================= */
function qmDrawCloud(g, c) {
  const k = c.t < 0.5 ? c.t / 0.5 : c.t > c.life - 1 ? (c.life - c.t) : 1, r = c.r * (0.75 + 0.25 * Math.min(1, c.t / 0.8));
  g.save(); g.globalAlpha = 0.5 * k;
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + c.seed + time * 0.25, rr_ = r * (0.45 + ((i * 37) % 10) / 40);
    g.fillStyle = QM_SMOKE[i % 4]; g.beginPath(); g.arc(c.x + Math.cos(a) * r * 0.45, c.y + Math.sin(a) * r * 0.28, rr_, 0, TAU); g.fill(); }
  g.globalAlpha = 0.22 * k; g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#9dffb4'), c.x - r, c.y - r * 0.8, r * 2, r * 1.6); g.restore();
  g.globalAlpha = 0.28 * k; qmLeaf(g, c.x + Math.sin(c.seed) * 10, c.y - 4, 1.2, Math.sin(time * 0.8 + c.seed) * 0.4, '#2a6a3a');
  g.restore();
}
function qmDrawRing(g, q) {
  const a = Math.min(1, q.life / 0.4) * 0.85;
  g.save(); g.translate(q.x, q.y); g.globalAlpha = a;
  g.strokeStyle = 'rgba(40,70,50,.45)'; g.lineWidth = q.r * 0.55; g.beginPath(); g.ellipse(0, 2, q.r, q.r * 0.62, 0, 0, TAU); g.stroke();
  g.strokeStyle = '#cfe9d4'; g.lineWidth = q.r * 0.42; g.beginPath(); g.ellipse(0, 0, q.r, q.r * 0.62, 0, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = q.r * 0.12; g.beginPath(); g.ellipse(0, -q.r * 0.12, q.r * 0.95, q.r * 0.5, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
  g.restore();
}
function qmDrawDisco(g) {
  const x = R.x + R.w - 56, y = R.y + 34;
  g.save(); g.strokeStyle = '#888'; g.lineWidth = 1; ln(g, x, R.y - 30, x, y - 16);
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35; g.drawImage(glowSpr(qmPsy(Math.floor(time * 2))), x - 34, y - 34, 68, 68); g.restore();
  g.beginPath(); g.arc(x, y, 15, 0, TAU); g.fillStyle = '#8a8e98'; g.fill(); g.save(); g.clip();
  for (let r = -15; r < 15; r += 4) for (let c = -15; c < 15; c += 4) { const v = (Math.floor(c / 4 + time * 6) + Math.floor(r / 4)) & 3; g.fillStyle = ['#e8ecf4', '#9aa0ac', '#cfd6e4', '#5a606c'][v]; g.fillRect(x + c, y + r, 3.4, 3.4); }
  g.restore(); g.strokeStyle = OL; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, 15, 0, TAU); g.stroke();
  g.restore();
}
function qmDrawLiveFloor(B) {
  const g = ctx, cy = R.y + R.h * 0.55;
  // drehende Hypno-Scheibe im Boden
  g.save(); g.translate(W / 2, R.y + R.h - 150); g.scale(1, 0.6); g.globalAlpha = 0.28;
  g.fillStyle = '#f4f0ea'; g.beginPath(); g.arc(0, 0, 62, 0, TAU); g.fill(); g.rotate(time * 1.4); g.strokeStyle = '#0a0a0e'; g.lineWidth = 7; g.beginPath(); for (let a = 0; a < 20; a += 0.2) { const q = a / 20 * 60; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.stroke();
  g.restore();
  // Spotlights (rot/grün/blau/magenta) wandern über die Bühne
  g.save(); g.globalCompositeOperation = 'lighter';
  const SP = ['#ff3a4a', '#3aff7a', '#3a7aff', '#ff3ad8'];
  for (let i = 0; i < 4; i++) { const a = time * (0.35 + i * 0.07) + i * 1.7, x = W / 2 + Math.cos(a) * 170, y = cy + Math.sin(a * 1.3) * 230; g.globalAlpha = 0.16; g.drawImage(glowSpr(SP[i]), x - 90, y - 56, 180, 112); }
  // Lichtpunkte der Discokugel
  g.globalAlpha = 0.55; for (let i = 0; i < 26; i++) { const a = time * 0.5 + i * 2.39996, rx = 40 + (i * 53) % 220, x = W / 2 + Math.cos(a) * rx, y = cy + Math.sin(a) * rx * 1.4; if (y < R.y || y > R.y + R.h) continue; g.fillStyle = qmPsy(i); g.fillRect(x - 1.6, y - 1, 3.2, 2); }
  g.restore();
  // Lichterkette
  for (let i = 0; i < 21; i++) { const x = R.x + i * (R.w / 20), y = R.y + 6 + Math.sin(i / 20 * Math.PI * 4) * 5 + 7, on = (Math.floor(time * 3) + i) % 3 !== 0;
    g.fillStyle = on ? qmPsy(i) : '#3a3440'; g.beginPath(); g.ellipse(x, y, 2.4, 3.2, 0, 0, TAU); g.fill();
    if (on) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(glowSpr(qmPsy(i)), x - 9, y - 9, 18, 18); g.restore(); } }
  // Staffeleien mit Magnus' Kunst
  qmEasels().forEach((E, i) => { const gl = B.artGlow[i] || 0, pulse = 0.03 + Math.sin(time * 1.5 + i * 2) * 0.02; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = pulse + gl * 0.6; g.drawImage(glowSpr(i ? '#ff9af0' : '#fff2c0'), E.x - 70, E.y - 80, 140, 160); g.restore();
    if (gl > 0) { g.save(); g.globalAlpha = gl; g.strokeStyle = '#fff8e0'; g.lineWidth = 3; g.setLineDash([8, 6]); g.lineDashOffset = -time * 60; g.strokeRect(E.x - 54, E.y - 63, 108, 126); g.setLineDash([]); g.restore(); } });
  // die Riesen-Bong
  const bo = qmBong(), C = B.cut;
  qmDrawBongLive(g, bo, B, C);
  // Telegraf: Iai-Sprint
  const e = qmMag();
  if (e && e.state === 'aim') { const len = 300, w = 54, al = 0.18 + Math.sin(time * 24) * 0.08;
    g.save(); g.translate(e.x, e.y + 10); g.rotate(e.ang); g.fillStyle = `rgba(255,60,70,${al})`; g.fillRect(0, -w / 2, len, w);
    g.strokeStyle = 'rgba(255,90,90,.75)'; g.lineWidth = 2; g.setLineDash([10, 7]); g.lineDashOffset = -time * 90; g.strokeRect(0, -w / 2, len, w); g.setLineDash([]); g.restore(); }
  if (B.corpse) qmDrawWinFloor(B.corpse);
}
function qmDrawBongLive(g, bo, B, C) {
  const inside = C && C.inBong ? (gg, wl) => { gg.save(); gg.translate(Math.sin(time * 2.2) * 10, wl + 14 + Math.sin(time * 3) * 3); gg.rotate(time * 2.4); gg.scale(0.36, 0.36);
      try { drawDwarf(gg, 0, 0, 1, 1, outfitObj(), { t: time, weapon: null }); } catch (er) { }
      gg.restore(); } : null;
  const W_ = B.corpse; if (W_ && W_.t >= QW.fly) return; // die Bong ist weggeflogen
  if (W_ && W_.t >= QW.suck) { // Sog & Rütteln
    const k = clamp((W_.t - QW.suck) / (QW.inB - QW.suck), 0, 1), rt = W_.t >= QW.inB ? clamp((W_.t - QW.inB) / (QW.fly - QW.inB), 0, 1) : 0;
    const sh = (k * 1.5 + rt * 5) * Math.sin(time * 60), rot = rt * 0.09 * Math.sin(time * 47);
    const ins = W_.t >= QW.inB ? (gg, wl) => qmMiniInBong(gg, wl) : null;
    g.save(); g.translate(bo.x + sh, bo.y - rt * Math.abs(Math.sin(time * 30)) * 6); g.rotate(rot);
    qmDrawBong(g, 0, 0, bo.sc * (1 + rt * 0.04 * Math.sin(time * 40)), { t: time, glow: 0.6 + k * 0.4 + rt, bub: 0.6 + k * 0.4 + rt, smoke: 0.4 + rt * 0.6, inside: ins });
    g.restore(); return;
  }
  qmDrawBong(g, bo.x, bo.y, bo.sc, { t: time, glow: B.glow, bub: B.bub, smoke: B.glow * 0.8, inside });
}
{
  const _dlf = drawLiveFloor;
  drawLiveFloor = function () { _dlf.apply(this, arguments); const B = qmB(); if (B) qmDrawLiveFloor(B); };
  const _dr = runeDraw;
  runeDraw = function () {
    _dr.apply(this, arguments);
    const B = qmB(); if (!B) return;
    if (state === 'qmintro' && B.intro) qmIntroWorld(B);
    if (B.corpse) qmDrawWinTop(B.corpse);
    for (const c of B.clouds) qmDrawCloud(ctx, c);
    for (const q of B.rings) qmDrawRing(ctx, q);
    qmDrawDisco(ctx);
    const e = qmMag();
    if (B.zug && e) { // Zug-Leiste
      const k = clamp(B.zug.dmg / B.zug.need, 0, 1), tl = clamp(e.t / B.zug.T, 0, 1), x = e.x - 50, y = e.y - 168;
      ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.7)'; rr(ctx, x - 2, y - 2, 104, 12, 5); ctx.fill();
      ctx.fillStyle = '#ffd23a'; rr(ctx, x, y, Math.max(2, 100 * k), 8, 4); ctx.fill();
      ctx.fillStyle = 'rgba(125,255,160,.8)'; ctx.fillRect(x, y + 9, 100 * tl, 2);
      drawRich(ctx, 'Stör seinen Zug!', e.x, y - 9, '900 12px system-ui, sans-serif', '#ffe08a', 'center'); ctx.restore();
    }
    if (e && e.vuln > 0) { ctx.save(); ctx.globalAlpha = 0.6 + Math.sin(time * 10) * 0.35; drawRich(ctx, 'Verschluckt! ×1,6 Schaden', e.x, e.y - 150, '900 12px system-ui, sans-serif', '#ffd23a', 'center'); ctx.restore(); }
  };
  const _den = drawEnemy;
  drawEnemy = function (e) {
    if (e.type === 'qmag') return qmDrawMag(e);
    if (e.type === 'qmpirat') return qmDrawPiratE(e);
    if (e.type === 'qmauge') return qmDrawAugeE(e);
    return _den.apply(this, arguments);
  };
  const _deb = drawEBullet;
  drawEBullet = function (b) {
    const k = b.kind;
    if (k === 'qplane') { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx));
      ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-9, -8); ctx.lineTo(-5, 0); ctx.lineTo(-9, 8); ctx.closePath(); ctx.lineWidth = 1.3; fs(ctx, '#fbfbf6', OL);
      ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-5, 0); ctx.lineTo(-9, 8); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#d6283a'; ctx.fillRect(-7, -1, 4, 2); ctx.restore(); return; }
    if (k === 'qshur') { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(time * 14 + (b.spin || 0));
      for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(10, -3); ctx.lineTo(3, 3); ctx.closePath(); ctx.lineWidth = 1; fs(ctx, i % 2 ? '#fbfbf6' : '#d6283a', OL); } ctx.restore(); return; }
    if (k === 'qbub') { ctx.save(); const r = b.r * (1 + Math.sin(time * 9 + b.x) * 0.06); ctx.fillStyle = 'rgba(150,240,200,.22)'; circ(ctx, b.x, b.y, r); ctx.strokeStyle = 'rgba(220,255,240,.85)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, TAU); ctx.stroke();
      ctx.strokeStyle = qmPsy(Math.floor(time * 4 + b.x * 0.05)); ctx.globalAlpha = 0.6; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(b.x, b.y, r - 2, 3.6, 5.2); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.fillStyle = '#fff'; circ(ctx, b.x - r * 0.35, b.y - r * 0.4, r * 0.22); ctx.restore(); return; }
    if (k === 'qdrop') { ctx.fillStyle = 'rgba(160,255,200,.85)'; circ(ctx, b.x, b.y, b.r); ctx.fillStyle = '#fff'; circ(ctx, b.x - 1.4, b.y - 1.4, 1.3); return; }
    if (k === 'qswirl') { const c = b.col || '#ff4fd8'; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(glowSpr(c), b.x - 16, b.y - 16, 32, 32); ctx.restore();
      ctx.fillStyle = c; circ(ctx, b.x, b.y, b.r); qmSpiral(ctx, b.x, b.y, b.r * 0.9, '#1a0a1a', time * 8, 1.3); return; }
    return _deb.apply(this, arguments);
  };
}
function qmDrawMag(e) {
  const B = qmB(); if (e.alpha === 0) return;
  const P2 = e.ph === 2, sc = 1.05 * (P2 ? 1.16 : 1) * (e.hopS || 1), fy = qmFeetY(e);
  ctx.save(); if (e.alpha != null) ctx.globalAlpha = e.alpha; if (e.spawnT > 0) ctx.globalAlpha = clamp(1 - e.spawnT, 0.05, 1);
  ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.beginPath(); ctx.ellipse(e.x, P2 ? fy + 30 : fy, 30 * sc, 9 * sc, 0, 0, TAU); ctx.fill();
  if (P2 && e.state !== 'transform' && GFX.particles !== 0) { // Rauchfaden: der Dschinn hängt an seiner Bong
    const M = qmMouth(), tx = e.x + e.face * 22 * sc, ty = fy + 12 * sc, cx = (M.x + tx) / 2 + Math.sin(time * 1.3) * 40, cy = Math.min(M.y, ty) - 30;
    ctx.save(); for (let i = 0; i <= 16; i++) { const k = i / 16, x = (1 - k) * (1 - k) * M.x + 2 * (1 - k) * k * cx + k * k * tx, y = (1 - k) * (1 - k) * M.y + 2 * (1 - k) * k * cy + k * k * ty;
      ctx.globalAlpha = 0.22 + 0.1 * Math.sin(time * 4 + i); ctx.fillStyle = QM_SMOKE[i % 4]; ctx.beginPath(); ctx.arc(x + Math.sin(time * 3 + i) * 3, y, 5 + Math.sin(k * Math.PI) * 4, 0, TAU); ctx.fill(); } ctx.restore(); }
  if (P2 || e.state === 'transform') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = 80 + Math.sin(time * 5) * 8; ctx.globalAlpha *= 0.28; ctx.drawImage(glowSpr('#7dffa0'), e.x - r, fy - 70 - r, r * 2, r * 2); ctx.restore(); }
  if (e.vuln > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.4 + Math.sin(time * 12) * 0.2; ctx.drawImage(glowSpr('#ffd23a'), e.x - 70, fy - 150, 140, 140); ctx.restore(); }
  if (e.state === 'dash') { e.trail = e.trail || []; e.trail.push({ x: e.x, y: fy }); if (e.trail.length > 9) e.trail.shift();
    for (let i = 1; i < e.trail.length - 2; i += 3) { const T = e.trail[i]; ctx.save(); ctx.globalAlpha *= 0.12 + i * 0.02; ctx.translate(T.x, T.y); ctx.scale(e.face * sc, sc); drawMagnusFig(ctx, { t: e.anim, pose: 'dash', ph: e.ph, fl: true, tail: 1 }); ctx.restore(); } }
  else e.trail = null;
  ctx.translate(e.x, fy); ctx.scale(e.face * sc, sc);
  const pose = e.pose || 'idle';
  drawMagnusFig(ctx, { t: e.anim || time, pose, pk: e.pk || 0, ph: e.ph, fl: e.flash > 0, visor: e.visor > 0, tail: e.tail != null ? e.tail : 1, joint: e.ph === 1 && pose !== 'zug' && pose !== 'cough', cough: pose === 'cough' });
  ctx.restore();
  // Rauchfaden von der Tüte
  if (e.ph === 1 && pose !== 'zug' && pose !== 'cough' && Math.random() < 0.25 && GFX.particles !== 0) { const M = qmMouthPos(e); parts.push({ x: M.x + e.face * 18, y: M.y + 2, vx: rand(-8, 8), vy: rand(-30, -18), life: 1.1, max: 1.1, col: 'rgba(200,230,210,.45)', size: rand(3, 5) }); }
}
function qmDrawPiratE(e) {
  ctx.save(); if (e.spawnT > 0) ctx.globalAlpha = clamp(1 - e.spawnT / 0.6, 0.1, 1);
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(e.x, e.y + e.r * 0.8, 14, 4.5, 0, 0, TAU); ctx.fill();
  ctx.translate(e.x, e.y + e.r * 0.8); ctx.scale((e.face || 1) * 1.2, 1.2); qmDrawPirat(ctx, e.anim || 0, e.state === 'swing' ? 'swing' : 'walk', e.flash > 0); ctx.restore();
  qmMiniBar(e, e.y - 66, '#ffe08a');
}
function qmDrawAugeE(e) {
  ctx.save(); if (e.spawnT > 0) ctx.globalAlpha = clamp(1 - e.spawnT / 0.6, 0.1, 1);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(e.x, e.y + 30, 14, 4, 0, 0, TAU); ctx.fill();
  ctx.translate(e.x, e.y + Math.sin((e.anim || 0) * 3) * 4); ctx.scale(1.15, 1.15); qmDrawAuge(ctx, e.anim || 0, e.flash > 0, angTo(e, p)); ctx.restore();
  qmMiniBar(e, e.y - 32, '#ff6a8a');
}
function qmMiniBar(e, y, col) { const w = 34, f = clamp(e.hp / e.maxHp, 0, 1); ctx.fillStyle = 'rgba(0,0,0,.65)'; rr(ctx, e.x - w / 2 - 1, y, w + 2, 5, 2); ctx.fill(); ctx.fillStyle = col; rr(ctx, e.x - w / 2, y + 1, Math.max(1, w * f), 3, 1.5); ctx.fill(); }
/* ================= Sieg: Magnus wird zurück in die Bong gesogen, die Bong fliegt durch die Map und zerspringt ================= */
const QW = { suck: 1.0, inB: 2.4, fly: 3.2, crash: 5.6, end: 8.2 };
Object.assign(SFX, { qmsuck: [180, 900, 0.5, 'sine', 0.05], qmblubb: [160, 420, 0.12, 'sine', 0.06], qmklonk: [420, 150, 0.12, 'triangle', 0.07], qmklirr: [2600, 700, 0.22, 'square', 0.04] });
function qmEaseIO(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
function qmMiniInBong(g, wl) { // klein-Magnus wirbelt im Bong-Wasser
  g.save(); g.translate(Math.sin(time * 2.6) * 9, wl + 12 + Math.sin(time * 3.4) * 3); g.rotate(time * 3); g.scale(0.17, 0.17);
  try { drawMagnusFig(g, { t: time, pose: 'cough', ph: 2, cough: true, tail: 1, noSword: true }); } catch (e) { }
  g.restore();
}
function qmWinPath(C) { // Bahn der fliegenden Bong: von der Mitte gegen beide Wände und dann krachend auf den Boden
  if (C.path) return C.path;
  const bo = qmBong();
  C.path = [{ x: bo.x, y: bo.y, h: 150 }, { x: R.x + 46, y: R.y + R.h * 0.44, h: 80 }, { x: R.x + R.w - 46, y: R.y + R.h * 0.6, h: 70 }, { x: R.x + 70, y: R.y + R.h * 0.72, h: 95 }, { x: W / 2 + 34, y: R.y + R.h * 0.5, h: 0 }];
  return C.path;
}
function qmWinBongPos(C) { // Position (Boden), Höhe z und Drehung der Bong im Flug
  const P = qmWinPath(C), n = P.length - 1, u = clamp((C.t - QW.fly) / (QW.crash - QW.fly), 0, 0.9999) * n, i = Math.floor(u), f = u - i, A = P[i], B_ = P[i + 1];
  return { x: A.x + (B_.x - A.x) * f, y: A.y + (B_.y - A.y) * f, z: Math.sin(f * Math.PI) * A.h + (i === 0 ? (1 - f) * 0 : 0), seg: i, rot: (C.t - QW.fly) * 9 };
}
function qmWinTick(B, dt) {
  const C = B.corpse, t0 = C.t; C.t += dt; const t = C.t, bo = qmBong(), M = qmMouth();
  const at = (k, f) => { if (t0 < k && t >= k) f(); };
  if (run && run.winT > 0 && t < QW.end) run.winT = Math.max(run.winT, 0.25); // Ergebnis erst nach der Szene
  at(QW.suck, () => { addText(C.x, C.y - 140, 'NEIN! Nicht zurück in die Bong!', '#ffd0f0', true); sfx('qmsuck'); });
  if (t >= QW.suck && t < QW.inB && Math.random() < dt * 40) { const a = rand(0, TAU), r = rand(50, 140); parts.push({ x: M.x + Math.cos(a) * r, y: M.y + Math.sin(a) * r * 0.7, vx: -Math.cos(a) * r * 2.2, vy: -Math.sin(a) * r * 1.6, life: 0.45, max: 0.45, col: pick(['rgba(160,255,190,.8)', 'rgba(255,160,240,.7)', 'rgba(140,200,255,.7)']), size: rand(3, 6) }); }
  at(QW.inB - 0.35, () => { addText(M.x, M.y - 20, '*SCHLUUURF*', '#9dffb4', true); shake = Math.max(shake, 6); });
  at(QW.inB, () => { addText(bo.x, bo.y - 70, 'BLUBB! BLUBB! BLUBB!', '#9dffb4', true); sfx('qmblubb'); });
  if (t >= QW.inB && t < QW.fly && Math.random() < dt * 6) sfx('qmblubb');
  at(QW.fly, () => { obstacles = []; shake = Math.max(shake, 12); sfx('boom'); addText(bo.x, bo.y - 120, 'WOOOSH!', '#ffffff', true); for (let k = 0; k < 16; k++) { const a = rand(0, TAU); parts.push({ x: bo.x, y: bo.y, vx: Math.cos(a) * 200, vy: Math.sin(a) * 120, life: 0.6, max: 0.6, col: pick(QM_SMOKE), size: rand(5, 10) }); } });
  if (t >= QW.fly && t < QW.crash) {
    const q = qmWinBongPos(C);
    if (q.seg > 0 && !C.hit[q.seg]) { C.hit[q.seg] = 1; const w = qmWinPath(C)[q.seg]; shake = Math.max(shake, 8); sfx('qmklonk'); addText(w.x + (w.x < W / 2 ? 30 : -30), w.y - 40, pick(['KLONK!', 'BONK!', 'DONG!']), '#ffe08a', true); for (let k = 0; k < 10; k++) parts.push({ x: w.x, y: w.y - 30, vx: rand(-160, 160), vy: rand(-180, 40), life: 0.5, max: 0.5, col: k % 2 ? '#ffffff' : '#bff5d4', size: rand(2, 4) }); }
    if (Math.random() < dt * 30) parts.push({ x: q.x + rand(-8, 8), y: q.y - q.z - 60 + rand(-10, 10), vx: rand(-20, 20), vy: rand(-30, 10), life: 0.8, max: 0.8, col: qmPsy(Math.floor(t * 12)), size: rand(4, 8) });
  }
  at(QW.crash, () => { // KLIRR!
    const P = qmWinPath(C), c = P[P.length - 1]; C.cx = c.x; C.cy = c.y;
    shake = Math.max(shake, 20); hitStop = 0.08; sfx('qmklirr'); sfx('boom'); B.hitFx = 0.9;
    addText(c.x, c.y - 90, '*KLIRRR!*', '#e8fff4', true);
    for (let k = 0; k < 34; k++) { const a = rand(0, TAU), sp = rand(70, 290); C.shards.push({ x: c.x, y: c.y, z: rand(10, 60), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6, vz: rand(120, 320), rot: rand(0, TAU), vr: rand(-14, 14), s: k < 6 ? rand(11, 16) : rand(5, 11), k: randi(0, 2), tint: Math.random() < 0.2 }); }
    for (let k = 0; k < 18; k++) { const a = rand(0, TAU); C.puffs.push({ x: c.x + Math.cos(a) * 10, y: c.y - 30 + Math.sin(a) * 6, vx: Math.cos(a) * rand(30, 90), vy: Math.sin(a) * rand(10, 40) - rand(20, 60), r: rand(14, 26), life: rand(1.6, 2.6), t: 0, col: k % 3 ? QM_SMOKE[k % 4] : QM_PSY[k % 6] }); }
    for (let k = 0; k < 24; k++) { const a = rand(0, TAU); parts.push({ x: c.x, y: c.y - 10, vx: Math.cos(a) * rand(60, 220), vy: Math.sin(a) * rand(40, 140) - 60, life: 0.7, max: 0.7, col: pick(['rgba(110,220,170,.85)', 'rgba(200,255,230,.9)']), size: rand(2, 5) }); }
    effects.push({ type: 'ring', x: c.x, y: c.y - 10, r: 120, life: 0.45, max: 0.45, col: '200,255,220' });
  });
  at(QW.crash + 0.5, () => addText(C.cx, C.cy - 150, 'Ich… komm… wieder… *hust*', '#b6ffcc', true));
  for (const s of C.shards) { if (s.z > 0 || s.vz > 0) { s.vz -= 900 * dt; s.z += s.vz * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt; if (s.z <= 0) { s.z = 0; if (Math.abs(s.vz) > 120) { s.vz *= -0.3; s.vx *= 0.45; s.vy *= 0.45; } else { s.vz = 0; s.vx = 0; s.vy = 0; s.vr = 0; } } } }
  for (let i = C.puffs.length - 1; i >= 0; i--) { const q = C.puffs[i]; q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - dt * 1.2; q.r += dt * 16; if (q.t > q.life) C.puffs.splice(i, 1); }
}
function qmDrawWinFloor(C) {
  const t = C.t, g = ctx;
  // das Papierschwert bleibt im Boden stecken
  g.save(); g.translate(C.x + 26, C.y + 30); g.rotate(-Math.PI / 2 - 0.18); g.scale(0.9, 0.9); qmSword(g, 58 * Math.min(1, t * 3), false, time); g.restore();
  // Pfütze & Scherben, wo die Bong zerschellt ist
  if (t >= QW.crash) { const k = clamp((t - QW.crash) / 0.6, 0, 1); g.save(); g.globalAlpha = 0.5; g.fillStyle = 'rgba(90,210,150,.6)'; g.beginPath(); g.ellipse(C.cx, C.cy + 4, 20 + k * 58, 7 + k * 20, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(220,255,235,.5)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(C.cx, C.cy + 4, 16 + k * 50, 5 + k * 16, 0, 0, TAU); g.stroke(); g.restore(); }
  for (const s of C.shards) if (s.z <= 2) qmDrawShard(g, s, 0);
  // fliegende Bong: Schatten am Boden
  if (t >= QW.fly && t < QW.crash) { const q = qmWinBongPos(C); g.save(); g.globalAlpha = 0.35 * (1 - Math.min(1, q.z / 260)); g.fillStyle = '#000'; g.beginPath(); g.ellipse(q.x, q.y + 2, 30 - q.z * 0.05, 9 - q.z * 0.015, 0, 0, TAU); g.fill(); g.restore(); }
}
function qmDrawShard(g, s, lift) {
  g.save(); g.translate(s.x, s.y - s.z - lift); g.rotate(s.rot); g.scale(s.s / 6, s.s / 6);
  g.beginPath(); if (s.k === 0) { g.moveTo(-5, -3); g.lineTo(6, -1); g.lineTo(-1, 5); } else if (s.k === 1) { g.moveTo(-4, -5); g.lineTo(5, -2); g.lineTo(3, 4); g.lineTo(-5, 2); } else { g.moveTo(0, -6); g.lineTo(3, 3); g.lineTo(-3, 4); }
  g.closePath(); g.fillStyle = s.tint ? 'rgba(255,140,225,.75)' : 'rgba(185,250,215,.72)'; g.fill(); g.strokeStyle = 'rgba(20,45,30,.95)'; g.lineWidth = 1.3; g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-2, -2); g.lineTo(2, -1); g.stroke();
  g.restore();
}
function qmDrawWinTop(C) {
  const t = C.t, g = ctx, M = qmMouth();
  // 1) Magnus taumelt & hustet
  if (t < QW.suck) { g.save(); g.translate(C.x + Math.sin(time * 22) * 1.5, C.y + 24); g.scale(C.face * 1.2, 1.2); g.rotate(Math.sin(time * 9) * 0.06);
    drawMagnusFig(g, { t: time, pose: 'cough', ph: C.ph, cough: true, tail: 1, noSword: true }); g.restore(); }
  // 2) wird gestreckt und spiralförmig zurück in die Bong gesogen
  else if (t < QW.inB) {
    const k = qmEaseIO(clamp((t - QW.suck) / (QW.inB - QW.suck), 0, 1)), sw = Math.sin(k * Math.PI) * 46 * (1 - k), x = C.x + (M.x - C.x) * k + Math.cos(k * 14) * sw, y = C.y + 24 + (M.y + 10 - C.y - 24) * k + Math.sin(k * 14) * sw * 0.5;
    // Rauchschlauch zur Bong-Öffnung
    g.save(); g.lineCap = 'round'; for (let i = 0; i < 3; i++) { g.globalAlpha = 0.25 + 0.15 * i; g.strokeStyle = i === 2 ? '#e6fff0' : QM_SMOKE[i]; g.lineWidth = (18 - i * 6) * (1 - k * 0.6);
      g.beginPath(); g.moveTo(x, y - 50 * (1 - k)); g.quadraticCurveTo((x + M.x) / 2 + Math.sin(time * 9) * 20, (y + M.y) / 2 - 30, M.x, M.y); g.stroke(); } g.restore();
    const sc = 1.2 * (1 - k * 0.93); g.save(); g.translate(x, y); g.rotate(k * k * 9 * C.face); g.scale(C.face * sc * (1 - k * 0.4), sc * (1 + k * 0.9)); g.globalAlpha = k > 0.92 ? (1 - k) / 0.08 : 1;
    drawMagnusFig(g, { t: time, pose: 'cough', ph: C.ph, cough: true, tail: 1, noSword: true }); g.restore();
  }
  // 3) die Bong fliegt quer durch die Map
  if (t >= QW.fly && t < QW.crash) {
    const q = qmWinBongPos(C), bo = qmBong();
    g.save(); g.translate(q.x, q.y - q.z - 62); g.rotate(q.rot);
    qmDrawBong(g, 0, 62, bo.sc * 0.85, { t: time, glow: 1, bub: 1, smoke: 1, inside: (gg, wl) => qmMiniInBong(gg, wl) });
    g.restore();
  }
  // 4) Scherben in der Luft, bunter Knall, Geist von Magnus
  for (const s of C.shards) if (s.z > 2) qmDrawShard(g, s, 0);
  if (t >= QW.crash) {
    const k = t - QW.crash;
    if (k < 0.25) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - k / 0.25) * 0.9; g.drawImage(glowSpr('#e8fff4'), C.cx - 150, C.cy - 140, 300, 260); g.restore(); }
    for (const q of C.puffs) { g.globalAlpha = Math.min(1, (1 - q.t / q.life) * 1.4) * 0.8; g.drawImage(qmPuffSpr(q.col), q.x - q.r, q.y - q.r, q.r * 2, q.r * 2); } g.globalAlpha = 1;
    if (k > 0.3 && k < 2.8) { const a = clamp(1 - (k - 0.3) / 2.5, 0, 1); g.save(); g.globalAlpha = a * 0.75; g.translate(C.cx + Math.sin(k * 3) * 14, C.cy - 30 - (k - 0.3) * 55); g.scale(0.55, 0.55);
      drawMagnusFig(g, { t: time, pose: 'idle', ph: 2, tail: 1, noSword: true }); g.restore(); }
  }
}

/* ================= HUD & Rausch-Overlay ================= */
function qmDrawHaze(B) {
  const I = qmVisI(B); if (I < 0.03) return;
  const g = ctx; g.save();
  // Regenbogen-Schleier, der langsam durchläuft
  const a = time * 0.6, gr = g.createLinearGradient(W / 2 + Math.cos(a) * W, H / 2 + Math.sin(a) * H, W / 2 - Math.cos(a) * W, H / 2 - Math.sin(a) * H);
  for (let i = 0; i <= 6; i++) gr.addColorStop(i / 6, QM_PSY[(i + Math.floor(time * 2)) % 6]);
  g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.34 * I; g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // Spiralen aus dem Skizzenbuch schweben durchs Bild
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.22 * I;
  for (let i = 0; i < 6; i++) { const x = (i * 97 + time * 26 * (i % 2 ? 1 : -1)) % (W + 120) - 60, y = R.y + 80 + ((i * 151 + time * 14) % (R.h - 60)); qmSpiral(g, (x + W + 120) % (W + 120) - 60, y, 26 + i * 4, QM_PSY[i], time * (i % 2 ? 1.2 : -1.2), 3); }
  // grüner Rand
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.5 * I;
  const vg = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(40,140,70,.8)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  g.restore();
}
{
  const _hud = drawHUD;
  drawHUD = function () {
    const B = qmB(); if (!B) return _hud.apply(this, arguments);
    qmDrawHaze(B);
    const x0 = 352, y0 = 58, y1 = 102;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(x0, y0, W - x0, y1 - y0); ctx.clip('evenodd'); _hud.apply(this, arguments); ctx.restore();
    const gr = ctx.createLinearGradient(0, 0, 0, 138); gr.addColorStop(0, 'rgba(8,4,12,.95)'); gr.addColorStop(0.75, 'rgba(8,4,12,.6)'); gr.addColorStop(1, 'rgba(8,4,12,0)');
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, W - x0, y1 - y0); ctx.clip(); ctx.fillStyle = gr; ctx.fillRect(x0, y0, W - x0, y1 - y0);
    hudText(`{skull} Boss · Stufe ${B.lvl}`, W - 14, 74, '800 12px system-ui, sans-serif', '#7dffa0', 'right');
    const e = qmMag(), ph = e ? e.ph : 2;
    for (let i = 1; i <= 2; i++) { const x = W - 14 - (2 - i) * 22 - 7, y = 90, cur = i === ph, done = i < ph || B.won; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.rect(-6.5, -6.5, 13, 13); ctx.fillStyle = done ? '#9be070' : cur ? '#7dffa0' : '#1a3a22'; ctx.fill(); ctx.lineWidth = cur ? 2.4 : 1.4; ctx.strokeStyle = cur ? `rgba(220,255,230,${0.6 + Math.sin(time * 6) * 0.4})` : '#4aaa6a'; ctx.stroke(); ctx.restore(); }
    hudText('Phase', W - 14 - 50, 94, '800 10px system-ui, sans-serif', '#d6f0dc', 'right');
    ctx.restore();
    if (B.high > 0 && state === 'play') { ctx.save(); ctx.globalAlpha = 0.7 + Math.sin(time * 6) * 0.25; drawRich(ctx, `~ benebelt ${Math.ceil(B.high)} s ~`, W / 2, R.y + R.h - 14, '900 13px system-ui, sans-serif', qmPsy(Math.floor(time * 4)), 'center'); ctx.restore(); }
    else if (B.haze > 0.15 && state === 'play') { const w = 110, x = W / 2 - w / 2, y = R.y + R.h - 22; ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.55)'; rr(ctx, x - 2, y - 2, w + 4, 9, 4); ctx.fill(); ctx.fillStyle = '#9dffb4'; rr(ctx, x, y, w * clamp(B.haze, 0, 1), 5, 2.5); ctx.fill(); drawRich(ctx, 'Qualm', W / 2, y - 8, '800 10px system-ui, sans-serif', '#c8ffd4', 'center'); ctx.restore(); }
    if (B.wish && state === 'play') { // Wunsch-Banner
      const W_ = B.wish, k = clamp(W_.t / 0.25, 0, 1), y = R.y + 120;
      ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, y); ctx.scale(0.8 + k * 0.2, 0.8 + k * 0.2);
      ctx.beginPath(); ctx.moveTo(-150, -20); ctx.lineTo(150, -20); ctx.lineTo(138, 0); ctx.lineTo(150, 20); ctx.lineTo(-150, 20); ctx.lineTo(-138, 0); ctx.closePath(); ctx.lineWidth = 2.4; fs(ctx, lgrad(ctx, '#3a1a4a', '#160a20', -20, 20), '#7dffa0');
      drawRich(ctx, '{star} ' + W_.txt + ' {star}', 0, 1, '900 16px system-ui, sans-serif', '#f4e8ff', 'center'); ctx.restore();
    }
    if (B.cut) qmDrawBubbles(B);
    if (state === 'qmintro' && B.intro) qmIntroHUD(B);
  };
  const _dp = drawPlayer;
  drawPlayer = function () {
    const B = qmB(); if (!B || !B.cut) return _dp.apply(this, arguments);
    const C = B.cut; if (C.hide) return;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(C.rot || 0); ctx.scale(C.sx || 1, C.sy || 1); ctx.translate(-p.x, -p.y); _dp.apply(this, arguments); ctx.restore();
    if (C.stars) for (let i = 0; i < 3; i++) { const a = time * 5 + i * TAU / 3; ctx.save(); ctx.translate(p.x + Math.cos(a) * 14, p.y - 34 + Math.sin(a) * 4); ctx.fillStyle = '#9dffb4'; qmLeaf(ctx, 0, 0, 0.5, a, '#9dffb4'); ctx.restore(); }
  };
}

/* ================= Niederlage: Magnus raucht – und du wirst in die Bong gezogen ================= */
{
  const _pd = playerDied;
  playerDied = function () {
    const B = qmB(); if (!B) return _pd.apply(this, arguments);
    const e = qmMag();
    state = 'qmlose'; joy = null; hazards = []; ebullets = []; B.rings = []; B.zug = null; B.suck = 0; B.wish = null;
    B.cut = { t: 0, ph: 0, rot: Math.PI / 2, stars: true, said: {}, bub: [], high: 0 }; B.haze = 0; B.high = 0; B.hitFx = 0;
    for (const o of enemies) if (o !== e) { o.hp = 0; } enemies = enemies.filter(o => o === e);
    if (e) { e.state = 'cut'; e.boss = false; e.alpha = 1; e.hopS = 1; e.vuln = 0; e.visor = 0; } else B.cut.t = 99;
    p.hp = 0;
  };
}
function qmSayC(C, k, who, txt, dur, kind) { if (C.said[k]) return; C.said[k] = 1; C.bub.push({ who, txt, dur, t: 0, kind: kind || 'talk' }); }
function qmSpeaker(who) {
  const e = enemies.find(o => o.type === 'qmag'), bo = qmBong();
  if (who === 'p') return { x: p.x, y: p.y - 46 };
  if (who === 'mag' && e) return { x: e.x + (e.face || 1) * 6, y: qmFeetY(e) - 150 };
  return { x: bo.x, y: bo.y - 150 };
}
function qmDrawBubbles(B) {
  const C = B.cut; if (!C) return;
  if (C.flash > 0) { ctx.save(); ctx.globalAlpha = clamp(C.flash / 0.35, 0, 1); ctx.fillStyle = '#d8ffe4'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const b of C.bub) {
    const P = qmSpeaker(b.who), a = Math.min(1, b.t / 0.15, (b.dur - b.t) / 0.3); if (a <= 0) continue;
    const pop = b.t < 0.18 ? 0.7 + b.t / 0.18 * 0.3 : 1;
    if (b.kind === 'sfx') { ctx.globalAlpha = a; ctx.save(); ctx.translate(clamp(P.x, 90, W - 90), Math.max(R.y + 40, P.y) - b.t * 10); ctx.scale(pop, pop); ctx.rotate(Math.sin(b.t * 9) * 0.05);
      ctx.font = '900 24px system-ui, sans-serif'; ctx.lineWidth = 6; ctx.strokeStyle = '#0a1a10'; ctx.strokeText(b.txt, 0, 0); ctx.fillStyle = b.col || '#9dffb4'; ctx.fillText(b.txt, 0, 0); ctx.restore(); continue; }
    const col = b.who === 'mag' ? '#e6ffec' : '#ffffff';
    ctx.font = '800 14px system-ui, sans-serif';
    const tw = ctx.measureText(b.txt.replace(/\{\w+\}/g, '')).width, bw = tw + 22, bh = 28;
    const tipX = P.x, tipY = Math.max(R.y + 34 + bh, P.y), bx = clamp(P.x - bw / 2, 8, W - 8 - bw), by = tipY - 10 - bh;
    ctx.globalAlpha = a; ctx.save(); ctx.translate(tipX, tipY); ctx.scale(pop, pop); ctx.translate(-tipX, -tipY);
    ctx.beginPath(); ctx.moveTo(clamp(tipX - 7, bx + 10, bx + bw - 24), by + bh - 1); ctx.lineTo(tipX, tipY); ctx.lineTo(clamp(tipX + 7, bx + 24, bx + bw - 10), by + bh - 1); ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = '#0a1a10'; ctx.lineWidth = 2; ctx.stroke();
    rr(ctx, bx, by, bw, bh, 10); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(clamp(tipX - 6, bx + 11, bx + bw - 23), by + bh - 1.5); ctx.lineTo(clamp(tipX + 6, bx + 23, bx + bw - 11), by + bh - 1.5); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke();
    drawRich(ctx, b.txt, bx + bw / 2, by + bh / 2 + 1, '800 14px system-ui, sans-serif', '#10241a', 'center', false);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  if (C.t > 1.2 && !B.ended) { ctx.globalAlpha = 0.55 + Math.sin(time * 3) * 0.2; ctx.font = '700 12px system-ui, sans-serif'; ctx.fillStyle = '#d6f0dc'; ctx.fillText('Tippen zum Überspringen', W / 2, R.y + R.h - 16); }
  ctx.restore();
}
cv.addEventListener('pointerdown', () => { const B = qmB(); if (state === 'qmlose' && B && B.cut && B.cut.t > 1.2) qmLoseEnd(); });
function qmCutTick(dt) {
  const B = qmB(), C = B.cut; if (!C) return;
  C.t += dt; updateParts(dt); if (typeof updateAmbient === 'function') updateAmbient(dt);
  for (const b of C.bub) b.t += dt; C.bub = C.bub.filter(b => b.t < b.dur);
  if (C.flash > 0) C.flash -= dt;
  for (let i = B.clouds.length - 1; i >= 0; i--) { const c = B.clouds[i]; c.t += dt; if (c.t > c.life) B.clouds.splice(i, 1); }
  const e = qmMag(), bo = qmBong(), bowl = qmBowl(), say = (k, who, txt, dur, kind) => qmSayC(C, k, who, txt, dur, kind);
  if (!e || C.t > 40) { qmLoseEnd(); return; }
  e.anim = (e.anim || 0) + dt; e.flash = 0;
  const spot = { x: bo.x + 36, y: bo.y - 15 - e.r * 0.8 };
  if (C.ph === 0) { // Zwerg liegt benommen, Magnus schlendert zur Bong
    say('a', 'p', 'Uff… alles dreht sich…', 2.4);
    const dx = spot.x - e.x, dy = spot.y - e.y, dd = Math.hypot(dx, dy);
    if (dd > 4) { const sp = Math.min(dd, 150 * dt); e.x += dx / dd * sp; e.y += dy / dd * sp; e.pose = 'walk'; e.face = dx >= 0 ? 1 : -1; }
    else { e.x = spot.x; e.y = spot.y; e.face = -1; e.pose = 'idle'; }
    if (C.t > 0.8) say('b', 'mag', e.ph === 2 ? 'Zeit für ’nen Feierabend-Zug…' : 'Zeit für ’nen Zug…', 2.4);
    if (C.t > 3.0 && dd <= 4) { C.ph = 1; C.t1 = C.t; }
  } else if (C.ph === 1) { // Feuerzeug an die Bong – es blubbert
    const lt = C.t - C.t1; e.pose = 'zug'; e.face = -1;
    B.glow = Math.min(1, lt / 0.8); B.bub = Math.min(1, 0.3 + lt * 0.4);
    if (lt > 0.3 && Math.random() < dt * 20) parts.push({ x: bowl.x + rand(-3, 3), y: bowl.y - 6, vx: rand(-10, 10), vy: rand(-60, -30), life: 0.35, max: 0.35, col: pick(['#ffb02a', '#ff6a2a', '#ffe08a']), size: rand(2, 4) });
    if (lt > 0.5) say('c', 'bong', 'BLUBB… BLUBB…', 1.8, 'sfx');
    if (lt > 2.2) { C.ph = 2; C.t2 = C.t; C.px = p.x; C.py = p.y; C.stars = false; }
  } else if (C.ph === 2) { // tiefer Zug: der Sog packt den Zwerg
    const lt = C.t - C.t2; e.pose = 'zug'; B.glow = 1; B.bub = 1; shake = Math.max(shake, 2 + lt); C.high = Math.min(0.35, lt * 0.12);
    if (lt < 2.6) { // über den Boden gezerrt, krallt sich fest
      const k = Math.pow(clamp(lt / 2.6, 0, 1), 2.2), tx = bowl.x - 26, ty = bowl.y + 40;
      p.x = C.px + (tx - C.px) * k + Math.sin(lt * 34) * 2; p.y = C.py + (ty - C.py) * k;
      C.rot = Math.atan2(bowl.y - p.y, bowl.x - p.x) + Math.PI / 2 + Math.sin(lt * 20) * 0.15; C.sy = 1 + k * 0.5; C.sx = 1 / Math.sqrt(C.sy);
      if (Math.random() < dt * 40) { const a = rand(0, TAU), r = rand(60, 200); parts.push({ x: bowl.x + Math.cos(a) * r, y: bowl.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 2.2, vy: -Math.sin(a) * r * 2.2, life: 0.45, max: 0.45, col: pick(['rgba(160,255,190,.75)', 'rgba(255,170,240,.65)', 'rgba(255,255,255,.6)']), size: rand(2, 5) }); }
      if (lt > 0.3) say('d', 'p', 'NEEEIN! Nicht in die Bong!', 2.4);
      if (lt > 0.6) say('e', 'bong', '*SCHLUUURF*', 2.0, 'sfx');
    } else if (lt < 3.4) { // in den Kopf gesogen: Streckung, Schrumpfen
      const k = clamp((lt - 2.6) / 0.8, 0, 1); p.x = bowl.x - (1 - k) * 26; p.y = bowl.y + (1 - k) * 40 - 4;
      C.sy = 1.5 + k * 1.6; C.sx = Math.max(0.05, (1 - k) * 0.8); C.rot = Math.atan2(bowl.y - p.y, bowl.x - p.x + 0.01) + Math.PI / 2;
      if (k >= 1 && !C.hide) { C.hide = true; C.inBong = true; C.flash = 0.35; shake = 16; sfx('boom'); say('f', 'bong', '*PLOPP!*', 1.4, 'sfx'); }
    } else { C.ph = 3; C.t3 = C.t; C.hide = true; C.inBong = true; B.inBongT = 0; }
  } else if (C.ph === 3) { // Zwerg wirbelt im Bongwasser, Magnus atmet bunt aus
    const lt = C.t - C.t3; B.bub = 1; B.glow = Math.max(0, 1 - lt); if (lt < 1.2) C.high = Math.max(0.2, 0.35 - lt * 0.12);
    if (lt < 1.2) { e.pose = 'zug'; if (lt > 0.4) say('g', 'p', 'blubb… blubb…', 1.6); }
    else { e.pose = 'cast'; e.face = 1; C.high = Math.min(1, (lt - 1.2) / 0.8);
      if (!C.exhale) { C.exhale = 1; const M = qmMouthPos(e); for (let i = 0; i < 9; i++) qmCloud(M.x + 30 + i * 22 + rand(-10, 10), M.y + 40 + rand(-30, 60) + i * 26, rand(40, 64), 6); sfx('magic');
        for (let i = 0; i < 30; i++) parts.push({ x: M.x + 10, y: M.y, vx: rand(40, 260), vy: rand(-60, 160), life: 1.4, max: 1.4, col: pick(['rgba(160,255,190,.7)', 'rgba(255,150,240,.6)', 'rgba(140,200,255,.6)', 'rgba(255,230,120,.6)']), size: rand(6, 14) }); }
      say('h', 'mag', 'Aaaah… Bong-jour!', 2.6);
      if (lt > 3.6) say('i', 'mag', 'Dein Wunsch… war wohl zu viel Qualm.', 2.6); }
    if (lt > 6.8) qmLoseEnd();
  }
}
function qmLoseEnd() {
  const B = qmB(); if (!B || B.ended) return; B.ended = true;
  const S = qmState(); S.losses++; S.bong = (S.bong || 0) + 1; persist();
  state = 'dead'; if (B.cut) B.cut.high = 0; B.haze = 0; B.high = 0; B.hitFx = 0; qmFilter(0);
  const html = `<div class="reward">{skull} Magnus hat dich durch die Bong gezogen!</div>
    <div class="center bxLoseArt"><canvas class="qmCv" width="220" height="170" data-qm="bong"></canvas></div>
    <div class="center small">Du treibst blubbernd im Bongwasser. Magnus winkt durchs Glas: „Gleich nochmal?“</div>
    <div class="row"><span class="grow">In die Bong gezogen</span><b>${S.bong}×</b></div>
    <div class="center small" style="margin-top:.3rem;color:#7dffa0">Tipp: ${pick(['Zieht Magnus an der Bong: draufhauen! Genug Schaden und er verschluckt sich – dann nimmt er ×1,6 Schaden.', 'Rauchwolken meiden – drin wirst du langsam und benebelt.', 'Rote Linie = Iai-Sprint. Zur Seite ausweichen!', 'Papierflieger verfolgen dich nur kurz – lauf eine Kurve.', 'Wunsch 3 „Nur ein Zug…“: lauf vom Sog weg, sonst landest du im Glas!', 'Erst die Kreide-Piraten wegräumen, dann Magnus.'])}</div>`;
  showPanel('{skull} Niederlage', html, [
    { label: '↻ Nochmal!', cls: 'gold', fn: () => { endRun(false); qmStart(); } },
    { label: '{camp} Zum Lager', cls: 'red', fn: () => { endRun(false); showResult(false); } },
  ]);
  qmPaintAll($('panelBody'));
}

/* ================= Ergebnis & Belohnung ================= */
{
  const _er = endRun;
  endRun = function (win) {
    const B = qmB(); qmFiltS = 'x'; if (!B) { const r = _er.apply(this, arguments); qmFilter(0); return r; }
    const had = save.cleared[run.ch], un = save.unlocked;
    save.cleared[run.ch] = true;
    _er.apply(this, arguments);
    if (had) save.cleared[run.ch] = had; else delete save.cleared[run.ch];
    save.unlocked = un;
    if (win && B.won) {
      const S = qmState(), first = !S.dayWin, rw = bxReward(B.lvl, first);
      S.wins++; S.dayWin = true; const tm = Math.round(B.time || roomTime); if (!S.best || tm < S.best) S.best = tm;
      save.gold += rw.gold; save.gems += rw.gems; save.runes += rw.runes; save.parts += rw.parts; save.slotCoins = (save.slotCoins || 0) + rw.coins; if (rw.chest >= 0) save.pending.push(rw.chest);
      const got = [];
      for (const M of QM_TRACK) if (S.wins >= M.n && !S.got.includes(M.id)) {
        S.got.push(M.id);
        if (M.k === 'weapon') addToInv({ uid: save.nextUid++, type: M.id, rar: 4, lvl: 1 });
        else if (M.k === 'pet') { if (typeof petGive === 'function') petGive(M.id); }
        else if (!save.cosm.includes(M.id)) save.cosm.push(M.id);
        got.push(M);
      }
      lastReward.qm = { rw, got, first, time: tm, lvl: B.lvl };
    }
    persist();
    B.haze = B.high = B.hitFx = 0; qmFilter(0);
  };
  const _sr = showResult;
  showResult = function (win) {
    _sr.apply(this, arguments);
    const B = qmB(); if (!B) return;
    const head = $('panelBody').querySelector('.reward'), X = lastReward.qm;
    $('panelTitle').textContent = win ? 'Magnus besiegt!' : 'Ergebnis';
    if (head) head.innerHTML = win ? `{trophy} Magnus Qualmus ist verpufft! <span style="color:#7dffa0">Stufe ${B.lvl}</span>` : 'Magnus nicht besiegt';
    if (win && X) {
      const box = document.createElement('div'); box.className = 'dbReward bxRw qmRw';
      box.innerHTML = `<div class="sec">{crown} Boss-Beute${X.first ? '' : ' <span class="small">(heute schon besiegt – kleinere Beute)</span>'}</div>
        ${X.got.length ? `<div class="bxGot">${X.got.map(M => `<div class="bxGotI">${bxRewardArt(M, 70)}<b>${M.name}</b><span class="small">${M.k === 'weapon' ? 'Mythische Waffe' : M.k === 'pet' ? 'Begleiter' : (typeof ksSlotOf === 'function' && ksSlotOf(M.id)) ? 'Aura' : 'Kosmetik-Skin'}</span></div>`).join('')}</div>` : ''}
        ${X.rw.chest >= 0 ? `<div class="dbRw">${chestCanvas(X.rw.chest, 74, 58)}<span><b>${CHESTS[X.rw.chest].name}</b><br><span class="small">wartet bei den Truhen</span></span></div>` : ''}
        <div class="dbRw"><span class="pill">{gold} +${fmt(X.rw.gold)}</span><span class="pill">{gem} +${X.rw.gems}</span><span class="pill">{rune} +${X.rw.runes}</span><span class="pill">{parts} +${X.rw.parts}</span>${X.rw.coins ? `<span class="pill">{lcoin} +${X.rw.coins}</span>` : ''}</div>
        <div class="small center">Zeit: ${X.time} s · Nächstes Mal qualmt Magnus eine Stufe stärker.</div>`;
      $('panelBody').prepend(box); if (typeof fixIcons === 'function') fixIcons(box); else box.innerHTML = rich(box.innerHTML); paintCanvases(box); qmPaintAll(box);
      if (typeof petPaint === 'function') petPaint(box);
      { qmPaintCv(box); let n = 0; const iv = setInterval(() => { if (++n > 60 || !box.isConnected) { clearInterval(iv); return; } qmPaintCv(box); }, 90); }
    }
  };
}

/* ================= Waffen: Papierschwert & Blubber-Bong ================= */
{
  const Sp = WTYPES.spear, Fs = WTYPES.firestaff;
  WTYPES.papierschwert = Object.assign({}, Sp, { name: 'Papierschwert', ic: '{w_papierschwert}', base: 'spear', tint: '#f4f4ee', slot: true, paper: true, atk: 1.8, aspd: 0.66, spd: 660, crit: 0.12,
    desc: 'Magnus’ Origami-Klinge: durchbohrt alles in einer Linie, Papierschnitte lassen bluten' });
  WTYPES.blubberbong = Object.assign({}, Fs, { name: 'Blubber-Bong', ic: '{w_blubberbong}', base: 'firestaff', tint: '#7dffa0', col: '#7dffa0', slot: true, blub: true, elem: undefined, atk: 1.05, aspd: 0.95, spd: 400,
    aoe: { r: 62, mul: 0.6 }, desc: 'Schießt Qualm-Blasen: platzen mit Rauchwolke, Gegner werden langsam & benebelt' });
  delete WTYPES.blubberbong.elem;
  LEGEND_NAMES.papierschwert = MYTHIC_NAMES.papierschwert = 'Papierschwert';
  LEGEND_NAMES.blubberbong = MYTHIC_NAMES.blubberbong = 'Blubber-Bong';
  if (typeof W_HEAD !== 'undefined') { W_HEAD.papierschwert = W_HEAD.spear; W_HEAD.blubberbong = W_HEAD.firestaff; }
  WF.papierschwert = g => {
    g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ffffff'), -16, -16, 32, 32); g.restore();
    g.save(); g.rotate(-Math.PI / 4); g.translate(-8, 0); g.scale(0.46, 0.46); qmSword(g, 58, false, 0); g.restore();
  };
  WF.blubberbong = g => {
    g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#7dffa0'), -18, -18, 36, 36); g.restore();
    qmDrawBong(g, 0, 18, 0.24, { t: typeof time !== 'undefined' ? time : 0, glow: 0.7, bub: 0.6 });
  };
  const _ds = drawShot;
  drawShot = function (s) {
    const wt = WTYPES[s.kind];
    if (wt && wt.paper && !s.shard) { const va = Math.atan2(s.vy, s.vx); ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(va); ctx.globalAlpha = 0.3; ctx.fillStyle = '#fff'; ctx.fillRect(-46, -1.5, 30, 3); ctx.globalAlpha = 1; ctx.translate(-14, 0); ctx.scale(0.5, 0.5); qmSword(ctx, 58, false, time); ctx.restore(); return; }
    if (wt && wt.blub) { const r = (s.r || 9) * 1.15;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45; ctx.drawImage(glowSpr('#7dffa0'), s.x - r * 2.4, s.y - r * 2.4, r * 4.8, r * 4.8); ctx.restore();
      for (let k = 3; k >= 1; k--) { ctx.globalAlpha = 0.16 * (4 - k); ctx.fillStyle = '#cfe9d4'; ctx.beginPath(); ctx.arc(s.x - s.vx * 0.016 * k, s.y - s.vy * 0.016 * k, r * (0.9 - k * 0.12), 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(150,240,200,.3)'; circ(ctx, s.x, s.y, r); ctx.strokeStyle = 'rgba(230,255,240,.9)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, TAU); ctx.stroke();
      ctx.strokeStyle = qmPsy(Math.floor(time * 5)); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(s.x, s.y, r - 2.5, 3.5, 5.3); ctx.stroke(); ctx.fillStyle = '#fff'; circ(ctx, s.x - r * 0.35, s.y - r * 0.38, r * 0.22);
      return; }
    return _ds.apply(this, arguments);
  };
  const _he = hitEnemy;
  hitEnemy = function (e, s) {
    const ex = e.x, ey = e.y; const r = _he.apply(this, arguments);
    const wt = s && WTYPES[s.kind];
    if (wt && wt.paper) { e.qmCut = 2.4; e.qmCutDps = Math.max(e.qmCutDps || 0, p.atk * 0.3 * (typeof cheats === 'function' ? cheats().dmgMul || 1 : 1)); if (Math.random() < 0.35) addText(ex + rand(-12, 12), ey - 26, 'Papierschnitt!', '#ffffff', false); }
    if (wt && wt.blub) { e.slow = Math.max(e.slow || 0, 1.6); qmFloorPuff(ex, ey); }
    return r;
  };
  const _u2 = update;
  update = function (dt) {
    _u2.apply(this, arguments);
    if (state !== 'play') return;
    for (const e of enemies) if (e.qmCut > 0 && e.hp > 0) { e.qmCut -= dt; damageEnemy(e, e.qmCutDps * dt, false, true); if (Math.random() < dt * 5) parts.push({ x: e.x + rand(-8, 8), y: e.y + rand(-10, 4), vx: rand(-20, 20), vy: rand(-30, 0), life: 0.4, max: 0.4, col: Math.random() < 0.5 ? '#ffffff' : '#e8304a', size: 2.4 }); }
    for (let i = qmPuffs.length - 1; i >= 0; i--) { const f = qmPuffs[i]; f.t += dt; if (f.t > f.life) qmPuffs.splice(i, 1); }
  };
}
const qmPuffs = [];
function qmFloorPuff(x, y) { if (qmPuffs.length > 18) qmPuffs.shift(); qmPuffs.push({ x, y, t: 0, life: 1.4, seed: Math.random() * 9 }); }
{
  const _dlf = drawLiveFloor;
  drawLiveFloor = function () {
    _dlf.apply(this, arguments);
    for (const f of qmPuffs) { const k = f.t / f.life; ctx.save(); ctx.globalAlpha = 0.45 * (1 - k); for (let i = 0; i < 4; i++) { ctx.fillStyle = QM_SMOKE[i]; ctx.beginPath(); ctx.arc(f.x + Math.cos(i * 1.6 + f.seed) * 12 * (0.5 + k), f.y + Math.sin(i * 1.6 + f.seed) * 7 - k * 14, 8 + k * 10, 0, TAU); ctx.fill(); } ctx.restore(); }
  };
}

/* ================= Kosmetik: Papier-Rüstung & Qualm-Aura ================= */
/* Qualm-Aura: weicher Bodennebel um die Füße, ein paar dünne Regenbogen-Fäden – bleibt unterhalb vom Gesicht */
const qmPuffC = {};
function qmPuffSpr(col) {
  if (qmPuffC[col]) return qmPuffC[col];
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, col); gr.addColorStop(0.55, col + 'aa'); gr.addColorStop(1, col + '00'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return (qmPuffC[col] = c);
}
function qmAuraRing(g, t, front) {
  const A = g.globalAlpha;
  if (!front) {
    // Regenbogen-Schimmer am Boden
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = A * 0.32; g.drawImage(glowSpr(QM_PSY[Math.floor(t * 1.2) % 6]), -22, 6, 44, 18); g.restore();
    // dünne Rauchfäden, die hinter dem Körper aufsteigen
    g.save(); g.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const ph = (t * 0.32 + i / 3) % 1, x0 = (i - 1) * 9; g.globalAlpha = A * 0.45 * Math.sin(ph * Math.PI); g.strokeStyle = QM_PSY[(i * 2 + Math.floor(t * 0.8)) % 6]; g.lineWidth = 1.6 - ph;
      g.beginPath(); for (let k = 0; k <= 8; k++) { const q = k / 8, y = 14 - q * (10 + ph * 16); g.lineTo(x0 + Math.sin(t * 2.2 + i * 2 + q * 5) * (2 + q * 3), y); } g.stroke(); }
    g.restore();
  }
  // Nebelring: 10 weiche Wolken kreisen um die Füße (hintere Hälfte hinten, vordere vorne)
  for (let i = 0; i < 10; i++) {
    const a = t * 0.55 + i * TAU / 10, sn = Math.sin(a); if ((sn > 0) !== front) continue;
    const r = 7 + ((i * 7) % 4) + Math.sin(t * 1.7 + i) * 1.5, x = Math.cos(a) * 17, y = 15 + sn * 4.5 - Math.abs(Math.sin(t * 1.1 + i * 1.3)) * 2;
    g.globalAlpha = A * (front ? 0.42 : 0.55); g.drawImage(qmPuffSpr(QM_SMOKE[i % 4]), x - r, y - r * 0.7, r * 2, r * 1.4);
  }
  if (front && (typeof GFX === 'undefined' || GFX.particles !== 0)) for (let i = 0; i < 2; i++) { const ph = (t * 0.5 + i / 2) % 1; g.globalAlpha = A * Math.sin(ph * Math.PI) * 0.7; qmLeaf(g, Math.sin(i * 2.1 + t) * 18, 15 - ph * 14, 0.3, Math.sin(t * 2 + i), QM_PSY[(i * 3 + Math.floor(t)) % 6]); }
  g.globalAlpha = A;
}
Object.assign(COSM, {
  papierruestung: { m: 'loki', boss: 'magnus', rar: 4, name: 'Papier-Rüstung', desc: 'Magnus’ Origami-Panzer: Papierschuppen, Hörner, Bandana & Papierschwert',
    back(g, t) {
      g.save(); g.translate(-2, 2); g.rotate(-2.2); g.scale(0.36, 0.36); qmSword(g, 58, false, t); g.restore();
      g.fillStyle = '#16141a'; for (const s of [0, 1]) { g.beginPath(); g.moveTo(-6, -27); g.lineTo(-15 - s * 3, -19 + s * 5 + Math.sin(t * 4 + s) * 1.5); g.lineTo(-11 - s * 2, -17 + s * 6); g.closePath(); g.fill(); }
    },
    front(g, t) {
      // Papierschuppen-Schärpe quer über die Brust
      const sc = (x, y, w, h, r) => { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.lineWidth = 0.6; fs(g, '#fbfbf6', 'rgba(50,50,50,.75)'); g.restore(); };
      for (let i = 0; i < 6; i++) { const k = i / 5; sc(-9 + k * 17, 0.5 + k * 7, 4.2, 3.2, 0.5); }
      sc(-11, 1, 5, 5, -0.3); sc(11, 1, 5, 5, 0.3);
      // rote Schärpe + Papier-Schöße
      g.fillStyle = '#8a1a24'; g.strokeStyle = OL; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-10, 8.6); g.lineTo(10, 8); g.lineTo(10, 11); g.lineTo(-10, 11.6); g.closePath(); g.fill(); g.stroke();
      for (const [x, rot] of [[-6, 0.12], [5.5, -0.1]]) { g.save(); g.translate(x, 11.2); g.rotate(rot + Math.sin(t * 3 + x) * 0.04); g.beginPath(); g.moveTo(-4, 0); g.lineTo(4, 0); g.lineTo(3, 6); g.lineTo(0, 8); g.lineTo(-3.6, 5); g.closePath(); g.lineWidth = 0.8; fs(g, '#f6f6f2', OL); g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 0.5; ln(g, 0, 0, 0, 8); g.restore(); }
      // Paisley-Bandana
      g.beginPath(); g.moveTo(-12, -28); g.quadraticCurveTo(0, -33, 12, -28); g.lineTo(12, -25); g.quadraticCurveTo(0, -29.5, -12, -25); g.closePath(); g.lineWidth = 0.9; fs(g, '#16141a', OL);
      g.fillStyle = 'rgba(240,240,240,.9)'; for (const x of [-8, -3.5, 1, 5.5, 9.5]) { g.beginPath(); g.ellipse(x, -28.2 + Math.abs(x) * 0.08, 0.9, 0.55, 0.4, 0, TAU); g.fill(); }
      // Origami-Hörner
      for (const sd of [-1, 1]) { g.save(); g.translate(sd * 9, -30); g.scale(sd, 1); g.beginPath(); g.moveTo(-1.5, 2); g.lineTo(12, -9); g.lineTo(2, -3.4); g.closePath(); g.lineWidth = 0.9; fs(g, '#fbfbf8', OL); g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.moveTo(-1.5, 2); g.lineTo(12, -9); g.lineTo(1.4, 0); g.closePath(); g.fill(); g.restore(); }
    } },
  qmaura: { m: 'loki', boss: 'magnus', rar: 4, name: 'Qualm-Aura', desc: 'Grüner Qualm wabert um deine Füße – mit Regenbogen-Schimmer',
    back(g, t) { qmAuraRing(g, t, false); },
    front(g, t) { qmAuraRing(g, t, true); } },
});
KS_SLOT.qmaura = 'aura';
{ const _ks = ksSource; ksSource = function (id) { const C = COSM[id]; if (C && C.boss === 'magnus') return '{skull} Belohnung vom Magnus-Boss'; return _ks.apply(this, arguments); }; }
{
  const _rw = renderWardrobe;
  renderWardrobe = function () {
    _rw.apply(this, arguments);
    document.querySelectorAll('#pageBody .cosCard canvas[data-c]').forEach(cv_ => {
      const C = COSM[cv_.dataset.c]; if (!C || C.boss !== 'magnus') return;
      const tag = cv_.parentElement.querySelector('.slotDq'); if (!tag) return;
      const M = QM_TRACK.find(x => x.id === cv_.dataset.c);
      tag.innerHTML = rich(`{skull} Boss-Belohnung: Magnus${M ? ` (${M.n}. Sieg)` : ''}`); tag.onclick = () => { save.bxSel = 'magnus'; setTab('boss'); };
    });
  };
}
/* ================= Begleiter: Mini-Dschinn ================= */
function petDschinn(g, t, f) { g.save(); g.translate(0, -16 + Math.sin(t * 2.6) * 3); g.scale(f * 0.27, 0.27); drawMagnusFig(g, { t, pose: Math.sin(t * 0.7) > 0.6 ? 'flex' : 'idle', ph: 2, tail: 1 }); g.restore(); }
PETS.minidschinn = { name: 'Mini-Dschinn', rar: 4, fly: true, cs: 2.0, desc: 'Ein Taschen-Magnus aus Rauch. Gewährt keine Wünsche – aber gute Laune.', boss: 5, bossBy: 'magnus', draw: petDschinn };
PETS.minidschinn.menuSc = 0.6;
if (!PET_ORDER.includes('minidschinn')) PET_ORDER.push('minidschinn');
{ const _pc = petCard; petCard = function (id) { let h = _pc.apply(this, arguments); const P = PETS[id]; if (P && P.bossBy === 'magnus') h = h.replace('Boss-Belohnung: Max', 'Boss-Belohnung: Magnus').replace('data-petboss="1"', 'data-petboss="1" data-qmsel="1"'); return h; }; }
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-qmsel]'); if (b) save.bxSel = 'magnus'; }, true);

/* ================= Boss-Tab: Auswahl Max / Magnus ================= */
function qmPaintCv(root) {
  if (typeof gmPaintCosm === 'function') gmPaintCosm(root);
  if (typeof ksSlotOf !== 'function') return;
  (root || document).querySelectorAll('canvas.cosv').forEach(c => {
    if (typeof cvVisible === 'function') { if (c._vis !== undefined && !cvVisible(c)) return; cvVisible(c); } // 7.4.6: nur Sichtbares malen
    const id = c.dataset.c; if (!id || !ksSlotOf(id)) return;
    const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); const eq = equippedItem();
    KS_FORCE = id; try { drawDwarf(g, c.width / 2, c.height * 0.7, 1, c.width / 62, outfitObj(), { t: time, weapon: eq.type, metal: RARITY[eq.rar].metal }); } catch (e) { } KS_FORCE = undefined;
  });
}
function qmPaintAll(root) {
  (root || document).querySelectorAll('canvas.qmCv').forEach(c => {
    if (typeof cvVisible === 'function') { if (c._vis !== undefined && !cvVisible(c)) return; cvVisible(c); } // 7.4.6: nur Sichtbares malen
    const g = c.getContext('2d'), k = c.dataset.qm, W_ = c.width, H_ = c.height, t = time;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W_, H_); g.lineJoin = 'round'; g.lineCap = 'round';
    if (k === 'p1' || k === 'p2') {
      const P2 = k === 'p2', gl = g.createRadialGradient(W_ / 2, H_ * 0.55, 10, W_ / 2, H_ * 0.55, W_ * 0.6); gl.addColorStop(0, P2 ? 'rgba(125,255,160,.42)' : 'rgba(255,255,255,.22)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.fillRect(0, 0, W_, H_);
      if (P2) { g.save(); g.globalAlpha = 0.35; for (let i = 0; i < 3; i++) qmSpiral(g, W_ * (0.18 + i * 0.32), H_ * (0.22 + (i % 2) * 0.5), W_ * 0.12, QM_PSY[(i + Math.floor(t)) % 6], t * (i % 2 ? 1 : -1), 2); g.restore(); }
      const sc = H_ / (P2 ? 200 : 178); g.save(); g.translate(W_ / 2, H_ - (P2 ? 30 : 12) * sc); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, P2 ? 24 * sc : 0, 40 * sc, 9 * sc, 0, 0, TAU); g.fill(); g.scale(sc, sc);
      const cyc = (t % 6) / 6, pose = P2 ? (cyc < 0.5 ? 'cast' : 'flex') : (cyc < 0.55 ? 'idle' : cyc < 0.8 ? 'aim' : 'throw');
      drawMagnusFig(g, { t, pose, pk: (t * 2) % 1, ph: P2 ? 2 : 1, tail: 1, joint: !P2, visor: !P2 && pose === 'aim' }); g.restore();
      if (!P2) { g.save(); g.globalAlpha = 0.5; g.fillStyle = '#cfe9d4'; for (let i = 0; i < 4; i++) { const ph = (t * 0.5 + i / 4) % 1; g.beginPath(); g.arc(W_ * 0.62 + ph * 14, H_ * 0.28 - ph * H_ * 0.2, 2 + ph * 5, 0, TAU); g.fill(); } g.restore(); }
    } else if (k === 'bong') {
      const bg = g.createLinearGradient(0, 0, 0, H_); bg.addColorStop(0, '#1c1226'); bg.addColorStop(1, '#0a0610'); g.fillStyle = bg; g.fillRect(0, 0, W_, H_);
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3; g.drawImage(glowSpr('#7dffa0'), W_ / 2 - 90, H_ - 150, 180, 150); g.restore();
      qmDrawBong(g, W_ / 2, H_ - 8, 1.02, { t, glow: 0.4 + Math.sin(t * 2) * 0.2, bub: 0.7, smoke: 0.4, inside: (gg, wl) => { gg.save(); gg.translate(Math.sin(t * 1.8) * 9, wl + 16 + Math.sin(t * 2.6) * 3); gg.rotate(t * 1.6); gg.scale(0.4, 0.4); try { drawDwarf(gg, 0, 0, 1, 1, outfitObj(), { t, weapon: null }); } catch (er) { } gg.restore();
        gg.save(); gg.translate(Math.sin(t * 1.8) * 9, wl + 8 + Math.sin(t * 2.6) * 3); qmSpiral(gg, -3, 0, 2.4, '#1a0a1a', t * 6, 0.8); qmSpiral(gg, 3, 0, 2.4, '#1a0a1a', -t * 6, 0.8); gg.restore(); } });
      g.save(); g.font = '900 11px system-ui'; g.textAlign = 'center'; g.fillStyle = `rgba(200,255,215,${0.6 + Math.sin(t * 3) * 0.3})`; g.fillText('blubb…', W_ * 0.75, H_ * 0.45 - (t * 10) % 20); g.restore();
    }
  });
}
let qmPortraitUrl = null;
function qmPortrait() { if (qmPortraitUrl) return qmPortraitUrl; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.translate(32, 58); g.scale(0.34, 0.34); drawMagnusFig(g, { t: 0, pose: 'idle', ph: 2, tail: 1 }); return (qmPortraitUrl = tzBlobUrl(c.toDataURL())); }
function qmSelBar() {
  const sel = qmSel(), S1 = bxState(), S2 = qmState(), neu = !save.qmSeen;
  return `<div class="bossSel">
    <button class="btn ${sel === 'max' ? 'gold' : ''} bsel" data-bsel="max">${symTagSafe()}<span><b>Max</b><small>${S1.wins} Siege</small></span></button>
    <button class="btn ${sel === 'magnus' ? 'gold' : ''} bsel" data-bsel="magnus"><img src="${qmPortrait()}" alt="" style="width:2.6rem;height:2.6rem"><span><b>Magnus${neu ? ' <i class="bselNew">NEU</i>' : ''}</b><small>${S2.wins} Siege</small></span></button>
  </div>`;
}
function qmWireSel(pb) {
  pb.querySelectorAll('[data-bsel]').forEach(b => b.onclick = () => { save.bxSel = b.dataset.bsel; if (save.bxSel === 'magnus') save.qmSeen = 1; persist(); sfx('click'); renderPage(); });
  // „Weitere Bosse“: Max & Magnus anklickbar
  const pool = pb.querySelector('.bxPool');
  if (pool) { const sel = qmSel(); pool.innerHTML = `<div class="bxSoon ${sel === 'max' ? 'on' : ''}" data-bsel="max">${symTagSafe()}<b>Max</b><span class="small">${sel === 'max' ? 'gewählt' : 'wählen'}</span></div><div class="bxSoon ${sel === 'magnus' ? 'on' : ''}" data-bsel="magnus"><img src="${qmPortrait()}" alt="" style="width:2.6rem;height:2.6rem"><b>Magnus</b><span class="small">${sel === 'magnus' ? 'gewählt' : 'wählen'}</span></div>` + '<div class="bxSoon"><b>?</b><span class="small">bald</span></div>'.repeat(2);
    pool.querySelectorAll('[data-bsel]').forEach(b => b.onclick = () => { save.bxSel = b.dataset.bsel; if (save.bxSel === 'magnus') save.qmSeen = 1; persist(); sfx('click'); renderPage(); }); }
}
function qmRenderBoss() {
  const S = qmState(), L = qmLevel(), rw = bxReward(L, !S.dayWin);
  const track = QM_TRACK.map(M => { const own = S.got.includes(M.id); return `<div class="bxT${own ? ' own' : S.wins + 1 === M.n ? ' next' : ''}"><i>${M.n}</i>${bxRewardArt(M, 54)}<b>${M.name}</b><span class="small">${own ? '{check} erhalten' : `${M.n}. Sieg`}</span></div>`; }).join('');
  const cosOwn = QM_TRACK.filter(M => M.k === 'cosm' && save.cosm.includes(M.id));
  pageSet('{skull} Bosse', `
    <div class="bxHero qmHero" style="--bc:${QM.col}">
      <div class="bxRot"><span>{star} Neuer Boss</span><small>jederzeit wählbar</small></div>
      <div class="bxStage"><canvas class="qmCv" width="300" height="300" data-qm="p2"></canvas></div>
      <div class="bxName"><b>Magnus Qualmus</b><span>der Bong-Dschinn · mit seiner Kreide-Crew</span></div>
      <div class="small center bxDesc">${QM.desc}</div>
      <div class="bxStats"><span><b>${L}</b><small>Stufe</small></span><span><b>${S.wins}</b><small>Siege</small></span><span><b>${S.best ? S.best + ' s' : '–'}</b><small>Bestzeit</small></span><span><b>${S.bong || 0}×</b><small>in der Bong</small></span></div>
      <button class="btn gold bxGo" id="qmGo">{skull} Kampf beginnen</button>
      <div class="small center">${S.dayWin ? 'Heute schon besiegt – Wiederholung gibt kleinere Beute.' : 'Erster Sieg heute: volle Boss-Beute!'}</div>
    </div>
    <div class="sec">{scroll} Die zwei Phasen</div>
    <div class="bxPhases">
      <div class="bxPh qmPh"><canvas class="qmCv" width="160" height="160" data-qm="p1"></canvas><div><b>Phase 1 · Der Papier-Ronin</b><span class="small">In Papier-Rüstung mit Papierschwert: Iai-Sprint (rote Linie!), Papierflieger, die dich verfolgen, Origami-Wurfsterne und Rauchkringel aus der Tüte. Er erweckt seine Bilder – Kreide-Piraten springen von der Staffelei. Zwischendurch gönnt er sich einen Zug an der Riesen-Bong.</span></div></div>
      <div class="bxPh p2 qmPh"><canvas class="qmCv" width="160" height="160" data-qm="p2"></canvas><div><b>Phase 2 · Der Bong-Dschinn</b><span class="small">Bei halber Kraft taucht Magnus in die Bong – und steigt als Dschinn wieder auf. Er erfüllt sich drei Wünsche: mehr Rauch, Kumpels aus der Kunst – oder ein Sog, der dich zur Bong zieht. Dazu Blubberblasen, Glutregen, Spiral-Kunst und Rauchschnitte.</span></div></div>
    </div>
    <div class="bxTips"><span>{star} Zieht er an der Bong: draufhauen! Verschluckt er sich, nimmt er ×1,6 Schaden.</span><span>{star} Rauch macht benebelt: Bild verschwimmt, Steuerung schwimmt.</span><span>{star} Rote Linie = Iai-Sprint – zur Seite!</span><span>{star} Beim Sog: weg von der Bong laufen.</span><span>{star} Wer verliert, wird geraucht…</span></div>
    <div class="sec">{crown} Belohnung pro Sieg</div>
    <div class="dbRw bxPills"><span class="pill">{gold} ${fmt(rw.gold)}</span><span class="pill">{gem} ${rw.gems}</span><span class="pill">{rune} ${rw.runes}</span><span class="pill">{parts} ${rw.parts}</span>${rw.coins ? `<span class="pill">{lcoin} ${rw.coins}</span>` : ''}${rw.chest >= 0 ? `<span class="pill">{chest} ${CHESTS[rw.chest].name}</span>` : ''}</div>
    <div class="sec">{trophy} Meilensteine</div>
    <div class="bxTrack">${track}</div>
    ${cosOwn.length ? `<div class="sec">{star} Deine Magnus-Skins</div><div class="soGrid">${cosOwn.map(M => { const on = typeof ksIsOn === 'function' ? ksIsOn(M.id) : save.cosmOn === M.id; return `<div class="soCard cosCard r4" style="--rc:${RARITY[4].col}"><canvas class="cosv" width="96" height="96" data-c="${M.id}"></canvas><b>${M.name}</b><button class="btn ${on ? '' : 'green'} mini" data-bxc="${M.id}">${on ? 'Ablegen' : 'Anlegen'}</button></div>`; }).join('')}</div>` : ''}
    <div class="sec">{skull} Weitere Bosse</div>
    <div class="bxPool"></div>`);
  const pb = $('pageBody');
  $('qmGo').onclick = () => { sfx('click'); qmStart(); };
  pb.querySelectorAll('[data-bxc]').forEach(b => b.onclick = () => { const id2 = b.dataset.bxc; if (ksSlotOf(id2)) return; save.cosmOn = save.cosmOn === id2 ? null : id2; persist(); sfx('buy'); renderPage(); });
  qmPaintAll(pb); qmPaintCv(pb); if (typeof petPaint === 'function') petPaint(pb);
}
{
  const _rb = renderBoss;
  renderBoss = function () {
    if (qmSel() === 'max') _rb.apply(this, arguments); else qmRenderBoss();
    const pb = $('pageBody'); pb.insertAdjacentHTML('afterbegin', rich(qmSelBar())); qmWireSel(pb);
  };
}
setInterval(() => { if ((state === 'menu' && curTab === 'boss' && qmSel() === 'magnus') || (state === 'dead' && !$('panel').classList.contains('hidden'))) { qmPaintAll(document); if (state === 'menu') qmPaintCv($('pageBody')); } }, 60);
/* Schutz: Filter nie außerhalb eines Magnus-Kampfs stehen lassen */
setInterval(() => { if (!qmB() && cv.style.filter) { cv.style.filter = ''; qmFiltS = ''; } }, 500);

/* ================= Auftritt: Ein Kreide-Pirat raucht die Bong – und Magnus steigt aus dem Qualm ================= */
const QI = { rise: 0.3, walk: 1.1, zug: 2.6, climb: 3.4, pull: 3.85, cough: 5.0, smoke: 5.2, boom: 7.4, end: 9.8 };
function qmIntroCap(I, k, txt, x, y, dur, col, big) { if (I.said[k]) return; I.said[k] = 1; I.caps.push({ txt, x, y, t: 0, dur, col: col || '#9dffb4', big }); }
function qmIntroSpawn() { const e = qmMag(); return e ? { x: e.x, y: e.y - 30 } : { x: W / 2, y: R.y + 300 }; }
function qmIntroTick(dt) {
  const B = qmB(), I = B.intro, e = qmMag(); if (!I || !e) { state = 'play'; return; }
  I.t += dt; const T = I.t; updateParts(dt); if (typeof updateAmbient === 'function') updateAmbient(dt);
  for (const c of I.caps) c.t += dt; I.caps = I.caps.filter(c => c.t < c.dur);
  for (let i = B.clouds.length - 1; i >= 0; i--) { const c = B.clouds[i]; c.t += dt; if (c.t > c.life) B.clouds.splice(i, 1); }
  if (I.flash > 0) I.flash -= dt;
  const E = qmEasels()[0], bo = qmBong(), bowl = qmBowl(), M = qmMouth(), S = qmIntroSpawn(), spot = qmIntroSpot(), H = qmIntroHang();
  I.pir = I.pir || { x: E.x, y: E.y + 20, a: 0, face: 1, pose: 'idle', rot: 0 };
  const P = I.pir; P.t = (P.t || 0) + dt;
  B.artGlow[0] = T < QI.walk + 0.3 ? 1 : Math.max(0, B.artGlow[0] - dt);
  if (T < QI.walk) { P.a = clamp((T - QI.rise) / 0.6, 0, 1); P.rise = 1 - P.a; if (Math.random() < dt * 30 && T > QI.rise) parts.push({ x: P.x + rand(-16, 16), y: P.y - rand(0, 60), vx: rand(-30, 30), vy: rand(-80, -20), life: 0.5, max: 0.5, col: pick(['#ffffff', '#ffe9a0', '#ff8ac8', '#7ad0ff']), size: rand(2, 3.5) });
    qmIntroCap(I, 'a', 'Knirsch… knirsch…', E.x, E.y - 70, 1.2, '#ffe9a0'); }
  else if (T < QI.zug) { P.a = 1; P.rise = 0; P.pose = 'walk'; const k = clamp((T - QI.walk) / (QI.zug - QI.walk), 0, 1); P.x = E.x + (spot.x - E.x) * k; P.y = E.y + 20 + (spot.y - E.y - 20) * k; P.face = spot.x >= P.x ? 1 : -1; }
  else if (T < QI.climb) { // Feuerzeug an den Kopf der Bong
    P.pose = 'light'; P.face = 1; P.x = spot.x; P.y = spot.y; P.rot = 0; const k = (T - QI.zug) / (QI.climb - QI.zug);
    B.glow = Math.min(1, Math.max(0, k - 0.25) * 2); B.bub = 0.3 + k * 0.2;
    if (k > 0.3 && Math.random() < dt * 25) parts.push({ x: bowl.x + rand(-3, 3), y: bowl.y - 6, vx: rand(-10, 10), vy: rand(-60, -30), life: 0.35, max: 0.35, col: pick(['#ffb02a', '#ff6a2a', '#ffe08a']), size: rand(2, 4) });
    qmIntroCap(I, 'k', 'Klick… klick…', spot.x - 10, spot.y - 100, 1.0, '#ffe9a0'); }
  else if (T < QI.pull) { // klettert am Rohr hoch zum Mundstück
    P.pose = 'walk'; P.face = 1; const k = clamp((T - QI.climb) / (QI.pull - QI.climb), 0, 1), q = k * k * (3 - 2 * k);
    P.x = spot.x + (H.x - spot.x) * q; P.y = spot.y + (H.y - spot.y) * q - Math.sin(q * Math.PI) * 26; P.rot = H.rot * q; B.glow = 1; }
  else if (T < QI.cough) { // zieht am Mundstück – es blubbert, der Rauch steigt
    P.pose = 'zug'; P.face = 1; P.x = H.x + Math.sin(T * 30) * 0.6; P.y = H.y; P.rot = H.rot; const k = (T - QI.pull) / (QI.cough - QI.pull);
    B.glow = 1; B.bub = Math.min(1, 0.5 + k); if (Math.random() < dt * 25) parts.push({ x: bowl.x + rand(-3, 3), y: bowl.y - 6, vx: rand(-10, 10), vy: rand(-60, -30), life: 0.35, max: 0.35, col: pick(['#ffb02a', '#ff6a2a', '#ffe08a']), size: rand(2, 4) });
    if (k > 0.1) qmIntroCap(I, 'b', 'BLUBB… BLUBB…', bo.x + 30, bo.y - 60, 1.4);
    if (k > 0.5) qmIntroCap(I, 'c', '*SCHLUUURF*', M.x + 40, M.y - 40, 1.3, '#ffffff'); shake = Math.max(shake, k * 3); }
  else { // Pirat hustet und wird zurück in sein Bild geblasen
    const k = clamp((T - QI.cough) / 0.9, 0, 1); P.pose = 'cough'; qmIntroCap(I, 'd', '*HUST* *HUST*', H.x - 20, H.y - 100, 1.4, '#ffe9a0');
    if (T > QI.cough + 0.35) { const q = clamp((T - QI.cough - 0.35) / 0.8, 0, 1); P.x = H.x + (E.x - H.x) * q; P.y = H.y + (E.y - H.y) * q - Math.sin(q * Math.PI) * 90; P.rot = H.rot + q * 9; P.a = 1 - q; if (Math.random() < dt * 40) parts.push({ x: P.x, y: P.y - 30, vx: rand(-60, 60), vy: rand(-60, 60), life: 0.5, max: 0.5, col: '#f4f4ea', size: rand(2, 4) }); }
    B.glow = Math.max(0, 1 - k); B.bub = 1;
  }
  // Rauch bricht aus der Bong und dreht sich zum Strudel
  if (T > QI.smoke && T < QI.boom) { const k = (T - QI.smoke) / (QI.boom - QI.smoke); I.vort = k; I.high = Math.min(0.55, k * 0.7); shake = Math.max(shake, 2 + k * 8);
    if (Math.random() < dt * 60) { I.puffs = I.puffs || []; I.puffs.push({ t: 0, a0: rand(0, TAU), s: rand(0.8, 1.3) }); }
    if (Math.random() < dt * (2 + k * 6)) { const a = rand(0, TAU), r = rand(90, 220); I.bolts.push({ t: 0, pts: (() => { const pts = [[S.x, S.y]]; for (let j = 1; j <= 6; j++) pts.push([S.x + Math.cos(a) * r * j / 6 + rand(-14, 14), S.y + Math.sin(a) * r * j / 6 * 0.8 + rand(-14, 14)]); return pts; })(), col: pick(QM_PSY) }); sfx('zap'); }
    qmIntroCap(I, 'e', 'Was… ist… DAS?!', p.x, p.y - 56, 1.6, '#ffffff'); }
  if (I.puffs) { for (const q of I.puffs) q.t += dt; I.puffs = I.puffs.filter(q => q.t < 1.6); }
  for (const b of I.bolts) b.t += dt; I.bolts = I.bolts.filter(b => b.t < 0.22);
  if (T >= QI.boom && !I.boom) { I.boom = 1; I.flash = 0.45; I.vort = 0; I.puffs = []; e.alpha = 1; e.spawnT = 0; e.sleep = false; e.pose = 'flex'; e.anim = 0; shake = 22; sfx('boom'); sfx('level');
    for (let i = 0; i < 5; i++) effects.push({ type: 'ring', x: S.x, y: S.y + 30, r: 60 + i * 55, life: 0.5 + i * 0.12, max: 0.5 + i * 0.12, col: i % 2 ? '255,120,230' : '125,255,160' });
    for (let i = 0; i < 60; i++) parts.push({ x: S.x, y: S.y, vx: rand(-320, 320), vy: rand(-320, 200), life: 1.2, max: 1.2, col: pick(['rgba(160,255,190,.8)', 'rgba(255,140,230,.7)', 'rgba(140,200,255,.7)', 'rgba(255,230,120,.8)', '#ffffff']), size: rand(4, 12) });
    for (let i = 0; i < 4; i++) qmCloud(S.x + (i % 2 ? 1 : -1) * rand(90, 180), S.y + rand(0, 220), 46, 2.2); }
  if (I.boom) { I.high = Math.max(0, 0.6 - (T - QI.boom) * 0.35); e.anim += dt; e.pose = T - QI.boom < 1.4 ? 'flex' : 'idle'; e.face = 1;
    if (T > QI.boom + 0.7) qmIntroCap(I, 'f', 'Bong-jour, kleiner Zwerg!', e.x, e.y - 150, 2.2, '#e6ffec'); }
  if (T >= QI.end) qmIntroEnd();
}
function qmIntroSpot() { const bw = qmBowl(); return { x: bw.x - 34, y: bw.y + 62 }; } // links neben dem Bong-Kopf
function qmIntroHang() { const M = qmMouth(); return { x: M.x - 40, y: M.y + 68, rot: 0.48 }; } // am Rohr, Kiefer am Mundstück
function qmIntroEnd() {
  const B = qmB(), e = qmMag(); if (!B || !B.intro) return;
  B.intro = null; B.glow = 0; B.bub = 0.3; joy = null;
  if (e) { e.alpha = 1; e.sleep = false; e.boss = true; e.state = 'intro'; e.t = 0.5; e.pose = 'idle'; }
  state = 'play'; if (levelQueue > 0) setTimeout(() => { if (state === 'play' && levelQueue > 0) showLevelUp(); }, 250);
}
cv.addEventListener('pointerdown', () => { const B = qmB(); if (state !== 'qmintro' || !B || !B.intro) return; const I = B.intro; if (I.t < 0.8) return; if (I.t < QI.boom - 0.1) I.t = QI.boom - 0.05; else if (I.t > QI.boom + 0.5) qmIntroEnd(); });
function qmIntroWorld(B) {
  const I = B.intro, g = ctx, S = qmIntroSpawn(), M = qmMouth();
  if (I.pir && I.pir.a > 0.01) { const P = I.pir; g.save(); g.globalAlpha = P.a; g.translate(P.x, P.y); if (P.rise > 0) { g.beginPath(); g.rect(-60, -120, 120, 120); g.clip(); g.translate(0, P.rise * 70); } g.rotate(P.rot || 0);
    g.scale(P.face * 1.3, 1.3); qmDrawPirat(g, P.t, P.pose === 'walk' ? 'walk' : 'idle', false); g.restore();
    if (P.pose === 'light') { const bw = qmBowl(), fl = 1 + Math.sin(time * 40) * 0.25; g.save(); g.translate(bw.x - 9, bw.y + 9); g.rotate(0.5);
      g.fillStyle = '#d8303a'; rr(g, -3, -2, 6, 11, 2); g.fill(); g.fillStyle = '#c8ccd4'; g.fillRect(-3, -4, 6, 3);
      if (I.t > QI.zug + 0.3) { g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ffb02a'; g.beginPath(); g.ellipse(0, -9, 2.4 * fl, 5 * fl, 0, 0, TAU); g.fill(); g.fillStyle = '#fff4c0'; g.beginPath(); g.ellipse(0, -8, 1, 2.4, 0, 0, TAU); g.fill(); }
      g.restore(); }
    if (P.pose === 'zug') { g.save(); for (let i = 0; i < 4; i++) { const ph = (time * 1.6 + i / 4) % 1; g.globalAlpha = 0.6 * Math.sin(ph * Math.PI); g.fillStyle = QM_SMOKE[i % 4]; g.beginPath(); g.arc(M.x + (P.x + 6 - M.x) * ph * 0.6, M.y - 4 - ph * 8, 4 + ph * 3, 0, TAU); g.fill(); } g.restore(); } }
  if (I.puffs) for (const q of I.puffs) { // Qualm steigt aus der Bong und wird in den Strudel gesogen
    const k = q.t / 1.6, a = q.a0 + k * 9, r = 90 * (1 - k) * q.s, sx = M.x + (S.x - M.x) * Math.min(1, k * 1.6), sy = M.y - 40 * Math.sin(Math.min(1, k * 1.6) * Math.PI) + (S.y - M.y) * Math.min(1, k * 1.6);
    g.save(); g.globalAlpha = 0.55 * Math.sin(k * Math.PI); g.fillStyle = k > 0.5 ? QM_PSY[Math.floor(q.a0 * 3) % 6] : QM_SMOKE[Math.floor(q.a0 * 3) % 4]; g.beginPath(); g.arc(sx + Math.cos(a) * r, sy + Math.sin(a) * r * 0.6, 10 + 8 * (1 - k), 0, TAU); g.fill(); g.restore(); }
  if (I.vort > 0) { const v = I.vort; g.save(); g.translate(S.x, S.y); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * v; g.drawImage(glowSpr('#7dffa0'), -120, -120, 240, 240);
    for (let arm = 0; arm < 4; arm++) { g.strokeStyle = QM_PSY[(arm + Math.floor(time * 3)) % 6]; g.lineWidth = 5 * v; g.beginPath(); for (let a = 0; a < 9; a += 0.2) { const q = a / 9 * 110 * v; g.lineTo(Math.cos(a + arm * Math.PI / 2 - time * 6) * q, Math.sin(a + arm * Math.PI / 2 - time * 6) * q * 0.7); } g.stroke(); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.6 * v; g.save(); g.scale(1, 0.75); qmSpiral(g, 0, 0, 60 * v, '#0a0a12', -time * 8, 4); g.restore(); g.restore(); }
  for (const b of I.bolts) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - b.t / 0.22; g.strokeStyle = b.col; g.lineWidth = 4; g.beginPath(); b.pts.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 1.6; g.stroke(); g.restore(); }
}
function qmIntroHUD(B) {
  const I = B.intro, g = ctx, T = I.t, lb = clamp(Math.min(T / 0.4, (QI.end - T) / 0.4), 0, 1) * 64;
  g.save(); g.fillStyle = '#000'; g.fillRect(0, 0, W, lb); g.fillRect(0, H - lb, W, lb);
  if (I.flash > 0) { g.globalAlpha = clamp(I.flash / 0.45, 0, 1); g.fillStyle = '#f4fff6'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const c of I.caps) { const a = Math.min(1, c.t / 0.12, (c.dur - c.t) / 0.3), pop = c.t < 0.15 ? 0.7 + c.t / 0.15 * 0.3 : 1; g.save(); g.globalAlpha = a; g.translate(clamp(c.x, 100, W - 100), Math.max(R.y + 30, c.y) - c.t * 8); g.scale(pop, pop);
    g.font = '900 20px system-ui, sans-serif'; g.lineWidth = 5; g.strokeStyle = '#0a1a10'; g.strokeText(c.txt, 0, 0); g.fillStyle = c.col; g.fillText(c.txt, 0, 0); g.restore(); }
  if (T > QI.boom + 0.2) { // Titelkarte
    const k = clamp((T - QI.boom - 0.2) / 0.35, 0, 1), out = clamp((QI.end - 0.3 - T) / 0.4, 0, 1), y = R.y + R.h * 0.62;
    g.save(); g.globalAlpha = Math.min(k, out); g.translate(W / 2 + (1 - k) * -120, y);
    g.fillStyle = 'rgba(8,4,14,.78)'; g.beginPath(); g.moveTo(-250, -46); g.lineTo(250, -38); g.lineTo(240, 40); g.lineTo(-240, 46); g.closePath(); g.fill();
    g.strokeStyle = '#7dffa0'; g.lineWidth = 2; g.stroke();
    g.font = '900 38px system-ui, sans-serif'; g.lineWidth = 7; g.strokeStyle = '#0a1a10'; g.strokeText('MAGNUS QUALMUS', 0, -10); const gr = g.createLinearGradient(-180, 0, 180, 0); QM_PSY.forEach((c, i) => gr.addColorStop(i / 5, c)); g.fillStyle = gr; g.fillText('MAGNUS QUALMUS', 0, -10);
    g.font = '800 15px system-ui, sans-serif'; g.fillStyle = '#e6ffec'; g.fillText(`der Papier-Ronin · Boss-Stufe ${B.lvl}`, 0, 24); g.restore();
  }
  if (T > 0.8 && T < QI.end - 0.6) { g.globalAlpha = 0.55 + Math.sin(time * 3) * 0.2; g.font = '700 12px system-ui, sans-serif'; g.fillStyle = '#d6f0dc'; g.fillText(T < QI.boom ? 'Tippen zum Überspringen' : 'Tippen zum Starten', W / 2, H - 40); }
  g.restore();
}
