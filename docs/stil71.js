/* ===== Tiefenzwerg 7.1 – Ränder passend zum Menü-Stil =====
   · Walhall, Helnebel, Sternenbrücke und Zwergenstahl hatten keinen eigenen Rahmen-Werkstoff und bekamen grauen Stein.
     Jetzt: Walhall = rot-goldenes Schildmetall, Helnebel = kalter Stein mit Geisterlicht in den Rissen,
     Sternenbrücke = Nachtkristall mit Sternen, Zwergenstahl = gebürsteter Stahl.
   · „Levelfarben“: Rahmen in den Farben des gewählten Levels (vorher immer braun). */

// neue Werkstoffe = vorhandener Zeichen-Zweig + eigene Werte + eine Nachbearbeitung
const SF71_ALIAS = {
  steel: ['metal', { mix: '#7f8b98', dark: '#0b0f13', t: 0.5, e0: 1, e1: 1.1, notch: 0.04, nd: 4, cut0: 6, cut1: 3, noise: 9, hi: 0.46 }, (g, S) => {
    g.globalCompositeOperation = 'source-atop';
    for (let y = 0; y < S; y += 1.5) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},${0.04 + Math.random() * 0.07})`; g.fillRect(0, y, S, 0.8); }
  }],
  shield: ['metal', { mix: '#6a2a1c', dark: '#160604', t: 0.55, e0: 1, e1: 1.8, notch: 0.08, nd: 5, cut0: 6, cut1: 5, noise: 16, hi: 0.32 }, null],
  mist: ['ember', { mix: '#22363a', dark: '#040a0b', t: 0.74, e0: 1.5, e1: 3.2, notch: 0.18, nd: 8, cut0: 7, cut1: 8, noise: 22, hi: 0.2 }, (g, S) => {
    g.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 18; i++) { const x = Math.random() * S, y = Math.random() * S, r = 10 + Math.random() * 22, gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(190,255,230,.13)'); gr.addColorStop(1, 'rgba(190,255,230,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  }],
  star: ['crystal', { mix: '#262a60', dark: '#05051c', t: 0.64, e0: 1.2, e1: 2.4, notch: 0.14, nd: 7, cut0: 8, cut1: 8, noise: 14, hi: 0.32 }, (g, S) => {
    g.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 90; i++) { const x = Math.random() * S, y = Math.random() * S, a = 0.35 + Math.random() * 0.6, s = Math.random() < 0.85 ? 0.7 : 1.4;
      g.fillStyle = `rgba(255,250,235,${a})`; g.fillRect(x - s / 2, y - s / 2, s, s); }
    const rb = g.createLinearGradient(0, 0, S, S); ['#ff8a8a', '#ffd88a', '#a8ff9a', '#8ad8ff', '#c8a0ff'].forEach((c, i) => rb.addColorStop(i / 4, c));
    g.strokeStyle = rb; g.globalAlpha = 0.55; g.lineWidth = 1.1; g.strokeRect(SF68_SL - 6, SF68_SL - 6, S - 2 * SF68_SL + 12, S - 2 * SF68_SL + 12); g.globalAlpha = 1;
  }],
};
{
  const _sf = sf68Frame;
  sf68Frame = function (col, mat, seed, tone, caps) {
    const A = SF71_ALIAS[mat]; if (!A) return _sf.apply(this, arguments);
    const [base, prm, post] = A, keep = SF68_MAT[base], proto = HTMLCanvasElement.prototype, td = proto.toDataURL;
    SF68_MAT[base] = Object.assign({}, keep, prm);
    // die Nachbearbeitung läuft direkt bevor der fertige Rahmen in ein Bild umgewandelt wird
    if (post) proto.toDataURL = function () { if (this.width === SF68_S) { const g = this.getContext('2d'); g.save(); try { post(g, SF68_S); } catch (e) { } g.restore(); } return td.apply(this, arguments); };
    try { return _sf.call(this, col, base, seed, tone, caps); } finally { SF68_MAT[base] = keep; proto.toDataURL = td; }
  };
}
Object.assign(SF68_THEME_MAT, { walhall: 'shield', nebel: 'mist', bifroest: 'star', stahl: 'steel' });

// Levelfarben: eigene Rahmen je Level (zwischengespeichert)
{
  const kapCache = {};
  const _ap = sf68Apply;
  sf68Apply = function () {
    if (GFX.theme !== 'kapitel' || typeof dsChapterVars !== 'function') return _ap.apply(this, arguments);
    const key = 'k' + (typeof selCh === 'number' ? selCh : 1), T = THEMES.kapitel, had = T.v;
    T.v = dsChapterVars();
    if (kapCache[key]) _sf68Cache.kapitel = kapCache[key]; else delete _sf68Cache.kapitel;
    try { return _ap.apply(this, arguments); } finally { kapCache[key] = _sf68Cache.kapitel; T.v = had; }
  };
}
// Rahmen des aktuellen Stils neu erzeugen (die alten wurden beim Laden schon mit Stein gebaut)
try { for (const k of ['walhall', 'nebel', 'bifroest', 'stahl', 'kapitel']) delete _sf68Cache[k]; sf68Apply(); } catch (e) { }
