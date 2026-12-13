'use strict';
/* ================= v5.0: Persönlicher Skin „Tiefton-Atze“ – nur für den Zwerg Cookie, frei anpassbar ================= */
const TT_ID = 'atze';
const TT_OWN = ['cookie'];
const TT = { name: 'Tiefton-Atze', rar: 4, desc: 'Persönlicher Skin – Bassist mit zerzausten Haaren, Goldbrille und Bass auf dem Rücken. Frei anpassbar.' };
// Anpassbare Teile: [Schlüssel, Titel, Optionen]
const TT_OPTS = [
  ['hair', 'Frisur', ['Vokuhila', 'Kurz & zerzaust']],
  ['hc', 'Haarfarbe', ['Platinblond', 'Honigblond', 'Dunkelblond', 'Braun', 'Kupferrot', 'Schwarz', 'Pink', 'Türkis', 'Lila', 'Regenbogen']],
  ['hat', 'Kopf', ['Nichts', 'Pelzmütze mit Schwanz', 'Häkel-Barett', 'Kopfhörer', 'Strickmütze mit Bommel', 'Fischerhut', 'Cap rückwärts']], // 7.3: +3
  ['top', 'Oberteil', ['Wirbel-Fleece', 'Schwarzer Hoodie', 'Trikot', 'Lederjacke', 'Hawaiihemd', 'Strickpulli']],
  ['gl', 'Brille', ['Runde Goldbrille', 'Keine']],
  ['beard', 'Bart', ['Schnurrbart + Bärtchen', 'Nur Schnurrbart', 'Schnurrbart + Stoppeln']],
  ['col', 'Bass-Farbe', ['Schwarz', 'Sunburst', 'Kirschrot', 'Natur']],
  ['bif', 'Bifröst-Look', ['Nur im Bifröst', 'Immer tragen']],
  ['carry', 'Bass tragen', ['Im Gigbag', 'Offen umgehängt']],
  ['pants', 'Hose', ['Jeans', 'Schwarze Hose', 'Cargo-Khaki', 'Rotes Karo']], // v6.5
  ['shoe', 'Schuhe', ['Schwarze Sneaker', 'Weiße Sneaker', 'Rote Sneaker', 'Braune Boots']],
  ['deko', 'Extra', ['Nichts', 'Silberkette', 'Wollschal', 'Plektrum-Kette']],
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
  let m = /^atze_(\d{9,16})$/.exec(s || ''), d;
  if (m) d = m[1]; else if ((m = /^atze_(\d{8})$/.exec(s || ''))) d = m[1].slice(0, 7) + '0' + m[1][7]; else { m = /^atze_(\d{7})$/.exec(s || ''); if (!m) return null; const o = +m[1][0]; d = (o === 2 ? '1' : '0') + ([1, 2, 0][o] || 0) + m[1].slice(1); }
  const v = {}; TT_OPTS.forEach(([k, , o], i) => { v[k] = Math.min(o.length - 1, +(d[i] || 0)); }); return v;
}
function ttActive(o) {
  if (typeof COSM_FORCE !== 'undefined' && COSM_FORCE !== undefined) return COSM_FORCE === TT_ID;
  return !!o && o.id === save.outfit && save.cosmOn === TT_ID && ttOwn();
}
let TT_RB = -1, TT_JAM = false, TT_FORCE_V = null, ttGlowV = 0, ttGlowT = 0;
function ttGlowNow() { return ttGlowV * Math.exp(-(time - ttGlowT) * 1.8); }

