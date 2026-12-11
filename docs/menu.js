/* ===== Tiefenzwerg – aufgeräumter Startbildschirm (v1.8) ===== */
let homeMode = save.homeMode === 'end' ? 'end' : 'ch';

function setHomeMode(m) {
  homeMode = m; save.homeMode = m; persist(); sfx('click'); updateMenu();
}
$('modeCh').onclick = () => setHomeMode('ch');
$('modeEnd').onclick = () => setHomeMode('end');

/* Kapitel-Punkte: Fortschritt auf einen Blick, antippbar */
function chPipsHtml() {
  let h = '';
  for (let i = 1; i <= CHAPTERS.length; i++) {
    const cls = save.cleared[i] ? 'done' : i <= save.unlocked ? 'open' : 'lock';
    h += `<i class="${cls}${i === selCh ? ' cur' : ''}" data-ch="${i}"></i>`;
  }
  return h;
}

const _m_updateMenu = updateMenu;
updateMenu = function () {
  _m_updateMenu();
  const end = homeMode === 'end', ok = endlessUnlocked(), best = ST().bestEndless;
  $('modeCh').classList.toggle('on', !end); $('modeEnd').classList.toggle('on', end);
  $('modeEnd').classList.toggle('locked', !ok);
  $('chapterSel').classList.toggle('hidden', end); $('endSel').classList.toggle('hidden', !end);
  const C = CHAPTERS[selCh - 1];
  $('chInfo').innerHTML = `${C.desc}<br><span class="boss">{skull} ${C.boss}</span>${save.cleared[selCh] ? ' · <span style="color:#9be070">{check} geschafft</span>' : ''}`;
  $('chPips').innerHTML = chPipsHtml();
  $('chPips').querySelectorAll('[data-ch]').forEach(el => el.onclick = () => { selCh = +el.dataset.ch; save.chapter = selCh; updateMenu(); });
  $('endInfo').innerHTML = ok
    ? `Endlose Tiefe – alle 5 Räume ein Boss, die Welt wechselt mit der Tiefe.<br><span class="boss">{trophy} Rekord: ${best ? 'Tiefe ' + best : 'noch keiner'}</span>`
    : `{lock} Schließe <b>Kapitel ${ENDLESS_REQ}</b> ab, um Yggdrasils Tiefe freizuschalten.<br><span class="small">Fortschritt: ${Math.min(ENDLESS_REQ, Object.keys(save.cleared).filter(k => save.cleared[k]).length)} / ${ENDLESS_REQ} Kapitel</span>`;
  const bp = $('btnPlay');
  if (end) { bp.disabled = !ok; bp.textContent = ok ? '{tree} In die Tiefe!' : '{lock} Gesperrt'; bp.classList.toggle('endPlay', true); }
  else bp.classList.remove('endPlay');
  questsBadge();
};
$('btnPlay').onclick = () => {
  if (homeMode === 'end') { if (endlessUnlocked()) startEndless(); return; }
  if (selCh <= save.unlocked) { persist(); startRun(selCh); }
};

/* Aufgaben-Knopf an der Seitenleiste (war vorher nicht verbunden) */
questsBadge = function () {
  const b = $('btnQuests'); if (!b) return;
  const D = questsFresh(), done = D.q.filter(q => q.have >= q.need).length, r = questsReady();
  b.innerHTML = `<span class="ri">{quest}</span><small>Aufgaben</small>${r ? `<i class="dot">${r}</i>` : `<i class="dot sm">${done}/${D.q.length}</i>`}`;
  b.classList.toggle('glow', r > 0);
};
$('btnQuests').onclick = () => { initAudio(); openQuests(); };
$('btnStats').onclick = () => { initAudio(); openStats(); };
$('btnSave').onclick = () => { initAudio(); openSaveIO(); };

updateMenu();
