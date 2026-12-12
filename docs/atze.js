'use strict';
/* ================= v5.0: Persönlicher Skin „Tiefton-Atze“ – nur für den Zwerg Cookie, frei anpassbar ================= */
const TT_ID = 'atze';
const TT_OWN = ['cookie'];
const TT = { name: 'Tiefton-Atze', rar: 4, desc: 'Persönlicher Skin – Bassist mit zerzausten Haaren, Goldbrille und Bass auf dem Rücken. Frei anpassbar.' };
// Anpassbare Teile: [Schlüssel, Titel, Optionen]
const TT_OPTS = [
  ['hair', 'Frisur', ['Vokuhila', 'Kurz & zerzaust']],
  ['hc', 'Haarfarbe', ['Platinblond', 'Honigblond', 'Dunkelblond', 'Braun', 'Kupferrot', 'Schwarz', 'Pink', 'Türkis', 'Lila', 'Regenbogen']],
  ['hat', 'Kopf', ['Nichts', 'Pelzmütze mit Schwanz', 'Häkel-Barett', 'Kopfhörer']],
  ['top', 'Oberteil', ['Wirbel-Fleece', 'Schwarzer Hoodie', 'Trikot']],
  ['gl', 'Brille', ['Runde Goldbrille', 'Keine']],
  ['beard', 'Bart', ['Schnurrbart + Kinnbart', 'Nur Schnurrbart', 'Schnurrbart + Stoppeln']],
  ['col', 'Bass-Farbe', ['Schwarz', 'Sunburst', 'Kirschrot', 'Natur']],
  ['carry', 'Bass tragen', ['Im Gigbag', 'Offen umgehängt']],
];
function ttOwn() { const n = String((save.rl && save.rl.name) || '').trim().toLowerCase(); return TT_OWN.includes(n); }
function ttVar() {
  const v = save.ttVar || (save.ttVar = {});
  if (v.hc === undefined && v.hair !== undefined) { const o = v.hair | 0; v.hc = [1, 2, 0][o] || 0; v.hair = o === 2 ? 1 : 0; } // alte 5.0-Auswahl übernehmen
  for (const [k, , o] of TT_OPTS) if (!(v[k] >= 0 && v[k] < o.length)) v[k] = 0;
  return v;
}
function ttCode(v) { return TT_ID + '_' + TT_OPTS.map(([k]) => (v[k] | 0)).join(''); }
function ttDecode(s) {
  let m = /^atze_(\d{8})$/.exec(s || ''), d;
  if (m) d = m[1]; else { m = /^atze_(\d{7})$/.exec(s || ''); if (!m) return null; const o = +m[1][0]; d = (o === 2 ? '1' : '0') + ([1, 2, 0][o] || 0) + m[1].slice(1); }
  const v = {}; TT_OPTS.forEach(([k, , o], i) => { v[k] = Math.min(o.length - 1, +d[i]); }); return v;
}
function ttActive(o) {
  if (typeof COSM_FORCE !== 'undefined' && COSM_FORCE !== undefined) return COSM_FORCE === TT_ID;
  return !!o && o.id === save.outfit && save.cosmOn === TT_ID && ttOwn();
}
let TT_JAM = false, TT_FORCE_V = null, ttGlowV = 0, ttGlowT = 0;
function ttGlowNow() { return ttGlowV * Math.exp(-(time - ttGlowT) * 1.8); }

