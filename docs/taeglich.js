'use strict';
/* ===== Tiefenzwerg 3.9 – bessere tägliche Belohnungen =====
   · Kalender-Werte etwa verdreifacht, Truhen großzügiger
   · Serie: jeder Tag in Folge +5 % auf alle Währungen (bis +50 %), ein verpasster Tag setzt nur die Serie zurück
   · Jede neue Kalender-Runde +10 % (bis +50 %)
   · Jeden Tag zusätzlich ein Bonus-Wurf */
LOGIN_DAYS.splice(0, LOGIN_DAYS.length,
  ['gold', 800], ['gems', 40], ['parts', 40], ['runes', 6], ['chest', 8],
  ['gold', 1200], ['slotCoins', 2], ['gems', 60], ['parts', 60], ['chest', 8],
  ['gold', 1600], ['runes', 8], ['gems', 80], ['slotCoins', 3], ['chest', 9],
  ['gold', 2000], ['parts', 80], ['gems', 100], ['runes', 10], ['chest', 8],
  ['slotCoins', 3], ['gold', 2500], ['gems', 120], ['parts', 100], ['chest', 8],
  ['runes', 12], ['gems', 150], ['slotCoins', 5], ['gold', 3000], ['chest', 10],
);
Object.assign(LOGIN_CHESTS[8], { rolls: 5, minRar: 2, luck: 0.4, gems: 60, coins: 1 });
Object.assign(LOGIN_CHESTS[9], { rolls: 6, luck: 0.55, gems: 200, coins: 3 });
Object.assign(LOGIN_CHESTS[10], { rolls: 7, luck: 1, gems: 500, coins: 6 });

function tgYesterday() { const d = new Date(); d.setDate(d.getDate() - 1); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
/* Serie, die beim nächsten Abholen gilt */
function tgStreak() {
  const L = loginState(); if (!loginReady()) return L.streak || 1;
  return L.last === tgYesterday() ? Math.min(99, (L.streak || 1) + 1) : 1;
}
function tgMul() {
  const L = loginState();
  return 1 + Math.min(10, tgStreak() - 1) * 0.05 + Math.min(5, (L.cycle || 1) - 1) * 0.1;
}
{
  const _la = loginAmount;
  loginAmount = function (k, n) { const b = _la(k, n); return k === 'slotCoins' ? Math.max(b, Math.floor(b * tgMul())) : Math.round(b * tgMul()); };
}
/* Bonus-Wurf */
function tgBonus() {
  const r = Math.random(), ch = Math.max(1, save.unlocked || 1);
  if (r < 0.08) return { k: 'slotCoins', n: 2 };
  if (r < 0.3) return { k: 'slotCoins', n: 1 };
  if (r < 0.55) return { k: 'runes', n: 3 + Math.floor(ch / 3) };
  if (r < 0.8) return { k: 'parts', n: 25 + ch * 3 };
  return { k: 'gems', n: 25 + ch * 2 };
}
{
  const _cl = claimLogin;
  claimLogin = function () {
    const L = loginState(); if (!loginReady()) return;
    const st = tgStreak(), b = tgBonus();
    b.n = b.k === 'slotCoins' ? b.n : Math.round(b.n * tgMul());
    L.streak = st; L.best = Math.max(L.best || 0, st);
    _cl();
    applyLoot([b]); persist(); updateMenu();
    const nm = b.k === 'slotCoins' && b.n === 1 ? 'Glücksmünze' : CUR[b.k].name;
    setTimeout(() => toast(`{gift} Bonus-Wurf: +${fmt(b.n)} ${CUR[b.k].ic} ${nm}${st > 1 ? ` · {fire} ${st} Tage in Folge` : ''}`, '#ffcf6b'), 400);
  };
}
/* Anzeige: Serie & Bonus im Kalender */
{
  const _ol = openLogin;
  openLogin = function () {
    _ol();
    try {
      const L = loginState(), st = tgStreak(), pct = Math.round((tgMul() - 1) * 100), ready = loginReady();
      const info = $('panelBody').querySelector('.lgInfo'); if (!info) return;
      const flames = Math.min(10, st);
      const bar = Array.from({ length: 10 }, (_, i) => `<i class="${i < flames ? 'on' : ''}"></i>`).join('');
      info.insertAdjacentHTML('afterend', rich(`<div class="tgStreak${st > 1 ? ' hot' : ''}">
        <div class="tgTop"><b>{fire} Serie: ${st} ${st === 1 ? 'Tag' : 'Tage'}</b><span>Bonus <b>+${pct} %</b> auf alles</span></div>
        <div class="tgBar">${bar}</div>
        <div class="small">${ready ? 'Heute abholen' : 'Abgeholt'} · jeder Tag in Folge +5 % (max. +50 %)${(L.cycle || 1) > 1 ? ` · Runde ${L.cycle}: +${Math.min(5, L.cycle - 1) * 10} %` : ''} · dazu jeden Tag ein Bonus-Wurf {gift}</div>
      </div>`));
      const note = $('panelBody').querySelector('.lnote');
      if (note) note.innerHTML = 'Ein verpasster Tag setzt den Kalender nicht zurück – nur die Serie beginnt neu. Alle 5 Tage gibt es eine Ahnenkiste, an Tag 15 die <b style="color:#c8d8ff">Mondtruhe</b> und an Tag 30 die <b style="color:#ffe07a">Ahnenthron-Truhe</b> – beide mit exklusiven Outfits.';
    } catch (e) { }
  };
}
