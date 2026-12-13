'use strict';
/* ===== 7.2 – Bosse & Minispiele in ihren Menüs leichter finden =====
   Oben im Bosse-Menü steht jetzt klar „Boss wählen“, der nicht gewählte Boss zeigt „antippen“. */
{
  const _sb = qmSelBar;
  qmSelBar = function () {
    let h = _sb.apply(this, arguments);
    const sel = qmSel();
    h = h.replace(/(<button class="btn [^"]*bsel" data-bsel="(max|magnus)">[\s\S]*?<small>)([^<]*)(<\/small>)/g, (m, a, id, txt, b) => a + txt + (id !== sel ? ' · <u>antippen</u>' : ' · {check} gewählt') + b);
    return `<div class="selHead">{skull} Boss wählen <span>(2 Bosse)</span></div>` + h;
  };
}
