/* ===== Tiefenzwerg 7.1 – Truhen schnell hintereinander öffnen =====
   Im Truhen-Händler kommt bei normalen Funden kein großes Beute-Fenster mehr: die Beute erscheint als kleine Leiste
   oben, die von selbst verschwindet – man kann sofort die nächste Truhe kaufen (auch mehrmals schnell hintereinander).
   Legendäre und mythische Funde bekommen weiterhin den großen Auftritt. */
let q71T = 0;
function q71Here() { return typeof state !== 'undefined' && state === 'menu' && curTab === 'chests' && !document.querySelector('.peOv,.tr2Ov,.reelOv'); }
function q71Refresh() {
  const pb = $('pageBody'), y = pb ? pb.scrollTop : 0;
  updateMenu(); renderPage(); if (pb) pb.scrollTop = y;
}
function q71Show(title, loot) {
  let el = document.getElementById('q71');
  if (!el) {
    el = document.createElement('div'); el.id = 'q71'; document.body.appendChild(el);
    el.addEventListener('click', e => { if (e.target.closest('[data-eqw]')) return; el.classList.remove('on'); });
  }
  const best = typeof tr2Best === 'function' ? tr2Best(loot) : -1;
  el.className = 'q71 r' + Math.max(0, best);
  el.innerHTML = rich(`<div class="q71H"><b>${title}</b><span class="small">tippen zum Schließen</span></div><div class="q71G">${loot.map((l, i) => lootCard(l, i)).join('')}</div>`);
  try { paintCanvases(el); if (typeof ksPaint === 'function') ksPaint(el); if (typeof fixIcons === 'function') fixIcons(el); } catch (e) { }
  el.querySelectorAll('[data-eqw]').forEach(b => b.onclick = ev => {
    ev.stopPropagation(); save.equip = +b.dataset.eqw; persist(); if (p) recalc(); sfx('buy'); b.textContent = 'Ausgerüstet'; b.disabled = true; updateMenu();
  });
  void el.offsetWidth; el.classList.add('on');
  clearTimeout(q71T); q71T = setTimeout(() => el.classList.remove('on'), 2600 + loot.length * 350 + (best >= 2 ? 1200 : 0));
}
{
  const _oc = openChest;
  openChest = function (id, onClose, extraBtns) {
    const D = chestDef(id);
    if (onClose || extraBtns || D.reel || !q71Here()) return _oc.apply(this, arguments);
    const loot = rollChest(id); applyLoot(loot); persist();
    if (typeof tr2Best === 'function' && tr2Best(loot) >= 3) return showLootPanel(`{chest} ${D.name}`, [id], loot); // großer Fund: großer Auftritt
    sfx('chest'); q71Show(`{chest} ${D.name}`, loot); q71Refresh();
    const card = [...document.querySelectorAll('#pageBody [data-buy]')].find(b => +b.dataset.buy === id);
    const cc = card && card.closest('.chestCard'); if (cc) { cc.classList.remove('q71Pop'); void cc.offsetWidth; cc.classList.add('q71Pop'); }
  };
  // 5× kaufen: ohne große Massen-Animation, solange nichts Legendäres dabei ist
  const _sl = showLootPanel;
  showLootPanel = function (title, ids, loot, onClose, extraBtns) {
    if (ids.length > 1 && !onClose && !extraBtns && q71Here() && typeof tr2Best === 'function' && tr2Best(loot) < 3) {
      sfx('chest'); q71Show(title, loot); q71Refresh(); return;
    }
    return _sl.apply(this, arguments);
  };
}