/* ---------- Zeichnung ---------- */
function ttNote(g, x, y, s, col, a, rot, dbl) {
  if (a <= 0) return;
  if (TT_RB >= 0) { s *= 1.22; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= a; // v6.0 Supercharge: Noten glühen und ziehen Funken
    const h = (x * 7 + TT_RB * 140) % 360, gr = g.createRadialGradient(x + s, y - s * 2, 0, x + s, y - s * 2, s * 6); gr.addColorStop(0, `hsla(${h},100%,75%,.45)`); gr.addColorStop(1, `hsla(${h},100%,70%,0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(x + s, y - s * 2, s * 6, 0, TAU); g.fill();
    for (let k = 1; k <= 3; k++) { const yy = y + k * 2.2 * s, xx = x + Math.sin(TT_RB * 5 + k + x) * 1.2; g.fillStyle = `hsla(${h + k * 40},100%,80%,${0.6 - k * 0.17})`; g.save(); g.translate(xx, yy); g.rotate(TT_RB * 4 + k); g.fillRect(-0.45 * s, -0.45 * s, 0.9 * s, 0.9 * s); g.restore(); }
    g.restore(); }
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
    g.strokeStyle = TT_RB >= 0 ? `hsla(${(k * 40 + TT_RB * 120 + 360) % 360},100%,70%,${Math.min(1, base + 0.15)})` : `rgba(${k % 2 ? '255,216,120' : '214,170,255'},${Math.min(1, base)})`; g.lineWidth = 0.32 + kick * 0.15;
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
    ttNote(g, x, y - hop, 0.52 + kick * 0.08, TT_RB >= 0 ? `hsl(${(i * 72 + TT_RB * 120) % 360},100%,72%)` : i % 2 ? '#ffe08a' : '#e4c4ff', front ? 0.7 : 0.35, -0.1 + kick * 0.15 * (i % 2 ? 1 : -1), i % 3 === 0);
  }
  { const a = (t * 0.55 + 0.25) % TAU; if (ok(a)) { const [x, y] = P(a, 0); g.strokeStyle = front ? 'rgba(255,240,192,.7)' : 'rgba(255,240,192,.35)'; g.lineWidth = 0.5;
    g.beginPath(); g.moveTo(x + 0.4, y + 4.4); g.quadraticCurveTo(x - 1.4, y + 5, x - 0.8, y + 3.6); g.lineTo(x + 0.6, y - 4.4); g.quadraticCurveTo(x + 2, y - 6.4, x + 0.6, y - 6.2);
    g.quadraticCurveTo(x - 1.6, y - 4, x + 0.4, y - 1); g.quadraticCurveTo(x + 2.4, y + 1.6, x, y + 2); g.quadraticCurveTo(x - 2, y + 1.8, x - 1.6, y); g.quadraticCurveTo(x - 1, y - 1.6, x + 0.8, y - 1.6); g.stroke(); } }
  g.restore();
}
// Bass, senkrecht gezeichnet: unten y=0, Kopfplatte oben bei y≈-49
function ttBifSheen(g, t) { // Regenbogen-Saiten-Glühen am Bass
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) { g.strokeStyle = `hsla(${(i * 90 + t * 160) % 360},100%,70%,${0.45 + Math.sin(t * 8 + i) * 0.2})`; g.lineWidth = 0.7; ln(g, -1.2 + i * 0.8, -2, -1.2 + i * 0.8, -46); }
  g.restore(); }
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
  const TOP = [['#5e2244', '#2c0a1e'], ['#2e2e36', '#121216'], ['#28282e', '#0c0c10'], ['#4a3428', '#1e140e'], ['#2aa0a0', '#146060'], ['#efe4cc', '#c8b89a']][V.top];
  const glow = Math.min(1.6, st.glow || 0), fx_on = typeof GFX === 'undefined' || GFX.particles !== 0;
  g.save(); g.translate(x, y); g.scale(face * sc, sc); g.translate(0, 16.6); g.scale(1.14, 1.14); g.translate(0, -16.6); // etwas größer als normale Zwerge
  g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 1.3;
  g.fillStyle = 'rgba(0,0,0,.38)'; ell(g, 0, 16.6, 12.5, 4.4);
  // Bass-Druckwelle am Boden im Takt
  { const ph = ((t % TT_P) + TT_P) % TT_P / TT_P; g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(190,130,255,${(1 - ph) * (0.35 + glow * 0.3)})`; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 16, 11 + ph * 16, 3.6 + ph * 5, 0, 0, TAU); g.stroke(); g.restore(); }
  if (glow > 0.05) { g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const k = ((time * 1.6 + i / 3) % 1); g.strokeStyle = `rgba(200,140,255,${(1 - k) * 0.5 * Math.min(1, glow)})`; g.lineWidth = 1.4; g.beginPath(); g.ellipse(0, 0, 10 + k * 22, 6 + k * 13, 0, 0, TAU); g.stroke(); }
    g.restore(); }
  const BIF = !!st.bif || (V.bif === 1 && (!!save.ttBifSeen || !!st.preview)), bt = st.bt == null ? 9 : st.bt; TT_RB = BIF ? t : -1;
  if (BIF) { g.save(); g.globalCompositeOperation = 'lighter'; // Bifröst: Regenbogenstrahlen + Leuchten
    for (let i = 0; i < 12; i++) { const a = t * 0.6 + i * TAU / 12, L = 32 + Math.sin(t * 3 + i) * 5 + kick * 4;
      const gr = g.createRadialGradient(0, -8, 2, 0, -8, L); gr.addColorStop(0, `hsla(${(i * 30 + t * 90) % 360},100%,70%,.38)`); gr.addColorStop(1, `hsla(${(i * 30 + t * 90) % 360},100%,70%,0)`);
      g.beginPath(); g.moveTo(0, -8); g.lineTo(Math.cos(a - 0.05) * L, -8 + Math.sin(a - 0.05) * L); g.lineTo(Math.cos(a + 0.05) * L, -8 + Math.sin(a + 0.05) * L); g.closePath(); g.fillStyle = gr; g.fill(); }
    if (typeof glowSpr === 'function') { g.globalAlpha = 0.4; g.drawImage(glowSpr('#ffffff'), -30, -42, 60, 60); g.globalAlpha = 1; }
    g.restore();
    if (typeof bifWings === 'function') { bifWings(g, t, -8, 1.15); bifPillar(g, bt, -8); } }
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
  if (!jam) { g.save(); g.translate(-4.4, 10.4); g.rotate(-0.3); g.scale(0.8, 0.8); ttBass(g, V.col, t, V.carry === 0); if (BIF) ttBifSheen(g, t); g.restore(); }
  if (V.top === 1) { g.beginPath(); g.ellipse(-3.4, -7.4, 7.6, 4.4, -0.2, 0, TAU); fs(g, lin(0, -11, 0, -3, '#38383f', '#16161a'), OL); }
  if (MUL) { // Vokuhila: lange, gestufte Nackenmatte bis auf die Schultern, weht mit
    const sw = i => Math.sin(t * 2 + i * 1.3) * 1.3 + Math.sin(t * 3.3 + i) * 0.5 + walk * 1 + (jam ? ttKick(t - 0.14 - i * 0.02) * 2.2 - 0.5 : 0);
    const L = [[-7.6, -15, -11.4, 0.6, 2.6, -1.6, 0.4], [-6.4, -14, -9.6, 2.4, 2.6, -1, 0.6], [-4.6, -13, -7, 2.2, 2.4, -0.4, 0.6], [-3, -12, -4.4, 0.4, 2, 0.2, 0.4], [-8.4, -13, -12.2, -3, 2, -1.4, 0]];
    const mp = [() => { g.moveTo(-8.6, -16); g.bezierCurveTo(-11, -11, -10.6, -5, -9.4, -2); g.lineTo(-3.4, -2.4); g.bezierCurveTo(-4, -7, -3, -12, -1.4, -15); g.closePath(); }];
    const strand2 = (rx, ry, tx, ty, w, bx, by) => { const dx = tx - rx, dy = ty - ry, Ln = Math.hypot(dx, dy) || 1, nx = -dy / Ln, ny = dx / Ln, mx = rx + dx * 0.5 + bx, my = ry + dy * 0.5 + by;
      g.moveTo(rx + nx * w, ry + ny * w); g.quadraticCurveTo(mx + nx * w * 0.85, my + ny * w * 0.85, tx, ty); g.quadraticCurveTo(mx - nx * w * 0.85, my - ny * w * 0.85, rx - nx * w, ry - ny * w); g.closePath(); };
    L.forEach((q, i) => mp.push(() => { const w = sw(i); strand2(q[0], q[1], q[2] + w, q[3] - Math.abs(w) * 0.2, q[4], q[5] + w * 0.5, q[6]); }));
    g.strokeStyle = OL; g.lineWidth = 2; for (const p of mp) { g.beginPath(); p(); g.stroke(); }
    g.fillStyle = lin(0, -15, 0, 2, DARK ? HM : HM, DARK ? HL : HD); for (const p of mp) { g.beginPath(); p(); g.fill(); }
    g.save(); g.beginPath(); for (const p of mp) p(); g.clip();
    g.strokeStyle = 'rgba(110,74,34,.5)'; g.lineWidth = 0.5; L.forEach((q, i) => { g.beginPath(); g.moveTo(q[0] + 0.4, q[1] + 2); g.quadraticCurveTo((q[0] + q[2]) / 2 + q[5], (q[1] + q[3]) / 2, q[2] + sw(i) * 0.8 + 0.6, q[3] - 1.6); g.stroke(); });
    g.strokeStyle = 'rgba(255,250,230,.5)'; g.lineWidth = 0.6; for (const i of [0, 2]) { const q = L[i]; g.beginPath(); g.moveTo(q[0] - 0.6, q[1] + 3); g.quadraticCurveTo(q[0] - 2, (q[1] + q[3]) / 2, q[2] + sw(i) * 0.7 + 1, q[3] - 4); g.stroke(); }
    g.restore(); g.lineWidth = 1.3; }
  g.translate(0, -bob);

  // Beine (Jeans) + Sneaker
  const l1 = walk > 0 ? -walk * 2.2 : 0, l2 = walk < 0 ? walk * 2.2 : 0;
  for (const [bx, ly] of [[-7.4, l1], [1.2, l2]]) {
    const PN = [['#3a4a6a', '#222c44'], ['#2a2a30', '#101014'], ['#8a7a50', '#5a4e30'], ['#b02a2a', '#6a1414']][V.pants | 0];
    rr(g, bx + 0.6, 6 + ly * 0.5, 5.8, 8.4, 1.6); fs(g, lin(0, 6, 0, 14, PN[0], PN[1]), OL);
    if ((V.pants | 0) === 3) { g.strokeStyle = 'rgba(20,10,10,.5)'; g.lineWidth = 0.5; for (let k = 0; k < 3; k++) { ln(g, bx + 0.8, 7.5 + k * 2.4 + ly * 0.5, bx + 6.2, 7.5 + k * 2.4 + ly * 0.5); ln(g, bx + 1.8 + k * 1.8, 6.2 + ly * 0.5, bx + 1.8 + k * 1.8, 14 + ly * 0.5); } }
    if ((V.pants | 0) === 2) { rr(g, bx + 0.9, 9 + ly * 0.5, 2.6, 2.4, 0.5); g.lineWidth = 0.5; fs(g, '#6a5e3a', OL); }
    g.strokeStyle = 'rgba(160,190,240,.25)'; g.lineWidth = 0.5; ln(g, bx + 2, 8 + ly * 0.5, bx + 2.2, 13 + ly * 0.5); g.lineWidth = 1.3;
    const SH = [['#3a3a44', '#16161c'], ['#f4f4f6', '#c8c8d0'], ['#d83a3a', '#8a1a1a'], ['#7a5232', '#4a2e18']][V.shoe | 0];
    rr(g, bx - 0.6, 12.4 + ly, 8.4, 4.8, 2.4); fs(g, lin(0, 12.4 + ly, 0, 17 + ly, SH[0], SH[1]), OL);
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
  } else if (V.top >= 3) { if (typeof ttTopExtra === 'function') ttTopExtra(g, V.top, t);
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
  if (typeof ttTopOver === 'function') ttTopOver(g, V, t);
  g.save(); torso(); g.clip();
  if (V.carry === 0 && !jam) { g.strokeStyle = OL; g.lineWidth = 3.2; ln(g, 3.2, -9, 4.8, 10); g.strokeStyle = '#1e1e24'; g.lineWidth = 2.3; ln(g, 3.2, -9, 4.8, 10); g.fillStyle = '#9a9aa4'; rr(g, 3.1, 0, 2.4, 1.5, 0.4); g.fill(); }
  else { g.strokeStyle = OL; g.lineWidth = 3.4; ln(g, 5.6, -9.4, -8, 9); g.strokeStyle = '#6a4228'; g.lineWidth = 2.5; ln(g, 5.6, -9.4, -8, 9);
    g.strokeStyle = 'rgba(255,220,160,.6)'; g.lineWidth = 0.32; g.setLineDash([0.8, 0.8]); ln(g, 5.2, -8.4, -7.6, 8.2); g.setLineDash([]); }
  g.restore(); g.lineWidth = 1.3;
  if (BIF) ttArmor(g, t, kick);

  // ---------- Kopf (nickt im Takt) – frontal, nach Foto ----------
  g.save(); g.translate(0.4, -7 + (jam ? kick2 * 0.7 : 0)); g.rotate(nod); g.translate(-0.4, 7);
  rr(g, -2.6, -8.4, 6, 4, 1.6); fs(g, SKIN2, OL); // Hals
  const CXF = 0.4; // Gesichtsmitte
  const head = () => { g.beginPath(); g.moveTo(-8.4, -13.6); g.bezierCurveTo(-8.6, -21, -3, -24, 1.4, -23.8); g.bezierCurveTo(7, -23.6, 10.2, -19.6, 9.8, -14.6);
    g.quadraticCurveTo(9.8, -11.2, 8.9, -9.4); g.quadraticCurveTo(7.8, -6, 5.6, -4.4); g.quadraticCurveTo(4, -3.2, 2.4, -3.2); g.quadraticCurveTo(-0.2, -3.4, -2.6, -5); g.quadraticCurveTo(-6.4, -7.4, -7.9, -10); g.quadraticCurveTo(-8.4, -11.6, -8.4, -13.6); g.closePath(); };
  head(); fs(g, lin(-4, -24, 6, -3, SKIN, SKIN2), OL);
  g.save(); head(); g.clip();
  g.fillStyle = 'rgba(160,90,60,.16)'; g.beginPath(); g.ellipse(-4.6, -6.6, 6, 4, 0.4, 0, TAU); g.fill(); // Kieferschatten
  g.strokeStyle = 'rgba(170,100,70,.28)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(8.2, -12); g.quadraticCurveTo(7.4, -9.6, 6.6, -8.6); g.stroke(); // Wangenknochen
  g.fillStyle = 'rgba(255,255,255,.18)'; ell(g, -1.6, -19.6, 4, 1.8);
  if (V.beard === 2) { g.fillStyle = 'rgba(150,100,56,.4)'; for (let i = 0; i < 26; i++) { const k = i / 25, xx = -6.6 + k * 14.8, yy = -8.2 + Math.sin(k * Math.PI) * 4.6 + ((i * 7) % 3) * 0.5; circ(g, xx, yy, 0.3); } }
  g.restore();
  // Ohr + Ohrstöpsel
  if (V.hat !== 3) { g.beginPath(); g.ellipse(-6, -11.8, 1.7, 2.5, -0.15, 0, TAU); g.lineWidth = 0.9; fs(g, SKIN2, OL); g.strokeStyle = SKIN3; g.lineWidth = 0.5; g.beginPath(); g.arc(-5.9, -11.8, 0.9, -1.2, 1.4); g.stroke(); g.lineWidth = 1.3;
    if (V.hat !== 1) { g.beginPath(); g.arc(-5.8, -11.4, 1.1, 0, TAU); g.lineWidth = 0.55; fs(g, '#f6f6f8', '#8a8a94'); g.fillStyle = '#c8c8d0'; circ(g, -6, -11.7, 0.4); g.lineWidth = 1.3; } }
  // Augen – schmaler, mit Lid: lässig-selbstbewusster Blick
  const fur = V.hat === 1;
  for (const [ex, rx] of [[-0.8, 1.55], [5.6, 1.75]]) {
    g.fillStyle = '#fff'; ell(g, ex, -13.6, rx, 1.35);
    g.fillStyle = '#7a8a5a'; circ(g, ex + 0.45, -13.5, 1.05); g.fillStyle = '#1a1a1a'; circ(g, ex + 0.5, -13.5, 0.5); g.fillStyle = '#fff'; circ(g, ex + 0.85, -13.95, 0.32);
    g.strokeStyle = OL; g.lineWidth = 0.95; g.beginPath(); g.moveTo(ex - rx - 0.2, -13.9); g.quadraticCurveTo(ex, -15.3, ex + rx + 0.3, -14.1); g.stroke(); // Oberlid
    g.strokeStyle = 'rgba(120,70,50,.45)'; g.lineWidth = 0.45; g.beginPath(); g.moveTo(ex - rx * 0.7, -12.5); g.quadraticCurveTo(ex, -12.1, ex + rx * 0.8, -12.5); g.stroke();
  }
  { g.strokeStyle = BROW; g.lineCap = 'round'; // kräftige, leicht schräge Brauen
    g.lineWidth = 1.35; g.beginPath(); g.moveTo(-3, -16.2); g.quadraticCurveTo(-1, -16.9, 1.1, -16.3); g.stroke();
    g.beginPath(); g.moveTo(3.6, -16.5); g.quadraticCurveTo(5.8, -17.6 - kick * (jam ? 0.5 : 0), 7.8, -16.9); g.stroke(); g.lineWidth = 1.3; }
  // Nase (Profil)
  g.beginPath(); g.moveTo(2.8, -13.4); g.quadraticCurveTo(4, -11, 5.6, -9.6); g.quadraticCurveTo(5.4, -8.6, 3.6, -8.9); g.lineTo(3.2, -9.6); g.closePath(); g.fillStyle = SKIN2; g.fill();
  g.strokeStyle = SKIN3; g.lineWidth = 0.7; g.beginPath(); g.moveTo(2.8, -13.2); g.quadraticCurveTo(4, -11, 5.6, -9.6); g.quadraticCurveTo(5.3, -8.6, 3.6, -8.9); g.stroke();
  g.fillStyle = 'rgba(120,60,40,.5)'; circ(g, 4.2, -9.3, 0.35);
  // Mund: Grinsen auf einer Seite
  g.beginPath(); g.moveTo(2.4, -6.1); g.quadraticCurveTo(4.8, -5.7, 7, -6.8); g.quadraticCurveTo(5.6, -3.6, 3.6, -4.4); g.quadraticCurveTo(2.6, -4.9, 2.4, -6.1); g.closePath(); g.lineWidth = 0.6; fs(g, '#7a2420', '#4a1410');
  g.save(); g.clip(); g.fillStyle = '#fbf6ee'; g.beginPath(); g.moveTo(2.4, -6.3); g.quadraticCurveTo(4.8, -5.9, 7.1, -7); g.lineTo(7, -6); g.quadraticCurveTo(4.8, -4.9, 2.4, -5.4); g.closePath(); g.fill(); g.fillStyle = '#e06a6a'; ell(g, 4.4, -4.2, 1.4, 0.7); g.restore();
  // Schnurrbart (rötlich-braun)
  g.beginPath(); g.moveTo(1.4, -6.6); g.quadraticCurveTo(2.4, -8.5, 4.4, -8.1); g.quadraticCurveTo(6.6, -8.4, 7.7, -7.6); g.quadraticCurveTo(6.4, -7.1, 4.4, -7.1); g.quadraticCurveTo(2.6, -7.2, 1.4, -6.6); g.closePath(); g.lineWidth = 0.55; fs(g, MU, '#5a3418');
  if (V.beard === 0) { g.beginPath(); g.moveTo(3.4, -4.6); g.quadraticCurveTo(4.2, -4.1, 5, -4.6); g.quadraticCurveTo(4.8, -3.4, 4.2, -3); g.quadraticCurveTo(3.5, -3.5, 3.4, -4.6); g.closePath(); g.lineWidth = 0.45; fs(g, MU, '#5a3418'); }
  g.lineWidth = 1.3;
  if (V.gl === 0) {
    g.strokeStyle = '#d0aa5e'; g.lineWidth = 0.7;
    g.beginPath(); g.ellipse(-0.8, -13.6, 2.6, 2.7, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(5.7, -13.6, 2.85, 2.85, 0, 0, TAU); g.stroke();
    g.beginPath(); g.moveTo(1.8, -14); g.quadraticCurveTo(2.4, -14.8, 2.9, -14); g.stroke(); ln(g, -3.4, -14, -5.8, -12.6);
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 0.4; g.beginPath(); g.arc(-0.8, -13.6, 2, 3.6, 4.4); g.stroke(); g.beginPath(); g.arc(5.7, -13.6, 2.2, 3.6, 4.4); g.stroke();
    g.lineWidth = 1.3;
  }
  // Haare – gestufte, zerzauste Strähnen, wehen im Wind
  const strand = (rx, ry, tx, ty, w, bx, by) => { const dx = tx - rx, dy = ty - ry, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, mx = rx + dx * 0.5 + bx, my = ry + dy * 0.5 + by;
    g.moveTo(rx + nx * w, ry + ny * w); g.quadraticCurveTo(mx + nx * w * 0.85, my + ny * w * 0.85, tx, ty); g.quadraticCurveTo(mx - nx * w * 0.85, my - ny * w * 0.85, rx - nx * w, ry - ny * w); g.closePath(); };
  const wind = (i, a) => (Math.sin(t * 2.1 + i * 1.7) * 1.15 + Math.sin(t * 3.4 + i * 0.9) * 0.55) * a + (mv ? walk * 0.8 * a : 0) + (jam ? (ttKick(t - 0.12 - i * 0.012) * 2.4 - 0.6) * a : 0);
  {
    const under = V.hat === 2 || V.hat >= 4, parts = [], hl = [];
    parts.push(() => { g.moveTo(-8.6, -11); g.bezierCurveTo(-10, -19, -5, -24.8, 1.2, -24.6); g.bezierCurveTo(7.4, -24.4, 10.8, -20.4, 10.2, -15.4); g.quadraticCurveTo(6.4, -18.4, 0.6, -18.2); g.quadraticCurveTo(-4.6, -18, -6.6, -14.4); g.quadraticCurveTo(-7.4, -12.6, -7.6, -10.4); g.closePath(); });
    // [Wurzel x,y, Spitze x,y, Breite, Biegung x,y, Windstärke]
    const spikes = [[-3.4, -22.6, -9, -27, 2.3, -1.2, -0.8, 1], [-0.4, -23.8, -2.6, -29, 2.3, -1, -0.4, 1.1], [2.8, -23.8, 4.4, -29.2, 2.2, 0.9, -0.6, 1.1], [5.8, -22.6, 9.6, -26.4, 2.1, 1, -0.6, 1], [-6.4, -20.2, -11.8, -21.6, 2, -0.6, -1, 0.9], [-8, -16, -11.6, -13, 1.7, -1, 0, 0.7]];
    const fringe = [[-2.6, -21.6, 3.4, -17.2, 2.6, 0.8, -1.2, 0.6], [0.2, -22.6, 7, -17, 2.9, 1.4, -1.6, 0.7], [2.8, -23, 9.8, -17.6, 2.7, 1.2, -1.2, 0.8], [5.4, -22, 11.8, -16, 2.3, 0.8, -0.8, 0.9], [8, -20, 11.6, -13, 1.6, 0.6, 0, 0.7]];
    spikes.forEach((q, i) => { if (fur ? q[1] > -20 : (!under || q[3] > -24)) parts.push(() => { const w = wind(i, q[7]); strand(q[0], q[1], q[2] + w * (BIF ? 0.6 : 1) + (BIF ? Math.sign(q[2] - q[0]) * 0.8 : 0), q[3] - Math.abs(w) * 0.25 - (BIF ? 2.4 + Math.sin(t * 7 + i * 1.3) * 0.7 : 0), q[4] * (BIF ? 1.08 : 1), q[5] + w * 0.5, q[6]); }); if (i < 4 && !fur) hl.push([q, i]); });
    fringe.forEach((q, i) => parts.push(() => { const w = wind(i + 7, q[7]); strand(q[0], q[1], q[2] + w, q[3] + wind(i + 11, q[7] * 0.5) + (jam ? Math.abs(w) * 0.3 : 0), q[4], q[5] + w * 0.5, q[6]); }));
    g.strokeStyle = OL; g.lineWidth = 2.1; for (const p of parts) { g.beginPath(); p(); g.stroke(); }
    g.fillStyle = DARK ? lin(0, -27, 3, -14, HD, HL) : lin(0, -28, 4, -14, HL, HM); for (const p of parts) { g.beginPath(); p(); g.fill(); }
    // Tiefe: Schatten am Ansatz, Lichter auf den Spitzen
    g.save(); g.beginPath(); for (const p of parts) p(); g.clip();
    g.fillStyle = 'rgba(120,80,30,.28)'; g.beginPath(); g.ellipse(-3, -17.6, 8, 2.6, 0.1, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(150,104,48,.55)'; g.lineWidth = 0.5;
    for (const [i, q] of fringe.entries()) { g.beginPath(); g.moveTo(q[0] + 0.6, q[1] + 1.2); g.quadraticCurveTo((q[0] + q[2]) / 2 + q[5], (q[1] + q[3]) / 2 + q[6] + 0.8, q[2] - 1 + wind(i + 7, q[7]) * 0.8, q[3] - 0.6); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,240,.7)'; g.lineWidth = 0.75;
    for (const [q, i] of hl) { const o = wind(i, q[7]); g.beginPath(); g.moveTo(q[0] * 0.7, q[1] + 1.4); g.quadraticCurveTo((q[0] + q[2]) / 2, (q[1] + q[3]) / 2 + 0.6, q[2] * 0.8 + o * 0.7, q[3] + 1.8); g.stroke(); }
    g.beginPath(); g.moveTo(-3, -23.2); g.quadraticCurveTo(1.4, -24.8, 5.6, -23); g.stroke();
    if (BIF && typeof bifSheen === 'function') bifSheen(g, t, -13, -32, 13, -13);
    g.restore();
    if (BIF && typeof bifHairWisps === 'function' && !fur) bifHairWisps(g, t, [[-9, -29], [-2.6, -31.4], [4.4, -31.6], [9.6, -28.4], [-11.8, -23]]);
    // lose Härchen
    g.strokeStyle = HM; g.globalAlpha = 0.7; g.lineWidth = 0.35;
    if (!fur) for (let i = 0; i < 2; i++) { const f = Math.sin(t * 2.6 + i * 2) * 1; g.beginPath(); g.moveTo(-1 + i * 5, -26); g.quadraticCurveTo(-1.6 + i * 5 + f, -28, 0.4 + i * 5.4 + f, -28.6); g.stroke(); }
    g.globalAlpha = 1; g.lineWidth = 1.3;
  }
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
    g.strokeStyle = OL; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-6.6, -15); g.bezierCurveTo(-7, -29.6, 10.4, -30, 10.4, -15.6); g.stroke();
    g.strokeStyle = '#2a2e44'; g.lineWidth = 2.2; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-4, -23.6); g.quadraticCurveTo(1.6, -28.4, 6.4, -25); g.stroke();
    g.beginPath(); g.ellipse(10.4, -13, 1.5, 4, 0, 0, TAU); g.lineWidth = 1; fs(g, '#1c2034', OL);
    g.beginPath(); g.ellipse(-6.4, -12, 3.8, 5, -0.1, 0, TAU); g.lineWidth = 1.2; fs(g, lin(-9, -16, -4, -7, '#3a3e58', '#141826'), OL);
    g.beginPath(); g.ellipse(-7, -12, 2, 3.2, -0.1, 0, TAU); g.fillStyle = 'rgba(255,255,255,.12)'; g.fill(); g.lineWidth = 1.3;
  } else if (V.hat === 4) { // 7.3: Strickmütze mit Bommel
    const dome = () => { g.beginPath(); g.moveTo(-9.8, -18.6); g.bezierCurveTo(-10.4, -33, 11.6, -33.4, 11, -18.6); g.closePath(); };
    dome(); g.lineWidth = 1.3; fs(g, lin(-8, -32, 8, -18, '#3a7a58', '#1f4a34'), OL);
    g.save(); dome(); g.clip(); g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 0.5; for (let i = 0; i < 10; i++) ln(g, -9 + i * 2.2, -31, -9.4 + i * 2.25, -18.6);
    g.fillStyle = '#f2e6c8'; g.fillRect(-12, -26.4, 24, 1.8); g.fillStyle = 'rgba(255,255,255,.16)'; ell(g, -3, -28.6, 4, 1.6); g.restore();
    rr(g, -10.6, -21, 22.6, 4.8, 2); g.lineWidth = 1.2; fs(g, lin(0, -21, 0, -16, '#2f6a4a', '#1a3a2a'), OL);
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 0.5; for (let i = 0; i < 12; i++) ln(g, -9.4 + i * 1.9, -20.4, -9.4 + i * 1.9, -16.8);
    const bx = 0.6 + Math.sin(t * 3) * 0.8, by = -32.6 + Math.abs(Math.sin(t * 6)) * -0.4;
    g.beginPath(); g.arc(bx, by, 3.6, 0, TAU); g.lineWidth = 1.1; fs(g, '#f2e6c8', OL);
    g.strokeStyle = 'rgba(160,140,100,.7)'; g.lineWidth = 0.45; for (let i = 0; i < 8; i++) { const a = i * TAU / 8; ln(g, bx + Math.cos(a) * 1.2, by + Math.sin(a) * 1.2, bx + Math.cos(a) * 3.2, by + Math.sin(a) * 3.2); }
    g.lineWidth = 1.3;
  } else if (V.hat === 5) { // 7.3: Fischerhut
    g.beginPath(); g.moveTo(-8.6, -19.4); g.quadraticCurveTo(-8.4, -28.8, 0.8, -29.2); g.quadraticCurveTo(9.8, -28.8, 10.2, -19.4); g.closePath(); g.lineWidth = 1.3; fs(g, lin(0, -29, 0, -19, '#e8dcb8', '#c8b88e'), OL);
    g.strokeStyle = 'rgba(120,100,60,.45)'; g.lineWidth = 0.45; g.beginPath(); g.moveTo(-5, -26); g.quadraticCurveTo(0.8, -28, 6.6, -26); g.stroke();
    rr(g, -8.8, -22.2, 19.2, 2.8, 1); g.lineWidth = 1; fs(g, '#2a2e44', OL);
    g.beginPath(); g.moveTo(-14.6, -16.4); g.quadraticCurveTo(-12, -20.4, -8.8, -19.6); g.lineTo(10.4, -19.6); g.quadraticCurveTo(14, -20.4, 16.2, -16.4); g.quadraticCurveTo(0.8, -18.6, -14.6, -16.4); g.closePath(); g.lineWidth = 1.2; fs(g, lin(0, -20, 0, -16, '#d8caa0', '#a8966a'), OL);
    g.strokeStyle = 'rgba(80,60,30,.5)'; g.lineWidth = 0.4; g.setLineDash([0.7, 0.7]); g.beginPath(); g.moveTo(-13, -17.2); g.quadraticCurveTo(0.8, -19.2, 14.6, -17.2); g.stroke(); g.setLineDash([]);
    g.fillStyle = 'rgba(255,255,255,.2)'; ell(g, -3, -26.4, 3.6, 1.4); g.lineWidth = 1.3;
  } else if (V.hat === 6) { // 7.3: Cap rückwärts
    g.beginPath(); g.moveTo(-9.4, -18.4); g.bezierCurveTo(-10, -31.4, 11.2, -31.6, 10.8, -18.4); g.closePath(); g.lineWidth = 1.3; fs(g, lin(-8, -30, 8, -18, '#d23a2a', '#8a1a14'), OL);
    g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(0.8, -29.6); g.lineTo(0.8, -18.6); g.moveTo(-4.6, -28); g.quadraticCurveTo(-5.4, -23, -4.8, -18.6); g.moveTo(6.2, -28); g.quadraticCurveTo(7, -23, 6.4, -18.6); g.stroke();
    g.beginPath(); g.arc(0.8, -29.4, 1.1, 0, TAU); g.lineWidth = 0.8; fs(g, '#8a1a14', OL);
    // Schirm nach hinten
    g.beginPath(); g.moveTo(-9, -20.6); g.quadraticCurveTo(-14.6, -21.6, -16.2, -18.4); g.quadraticCurveTo(-13, -17.6, -9.2, -18.2); g.closePath(); g.lineWidth = 1.1; fs(g, '#18181a', OL);
    // Verschluss-Öffnung vorn mit Haaren
    g.beginPath(); g.ellipse(2.4, -20.4, 3.6, 1.8, 0, Math.PI, TAU); g.fillStyle = HM; g.fill(); g.lineWidth = 0.7; g.strokeStyle = OL; g.stroke();
    g.fillStyle = '#f2f2f2'; g.fillRect(-1.2, -19.6, 7.2, 1.1); g.strokeStyle = OL; g.lineWidth = 0.4; g.strokeRect(-1.2, -19.6, 7.2, 1.1);
    g.fillStyle = 'rgba(255,255,255,.2)'; ell(g, -3.4, -27, 3.4, 1.4); g.lineWidth = 1.3;
  }
  g.restore(); // Kopf

  // Arme / Bass vorne
  if (jam) {
    const strum = Math.sin(t * Math.PI * 2 / TT_P * 2), BX = 10.6, BY = 6.4, BR = 1.02, BS = 0.72;
    g.save(); g.translate(BX, BY); g.rotate(-BR); g.scale(BS, BS); ttBass(g, V.col, t, false); if (BIF) ttBifSheen(g, t); g.restore();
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
  if (BIF && typeof bifSparks === 'function') bifSparks(g, t, 10, 16, -32);
  g.restore();
}
// v6.0 Bifröst-Supercharge: Prismenrüstung – Kristall-Schulterstücke, Brustplatte mit Bass-Rune, Regenbogenkanten
function ttArmor(g, t, kick) {
  const H = k => `hsl(${(k + t * 120) % 360},100%,68%)`, steel = (y0, y1) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, '#f6f9fd'); gr.addColorStop(0.55, '#b8c4d6'); gr.addColorStop(1, '#6a7890'); return gr; };
  // Brustplatte
  g.beginPath(); g.moveTo(-6.6, -7.6); g.quadraticCurveTo(1, -9.4, 8.2, -7.6); g.lineTo(7.4, 2.6); g.quadraticCurveTo(1, 6.4, -5.6, 2.6); g.closePath();
  g.lineWidth = 1.1; g.fillStyle = steel(-9, 3); g.fill(); g.strokeStyle = OL; g.stroke();
  g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(-4.6, -7.6); g.lineTo(-1.4, -7.6); g.lineTo(-3.8, 1); g.lineTo(-5.6, 0); g.closePath(); g.fill();
  if (typeof bifSheen === 'function') bifSheen(g, t, -8, -10, 9, 4); g.restore();
  g.strokeStyle = H(0); g.lineWidth = 0.7; g.beginPath(); g.moveTo(-5.4, 2.2); g.quadraticCurveTo(1, 5.6, 6.4, 2.2); g.stroke();
  // Kristall in der Mitte (pulsiert im Beat) mit Bass-Schlüssel-Rune
  g.save(); g.translate(1, 0.4); const R = 2.2 + kick * 0.5;
  g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(0, 0, 0, 0, 0, R * 3.2); gl.addColorStop(0, `hsla(${(t * 120) % 360},100%,72%,${0.55 + kick * 0.35})`); gl.addColorStop(1, 'hsla(0,0%,100%,0)'); g.fillStyle = gl; g.beginPath(); g.arc(0, 0, R * 3.2, 0, TAU); g.fill(); g.restore();
  g.beginPath(); g.moveTo(0, -R * 1.3); g.lineTo(R, 0); g.lineTo(0, R * 1.3); g.lineTo(-R, 0); g.closePath();
  const cg = g.createLinearGradient(-R, -R, R, R); for (let i = 0; i <= 4; i++) cg.addColorStop(i / 4, H(i * 90)); g.fillStyle = cg; g.fill(); g.lineWidth = 0.6; g.strokeStyle = OL; g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 0.35; g.beginPath(); g.moveTo(-0.5, -0.9); g.quadraticCurveTo(0.6, -1.1, 0.5, -0.1); g.quadraticCurveTo(0.3, 0.8, -0.6, 1.1); g.stroke(); g.fillStyle = '#fff'; circ(g, 0.9, -0.6, 0.22); circ(g, 0.9, 0.2, 0.22);
  g.restore();
  // Schulterstücke: drei gestaffelte Platten + Kristallzacken
  for (const [sx, sd] of [[-7.4, -1], [8.4, 1]]) { g.save(); g.translate(sx, -6.6); g.scale(sd, 1);
    for (let k = 2; k >= 0; k--) { g.beginPath(); g.ellipse(1 + k * 0.9, k * 1.6, 4.6 - k * 0.6, 3 - k * 0.3, 0.25, Math.PI * 1.02, Math.PI * 2.08); g.closePath(); g.lineWidth = 0.9; g.fillStyle = steel(-3, 3 + k); g.fill(); g.strokeStyle = OL; g.stroke();
      g.strokeStyle = H(k * 60 + sd * 40); g.lineWidth = 0.45; g.beginPath(); g.ellipse(1 + k * 0.9, k * 1.6, 3.6 - k * 0.6, 2.1 - k * 0.3, 0.25, Math.PI * 1.15, Math.PI * 1.9); g.stroke(); }
    for (let k = 0; k < 3; k++) { const a = -2.1 + k * 0.45, L = 3.6 + (k === 1 ? 1.6 : 0) + Math.sin(t * 5 + k) * 0.3; g.save(); g.translate(1.6 + Math.cos(a) * 3, -0.4 + Math.sin(a) * 2.2); g.rotate(a + Math.PI / 2);
      g.beginPath(); g.moveTo(-0.9, 0); g.lineTo(0, -L); g.lineTo(0.9, 0); g.closePath(); g.fillStyle = H(k * 70 + sd * 90); g.fill(); g.lineWidth = 0.45; g.strokeStyle = OL; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.moveTo(-0.35, -0.3); g.lineTo(0, -L * 0.8); g.lineTo(0.05, -0.3); g.closePath(); g.fill(); g.restore(); }
    g.fillStyle = '#ffe08a'; circ(g, 1.4, 0.8, 0.5); g.restore(); }
  g.lineWidth = 1.3;
}

