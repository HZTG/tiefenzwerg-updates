'use strict';
/* ===== Tiefenzwerg 7.6 – Wunschliste Paket A =====
   A1: Nach der Runen-/Fähigkeiten-Auswahl kurz unverwundbar (man stirbt nicht sofort mit wenig Leben)
   A3: Übrige Goldeicheln (mehr als gebraucht) werden einmalig zu Gold
   A7: Schmiede fällt auf: Knopf leuchtet mit „!“, sobald dort etwas geht */

/* ---------- A1: Schutz nach der Auswahl ---------- */
const WA = { shield: false, glow: 0 };
{
  const _lu = showLevelUp;
  showLevelUp = function () { WA.shield = true; return _lu.apply(this, arguments); };
  const _up = update;
  update = function (dt) {
    if (WA.shield && state === 'play' && p) {
      WA.shield = false; p.inv = Math.max(p.inv || 0, 1.6); WA.glow = 1.6;
      effects.push({ type: 'ring', x: p.x, y: p.y, r: 46, life: 0.4, max: 0.4, col: '150,220,255' });
    }
    if (WA.glow > 0) WA.glow = Math.max(0, WA.glow - dt);
    return _up.apply(this, arguments);
  };
  const _dp = drawPlayer;
  drawPlayer = function () {
    if (WA.glow > 0 && state === 'play' && p) { // schimmernde Blase, solange der Schutz hält
      const a = Math.min(1, WA.glow / 0.4);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 * a;
      ctx.drawImage(glowSpr('#8ad8ff'), p.x - 40, p.y - 52, 80, 80); ctx.restore();
    }
    return _dp.apply(this, arguments);
  };
}

/* ---------- A3: übrige Goldeicheln zu Gold ---------- */
try {
  if (typeof RAT_NEED !== 'undefined' && petOwned('ratatoskr') && (save.ratNuts || 0) > RAT_NEED) {
    const n = save.ratNuts - RAT_NEED, g = n * 600;
    save.ratNuts = RAT_NEED; save.gold += g; persist();
    setTimeout(() => toast(`🌰 ${n} übrige Goldeichel${n > 1 ? 'n' : ''} → {gold} ${fmt(g)} Gold`, '#ffd34d'), 1500);
  }
} catch (e) { /* ignore */ }

/* ---------- A7: Schmiede-Hinweis ---------- */
function forgeReady() {
  try {
    let n = 0;
    const mine = save.mineLv || 1;
    for (const [key, list] of [['weapon', WEAPONS], ['armor', ARMORS]]) {
      const next = list[(save.forge && save.forge[key]) + 1];
      if (next && !(next.mine && mine < next.mine) && save.gems >= next.cost) n++;
    }
    const sh = save.bshards || {};
    for (const k of BW_KEYS) { const B = BW[k]; if ((sh[k] || 0) >= bwNeed(B.ref) && canPay(bwCost(B)) && !save.inv.some(i => i.type === k)) n++; }
    return n;
  } catch (e) { return 0; }
}
{
  const _um = updateMenu;
  updateMenu = function () {
    const r = _um.apply(this, arguments);
    const b = $('btnForge'); if (!b) return r;
    const n = forgeReady(); let d = b.querySelector('.dot');
    if (n) { if (!d) { d = document.createElement('i'); d.className = 'dot'; b.appendChild(d); } d.textContent = '!'; } else if (d) d.remove();
    b.classList.toggle('glow', !!n);
    return r;
  };
  try { updateMenu(); } catch (e) { /* ignore */ }
}
