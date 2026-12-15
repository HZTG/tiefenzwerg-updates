'use strict';
/* ===== 8.0 – Paket D: 120 Hz halten =====
   Schafft das Handy im Kampf seine 90/120 Bilder nicht, wird zuerst die Auflösung der Spielfläche
   in kleinen Stufen gesenkt (kaum sichtbar), statt gleich auf 60 Bilder/s zu fallen.
   Läuft es wieder ruhig, geht die Auflösung langsam wieder hoch. Erst wenn auch die kleinste Stufe
   nicht reicht, greift die alte Bremse auf 60 Bilder/s. */
const DYN = { f: 1, min: 0.6, n: 0, miss: 0, good: 0, last: 0 };
function dynNative() { return Math.min(window.devicePixelRatio || 1, [1, 1.5, 2][GFX.quality]); }
function dynApply() {
  const base = dynNative(), want = Math.max(1, base * DYN.f);
  if (Math.abs(want - DPR) < 0.01) return;
  DPR = want;
  const cw = parseFloat(cv.style.width) || cv.width, chh = parseFloat(cv.style.height) || cv.height;
  cv.width = Math.floor(cw * DPR); cv.height = Math.floor(chh * DPR);
  dark.width = Math.ceil(cv.width * LR); dark.height = Math.ceil(cv.height * LR);
}
{
  const _rs = resize;
  resize = function () { const r = _rs.apply(this, arguments); try { if (DYN.f < 1) dynApply(); } catch (e) { } return r; };
}
{
  const _tf = tzFrame;
  tzFrame = function (now) {
    const limBefore = TZG.lim;
    _tf.apply(this, arguments);
    const d = now - DYN.last; DYN.last = now;
    const cap = (GFX && GFX.fpsCap) | 0;
    // Bremse auf 60 nur, wenn wir nichts mehr herunterregeln können
    if (!cap && TZG.lim === 60 && !limBefore && dynNative() * DYN.f > 1.01 && DYN.f > DYN.min + 0.001) { TZG.lim = 0; DYN.n = 89; DYN.miss = 89; }
    if (cap || TZG.lim || document.hidden || state !== 'play' || !(d > 2 && d < 120) || TZG.vs >= 12.5) return;
    DYN.n++; if (d > TZG.vs * 1.5) DYN.miss++;
    if (DYN.n >= 90) {
      const rate = DYN.miss / DYN.n;
      if (rate > 0.08 && dynNative() * DYN.f > 1.01) { DYN.f = Math.max(DYN.min, DYN.f - 0.1); DYN.good = 0; dynApply(); }
      else if (rate < 0.015) { if (++DYN.good >= 8 && DYN.f < 1) { DYN.f = Math.min(1, DYN.f + 0.1); DYN.good = 0; dynApply(); } }
      else DYN.good = 0;
      DYN.n = 0; DYN.miss = 0;
    }
  };
}
