'use strict';
/* ===== Tiefenzwerg 7.1.1 – Boss-Kämpfe (Boss-Tab) gefährlicher für starke Zwerge =====
   Max und Magnus trafen jeden mit ~5 % vom Leben pro Treffer – für sehr starke Spielstände (wie kuku) ein Spaziergang.
   Jetzt wächst ihr Schaden mit deiner Stärke (Angriff × Leben) und mit jedem Sieg über den Boss.
   Für normale Spielstände bleibt alles wie es war (Faktor nie unter 1).
   Neue Bosse: einfach in BOSS711 eintragen ({ on: () => run.xyz, lvl: () => xyzLevel() }) oder run.bossTab = true setzen. */
const QM711 = { ref: 2.5e6, slope: 0.95, max: 3.4, perLvl: 0.04 };
const BOSS711 = [
  { on: () => typeof qmB === 'function' && qmB(), lvl: () => typeof qmLevel === 'function' ? qmLevel() : 1 },  // Magnus
  { on: () => typeof bxB === 'function' && bxB(), lvl: () => typeof bxLevel === 'function' ? bxLevel() : 1 },  // Max (+ Manu)
];
function boss711Cur() { if (!run) return null; if (run.bossTab) return { lvl: () => run.bossTab.lvl || 1 }; for (const B of BOSS711) { try { if (B.on()) return B; } catch (e) { } } return null; }
function boss711Mul(B) {
  if (run.boss711) return run.boss711;
  let m = 1; try { const b = baseStats(), P = (b.atk || 0) * (b.hp || 0); if (Number.isFinite(P) && P > QM711.ref) m = Math.min(QM711.max, 1 + Math.log10(P / QM711.ref) * QM711.slope); } catch (e) { }
  let L = 1; try { L = B.lvl() || 1; } catch (e) { } m *= 1 + Math.max(0, L - 1) * QM711.perLvl;
  return (run.boss711 = m);
}
{
  const _hp = hurtPlayer;
  hurtPlayer = function (d) {
    if (typeof d === 'number' && d > 0 && run) { const B = boss711Cur(); if (B) d *= boss711Mul(B); }
    return _hp.call(this, d);
  };
}
