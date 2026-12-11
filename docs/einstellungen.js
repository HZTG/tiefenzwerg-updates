'use strict';
/* ================= v2.6: Einstellungen-Menü (Ton, Grafik, Spielstand, Update) + verstecktes Entwickler-Menü ================= */
UI.cog = g => {
  g.beginPath();
  for (let i = 0; i < 16; i++) { const a = i * TAU / 16, r = i % 2 ? 11.5 : 16; g.lineTo(Math.cos(a - 0.12) * r, Math.sin(a - 0.12) * r); g.lineTo(Math.cos(a + 0.12) * r, Math.sin(a + 0.12) * r); }
  g.closePath(); g.lineWidth = 2.2; fs(g, lgrad(g, '#f0d8a0', '#a0702a'), OL);
  g.beginPath(); g.arc(0, 0, 6, 0, TAU); fs(g, '#3a2410', OL);
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, 9, -2.4, -1.2); g.stroke();
};

/* Leiste links: nur noch Login, Aufgaben, Statistik */
['btnSave', 'btnUpdate'].forEach(id => { const b = $(id); if (b) b.style.display = 'none'; });

/* Oben rechts: Ton bleibt, Zahnrad öffnet die Einstellungen, Cheat-Knopf verschwindet */
const topGfx = $('btnGfx'), topCheat = $('btnCheat');
if (topGfx) { topGfx.innerHTML = '{cog}'; topGfx.title = 'Einstellungen'; topGfx.onclick = () => { initAudio(); sfx('coin'); openSettings(); }; }
function cheatsUnlocked() { return !!save.devUnlocked; }
function applyCheatVis() {
  if (topCheat) topCheat.style.display = 'none';
  const h = $('btnCheatHud'); if (h) h.style.display = cheatsUnlocked() ? '' : 'none';
}
applyCheatVis();

function appVersionTxt() {
  const c = typeof Upd !== 'undefined' && Upd.cur;
  return c ? `Version ${c.versionName} · Build ${c.versionCode}` : 'Browser-Version';
}
let devTaps = 0, devTapT = 0;
function openSettings() {
  if (typeof updCurrent === 'function') updCurrent().then(() => { const v = $('setVer'); if (v) v.textContent = appVersionTxt(); });
  const upAv = typeof Upd !== 'undefined' && Upd.state === 'available';
  const tile = (id, ic, title, sub, extra = '') => `<button class="setTile" id="${id}"><span class="stIc">${ic}</span><span class="stT"><b>${title}</b><small>${sub}</small></span>${extra}</button>`;
  const html = `<div class="setGrid">
      ${tile('setSound', save.sound ? '{sound}' : '{mute}', 'Ton', save.sound ? 'An – tippen zum Ausschalten' : 'Aus – tippen zum Einschalten', `<i class="stSw${save.sound ? ' on' : ''}"></i>`)}
      ${tile('setGfx', '{gfx}', 'Grafik & Barrierefreiheit', 'Qualität, Effekte, Farbenblind-Modus')}
      ${tile('setSave', '{disk}', 'Spielstand', 'Sichern, übertragen oder laden')}
      ${tile('setUpd', '{up}', 'Spiel-Update', upAv ? '<span style="color:#9be070">Neue Version verfügbar!</span>' : 'Nach neuer Version suchen', upAv ? '<i class="dot">!</i>' : '')}
      ${cheatsUnlocked() ? tile('setDev', '{cheat}', 'Entwickler-Menü', 'Werte ändern und testen') : ''}
    </div>
    <div class="setFoot"><span id="setVer" class="setVer">${appVersionTxt()}</span><span class="small">Tiefenzwerg · Die Minen von Grauhall</span></div>`;
  showPanel('Einstellungen', html, [{ label: '{check} Fertig', cls: 'green', fn: hidePanel }]);
  $('panel').querySelector('.box').className = 'box setBox';
  $('setSound').onclick = () => { save.sound = !save.sound; persist(); initAudio(); sfx('coin'); updateMenu(); openSettings(); };
  $('setGfx').onclick = () => openGfx(openSettings);
  $('setSave').onclick = () => openSaveIO();
  $('setUpd').onclick = () => openUpdPanel();
  if ($('setDev')) $('setDev').onclick = () => { hidePanel(); openCheat(); };
  // verstecktes Entwickler-Menü: 7× schnell auf die Versionsnummer tippen
  $('setVer').onclick = () => {
    const now = performance.now(); devTaps = now - devTapT < 700 ? devTaps + 1 : 1; devTapT = now;
    if (devTaps >= 7) { devTaps = 0; save.devUnlocked = !save.devUnlocked; persist(); applyCheatVis(); toastMenu(save.devUnlocked ? 'Entwickler-Menü freigeschaltet' : 'Entwickler-Menü versteckt'); openSettings(); }
  };
}
/* Update-Hinweis wandert ans Zahnrad */
if (typeof updBadge === 'function') {
  const _st_updBadge = updBadge;
  updBadge = function () {
    _st_updBadge();
    if (!topGfx) return;
    const av = Upd.state === 'available'; let d = topGfx.querySelector('.dot');
    if (av && !d) { d = document.createElement('i'); d.className = 'dot'; d.textContent = '!'; topGfx.appendChild(d); } else if (!av && d) d.remove();
  };
}
/* Pause-Menü: Cheat nur wenn freigeschaltet (Knopf im Spiel ist sonst unsichtbar) */
const _st_openCheat = openCheat;
openCheat = function () { if (!cheatsUnlocked()) return; _st_openCheat(); };
