'use strict';
/* ================= v3.2: Leistung auf älteren Handys ================= */

/* 1) Text-Sprites: Schadenszahlen, HUD-Texte und Hinweise werden einmal gerastert und danach nur noch kopiert.
      Text mit Kontur ist auf alten Handys eine der teuersten Zeichenoperationen. */
(function () {
  const _dr = drawRich, cache = new Map(), MAX = 420;
  const scratch = document.createElement('canvas').getContext('2d');
  drawRich = function (g, text, x, y, font, col, align = 'left', stroke = true) {
    if (g !== ctx || typeof DPR === 'undefined') return _dr(g, text, x, y, font, col, align, stroke);
    const s = DPR * scale, bl = g.textBaseline || 'alphabetic';
    const key = s.toFixed(3) + '|' + font + '|' + col + '|' + (stroke ? 1 : 0) + '|' + bl + '|' + text;
    let e = cache.get(key);
    if (!e) {
      const F = parseFloat((font.match(/(\d+(\.\d+)?)px/) || [0, 14])[1]);
      const w = Math.ceil(richWidth(scratch, String(text), font)) + 8, up = Math.ceil(F * 1.45) + 4, down = Math.ceil(F * 0.75) + 4;
      const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * s)); c.height = Math.max(1, Math.ceil((up + down) * s));
      const x2 = c.getContext('2d'); x2.setTransform(s, 0, 0, s, 0, 0); x2.textBaseline = bl;
      _dr(x2, text, 4, up, font, col, 'left', stroke);
      e = { c, w, h: up + down, up, tw: w - 8 };
      if (cache.size >= MAX) cache.delete(cache.keys().next().value);
      cache.set(key, e);
    }
    const dx = align === 'center' ? x - e.tw / 2 - 4 : align === 'right' ? x - e.tw - 4 : x - 4;
    g.drawImage(e.c, dx, y - e.up, e.w, e.h);
  };
})();

/* 2) Einherjer-Geist ohne Canvas-Filter: einmal pro Bild auf eine kleine Leinwand zeichnen und bläulich einfärben */
(function () {
  const off = document.createElement('canvas'), oc = off.getContext('2d');
  function drawGhost() {
    const s = DPR * scale, S = 84, px = Math.ceil(S * s);
    if (off.width !== px) { off.width = px; off.height = px; }
    oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-over'; oc.clearRect(0, 0, px, px);
    oc.setTransform(s, 0, 0, s, 0, 0);
    drawDwarf(oc, S / 2, S * 0.62, p.face, 0.85, outfitObj(), { t: time, weapon: p.wtype, metal: '#cfe8ff' });
    oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-atop';
    oc.fillStyle = 'rgba(150,205,255,.72)'; oc.fillRect(0, 0, px, px);
    oc.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.globalAlpha = 0.5 + Math.sin(time * 4) * 0.1;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glowSpr('#8fd0ff'), p.ghX - 30, p.ghY - 36, 60, 60); ctx.restore();
    ctx.drawImage(off, p.ghX - S / 2, p.ghY - S * 0.62, S, S);
    ctx.restore();
  }
  const _rd = runeDraw;
  runeDraw = function () {
    if (!p || !p.skills || !p.skills.einherjer || p.ghX === undefined) return _rd();
    const gx = p.ghX; p.ghX = undefined;
    try { _rd(); } finally { p.ghX = gx; }
    drawGhost();
  };
})();

/* 3) Boss-Farbvarianten: auf niedriger Qualität ohne Filter zeichnen */
(function () {
  const _dl = drawLord;
  drawLord = function (e, fl) {
    if (GFX.quality === 0 && e && e.L && e.L.hue) { const h = e.L.hue; e.L.hue = 0; try { return _dl(e, fl); } finally { e.L.hue = h; } }
    return _dl(e, fl);
  };
})();

/* 4a) Schwache Geräte starten gleich mit mittlerer Grafik (nur ohne gespeicherte Einstellung) */
try {
  if (!localStorage.getItem(GFX_KEY)) {
    const mem = navigator.deviceMemory || 4, cores = navigator.hardwareConcurrency || 4;
    if (mem <= 3 || cores <= 4) { GFX.quality = 1; GFX.particles = 1; }
    saveGfx(); applyGfx();
  }
} catch (e) { }

/* 4) Automatische Grafikanpassung, wenn das Spiel länger ruckelt */
if (GFX.autoPerf === undefined) GFX.autoPerf = true;
(function () {
  let n = 0, t0 = 0, bad = 0, lastDrop = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    if (state !== 'play' || document.hidden || !GFX.autoPerf) { n = 0; t0 = now; bad = 0; return; }
    if (!t0) t0 = now;
    n++;
    const el = now - t0;
    if (el < 2500) return;
    const fps = n * 1000 / el, want = GFX.fpsCap === 30 ? 24 : 40;
    n = 0; t0 = now;
    bad = fps < want ? bad + 1 : 0;
    if (bad < 2 || now - lastDrop < 8000) return;
    bad = 0; lastDrop = now;
    let what = '';
    if (GFX.quality > 1) { GFX.quality = 1; what = 'Grafik auf Mittel'; }
    else if (GFX.particles > 1) { GFX.particles = 1; what = 'Partikel auf Wenig'; }
    else if (GFX.quality > 0) { GFX.quality = 0; what = 'Grafik auf Niedrig'; }
    else if (GFX.particles > 0) { GFX.particles = 0; what = 'Partikel auf Minimal'; }
    if (!what) return;
    saveGfx(); applyGfx();
    toast(`{gfx} Ruckeln erkannt – ${what} gestellt`, '#9be070');
  }
  requestAnimationFrame(tick);
  const _gph = gfxPanelHtml;
  gfxPanelHtml = function () {
    const h = _gph();
    const row = `<div class="grow2"><div><b>Automatisch anpassen</b><br><span class="small">Senkt Qualität und Partikel von selbst, wenn das Spiel ruckelt</span></div><div class="seg"><button class="${GFX.autoPerf ? 'on' : ''}" data-g="autoPerf" data-v='true'>An</button><button class="${!GFX.autoPerf ? 'on' : ''}" data-g="autoPerf" data-v='false'>Aus</button></div></div>`;
    return h.replace('<div class="sec">Anzeige</div>', row + '<div class="sec">Anzeige</div>');
  };
})();

/* 5) v3.9.5: Schatten-Unschärfe auf dem Spielfeld abhängig von der Grafikstufe.
      shadowBlur ist auf Handy-GPUs eine der teuersten Canvas-Operationen und wird bei Bossen, Augen und Runen jedes Bild benutzt.
      Niedrig: aus · Mittel: halb · Hoch: wie gehabt. Menü-Bilder (eigene Leinwände) bleiben unverändert. */
(function () {
  try {
    const proto = CanvasRenderingContext2D.prototype, d = Object.getOwnPropertyDescriptor(proto, 'shadowBlur');
    if (!d || !d.set || !ctx) return;
    Object.defineProperty(ctx, 'shadowBlur', {
      configurable: true,
      get() { return d.get.call(this); },
      set(v) { const q = GFX.quality; d.set.call(this, q === 0 ? 0 : q === 1 ? v * 0.5 : v); },
    });
  } catch (e) { }
})();
