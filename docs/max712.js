'use strict';
/* ===== 7.1.2 – Max (Boss-Tab): Absicherung wie bei Magnus =====
   - kein Riesentreffer räumt Max auf einen Schlag ab: höchstens 4,5 % seines Lebens pro Treffer
   - kaputte Werte (NaN/unendlich) beim Schaden oder bei Max' Leben werden abgefangen */
{
  const _bs = bxStart;
  bxStart = function () {
    const r = _bs.apply(this, arguments);
    try {
      if (bxPending) {
        if (!Number.isFinite(bxPending.hp) || bxPending.hp <= 0) bxPending.hp = 1500 * (1 + ((bxPending.lvl || 1) - 1) * 0.06);
        if (!Number.isFinite(bxPending.dmg) || bxPending.dmg <= 0) bxPending.dmg = 400;
      }
    } catch (e) { }
    return r;
  };
  const _dm = damageEnemy;
  damageEnemy = function (e, d, crit, silent) {
    if (e && (e.type === 'bmax' || e.type === 'bmanu') && typeof bxB === 'function' && bxB()) {
      if (!Number.isFinite(d) || d <= 0) return;
      if (e.type === 'bmax') d = Math.min(d, e.maxHp * 0.045);
    }
    return _dm.call(this, e, d, crit, silent);
  };
}
