/* ===== Tiefenzwerg 6.7 – Stil: Zwergen-Schrift & Zwergenhalle =====
   · Schrift „Grenze“ (Text) und „Grenze Gotisch“ (Überschriften), offline eingebettet (SIL OFL, fonts/OFL.txt)
   · auch Spielfeld-Texte (Canvas) nutzen die neue Schrift
   · neuer Menü-Stil „Zwergenhalle“: Granitblöcke, Bronze-Runen, genietete Bronze-Ecken – neuer Standard */
window.UI_FONT67 = 'Grenze, system-ui, sans-serif';

/* Canvas-Schrift: system-ui → Grenze */
(() => {
  const P = CanvasRenderingContext2D.prototype, d = Object.getOwnPropertyDescriptor(P, 'font'); if (!d || !d.set) return;
  const cache = new Map();
  Object.defineProperty(P, 'font', {
    configurable: true, get() { return d.get.call(this); },
    set(v) {
      if (typeof v === 'string' && v.indexOf('system-ui') >= 0 && v.indexOf('Grenze') < 0) {
        let r = cache.get(v); if (!r) { r = v.replace(/system-ui(,\s*sans-serif)?/, 'Grenze, system-ui, sans-serif'); if (cache.size < 400) cache.set(v, r); } v = r;
      }
      d.set.call(this, v);
    },
  });
  if (document.fonts && document.fonts.load) for (const w of [600, 700, 800, 900]) document.fonts.load(`${w} 16px Grenze`).catch(() => { });
})();

/* ---------- Menü-Stil „Zwergenhalle“ ---------- */
THEMES.halle = { name: 'Zwergenhalle', desc: 'Granit, Bronze & Runen',
  v: { bg1: '#2c2723', bg2: '#100d0b', bd: '#6e5435', bd2: '#d9a35a', acc: '#ffd79a', txt2: '#dccab0', btn1: '#4c3f34', btn2: '#1f1913', on1: '#7e5224', on2: '#3a2410', glow: '232,165,82', rib1: '#f2d9a4', rib2: '#b27b35', ribtxt: '#24160a' } };
{
  const _tx = thTexture;
  thTexture = function (id) {
    if (id !== 'halle') return _tx.apply(this, arguments);
    const n = 128, c = thCanvas(n), g = c.getContext('2d'), rng = mulberry32(4242);
    // Granitblöcke im Verband
    const rh = 32;
    for (let row = 0; row < n / rh; row++) {
      const off = row % 2 ? 32 : 0;
      for (let x = -64; x < n + 64; x += 64) {
        const X = x + off, Y = row * rh, l = rng();
        thWrap(n, X, Y, (a, b) => {
          g.fillStyle = l < 0.5 ? `rgba(0,0,0,${0.05 + l * 0.12})` : `rgba(255,235,210,${(l - 0.5) * 0.08})`; g.fillRect(a + 1, b + 1, 62, rh - 2);
          g.fillStyle = 'rgba(255,240,220,.05)'; g.fillRect(a + 1, b + 1, 62, 1.2);
          g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(a + 1, b + rh - 2, 62, 1.4);
        });
      }
    }
    g.fillStyle = 'rgba(0,0,0,.45)';
    for (let row = 0; row < n / rh; row++) { g.fillRect(0, row * rh, n, 1.2); const off = row % 2 ? 32 : 0; for (let x = off; x < n; x += 64) g.fillRect(x, row * rh, 1.2, rh); }
    // Körnung
    for (let i = 0; i < 700; i++) { const b = rng(); g.fillStyle = b < 0.5 ? `rgba(0,0,0,${0.06 + b * 0.1})` : `rgba(255,230,200,${(b - 0.5) * 0.08})`; g.fillRect(rng() * n, rng() * n, 1, 1); }
    // feine Risse
    g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 0.8;
    for (let i = 0; i < 5; i++) { let x = rng() * n, y = rng() * n; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { x += (rng() - 0.5) * 18; y += (rng() - 0.3) * 10; g.lineTo(x, y); } g.stroke(); }
    // eingelassene Bronze-Runen
    g.lineCap = 'round';
    for (let i = 0; i < 2; i++) { const x = 18 + rng() * 90, y = 10 + i * 64 + rng() * 10; g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2.2; drawRune(g, Math.floor(rng() * RUNE_GLYPHS.length), x + 0.8, y + 0.8, 1.5); g.strokeStyle = 'rgba(217,163,90,.16)'; g.lineWidth = 1.5; drawRune(g, Math.floor(rng() * RUNE_GLYPHS.length), x, y, 1.5); }
    return c.toDataURL();
  };
  const _dc = thDeco;
  thDeco = function (id, flip) {
    if (id !== 'halle') return _dc.apply(this, arguments);
    const c = thCanvas(64), g = c.getContext('2d');
    if (flip) { g.translate(64, 0); g.scale(-1, 1); }
    g.lineJoin = 'round';
    // Bronze-Winkel
    const br = g.createLinearGradient(0, 0, 40, 40); br.addColorStop(0, '#f2cf8a'); br.addColorStop(0.5, '#b27b35'); br.addColorStop(1, '#6e4a1e');
    g.beginPath(); g.moveTo(0, 0); g.lineTo(52, 0); g.lineTo(52, 7); g.lineTo(14, 7); g.quadraticCurveTo(7, 7, 7, 14); g.lineTo(7, 52); g.lineTo(0, 52); g.closePath();
    g.fillStyle = br; g.fill(); g.strokeStyle = '#2a1808'; g.lineWidth = 1.4; g.stroke();
    g.strokeStyle = 'rgba(255,240,200,.45)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(1.5, 50); g.lineTo(1.5, 1.5); g.lineTo(50, 1.5); g.stroke();
    // Knotenband im Winkel
    g.strokeStyle = 'rgba(42,24,8,.55)'; g.lineWidth = 1;
    for (let k = 0; k < 4; k++) { const o = 16 + k * 9; g.beginPath(); g.moveTo(o, 2); g.quadraticCurveTo(o + 4, 6, o + 8, 2); g.stroke(); g.beginPath(); g.moveTo(2, o); g.quadraticCurveTo(6, o + 4, 2, o + 8); g.stroke(); }
    // Nieten
    const riv = (x, y, r) => { const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 0.3, x, y, r); gr.addColorStop(0, '#fff3cf'); gr.addColorStop(0.5, '#d9a35a'); gr.addColorStop(1, '#4a2e10'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#1e1006'; g.lineWidth = 0.8; g.stroke(); };
    riv(10, 10, 4.2); riv(44, 3.6, 2.2); riv(3.6, 44, 2.2);
    // Rune im Eckstein
    g.strokeStyle = '#2a1808'; g.lineWidth = 1.6; g.lineCap = 'round'; drawRune(g, 1, 10, 10, 0.75);
    return c.toDataURL();
  };
  // einmalig: neuer Standard-Stil (Grubenholz bleibt wählbar)
  try { if (!GFX.st67) { GFX.st67 = 1; if (!GFX.theme || GFX.theme === 'holz') GFX.theme = 'halle'; saveGfx(); } } catch (e) { }
  applyTheme();
}
