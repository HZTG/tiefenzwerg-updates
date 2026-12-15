'use strict';
/* ===== Tiefenzwerg 7.4.6 – Takt für Menü-Animationen auf 60/90/120-Hz-Displays =====
   Leinwand-Animationen im Menü (Götterbaum, Lager) richten sich nach der Einstellung „Bildrate“:
   30 → 30 Bilder/s, sonst 60 Bilder/s. Bildlauf, Knöpfe, CSS-Effekte und Ratatöskr laufen ohnehin mit voller Displayrate. */
function tzUiIv() { const c = (typeof GFX !== 'undefined' && GFX && GFX.fpsCap) | 0; return c === 30 ? 33.3 : 16.6; }
/* Darf eine Animation, die zuletzt um `last` gezeichnet hat, jetzt wieder zeichnen? (halbes Bild Toleranz bei 120 Hz) */
function tzUiDue(now, last) { return now - last >= tzUiIv() - 4; }
/* data:-Bild → kurze blob:-Adresse (gleiches Bild, aber ~60 statt ~10 000 Zeichen im HTML jeder Menüseite) */
function tzBlobUrl(u) {
  if (typeof u !== 'string' || !u.startsWith('data:image/png;base64,') || typeof URL === 'undefined' || !URL.createObjectURL) return u;
  try { const bin = atob(u.slice(22)), a = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) a[k] = bin.charCodeAt(k); return URL.createObjectURL(new Blob([a], { type: 'image/png' })); } catch (e) { return u; }
}

/* ===== 7.5.4 – Bildraten-Regler =====
   „Max“ nutzt 90/120 Hz nur, wenn das Handy das auch schafft: Verpasst es zu oft ein Bild,
   läuft das Spiel für den Rest der Sitzung gleichmäßig mit 60 Bildern/s statt unruhig zu ruckeln.
   Außerdem: Solange ein Minispiel offen ist, wird das Menü dahinter nicht mehr gezeichnet. */
const TZG = { last: 0, vs: 16.7, n: 0, miss: 0, lim: 0, ov: false };
function tzOverlay() { return !!((typeof HM !== 'undefined' && HM && HM.on) || (typeof MG !== 'undefined' && MG && MG.on)); }
function tzCap() { const c = (typeof GFX !== 'undefined' && GFX && GFX.fpsCap) | 0; return c || TZG.lim; }
function tzFrame(now) {
  const ov = tzOverlay();
  if (ov !== TZG.ov) { TZG.ov = ov; try { document.body.classList.toggle('tzOv', ov); } catch (e) { } }
  const d = now - TZG.last; TZG.last = now;
  if (!(d > 2 && d < 120) || document.hidden) return;
  if (d < TZG.vs) TZG.vs = d; else TZG.vs += (d - TZG.vs) * 0.0005;
  TZG.n++; if (d > TZG.vs * 1.6) TZG.miss++;
  if (TZG.n >= 150) {
    const c = (typeof GFX !== 'undefined' && GFX && GFX.fpsCap) | 0;
    if (!c && !TZG.lim && TZG.vs < 12.5 && TZG.miss / TZG.n > 0.18) TZG.lim = 60;
    TZG.n = 0; TZG.miss = 0;
  }
}
/* gemeinsamer Takt für Minispiel-Schleifen: true = dieses Bild auslassen */
function tzSkip(o, now) {
  const cap = tzCap(); if (!cap) { o.tzNext = 0; return false; }
  const iv = 1000 / cap; if (now < (o.tzNext || 0) - 1.5) return true;
  o.tzNext = Math.max((o.tzNext || 0) + iv, now - iv); return false;
}
