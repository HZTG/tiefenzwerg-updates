/* ===== Tiefenzwerg 3.4 – Balance: späte Kapitel fordernder, Bosse zäher ===== */
{
  const hpOld = c => 1 + c * 0.7 + c * c * 0.012, hpNew = c => 1 + c * 0.78 + c * c * 0.025;
  const dmOld = c => 1 + c * 0.36 + c * c * 0.004, dmNew = c => 1 + c * 0.4 + c * c * 0.01;
  const _dm = diffMult;
  diffMult = function () {
    const m = _dm();
    if (run && !run.daily && !run.endless) { const c = run.ch - 1; m.hp *= hpNew(c) / hpOld(c); m.dmg *= dmNew(c) / dmOld(c); }
    return m;
  };
  const _se = spawnEnemy;
  spawnEnemy = function (type, x, y, spawnT) {
    const e = _se.apply(this, arguments);
    if (e && EN[type] && EN[type].boss && run && !run.daily) { e.hp *= 1.15; e.maxHp *= 1.15; }
    return e;
  };
}
