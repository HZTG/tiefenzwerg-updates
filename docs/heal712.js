'use strict';
/* ===== 7.1.2 – Heilung beim Besiegen von Gegnern begrenzt =====
   Eirs Heilkunst, Blutdurst & Co. heilen pro Kill – wer im Sekundentakt alles umhaut, war dadurch fast unsterblich.
   Jetzt gibt es einen Heil-Vorrat: höchstens ~6 % Leben auf einmal, er füllt sich mit 2,5 % Leben pro Sekunde wieder auf.
   Große Heilungen (Heiltrank-Fähigkeit, Quellen, Wiederbelebung) sind davon nicht betroffen. */
const HL712 = { cap: 0.06, rate: 0.025 };
let hl712Tok = HL712.cap;
{
  const _ke = killEnemy;
  killEnemy = function () {
    const h0 = p ? p.hp : 0, m0 = p ? p.maxHp : 0;
    const r = _ke.apply(this, arguments);
    if (p && p.hp > h0 && p.maxHp === m0 && state === 'play') {
      const gain = p.hp - h0, allow = hl712Tok * p.maxHp;
      if (gain > allow) { p.hp = h0 + allow; hl712Tok = 0; } else hl712Tok -= gain / p.maxHp;
    }
    return r;
  };
  const _u = update;
  update = function (dt) { const r = _u.apply(this, arguments); if (state === 'play') hl712Tok = Math.min(HL712.cap, hl712Tok + HL712.rate * (dt || 0)); return r; };
  const _sr = startRun;
  startRun = function () { hl712Tok = HL712.cap; return _sr.apply(this, arguments); };
}