/* ---------- Zeichnung ---------- */
function ttNote(g, x, y, s, col, a, rot, dbl) {
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot || 0); g.scale(s, s);
  g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 0.9;
  g.beginPath(); g.ellipse(0, 0, 1.6, 1.15, -0.4, 0, TAU); g.fill();
  if (dbl) { g.beginPath(); g.ellipse(4.2, -0.8, 1.6, 1.15, -0.4, 0, TAU); g.fill(); ln(g, 1.4, -0.4, 1.4, -6.4); ln(g, 5.6, -1.2, 5.6, -7.2); g.lineWidth = 1.4; ln(g, 1.4, -6.2, 5.6, -7); }
  else { ln(g, 1.4, -0.4, 1.4, -6.4); g.beginPath(); g.moveTo(1.4, -6.4); g.quadraticCurveTo(4, -5.2, 3.4, -2.6); g.stroke(); }
  g.restore();
}
// Fleece-Muster: dichte, weiße Kringel auf Aubergine, einmal vorgerendert (schnell)
let ttFleeceCv = null;
function ttFleece(g) {
  try {
    if (!ttFleeceCv) {
      const S = 6, N = 30, c = document.createElement('canvas'); c.width = c.height = N * S; const x = c.getContext('2d');
      x.fillStyle = '#4c1a36'; x.fillRect(0, 0, c.width, c.height);
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      x.lineCap = 'round'; x.lineJoin = 'round';
      const worm = (x0, y0, a0, len, col, w) => { x.strokeStyle = col; x.lineWidth = w * S; x.beginPath(); let px = x0, py = y0, a = a0; x.moveTo(px * S, py * S);
        for (let i = 0; i < len; i++) { a += (rnd() - 0.5) * 1.6 + Math.sin(i * 0.9) * 0.5; px += Math.cos(a) * 0.8; py += Math.sin(a) * 0.8; x.lineTo(px * S, py * S); } x.stroke(); };
      for (let k = 0; k < 2; k++) for (let i = 0; i < 26; i++) { const x0 = rnd() * N, y0 = rnd() * N, a = rnd() * TAU, L = 6 + rnd() * 9;
        for (const [dx, dy] of [[0, 0], [N, 0], [-N, 0], [0, N], [0, -N]]) { seed += 0; }
        const s0 = seed; for (const [dx, dy] of [[0, 0], [N, 0], [-N, 0], [0, N], [0, -N], [N, N], [-N, -N], [N, -N], [-N, N]]) { seed = s0; worm(x0 + dx, y0 + dy, a, L, k ? 'rgba(244,228,248,.95)' : 'rgba(200,160,214,.55)', k ? 0.85 : 1.5); } }
      // Fleece-Flausch
      for (let i = 0; i < 900; i++) { x.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.12)'; x.fillRect(rnd() * c.width, rnd() * c.height, 2, 2); }
      ttFleeceCv = c;
    }
    const p = g.createPattern(ttFleeceCv, 'repeat'); if (p && p.setTransform) p.setTransform(new DOMMatrix().scale(1 / 6)); return p;
  } catch (e) { return null; }
}
// Beat: 104 BPM – kurzer Kick, dann Abklingen
const TT_BPM = 104, TT_P = 60 / TT_BPM;
function ttKick(t) { const ph = ((t % TT_P) + TT_P) % TT_P / TT_P; return Math.exp(-ph * 6.5); }
// Notenblatt-Aura: fünf Notenlinien als Band um den Zwerg, pulsiert im Beat, Noten hüpfen darauf
function ttStaff(g, t, front, glow, lite) {
  const kick = ttKick(t), R = 21 * (1 + kick * 0.07), RY = 5.6 * (1 + kick * 0.06), CY = -3, amp = 0.4 + kick * 0.9 + glow * 1.3;
  const tilt = -0.12, wave = a => Math.sin(a * 3 - t * 3.2) * amp;
  const P = (a, k) => { const x = Math.cos(a) * R, y = CY + Math.sin(a) * RY + x * tilt + wave(a) + k * (1.3 + kick * 0.25); return [x, y]; };
  const ok = a => (Math.sin(a) >= 0) === front;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  const base = (front ? 0.26 : 0.14) + kick * 0.18 + glow * 0.15, steps = lite ? 24 : 40;
  for (let k = -2; k <= 2; k++) {
    g.strokeStyle = `rgba(${k % 2 ? '255,216,120' : '214,170,255'},${Math.min(1, base)})`; g.lineWidth = 0.32 + kick * 0.15;
    g.beginPath(); let on = false;
    for (let i = 0; i <= steps; i++) { const a = i / steps * TAU, [x, y] = P(a, k);
      if (ok(a)) { if (on) g.lineTo(x, y); else { g.moveTo(x, y); on = true; } } else on = false; }
    g.stroke();
  }
  g.strokeStyle = `rgba(230,210,255,${base})`; g.lineWidth = 0.4;
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.4; if (!ok(a)) continue; const [x1, y1] = P(a, -2), [x2, y2] = P(a, 2); ln(g, x1, y1, x2, y2); }
  const N = lite ? 3 : 5;
  for (let i = 0; i < N; i++) {
    const a = (t * 0.55 + i * TAU / N) % TAU; if (!ok(a)) continue;
    const pos = [-2, -1.5, 0, 1, 0.5, -0.5, 1.5][i % 7], [x, y] = P(a, pos), hop = kick * (0.8 + (i % 3) * 0.4);
    ttNote(g, x, y - hop, 0.52 + kick * 0.08, i % 2 ? '#ffe08a' : '#e4c4ff', front ? 0.7 : 0.35, -0.1 + kick * 0.15 * (i % 2 ? 1 : -1), i % 3 === 0);
  }
  { const a = (t * 0.55 + 0.25) % TAU; if (ok(a)) { const [x, y] = P(a, 0); g.strokeStyle = front ? 'rgba(255,240,192,.7)' : 'rgba(255,240,192,.35)'; g.lineWidth = 0.5;
    g.beginPath(); g.moveTo(x + 0.4, y + 4.4); g.quadraticCurveTo(x - 1.4, y + 5, x - 0.8, y + 3.6); g.lineTo(x + 0.6, y - 4.4); g.quadraticCurveTo(x + 2, y - 6.4, x + 0.6, y - 6.2);
    g.quadraticCurveTo(x - 1.6, y - 4, x + 0.4, y - 1); g.quadraticCurveTo(x + 2.4, y + 1.6, x, y + 2); g.quadraticCurveTo(x - 2, y + 1.8, x - 1.6, y); g.quadraticCurveTo(x - 1, y - 1.6, x + 0.8, y - 1.6); g.stroke(); } }
  g.restore();
}
// Bass, senkrecht gezeichnet: unten y=0, Kopfplatte oben bei y≈-49
function ttBass(g, col, t, bag) {
  const lin = (y0, y1, a, b) => { const gr = g.createLinearGradient(-8, y0, 8, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; };
  if (bag) { // schwarzer Gigbag
    g.beginPath(); g.moveTo(-7.4, -3); g.quadraticCurveTo(-8.4, 2, 0, 2.4); g.quadraticCurveTo(8.4, 2, 7.4, -3);
    g.quadraticCurveTo(7.8, -14, 6.4, -18); g.quadraticCurveTo(3.4, -22, 3.2, -25); g.lineTo(3.2, -41); g.quadraticCurveTo(4.6, -42, 4.4, -46); g.quadraticCurveTo(4, -50.5, 0, -50.5);
    g.quadraticCurveTo(-4, -50.5, -4.4, -46); g.quadraticCurveTo(-4.6, -42, -3.2, -41); g.lineTo(-3.2, -25); g.quadraticCurveTo(-3.4, -22, -6.4, -18); g.quadraticCurveTo(-7.8, -14, -7.4, -3); g.closePath();
    fs(g, lin(0, -50, '#3a3a44', '#121216'), OL);
    g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-5.6, -2); g.quadraticCurveTo(-6.4, -12, -5, -17); g.stroke(); ln(g, -2.2, -26, -2.2, -40);
    g.strokeStyle = '#8a8a96'; g.lineWidth = 0.5; g.setLineDash([0.8, 0.7]); g.beginPath(); g.moveTo(0, 1.6); g.lineTo(0, -49); g.stroke(); g.setLineDash([]);
    rr(g, -5, -14, 10, 9, 2); g.lineWidth = 0.9; fs(g, '#1c1c22', OL); // Fronttasche
    g.strokeStyle = '#8a8a96'; g.lineWidth = 0.45; ln(g, -4, -12.2, 4, -12.2);
    g.fillStyle = '#c8c8d0'; rr(g, 3.4, -13, 1, 2.2, 0.4); g.fill();
    rr(g, -2.4, -22.4, 4.8, 1.6, 0.8); g.lineWidth = 0.7; fs(g, '#2a2a30', OL); // Griff
    g.fillStyle = '#e8e8ee'; g.font = '700 2.2px system-ui'; g.textAlign = 'center'; g.fillText('BASS', 0, -7.4);
    g.lineWidth = 1.3; return;
  }
  const C = [['#2a2a32', '#0c0c10'], null, ['#d8283a', '#6a0814'], ['#f0cc8a', '#b07a3e']][col] || ['#2a2a32', '#0c0c10'];
  // Korpus: versetzte Doppel-Cutaways (eigene Form)
  const body = () => { g.beginPath(); g.moveTo(0, 1.6); g.bezierCurveTo(-9, 1.8, -9.6, -6, -6.4, -9); g.bezierCurveTo(-5.4, -10, -6.8, -13, -7.6, -17.6);
    g.quadraticCurveTo(-6, -19.4, -4.4, -16.4); g.quadraticCurveTo(-3, -14.2, 0, -14.2); g.quadraticCurveTo(3, -14.2, 4.2, -15.4); g.quadraticCurveTo(5.6, -16.4, 6.6, -14.4);
    g.bezierCurveTo(7.6, -12, 5.6, -10, 6.6, -8.4); g.bezierCurveTo(9.8, -5.4, 8.6, 1.6, 0, 1.6); g.closePath(); };
  body();
  if (col === 1) { const gr = g.createRadialGradient(0, -5, 1, 0, -6, 11); gr.addColorStop(0, '#ffcc4a'); gr.addColorStop(0.55, '#d0601a'); gr.addColorStop(1, '#2a0a04'); g.fillStyle = gr; }
  else g.fillStyle = lin(-16, 2, C[0], C[1]);
  g.fill(); g.strokeStyle = OL; g.lineWidth = 1.2; g.stroke();
  g.save(); body(); g.clip(); g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.ellipse(-3.4, -8, 2.2, 7, -0.25, 0, TAU); g.fill(); g.restore();
  // Schlagbrett
  g.beginPath(); g.moveTo(-1.6, -14.2); g.quadraticCurveTo(-5.4, -12, -5, -7.6); g.quadraticCurveTo(-4.6, -5, -1.4, -4.2); g.lineTo(-1.4, -14); g.closePath();
  g.lineWidth = 0.6; fs(g, col === 0 ? '#f4f0e6' : '#1e1a18', OL);
  // Tonabnehmer, Steg, Regler
  rr(g, -3.2, -11.6, 6.4, 2.2, 0.8); fs(g, '#121214', OL); rr(g, -3.2, -6.8, 6.4, 2.2, 0.8); fs(g, '#121214', OL);
  g.fillStyle = '#9a9aa4'; for (const yy of [-10.5, -5.7]) for (let i = 0; i < 4; i++) circ(g, -1.8 + i * 1.2, yy, 0.3);
  rr(g, -3, -2.6, 6, 2, 0.5); fs(g, lin(-3, -1, '#f2f2f6', '#8a8a94'), OL);
  g.fillStyle = '#e8e2d0'; for (const [kx, ky] of [[4.6, -4.4], [5.4, -2]]) { g.beginPath(); g.arc(kx, ky, 0.9, 0, TAU); fs(g, '#d8d8de', OL); }
  // Hals & Bünde
  rr(g, -1.6, -42.4, 3.2, 29, 0.6); g.lineWidth = 0.9; fs(g, lin(-42, -13, '#d8a26a', '#9a6436'), OL);
  g.strokeStyle = 'rgba(230,230,236,.85)'; g.lineWidth = 0.35; for (let i = 0; i < 9; i++) { const yy = -40.6 + i * i * 0.21 + i * 1.2; ln(g, -1.4, yy, 1.4, yy); }
  g.fillStyle = '#f4f0e6'; for (const yy of [-36.4, -32.4, -28, -24.6]) circ(g, 0, yy, 0.35);
  // Kopfplatte mit 4 Mechaniken
  g.beginPath(); g.moveTo(-1.6, -42.2); g.lineTo(-2, -49.6); g.quadraticCurveTo(0, -51.4, 2.8, -50.2); g.lineTo(1.6, -42.2); g.closePath(); g.lineWidth = 0.9; fs(g, col === 3 ? '#c8925a' : C[1], OL);
  for (let i = 0; i < 4; i++) { const yy = -43.6 - i * 1.7; g.beginPath(); g.arc(-2.6, yy, 0.75, 0, TAU); g.lineWidth = 0.5; fs(g, '#d8d8e0', OL); }
  // Saiten
  g.strokeStyle = 'rgba(240,240,246,.75)'; g.lineWidth = 0.22; for (let i = 0; i < 4; i++) { const xx = -0.9 + i * 0.6; ln(g, xx, -2, xx, -42.6); }
  g.lineWidth = 1.3;
}

