'use strict';
/* ================= v3.8: Persönlicher Skin „Svea Sternauge“ – nur für den Zwerg kuku ================= */
const SV_ID = 'sternauge';
const SV = { name: 'Svea Sternauge', rar: 4, desc: 'Persönlicher Skin – Zwergin vom Mittelaltermarkt mit Sternmal, Mittelscheitel und Herz im Pony. Ersetzt dein Aussehen.' };
function svOwn() { return typeof rlFree === 'function' && rlFree(); }
function svActive(o) {
  if (typeof COSM_FORCE !== 'undefined' && COSM_FORCE !== undefined) return COSM_FORCE === SV_ID;
  return !!o && o.id === save.outfit && save.cosmOn === SV_ID && svOwn();
}

/* ---------- Zeichnung ---------- */
function drawSvea(g, x, y, face, sc, st) {
  st = st || {};
  const t = st.t || 0, mv = !!st.moving, walk = mv ? Math.sin(t * 14) : 0;
  const SKIN = '#f8e2cf', SKIN2 = '#e8c4a8', HB = '#3a2216', HD = '#22130b', HL = '#6a432a';
  const DRESS = '#8a5a32', DRESS2 = '#5e3a1e', CORSET = '#3a2214', BLOUSE = '#fbf8f1', BL2 = '#ddd6ca', BOOT = '#3a2414', WINE = '#7a1430';
  const lin = (x0, y0, x1, y1, a, b) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; };
  g.save(); g.translate(x, y); g.scale(face * sc, sc);
  g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 1.3;
  g.fillStyle = 'rgba(0,0,0,.38)'; ell(g, 0, 17.2, 12.5, 4.6);
  // kleine Sternaura
  const sfx_on = typeof GFX === 'undefined' || GFX.particles !== 0;
  const star = (sx, sy, r, rot, col, a) => { g.save(); g.globalAlpha *= a; g.translate(sx, sy); g.rotate(rot); g.beginPath(); for (let i = 0; i < 10; i++) { const an = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * 0.45 : r; g.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2); } g.closePath(); g.fillStyle = col; g.fill(); g.restore(); };
  g.save(); g.globalCompositeOperation = 'lighter';
  if (typeof glowSpr === 'function') { g.globalAlpha = 0.35 + Math.sin(t * 2.2) * 0.08; g.drawImage(glowSpr('#ff4a7a'), -24, -34, 48, 48); g.globalAlpha = 1; }
  const NS = sfx_on ? 6 : 3;
  for (let i = 0; i < NS; i++) { const a = t * 0.9 + i * TAU / NS, back = Math.sin(a) < 0; if (!back) continue;
    star(Math.cos(a) * 19, -8 + Math.sin(a) * 7, 2.2 + Math.sin(t * 4 + i) * 0.5, t * 2 + i, i % 2 ? '#ffd86a' : '#ff6a9a', 0.75); }
  g.restore();
  const bob = mv ? -Math.abs(walk) * 1.3 : Math.sin(t * 2.5) * 0.5, sway = mv ? walk * 1.2 : Math.sin(t * 1.6) * 0.4;

  // v4.1: Frisur nach Kukus Bild – ruhig, mittellang, sanfte Schwünge (hinter dem Körper)
  g.save(); g.translate(0, bob); g.translate(1, 0); g.scale(0.88, 1); g.translate(-1, 0);
  { const sw = sway * 0.5;
    // Wolfcut: oben viel Volumen, ringsum gestufte, zottelige Spitzen – leicht im Wind
    const C = 0.6, tip = (i) => Math.sin(t * 2.6 + i * 1.7) * 0.55 + sw * 0.9;
    const half = [[0, -24.8], [4.6, -28.2, 10.6, -25.4], [14.6, -23.2, 15, -19.6],
      [15.8, -17.6, 17.2, -16.8, 1], [15.4, -15.8, 15, -14.4],          // sanfter Schwung an der Schläfe
      [16.2, -9, 15.6, -4.6], [15.8, -1.6, 17, -0.4, 2], [15, -0.4, 13.6, -1.2], // unten leicht nach außen
      [12.8, 0.4, 11.8, 0.8, 3], [10.6, -0.6, 9.4, -3]];
    const side = (sx) => half.map((q, k) => { const o = q[4] ? tip(q[4] + (sx > 0 ? 7 : 0)) * 0.8 : 0, P = q.length === 2 ? [C + sx * q[0], q[1]] : [C + sx * q[0], q[1], C + sx * q[2] + o, q[3] - Math.abs(o) * 0.3]; return P; });
    const L = side(-1), R = side(1);
    g.beginPath(); g.moveTo(L[0][0], L[0][1]);
    for (let k = 1; k < L.length; k++) g.quadraticCurveTo(L[k][0], L[k][1], L[k][2], L[k][3]);
    g.lineTo(R[R.length - 1][2], R[R.length - 1][3]);
    for (let k = R.length - 1; k >= 1; k--) { const prev = k === 1 ? R[0] : [R[k - 1][2], R[k - 1][3]]; g.quadraticCurveTo(R[k][0], R[k][1], prev[0], prev[1]); }
    g.closePath();
    fs(g, lin(0, -28, 0, 2, HL, HD), OL);
    g.save(); g.clip(); // Tiefe: dunkler nach unten/innen, Licht oben
    g.fillStyle = 'rgba(20,10,4,.28)'; for (const sx of [-1, 1]) ell(g, C + sx * 11.6, -4, 3.6, 6);
    g.fillStyle = 'rgba(255,215,170,.09)'; ell(g, C, -24, 11, 3.4); g.restore();
    g.lineCap = 'round';
    for (const sx of [-1, 1]) { const X = v => C + sx * v, o = tip(sx > 0 ? 8 : 1) * 0.8, o2 = tip(sx > 0 ? 9 : 2) * 0.8;
      g.strokeStyle = HD; g.lineWidth = 0.6;
      g.beginPath(); g.moveTo(X(6), -25.8); g.quadraticCurveTo(X(12.6), -24.4, X(14.2), -19.4); g.stroke();
      g.beginPath(); g.moveTo(X(13.6), -19); g.quadraticCurveTo(X(15), -17.4, X(16.4) + o, -16.9); g.stroke();
      g.beginPath(); g.moveTo(X(13.4), -13.6); g.bezierCurveTo(X(15.2), -9.6, X(14.4), -4.4, X(16.2) + o2, -0.8); g.stroke();
      g.strokeStyle = 'rgba(34,19,11,.45)'; g.lineWidth = 0.45;
      g.beginPath(); g.moveTo(X(12), -12); g.bezierCurveTo(X(13.4), -8, X(12.6), -4, X(13.4), -1.6); g.stroke();
      g.beginPath(); g.moveTo(X(9.6), -25); g.quadraticCurveTo(X(13.4), -22.8, X(14.4), -17.8); g.stroke();
      g.save(); g.strokeStyle = 'rgba(214,150,96,.45)'; g.lineWidth = 0.7; // Glanzsträhne an der Seite
      g.beginPath(); g.moveTo(X(14.6), -11.6); g.quadraticCurveTo(X(15.4), -8.4, X(14.9), -5.4); g.stroke(); g.restore(); }
    g.save(); g.strokeStyle = 'rgba(214,150,96,.55)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-8, -24.6); g.quadraticCurveTo(-4.2, -27.4, -0.6, -25.8); g.stroke();
    g.beginPath(); g.moveTo(1.8, -25.8); g.quadraticCurveTo(5.4, -27.4, 9.2, -24.6); g.stroke(); g.restore();
    g.lineWidth = 1.3; }
  g.restore();

  // Körper schlanker: nur in der Breite gestaucht, Kopf bleibt rund
  const SLIM = 0.72; g.save(); g.scale(SLIM, 1);
  // Stiefel (gucken unter dem Rock hervor)
  const l1 = walk > 0 ? -walk * 2.2 : 0, l2 = walk < 0 ? walk * 2.2 : 0;
  for (const [bx, ly] of [[-9, l1], [2, l2]]) {
    rr(g, bx, 12.4 + ly, 7.8, 5.6, 2.4); fs(g, lin(0, 12.4 + ly, 0, 18 + ly, '#5a3a22', BOOT), OL);
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(bx + 0.6, 16.3 + ly, 6.6, 1.3);
    g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(bx + 1.4, 14.6 + ly, 2.6, 1.1);
  }
  g.translate(0, bob);

  // langer weißer Unterrock
  g.beginPath(); g.moveTo(-11.5, 7); g.quadraticCurveTo(-15, 11, -15.5 + sway, 15);
  for (let i = 0; i < 10; i++) { const xx = -15.5 + sway + i * 3.1; g.quadraticCurveTo(xx + 1.55, 16.6, xx + 3.1, 15); }
  g.lineTo(15.5 + sway, 15); g.quadraticCurveTo(15, 11, 11.5, 7); g.closePath();
  fs(g, lin(0, 8, 0, 16, BLOUSE, BL2), OL);
  g.strokeStyle = 'rgba(150,140,125,.55)'; g.lineWidth = 0.6; for (const xx of [-8, -2, 4, 10]) ln(g, xx, 12.4, xx * 1.15 + sway, 15); g.lineWidth = 1.3;

  // braunes Kleid (mittellang)
  g.beginPath(); g.moveTo(-11.8, 3.6); g.quadraticCurveTo(-14.6, 8, -14.8 + sway, 12);
  g.quadraticCurveTo(-10 + sway, 13.4, -5 + sway, 12.3); g.quadraticCurveTo(0 + sway, 13.6, 5 + sway, 12.3); g.quadraticCurveTo(10 + sway, 13.4, 14.8 + sway, 12);
  g.quadraticCurveTo(14.6, 8, 11.8, 3.6); g.closePath();
  fs(g, lin(0, 4, 0, 13, DRESS, DRESS2), OL);
  g.strokeStyle = 'rgba(40,20,8,.45)'; g.lineWidth = 0.8; for (const xx of [-7, 0, 7]) { g.beginPath(); g.moveTo(xx, 7.6); g.quadraticCurveTo(xx + 0.6 + sway * 0.5, 11, xx + sway, 12.6); g.stroke(); } g.lineWidth = 1.3;

  // hinterer Arm (Puffärmel der Bluse)
  g.beginPath(); g.ellipse(-11, 0.5 + walk * 1.5, 4.8, 5.4, 0, 0, TAU); fs(g, lin(0, -5, 0, 6, BLOUSE, BL2), OL);
  rr(g, -14, 4 + walk * 1.5, 6, 1.8, 0.8); fs(g, DRESS2, OL);
  g.beginPath(); g.arc(-12, 6.6 + walk * 1.5, 2.6, 0, TAU); fs(g, SKIN, OL);

  // Mieder des Kleides
  g.beginPath(); g.ellipse(0, 0.5, 11.2, 7.6, 0, 0, TAU); fs(g, lin(0, -7, 0, 8, DRESS, DRESS2), OL);
  // flauschige Bluse im Ausschnitt
  g.beginPath(); g.moveTo(-6.5, -2); g.lineTo(8, -2); g.lineTo(6.8, 2.6); g.quadraticCurveTo(0.8, 3.8, -5.4, 2.6); g.closePath(); fs(g, BLOUSE, OL);
  g.fillStyle = BLOUSE; g.strokeStyle = BL2; g.lineWidth = 0.6;
  for (let i = 0; i < 6; i++) { const xx = -4.6 + i * 2.2; g.beginPath(); g.arc(xx, 2.9 + Math.sin(i * 1.7) * 0.25, 1.25, 0, Math.PI); g.fill(); g.stroke(); }
  g.lineWidth = 1.3;
  // dunkelbraunes Korsett mit Schnürung
  g.beginPath(); g.moveTo(-8.8, 2.8); g.quadraticCurveTo(1, 4.2, 10, 2.8); g.lineTo(10.6, 6.6); g.lineTo(1, 8.2); g.lineTo(-9.4, 6.6); g.closePath();
  fs(g, lin(0, 3, 0, 8, '#4a2c1a', CORSET), OL);
  g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 0.8; ln(g, -5, 4.3, -5.4, 6.8); ln(g, 7, 4.3, 7.3, 6.8);
  g.strokeStyle = '#e8d6b0'; g.lineWidth = 0.55;
  for (let i = 0; i < 3; i++) { const yy = 4.3 + i * 1.1; ln(g, -0.2, yy, 2.2, yy + 1.1); ln(g, 2.2, yy, -0.2, yy + 1.1); }
  g.fillStyle = '#c8a46a'; for (let i = 0; i < 4; i++) { circ(g, -0.4, 4.2 + i * 1.1, 0.35); circ(g, 2.4, 4.2 + i * 1.1, 0.35); }
  g.lineWidth = 1.3;
  // Gürtel mit Täschchen
  g.beginPath(); g.moveTo(-11.8, 6.8); g.quadraticCurveTo(0, 8.8, 12, 6.8); g.lineTo(12, 8.4); g.quadraticCurveTo(0, 10.4, -11.8, 8.4); g.closePath(); fs(g, '#24150b', OL);
  rr(g, 2.4, 7.2, 3.2, 2.8, 0.6); g.lineWidth = 0.8; fs(g, '#d8b04a', OL); g.fillStyle = '#24150b'; g.fillRect(3.4, 8.1, 1.2, 1);
  g.lineWidth = 1.3;
  g.save(); g.translate(-8.4, 8.4); g.rotate(0.12 + sway * 0.05);
  rr(g, -2.9, 0, 5.8, 5.4, 1.6); fs(g, lin(0, 0, 0, 5.4, '#8a5a32', '#5a3418'), OL);
  g.beginPath(); g.moveTo(-3, 0.2); g.lineTo(3, 0.2); g.lineTo(2.6, 2.6); g.quadraticCurveTo(0, 3.6, -2.6, 2.6); g.closePath(); g.lineWidth = 0.9; fs(g, '#4a2a14', OL);
  g.fillStyle = '#d8b04a'; circ(g, 0, 2.6, 0.7);
  g.restore();

  g.restore(); g.translate(0, bob);
  g.save(); g.translate(1, 0); g.scale(0.88, 1); g.translate(-1, 0); // schmaleres Gesicht
  // zwei kleine Zöpfe, von hinten am Hals entlang nach vorne
  const braid = (x0, y0, x1, y1) => {
    const n = 6;
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1), bx = x0 + (x1 - x0) * k + Math.sin(k * 3) * 0.6, by = y0 + (y1 - y0) * k;
      g.save(); g.translate(bx, by); g.rotate((i % 2 ? 0.5 : -0.5));
      g.beginPath(); g.ellipse(0, 0, 1.45, 1.05, 0, 0, TAU); g.lineWidth = 0.7; fs(g, i % 2 ? HB : HL, OL); g.restore();
    }
    g.beginPath(); g.arc(x1, y1 + 1.2, 0.9, 0, TAU); g.lineWidth = 0.6; fs(g, WINE, OL);
    g.beginPath(); g.moveTo(x1 - 1, y1 + 1.8); g.lineTo(x1 - 1.3, y1 + 3.6); g.lineTo(x1, y1 + 2.6); g.lineTo(x1 + 1.3, y1 + 3.6); g.lineTo(x1 + 1, y1 + 1.8); g.closePath(); fs(g, HB, OL);
    g.lineWidth = 1.3;
  };
  braid(-6.6, -4.2, -4.8, 3.6); braid(8, -4.2, 6.6, 3.8);

  // Kopf
  g.beginPath(); g.arc(0, -10, 10, 0, TAU); fs(g, SKIN, OL);
  g.save(); g.beginPath(); g.arc(0, -10, 9.4, 0, TAU); g.clip();
    // Wangen
  g.fillStyle = 'rgba(255,140,140,.28)'; ell(g, -5.2, -6.8, 2.4, 1.3); ell(g, 7.2, -6.8, 2.4, 1.3);
  // Stern-Makeup um das linke Auge (immer auf der Bildschirmseite des linken Auges der Figur)
  const mir = g.getTransform().a < 0, SX = mir ? -3 : 5, NX = mir ? 5 : -3; // Stern immer am linken Auge der Figur (rechts im Bild)
  g.save(); g.translate(SX + 0.3, -11); g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.05 : 4.7; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  g.closePath(); g.fillStyle = 'rgba(122,20,48,.88)'; g.fill(); g.strokeStyle = '#4a0818'; g.lineWidth = 0.45; g.stroke();
  g.fillStyle = 'rgba(255,180,200,.35)'; g.beginPath(); g.moveTo(-0.6, -4); g.lineTo(0, -2.6); g.lineTo(-1.4, -2.2); g.closePath(); g.fill();
  g.restore();
  // Sommersprossen
  g.fillStyle = 'rgba(176,104,62,.6)';
  for (const [fx, fy] of [[-5.6, -8.2], [-4.2, -7.4], [-2.8, -8.3], [-1.4, -7.5], [0.4, -8.7], [2.6, -8.8], [3.6, -7.6], [5, -8.3], [6.4, -7.5], [7.6, -8.4]]) {
    if (Math.abs(fx - SX) < 3.2 && fy < -8) continue;
    circ(g, fx, fy, 0.38);
  }
  g.restore();
  // Augen (braun)
  for (const ex of [NX, SX]) {
    const out = ex === Math.min(NX, SX) ? -1 : 1, lid = (xx) => -11.75 - out * (xx - ex) * 0.12; // Lid leicht schräg = verschmitzt
    g.fillStyle = '#fff'; ell(g, ex, -11, 1.95, 2.2);
    g.fillStyle = '#6a3a1a'; circ(g, ex + 0.55, -10.6, 1.3);
    g.fillStyle = '#2a1408'; circ(g, ex + 0.6, -10.5, 0.62);
    g.save(); g.beginPath(); g.ellipse(ex, -11, 2.05, 2.3, 0, 0, TAU); g.clip(); // halb geschlossenes Lid
    g.beginPath(); g.moveTo(ex - 2.4, -14); g.lineTo(ex + 2.4, -14); g.lineTo(ex + 2.4, lid(ex + 2.4)); g.lineTo(ex - 2.4, lid(ex - 2.4)); g.closePath(); g.fillStyle = SKIN2; g.fill(); g.restore();
    g.fillStyle = '#fff'; circ(g, ex + 1.05, -10.9, 0.4);
    g.strokeStyle = OL; g.lineWidth = 0.95; ln(g, ex - 2.1, lid(ex - 2.1), ex + 2.1, lid(ex + 2.1));
    g.lineWidth = 0.7; ln(g, ex + out * 2, lid(ex + out * 2), ex + out * 2.9, lid(ex + out * 2) - 0.9);
    g.strokeStyle = 'rgba(60,30,20,.45)'; g.lineWidth = 0.5; g.beginPath(); g.ellipse(ex, -11, 1.95, 2.2, 0, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  }
  // Nase & Katzenmund
  g.fillStyle = '#f0bea0'; circ(g, 1.6, -8, 1.3); g.fillStyle = 'rgba(255,255,255,.5)'; circ(g, 1.2, -8.5, 0.45);
  g.strokeStyle = '#7a3428'; g.lineWidth = 0.75;
  g.beginPath(); g.moveTo(-0.3, -5.1); g.quadraticCurveTo(0.6, -3.9, 1.6, -4.8); g.quadraticCurveTo(2.6, -3.9, 3.5, -5.1); g.stroke();
  g.lineWidth = 1.3;

  // v4.0 vordere Haare nach Kukus Skizze: Pony, dessen Unterkante oben wie ein Herz geschwungen ist
  const lock = (s) => { // Seitensträhne wie im Bild: glatt an der Wange hinab, unten sanft nach außen
    const X = v => 0.6 + s * v, o1 = Math.sin(t * 2.6 + (s > 0 ? 1 : 0)) * 0.45 + sway * 0.4;
    g.beginPath(); g.moveTo(X(8.4), -16.6);
    g.bezierCurveTo(X(12), -14, X(12.4), -8.6, X(12), -4.6);
    g.quadraticCurveTo(X(12.2), -2.4, X(13.8) + o1, -1.8);                       // Spitze sanft nach außen
    g.quadraticCurveTo(X(11.4), -1, X(10), -2.8);
    g.bezierCurveTo(X(9.2), -6, X(9.6), -11.4, X(7), -15); g.closePath();
    fs(g, lin(0, -17, 0, 0, HL, HB), OL);
    g.strokeStyle = 'rgba(34,19,11,.6)'; g.lineWidth = 0.5;
    g.beginPath(); g.moveTo(X(9.4), -13.8); g.bezierCurveTo(X(11.2), -10, X(10.8), -6, X(12.4) + o1 * 0.5, -2.4); g.stroke();
    g.beginPath(); g.moveTo(X(8.4), -12.6); g.bezierCurveTo(X(10), -9, X(9.8), -5.6, X(10.6), -3.4); g.stroke();
    g.save(); g.strokeStyle = 'rgba(214,150,96,.7)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(X(11), -12.2); g.quadraticCurveTo(X(11.8), -9.4, X(11.6), -7); g.stroke(); g.restore();
    g.lineWidth = 1.3;
  };
  lock(-1); lock(1);
  const fo = Math.sin(t * 2.7) * 0.5 + sway * 0.4, fo2 = Math.sin(t * 2.7 + 1.3) * 0.5 + sway * 0.4, puff = Math.sin(t * 2.2) * 0.18; // Pony wippt leicht
  // v4.2: Pony nach Kukus Bild – ein Stück, kein Scheitelstrich; die Strähnen öffnen sich zu einem Herz aus Stirn
  {
    const c = 0.6, X = (sd, v) => c + sd * v;
    // Segmente einer Seite (von oben nach unten): [Typ, Kontrollpunkte..., Endpunkt]; o = Wind
    const seg = (sd, o) => [
      ['b', X(sd, 3), -26.6, X(sd, 8.6), -26.8, X(sd, 11.8), -24.2 - puff],
      ['b', X(sd, 14), -22.4, X(sd, 14.6), -19.6, X(sd, 14.6), -17.8],
      ['q', X(sd, 16.2), -16.8, X(sd, 18) + sd * o, -16.4],                     // Schwinge an der Schläfe
      ['q', X(sd, 15.4), -14.8, X(sd, 13), -15.2],
      ['q', X(sd, 11.8), -14.6, X(sd, 10.6) + sd * o * 0.3, -12.6],             // Strähnenspitze
      ['q', X(sd, 9.8), -14.2, X(sd, 8.6), -15.2],
      ['q', X(sd, 7.4), -15, X(sd, 6.2) + sd * o * 0.2, -13.8],                 // kleinere Spitze
      ['q', X(sd, 5.4), -15.2, X(sd, 3.8), -16],
      ['q', X(sd, 2), -15.9, c, -15.6]];                                           // Herzspitze
    const T = [c, -24.4 - puff], R = seg(1, fo), L = seg(-1, fo2);
    const fwd = (arr) => { for (const q of arr) q[0] === 'b' ? g.bezierCurveTo(q[1], q[2], q[3], q[4], q[5], q[6]) : g.quadraticCurveTo(q[1], q[2], q[3], q[4]); };
    const rev = (arr, start) => { for (let i = arr.length - 1; i >= 0; i--) { const q = arr[i], P = i ? arr[i - 1].slice(-2) : start;
      q[0] === 'b' ? g.bezierCurveTo(q[3], q[4], q[1], q[2], P[0], P[1]) : g.quadraticCurveTo(q[1], q[2], P[0], P[1]); } };
    const heart = () => { // Herz: rechter Bogen hoch, linker Bogen runter
      g.bezierCurveTo(X(1, 1.6), -17.2, X(1, 4.4), -18.8, X(1, 3.4), -21.4); g.bezierCurveTo(X(1, 2.6), -22.9, X(1, 0.7), -22.7, c, -21);
      g.bezierCurveTo(X(-1, 0.7), -22.7, X(-1, 2.6), -22.9, X(-1, 3.4), -21.4); g.bezierCurveTo(X(-1, 4.4), -18.8, X(-1, 1.6), -17.2, c, -15.6); };
    g.beginPath(); g.moveTo(T[0], T[1]); fwd(R); heart(); rev(L, T); g.closePath();
    g.lineWidth = 0.95; fs(g, lin(0, -26, 0, -12, HL, HB), OL);
    g.beginPath(); g.moveTo(c, -15.6); heart(); g.closePath(); // Herz mit Stirn füllen
    g.save(); g.fillStyle = SKIN; g.fill(); g.clip(); g.fillStyle = 'rgba(232,170,150,.35)'; ell(g, c, -21.4, 3, 1.8); g.restore(); g.beginPath(); g.moveTo(c, -15.6); heart(); g.lineWidth = 0.95; g.strokeStyle = OL; g.stroke();
    g.beginPath(); g.moveTo(T[0], T[1]); fwd(R); heart(); rev(L, T); g.closePath(); g.save(); g.clip(); g.fillStyle = 'rgba(255,220,180,.10)'; ell(g, X(-1, 6), -23.6, 5, 2.4); ell(g, X(1, 6), -23.6, 5, 2.4);
    g.fillStyle = 'rgba(20,10,4,.18)'; ell(g, X(-1, 9), -15.2, 5, 1.6); ell(g, X(1, 9), -15.2, 5, 1.6); g.restore();
    for (const sd of [-1, 1]) { const o = sd > 0 ? fo : fo2;
      g.strokeStyle = 'rgba(34,19,11,.55)'; g.lineWidth = 0.5; // Strähnen um das Herz herum nach außen
      for (const [x1, y1, cx, cy, x2, y2] of [[4.2, -23.4, 5.6, -20.4, 4.8, -16.4], [3, -24.6, 7.6, -22.4, 7.6, -15.2], [4.4, -25, 9.8, -22.6, 10.4, -13.8], [6.6, -25.4, 12, -22.6, 13.4, -16.2], [9, -25.2, 14, -21.6, 16.4, -16.6]]) {
        g.beginPath(); g.moveTo(X(sd, x1), y1); g.quadraticCurveTo(X(sd, cx), cy, X(sd, x2) + (y2 > -17 ? sd * o * 0.3 : 0), y2); g.stroke(); }
      g.save(); g.strokeStyle = 'rgba(214,150,96,.8)'; g.lineWidth = 0.9; // Glanz auf der Wölbung
      g.beginPath(); g.moveTo(X(sd, 2.2), -24.2); g.quadraticCurveTo(X(sd, 6), -26, X(sd, 9.8), -23.6); g.stroke(); g.restore(); }
    g.lineWidth = 1.3;
  }
  // Augenbrauen 🤨: über dem Sternauge hochgezogen, die andere gesenkt
  g.strokeStyle = HD; g.lineWidth = 1.15;
  g.beginPath(); g.moveTo(SX - 2.2, -14.2); g.quadraticCurveTo(SX + 0.2, -16.4, SX + 2.4, -14.6); g.stroke();
  const inn = NX < SX ? 1 : -1;
  g.beginPath(); g.moveTo(NX - inn * 2.3, -14); g.quadraticCurveTo(NX, -15.2, NX + inn * 2.2, -14.3); g.stroke();
  g.lineWidth = 1.3;

  g.restore();
  // vorderer Arm + Waffe
  g.save(); g.translate(6.6, -0.5); g.rotate(st.throwing > 0 ? -1.5 : 0.25 + walk * 0.25);
  if (!(st.throwing > 0) && st.weapon) { g.save(); g.translate(7, 2); g.rotate(-0.1); g.scale(0.8, 0.8); drawWeaponShape(g, st.weapon, st.metal || '#cfd6dc', st.elem ? ELEM[st.elem].col : null); g.restore(); }
  g.beginPath(); g.ellipse(2.6, 0, 5, 4.2, 0, 0, TAU); g.lineWidth = 1.3; fs(g, lin(0, -4.6, 0, 4.6, BLOUSE, BL2), OL);
  g.strokeStyle = BL2; g.lineWidth = 0.6; ln(g, 0.5, -3.6, 0.2, 3.8); ln(g, 3, -4.4, 3, 4.4); g.lineWidth = 1.3;
  rr(g, 5.6, -2.4, 1.8, 4.8, 0.7); fs(g, DRESS2, OL);
  g.beginPath(); g.arc(7.6, 1, 2.8, 0, TAU); fs(g, SKIN, OL);
  g.restore();
  // Sternaura vorne
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < NS; i++) { const a = t * 0.9 + i * TAU / NS; if (Math.sin(a) < 0) continue;
    star(Math.cos(a) * 19, -8 + Math.sin(a) * 7, 2.4 + Math.sin(t * 4 + i) * 0.5, t * 2 + i, i % 2 ? '#ffd86a' : '#ff6a9a', 0.9); }
  if (sfx_on) for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; star(-12 + i * 12 + Math.sin(t + i) * 3, 10 - ph * 34, 1.3, ph * 6, '#fff0f6', Math.sin(ph * Math.PI) * 0.8); }
  g.restore();
  g.restore();
}

