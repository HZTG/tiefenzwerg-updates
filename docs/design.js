/* =====================================================================
   Tiefenzwerg v3.0 – Neue Menü-Designs & Überarbeitung der alten
   • Grubenholz bekommt eine echte Holztextur und Messingbeschläge
   • Neue Stile: Walhalls Schildwall, Helnebel, Sternenbrücke, Zwergenstahl
   • „Kapitelfarben“: das Menü färbt sich passend zum gewählten Kapitel
   ===================================================================== */
THEMES.holz.desc = 'Klassisch: Eichenholz & Messing';
THEMES.holz.v = { bg1: '#3a2818', bg2: '#1a0f07', bd: '#6b4a2b', bd2: '#c9963e', acc: '#ffcf6b', txt2: '#cdb38c', btn1: '#8a5a2b', btn2: '#5b3a1a', on1: '#7a5226', on2: '#3a2410', glow: '255,200,90', rib1: '#ffd88a', rib2: '#c88a32', ribtxt: '#2a1608' };
Object.assign(THEMES, {
  walhall: { name: 'Walhalls Schildwall', desc: 'Purpur, Gold & Rundschilde',
    v: { bg1: '#3a1414', bg2: '#140606', bd: '#7a2a22', bd2: '#ffc84a', acc: '#ffd77a', txt2: '#e8c4a8', btn1: '#7a2418', btn2: '#3a0e08', on1: '#a8341e', on2: '#541408', glow: '255,190,80', rib1: '#ffe9a0', rib2: '#d0902a', ribtxt: '#3a0a04' } },
  nebel: { name: 'Helnebel', desc: 'Geisterlicht über kaltem Stein',
    v: { bg1: '#16262a', bg2: '#060c0e', bd: '#2e5a56', bd2: '#7affc8', acc: '#a8ffe0', txt2: '#a8c8c0', btn1: '#24464a', btn2: '#0c1c1e', on1: '#1e6a5a', on2: '#0c3028', glow: '122,255,200', rib1: '#d8fff0', rib2: '#4ac8a0', ribtxt: '#04201a' } },
  bifroest: { name: 'Sternenbrücke', desc: 'Nachthimmel & Regenbogenglanz',
    v: { bg1: '#1a1a44', bg2: '#06061a', bd: '#4a4a8a', bd2: '#c8b0ff', acc: '#fff0b0', txt2: '#c8c8f0', btn1: '#3a3a7a', btn2: '#14143a', on1: '#5a3a9a', on2: '#281a5a', glow: '200,170,255', rib1: '#fff4c8', rib2: '#b08aff', ribtxt: '#1a0a3a' } },
  stahl: { name: 'Zwergenstahl', desc: 'Gebürsteter Stahl & Nieten',
    v: { bg1: '#3a4048', bg2: '#15181c', bd: '#5a646e', bd2: '#c8d4e0', acc: '#e8f0f8', txt2: '#b8c4d0', btn1: '#58626e', btn2: '#2a3038', on1: '#3a6a8a', on2: '#1a3448', glow: '170,210,240', rib1: '#f0f6fc', rib2: '#8a9aac', ribtxt: '#141a20' } },
  kapitel: { name: 'Kapitelfarben', desc: 'Passt sich dem gewählten Kapitel an' },
});

