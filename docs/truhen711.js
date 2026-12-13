'use strict';
/* ===== Tiefenzwerg 7.1.1 – Truhen ohne Warterei =====
   1) Viele Legendäre auf einmal: nur noch EINE Enthüllung (der beste Fund), der Rest steht als „+N weitere“ dabei.
   2) Massenöffnung ohne Truhen-Wand und ohne Zusammenfassungs-Fenster: kurze Beute-Leiste oben, die von selbst verschwindet.
   3) Auch eine einzelne Truhe mit legendärem Fund öffnet sich ohne großes Beute-Fenster – nur die Enthüllung. */
{
  const _cel = celebrate;
  celebrate = function (entry) {
    if (entry && entry.kind === 'weapon') { // in die wartende Waffen-Enthüllung einsortieren statt eine neue anzuhängen
      const w = BLESS_Q.find(e => e.kind === 'weapon');
      if (w) {
        if (entry.rar > w.rar || (entry.rar === w.rar && (entry.item.lv | 0) > (w.item.lv | 0))) { entry.more = (w.more || 0) + 1; Object.assign(w, entry); }
        else w.more = (w.more || 0) + 1;
        return;
      }
    }
    return _cel.apply(this, arguments);
  };
}
function t711Sum(loot) { // kompakte Beute: Währungen, Kosmetik, Outfits, nur die besten Waffen + Zähler
  const ws = loot.filter(l => l.k === 'weapon').sort((a, b) => b.item.rar - a.item.rar || b.item.lv - a.item.lv);
  const rest = loot.filter(l => l.k !== 'weapon');
  const top = ws.filter(l => l.item.rar >= 2).slice(0, 6), shown = top.length ? top : ws.slice(0, 2);
  const cnt = [0, 0, 0, 0, 0]; ws.forEach(l => cnt[l.item.rar]++);
  return { cards: rest.concat(shown), cnt, nW: ws.length, hidden: ws.length - shown.length };
}
function t711Show(title, loot, n) {
  const S = t711Sum(loot);
  q71Show(title, S.cards);
  const el = document.getElementById('q71'); if (!el) return;
  const pills = S.cnt.map((c, r) => c ? `<span class="pill" style="border-color:${RARITY[r].col};color:${RARITY[r].col}">${c}× ${RARITY[r].name}</span>` : '').join('');
  const hd = el.querySelector('.q71H b'); if (hd && n > 1) hd.insertAdjacentHTML('beforeend', ` <span class="small">· ${S.nW} Waffen</span>`);
  if (pills) el.querySelector('.q71G').insertAdjacentHTML('afterend', `<div class="tr2Cnt q71Cnt">${pills}</div>`);
}
{
  // Massenöffnung (5×/10×, „Alle öffnen“ nach dem Lauf): sofort fertig
  tr2Mass = function (title, ids, loot, onClose) {
    hidePanel();
    const per = TR2.buf.slice(-ids.length); let pity = false; for (const l of per) if (l && l.pity) pity = true;
    sfx('chest');
    t711Show(title + (pity ? ' <span class="small" style="color:#ffd34d">Garantie!</span>' : ''), loot, ids.length);
    updateMenu(); if (onClose) onClose(); else if (typeof q71Refresh === 'function') q71Refresh(); else renderPage();
  };
  // Einzeltruhe im Händler: auch bei Legendär kein Beute-Fenster mehr (die Enthüllung kommt über die Fund-Warteschlange)
  const _oc = openChest;
  openChest = function (id, onClose, extraBtns) {
    const D = chestDef(id);
    if (onClose || extraBtns || D.reel || typeof q71Here !== 'function' || !q71Here()) return _oc.apply(this, arguments);
    const loot = rollChest(id); applyLoot(loot); persist();
    sfx('chest'); t711Show(`{chest} ${D.name}`, loot, 1); q71Refresh();
    const card = [...document.querySelectorAll('#pageBody [data-buy]')].find(b => +b.dataset.buy === id);
    const cc = card && card.closest('.chestCard'); if (cc) { cc.classList.remove('q71Pop'); void cc.offsetWidth; cc.classList.add('q71Pop'); }
  };
  const _sl = showLootPanel;
  showLootPanel = function (title, ids, loot, onClose, extraBtns) {
    if (ids.length > 1) return tr2Mass(title, ids, loot, onClose); // nie mehr das große Sammelfenster
    return _sl.apply(this, arguments);
  };
}
