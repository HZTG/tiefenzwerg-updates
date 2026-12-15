'use strict';
/* ================= 7.9: Tausch Gold ↔ Juwelen (Wunschliste C4) =================
   Oben auf Gold oder Juwelen tippen. Juwelen sind mehr wert:
   1 Juwel kaufen kostet TX.buy Gold, 1 Juwel verkaufen bringt nur TX.sell Gold. */

const TX = { buy: 50, sell: 10 };

function txDo(dir, n) {
  n = Math.floor(n);
  if (!(n > 0)) return false;
  if (dir === 'buy') { if (save.gold < n * TX.buy) return false; save.gold -= n * TX.buy; save.gems += n; }
  else { if (save.gems < n) return false; save.gems -= n; save.gold += n * TX.sell; }
  persist(); updateMenu(); sfx('buy');
  return true;
}

function openTausch(dir) {
  dir = dir === 'sell' ? 'sell' : 'buy';
  const maxN = dir === 'buy' ? Math.floor(save.gold / TX.buy) : Math.floor(save.gems);
  const steps = [1, 10, 100, 1000].filter(n => n <= maxN);
  const row = n => {
    const pay = dir === 'buy' ? `${fmt(n * TX.buy)} {gold}` : `${fmt(n)} {gem}`;
    const get = dir === 'buy' ? `${fmt(n)} {gem}` : `${fmt(n * TX.sell)} {gold}`;
    return `<button class="btn ${dir === 'buy' ? 'blue' : 'gold'} txBtn" data-n="${n}">${pay} → ${get}</button>`;
  };
  const tabs = `<div class="btnrow txTabs">
      <button class="btn ${dir === 'buy' ? 'green' : ''}" id="txBuy">{gold} → {gem}</button>
      <button class="btn ${dir === 'sell' ? 'green' : ''}" id="txSell">{gem} → {gold}</button></div>`;
  const rate = dir === 'buy'
    ? `Kurs: <b>${TX.buy}</b> {gold} = <b>1</b> {gem}`
    : `Kurs: <b>1</b> {gem} = <b>${TX.sell}</b> {gold}`;
  const html = `${tabs}
    <div class="hint center">Du hast <b>${fmt(save.gold)}</b> {gold} und <b>${fmt(save.gems)}</b> {gem}<br>${rate}</div>
    <div class="txList">${steps.map(row).join('')}${maxN > 1 && !steps.includes(maxN) ? row(maxN).replace('txBtn"', 'txBtn txMax"') : ''}</div>
    ${maxN < 1 ? `<div class="center small" style="opacity:.75">${dir === 'buy' ? `Du brauchst mindestens ${TX.buy} Gold.` : 'Du hast keine Juwelen.'}</div>` : ''}
    <div class="center small" style="opacity:.6;margin-top:.4rem">Juwelen sind wertvoller: Zurücktauschen bringt weniger.</div>`;
  showPanel('{gem} Tauschen', html, [{ label: '{check} Fertig', cls: 'green', fn: hidePanel }]);
  $('txBuy').onclick = () => openTausch('buy');
  $('txSell').onclick = () => openTausch('sell');
  document.querySelectorAll('#panelBody .txBtn').forEach(b => {
    b.onclick = () => { if (txDo(dir, +b.dataset.n)) { openTausch(dir); toastMenu('Getauscht!'); } };
  });
}

/* Gold- und Juwelen-Anzeige oben antippbar machen */
(function () {
  const g = $('mGold') && $('mGold').closest('.chip'), j = $('mGems') && $('mGems').closest('.chip');
  if (g) { g.classList.add('txChip'); g.title = 'Tauschen'; g.onclick = () => { initAudio(); openTausch('buy'); }; }
  if (j) { j.classList.add('txChip'); j.title = 'Tauschen'; j.onclick = () => { initAudio(); openTausch('sell'); }; }
})();
