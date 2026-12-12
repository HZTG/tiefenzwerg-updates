'use strict';
/* ================= v3.8: Persönlicher Skin „Svea Sternauge“ – nur für den Zwerg kuku ================= */
const SV_ID = 'sternauge';
const SV = { name: 'Svea Sternauge', rar: 4, desc: 'Persönlicher Skin – Zwergin vom Mittelaltermarkt mit Sternmal, Mittelscheitel und Herz im Pony. Ersetzt dein Aussehen.' };
// v5.7: anpassbar wie Atze
const SV_OPTS = [
  ['hc', 'Haarfarbe', ['Dunkelbraun', 'Kastanie', 'Schwarz', 'Honigblond', 'Kupfer', 'Rosé', 'Lila', 'Silber']],
  ['dress', 'Kleid', ['Braun', 'Weinrot', 'Waldgrün', 'Nachtblau']],
  ['jw', 'Herz-Juwel', ['Rosa', 'Gold', 'Smaragd', 'Saphir', 'Keins']],
  ['aura', 'Aura', ['Sterne', 'Herzen']],
  ['bif', 'Bifröst-Gewand', ['Nur im Bifröst', 'Immer tragen']],
];
function svVar() { const v = save.svVar || (save.svVar = {}); for (const [k, , o] of SV_OPTS) if (!(v[k] >= 0 && v[k] < o.length)) v[k] = 0; return v; }
function svCode(v) { return SV_ID + '_' + SV_OPTS.map(([k]) => (v[k] | 0)).join(''); }
function svDecode(sx) { const m = /^sternauge_(\d{5})$/.exec(sx || ''); if (!m) return null; const v = {}; SV_OPTS.forEach(([k, , o], i) => { v[k] = Math.min(o.length - 1, +m[1][i]); }); return v; }
function svIsCode(o) { return o === SV_ID || /^sternauge_\d{5}$/.test(o || ''); }
let SV_FORCE_V = null;
function svOwn() { return typeof rlFree === 'function' && rlFree(); }
function svActive(o) {
  if (typeof COSM_FORCE !== 'undefined' && COSM_FORCE !== undefined) return COSM_FORCE === SV_ID;
  return !!o && o.id === save.outfit && save.cosmOn === SV_ID && svOwn();
}

