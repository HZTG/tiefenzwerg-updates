/* ===== Tiefenzwerg 6.0 – langsamere Progression =====
   Simulation (Bot, 22 Läufe): ab Kapitel ~8 wuchs die Meta-Stärke schneller als die Kapitel –
   erlittener Schaden pro Kapitel fiel von ~30× auf ~8× Leben. Deshalb:
   · späte Kapitel ziehen bei Schaden & Leben stärker an
   · weniger Gold (Siegbonus, Münzen), Talente/Waffenstufen teurer, Minenstufen langsamer */
{
  const _dm = diffMult;
  diffMult = function () {
    const m = _dm();
    if (run && !run.daily && !run.endless) { const c = Math.max(0, run.ch - 3); m.hp *= 1 + c * 0.035; m.dmg *= 1 + c * 0.065 + (run.ch >= 10 ? 0.2 : 0); }
    return m;
  };
  const _bs = baseStats;
  baseStats = function () { const b = _bs.apply(this, arguments); if (b && typeof b.gold === 'number') b.gold *= 0.85; return b; };
  const _wc = wUpCost;
  wUpCost = function (it) { const c = _wc(it); return { gold: Math.round(c.gold * 1.3), parts: Math.ceil(c.parts * 1.25), runes: c.runes }; };
  const _mx = addMineXp;
  addMineXp = function (v) { return _mx(Math.round(v * 0.8)); };
  const _er = endRun;
  endRun = function (win) {
    const ch = run && run.ch, cut = win && run && !run.endless && !run.daily ? Math.round(100 * ch) : 0; // Siegbonus 250 → 150 pro Kapitel
    const r = _er.apply(this, arguments);
    if (cut) { save.gold = Math.max(0, save.gold - cut); if (lastReward) lastReward.gold = Math.max(0, lastReward.gold - cut); persist(); }
    return r;
  };
}
