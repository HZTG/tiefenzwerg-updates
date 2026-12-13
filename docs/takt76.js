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
