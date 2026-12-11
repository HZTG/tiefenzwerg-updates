/* ===== Tiefenzwerg – Menü-Stile (v1.9) =====
   Jeder Stil hat eigene Farben, eine im Spiel gezeichnete Textur und Eck-Verzierungen.
   Auswahl unter Grafik → Menü-Stil. */

const THEMES = {
  holz:      { name: 'Grubenholz',    desc: 'Klassisch: Holz & Kupfer' },
  kristall:  { name: 'Kristallstein', desc: 'Schiefer mit Leuchtkristallen',
    v: { bg1: '#2e3542', bg2: '#12161e', bd: '#56667e', bd2: '#7fe3ff', acc: '#a8f2ff', txt2: '#b8c8dc', btn1: '#465670', btn2: '#1e2634', on1: '#2a6a8c', on2: '#143650', glow: '127,227,255', rib1: '#d8f8ff', rib2: '#5ab0e0', ribtxt: '#06182a' } },
  runengold: { name: 'Runengold',     desc: 'Nachtblau, Goldsand & Runen',
    v: { bg1: '#1f1b2e', bg2: '#0b0913', bd: '#7a6230', bd2: '#ffd36b', acc: '#ffd36b', txt2: '#dccca4', btn1: '#3a3052', btn2: '#171226', on1: '#6e5620', on2: '#33280a', glow: '255,211,107', rib1: '#fff0b8', rib2: '#cf9e2c', ribtxt: '#2a1a04' } },
  glut:      { name: 'Glutschmiede',  desc: 'Obsidian mit glühenden Rissen',
    v: { bg1: '#2a1713', bg2: '#0d0606', bd: '#6e2c1a', bd2: '#ff7a2a', acc: '#ffb27a', txt2: '#e4bca4', btn1: '#5a2618', btn2: '#260b07', on1: '#8e3c14', on2: '#481806', glow: '255,110,40', rib1: '#ffc894', rib2: '#e2581a', ribtxt: '#2a0a02' } },
  frost:     { name: 'Frostrune',     desc: 'Eis, Raureif & kalter Glanz',
    v: { bg1: '#2c3d50', bg2: '#121c28', bd: '#6a8aa8', bd2: '#e0f6ff', acc: '#e6f8ff', txt2: '#c4d8e8', btn1: '#4a6a8a', btn2: '#20344a', on1: '#5a8cb4', on2: '#2a4a6a', glow: '200,240,255', rib1: '#ffffff', rib2: '#a8d8f0', ribtxt: '#0e1e30' } },
  wurzel:    { name: 'Weltenbaum',    desc: 'Rinde, Moos & Blätter',
    v: { bg1: '#27311c', bg2: '#0f150a', bd: '#5a6a32', bd2: '#a8e06a', acc: '#cfff92', txt2: '#c8d8a8', btn1: '#4a5a2a', btn2: '#202a10', on1: '#5a7c24', on2: '#2a3e10', glow: '170,230,100', rib1: '#e4ffb8', rib2: '#78b638', ribtxt: '#142004' } },
};