/* ---------- Farben aus dem gewählten Kapitel ---------- */
function dsMix(a, b, t) { const p = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
function dsChapterVars() {
  const C = CHAPTERS[(typeof selCh === 'number' ? selCh : 1) - 1] || CHAPTERS[0], ac = C.accent, fl = C.floor, wa = C.wall;
  const rgb = [1, 3, 5].map(i => parseInt(ac.slice(i, i + 2), 16)).join(',');
  return { bg1: dsMix(fl, '#000000', 0.25), bg2: dsMix(wa, '#000000', 0.45), bd: dsMix(fl, ac, 0.35), bd2: ac, acc: dsMix(ac, '#ffffff', 0.35), txt2: dsMix(ac, '#d8d0c4', 0.6),
    btn1: dsMix(fl, ac, 0.3), btn2: dsMix(wa, '#000000', 0.2), on1: dsMix(fl, ac, 0.55), on2: dsMix(wa, ac, 0.2), glow: rgb, rib1: dsMix(ac, '#ffffff', 0.55), rib2: ac, ribtxt: dsMix(wa, '#000000', 0.5) };
}

/* ---------- Texturen ---------- */
const _ds_thTexture = thTexture;
thTexture = function (id) {
  const n = 128, c = thCanvas(n), g = c.getContext('2d'), rng = mulberry32(id.length * 1301 + 7);
  if (id === 'holz') {
    for (let x = 0; x < n; x += 32) {
      g.fillStyle = `rgba(${x % 64 ? '0,0,0' : '255,220,170'},${x % 64 ? 0.12 : 0.03})`; g.fillRect(x, 0, 32, n);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, 0, 1.5, n);
      g.strokeStyle = 'rgba(0,0,0,.13)'; g.lineWidth = 1;
      for (let k = 0; k < 5; k++) { const ox = x + 4 + rng() * 24, ph = rng() * 6; g.beginPath(); for (let y = 0; y <= n; y += 4) g.lineTo(ox + Math.sin(y * 0.05 + ph) * 2.2, y); g.stroke(); }
      if (rng() < 0.6) { const kx = x + 8 + rng() * 16, ky = rng() * n; g.strokeStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(kx, ky, 3, 5, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(kx, ky, 5.5, 9, 0, 0, TAU); g.stroke(); }
    }
    g.fillStyle = 'rgba(0,0,0,.28)'; for (let x = 0; x < n; x += 32) { circ(g, x + 16, 6, 1.6); circ(g, x + 16, n - 6, 1.6); }
  } else if (id === 'walhall') {
    for (let i = 0; i < 7; i++) { const x = rng() * n, y = rng() * n, r = 14 + rng() * 10; thWrap(n, x, y, (X, Y) => { g.strokeStyle = 'rgba(255,200,90,.07)'; g.lineWidth = 2; g.beginPath(); g.arc(X, Y, r, 0, TAU); g.stroke(); g.beginPath(); g.arc(X, Y, r * 0.3, 0, TAU); g.stroke(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; ln(g, X + Math.cos(a) * r * 0.3, Y + Math.sin(a) * r * 0.3, X + Math.cos(a) * r, Y + Math.sin(a) * r); } }); }
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,220,120,${0.05 + rng() * 0.12})`; g.fillRect(rng() * n, rng() * n, 1.2, 1.2); }
  } else if (id === 'nebel') {
    for (let i = 0; i < 18; i++) { const x = rng() * n, y = rng() * n, r = 14 + rng() * 26; thWrap(n, x, y, (X, Y) => { const gr = g.createRadialGradient(X, Y, 1, X, Y, r); gr.addColorStop(0, `rgba(160,255,220,${0.03 + rng() * 0.04})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(X - r, Y - r, r * 2, r * 2); }); }
    g.strokeStyle = 'rgba(122,255,200,.06)'; g.lineWidth = 1.3; for (let i = 0; i < 3; i++) drawRune(g, Math.floor(rng() * 20), 20 + rng() * 88, 20 + rng() * 88, 1.6);
  } else if (id === 'bifroest') {
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${0.05 + rng() * 0.25})`; const s = rng() < 0.1 ? 1.6 : 1; g.fillRect(rng() * n, rng() * n, s, s); }
    const cols = ['255,90,90', '255,200,80', '120,255,140', '90,180,255', '200,120,255'];
    cols.forEach((c, i) => { g.strokeStyle = `rgba(${c},.045)`; g.lineWidth = 5; thWrap(n, 0, 0, (ox, oy) => { g.beginPath(); g.moveTo(ox - 10, oy + 40 + i * 6); g.lineTo(ox + n + 10, oy - 20 + i * 6); g.stroke(); }); });
  } else if (id === 'stahl') {
    for (let y = 0; y < n; y += 2) { g.fillStyle = `rgba(${rng() < 0.5 ? '255,255,255' : '0,0,0'},${0.02 + rng() * 0.035})`; g.fillRect(0, y, n, 1); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 63, n, 2); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, 65, n, 1);
    for (let x = 8; x < n; x += 32) for (const y of [56, 72]) { g.fillStyle = 'rgba(0,0,0,.35)'; circ(g, x + 0.6, y + 0.6, 2.4); g.fillStyle = 'rgba(220,230,240,.2)'; circ(g, x, y, 2.2); }
  } else if (id.startsWith('kapitel')) {
    const v = dsChapterVars(), ac = v.glow;
    for (let i = 0; i < 24; i++) { const x = rng() * n, y = rng() * n, w = 16 + rng() * 28, h = 8 + rng() * 12, a = (rng() - 0.5) * 0.5; thWrap(n, x, y, (X, Y) => { g.save(); g.translate(X, Y); g.rotate(a); g.fillStyle = `rgba(${rng() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + rng() * 0.05})`; g.fillRect(-w / 2, -h / 2, w, h); g.restore(); }); }
    for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(${ac},${0.08 + rng() * 0.14})`; const x = rng() * n, y = rng() * n; g.beginPath(); g.moveTo(x, y - 3); g.lineTo(x + 1.6, y); g.lineTo(x, y + 3); g.lineTo(x - 1.6, y); g.fill(); }
  } else return _ds_thTexture(id);
  return c.toDataURL();
};

