'use strict';
/* =====================================================================
   Tiefenzwerg 7.1.2 – Ausgeglichener für starke Zwerge
   Gemessen (Ranglisten-Spitze, Treffer ~65.000, 23.000 Leben):
   In Kapitel 1 und in Yggdrasils Tiefe fiel jeder Gegner von einem Bruchteil
   eines Treffers, Treffer kosteten kaum 1 % Leben. Jetzt gibt es dort – wie in
   Kapitel 2 seit 7.1.1 – eine Untergrenze, abhängig von deiner Stärke:
     Kapitel 1, Level L:   mind. 0,2·L Treffer pro Gegner, Treffer mind. 0,5·L % Leben
     Tiefe, Raum r:        mind. 1+0,06·r Treffer, Treffer mind. 2+0,12·r % Leben
     Tagesboss, Runde r:   mind. 2,2+0,5·r Treffer, Treffer mind. 12+2·r % Leben
   Es wird nie leichter als vorher. Normale Spielstände merken davon kaum etwas.
   Dazu: Aliens im Pyramidenschiff zäher, härter und schneller.
   ===================================================================== */
const B712 = {
  ch1: L => ({ hits: L * 0.2, bite: L * 0.005 }),
  daily: r => ({ hits: 2.2 + r * 0.5, bite: 0.12 + r * 0.02 }),
  end: r => ({ hits: Math.min(14, 1 + r * 0.06), bite: Math.min(0.22, 0.02 + r * 0.0012) }),
  refHp: 80, refDmg: 40,
};
function b712Target() {
  if (!run || run.bossTab) return null;
  if (run.daily) return B712.daily(run.room || 1);
  if (run.endless) return B712.end(run.room || 1);
  if (typeof K2_FIRST !== 'undefined' && run.ch >= K2_FIRST) return null; // Kapitel 2: balance71.js
  return B712.ch1(run.ch || 1);
}
{
  const _dm = diffMult;
  diffMult = function () {
    const m = _dm.apply(this, arguments);
    try {
      const T = b712Target(), P = run && run.k71;
      if (!T || !P || !P.hit || !P.hp) return m;
      const fh = Math.max(1, T.hits * P.hit / (m.hp * B712.refHp));
      const fd = Math.max(1, T.bite * P.hp / (m.dmg * B712.refDmg));
      return Object.assign({}, m, { hp: m.hp * (Number.isFinite(fh) ? fh : 1), dmg: m.dmg * (Number.isFinite(fd) ? fd : 1) });
    } catch (err) { return m; }
  };
}
/* ---------- Aliens stärker ---------- */
const ALN712 = { hp: 1.7, dmg: 1.35, speed: 1.15, boss: 1.6 };
{
  const _as = alnSpawn;
  alnSpawn = function (type) {
    const e = _as.apply(this, arguments);
    if (e) {
      const bs = type === 'sternpharao' ? ALN712.boss : 1;
      e.maxHp *= ALN712.hp * bs; e.hp = e.maxHp; e.dmg *= ALN712.dmg; e.speed *= ALN712.speed;
      if (type !== 'sternpharao' && Math.random() < 0.22 && typeof makeElite === 'function') makeElite(e);
    }
    return e;
  };
}
// eine Welle mehr vor dem Sternpharao
ALN_WAVES.splice(2, 0, ['sonde', 'grauling', 'sonde', 'grauling', 'sonde', 'grauling']);