/* ---------- Texturen (kachelbar, 128×128) ---------- */
function thCanvas(n = 128) { const c = document.createElement('canvas'); c.width = c.height = n; return c; }
function thWrap(n, x, y, fn) { for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) fn(x + ox, y + oy); }
function thTexture(id) {
  const n = 128, c = thCanvas(n), g = c.getContext('2d'), rng = mulberry32(id.length * 977 + 13);
  if (id === 'kristall') {
    for (let i = 0; i < 26; i++) { // Schieferplatten
      const x = rng() * n, y = rng() * n, w = 20 + rng() * 34, h = 8 + rng() * 12, a = (rng() - 0.5) * 0.5;
      thWrap(n, x, y, (X, Y) => { g.save(); g.translate(X, Y); g.rotate(a); g.fillStyle = `rgba(${rng() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + rng() * 0.05})`; g.fillRect(-w / 2, -h / 2, w, h); g.restore(); });
    }
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1;
    for (let i = 0; i < 7; i++) { let x = rng() * n, y = rng() * n; const pts = [[x, y]]; for (let k = 0; k < 4; k++) { x += (rng() - 0.5) * 30; y += (rng() - 0.5) * 30; pts.push([x, y]); } thWrap(n, 0, 0, (ox, oy) => { g.beginPath(); pts.forEach(([a, b], k) => k ? g.lineTo(a + ox, b + oy) : g.moveTo(a + ox, b + oy)); g.stroke(); }); }
    for (let i = 0; i < 10; i++) { const x = rng() * n, y = rng() * n; thWrap(n, x, y, (X, Y) => { g.fillStyle = `rgba(127,227,255,${0.12 + rng() * 0.18})`; g.beginPath(); g.moveTo(X, Y - 4); g.lineTo(X + 2, Y); g.lineTo(X, Y + 4); g.lineTo(X - 2, Y); g.fill(); }); }
  } else if (id === 'runengold') {
    for (let i = 0; i < 900; i++) { const x = rng() * n, y = rng() * n, b = rng(); g.fillStyle = b < 0.04 ? 'rgba(255,245,200,.55)' : `rgba(${200 + b * 55 | 0},${150 + b * 60 | 0},${50 + b * 40 | 0},${0.05 + b * 0.1})`; g.fillRect(x, y, b < 0.04 ? 1.4 : 1, b < 0.04 ? 1.4 : 1); }
    g.strokeStyle = 'rgba(255,211,107,.07)'; g.lineWidth = 1.4; g.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const x = 12 + rng() * (n - 24), y = 12 + rng() * (n - 24); drawRune(g, Math.floor(rng() * RUNE_GLYPHS.length), x, y, 1.8); }
  } else if (id === 'glut') {
    for (let i = 0; i < 30; i++) { const x = rng() * n, y = rng() * n, r = 10 + rng() * 24; thWrap(n, x, y, (X, Y) => { const gr = g.createRadialGradient(X, Y, 1, X, Y, r); gr.addColorStop(0, `rgba(${rng() < 0.5 ? '0,0,0' : '255,255,255'},${0.04 + rng() * 0.04})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(X - r, Y - r, r * 2, r * 2); }); }
    for (let i = 0; i < 6; i++) {
      let x = rng() * n, y = rng() * n; const pts = [[x, y]]; for (let k = 0; k < 5; k++) { x += (rng() - 0.5) * 34; y += (rng() - 0.5) * 34; pts.push([x, y]); }
      thWrap(n, 0, 0, (ox, oy) => { g.save(); g.shadowColor = '#ff5a1a'; g.shadowBlur = 6; g.strokeStyle = 'rgba(255,110,40,.32)'; g.lineWidth = 1.3; g.beginPath(); pts.forEach(([a, b], k) => k ? g.lineTo(a + ox, b + oy) : g.moveTo(a + ox, b + oy)); g.stroke(); g.restore(); });
    }
  } else if (id === 'frost') {
    g.strokeStyle = 'rgba(230,248,255,.12)'; g.lineWidth = 1;
    for (let i = 0; i < 9; i++) {
      const x = rng() * n, y = rng() * n, a0 = rng() * TAU;
      thWrap(n, x, y, (X, Y) => { for (let k = 0; k < 6; k++) { const a = a0 + k * TAU / 6, l = 8 + rng() * 10; ln(g, X, Y, X + Math.cos(a) * l, Y + Math.sin(a) * l); const mx = X + Math.cos(a) * l * 0.6, my = Y + Math.sin(a) * l * 0.6; ln(g, mx, my, mx + Math.cos(a + 0.6) * 4, my + Math.sin(a + 0.6) * 4); ln(g, mx, my, mx + Math.cos(a - 0.6) * 4, my + Math.sin(a - 0.6) * 4); } });
    }
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${0.04 + rng() * 0.1})`; g.fillRect(rng() * n, rng() * n, 1, 1); }
  } else if (id === 'wurzel') {
    g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 1.6;
    for (let i = 0; i < 12; i++) { const x = rng() * n; thWrap(n, x, 0, (X) => { g.beginPath(); g.moveTo(X, -2); for (let y = 0; y <= n + 4; y += 8) g.lineTo(X + Math.sin(y * 0.08 + i) * 3, y); g.stroke(); }); }
    for (let i = 0; i < 14; i++) { const x = rng() * n, y = rng() * n, r = 6 + rng() * 12; thWrap(n, x, y, (X, Y) => { g.fillStyle = `rgba(120,190,70,${0.05 + rng() * 0.06})`; circ(g, X, Y, r); }); }
    for (let i = 0; i < 6; i++) { const x = rng() * n, y = rng() * n, a = rng() * TAU; thWrap(n, x, y, (X, Y) => { g.save(); g.translate(X, Y); g.rotate(a); g.fillStyle = 'rgba(160,220,100,.12)'; ell(g, 0, 0, 2.5, 5); g.restore(); }); }
  }
  return c.toDataURL();
}

/* ---------- Eck-Verzierungen (64×64, links oben) ---------- */
function thDeco(id, flip) {
  const c = thCanvas(64), g = c.getContext('2d'), rng = mulberry32(id.length * 31 + 7);
  if (flip) { g.translate(64, 0); g.scale(-1, 1); }
  g.lineJoin = 'round';
  if (id === 'kristall') {
    const cols = ['#7fe3ff', '#bff4ff', '#c27bff'];
    [[10, 30, 26, -0.6], [20, 22, 34, -0.2], [30, 16, 22, 0.25], [8, 46, 16, -1.0], [42, 10, 14, 0.7]].forEach(([x, y, h, r], i) => {
      g.save(); g.shadowColor = '#7fe3ff'; g.shadowBlur = 8; crystalSpike(g, x, y + h * 0.5, cols[i % 3], h, r); g.restore();
    });
    g.fillStyle = '#3a4252'; g.beginPath(); g.moveTo(0, 0); g.lineTo(40, 0); g.quadraticCurveTo(14, 10, 0, 40); g.closePath(); g.fill();
    g.strokeStyle = '#1a1f28'; g.lineWidth = 1.5; g.stroke();
  } else if (id === 'runengold') {
    g.save(); g.shadowColor = '#ffd36b'; g.shadowBlur = 10;
    g.beginPath(); g.arc(18, 18, 14, 0, TAU); g.lineWidth = 2; fs(g, '#2a2038', '#ffd36b');
    g.beginPath(); g.arc(18, 18, 10, 0, TAU); g.strokeStyle = 'rgba(255,211,107,.6)'; g.lineWidth = 1; g.stroke();
    g.strokeStyle = '#ffe9a0'; g.lineWidth = 2; g.lineCap = 'round'; drawRune(g, 2, 18, 18, 1.6);
    g.restore();
    g.strokeStyle = '#ffd36b'; g.lineWidth = 1.6; ln(g, 34, 8, 62, 8); ln(g, 8, 34, 8, 62);
    for (let i = 0; i < 26; i++) { g.fillStyle = rng() < 0.3 ? '#fff0b8' : '#d0a030'; g.fillRect(30 + rng() * 30, 10 + rng() * 4, 1.3, 1.3); g.fillRect(10 + rng() * 4, 30 + rng() * 30, 1.3, 1.3); }
  } else if (id === 'glut') {
    g.fillStyle = '#1a0d0a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(46, 0); g.lineTo(30, 10); g.lineTo(14, 14); g.lineTo(10, 30); g.lineTo(0, 46); g.closePath(); g.fill();
    g.save(); g.shadowColor = '#ff5a1a'; g.shadowBlur = 8; g.strokeStyle = '#ff7a2a'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(4, 4); g.lineTo(16, 10); g.lineTo(26, 6); g.moveTo(10, 14); g.lineTo(8, 26); g.stroke();
    g.strokeStyle = '#ffd27a'; g.lineWidth = 0.8; g.stroke(); g.restore();
    for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(255,${140 + rng() * 80 | 0},60,.9)`; circ(g, 20 + rng() * 26, 16 + rng() * 26, 1 + rng() * 1.2); }
  } else if (id === 'frost') {
    for (let i = 0; i < 7; i++) { const x = 6 + i * 8, h = 10 + rng() * 16; g.beginPath(); g.moveTo(x - 3.5, 2); g.lineTo(x, 2 + h); g.lineTo(x + 3.5, 2); g.closePath(); g.lineWidth = 0.8; fs(g, 'rgba(230,248,255,.92)', '#6a8aa8'); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(x - 0.6, 3, 1.2, h * 0.6); }
    g.fillStyle = 'rgba(240,250,255,.95)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(62, 0); g.quadraticCurveTo(30, 6, 0, 5); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1; for (let k = 0; k < 6; k++) { const a = k * TAU / 6; ln(g, 10, 22, 10 + Math.cos(a) * 7, 22 + Math.sin(a) * 7); }
  } else if (id === 'wurzel') {
    g.strokeStyle = '#4a3020'; g.lineCap = 'round';
    [[0, 6, 50, 14, 6], [4, 0, 14, 50, 5], [0, 20, 30, 34, 3]].forEach(([x1, y1, x2, y2, w]) => { g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2) / 2 + 6, (y1 + y2) / 2 - 6, x2, y2); g.stroke(); });
    const leaf = (x, y, a, s) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, -5 * s, 3 * s, 6 * s, 0, 0, TAU); g.lineWidth = 0.8; fs(g, '#7ac03a', '#1e3a0a'); g.strokeStyle = 'rgba(0,0,0,.3)'; ln(g, 0, 0, 0, -10 * s); g.restore(); };
    leaf(46, 13, 1.3, 1.1); leaf(30, 10, 0.4, 1); leaf(13, 44, 2.6, 1.1); leaf(10, 28, -0.4, 0.9); leaf(28, 32, 2.2, 0.8);
  }
  return c.toDataURL();
}

const _thCache = {};
function applyTheme() {
  const id = THEMES[GFX.theme] ? GFX.theme : 'holz', b = document.body;
  for (const k of Object.keys(THEMES)) b.classList.remove('th-' + k);
  b.classList.toggle('themed', id !== 'holz'); b.classList.add('th-' + id);
  const T = THEMES[id];
  if (!T.v) return;
  if (!_thCache[id]) _thCache[id] = { tex: thTexture(id), dl: thDeco(id, false), dr: thDeco(id, true) };
  const C = _thCache[id];
  for (const [k, v] of Object.entries(T.v)) b.style.setProperty('--' + k, v);
  b.style.setProperty('--tex', `url(${C.tex})`);
  b.style.setProperty('--decoL', `url(${C.dl})`);
  b.style.setProperty('--decoR', `url(${C.dr})`);
}
if (GFX.theme === undefined) GFX.theme = 'holz';

/* Grafik-Menü: Stil-Auswahl als Vorschaukacheln ganz oben */
const _th_gfxPanelHtml = gfxPanelHtml;
gfxPanelHtml = function () {
  const tiles = Object.entries(THEMES).map(([id, T]) => {
    let st = '';
    if (T.v) { if (!_thCache[id]) _thCache[id] = { tex: thTexture(id), dl: thDeco(id, false), dr: thDeco(id, true) }; st = `background:url(${_thCache[id].tex}),linear-gradient(${T.v.bg1},${T.v.bg2});border-color:${T.v.bd2};color:${T.v.acc}`; }
    const deco = T.v ? `<img class="thd" src="${_thCache[id].dl}" alt="">` : '';
    return `<button class="thTile${(GFX.theme || 'holz') === id ? ' on' : ''}" style="${st}" data-g="theme" data-v='"${id}"'>${deco}<b>${T.name}</b><span>${T.desc}</span></button>`;
  }).join('');
  const html = _th_gfxPanelHtml();
  return html.replace('<div class="gfx">', `<div class="gfx"><div class="sec">Menü-Stil</div><div class="thGrid">${tiles}</div>`);
};
const _th_applyGfx = applyGfx;
applyGfx = function () { _th_applyGfx(); applyTheme(); };
applyTheme();