/* ---------- Einhängen ---------- */
{
  const _dd = drawDwarf;
  drawDwarf = function (g, x, y, face, sc, o, st) {
    if (!svActive(o)) return _dd(g, x, y, face, sc, o, st);
    const s = Object.assign({}, st || {}); if (!s.t) s.t = time;
    drawSvea(g, x, y, face, sc, s);
  };
}
/* ---------- Garderobe: nur kuku sieht den Skin ---------- */
{
  const _rw = renderWardrobe;
  renderWardrobe = function () {
    _rw();
    if (save.cosmOn === SV_ID && !svOwn()) { save.cosmOn = null; persist(); }
    if (!svOwn()) return;
    const grid = $('pageBody').querySelector('.cosGrid'); if (!grid) return;
    const on = save.cosmOn === SV_ID, col = RARITY[SV.rar].col;
    const card = document.createElement('div');
    card.className = `ocard cosCard svCard${on ? ' eq' : ''}`; card.style.setProperty('--rc', col);
    card.innerHTML = `<span class="svTag">Nur für kuku</span><canvas class="cosv" width="120" height="120" data-c="${SV_ID}"></canvas><b style="color:${col}">${SV.name}</b><span class="small">${SV.desc}</span>
      <button class="btn ${on ? '' : 'green'}" data-svc="1">${on ? 'Ablegen' : 'Anlegen'}</button>`;
    grid.prepend(card);
    if (typeof fixIcons === 'function') fixIcons(card);
    card.querySelector('[data-svc]').onclick = () => { save.cosmOn = save.cosmOn === SV_ID ? null : SV_ID; persist(); sfx('buy'); updateMenu(); renderPage(); svPush(); };
    gmPaintCosm(card);
  };
}

