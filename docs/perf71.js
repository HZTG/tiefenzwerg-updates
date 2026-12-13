/* ===== Tiefenzwerg 7.1 – flüssigere Menüs =====
   · Vorschau-Bilder (Waffen, Truhen, Outfits, Skins, Begleiter) werden beim Seitenwechsel nur noch gezeichnet,
     wenn sie wirklich zu sehen sind – der Rest erst beim Hinscrollen bzw. beim Öffnen des Unter-Reiters.
     Vorher hat z. B. die Garderobe beim Öffnen alle ~100 Zwerg-Vorschauen auf einmal gemalt. */

const P71_IO = typeof IntersectionObserver === 'function' ? new IntersectionObserver(ents => {
  for (const en of ents) {
    if (!en.isIntersecting) continue;
    const c = en.target, f = c._p71; P71_IO.unobserve(c); c._p71 = null;
    if (f && c.isConnected) { c._p71done = true; try { f(c); } catch (e) { } }
  }
}, { rootMargin: '260px 0px' }) : null;

function p71Near(c) { const r = c.getBoundingClientRect(); return r.width > 0 && r.bottom > -260 && r.top < innerHeight + 260; }
function p71InPage(root) { return root === document || (root && root.id === 'pageBody') || !!(root && root.closest && root.closest('#pageBody')); }

// Wickelt eine Zeichenfunktion f(root) ein: Leinwände mit den angegebenen Klassen, die gerade nicht sichtbar sind,
// werden übersprungen und nachgeholt, sobald sie ins Bild kommen.
function p71Lazy(name, classes) {
  const orig = window[name]; if (typeof orig !== 'function' || !P71_IO) return;
  const sel = classes.map(k => 'canvas.' + k).join(',');
  const wrapped = function (root) {
    const R = root || document;
    if (!R.querySelectorAll || !p71InPage(R)) return orig.apply(this, arguments);
    const off = [];
    for (const c of R.querySelectorAll(sel)) {
      if (c._p71done || (!c._p71 && p71Near(c))) continue;
      if (!c._p71) { c._p71 = cc => window[name](cc.parentElement || cc); P71_IO.observe(c); }
      const ks = classes.filter(k => c.classList.contains(k)); ks.forEach(k => c.classList.remove(k)); off.push([c, ks]);
    }
    try { return orig.apply(this, arguments); }
    finally { for (const [c, ks] of off) ks.forEach(k => c.classList.add(k)); }
  };
  window[name] = wrapped;
}
p71Lazy('paintCanvases', ['ccv', 'wcv', 'ocv', 'scv']);
p71Lazy('gmPaintCosm', ['cosv']);
p71Lazy('ksPaint', ['ksv', 'ksLookC']);
p71Lazy('bxPaintAll', ['bxCv']);
p71Lazy('petPaint', ['petv']);

/* ---------- 2) Stil-Bilder als kurze blob:-Adressen ----------
   Die behauenen Rahmen, Körnung und Texturen lagen als riesige data:-URLs (zusammen ~1,3 MB Text) in CSS-Variablen.
   Der Browser musste diesen Text für jedes Element mit Rahmen neu einlesen – das war der Hauptgrund, warum
   Seitenwechsel hingen (Garderobe ~0,2 s nur für Stilberechnung). Mit blob:-Adressen ist es dasselbe Bild, aber nur ~60 Zeichen. */
const P71_BLOB = new Map();
function p71Blob(dataUrl) {
  let u = P71_BLOB.get(dataUrl); if (u) return u;
  try {
    const i = dataUrl.indexOf(','), head = dataUrl.slice(5, i), mime = head.split(';')[0] || 'image/png';
    if (!/;base64/.test(head)) return dataUrl;
    const bin = atob(dataUrl.slice(i + 1)), a = new Uint8Array(bin.length);
    for (let k = 0; k < bin.length; k++) a[k] = bin.charCodeAt(k);
    u = URL.createObjectURL(new Blob([a], { type: mime }));
  } catch (e) { return dataUrl; }
  P71_BLOB.set(dataUrl, u); return u;
}
function p71Val(v) {
  if (typeof v !== 'string' || v.length < 300 || v.indexOf('url(data:') < 0) return v;
  return v.replace(/url\((["']?)(data:[^"')]+)\1\)/g, (m, q, d) => `url(${p71Blob(d)})`);
}
if (typeof URL !== 'undefined' && URL.createObjectURL && document.body) {
  const st = document.body.style, sp = st.setProperty.bind(st);
  st.setProperty = function (k, v, pr) { return sp(k, p71Val(v), pr); };
  for (let i = st.length - 1; i >= 0; i--) { const k = st[i]; if (k.startsWith('--')) { const v = st.getPropertyValue(k), n = p71Val(v); if (n !== v) sp(k, n); } }
}
