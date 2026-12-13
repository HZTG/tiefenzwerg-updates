'use strict';
/* ===== 7.1.2 – Neuer Kosmetik-Platz „Rüstung“: Papier-Rüstung auch über Svea & Atze tragen ===== */
if (!KS_SLOTS.some(s => s[0] === 'body')) KS_SLOTS.splice(3, 0, ['body', 'Rüstung', '{shield}']);
KS_SLOT.papierruestung = 'body';
{
  const _s = ksS;
  ksS = function () { const s = _s.apply(this, arguments); if (s.body === undefined) s.body = null; if (s.body && (!ksItem(s.body) || !save.cosm.includes(s.body))) s.body = null; return s; };
}
ksS();
/* Papier-Rüstung an Svea anpassen: Bandana & Hörner sitzen tiefer (kleinerer Kopf), Schärpe schmaler (schlanker Körper) */
let KS712_O = null;
{
  const _dd = drawDwarf;
  drawDwarf = function (g, x, y, face, sc, o) { const was = KS712_O; KS712_O = o; try { return _dd.apply(this, arguments); } finally { KS712_O = was; } };
  const PR = COSM.papierruestung;
  if (PR) {
    const sv = () => typeof svActive === 'function' && svActive(KS712_O), tt = () => typeof ttActive === 'function' && ttActive(KS712_O);
    const _f = PR.front, _b = PR.back;
    PR.front = function (g, t) {
      const S = sv(), T = tt(); if (!S && !T) return _f.call(this, g, t);
      const dy = S ? 4.2 : 3, sx = S ? 0.78 : 0.95;
      g.save(); g.beginPath(); g.rect(-60, -20, 120, 80); g.clip(); g.scale(sx, 1); _f.call(this, g, t); g.restore();
      g.save(); g.beginPath(); g.rect(-60, -70, 120, 50); g.clip(); g.translate(0, dy); _f.call(this, g, t); g.restore();
    };
    PR.back = function (g, t) { const S = sv(), T = tt(); if (!S && !T) return _b.call(this, g, t); g.save(); g.translate(0, S ? 3.5 : 2.5); _b.call(this, g, t); g.restore(); };
  }
}