/* ---------- Eck-Verzierungen ---------- */
const _ds_thDeco = thDeco;
thDeco = function (id, flip) {
  const c = thCanvas(64), g = c.getContext('2d');
  if (flip) { g.translate(64, 0); g.scale(-1, 1); }
  g.lineJoin = 'round';
  const rivet = (x, y, r, col) => { g.fillStyle = 'rgba(0,0,0,.5)'; circ(g, x + 0.8, y + 0.8, r); g.fillStyle = col; circ(g, x, y, r); g.fillStyle = 'rgba(255,255,255,.55)'; circ(g, x - r * 0.3, y - r * 0.3, r * 0.35); };
  if (id === 'holz') {
    g.beginPath(); g.moveTo(0, 0); g.lineTo(46, 0); g.lineTo(46, 9); g.lineTo(16, 9); g.quadraticCurveTo(9, 9, 9, 16); g.lineTo(9, 46); g.lineTo(0, 46); g.closePath();
    const gr = g.createLinearGradient(0, 0, 40, 40); gr.addColorStop(0, '#ffe08a'); gr.addColorStop(0.5, '#c9963e'); gr.addColorStop(1, '#7a5220');
    g.fillStyle = gr; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#3a2208'; g.stroke();
    g.beginPath(); g.moveTo(46, 0); g.lineTo(52, 4.5); g.lineTo(46, 9); g.closePath(); g.fillStyle = '#a87a30'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0, 46); g.lineTo(4.5, 52); g.lineTo(9, 46); g.closePath(); g.fill(); g.stroke();
    for (const [x, y] of [[4.5, 4.5], [30, 4.5], [4.5, 30]]) rivet(x, y, 2.2, '#e8c070');
  } else if (id === 'walhall') {
    g.strokeStyle = '#3a1a08'; g.lineWidth = 4; g.lineCap = 'round'; ln(g, 2, 44, 44, 2); g.strokeStyle = '#a07a4a'; g.lineWidth = 2; ln(g, 2, 44, 44, 2);
    g.beginPath(); g.moveTo(46, 0); g.lineTo(38, 2); g.lineTo(44, 8); g.closePath(); g.fillStyle = '#dfe6ee'; g.fill();
    g.beginPath(); g.arc(18, 18, 15, 0, TAU); g.fillStyle = '#9a2418'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#ffc84a'; g.stroke();
    g.strokeStyle = 'rgba(255,200,74,.7)'; g.lineWidth = 1.5; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; ln(g, 18 + Math.cos(a) * 5, 18 + Math.sin(a) * 5, 18 + Math.cos(a) * 14, 18 + Math.sin(a) * 14); }
    rivet(18, 18, 4.5, '#ffd77a');
  } else if (id === 'nebel') {
    g.save(); g.shadowColor = '#7affc8'; g.shadowBlur = 10; g.strokeStyle = 'rgba(160,255,220,.8)'; g.lineWidth = 2.2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(2, 40); g.bezierCurveTo(4, 10, 30, 2, 40, 4); g.stroke(); g.beginPath(); g.arc(20, 20, 7, 0.3, Math.PI * 1.8); g.stroke();
    g.fillStyle = '#d8fff0'; circ(g, 40, 4, 2.6); circ(g, 2, 40, 2.6); g.restore();
    g.fillStyle = 'rgba(122,255,200,.25)'; circ(g, 20, 20, 3);
  } else if (id === 'bifroest') {
    const cols = ['#ff5a5a', '#ffb03a', '#ffe94a', '#6aff7a', '#4ac8ff', '#a07aff'];
    g.lineWidth = 3; cols.forEach((col, i) => { g.strokeStyle = col; g.globalAlpha = 0.85; g.beginPath(); g.arc(0, 0, 40 - i * 4, 0, Math.PI / 2); g.stroke(); }); g.globalAlpha = 1;
    g.save(); g.shadowColor = '#fff'; g.shadowBlur = 8; g.fillStyle = '#fff8d8'; for (const [x, y, s] of [[12, 12, 3], [36, 26, 2], [26, 40, 1.6]]) { g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, q = k % 2 ? s * 0.4 : s * 2; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); } g.restore();
  } else if (id === 'stahl') {
    g.beginPath(); g.moveTo(0, 0); g.lineTo(42, 0); g.lineTo(30, 12); g.lineTo(12, 12); g.lineTo(12, 30); g.lineTo(0, 42); g.closePath();
    const gr = g.createLinearGradient(0, 0, 0, 42); gr.addColorStop(0, '#e8eef4'); gr.addColorStop(1, '#5a646e'); g.fillStyle = gr; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#1a1e22'; g.stroke();
    for (const [x, y] of [[5, 5], [22, 5], [5, 22]]) rivet(x, y, 2.4, '#c8d4e0');
  } else if (id.startsWith('kapitel')) {
    const v = dsChapterVars();
    [[10, 30, 26, -0.6], [20, 22, 34, -0.2], [30, 16, 22, 0.25], [8, 46, 16, -1.0]].forEach(([x, y, h, r], i) => { g.save(); g.shadowColor = v.bd2; g.shadowBlur = 8; crystalSpike(g, x, y + h * 0.5, i % 2 ? v.acc : v.bd2, h, r); g.restore(); });
    g.fillStyle = v.bg2; g.beginPath(); g.moveTo(0, 0); g.lineTo(40, 0); g.quadraticCurveTo(14, 10, 0, 40); g.closePath(); g.fill(); g.strokeStyle = v.bd; g.lineWidth = 1.5; g.stroke();
  } else return _ds_thDeco(id, flip);
  return c.toDataURL();
};