/* ---------- Rangliste: kukus Skin auch für alle anderen sichtbar ---------- */
{
  const _raw = rlRaw;
  rlRaw = function () { const r = _raw.apply(this, arguments); if (save.cosmOn === SV_ID && svOwn()) r.outfit = SV_ID; return r; };
  const _dw = rlDwarf;
  rlDwarf = function (e, size, cls) {
    const mine = svOwn() && save.cosmOn === SV_ID;
    const nm = e && e.name ? String(e.name).trim().toLowerCase() : '', own = !!(save.rl && save.rl.name) && nm === String(save.rl.name).trim().toLowerCase();
    const isSv = !!e && (e.name ? (e.outfit === SV_ID && RL_FREE.includes(nm)) || (own && mine) : mine && (e.outfit === SV_ID || e.outfit === save.outfit)); // nur wenn kuku den Skin trägt
    if (!isSv) return _dw(e, size, cls);
    const wt = WTYPES[e.wtype] ? e.wtype : 'pick';
    return `<canvas class="rlDw ${cls || ''}" width="${size}" height="${size}" data-o="${SV_ID}" data-wt="${wt}" data-wr="${Math.max(0, Math.min(4, e.wrar | 0))}"></canvas>`;
  };
}

/* Skin-Wechsel sofort an die Rangliste schicken (auch ohne neuen Lauf) */
function svOut() { try { return rlRaw().outfit; } catch (e) { return ''; } }
function svPush(tries = 0) {
  if (!(save.rl && save.rl.name) || typeof rlSubmit !== 'function') return;
  rlSubmit(true).then(r => { if (r && r.skip && tries < 3) setTimeout(() => svPush(tries + 1), 12000); }).catch(() => { });
}
{
  const _rs = rlSubmit;
  rlSubmit = async function (force, name) {
    const me = save.rl || {}, out = svOut();
    if (!force && me.name && me.subOut !== out) force = true; // Outfit/Skin geändert → nicht drosseln
    const r = await _rs(force, name);
    if (r && r.ok && !r.skip && save.rl) { save.rl.subOut = out; persist(); }
    return r;
  };
}