/* ---------- Jam im Lager: ab und zu holt Atze den Bass raus und spielt ein Riff ---------- */
const TT_CYC = 45, TT_JAMLEN = 8 * TT_P * 2; // alle 45 s ein Riff über 16 Schläge (≈ 9 s)
let ttOff = 0; // v6.0: per Knopf verschiebbarer Jam-Zyklus
const ttCyc = () => (((time - ttOff) % TT_CYC) + TT_CYC) % TT_CYC;
let ttManT = -1e9; // v6.2: Atze spielt nur noch auf Knopfdruck
function ttJamOn() { const d = time - ttManT; return d >= 0 && d < TT_JAMLEN; }
let ttJamIdx = -1;
function ttJamAudio() {
  return; // kein automatisches Riff mehr – nur über den Jam-Knopf
  if (!ttActive(outfitObj()) || !ttJamOn()) return;
  const idx = Math.floor((time - ttOff) / TT_CYC); if (idx === ttJamIdx) return; ttJamIdx = idx;
  if (!save.sound || typeof actx === 'undefined' || !actx || document.hidden || state !== 'menu' || curTab !== 'home') return;
  try { if (actx.state === 'suspended') actx.resume(); ttPlayRandom(TT_P - (((time % TT_P) + TT_P) % TT_P)); } catch (e) { }
}
// zufällig eines der beiden Riffs (nie zweimal hintereinander dasselbe ist langweilig → 65 % Wechsel)
let ttLastRiff = -1;
function ttPlayRandom(delay) { const k = ttLastRiff < 0 ? (Math.random() < 0.5 ? 0 : 1) : (Math.random() < 0.65 ? 1 - ttLastRiff : ttLastRiff); ttLastRiff = k; if (k) ttFunk(delay); else ttRiff(delay); }
// Jam per Knopfdruck
function ttJamNow() {
  if (!ttActive(outfitObj())) return;
  if (ttJamOn()) { toastMenu('Atze spielt doch schon! 🎸'); return; }
  try { initAudio(); } catch (e) { }
  ttManT = time; ttOff = time - 2.02;
  ttJamIdx = Math.floor((time - ttOff) / TT_CYC);
  if (!save.sound) { toastMenu('Ton ist aus – Atze spielt stumm 🤫'); return; }
  try { if (actx && actx.state === 'suspended') actx.resume(); if (actx) ttPlayRandom(0.05); } catch (e) { }
}
// eigenes Fuzz-Bassriff: treibende Sechzehntel, verzerrt (Rock-Stil), 4 Takte = 16 Schläge
let ttFuzzCurve = null;
function ttRiff(delay) {
  const N = { E2: 82.41, Fs2: 92.5, G2: 98, A2: 110, B2: 123.47, C3: 130.81, D3: 146.83, E3: 164.81 };
  const bar = s => s.split(' ').map(k => k === '-' ? 0 : N[k]);
  const seq = [].concat(
    bar('E2 E2 E3 E2 G2 E2 A2 E2 B2 E2 A2 E2 G2 E2 D3 B2'),
    bar('E2 E2 E3 E2 G2 E2 A2 E2 B2 E2 A2 E2 G2 E2 D3 B2'),
    bar('C3 C3 G2 C3 E3 C3 D3 C3 B2 B2 Fs2 B2 D3 B2 A2 G2'),
    bar('E2 E2 E3 E2 G2 E2 A2 E2 B2 B2 A2 G2 Fs2 G2 A2 B2'));
  const step = TT_P / 4, t0 = actx.currentTime + Math.max(0.03, delay || 0);
  if (!ttFuzzCurve) { ttFuzzCurve = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; ttFuzzCurve[i] = Math.tanh(x * 6) * 0.9; } }
  const out = actx.createGain(); out.gain.value = 0.08; out.connect(actx.destination);
  const pre = actx.createGain(); pre.gain.value = 1.4;
  const fuzz = actx.createWaveShaper(); fuzz.curve = ttFuzzCurve; fuzz.oversample = '2x';
  const tone = actx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 2600; tone.Q.value = 1.2;
  const mid = actx.createBiquadFilter(); mid.type = 'peaking'; mid.frequency.value = 700; mid.gain.value = 6; mid.Q.value = 1; // hörbar auf Handylautsprechern
  pre.connect(fuzz); fuzz.connect(tone); tone.connect(mid); mid.connect(out);
  seq.forEach((f, i) => { if (!f) return;
    const t = t0 + i * step, acc = i % 4 === 0 ? 1 : 0.8;
    const o = actx.createOscillator(), o2 = actx.createOscillator(), g = actx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o2.type = 'square'; o2.frequency.setValueAtTime(f * 2.004, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5 * acc, t + 0.006); g.gain.exponentialRampToValueAtTime(0.18 * acc, t + step * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + step * 0.95);
    o.connect(g); o2.connect(g); g.connect(pre);
    const sub = actx.createOscillator(), sg = actx.createGain(); sub.type = 'sine'; sub.frequency.setValueAtTime(f, t); // Fundament für Kopfhörer/Boxen
    sg.gain.setValueAtTime(0.0001, t); sg.gain.exponentialRampToValueAtTime(0.55 * acc, t + 0.006); sg.gain.exponentialRampToValueAtTime(0.0001, t + step * 0.95);
    sub.connect(sg); sg.connect(out);
    o.start(t); o2.start(t); sub.start(t); o.stop(t + step); o2.stop(t + step); sub.stop(t + step);
  });
}
// v6.0 zweites, eigenes Riff: Slap-Funk in D-Dorisch – trocken, Oktav-Pops, Ghost-Notes (x) und Pausen (-)
function ttFunk(delay) {
  const N = { D2: 73.42, F2: 87.31, G2: 98, A2: 110, Bb2: 116.54, C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196, A3: 220 };
  const bar = s => s.split(' ');
  const seq = [].concat(
    bar('D2 - x D3 - D2 x - F2 - G2 x A2 - C3 x'),
    bar('D2 - x D3 - D2 x - A2 - G2 - F2 x D2 -'),
    bar('G2 - x G3 - G2 x - Bb2 - C3 x D3 - F3 x'),
    bar('A2 - x A3 - A2 - C3 x D3 - x E3 - C3 A2'));
  const step = TT_P / 4, t0 = actx.currentTime + Math.max(0.03, delay || 0);
  const out = actx.createGain(); out.gain.value = 0.11; out.connect(actx.destination);
  const comp = actx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4; comp.connect(out);
  const mid = actx.createBiquadFilter(); mid.type = 'peaking'; mid.frequency.value = 900; mid.gain.value = 5; mid.Q.value = 0.9; mid.connect(comp); // Handylautsprecher
  let noise = null;
  seq.forEach((k, i) => { if (k === '-') return;
    const t = t0 + i * step;
    if (k === 'x') { // Ghost-Note: gedämpfter Klick
      if (!noise) { noise = actx.createBuffer(1, Math.floor(actx.sampleRate * 0.05), actx.sampleRate); const d = noise.getChannelData(0); for (let j = 0; j < d.length; j++) d[j] = (Math.random() * 2 - 1) * Math.exp(-j / (d.length * 0.18)); }
      const src = actx.createBufferSource(), bp = actx.createBiquadFilter(), g = actx.createGain(); src.buffer = noise; bp.type = 'bandpass'; bp.frequency.value = 1100; bp.Q.value = 1.4; g.gain.value = 0.55;
      src.connect(bp); bp.connect(g); g.connect(mid); src.start(t); return; }
    const f = N[k], pop = f >= 146, acc = i % 4 === 0 ? 1 : 0.85, len = step * (pop ? 0.7 : 1.4);
    const o = actx.createOscillator(), o2 = actx.createOscillator(), lp = actx.createBiquadFilter(), g = actx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o2.type = 'square'; o2.frequency.setValueAtTime(f * 1.003, t);
    lp.type = 'lowpass'; lp.Q.value = pop ? 6 : 3; lp.frequency.setValueAtTime(pop ? 4200 : 2600, t); lp.frequency.exponentialRampToValueAtTime(pop ? 900 : 380, t + len * 0.7); // Slap-Zupf: Filter klappt schnell zu
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime((pop ? 0.42 : 0.5) * acc, t + 0.004); g.gain.exponentialRampToValueAtTime(0.12 * acc, t + len * 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(mid);
    const sub = actx.createOscillator(), sg = actx.createGain(); sub.type = 'sine'; sub.frequency.setValueAtTime(pop ? f / 2 : f, t);
    sg.gain.setValueAtTime(0.0001, t); sg.gain.exponentialRampToValueAtTime(0.5 * acc, t + 0.005); sg.gain.exponentialRampToValueAtTime(0.0001, t + len); sub.connect(sg); sg.connect(comp);
    o.start(t); o2.start(t); sub.start(t); o.stop(t + len + 0.02); o2.stop(t + len + 0.02); sub.stop(t + len + 0.02);
  });
}
// Ton schon beim ersten Antippen im Menü freischalten (vorher erst beim Start eines Laufs)
document.addEventListener('pointerdown', () => { try { initAudio(); } catch (e) { } }, { capture: true, passive: true });

/* ---------- Einhängen ---------- */
{
  const _dd = drawDwarf;
  drawDwarf = function (g, x, y, face, sc, o, st) {
    if (!ttActive(o)) return _dd(g, x, y, face, sc, o, st);
    const s = Object.assign({}, st || {}); if (!s.t) s.t = time;
    const inRun = typeof run !== 'undefined' && run && (state === 'play' || state === 'pause' || state === 'levelup');
    if (inRun) { s.glow = ttGlowNow(); if (run.buff && run.buff.bif) { s.bif = true; s.bt = time - (run.buff.bifT || 0); } } else if (TT_JAM && ttJamOn()) s.jam = true;
    drawAtze(g, x, y, face, sc, s, TT_FORCE_V || ttVar());
  };
  const _hh = drawHomeHero;
  drawHomeHero = function () { TT_JAM = true; try { _hh(); } finally { TT_JAM = false; } ttJamAudio(); ttJamVis(); };
  if (typeof bifrostHit === 'function') { const _bh = bifrostHit;
    bifrostHit = function () { const r = _bh.apply(this, arguments);
      if (run && run.buff && run.buff.bif && ttActive(outfitObj())) { if (!save.ttBifSeen) { save.ttBifSeen = 1; persist(); } toast('{star} Atze rockt im Bifröst-Look!', '#d0b0ff');
        for (let i = 0; i < 40; i++) { const a = rand(0, TAU), v = rand(60, 220); parts.push({ x: p.x, y: p.y - 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.9, max: 0.9, col: pick(RAINBOW6), size: rand(2, 3.5) }); } }
      return r; }; }
  const _ke = killEnemy;
  killEnemy = function () { const r = _ke.apply(this, arguments); ttGlowV = Math.min(1.6, ttGlowNow() + 0.45); ttGlowT = time; return r; };
}

/* ---------- v6.0 Jam-Knopf im Lager (nur mit Atze-Skin) ---------- */
UI.bassjam = g => { g.save(); g.rotate(-0.5);
  g.beginPath(); g.ellipse(0, 7, 7, 8, 0, 0, TAU); g.lineWidth = 2; fs(g, '#c04a8a', OL); g.fillStyle = '#2a1020'; circ(g, 0, 6, 2.2);
  g.fillStyle = '#5a3a22'; g.fillRect(-1.6, -16, 3.2, 18); g.strokeStyle = OL; g.lineWidth = 1.5; g.strokeRect(-1.6, -16, 3.2, 18);
  rr(g, -3, -21, 6, 6, 1.5); fs(g, '#2a2a30', OL); g.restore();
  g.fillStyle = '#ffd86a'; g.strokeStyle = OL; g.lineWidth = 1.4; g.beginPath(); g.ellipse(11, 8, 3.2, 2.4, -0.4, 0, TAU); g.fill(); g.stroke(); g.lineWidth = 2; ln(g, 13.8, 7, 13.8, -6); ln(g, 13.8, -6, 17, -3); };
function ttJamVis() { // jedes Bild prüfen: Knopf nur, solange der Atze-Skin wirklich getragen wird
  const on = ttActive(outfitObj()), b = $('btnJam');
  if (on && !b) ttJamBtn(); else if (b && (b.style.display === 'none') === on) b.style.display = on ? '' : 'none';
}
function ttJamBtn() {
  const rail = document.querySelector('#home .rail'); if (!rail) return;
  let b = $('btnJam');
  if (!b) { b = document.createElement('button'); b.id = 'btnJam'; b.className = 'railBtn'; b.innerHTML = rich('<span class="ri">{bassjam}</span><small>Jam</small>'); b.onclick = () => { sfx('click'); ttJamNow(); }; rail.appendChild(b); }
  b.style.display = ttActive(outfitObj()) ? '' : 'none';
}
{ const _um = updateMenu; updateMenu = function () { const r = _um.apply(this, arguments); try { ttJamBtn(); } catch (e) { } return r; }; }
{ const _st = setTab; setTab = function (t) { const r = _st.apply(this, arguments); try { if (t === 'home') ttJamBtn(); } catch (e) { } return r; }; }

/* ---------- Garderobe: Karte + Anpassen ---------- */
function ttPaint(root) {
  (root || document).querySelectorAll('canvas.ttv').forEach(c => {
    if (c._vis !== undefined && !cvVisible(c)) return; cvVisible(c);
    const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
    const eq = equippedItem(), jam = c.dataset.jam === '1';
    try { drawAtze(g, c.width / 2 + (jam ? 6 : 0) * c.width / 62, c.height * 0.7, 1, c.width / 62, { t: time, jam, weapon: jam ? null : eq.type, metal: RARITY[eq.rar].metal, preview: true, bif: c.dataset.m === 'bif', bt: 9 }, c.dataset.v ? ttDecode(c.dataset.v) : ttVar()); } catch (e) { }
  });
}
function ttOpenCustom() {
  const V = ttVar();
  const rows = TT_OPTS.map(([k, title, opts]) => `<div class="ttRow"><b>${title}</b><div class="ttChips">${opts.map((o, i) => `<button class="ttChip${V[k] === i ? ' on' : ''}" data-k="${k}" data-i="${i}">${o}</button>`).join('')}</div></div>`).join('');
  showPanel('Tiefton-Atze anpassen', `<div class="ttPrev"><div><canvas class="ttv" width="150" height="150"></canvas><span class="small">Unterwegs</span></div><div><canvas class="ttv" data-jam="1" width="150" height="150"></canvas><span class="small">Im Lager</span></div><div><canvas class="ttv" data-m="bif" width="150" height="150"></canvas><span class="small">Bifröst</span></div></div>
    <div class="ttRows">${rows}</div>${save.ttBifSeen ? '' : '<div class="small center">„Immer tragen“ wird freigeschaltet, sobald Atze einmal durch den Bifröst gegangen ist.</div>'}<div class="btnrow"><button class="btn" id="ttRand">🎲 Zufällig</button></div>`, [{ label: 'Fertig', cls: 'gold', fn: () => { hidePanel(); renderPage(); ttPush(); } }]);
  const pb = $('panelBody');
  const upd = () => { pb.querySelectorAll('.ttChip').forEach(b => b.classList.toggle('on', V[b.dataset.k] === +b.dataset.i)); persist(); };
  pb.querySelectorAll('.ttChip').forEach(b => b.onclick = () => { if (b.dataset.k === 'bif' && +b.dataset.i === 1 && !save.ttBifSeen) { sfx('hurt'); toastMenu('Erst einmal mit Atze durch den Bifröst gehen!'); return; } V[b.dataset.k] = +b.dataset.i; sfx('click'); upd(); });
  $('ttRand').onclick = () => { for (const [k, , o] of TT_OPTS) if (k !== 'bif') V[k] = Math.floor(Math.random() * o.length); sfx('magic'); upd(); };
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