/* ---------- Stil anwenden (auch Kapitelfarben) ---------- */
let dsKapKey = '';
applyTheme = function () {
  const id = THEMES[GFX.theme] ? GFX.theme : 'holz', b = document.body;
  for (const k of Object.keys(THEMES)) b.classList.remove('th-' + k);
  b.classList.add('themed', 'th-' + id);
  const key = id === 'kapitel' ? 'kapitel' + (typeof selCh === 'number' ? selCh : 1) : id;
  const vars = id === 'kapitel' ? dsChapterVars() : THEMES[id].v;
  if (!_thCache[key]) _thCache[key] = { tex: thTexture(key), dl: thDeco(key, false), dr: thDeco(key, true) };
  const C = _thCache[key];
  for (const [k, v] of Object.entries(vars)) b.style.setProperty('--' + k, v);
  b.style.setProperty('--tex', `url(${C.tex})`); b.style.setProperty('--decoL', `url(${C.dl})`); b.style.setProperty('--decoR', `url(${C.dr})`);
  dsKapKey = key;
};
const _ds_updateMenu = updateMenu;
updateMenu = function () { _ds_updateMenu(); if (GFX.theme === 'kapitel' && dsKapKey !== 'kapitel' + selCh) applyTheme(); };
/* Vorschaukachel für Kapitelfarben */
const _ds_gfxPanelHtml = gfxPanelHtml;
gfxPanelHtml = function () {
  const html = _ds_gfxPanelHtml(), v = dsChapterVars(), key = 'kapitel' + (selCh || 1);
  if (!_thCache[key]) _thCache[key] = { tex: thTexture(key), dl: thDeco(key, false), dr: thDeco(key, true) };
  return html.replace(/(<button class="thTile[^"]*" )style="" (data-g="theme" data-v='"kapitel"'>)/,
    `$1style="background:url(${_thCache[key].tex}),linear-gradient(${v.bg1},${v.bg2});border-color:${v.bd2};color:${v.acc}" $2<img class="thd" src="${_thCache[key].dl}" alt="">`);
};
applyTheme();

/* Seitenwechsel mit kurzer Einblende-Animation */
{
  let dsLastTab = null;
  const _ds_setTab = setTab;
  setTab = function (t) {
    const changed = t !== dsLastTab; dsLastTab = t;
    _ds_setTab(t);
    if (!changed) return;
    const el = t === 'home' ? $('home') : $('pageBody');
    if (el) { el.classList.remove('dsIn'); void el.offsetWidth; el.classList.add('dsIn'); }
  };
}

/* Medaillen-Leiste: passt sich an, damit sie nie die Ausrüstungs-Tafeln berührt */
function dsFitRail() {
  const rail = document.querySelector('.rail'), eq = document.querySelector('#home .playCard');
  if (!rail || !eq || $('home').classList.contains('hidden')) return;
  rail.style.transform = '';
  const r = rail.getBoundingClientRect(), top = eq.getBoundingClientRect().top;
  if (!r.height || !top) return;
  const room = top - r.top - 10, s = Math.min(1, room / r.height);
  if (s < 1) rail.style.transform = `scale(${Math.max(0.7, s).toFixed(3)})`;
}
window.addEventListener('resize', () => setTimeout(dsFitRail, 60));
{ const _ds2_updateMenu = updateMenu; updateMenu = function () { _ds2_updateMenu(); requestAnimationFrame(dsFitRail); }; }
setTimeout(dsFitRail, 300);
