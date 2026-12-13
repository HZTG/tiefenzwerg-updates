'use strict';
/* =====================================================================
   Tiefenzwerg 7.1.1 – Kapitel 2 passt sich deiner Stärke an
   Gemessen mit einem Spielstand auf dem Niveau der Ranglisten-Spitze
   (Minenstufe 30, mythische Riesenbanane, bester Treffer ~400.000):
   Gegner in Level 21 hatten ~13.000 Leben, ein Treffer machte ~88.000 –
   alles fiel mit einem Schlag, Bosse in 3–7 s.
   Neu: Zu Laufbeginn wird geschätzt, wie hart du triffst und wie viel
   Leben du hast. Gegner in Kapitel 2 halten dann eine feste Zahl Treffer
   aus (steigend bis Level 40) und ihre Treffer kosten einen festen Anteil
   deines Lebens. Es wird nie leichter als vorher – schwächer ausgerüstete
   Spieler spielen Kapitel 2 wie bisher, starke bekommen Gegenwehr.
   ===================================================================== */
const K71B = {
  hits: k => 6.5 + k * 0.28,       // geschätzte Treffer, bis ein normaler Gegner fällt (k = 1 … 20 → Level 21 … 40)
  bite: k => 0.045 + k * 0.0022,  // Anteil deines Max-Lebens pro Gegnertreffer
  boss: k => 1.35 + k * 0.02,     // Boss zusätzlich zäher
  refHp: 80, refDmg: 40,          // typische Grundwerte eines Gegners (Leben, Schaden pro Treffer)
};
function k2bK() { return run && !run.endless && !run.daily && typeof K2_FIRST !== 'undefined' && run.ch >= K2_FIRST ? run.ch - (K2_FIRST - 1) : 0; }
function k71Power() {
  const b = baseStats(), critF = 1 + Math.min(1, b.crit || 0) * ((b.critMul || 2) - 1);
  const hit = b.atk * critF, hp = b.hp;
  return { hit: Number.isFinite(hit) ? hit : 0, hp: Number.isFinite(hp) ? hp : 0 };
}
{
  const _sr = startRun;
  startRun = function () {
    const r = _sr.apply(this, arguments);
    try { if (run) run.k71 = k71Power(); } catch (err) { if (run) run.k71 = null; }
    return r;
  };
  const _dm = diffMult;
  diffMult = function () {
    const m = _dm.apply(this, arguments), k = k2bK();
    if (!k || !run.k71) return m;
    const P = run.k71;
    const fh = Math.max(1, K71B.hits(k) * P.hit / (m.hp * K71B.refHp));
    const fd = Math.max(1, K71B.bite(k) * P.hp / (m.dmg * K71B.refDmg));
    return Object.assign({}, m, { hp: m.hp * (Number.isFinite(fh) ? fh : 1), dmg: m.dmg * (Number.isFinite(fd) ? fd : 1) });
  };
  const _sl = spawnLord;
  spawnLord = function () {
    const e = _sl.apply(this, arguments), k = k2bK();
    if (e && k) { e.maxHp *= K71B.boss(k); e.hp = e.maxHp; }
    return e;
  };
}