function drawAtze(g, x, y, face, sc, st, V) {
  st = st || {}; V = V || ttVar();
  const t = st.t || 0, mv = !!st.moving, walk = mv ? Math.sin(t * 14) : 0, jam = !!st.jam, kick = ttKick(t);
  const SKIN = '#f6d4bc', SKIN2 = '#e2b496', SKIN3 = '#c99478';
  const HC = V.hc | 0, rb = h => `hsl(${(h + t * 60) % 360},85%,`;
  const HAIR = HC === 9 ? [rb(0) + '78%)', rb(90) + '60%)', rb(200) + '40%)'] : [['#fff6dc', '#efdca8', '#c4a46a'], ['#fbe6a8', '#e2bb6a', '#a87e3a'], ['#f2dca0', '#a07a48', '#5e4224'], ['#b88a5a', '#6e4a2a', '#3e2814'], ['#f4a868', '#c4602a', '#7a3414'], ['#6a6a78', '#2c2c34', '#121218'], ['#ffc8e4', '#ff7ab8', '#b83a7a'], ['#b0fff2', '#3ad0c0', '#1a7a74'], ['#e4c8ff', '#a070e0', '#5a3090'], 0][HC];
  const MUL = V.hair === 0, DARK = HC === 2;
  const BROW = HC <= 1 ? '#b08a50' : HC === 3 || HC === 5 ? HAIR[2] : HC === 4 ? '#9a4a20' : '#a07a48';
  const MU = HC === 3 || HC === 5 ? HAIR[2] : HC === 4 ? '#a24a22' : '#9a6236';
  const [HL, HM, HD] = HAIR;
  const lin = (x0, y0, x1, y1, a, b) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; };
  const TOP = [['#5e2244', '#2c0a1e'], ['#2e2e36', '#121216'], ['#28282e', '#0c0c10']][V.top];
  const glow = Math.min(1.6, st.glow || 0), fx_on = typeof GFX === 'undefined' || GFX.particles !== 0;
  g.save(); g.translate(x, y); g.scale(face * sc, sc); g.translate(0, 16.6); g.scale(1.14, 1.14); g.translate(0, -16.6); // etwas größer als normale Zwerge
  g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 1.3;
  g.fillStyle = 'rgba(0,0,0,.38)'; ell(g, 0, 16.6, 12.5, 4.4);
  // Bass-Druckwelle am Boden im Takt
  { const ph = ((t % TT_P) + TT_P) % TT_P / TT_P; g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(190,130,255,${(1 - ph) * (0.35 + glow * 0.3)})`; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 16, 11 + ph * 16, 3.6 + ph * 5, 0, 0, TAU); g.stroke(); g.restore(); }
  if (glow > 0.05) { g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const k = ((time * 1.6 + i / 3) % 1); g.strokeStyle = `rgba(200,140,255,${(1 - k) * 0.5 * Math.min(1, glow)})`; g.lineWidth = 1.4; g.beginPath(); g.ellipse(0, 0, 10 + k * 22, 6 + k * 13, 0, 0, TAU); g.stroke(); }
    g.restore(); }
  ttStaff(g, t, false, glow, !fx_on);
  const bob = mv ? -Math.abs(walk) * 1.2 : jam ? -kick * 0.9 : Math.sin(t * 2.5) * 0.4;
  const kick2 = ttKick(t - 0.07), nod = jam ? kick2 * 0.2 - 0.03 : Math.sin(t * 1.3) * 0.015; // dezentes Headbangen im Takt

  g.translate(0, bob);
  // Waschbärschwanz der Pelzmütze
  if (V.hat === 1) { const sw = Math.sin(t * 3) * 1.4 + walk * 1.6 + kick * (jam ? 1.2 : 0);
    g.save(); g.beginPath(); g.moveTo(-8.6, -19); g.bezierCurveTo(-12.6, -13, -11 + sw, -4, -12.4 + sw, 3); g.quadraticCurveTo(-10 + sw, 6.4, -7.6 + sw, 3); g.bezierCurveTo(-7.6 + sw * 0.6, -4, -5, -11, -3, -17); g.closePath();
    fs(g, '#8a6438', OL); g.clip();
    for (let i = 0; i < 6; i++) { const yy = -14 + i * 3.4; g.fillStyle = i % 2 ? '#3a2614' : '#b08a58'; g.beginPath(); g.ellipse(-9 + sw * (i / 6), yy, 6, 1.3, -0.15, 0, TAU); g.fill(); }
    g.fillStyle = '#22160c'; ell(g, -10.2 + sw, 3.4, 3.4, 2.6); g.restore(); }
  if (!jam) { g.save(); g.translate(-4.4, 10.4); g.rotate(-0.3); g.scale(0.8, 0.8); ttBass(g, V.col, t, V.carry === 0); g.restore(); }
  if (V.top === 1) { g.beginPath(); g.ellipse(-3.4, -7.4, 7.6, 4.4, -0.2, 0, TAU); fs(g, lin(0, -11, 0, -3, '#38383f', '#16161a'), OL); }
  if (MUL) { // Vokuhila: lange, gestufte Nackenmatte bis auf die Schultern (beidseitig), weht mit
    const sw = i => Math.sin(t * 2 + i * 1.3) * 1.3 + Math.sin(t * 3.3 + i) * 0.5 + walk * 1 + (jam ? ttKick(t - 0.14 - (i % 4) * 0.02) * 2.2 - 0.5 : 0);
    const strand2 = (rx, ry, tx, ty, w, bx, by) => { const dx = tx - rx, dy = ty - ry, Ln = Math.hypot(dx, dy) || 1, nx = -dy / Ln, ny = dx / Ln, mx = rx + dx * 0.5 + bx, my = ry + dy * 0.5 + by;
      g.moveTo(rx + nx * w, ry + ny * w); g.quadraticCurveTo(mx + nx * w * 0.85, my + ny * w * 0.85, tx, ty); g.quadraticCurveTo(mx - nx * w * 0.85, my - ny * w * 0.85, rx - nx * w, ry - ny * w); g.closePath(); };
    const mp = [() => { g.moveTo(-8.8, -15); g.bezierCurveTo(-11.4, -9, -11, -4, -9.4, -1.4); g.lineTo(5.8, -1.6); g.bezierCurveTo(7.6, -4, 8.2, -9, 7.6, -15); g.closePath(); }], L = [];
    for (const s2 of [-1, 1]) { const X = v => s2 < 0 ? -0.4 - v * 1.12 : 0.6 + v * 0.74;
      for (const [i, q] of [[0, [8.2, -13, 11.4, 1.4, 2.4, 1.4, 0.4]], [1, [6.4, -11, 8.6, 2.8, 2.4, 0.8, 0.4]], [2, [8.8, -10, 12, -3, 1.8, 1.2, 0]], [3, [4.6, -9, 5.6, 1.6, 2, 0.4, 0.4]]])
        L.push([X(q[0]), q[1], X(q[2]), q[3] + (s2 > 0 ? -1.2 : 0.8), q[4] * (s2 > 0 ? 0.8 : 1.1), s2 * q[5], q[6], i + (s2 > 0 ? 4 : 0)]); }
    L.forEach(q => mp.push(() => { const w = sw(q[7]); strand2(q[0], q[1], q[2] + w, q[3] - Math.abs(w) * 0.2, q[4], q[5] + w * 0.5, q[6]); }));
    g.strokeStyle = OL; g.lineWidth = 2; for (const p of mp) { g.beginPath(); p(); g.stroke(); }
    g.fillStyle = lin(0, -15, 0, 3, HAIR[1], DARK ? HAIR[0] : HAIR[2]); for (const p of mp) { g.beginPath(); p(); g.fill(); }
    g.save(); g.beginPath(); for (const p of mp) p(); g.clip();
    g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 0.5; L.forEach(q => { g.beginPath(); g.moveTo(q[0], q[1] + 2); g.quadraticCurveTo((q[0] + q[2]) / 2 + q[5], (q[1] + q[3]) / 2, q[2] + sw(q[7]) * 0.8, q[3] - 1.6); g.stroke(); });
    g.strokeStyle = 'rgba(255,255,240,.45)'; g.lineWidth = 0.55; L.filter((q, i) => i % 4 === 0).forEach(q => { g.beginPath(); g.moveTo(q[0], q[1] + 3); g.quadraticCurveTo((q[0] + q[2]) / 2, (q[1] + q[3]) / 2, q[2] + sw(q[7]) * 0.7, q[3] - 4); g.stroke(); });
    g.restore(); g.lineWidth = 1.3; }
  g.translate(0, -bob);

  // Beine (Jeans) + Sneaker
  const l1 = walk > 0 ? -walk * 2.2 : 0, l2 = walk < 0 ? walk * 2.2 : 0;
  for (const [bx, ly] of [[-7.4, l1], [1.2, l2]]) {
    rr(g, bx + 0.6, 6 + ly * 0.5, 5.8, 8.4, 1.6); fs(g, lin(0, 6, 0, 14, '#3a4a6a', '#222c44'), OL);
    g.strokeStyle = 'rgba(160,190,240,.25)'; g.lineWidth = 0.5; ln(g, bx + 2, 8 + ly * 0.5, bx + 2.2, 13 + ly * 0.5); g.lineWidth = 1.3;
    rr(g, bx - 0.6, 12.4 + ly, 8.4, 4.8, 2.4); fs(g, lin(0, 12.4 + ly, 0, 17 + ly, '#3a3a44', '#16161c'), OL);
    g.fillStyle = '#f4f4f4'; rr(g, bx - 0.3, 15.4 + ly, 7.8, 1.6, 0.7); g.fill(); g.strokeStyle = OL; g.lineWidth = 0.55; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 0.45; ln(g, bx + 2.4, 13.4 + ly, bx + 5, 13.8 + ly); g.lineWidth = 1.3;
  }
  g.translate(0, bob);
  // hinterer Arm
  const bArm = jam ? 0 : walk * 1.4;
  g.save(); g.translate(-8.6, -4.6); g.rotate(0.12 + bArm * 0.08);
  g.beginPath(); g.ellipse(0, 4, 3.3, 6, 0, 0, TAU); fs(g, TOP[1], OL);
  if (!jam) { g.beginPath(); g.arc(-0.2, 10.2, 2.4, 0, TAU); fs(g, SKIN, OL); }
  g.restore();
  // Oberkörper (schlank, breite Schultern)
  const torso = () => { g.beginPath(); g.moveTo(-5.6, -8); g.quadraticCurveTo(0.6, -9.2, 7, -8); g.quadraticCurveTo(10.4, -7, 10.2, -3); g.lineTo(8.4, 8.4); g.quadraticCurveTo(0.6, 10.2, -7.4, 8.4); g.lineTo(-9, -3); g.quadraticCurveTo(-9.2, -7.2, -5.6, -8); g.closePath(); };
  torso(); fs(g, lin(0, -9, 0, 10, TOP[0], TOP[1]), OL);
  g.save(); torso(); g.clip();
  if (V.top === 0) {
    const pat = ttFleece(g);
    if (pat) { g.fillStyle = pat; g.fillRect(-12, -12, 24, 24); }
    if (!pat) { g.strokeStyle = 'rgba(236,214,246,.85)'; g.lineWidth = 0.95;
    const sq = (x0, y0, s2, r) => { g.save(); g.translate(x0, y0); g.rotate(r); g.beginPath(); g.moveTo(-4 * s2, 0); g.bezierCurveTo(-3 * s2, -3 * s2, -1 * s2, 3 * s2, 0, 0); g.bezierCurveTo(1 * s2, -3 * s2, 3 * s2, 3 * s2, 4 * s2, 0); g.stroke(); g.restore(); };
    for (const [sx, sy, s2, r] of [[-6, -6, 0.8, 0.5], [0, -5.4, 0.7, -0.2], [6, -4.6, 0.8, 0.9], [-6.6, 1, 0.8, -1.2], [-1, 1.6, 0.9, 0.3], [5.6, 2.4, 0.8, -0.6], [-4, 6.6, 0.8, 0.2], [3, 7, 0.8, 1]]) sq(sx, sy, s2, r);
    g.strokeStyle = 'rgba(236,214,246,.5)'; g.lineWidth = 0.65; for (const [cx, cy] of [[-3.6, -2], [7, -1], [1.4, 4.4], [-7, 5]]) { g.beginPath(); g.arc(cx, cy, 1.3, 0.3, 5.6); g.stroke(); } }
    g.fillStyle = 'rgba(40,0,30,.25)'; g.beginPath(); g.ellipse(-7, 3, 4, 10, 0, 0, TAU); g.fill();
  } else if (V.top === 1) {
    g.strokeStyle = '#e4e4ea'; g.lineWidth = 0.6; ln(g, -0.6, -7, -1, -1); ln(g, 3.6, -7, 4, -1);
    g.fillStyle = '#c8c8d0'; rr(g, -1.6, -1.4, 1.2, 1.7, 0.4); g.fill(); rr(g, 3.4, -1.4, 1.2, 1.7, 0.4); g.fill();
    rr(g, -5.8, 2.6, 12.6, 5.4, 2); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 0.8; g.stroke();
  } else {
    g.fillStyle = 'rgba(255,255,255,.06)'; for (let i = -10; i < 12; i += 2) g.fillRect(i, -10, 0.6, 22);
    const leo = (x0, y0, w, h) => { g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.fillStyle = '#f2e2c0'; g.fillRect(x0, y0, w, h);
      for (let i = 0; i < 9; i++) { const lx = x0 + ((i * 1.7) % w), ly = y0 + ((i * 2.3) % h); g.fillStyle = '#c8903a'; ell(g, lx, ly, 0.8, 0.6); g.strokeStyle = '#2a1a0c'; g.lineWidth = 0.35; g.beginPath(); g.arc(lx, ly, 0.8, 0.4, 4.4); g.stroke(); } g.restore();
      g.strokeStyle = OL; g.lineWidth = 0.45; g.strokeRect(x0, y0, w, h); };
    for (const lx of [-5.2, 1.8]) { leo(lx, -1, 4.8, 1.6); leo(lx + 1.6, 0.6, 1.6, 5); }
  }
  g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(8, 2, 3, 9, 0, 0, TAU); g.fill(); // Seitenschatten
  g.restore();
  if (V.top === 0) { g.beginPath(); g.moveTo(-4.6, -9.4); g.quadraticCurveTo(1, -6.6, 6.6, -9.4); g.lineTo(6.2, -6.6); g.quadraticCurveTo(1, -4, -4.2, -6.6); g.closePath(); fs(g, lin(0, -9, 0, -4, '#702e52', '#3c1028'), OL);
    g.save(); g.beginPath(); g.moveTo(-4.6, -9.4); g.quadraticCurveTo(1, -6.6, 6.6, -9.4); g.lineTo(6.2, -6.6); g.quadraticCurveTo(1, -4, -4.2, -6.6); g.closePath(); g.clip(); const pat = ttFleece(g); if (pat) { g.globalAlpha = 0.8; g.fillStyle = pat; g.fillRect(-6, -10, 14, 7); } g.restore();
    g.strokeStyle = '#3a1028'; g.lineWidth = 1.1; ln(g, 1, -5, 1, 4); g.strokeStyle = '#c8c8d2'; g.lineWidth = 0.45; g.setLineDash([0.4, 0.45]); ln(g, 1, -5, 1, 4); g.setLineDash([]);
    g.fillStyle = '#c8c8d2'; rr(g, 0.5, -5.4, 1, 1.2, 0.3); g.fill(); g.strokeStyle = '#2a6a2a'; g.lineWidth = 0.6; ln(g, 1, -4.4, 1.2, -1.6); g.fillStyle = '#5ac85a'; rr(g, 0.5, -2, 1.4, 2.2, 0.6); g.fill(); g.strokeStyle = OL; g.lineWidth = 0.4; g.stroke(); g.lineWidth = 1.3; }
  if (V.top === 2) { g.beginPath(); g.moveTo(-4.4, -8.8); g.lineTo(1, -3.4); g.lineTo(6.6, -8.8); g.lineTo(4.6, -9); g.lineTo(1, -5.6); g.lineTo(-2.6, -9); g.closePath(); g.lineWidth = 0.8; fs(g, '#f4f2ee', OL); }
  g.save(); torso(); g.clip();
  if (V.carry === 0 && !jam) { g.strokeStyle = OL; g.lineWidth = 3.2; ln(g, 3.2, -9, 4.8, 10); g.strokeStyle = '#1e1e24'; g.lineWidth = 2.3; ln(g, 3.2, -9, 4.8, 10); g.fillStyle = '#9a9aa4'; rr(g, 3.1, 0, 2.4, 1.5, 0.4); g.fill(); }
  else { g.strokeStyle = OL; g.lineWidth = 3.4; ln(g, 5.6, -9.4, -8, 9); g.strokeStyle = '#6a4228'; g.lineWidth = 2.5; ln(g, 5.6, -9.4, -8, 9);
    g.strokeStyle = 'rgba(255,220,160,.6)'; g.lineWidth = 0.32; g.setLineDash([0.8, 0.8]); ln(g, 5.2, -8.4, -7.6, 8.2); g.setLineDash([]); }
  g.restore(); g.lineWidth = 1.3;

  // ---------- Kopf (nickt im Takt) – frontal, nach Foto ----------
  g.save(); g.translate(0.4, -7 + (jam ? kick2 * 0.7 : 0)); g.rotate(nod); g.translate(-0.4, 7);
  rr(g, -2.6, -8.4, 6, 4, 1.6); fs(g, SKIN2, OL); // Hals
  const CXF = 0.4; // Gesichtsmitte
  // Dreiviertel-Ansicht: Gesichtsachse leicht zur Blickrichtung gedreht
  const FX = CXF + 1.6;
  g.save(); g.translate(CXF, 0); g.scale(0.9, 1); g.translate(-CXF, 0); // schmaleres Gesicht
  // nahes Ohr (hinten links) – das ferne verschwindet hinter dem Kopf
  if (V.hat !== 3) { const ex = CXF - 8.3; g.beginPath(); g.ellipse(ex, -12.2, 1.7, 2.6, -0.12, 0, TAU); g.lineWidth = 0.9; fs(g, SKIN2, OL); g.strokeStyle = SKIN3; g.lineWidth = 0.45; g.beginPath(); g.arc(ex - 0.1, -12.2, 0.9, 1.6, 4.6); g.stroke(); }
  if (V.hat !== 3 && V.hat !== 1) { g.beginPath(); g.arc(CXF - 8.3, -11.8, 1.05, 0, TAU); g.lineWidth = 0.5; fs(g, '#f6f6f8', '#8a8a94'); g.lineWidth = 1.3; } // Ohrstöpsel
  // ovales, längliches Gesicht; Kinn leicht zur Blickrichtung
  const head = () => { g.beginPath(); g.moveTo(CXF - 0.4, -24); g.bezierCurveTo(CXF + 6.2, -24, CXF + 8.8, -19.6, CXF + 8.8, -14.6); g.bezierCurveTo(CXF + 8.8, -10.4, CXF + 8.4, -6.6, CXF + 6.6, -4.6); g.lineTo(CXF + 3.8, -1);
    g.quadraticCurveTo(CXF + 2, -0.1, CXF + 0.4, -0.4); g.lineTo(CXF - 4.4, -3); g.bezierCurveTo(CXF - 7.6, -5.8, CXF - 8.6, -9.4, CXF - 8.7, -14.2); g.bezierCurveTo(CXF - 8.8, -19.4, CXF - 6.6, -24, CXF - 0.4, -24); g.closePath(); };
  head(); fs(g, lin(CXF - 6, -24, CXF + 6, -2, SKIN, SKIN2), OL);
  g.save(); head(); g.clip();
  g.fillStyle = 'rgba(170,100,70,.18)'; g.beginPath(); g.ellipse(CXF - 7.4, -11, 3, 8, 0, 0, TAU); g.fill(); // Wangenschatten (abgewandt)
  g.fillStyle = 'rgba(255,130,120,.16)'; ell(g, FX - 4.6, -9.4, 2, 1); ell(g, FX + 4.3, -9.4, 1.4, 0.9);
  // Stoppeln + Kinnbart
  if (V.beard === 2) { g.fillStyle = 'rgba(150,100,56,.4)'; for (let i = 0; i < 40; i++) { const a = 0.15 + (i / 39) * 2.84, r = 7 + ((i * 7) % 3) * 0.4; circ(g, FX - 0.6 + Math.cos(a) * r * (Math.cos(a) > 0 ? 0.9 : 1.15), -10.4 + Math.sin(a) * r, 0.26); } }
  if (V.beard === 0) { const gx = FX + 0.3; // Kinnbart wie auf dem Foto: Bärtchen unter der Lippe + Kinnbart
    g.save(); g.globalAlpha = 0.85; g.beginPath(); g.moveTo(gx - 0.7, -2.95); g.quadraticCurveTo(gx, -3.15, gx + 0.8, -2.95); g.lineTo(gx + 0.5, -2.3); g.lineTo(gx - 0.4, -2.3); g.closePath(); g.fillStyle = MU; g.fill(); // Unterlippenbärtchen
    g.beginPath(); g.moveTo(gx - 2.9, -2.2); g.quadraticCurveTo(gx - 1.4, -2.65, gx, -2.3); g.quadraticCurveTo(gx + 1.5, -2.65, gx + 3, -2.3); g.quadraticCurveTo(gx + 2.7, -0.4, gx + 0.2, -0.1); g.quadraticCurveTo(gx - 2.7, -0.4, gx - 2.9, -2.2); g.closePath();
    const gb = g.createLinearGradient(0, -2.6, 0, 0); gb.addColorStop(0, MU); gb.addColorStop(1, 'rgba(120,70,36,.55)'); g.fillStyle = gb; g.globalAlpha = 0.85; g.fill();
    g.globalAlpha = 1; g.strokeStyle = 'rgba(80,40,18,.45)'; g.lineWidth = 0.18; for (let i = 0; i < 9; i++) { const xx = gx - 2.3 + i * 0.58; ln(g, xx, -2.1 + Math.abs(i - 4) * 0.05, xx + (i - 4) * 0.08, -0.9 + Math.abs(i - 4) * 0.1); }
    g.strokeStyle = 'rgba(255,220,170,.25)'; ln(g, gx - 0.6, -1.9, gx - 0.4, -0.9); g.restore(); }
  g.fillStyle = 'rgba(255,255,255,.14)'; ell(g, CXF - 1, -20.6, 3.6, 1.6);
  g.restore();
  // Wangen (dezent, wie bei den Zwergen)
  g.fillStyle = 'rgba(255,120,110,.18)'; ell(g, FX - 4.7, -9.2, 1.9, 1); ell(g, FX + 4.4, -9.2, 1.4, 0.9);
  // Augen im Spielstil: weiß, große Pupille, kleiner graugrüner Ring
  const EYES = [[FX - 3.4, 1, -1], [FX + 3.1, 0.8, 1]];
  for (const [ex, sx, s2] of EYES) { const ey = -13; g.save(); g.translate(ex, ey); g.scale(sx, 1);
    g.beginPath(); g.ellipse(0, 0, 1.75, 1.45, 0, 0, TAU); g.fillStyle = '#fff'; g.fill();
    g.save(); g.clip(); g.fillStyle = '#7f9070'; circ(g, 0.55, 0.3, 1.05); g.fillStyle = '#16120e'; circ(g, 0.6, 0.35, 0.68); g.fillStyle = '#fff'; circ(g, 0.9, 0.05, 0.28);
    g.fillStyle = SKIN; g.beginPath(); g.moveTo(-2, -2); g.lineTo(2, -2); g.lineTo(2, -0.85); g.quadraticCurveTo(0, -1.55, -2, -0.85); g.closePath(); g.fill(); g.restore(); // entspanntes, leicht schweres Lid
    g.strokeStyle = OL; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-2, -0.75); g.quadraticCurveTo(0, -1.6, 2, -0.8); g.stroke();
    g.restore(); }
  // Brauen: kräftige, helle Striche
  { g.strokeStyle = BROW; g.lineWidth = 1.25;
    for (const [ex, sx, s2] of EYES) { g.beginPath(); g.moveTo(ex - s2 * 1.8 * sx, -15.7); g.quadraticCurveTo(ex + s2 * 0.2, -17 - (s2 > 0 && jam ? kick * 0.4 : 0), ex + s2 * 2.2 * sx, -15.9); g.stroke(); } }
  // Nase: lang & gerade, aber als runde Spiel-Nase mit Kontur
  g.beginPath(); g.moveTo(FX - 0.2, -14.2); g.quadraticCurveTo(FX + 1.4, -11.6, FX + 2, -9); g.quadraticCurveTo(FX + 2.3, -7.6, FX + 0.6, -7.5); g.quadraticCurveTo(FX - 1.4, -7.4, FX - 1.3, -8.8); g.quadraticCurveTo(FX - 0.9, -11.6, FX - 0.2, -14.2); g.closePath();
  g.lineWidth = 0.75; fs(g, '#eab090', OL); g.fillStyle = 'rgba(255,255,255,.45)'; ell(g, FX + 0.4, -10.4, 0.45, 1.2);
  // Mund: freches, dezentes Lächeln mit oberen Zähnen
  { const mx = FX + 0.4, my = -4.1;
    const op = () => { g.beginPath(); g.moveTo(mx - 2.3, my - 0.75); g.quadraticCurveTo(mx, my - 0.45, mx + 2.5, my - 1.15); g.quadraticCurveTo(mx + 0.2, my + 1.9, mx - 2.3, my - 0.75); g.closePath(); };
    op(); g.fillStyle = '#7a2a24'; g.fill();
    g.save(); op(); g.clip(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(mx - 2.5, my - 1); g.lineTo(mx + 2.7, my - 1.5); g.lineTo(mx + 2.7, my - 0.4); g.quadraticCurveTo(mx, my + 0.6, mx - 2.5, my - 0.2); g.closePath(); g.fill();
    g.fillStyle = '#d4675e'; g.beginPath(); g.ellipse(mx + 0.3, my + 0.85, 1.2, 0.4, 0, 0, TAU); g.fill(); g.restore(); op(); g.strokeStyle = OL; g.lineWidth = 0.5; g.stroke();
  }
  // Kinnbart (Foto): Bärtchen + Kinnbart als Fläche mit Kontur
  if (V.beard === 0) { const gx = FX + 0.4; g.beginPath(); g.moveTo(gx - 2.2, -2.15); g.quadraticCurveTo(gx - 1, -2.55, gx, -2.75); g.quadraticCurveTo(gx + 1, -2.55, gx + 2.3, -2.15); g.quadraticCurveTo(gx + 2, -0.2, gx, -0.1); g.quadraticCurveTo(gx - 2, -0.2, gx - 2.2, -2.15); g.closePath();
    g.lineWidth = 0.6; fs(g, MU, OL); g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 0.3; ln(g, gx - 0.8, -2, gx - 0.6, -0.8); ln(g, gx + 0.8, -2, gx + 0.7, -0.8); }
  // Schnurrbart: schmal, zwei hängende Bögen mit Kontur (Spielstil)
  { const my = -6.4, mx = FX + 0.4; g.beginPath(); g.moveTo(mx, my - 0.85); g.quadraticCurveTo(mx - 2.5, my - 1.15, mx - 3.3, my + 0.75); g.quadraticCurveTo(mx - 2.2, my, mx, my);
    g.quadraticCurveTo(mx + 2.3, my, mx + 3.3, my + 0.55); g.quadraticCurveTo(mx + 2.7, my - 1.15, mx, my - 0.85); g.closePath(); g.lineWidth = 0.7; fs(g, MU, OL);
    g.fillStyle = 'rgba(255,230,190,.3)'; ell(g, mx - 1.4, my - 0.5, 0.9, 0.22); ell(g, mx + 1.4, my - 0.5, 0.9, 0.22); }
  g.lineWidth = 1.3;
  // Brille: runde Drahtbrille, gut sichtbar (dunkler Rand + goldener Draht + Glanz)
  if (V.gl === 0) {
    const L = [[FX - 3.5, 3.25], [FX + 3.1, 2.55]];
    for (const [lx, rx] of L) { g.beginPath(); g.ellipse(lx, -13.1, rx, 3.25, 0, 0, TAU); g.fillStyle = 'rgba(200,230,255,.08)'; g.fill(); }
    const wire = () => { g.beginPath(); for (const [lx, rx] of L) { g.moveTo(lx + rx, -13.1); g.ellipse(lx, -13.1, rx, 3.25, 0, 0, TAU); }
      g.moveTo(FX - 0.25, -14); g.quadraticCurveTo(FX + 0.3, -15, FX + 0.55, -14); g.moveTo(FX - 6.75, -13.6); g.lineTo(CXF - 8.2, -13.1); g.moveTo(FX + 5.65, -13.7); g.lineTo(FX + 6.6, -13.9); };
    wire(); g.strokeStyle = OL; g.lineWidth = 0.75; g.stroke();
    wire(); g.strokeStyle = '#e6c25a'; g.lineWidth = 0.32; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 0.3; for (const [lx, rx] of L) { g.beginPath(); g.ellipse(lx, -13.1, rx * 0.72, 2.35, 0, 3.6, 4.5); g.stroke(); g.beginPath(); g.moveTo(lx + rx * 0.2, -11.4); g.lineTo(lx + rx * 0.55, -12.2); g.stroke(); }
    g.lineWidth = 1.3;
  }
  // Haare: wuschelig, Strähnen fallen schräg in die Stirn, abstehende Härchen, wehen im Wind
  const strand = (rx, ry, tx, ty, w, bx, by) => { const dx = tx - rx, dy = ty - ry, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, mx = rx + dx * 0.5 + bx, my = ry + dy * 0.5 + by;
    g.moveTo(rx + nx * w, ry + ny * w); g.quadraticCurveTo(mx + nx * w * 0.85, my + ny * w * 0.85, tx, ty); g.quadraticCurveTo(mx - nx * w * 0.85, my - ny * w * 0.85, rx - nx * w, ry - ny * w); g.closePath(); };
  const wind = (i, a) => (Math.sin(t * 2.1 + i * 1.7) * 1.15 + Math.sin(t * 3.4 + i * 0.9) * 0.55) * a + (mv ? walk * 0.8 * a : 0) + (jam ? (ttKick(t - 0.12 - i * 0.012) * 2.4 - 0.6) * a : 0);
  {
    const under = V.hat === 2, fur = V.hat === 1, parts = [], hl = [];
    parts.push(() => { g.moveTo(CXF - 9, -11.4); g.bezierCurveTo(CXF - 10.4, -20, CXF - 6, -25.6, CXF + 0.4, -25.6); g.bezierCurveTo(CXF + 6.8, -25.6, CXF + 10.6, -20, CXF + 9.2, -11.4);
      g.quadraticCurveTo(CXF + 8.4, -15, CXF + 6.4, -17.4); g.quadraticCurveTo(CXF, -19.6, CXF - 6.4, -17.4); g.quadraticCurveTo(CXF - 8.4, -15, CXF - 9, -11.4); g.closePath(); });
    // [Wurzel x,y, Spitze x,y, Breite, Biegung x,y, Wind]
    const top = [[-4, -23.8, -8.6, -26.4, 2.3, -1, -0.5, 1], [-1, -25, -2.8, -28.2, 2.2, -0.9, -0.4, 1.1], [2.4, -25, 3.9, -28.4, 2.2, 0.8, -0.5, 1.1], [5.4, -23.8, 9.4, -25.9, 2.1, 0.9, -0.5, 1], [-7.2, -20.4, -11, -20.4, 1.9, -0.6, -0.9, 0.9], [8, -20.4, 11.6, -19.6, 1.9, 0.6, -0.9, 0.9], [-8.4, -16, -10.6, -12.8, 1.5, -0.8, 0, 0.6], [8.6, -16, 10.8, -12.8, 1.5, 0.8, 0, 0.6], [-2.4, -24.4, -6, -27.4, 1.7, -0.6, -0.6, 1.2], [4.2, -24.6, 7, -27.6, 1.7, 0.6, -0.6, 1.2], [0.8, -25.2, 0.2, -28.8, 1.6, -0.5, -0.3, 1.3], [-6, -22.4, -10.6, -23.6, 2.5, -0.8, -0.8, 0.9], [-6.6, -19, -10.2, -15.6, 2.4, -1, -0.3, 0.6], [6.8, -22.4, 10.8, -23.2, 2.2, 0.8, -0.8, 0.9]];
    // Stirnsträhnen: von rechts oben schräg nach links unten gekämmt, eine lange fällt bis zur Braue
    const fr = [[6, -23, -1.4, -17.2, 2.6, -0.8, -1.4, 0.7], [3.4, -23.6, -4.6, -17.6, 2.7, -1, -1.4, 0.8], [0.4, -23.4, -7.4, -16.8, 2.4, -1, -1, 0.9], [8, -21.4, 3, -17.4, 2.2, -0.4, -1, 0.6], [2, -22, -2.6, -15.2, 1.3, -0.8, -0.6, 1.2], [-3.6, -22.6, -8.6, -14.6, 1.8, -0.8, -0.4, 0.8]];
    top.forEach((q, i) => { if (fur ? i >= 6 : (!under || q[3] > -24)) parts.push(() => { const w = wind(i, q[7]); strand(CXF + q[0], q[1], CXF + q[2] + w, q[3] - Math.abs(w) * 0.25 + (jam ? Math.abs(w) * 0.4 : 0), q[4], q[5] + w * 0.55, q[6] + Math.abs(w) * 0.2); }); if (i < 4 && i % 2 === 0) hl.push([q, i]); });
    fr.forEach((q, i) => parts.push(() => { const w = wind(i + 9, q[7]); strand(CXF + q[0], q[1], CXF + q[2] + w, q[3] + wind(i + 13, q[7] * 0.4) + (jam ? Math.abs(w) * 0.35 : 0), q[4], q[5] + w * 0.6, q[6]); }));
    g.strokeStyle = OL; g.lineWidth = 2; for (const p of parts) { g.beginPath(); p(); g.stroke(); }
    g.fillStyle = DARK ? lin(0, -28, 3, -15, HAIR[2], HAIR[0]) : lin(0, -29, 4, -14, HAIR[0], HAIR[1]); for (const p of parts) { g.beginPath(); p(); g.fill(); }
    g.save(); g.beginPath(); for (const p of parts) p(); g.clip();
    g.fillStyle = 'rgba(0,0,0,.1)'; g.beginPath(); g.ellipse(CXF, -17.8, 8.6, 1.6, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 0.45;
    fr.forEach((q, i) => { g.beginPath(); g.moveTo(CXF + q[0], q[1] + 0.8); g.quadraticCurveTo(CXF + (q[0] + q[2]) / 2 + q[5], (q[1] + q[3]) / 2 + q[6] + 0.8, CXF + q[2] + 1 + wind(i + 9, q[7]) * 0.8, q[3] - 0.5); g.stroke(); });
    g.strokeStyle = 'rgba(255,255,240,.5)'; g.lineWidth = 0.5;
    for (const [q, i] of hl) { const o = wind(i, q[7]); g.beginPath(); g.moveTo(CXF + q[0] * 0.7, q[1] + 1.4); g.quadraticCurveTo(CXF + (q[0] + q[2]) / 2, (q[1] + q[3]) / 2 + 0.6, CXF + q[2] * 0.8 + o * 0.7, q[3] + 1.8); g.stroke(); }
    for (const [i, q] of fr.entries()) if (i % 2 === 0) { g.beginPath(); g.moveTo(CXF + q[0] - 0.8, q[1] + 0.6); g.quadraticCurveTo(CXF + (q[0] + q[2]) / 2 + q[5], (q[1] + q[3]) / 2 + q[6], CXF + q[2] + 2 + wind(i + 9, q[7]) * 0.7, q[3] - 1.4); g.stroke(); }
    g.restore();
    // abstehende, feine Härchen
    g.strokeStyle = HC === 9 ? HAIR[0] : HAIR[1]; g.lineWidth = 0.32; g.globalAlpha = 0.85;
    for (let i = 0; i < 6; i++) { const f = Math.sin(t * 2.6 + i * 2) * 1.1, rx = CXF - 6 + i * 2.6, ry = -24.6 + Math.abs(i - 2.5) * 0.8;
      g.beginPath(); g.moveTo(rx, ry); g.quadraticCurveTo(rx + (i - 2.5) * 0.4 + f * 0.6, ry - 1.8, rx + (i - 2.5) * 0.9 + f, ry - 2.6 - (i % 2) * 0.6); g.stroke(); }
    g.beginPath(); g.moveTo(CXF - 7.8, -14); g.quadraticCurveTo(CXF - 5.6 + wind(20, 1), -12.6, CXF - 4.4 + wind(20, 1.2), -12.8); g.stroke(); // einzelne Strähne über der Brille
    g.globalAlpha = 1; g.lineWidth = 1.3;
  }
  g.restore(); // schmal
  // Kopfbedeckungen
  if (V.hat === 1) { // hoher, flauschiger Pelz-Zylinder
    const X0 = -10.8, X1 = 11.6, TOPY = -35.4, BOT = -18.6, CX = (X0 + X1) / 2, fl = i => Math.sin(t * 2.4 + i * 1.9) * 0.35;
    const parts = [() => { g.moveTo(X0, BOT); g.lineTo(X0, TOPY + 3); g.quadraticCurveTo(CX, TOPY - 3.4, X1, TOPY + 3); g.lineTo(X1, BOT); g.closePath(); }];
    const bump = (x, y, r) => parts.push(() => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); });
    for (let i = 0; i <= 7; i++) { const yy = TOPY + 4 + i * (BOT - TOPY - 4) / 7; bump(X0 + fl(i) * 0.6, yy, 1.7 + (i % 2) * 0.4); bump(X1 + fl(i + 3) * 0.6, yy, 1.7 + ((i + 1) % 2) * 0.4); }
    for (let i = 0; i <= 10; i++) { const k = i / 10, xx = X0 + 1 + k * (X1 - X0 - 2), yy = TOPY + 3 - Math.sin(k * Math.PI) * 3.2 - 0.6; bump(xx, yy + fl(i) * 0.4, 1.8 + (i % 2) * 0.3); bump(xx, BOT + 0.4, 1.7 + ((i + 1) % 2) * 0.5); }
    g.strokeStyle = OL; g.lineWidth = 2.2; for (const p of parts) { g.beginPath(); p(); g.stroke(); }
    g.fillStyle = lin(X0, 0, X1, 0, '#7a5530', '#a07a48'); for (const p of parts) { g.beginPath(); p(); g.fill(); }
    g.save(); g.beginPath(); for (const p of parts) p(); g.clip();
    g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(X1 - 5, TOPY - 6, 9, 30); g.fillStyle = 'rgba(255,236,190,.14)'; g.fillRect(X0 + 3, TOPY - 6, 4.5, 30);
    g.fillStyle = 'rgba(255,236,190,.18)'; g.beginPath(); g.ellipse(CX - 2, TOPY + 0.6, 8, 2, -0.05, 0, TAU); g.fill();
    // Fellbüschel: kurze, gebogene Strähnen in drei Tönen
    g.lineCap = 'round';
    for (let i = 0; i < 90; i++) { const xx = X0 + 0.5 + ((i * 37) % 22), yy = TOPY + 1 + ((i * 53) % 19), w = fl(i) + (xx - CX) * 0.04, c = i % 4;
      g.strokeStyle = c === 0 ? 'rgba(236,206,150,.75)' : c === 1 ? 'rgba(52,32,14,.6)' : c === 2 ? 'rgba(150,108,62,.8)' : 'rgba(90,60,30,.55)'; g.lineWidth = c === 0 ? 0.45 : 0.6;
      g.beginPath(); g.moveTo(xx, yy); g.quadraticCurveTo(xx + 0.9 + w, yy + 1.2, xx + 0.4 + w * 1.6, yy + 2.6); g.stroke(); }
    g.restore(); g.lineWidth = 1.3;
  } else if (V.hat === 2) {
    const ber = () => { g.beginPath(); g.ellipse(-0.6, -25.6, 13.4, 6.2, -0.14, 0, TAU); };
    g.save(); ber(); g.clip();
    const cols = ['#18181a', '#d42a22', '#f2c21c', '#1f8a3a'];
    for (let i = 0; i < 9; i++) { g.fillStyle = cols[i % 4]; g.fillRect(-16, -33 + i * 1.7, 32, 1.75); }
    g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 0.35; for (let r = 0; r < 9; r++) for (let i = 0; i < 14; i++) { const xx = -14 + i * 2.2 + (r % 2) * 1.1, yy = -32.4 + r * 1.7; ln(g, xx, yy, xx + 0.6, yy + 0.9); ln(g, xx + 1.2, yy, xx + 0.6, yy + 0.9); }
    g.restore(); ber(); g.strokeStyle = OL; g.lineWidth = 1.3; g.stroke();
    g.beginPath(); g.ellipse(0.4, -21, 10.2, 2.5, -0.06, 0, TAU); fs(g, '#f2c21c', OL);
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 0.35; for (let i = 0; i < 14; i++) ln(g, -9 + i * 1.4, -22.2, -9 + i * 1.4, -19.6);
    ttNote(g, 7, -24.2, 0.6, '#e8c050', 1, 0.15); g.lineWidth = 1.3;
  } else if (V.hat === 3) {
    g.strokeStyle = OL; g.lineWidth = 3.4; g.beginPath(); g.moveTo(CXF - 8.6, -13); g.bezierCurveTo(CXF - 9.8, -31, CXF + 9.8, -31, CXF + 8.6, -13); g.stroke();
    g.strokeStyle = '#2a2e44'; g.lineWidth = 2.2; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(CXF - 5, -25.4); g.quadraticCurveTo(CXF, -28.4, CXF + 5, -25.4); g.stroke();
    for (const s2 of [-1, 1]) { const ex = CXF + (s2 < 0 ? -8.4 : 8.7); g.beginPath(); g.ellipse(ex, -12, s2 < 0 ? 2.8 : 1.9, 4.8, 0, 0, TAU); g.lineWidth = 1.2; fs(g, lin(ex - 2, -17, ex + 2, -7, '#3a3e58', '#141826'), OL);
      g.beginPath(); g.ellipse(ex + s2 * 0.5, -12.6, 1.1, 2.8, 0, 0, TAU); g.fillStyle = 'rgba(255,255,255,.12)'; g.fill(); }
    g.lineWidth = 1.3;
  }
  g.restore(); // Kopf

  // Arme / Bass vorne
  if (jam) {
    const strum = Math.sin(t * Math.PI * 2 / TT_P * 2), BX = 10.6, BY = 6.4, BR = 1.02, BS = 0.72;
    g.save(); g.translate(BX, BY); g.rotate(-BR); g.scale(BS, BS); ttBass(g, V.col, t, false); g.restore();
    const fx = BX - 30 * BS * Math.sin(BR), fy = BY - 30 * BS * Math.cos(BR) + Math.sin(t * 3) * 0.3;
    g.beginPath(); g.moveTo(-8, -3); g.quadraticCurveTo(-11, 0, fx + 0.4, fy + 1.4); g.strokeStyle = OL; g.lineWidth = 4.8; g.stroke(); g.strokeStyle = TOP[1]; g.lineWidth = 3.3; g.stroke(); g.lineWidth = 1.3;
    g.beginPath(); g.arc(fx, fy, 2.3, 0, TAU); fs(g, SKIN, OL);
    g.save(); g.translate(8.4, -4); g.rotate(1.5 + strum * 0.14);
    g.beginPath(); g.ellipse(3, 0, 4.6, 3.4, 0, 0, TAU); fs(g, TOP[1], OL);
    g.beginPath(); g.arc(6.8, 0.8, 2.5, 0, TAU); fs(g, SKIN, OL); g.restore();
    if (fx_on) for (let i = 0; i < 4; i++) { const ph = (t * 0.6 + i / 4) % 1; ttNote(g, 4 + i * 4 + Math.sin(t * 2 + i * 1.7) * 4, 2 - ph * 40, 0.8 + (i % 2) * 0.25, i % 2 ? '#ffd86a' : '#d6a8ff', Math.sin(ph * Math.PI), Math.sin(t + i) * 0.4, i === 1 || i === 3); }
  } else {
    g.save(); g.translate(8.2, -1.4); g.rotate(st.throwing > 0 ? -1.5 : 0.42 + walk * 0.25);
    if (!(st.throwing > 0) && st.weapon) { g.save(); g.translate(7, 2); g.rotate(-0.1); g.scale(0.8, 0.8); drawWeaponShape(g, st.weapon, st.metal || '#cfd6dc', st.elem ? ELEM[st.elem].col : null); g.restore(); }
    g.beginPath(); g.ellipse(3, 0, 4.6, 3.4, 0, 0, TAU); g.lineWidth = 1.3; fs(g, TOP[1], OL);
    if (V.top === 0) { g.strokeStyle = 'rgba(236,214,246,.7)'; g.lineWidth = 0.65; g.beginPath(); g.moveTo(0.4, -0.8); g.bezierCurveTo(1.6, -2.6, 3, 1.8, 4.6, 0); g.stroke(); g.lineWidth = 1.3; }
    g.beginPath(); g.arc(6.8, 0.8, 2.5, 0, TAU); fs(g, SKIN, OL);
    g.restore();
  }
  g.translate(0, -bob);
  ttStaff(g, t, true, glow, !fx_on);
  g.restore();
}

/* ---------- Jam im Lager: ab und zu holt Atze den Bass raus und spielt ein Riff ---------- */
const TT_CYC = 18, TT_JAMLEN = 8 * TT_P * 2; // alle 18 s ein Riff über 16 Schläge (≈ 9 s)
function ttJamOn() { const c = ((time % TT_CYC) + TT_CYC) % TT_CYC; return c > 2 && c < 2 + TT_JAMLEN; }
let ttJamIdx = -1;
function ttJamAudio() {
  if (!ttActive(outfitObj()) || !ttJamOn()) return;
  const idx = Math.floor(time / TT_CYC); if (idx === ttJamIdx) return; ttJamIdx = idx;
  if (!save.sound || typeof actx === 'undefined' || !actx || document.hidden || state !== 'menu' || curTab !== 'home') return;
  try { ttRiff(TT_P - (((time % TT_P) + TT_P) % TT_P)); } catch (e) { }
}
// kleines Funk-Bassriff, synthetisch: Sägezahn durch Tiefpass, gezupfte Hüllkurve
function ttRiff(delay) {
  const E2 = 82.41, G2 = 98, A2 = 110, B2 = 123.47, D3 = 146.83, E3 = 164.81;
  const seq = [E2, 0, E2, E3, 0, E2, G2, A2, E2, 0, E2, E3, D3, B2, A2, G2, E2, 0, E2, E3, 0, E2, G2, A2, B2, 0, D3, B2, A2, G2, E2, E2];
  const step = TT_P / 2, t0 = actx.currentTime + Math.max(0.02, delay || 0);
  const out = actx.createGain(); out.gain.value = 0.11; out.connect(actx.destination);
  seq.forEach((f, i) => { if (!f) return;
    const t = t0 + i * step, o = actx.createOscillator(), o2 = actx.createOscillator(), fl = actx.createBiquadFilter(), g = actx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o2.type = 'triangle'; o2.frequency.setValueAtTime(f * 2, t);
    fl.type = 'lowpass'; fl.Q.value = 7; fl.frequency.setValueAtTime(1400, t); fl.frequency.exponentialRampToValueAtTime(260, t + step * 0.9);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + step * 0.95);
    o.connect(fl); o2.connect(fl); fl.connect(g); g.connect(out);
    o.start(t); o2.start(t); o.stop(t + step); o2.stop(t + step);
  });
}

/* ---------- Einhängen ---------- */
{
  const _dd = drawDwarf;
  drawDwarf = function (g, x, y, face, sc, o, st) {
    if (!ttActive(o)) return _dd(g, x, y, face, sc, o, st);
    const s = Object.assign({}, st || {}); if (!s.t) s.t = time;
    const inRun = typeof run !== 'undefined' && run && (state === 'play' || state === 'pause' || state === 'levelup');
    if (inRun) s.glow = ttGlowNow(); else if (TT_JAM && ttJamOn()) s.jam = true;
    drawAtze(g, x, y, face, sc, s, TT_FORCE_V || ttVar());
  };
  const _hh = drawHomeHero;
  drawHomeHero = function () { TT_JAM = true; try { _hh(); } finally { TT_JAM = false; } ttJamAudio(); };
  const _ke = killEnemy;
  killEnemy = function () { const r = _ke.apply(this, arguments); ttGlowV = Math.min(1.6, ttGlowNow() + 0.45); ttGlowT = time; return r; };
}

/* ---------- Garderobe: Karte + Anpassen ---------- */
function ttPaint(root) {
  (root || document).querySelectorAll('canvas.ttv').forEach(c => {
    if (c._vis !== undefined && !cvVisible(c)) return; cvVisible(c);
    const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
    const eq = equippedItem(), jam = c.dataset.jam === '1';
    try { drawAtze(g, c.width / 2 + (jam ? 6 : 0) * c.width / 62, c.height * 0.7, 1, c.width / 62, { t: time, jam, weapon: jam ? null : eq.type, metal: RARITY[eq.rar].metal }, c.dataset.v ? ttDecode(c.dataset.v) : ttVar()); } catch (e) { }
  });
}
function ttOpenCustom() {
  const V = ttVar();
  const rows = TT_OPTS.map(([k, title, opts]) => `<div class="ttRow"><b>${title}</b><div class="ttChips">${opts.map((o, i) => `<button class="ttChip${V[k] === i ? ' on' : ''}" data-k="${k}" data-i="${i}">${o}</button>`).join('')}</div></div>`).join('');
  showPanel('Tiefton-Atze anpassen', `<div class="ttPrev"><div><canvas class="ttv" width="150" height="150"></canvas><span class="small">Unterwegs</span></div><div><canvas class="ttv" data-jam="1" width="150" height="150"></canvas><span class="small">Im Lager</span></div></div>
    <div class="ttRows">${rows}</div><div class="btnrow"><button class="btn" id="ttRand">🎲 Zufällig</button></div>`, [{ label: 'Fertig', cls: 'gold', fn: () => { hidePanel(); renderPage(); ttPush(); } }]);
  const pb = $('panelBody');
  const upd = () => { pb.querySelectorAll('.ttChip').forEach(b => b.classList.toggle('on', V[b.dataset.k] === +b.dataset.i)); persist(); };
  pb.querySelectorAll('.ttChip').forEach(b => b.onclick = () => { V[b.dataset.k] = +b.dataset.i; sfx('click'); upd(); });
  $('ttRand').onclick = () => { for (const [k, , o] of TT_OPTS) V[k] = Math.floor(Math.random() * o.length); sfx('magic'); upd(); };
  const loop = () => { if ($('panel').classList.contains('hidden') || !pb.querySelector('.ttv')) return; ttPaint(pb); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}
{
  const _rw = renderWardrobe;
  renderWardrobe = function () {
    _rw();
    if (save.cosmOn === TT_ID && !ttOwn()) { save.cosmOn = null; persist(); }
    if (!ttOwn()) return;
    const grid = $('pageBody').querySelector('.cosGrid'); if (!grid) return;
    const on = save.cosmOn === TT_ID, col = RARITY[TT.rar].col;
    const card = document.createElement('div');
    card.className = `ocard cosCard ttCard${on ? ' eq' : ''}`; card.style.setProperty('--rc', col);
    card.innerHTML = `<span class="ttTag">Nur für Cookie</span><canvas class="ttv" width="120" height="120"></canvas><b style="color:${col}">${TT.name}</b><span class="small">${TT.desc}</span>
      <div class="btnrow"><button class="btn ${on ? '' : 'green'}" data-ttc="1">${on ? 'Ablegen' : 'Anlegen'}</button><button class="btn gold" data-ttx="1">🎸 Anpassen</button></div>`;
    grid.prepend(card);
    card.querySelector('[data-ttc]').onclick = () => { save.cosmOn = save.cosmOn === TT_ID ? null : TT_ID; persist(); sfx('buy'); updateMenu(); renderPage(); ttPush(); };
    card.querySelector('[data-ttx]').onclick = () => { sfx('click'); ttOpenCustom(); };
    ttPaint(card);
  };
}
setInterval(() => { if (state === 'menu' && curTab === 'wardrobe') ttPaint($('pageBody')); }, 80);

/* ---------- Rangliste: Atze mit seinen Varianten auch für andere sichtbar ---------- */
{
  const _raw = rlRaw;
  rlRaw = function () { const r = _raw.apply(this, arguments); if (save.cosmOn === TT_ID && ttOwn()) r.outfit = ttCode(ttVar()); return r; };
  const _dw = rlDwarf;
  rlDwarf = function (e, size, cls) {
    const mine = ttOwn() && save.cosmOn === TT_ID;
    const nm = e && e.name ? String(e.name).trim().toLowerCase() : '', own = !!(save.rl && save.rl.name) && nm === String(save.rl.name).trim().toLowerCase();
    let code = null;
    if (e && e.name) { if (own && mine) code = ttCode(ttVar()); else if (TT_OWN.includes(nm) && ttDecode(e.outfit)) code = e.outfit; }
    else if (mine) code = ttCode(ttVar());
    if (!code) return _dw(e, size, cls);
    const wt = WTYPES[e.wtype] ? e.wtype : 'pick';
    return `<canvas class="ttDw ${cls || ''}" width="${size}" height="${size}" data-v="${code}" data-wt="${wt}" data-wr="${Math.max(0, Math.min(4, e.wrar | 0))}"></canvas>`;
  };
  const _rp = rlPaint;
  rlPaint = function (root, animate) {
    _rp.apply(this, arguments);
    const list = [...root.querySelectorAll('canvas.ttDw')]; if (!list.length) return;
    const draw = c => { const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
      try { drawAtze(g, c.width / 2, c.height * 0.66, 1, c.width / 44, { t: c.classList.contains('pod') ? time : 0.4, weapon: c.dataset.wt, metal: RARITY[+c.dataset.wr].metal }, ttDecode(c.dataset.v)); } catch (e) { } };
    list.forEach(draw);
    if (!animate) return;
    const pods = list.filter(c => c.classList.contains('pod'));
    const step = () => { if (!pods.length || !pods[0].isConnected) return; pods.forEach(draw); requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
}
function ttPush() { if (typeof svPush === 'function') svPush(); }