/* ---------- Zeichnung ---------- */
function drawSvea(g, x, y, face, sc, st, V) {
  st = st || {}; V = V || SV_FORCE_V || svVar();
  const t = st.t || 0, mv = !!st.moving, walk = mv ? Math.sin(t * 14) : 0;
  const SKIN = '#f8e2cf', SKIN2 = '#e8c4a8';
  const [HB, HD, HL] = [['#3a2216', '#22130b', '#6a432a'], ['#6a2e16', '#3e180a', '#a0502a'], ['#1c1a1e', '#0a0a0c', '#3e3a44'], ['#c8964a', '#8a6028', '#ecc47a'], ['#b0501e', '#6e2a0c', '#e07a3a'], ['#d88a9a', '#9a5060', '#f4b8c4'], ['#6a3e9a', '#3a1e5e', '#9a6ad0'], ['#a8a8b4', '#6a6a78', '#e4e4ee']][V.hc | 0];
  const BAT = !!st.battle || (V.bif === 1 && (!!save.svBifSeen || !!st.preview)), bt = st.bt == null ? 9 : st.bt; // v4.5: Bifröst-Kampfgewand
  const [DRESS, DRESS2] = [['#8a5a32', '#5e3a1e'], ['#8a2a3a', '#5a1424'], ['#3e6a3a', '#24421e'], ['#2e3e6a', '#1a2444']][V.dress | 0], _d0 = 0, CORSET = BAT ? '#6a7890' : '#3a2214', COR1 = BAT ? '#f2f6fa' : '#4a2c1a', BLOUSE = '#fbf8f1', BL2 = '#ddd6ca', BOOT = '#3a2414', WINE = BAT ? '#ff4a8a' : '#7a1430';
  const RB = (o) => { const gr = g.createLinearGradient(-16, 0, 16, 0); for (let i = 0; i <= 6; i++) gr.addColorStop(i / 6, `hsl(${(i * 60 + t * 120 + (o || 0)) % 360},100%,62%)`); return gr; };
  const lin = (x0, y0, x1, y1, a, b) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; };
  g.save(); g.translate(x, y); g.scale(face * sc, sc);
  g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 1.3;
  g.fillStyle = 'rgba(0,0,0,.38)'; ell(g, 0, 17.2, 12.5, 4.6);
  const DN = st.dance > 0 && st.dance < 1 ? st.dance : 0; // v5.7: Sternentanz im Lager
  if (DN) { const tw = Math.sin(DN * Math.PI); g.translate(0, -Math.abs(Math.sin(DN * Math.PI * 3)) * 3.2 * tw); g.scale(Math.cos(DN * TAU * 2) * 0.8 + 0.2 * Math.sign(Math.cos(DN * TAU * 2) || 1), 1); }
  // kleine Sternaura
  const sfx_on = typeof GFX === 'undefined' || GFX.particles !== 0;
  const star = (sx, sy, r, rot, col, a) => { g.save(); g.globalAlpha *= a; g.translate(sx, sy); g.rotate(rot); g.beginPath(); if (V.aura === 1) { g.rotate(-rot * 0.85); g.moveTo(0, r * 0.9); g.bezierCurveTo(-r * 1.4, -r * 0.1, -r * 0.6, -r * 1.2, 0, -r * 0.4); g.bezierCurveTo(r * 0.6, -r * 1.2, r * 1.4, -r * 0.1, 0, r * 0.9); g.fillStyle = col; g.fill(); g.restore(); return; } for (let i = 0; i < 10; i++) { const an = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * 0.45 : r; g.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2); } g.closePath(); g.fillStyle = col; g.fill(); g.restore(); };
  g.save(); g.globalCompositeOperation = 'lighter';
  if (typeof glowSpr === 'function') { g.globalAlpha = 0.35 + Math.sin(t * 2.2) * 0.08; g.drawImage(glowSpr('#ff4a7a'), -24, -34, 48, 48); g.globalAlpha = 1; }
  const NS = sfx_on ? 6 : 3;
  for (let i = 0; i < NS; i++) { const a = t * 0.9 + i * TAU / NS, back = Math.sin(a) < 0; if (!back) continue;
    star(Math.cos(a) * 19, -8 + Math.sin(a) * 7, 2.2 + Math.sin(t * 4 + i) * 0.5, t * 2 + i, BAT ? `hsl(${(i * 60 + t * 120) % 360},100%,65%)` : i % 2 ? '#ffd86a' : '#ff6a9a', 0.75); }
  if (BAT) { // strahlende Regenbogen-Strahlen hinter Svea + Verwandlungsblitz
    for (let i = 0; i < 10; i++) { const a = t * 0.7 + i * TAU / 10, L = 30 + Math.sin(t * 3 + i) * 4;
      const gr = g.createRadialGradient(0, -6, 2, 0, -6, L); gr.addColorStop(0, `hsla(${(i * 36 + t * 90) % 360},100%,70%,.4)`); gr.addColorStop(1, `hsla(${(i * 36 + t * 90) % 360},100%,70%,0)`);
      g.beginPath(); g.moveTo(0, -6); g.lineTo(Math.cos(a - 0.055) * L, -6 + Math.sin(a - 0.055) * L); g.lineTo(Math.cos(a + 0.055) * L, -6 + Math.sin(a + 0.055) * L); g.closePath();
      g.fillStyle = gr; g.fill(); }
    if (typeof glowSpr === 'function') { g.globalAlpha = 0.45; g.drawImage(glowSpr('#ffffff'), -30, -40, 60, 60); g.globalAlpha = 1; }
    if (bt < 0.7) { const k = 1 - bt / 0.7; g.fillStyle = `rgba(255,255,255,${k * 0.85})`; g.beginPath(); g.arc(0, -6, 8 + bt * 60, 0, TAU); g.fill(); }
  }
  g.restore();
  const bob = mv ? -Math.abs(walk) * 1.3 : Math.sin(t * 2.5) * 0.5, sway = mv ? walk * 1.2 : Math.sin(t * 1.6) * 0.4;

  // v4.3: natürlicher Wolfcut aus einzelnen Strähnen (hinten, hinter dem Körper). Erst ein gemeinsamer Umriss, dann Füllung → saubere Silhouette, weiche Stufen
  const HC = 0.6; // Haarmitte (Scheitel)
  const strand = (rx, ry, tx, ty, w, bx, by) => { // spitz zulaufende, gebogene Strähne
    const dx = tx - rx, dy = ty - ry, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, mx = rx + dx * 0.5 + bx, my = ry + dy * 0.5 + by;
    g.moveTo(rx + nx * w, ry + ny * w); g.quadraticCurveTo(mx + nx * w * 0.85, my + ny * w * 0.85, tx, ty);
    g.quadraticCurveTo(mx - nx * w * 0.85, my - ny * w * 0.85, rx - nx * w, ry - ny * w); g.closePath();
  };
  const hairGroup = (parts, fill, ow) => { // parts: Funktionen, die je einen Teilpfad bauen
    g.strokeStyle = OL; g.lineWidth = ow; g.lineJoin = 'round';
    for (const p of parts) { g.beginPath(); p(); g.stroke(); }
    g.fillStyle = fill; for (const p of parts) { g.beginPath(); p(); g.fill(); }
    g.lineWidth = 1.3;
  };
  const wob = (i, a) => Math.sin(t * 2.4 + i * 1.9) * a + sway * 0.55 * a * 2; // Wind je Strähne
  g.save(); g.translate(0, bob); g.translate(1, 0); g.scale(0.88, 1); g.translate(-1, 0);
  {
    const back = [], lines = [];
    back.push(() => { g.ellipse(HC, -13.4, 13.7, 12, 0, 0, TAU); });          // Grundvolumen am Oberkopf
    for (const s of [-1, 1]) {
      const X = v => HC + s * v, k = s > 0 ? 7 : 0;
      // [Wurzel x,y, Spitze x,y, Breite, Biegung x,y, Wind]
      const L = [[4, -22.4, 12.2, -20.6, 3.2, 0.4, -1.2, 0.2], [8, -19.6, 15.4, -16.8, 3.2, 0.6, -1.1, 0.3],  // fluffige Krone, liegt flach an
        [10.6, -19, 17, -14.6, 3.4, 0.9, -1.2, 0.5], [11.8, -15, 16.8, -8, 3.3, 1.2, -0.3, 0.6],                   // kurze Stufe an Schläfe/Ohr
        [11.6, -11, 16.2, -0.8, 3.2, 1.3, 0, 0.75], [10, -8, 13.4, 2.4, 2.8, 0.9, 0, 0.8], [8, -6, 10.2, 1.6, 2.4, 0.4, 0, 0.7]]; // lange, fransige Spitzen
      L.forEach((q, i) => { const o = wob(i + k, q[7]);
        back.push(() => strand(X(q[0]), q[1], X(q[2]) + s * o, q[3] - Math.abs(o) * 0.25, q[4], s * q[5], q[6]));
        if (i >= 2) lines.push([X(q[0] + 0.4), q[1] + 1, X(q[2] - 0.9) + s * o * 0.8, q[3] - 1.4, s * q[5], q[6]]); });
    }
    hairGroup(back, lin(0, -28, 0, 3, HL, HD), 2.5);
    g.save(); g.beginPath(); g.ellipse(HC, -13.4, 13.7, 13.1, 0, 0, TAU); g.clip(); // Licht oben, Schatten unten
    g.fillStyle = 'rgba(20,10,4,.25)'; ell(g, HC, -2, 12, 6); g.restore();
    g.strokeStyle = 'rgba(34,19,11,.6)'; g.lineWidth = 0.55; g.lineCap = 'round';
    for (const [x1, y1, x2, y2, bx, by] of lines) { g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2) / 2 + bx, (y1 + y2) / 2 + by, x2, y2); g.stroke(); }
    g.save(); g.strokeStyle = 'rgba(214,150,96,.5)'; g.lineWidth = 0.9;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(HC + s * 1.6, -25.6); g.quadraticCurveTo(HC + s * 6.4, -26.6, HC + s * 10.4, -23.6); g.stroke(); }
    g.restore(); g.lineWidth = 1.3;
  }
  g.restore();

  // Körper schlanker: nur in der Breite gestaucht, Kopf bleibt rund
  const SLIM = 0.72; g.save(); g.scale(SLIM, 1);
  // Stiefel (gucken unter dem Rock hervor)
  const l1 = walk > 0 ? -walk * 2.2 : 0, l2 = walk < 0 ? walk * 2.2 : 0;
  for (const [bx, ly] of [[-9, l1], [2, l2]]) {
    rr(g, bx, 12.4 + ly, 7.8, 5.6, 2.4); fs(g, lin(0, 12.4 + ly, 0, 18 + ly, '#5a3a22', BOOT), OL);
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(bx + 0.6, 16.3 + ly, 6.6, 1.3);
    g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(bx + 1.4, 14.6 + ly, 2.6, 1.1);
    if (BAT) { rr(g, bx + 0.6, 12 + ly, 6.6, 2.8, 1); g.lineWidth = 0.9; fs(g, lin(0, 12 + ly, 0, 15 + ly, '#f2f6fa', '#7a889c'), OL); g.fillStyle = '#ffe08a'; circ(g, bx + 3.9, 13.4 + ly, 0.5); g.lineWidth = 1.3; }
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
  if (BAT) { // Rüstungsschöße: drei Stahlplatten hängen über dem Kleid
    for (const [px, rot] of [[-7.4, 0.12], [0.6, 0], [8.6, -0.12]]) { g.save(); g.translate(px + sway * 0.5, 7.6); g.rotate(rot + sway * 0.03);
      g.beginPath(); g.moveTo(-3.6, 0); g.lineTo(3.6, 0); g.lineTo(3.2, 4.6); g.quadraticCurveTo(0, 6, -3.2, 4.6); g.closePath(); g.lineWidth = 1.1; fs(g, lin(0, 0, 0, 6, '#f2f6fa', '#7a889c'), OL);
      g.strokeStyle = RB(px * 10); g.lineWidth = 0.6; g.beginPath(); g.moveTo(-2.8, 4.1); g.quadraticCurveTo(0, 5.2, 2.8, 4.1); g.stroke();
      g.fillStyle = '#ffe08a'; circ(g, -2.4, 1, 0.45); circ(g, 2.4, 1, 0.45); g.restore(); }
    g.lineWidth = 1.3; }
  g.strokeStyle = 'rgba(40,20,8,.45)'; g.lineWidth = 0.8; for (const xx of [-7, 0, 7]) { g.beginPath(); g.moveTo(xx, 7.6); g.quadraticCurveTo(xx + 0.6 + sway * 0.5, 11, xx + sway, 12.6); g.stroke(); } g.lineWidth = 1.3;

  // hinterer Arm (Puffärmel der Bluse)
  g.beginPath(); g.ellipse(-11, 0.5 + walk * 1.5, 4.8, 5.4, 0, 0, TAU); fs(g, lin(0, -5, 0, 6, BLOUSE, BL2), OL);
  rr(g, -14, 4 + walk * 1.5, 6, 1.8, 0.8); fs(g, DRESS2, OL);
  g.beginPath(); g.arc(-12, 6.6 + walk * 1.5, 2.6, 0, TAU); fs(g, SKIN, OL);
  if (BAT) { g.beginPath(); g.ellipse(-11, -2.6 + walk * 1.5, 5.4, 3.6, -0.15, Math.PI, TAU); g.closePath(); fs(g, lin(0, -6, 0, -2, '#f4f8fc', '#8a98ac'), OL);
    g.strokeStyle = RB(); g.lineWidth = 0.8; g.beginPath(); g.ellipse(-11, -2.6 + walk * 1.5, 4.4, 2.6, -0.15, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.lineWidth = 1.3; }

  // Mieder des Kleides
  g.beginPath(); g.ellipse(0, 0.5, 11.2, 7.6, 0, 0, TAU); fs(g, lin(0, -7, 0, 8, DRESS, DRESS2), OL);
  // flauschige Bluse im Ausschnitt
  g.beginPath(); g.moveTo(-6.5, -2); g.lineTo(8, -2); g.lineTo(6.8, 2.6); g.quadraticCurveTo(0.8, 3.8, -5.4, 2.6); g.closePath(); fs(g, BLOUSE, OL);
  g.fillStyle = BLOUSE; g.strokeStyle = BL2; g.lineWidth = 0.6;
  for (let i = 0; i < 6; i++) { const xx = -4.6 + i * 2.2; g.beginPath(); g.arc(xx, 2.9 + Math.sin(i * 1.7) * 0.25, 1.25, 0, Math.PI); g.fill(); g.stroke(); }
  g.lineWidth = 1.3;
  // dunkelbraunes Korsett mit Schnürung
  g.beginPath(); g.moveTo(-8.8, 2.8); g.quadraticCurveTo(1, 4.2, 10, 2.8); g.lineTo(10.6, 6.6); g.lineTo(1, 8.2); g.lineTo(-9.4, 6.6); g.closePath();
  fs(g, lin(0, 3, 0, 8, COR1, CORSET), OL);
  if (BAT) { g.save(); g.translate(1, 5.4); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.9 : 2.1; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = RB(40); g.fill(); g.lineWidth = 0.5; g.strokeStyle = OL; g.stroke(); g.restore(); g.lineWidth = 1.3; }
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
    const out = ex === Math.min(NX, SX) ? -1 : 1, blink = (t % 4.3) < 0.13, lid = (xx) => blink ? -8.7 : -11.75 - out * (xx - ex) * 0.12; // Lid leicht schräg = verschmitzt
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
  // v4.3 vordere Haare: fransige Seitensträhnen + weicher Vorhang-Pony, Stirn oben herzförmig
  {
    const c = HC, X = (s, v) => c + s * v, puff = Math.sin(t * 2.2) * 0.15;
    const fw = (i, a) => Math.sin(t * 2.7 + i * 1.6) * a + sway * 0.4 * a * 2;
    // Seitensträhnen (Wolfcut-Fransen am Gesicht)
    const side = [], sl = [];
    for (const s of [-1, 1]) { const k = s > 0 ? 5 : 0;
      for (const [i, q] of [[0, [8.8, -18, 11.8, -3.8, 2.4, 1.5, 0, 0.5]], [1, [10.4, -12.4, 14.2, -5.2, 1.8, 0.6, 0.5, 0.6]], [2, [7.8, -16.6, 9.8, -8.4, 1.5, 0.9, 0, 0.35]]]) {
        const o = fw(i + k, q[7]);
        side.push(() => strand(X(s, q[0]), q[1], X(s, q[2]) + s * o, q[3], q[4], s * q[5], q[6]));
        if (i === 0) sl.push([X(s, q[0] + 0.4), q[1] + 1.4, X(s, q[2] - 0.4) + s * o, q[3] - 1.6, s * q[5]]); } }
    hairGroup(side, lin(0, -18, 0, -2, HL, HB), 2.2);
    const PY = 1.6, PW = 0.88; g.save(); g.translate(c, PY); g.scale(PW, 1); g.translate(-c, 0); // Pony tiefer & etwas schmaler
    // Pony mit Schwung & Tiefe: Vorhänge aus Strähnenbüscheln, oben Volumen am Ansatz statt glatter Kuppel
    // Tiefe 1: weicher Schatten auf der Stirn unter dem Pony
    g.save(); g.beginPath(); g.arc(0, -10, 9.4, 0, TAU); g.clip();
    const sh = g.createLinearGradient(0, -20, 0, -14.6); sh.addColorStop(0, 'rgba(120,58,36,.26)'); sh.addColorStop(1, 'rgba(120,58,36,0)');
    g.fillStyle = sh; g.fillRect(-12, -20, 26, 5.4); g.restore();
    const curtain = (s, o) => { // Umriss eines Vorhangs: Ansatz hebt sich am Scheitel, zwei Büschel-Wellen, dann Schwung zur Schläfe
      g.moveTo(c, -24.3 - puff);
      g.bezierCurveTo(X(s, 1), -25.4 - puff, X(s, 3.4), -25.9 - puff, X(s, 5.3), -25.3); // Ansatz, flach anliegend
      g.quadraticCurveTo(X(s, 6), -24.8, X(s, 6.9), -24.9);                            // kleine Kerbe zwischen den Büscheln
      g.bezierCurveTo(X(s, 8.7), -25.3, X(s, 10.9), -24.4, X(s, 11.8), -22.4);           // zweites Büschel
      g.bezierCurveTo(X(s, 12.8), -20.8, X(s, 13.4), -18, X(s, 12.8), -14.6);       // Schwung hinab
      g.quadraticCurveTo(X(s, 13), -13.2, X(s, 13.9) + s * o, -13.3);              // Spitze rollt nach außen
      g.quadraticCurveTo(X(s, 12.3), -12.8, X(s, 11.4), -13.9);
      g.bezierCurveTo(X(s, 10.2), -15.6, X(s, 8.2), -18.8, X(s, 4.6), -19.5);        // Bogen: viel Stirn frei
      g.bezierCurveTo(X(s, 3), -19.8, X(s, 1.6), -20.2, X(s, 0.8), -19.7);           // Herzbogen
      g.quadraticCurveTo(X(s, 0.3), -19.2, c, -18.8); g.closePath(); };
    const fr = [];
    for (const s of [-1, 1]) { const k = s > 0 ? 6 : 0, o = fw(k, 0.45);
      fr.push(() => curtain(s, o));
      fr.push(() => strand(X(s, 9.4), -21, X(s, 12) + s * o * 0.7, -14.2, 1.5, s * 0.9, -0.6));   // Stufe zur Schläfe
    }
    hairGroup(fr, lin(0, -27, 0, -12, '#5c3a24', HB), 1.7);
    // Tiefe 2: dunkler zum Rand & zum Ansatz hin, im Vorhang geclippt
    for (const s of [-1, 1]) { g.save(); g.beginPath(); curtain(s, s > 0 ? fw(6, 0.45) : fw(0, 0.45)); g.clip();
      g.strokeStyle = 'rgba(20,10,4,.22)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(X(s, 11.4), -13.9);
      g.bezierCurveTo(X(s, 10.2), -15.6, X(s, 8.2), -18.8, X(s, 4.6), -19.5); g.bezierCurveTo(X(s, 3), -19.8, X(s, 1.6), -20.2, X(s, 0.8), -19.7); g.stroke();
      g.fillStyle = 'rgba(20,10,4,.22)'; ell(g, X(s, 0.6), -24, 1.8, 2.6); g.restore(); }
    // Fluss: S-förmige Strähnenlinien vom Scheitel zu den Spitzen
    g.lineCap = 'round';
    for (const s of [-1, 1]) {
      for (const [x1, y1, c1x, c1y, c2x, c2y, x2, y2, al] of [[0.9, -23.6, 4.4, -24.2, 8.8, -20.6, 11.2, -15, .36], [0.8, -21.6, 3.8, -22, 7.6, -20, 9, -17, .28], [2.6, -24.6, 7, -24.6, 11.4, -21, 12.6, -16, .36]]) {
        g.strokeStyle = `rgba(34,19,11,${al})`; g.lineWidth = 0.5;
        g.beginPath(); g.moveTo(X(s, x1), y1); g.bezierCurveTo(X(s, c1x), c1y, X(s, c2x), c2y, X(s, x2), y2); g.stroke(); } }
    g.strokeStyle = 'rgba(34,19,11,.35)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(c, -24); g.lineTo(c, -23.1); g.stroke(); // feiner Scheitel
    // v4.5: Herz-Juwel im Pony – glüht bei Kills auf, im Bifröst leuchtet es im Regenbogen
    { const hb = () => { g.beginPath(); g.moveTo(c, -19); g.bezierCurveTo(X(1, 1.4), -19.9, X(1, 3), -20.9, X(1, 2.5), -22.2); g.bezierCurveTo(X(1, 2), -23.2, X(1, 0.6), -23.1, c, -22.1);
        g.bezierCurveTo(X(-1, 0.6), -23.1, X(-1, 2), -23.2, X(-1, 2.5), -22.2); g.bezierCurveTo(X(-1, 3), -20.9, X(-1, 1.4), -19.9, c, -19); g.closePath(); };
      const JW = [['#ff9ac0', '#ff5a8a', '#8a0a34', '255,90,140'], ['#fff0a0', '#ffc83a', '#8a5a0a', '255,200,80'], ['#a0ffc0', '#2ad07a', '#0a5a2a', '80,230,140'], ['#a0d0ff', '#3a7aff', '#0a2a7a', '90,150,255']][V.jw | 0];
      if (V.jw === 4 && !BAT) { } else {
      const gl = Math.min(1.6, (st.glow || 0)) + (BAT ? 0.8 : 0), pulse = 0.5 + Math.sin(t * 3) * 0.5;
      g.save(); g.globalCompositeOperation = 'lighter'; // Leuchten
      const R0 = 3 + gl * 3 + pulse * 0.6, grd = g.createRadialGradient(c, -21, 0.5, c, -21, R0);
      grd.addColorStop(0, BAT ? `hsla(${(t * 160) % 360},100%,70%,${0.55 + pulse * 0.2})` : `rgba(${JW[3]},${0.18 + gl * 0.4})`); grd.addColorStop(1, `rgba(${JW[3]},0)`);
      g.fillStyle = grd; g.beginPath(); g.arc(c, -21, R0, 0, TAU); g.fill(); g.restore();
      hb(); if (BAT) { const gr = g.createLinearGradient(c - 3, -23, c + 3, -19); for (let i = 0; i <= 6; i++) gr.addColorStop(i / 6, `hsl(${(i * 60 + t * 160) % 360},100%,62%)`); g.fillStyle = gr; }
      else { const gr = g.createLinearGradient(c, -23.2, c, -19); gr.addColorStop(0, gl > 0.2 ? JW[0] : JW[1]); gr.addColorStop(1, JW[2]); g.fillStyle = gr; }
      g.fill(); g.strokeStyle = OL; g.lineWidth = 0.6; g.stroke();
      g.save(); hb(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 0.3; // Facetten
      g.beginPath(); g.moveTo(c, -22.1); g.lineTo(c, -19); g.moveTo(X(-1, 2.6), -21.6); g.lineTo(c, -20.6); g.lineTo(X(1, 2.6), -21.6); g.stroke();
      g.fillStyle = `rgba(255,255,255,${0.6 + gl * 0.2})`; ell(g, X(-1, 1.3), -22, 0.6, 0.4); g.restore();
      if (gl > 0.3 || BAT) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = BAT ? `hsla(${(t * 200) % 360},100%,80%,.8)` : `rgba(255,200,220,${Math.min(0.8, gl * 0.5)})`; g.lineWidth = 0.35; // Funkeln
        const f = 1.4 + Math.sin(t * 9) * 0.5; ln(g, c - f * 1.6, -21, c + f * 1.6, -21); ln(g, c, -21 - f * 1.6, c, -21 + f * 1.6); g.restore(); } } }
    g.restore();
    for (const [x1, y1, x2, y2, bx] of sl) { g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2) / 2 + bx, (y1 + y2) / 2, x2, y2); g.stroke(); }
    g.save(); g.translate(c, PY); g.scale(PW, 1); g.translate(-c, 0);
    // Glanz: gebrochenes Lichtband, folgt der Wölbung der Strähnen
    g.save(); g.lineCap = 'round';
    for (const s of [-1, 1]) {
      for (const [x1, y1, cx, cy, x2, y2] of [[1.2, -23.4, 3, -24.6, 5, -23.8], [7, -23.6, 9.4, -23.8, 10.8, -21.2]]) {
        g.beginPath(); g.moveTo(X(s, x1), y1); g.quadraticCurveTo(X(s, cx), cy, X(s, x2), y2);
        g.strokeStyle = 'rgba(170,112,70,.3)'; g.lineWidth = 1.4; g.stroke();
        g.strokeStyle = 'rgba(205,150,104,.4)'; g.lineWidth = 0.5; g.stroke(); } }
    // ein, zwei lose Härchen oben (wehen leicht)
    g.strokeStyle = 'rgba(40,22,12,.4)'; g.lineWidth = 0.4;
    for (const s of [-1, 1]) { const f = Math.sin(t * 2 + (s > 0 ? 1.7 : 0)) * 0.5;
      g.beginPath(); g.moveTo(X(s, 4.2), -25.9); g.bezierCurveTo(X(s, 5.6), -27.6 + f, X(s, 8), -27.6 + f, X(s, 9.6) + s * f, -26.2); g.stroke(); }
    g.restore();
    g.strokeStyle = 'rgba(214,150,96,.4)'; g.lineWidth = 0.7; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(X(s, 10.6), -14); g.quadraticCurveTo(X(s, 11.8), -10.4, X(s, 11.6), -7.6); g.stroke(); }
    g.restore(); g.lineWidth = 1.3;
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
  if (BAT) { g.beginPath(); g.ellipse(2.4, -2.2, 5.6, 3.6, 0.1, Math.PI, TAU); g.closePath(); fs(g, lin(0, -6, 0, -2, '#f4f8fc', '#8a98ac'), OL);
    g.strokeStyle = RB(90); g.lineWidth = 0.8; g.beginPath(); g.ellipse(2.4, -2.2, 4.6, 2.6, 0.1, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.fillStyle = '#ffe08a'; circ(g, 2.4, -4.6, 0.8); g.lineWidth = 1.3; }
  rr(g, 5.6, -2.4, 1.8, 4.8, 0.7); fs(g, DRESS2, OL);
  g.beginPath(); g.arc(7.6, 1, 2.8, 0, TAU); fs(g, SKIN, OL);
  g.restore();
  // Sternaura vorne
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < NS; i++) { const a = t * 0.9 + i * TAU / NS; if (Math.sin(a) < 0) continue;
    star(Math.cos(a) * 19, -8 + Math.sin(a) * 7, 2.4 + Math.sin(t * 4 + i) * 0.5, t * 2 + i, BAT ? `hsl(${(i * 60 + t * 120) % 360},100%,65%)` : i % 2 ? '#ffd86a' : '#ff6a9a', 0.9); }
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
    const inRun = typeof run !== 'undefined' && run && (state === 'play' || state === 'pause' || state === 'levelup');
    if (inRun) { s.glow = svGlowNow(); if (run.buff && run.buff.bif) { s.battle = true; s.bt = time - (run.buff.bifT || 0); } }
    else if (SV_HOME) { const c = ((time % SV_CYC) + SV_CYC) % SV_CYC; if (c > 3 && c < 3 + SV_DLEN) s.dance = (c - 3) / SV_DLEN; }
    drawSvea(g, x, y, face, sc, s);
  };
  const _hh = drawHomeHero;
  drawHomeHero = function () { SV_HOME = true; try { _hh(); } finally { SV_HOME = false; } };
}
/* v5.7: Svea tanzt im Lager ab und zu eine Sternen-Pirouette */
let SV_HOME = false; const SV_CYC = 24, SV_DLEN = 2.4;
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
      <div class="btnrow"><button class="btn ${on ? '' : 'green'}" data-svc="1">${on ? 'Ablegen' : 'Anlegen'}</button><button class="btn gold" data-svx="1">⭐ Anpassen</button></div>`;
    grid.prepend(card);
    card.querySelector('[data-svx]').onclick = () => { sfx('click'); svOpenCustom(); };
    if (typeof fixIcons === 'function') fixIcons(card);
    card.querySelector('[data-svc]').onclick = () => { save.cosmOn = save.cosmOn === SV_ID ? null : SV_ID; persist(); sfx('buy'); updateMenu(); renderPage(); svPush(); };
    gmPaintCosm(card);
  };
}

function svPaint(root) {
  (root || document).querySelectorAll('canvas.svv').forEach(c => {
    if (c._vis !== undefined && !cvVisible(c)) return; cvVisible(c);
    const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); const eq = equippedItem(), m = c.dataset.m;
    const st = { t: time, weapon: eq.type, metal: RARITY[eq.rar].metal, preview: true };
    if (m === 'bif') { st.battle = true; st.bt = 9; } if (m === 'dance') { const k = (time % 3.2) / 2.4; if (k < 1) st.dance = k; }
    try { drawSvea(g, c.width / 2, c.height * 0.66, 1, c.width / 46, st, svVar()); } catch (e) { }
  });
}
function svOpenCustom() {
  const V = svVar();
  const rows = SV_OPTS.map(([k, title, opts]) => `<div class="ttRow"><b>${title}</b><div class="ttChips">${opts.map((o, i) => `<button class="ttChip${V[k] === i ? ' on' : ''}" data-k="${k}" data-i="${i}">${o}</button>`).join('')}</div></div>`).join('');
  showPanel('Svea Sternauge anpassen', `<div class="ttPrev"><div><canvas class="svv" width="150" height="150"></canvas><span class="small">Lager</span></div><div><canvas class="svv" data-m="dance" width="150" height="150"></canvas><span class="small">Tanz</span></div><div><canvas class="svv" data-m="bif" width="150" height="150"></canvas><span class="small">Bifröst</span></div></div>
    <div class="ttRows">${rows}</div>${save.svBifSeen ? '' : '<div class="small center">„Immer tragen“ wird freigeschaltet, sobald Svea einmal durch den Bifröst gegangen ist.</div>'}<div class="btnrow"><button class="btn" id="svRand">🎲 Zufällig</button></div>`, [{ label: 'Fertig', cls: 'gold', fn: () => { hidePanel(); renderPage(); svPush(); } }]);
  const pb = $('panelBody');
  const upd = () => { pb.querySelectorAll('.ttChip').forEach(b => b.classList.toggle('on', V[b.dataset.k] === +b.dataset.i)); persist(); };
  pb.querySelectorAll('.ttChip').forEach(b => b.onclick = () => { if (b.dataset.k === 'bif' && +b.dataset.i === 1 && !save.svBifSeen) { sfx('hurt'); toastMenu('Erst einmal mit Svea durch den Bifröst gehen!'); return; } V[b.dataset.k] = +b.dataset.i; sfx('click'); upd(); });
  $('svRand').onclick = () => { for (const [k, , o] of SV_OPTS) if (k !== 'bif') V[k] = Math.floor(Math.random() * o.length); sfx('magic'); upd(); };
  const loop = () => { if ($('panel').classList.contains('hidden') || !pb.querySelector('.svv')) return; svPaint(pb); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}

/* ---------- Rangliste: kukus Skin auch für alle anderen sichtbar ---------- */
{
  const _raw = rlRaw;
  rlRaw = function () { const r = _raw.apply(this, arguments); if (save.cosmOn === SV_ID && svOwn()) r.outfit = svCode(svVar()); return r; };
  const _dw = rlDwarf;
  rlDwarf = function (e, size, cls) {
    const mine = svOwn() && save.cosmOn === SV_ID;
    const nm = e && e.name ? String(e.name).trim().toLowerCase() : '', own = !!(save.rl && save.rl.name) && nm === String(save.rl.name).trim().toLowerCase();
    const isSv = !!e && (e.name ? (svIsCode(e.outfit) && RL_FREE.includes(nm)) || (own && mine) : mine && (svIsCode(e.outfit) || e.outfit === save.outfit)); // nur wenn kuku den Skin trägt
    if (!isSv) return _dw(e, size, cls);
    const wt = WTYPES[e.wtype] ? e.wtype : 'pick';
    return `<canvas class="rlDw ${cls || ''}" width="${size}" height="${size}" data-o="${SV_ID}" data-v="${own || !e.name ? svCode(svVar()) : (svIsCode(e.outfit) ? e.outfit : '')}" data-wt="${wt}" data-wr="${Math.max(0, Math.min(4, e.wrar | 0))}"></canvas>`;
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

/* ---------- v4.5: Juwel glüht bei Kills, Bifröst verwandelt Svea ---------- */
let svGlowV = 0, svGlowT = 0;
function svGlowNow() { return svGlowV * Math.exp(-(time - svGlowT) * 1.6); }
{
  const _ke = killEnemy;
  killEnemy = function (e) { const r = _ke.apply(this, arguments); svGlowV = Math.min(1.6, svGlowNow() + 0.4); svGlowT = time; return r; };
  if (typeof bifrostHit === 'function') {
    const _bh = bifrostHit;
    bifrostHit = function () {
      const r = _bh.apply(this, arguments);
      if (run && run.buff) { run.buff.bif = true; run.buff.bifT = time;
        if (svActive(outfitObj())) { if (!save.svBifSeen) { save.svBifSeen = 1; persist(); } toast('{star} Svea erstrahlt im Bifröst-Kampfgewand!', '#ffb0e0');
          for (let i = 0; i < 40; i++) { const a = rand(0, TAU), v = rand(60, 220); parts.push({ x: p.x, y: p.y - 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.9, max: 0.9, col: pick(RAINBOW6), size: rand(2, 3.5) }); } } }
      return r;
    };
  }
}
