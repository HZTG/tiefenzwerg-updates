/* ===== Tiefenzwerg 6.8 – Stil: behauene Rahmen =====
   · Knöpfe, Fenster, Karten und Zeilen bekommen grob behauene Ränder statt glatter Linien:
     abgeplatzte Kanten, Risse, Körnung – je Menü-Stil aus Stein, Holz, Metall, Kristall, Obsidian, Eis oder Rinde
   · Knopfflächen mit feiner Körnung
   · Fix: Atze/Svea-Anpassen – „Fertig“ und „Zufällig“ immer sichtbar (vorher unerreichbar auf dem Handy) */

/* ---------- Fix: Anpassen-Fenster ---------- */
{
  const _sp = showPanel;
  showPanel = function () {
    const r = _sp.apply(this, arguments);
    try {
      const box = $('panel').querySelector('.box'), pb = $('panelBody'), bt = $('panelBtns');
      if (pb.querySelector('.ttRows')) {
        box.classList.add('cust68');
        const rnd = pb.querySelector('#ttRand, #svRand');
        if (rnd) { const row = rnd.parentElement; bt.prepend(rnd); if (row && row.classList.contains('btnrow') && !row.children.length) row.remove(); }
      }
    } catch (e) { }
    return r;
  };
}

/* ---------- Rahmen-Generator ---------- */
const SF68_S = 240, SF68_SL = 30;
function sf68Rgb(hex) { const n = parseInt(String(hex).slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function sf68Mix(a, b, t) { const A = sf68Rgb(a), B = sf68Rgb(b); return A.map((v, i) => Math.round(v + (B[i] - v) * t)); }
function sf68Css(c, a = 1) { return `rgba(${c[0]},${c[1]},${c[2]},${a})`; }

// Werkstoffe: Kanten (e0/e1 = Grund-/Zufallstiefe, notch/nd = Abplatzer), Ecken-Fase, Körnung
const SF68_MAT = {
  stone:   { mix: '#4a3a2e', dark: '#120c08', t: 0.66, e0: 1.5, e1: 3.5, notch: 0.17, nd: 8, cut0: 7, cut1: 9, noise: 34, hi: 0.24 },
  wood:    { mix: '#7a4d26', t: 0.5,  e0: 1,   e1: 2.6, notch: 0.11, nd: 6, cut0: 5, cut1: 6, noise: 20, hi: 0.2 },
  metal:   { mix: '#8a6a2a', dark: '#100a04', t: 0.35, e0: 1,   e1: 1.6, notch: 0.08, nd: 5, cut0: 6, cut1: 5, noise: 14, hi: 0.36 },
  crystal: { mix: '#3c4860', dark: '#0a0e16', t: 0.6,  e0: 1.5, e1: 3,   notch: 0.2,  nd: 9, cut0: 9, cut1: 8, noise: 22, hi: 0.3 },
  ember:   { mix: '#1c1210', t: 0.8,  e0: 1.5, e1: 3,   notch: 0.17, nd: 8, cut0: 7, cut1: 8, noise: 26, hi: 0.16 },
  ice:     { mix: '#7a9ab4', dark: '#0e1824', t: 0.45, e0: 1,   e1: 4,   notch: 0.22, nd: 9, cut0: 6, cut1: 9, noise: 16, hi: 0.42 },
  bark:    { mix: '#4e3a22', dark: '#0c0a05', t: 0.68, e0: 2,   e1: 3.5, notch: 0.15, nd: 7, cut0: 6, cut1: 8, noise: 28, hi: 0.16 },
};
const SF68_THEME_MAT = { halle: 'stone', holz: 'wood', kristall: 'crystal', runengold: 'metal', glut: 'ember', frost: 'ice', wurzel: 'bark' };

const SF68_TONE = { hi: { dk: 0.4, hi: 0.95, nz: 0.9, inl: 0.62 }, mid: { dk: 0.42, hi: 0.75, nz: 0.8, inl: 0.5 }, lo: { dk: 0.66, hi: 0.45, nz: 0.55, inl: 0 } };
function sf68Frame(col, mat, seed, tone = 'hi', caps = false) {
  const S = SF68_S, s = SF68_SL, M = SF68_MAT[mat] || SF68_MAT.stone, R = mulberry32(seed), TN = SF68_TONE[tone] || SF68_TONE.hi;
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  const N = S / 6, P0 = s / 6, P1 = (S - s) / 6;
  const side = () => {
    const d = []; for (let k = 0; k <= N; k++) d.push(M.e0 + R() * M.e1);
    for (let k = 1; k < N; k++) if (R() < M.notch) { const v = M.nd * (0.55 + R() * 0.45); d[k] += v; if (R() < 0.5 && k + 1 < N) d[k + 1] += v * 0.5; }
    d[P1] = d[P0]; // kachelbar: Mittelstück beginnt und endet gleich
    return d;
  };
  const D = [side(), side(), side(), side()], cut = [0, 0, 0, 0].map(() => M.cut0 + R() * M.cut1);
  const pts = [];
  for (let k = 0; k <= N; k++) { const t = k * 6; if (t >= cut[0] && t <= S - cut[1]) pts.push([t, D[0][k]]); }
  for (let k = 0; k <= N; k++) { const t = k * 6; if (t >= cut[1] && t <= S - cut[2]) pts.push([S - D[1][k], t]); }
  for (let k = N; k >= 0; k--) { const t = k * 6; if (t <= S - cut[2] && t >= cut[3]) pts.push([t, S - D[2][k]]); }
  for (let k = N; k >= 0; k--) { const t = k * 6; if (t <= S - cut[3] && t >= cut[0]) pts.push([D[3][k], t]); }
  const outline = new Path2D(); pts.forEach(([x, y], i) => i ? outline.lineTo(x, y) : outline.moveTo(x, y)); outline.closePath();
  const band = new Path2D(); band.addPath(outline); band.rect(s, s, S - 2 * s, S - 2 * s);
  const b0 = sf68Mix(col, M.mix, M.t), dkc = sf68Rgb(M.dark || '#0d0906'), base = b0.map((v, i) => Math.round(v + (dkc[i] - v) * TN.dk)), acc = sf68Rgb(col);
  g.save(); g.clip(band, 'evenodd');
  g.fillStyle = sf68Css(base); g.fillRect(0, 0, S, S);
  // Werkstoff-Struktur (nur innerhalb der Mittelstücke kachelgerecht, sonst Weißrauschen)
  const mid = () => 45 + R() * (S - 90), edgeIn = () => 4 + R() * (s - 10);
  const along = (fn) => { // fn(x,y,horizontal) auf allen vier Seiten
    for (let i = 0; i < 4; i++) { const m = mid(), e = edgeIn(); fn(i === 1 ? S - e : i === 3 ? e : m, i === 0 ? e : i === 2 ? S - e : m, i % 2 === 0, i); }
  };
  if (mat === 'stone' || mat === 'ember' || mat === 'bark' || mat === 'crystal') {
    for (let i = 0; i < 320; i++) { const b = R(); g.fillStyle = b < 0.55 ? `rgba(0,0,0,${0.1 + b * 0.25})` : `rgba(255,245,230,${(b - 0.55) * 0.3})`; g.beginPath(); g.arc(R() * S, R() * S, 0.6 + R() * 1.4, 0, TAU); g.fill(); }
  }
  if (mat === 'wood' || mat === 'bark') { // Maserung / Rindenfurchen entlang der Seiten
    g.lineWidth = mat === 'bark' ? 1.6 : 1;
    for (let i = 0; i < (mat === 'bark' ? 7 : 9); i++) {
      const o = 3 + R() * (s - 6), a = mat === 'bark' ? 0.35 : 0.16 + R() * 0.12, ph = R() * TAU;
      g.strokeStyle = R() < 0.75 ? `rgba(0,0,0,${a})` : `rgba(255,230,190,${a * 0.6})`;
      g.beginPath(); for (let t = 0; t <= S; t += 6) { const w = Math.sin(t / 30 * TAU + ph) * 0.9; t ? g.lineTo(t, o + w) : g.moveTo(t, o + w); } g.stroke();
      g.beginPath(); for (let t = 0; t <= S; t += 6) { const w = Math.sin(t / 30 * TAU + ph) * 0.9; t ? g.lineTo(t, S - o + w) : g.moveTo(t, S - o + w); } g.stroke();
      g.beginPath(); for (let t = 0; t <= S; t += 6) { const w = Math.sin(t / 30 * TAU + ph) * 0.9; t ? g.lineTo(o + w, t) : g.moveTo(o + w, t); } g.stroke();
      g.beginPath(); for (let t = 0; t <= S; t += 6) { const w = Math.sin(t / 30 * TAU + ph) * 0.9; t ? g.lineTo(S - o + w, t) : g.moveTo(S - o + w, t); } g.stroke();
    }
  }
  if (mat === 'metal') { // gehämmert
    for (let i = 0; i < 140; i++) { const x = R() * S, y = R() * S, r = 2 + R() * 3.5, gr = g.createRadialGradient(x - r * 0.35, y - r * 0.35, 0, x, y, r);
      gr.addColorStop(0, 'rgba(255,250,220,.28)'); gr.addColorStop(0.6, 'rgba(0,0,0,.05)'); gr.addColorStop(1, 'rgba(0,0,0,.22)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  }
  if (mat === 'crystal' || mat === 'ice') { // Facetten / Raureif-Striche
    g.lineWidth = 1; for (let i = 0; i < 26; i++) { const x = R() * S, y = R() * S, l = 5 + R() * 10, a = (R() < 0.5 ? -1 : 1) * (0.6 + R() * 0.4);
      g.strokeStyle = `rgba(255,255,255,${0.12 + R() * 0.2})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * Math.cos(a), y + l * Math.sin(a)); g.stroke(); }
  }
  // Fase: oben/links Licht, unten/rechts Schatten
  const trap = (poly, x0, y0, x1, y1, c0, c1) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.beginPath(); poly.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  trap([[0, 0], [S, 0], [S - s, s], [s, s]], 0, 0, 0, s, `rgba(255,248,230,${M.hi * TN.hi})`, 'rgba(255,248,230,.03)');
  trap([[0, 0], [s, s], [s, S - s], [0, S]], 0, 0, s, 0, `rgba(255,248,230,${M.hi * 0.6 * TN.hi})`, 'rgba(255,248,230,.02)');
  trap([[S, 0], [S, S], [S - s, S - s], [S - s, s]], S, 0, S - s, 0, 'rgba(0,0,0,.3)', 'rgba(0,0,0,.06)');
  trap([[0, S], [s, S - s], [S - s, S - s], [S, S]], 0, S, 0, S - s, 'rgba(0,0,0,.48)', 'rgba(0,0,0,.1)');
  // Körnung
  const id = g.getImageData(0, 0, S, S), px = id.data, A = M.noise * TN.nz;
  for (let i = 0; i < px.length; i += 4) if (px[i + 3]) { const v = (R() - 0.5) * A; px[i] += v; px[i + 1] += v; px[i + 2] += v; }
  g.putImageData(id, 0, 0);
  g.restore(); g.save(); g.clip(band, 'evenodd');
  // Risse von der Außenkante nach innen
  if (mat !== 'metal') {
    g.lineCap = 'round'; g.lineJoin = 'round';
    along((x, y, h, i) => { if (R() < 0.35) return; const dir = [[0, 1], [-1, 0], [0, -1], [1, 0]][i];
      let X = i === 1 ? S - 2 : i === 3 ? 2 : x, Y = i === 0 ? 2 : i === 2 ? S - 2 : y; const pts2 = [[X, Y]];
      for (let k = 0; k < 3; k++) { X += dir[0] * (4 + R() * 6) + (h ? (R() - 0.5) * 8 : 0); Y += dir[1] * (4 + R() * 6) + (!h ? (R() - 0.5) * 8 : 0); pts2.push([X, Y]); }
      const glow = mat === 'ember';
      if (glow) { g.shadowColor = sf68Css(acc, 0.9); g.shadowBlur = 5; g.strokeStyle = sf68Css(sf68Mix(col, '#fff2c0', 0.35), 0.95); g.lineWidth = 1.6; }
      else { g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1.3; }
      g.beginPath(); pts2.forEach(([a, b], j) => j ? g.lineTo(a, b) : g.moveTo(a, b)); g.stroke(); g.shadowBlur = 0;
      if (!glow) { g.strokeStyle = 'rgba(255,245,225,.14)'; g.lineWidth = 0.8; g.beginPath(); pts2.forEach(([a, b], j) => j ? g.lineTo(a + 1, b + 1) : g.moveTo(a + 1, b + 1)); g.stroke(); }
    });
  }
  if (mat === 'bark') { // Moos auf der Oberkante
    for (let i = 0; i < 70; i++) { const x = R() * S, y = R() * 9; g.fillStyle = sf68Css(sf68Mix(col, '#2a4010', 0.25 + R() * 0.4), 0.55 + R() * 0.4); g.beginPath(); g.arc(x, y + 2, 0.8 + R() * 1.6, 0, TAU); g.fill(); }
  }
  if (mat === 'crystal') { // kleine Leuchtsplitter an den Ecken
    for (const [x, y] of [[13, 13], [S - 13, 13], [13, S - 13], [S - 13, S - 13]]) { g.fillStyle = sf68Css(sf68Mix(col, '#ffffff', 0.3), 0.85); g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + 3.5, y); g.lineTo(x, y + 5); g.lineTo(x - 3.5, y); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x - 0.8, y - 4, 1.4, 3); }
  }
  // Schattenfuge innen + Licht auf den Bruchkanten
  g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 3.2; g.strokeRect(s - 1.6, s - 1.6, S - 2 * s + 3.2, S - 2 * s + 3.2);
  if (TN.inl) { g.strokeStyle = sf68Css(sf68Mix(col, '#fff0c8', 0.15), mat === 'ember' ? 0.7 : TN.inl); g.lineWidth = 1.4; g.strokeRect(s - 4.6, s - 4.6, S - 2 * s + 9.2, S - 2 * s + 9.2); }
  g.strokeStyle = `rgba(255,250,235,${M.hi * TN.hi})`; g.lineWidth = 1.5;
  g.save(); g.translate(0, 1.6); g.stroke(outline); g.restore(); g.save(); g.translate(1.6, 0); g.stroke(outline); g.restore();
  g.restore();
  g.strokeStyle = 'rgba(8,5,3,.88)'; g.lineWidth = 2.4; g.stroke(outline);
  // Nieten / Nägel in den Ecken
  if (mat === 'metal' || mat === 'wood') {
    const rv = mat === 'metal' ? 5 : 3.4;
    for (const [x, y] of [[14, 14], [S - 14, 14], [14, S - 14], [S - 14, S - 14]]) { const gr = g.createRadialGradient(x - rv * 0.35, y - rv * 0.35, 0.3, x, y, rv);
      gr.addColorStop(0, '#fff6d8'); gr.addColorStop(0.5, sf68Css(mat === 'metal' ? sf68Mix(col, '#ffffff', 0.2) : [150, 150, 150])); gr.addColorStop(1, '#2a1a0a');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, rv, 0, TAU); g.fill(); g.strokeStyle = 'rgba(10,6,2,.85)'; g.lineWidth = 1; g.stroke(); }
  }
  if (caps) { // Eckbeschläge in der Akzentfarbe, über die Bruchkante gebogen
    const cc = sf68Mix(col, '#fff4d8', 0.12), cd = sf68Mix(col, '#1a0e04', 0.6), L = 24, w = 6.5;
    for (let q = 0; q < 4; q++) {
      g.save(); g.translate(q % 3 ? S : 0, q > 1 ? S : 0); g.rotate(q * Math.PI / 2);
      const gr = g.createLinearGradient(0, 0, L * 0.7, L * 0.7); gr.addColorStop(0, sf68Css(sf68Mix(col, '#fff4d8', 0.45))); gr.addColorStop(0.45, sf68Css(cc)); gr.addColorStop(1, sf68Css(cd));
      g.beginPath(); g.moveTo(3, 3 + L); g.lineTo(3, 6); g.lineTo(6, 3); g.lineTo(3 + L, 3); g.lineTo(3 + L - 3, 3 + w); g.lineTo(3 + w + 2, 3 + w); g.quadraticCurveTo(3 + w, 3 + w, 3 + w, 3 + w + 2); g.lineTo(3 + w, 3 + L - 3); g.closePath();
      g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(14,8,3,.9)'; g.lineWidth = 1.3; g.stroke();
      g.strokeStyle = 'rgba(255,248,225,.5)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(4.2, 3 + L - 2); g.lineTo(4.2, 6.4); g.lineTo(6.4, 4.2); g.lineTo(3 + L - 2, 4.2); g.stroke();
      const rg = g.createRadialGradient(8.6, 8.6, 0.2, 9.4, 9.4, 2.6); rg.addColorStop(0, '#fff6dc'); rg.addColorStop(1, sf68Css(cd)); g.fillStyle = rg; g.beginPath(); g.arc(9.4, 9.4, 2.4, 0, TAU); g.fill();
      g.restore();
    }
  }
  return c.toDataURL();
}
function sf68Grain(seed) {
  const n = 96, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), R = mulberry32(seed);
  const id = g.createImageData(n, n), px = id.data;
  for (let i = 0; i < px.length; i += 4) { const v = R(); const w = v > 0.5 ? 255 : 0; px[i] = px[i + 1] = px[i + 2] = w; px[i + 3] = Math.abs(v - 0.5) * 2 * 46; }
  g.putImageData(id, 0, 0);
  for (let i = 0; i < 26; i++) { g.fillStyle = R() < 0.6 ? 'rgba(0,0,0,.22)' : 'rgba(255,255,255,.14)'; g.beginPath(); g.arc(R() * n, R() * n, 0.6 + R() * 1.3, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 0.7;
  for (let i = 0; i < 3; i++) { let x = 10 + R() * 76, y = 10 + R() * 76; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { x += (R() - 0.5) * 14; y += (R() - 0.5) * 8; g.lineTo(x, y); } g.stroke(); }
  return c.toDataURL();
}

const _sf68Cache = {};
function sf68Apply() {
  const b = document.body; if (!b) return;
  const id = THEMES[GFX.theme] ? GFX.theme : 'holz', T = THEMES[id], mat = SF68_THEME_MAT[id] || 'stone';
  const V = T.v || { bd: '#6b4a2b', bd2: '#c48a45' };
  const now = ['Btn', 'Row', 'Card', 'Box', 'Hero', 'G', 'Go', 'GL'];
  if (!_sf68Cache[id]) {
    const set = { Btn: [V.bd2, 'hi', 1], Row: [V.bd, 'lo'], Card: [T.v ? V.bd2 : '#e0a95a', 'mid'], Box: [T.v ? V.bd2 : '#c9963e', 'mid', 1], Hero: [T.v ? V.bd2 : '#c9963e', 'mid', 1],
      G: ['#9be070', 'hi', 1], R: ['#ff8a7a', 'hi', 1], Bl: ['#8ac8ff', 'hi', 1], Go: ['#ffe08a', 'hi', 1], Pu: ['#9a6bff', 'hi'], BlM: ['#8ac8ff', 'mid', 1], PuM: ['#9a6bff', 'mid', 1], GoM: ['#ffe08a', 'mid', 1], GL: ['#9be070', 'lo'], GoL: ['#ffcf6b', 'lo'] };
    const out = { grain: sf68Grain(68) }, keys = Object.keys(set), mk = n => { const [col, tone, caps] = set[n]; out[n] = sf68Frame(col, mat, 6800 + keys.indexOf(n) * 131 + id.length * 7, tone, !!caps); };
    now.forEach(mk);
    _sf68Cache[id] = out;
    // seltenere Rahmen kurz danach, damit der Start flott bleibt
    const later = keys.filter(n => !now.includes(n));
    const step = () => { const n = later.shift(); if (!n) return; try { mk(n); if ((THEMES[GFX.theme] ? GFX.theme : 'holz') === id) b.style.setProperty('--sf' + n, `url(${out[n]})`); } catch (e) { } setTimeout(step, 40); };
    setTimeout(step, 400);
  }
  const C = _sf68Cache[id];
  for (const [n, u] of Object.entries(C)) b.style.setProperty(n === 'grain' ? '--grain68' : '--sf' + n, `url(${u})`);
  b.classList.add('sf68');
}
{
  const _at = applyTheme;
  applyTheme = function () { const r = _at.apply(this, arguments); try { sf68Apply(); } catch (e) { } return r; };
  // Zwergenhalle: warmer Basalt mit Bronze statt Granitgrau
  if (THEMES.halle) Object.assign(THEMES.halle.v, { bg1: '#2e221a', bg2: '#0f0a07', bd: '#5e432a', bd2: '#c99556', acc: '#ffd598', txt2: '#dcc6a6', btn1: '#4a3626', btn2: '#1d140d', on1: '#86561f', on2: '#3c240c', glow: '236,160,72' });
  try { applyTheme(); } catch (e) { }
}
