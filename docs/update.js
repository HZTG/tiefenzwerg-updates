/* ===== Tiefenzwerg v2.4 – Spiel-Update direkt in der App ===== */
/* Die Update-Quelle ist eine kleine JSON-Datei:
   { "versionCode": 16, "versionName": "2.5", "apk": "https://…/Tiefenzwerg.apk", "notes": ["…", "…"] } */
const UPDATE_URL = 'https://raw.githubusercontent.com/HZTG/tiefenzwerg-updates/main/update.json';
const Upd = { info: null, cur: null, busy: false, pct: 0, err: '', state: 'idle' };
let _updP;
/* Die App bindet @capacitor/core nicht ein – deshalb das native Plugin direkt über die Bridge ansprechen */
function updPlugin() {
  if (_updP) return _updP;
  const C = window.Capacitor; let P = null;
  try {
    if (C && typeof C.isNativePlatform === 'function' && C.isNativePlatform()) {
      if (typeof C.registerPlugin === 'function') P = C.registerPlugin('Updater');
      else if (typeof C.nativePromise === 'function') {
        const call = m => o => C.nativePromise('Updater', m, o || {});
        P = { getVersion: call('getVersion'), fetchText: call('fetchText'), canInstall: call('canInstall'), openInstallSettings: call('openInstallSettings'),
          download: call('download'), install: call('install'), openUrl: call('openUrl'),
          addListener: async (ev, cb) => C.addListener('Updater', ev, d => cb(d || {})) };
      }
    }
  } catch (e) { P = null; }
  _updP = P; return P;
}
const UPDATE_APK = 'https://raw.githubusercontent.com/HZTG/tiefenzwerg-updates/main/Tiefenzwerg.apk';
async function updBrowser() {
  const url = (Upd.info && Upd.info.apk) || UPDATE_APK, P = updPlugin();
  try { if (P && P.openUrl) { await P.openUrl({ url }); return; } } catch (e) { /* ältere App: unten weiter */ }
  location.href = url; // öffnet in der App den Browser
}
function updSource() { return (save.updateUrl || UPDATE_URL || '').trim(); }
async function updCurrent() {
  if (Upd.cur) return Upd.cur;
  const P = updPlugin(); if (!P) return null;
  try { Upd.cur = await P.getVersion(); } catch (e) { Upd.cur = null; }
  return Upd.cur;
}
async function updCheck(silent) {
  const P = updPlugin(), src = updSource();
  if (!P || !src) return null;
  Upd.state = 'checking'; Upd.err = ''; if (!silent) renderUpdPanel();
  try {
    const cur = await updCurrent(), r = await P.fetchText({ url: src }), info = JSON.parse(r.text);
    if (!info || !info.versionCode || !info.apk) throw new Error('Update-Datei ist ungültig');
    Upd.info = info; save.updChecked = Date.now(); persist();
    Upd.state = cur && info.versionCode > cur.versionCode ? 'available' : 'latest';
  } catch (e) { Upd.state = 'error'; Upd.err = (e && e.message) || String(e); }
  updBadge();
  if (!silent) renderUpdPanel();
  return Upd.state;
}
function updBadge() {
  const b = $('btnUpdate'); if (!b) return;
  const av = Upd.state === 'available';
  b.classList.toggle('glow', av);
  let d = b.querySelector('.dot'); if (av && !d) { d = document.createElement('i'); d.className = 'dot'; d.textContent = '!'; b.appendChild(d); } else if (!av && d) d.remove();
}
async function updStart() {
  const P = updPlugin(); if (!P || !Upd.info || Upd.busy) return;
  try {
    const c = await P.canInstall();
    if (!c.allowed) { Upd.state = 'permission'; renderUpdPanel(); return; }
    // Sicherung des Spielstands vor dem Update
    try { localStorage.setItem('tiefenzwerg_backup_vor_update', JSON.stringify(save)); } catch (e) { /* voll */ }
    persist();
    Upd.busy = true; Upd.pct = 0; Upd.state = 'download'; renderUpdPanel();
    const h = await P.addListener('progress', ev => { Upd.pct = ev.pct; const bar = $('updBar'); if (bar) { bar.style.width = Math.max(2, ev.pct) + '%'; $('updPct').textContent = ev.pct >= 0 ? ev.pct + ' %' : fmt(Math.round(ev.done / 1024)) + ' KB'; } });
    await P.download({ url: Upd.info.apk });
    h.remove(); Upd.busy = false; Upd.state = 'ready'; renderUpdPanel();
    await P.install();
  } catch (e) { Upd.busy = false; Upd.state = 'error'; Upd.err = (e && e.message) || String(e); renderUpdPanel(); }
}
function openUpdPanel() { Upd.open = true; renderUpdPanel(); const P = updPlugin(); if (P && updSource() && Upd.state !== 'download' && Upd.state !== 'available') updCheck(false); }
async function renderUpdPanel() {
  if (!Upd.open) return;
  const P = updPlugin(), cur = await updCurrent(), src = updSource(), I = Upd.info;
  const verLine = cur ? `Installiert: <b>Version ${cur.versionName}</b> <span class="small">(Build ${cur.versionCode})</span>` : 'Installiert: <b>Browser-Version</b>';
  let body = '';
  if (!P) body = `<div class="updState">{warn} Automatische Updates gehen nur in der Android-App.</div><div class="small center">Mit „Neueste Version laden“ bekommst du die aktuelle APK direkt.</div>`;
  else if (!src) body = `<div class="updState">{warn} Es ist noch keine Update-Quelle eingerichtet.</div>`;
  else switch (Upd.state) {
    case 'checking': body = `<div class="updState"><span class="updSpin"></span> Suche nach neuer Version …</div>`; break;
    case 'latest': body = `<div class="updState ok">{check} Du hast die neueste Version.</div>`; break;
    case 'error': body = `<div class="updState bad">{warn} ${Upd.err}</div><div class="small center">Falls es nicht klappt: „Im Browser laden“ lädt die neue Version direkt herunter – danach die Datei antippen und installieren.</div>`; break;
    case 'permission': body = `<div class="updState">{lock} Android fragt einmalig nach der Erlaubnis, Updates zu installieren.<br><span class="small">Tippe auf „Erlauben“, aktiviere den Schalter für Tiefenzwerg und komm zurück – dann noch einmal „Jetzt aktualisieren“.</span></div>`; break;
    case 'download': body = `<div class="updState">{up} Lade Version ${I.versionName} …</div><div class="updProg"><i id="updBar" style="width:${Math.max(2, Upd.pct)}%"></i><span id="updPct">${Upd.pct >= 0 ? Upd.pct + ' %' : ''}</span></div>`; break;
    case 'ready': body = `<div class="updState ok">{check} Heruntergeladen! Bestätige jetzt die Installation im Android-Fenster.</div><div class="small center">Kein Fenster erschienen? Tippe auf „Installation öffnen“ oder „Im Browser laden“.</div>`; break;
    case 'available': body = `<div class="updState new">{star} Neue Version <b>${I.versionName}</b> verfügbar!</div>`; break;
    default: body = '';
  }
  const notes = I && I.notes && I.notes.length && (Upd.state === 'available' || Upd.state === 'download' || Upd.state === 'permission')
    ? `<div class="sec">Neu in Version ${I.versionName}</div><ul class="updNotes">${I.notes.map(n => `<li>${n}</li>`).join('')}</ul>` : '';
  const html = `<div class="updHead">${UI.up ? '<span class="updIc">{up}</span>' : ''}<div>${verLine}</div></div>${body}${notes}
    <div class="hint small">Dein Spielstand bleibt beim Update erhalten. Zur Sicherheit wird vorher eine Kopie gespeichert.</div>
    ${P ? `<details class="updAdv"><summary>Update-Quelle</summary><input id="updUrl" placeholder="https://…/update.json" value="${(save.updateUrl || '').replace(/"/g, '&quot;')}"><div class="small">Leer lassen = Standardquelle${UPDATE_URL ? '' : ' (noch nicht festgelegt)'}.</div><button class="btn mini" id="updUrlSave">Speichern</button></details>` : ''}`;
  const btns = [];
  if (Upd.state === 'available') btns.push({ label: '{up} Jetzt aktualisieren', cls: 'green', fn: () => updStart() });
  if (Upd.state === 'permission') btns.push({ label: '{lock} Erlauben', cls: 'gold', fn: async () => { await P.openInstallSettings(); Upd.state = 'available'; renderUpdPanel(); } });
  if (Upd.state === 'ready') btns.push({ label: '{up} Installation öffnen', cls: 'green', fn: () => P.install() });
  if (!P) btns.push({ label: '{up} Neueste Version laden', cls: 'gold', fn: () => updBrowser() });
  if (P && (Upd.state === 'error' || Upd.state === 'ready')) btns.push({ label: '{up} Im Browser laden', cls: 'gold', fn: () => updBrowser() });
  if (P && src && !Upd.busy && Upd.state !== 'available' && Upd.state !== 'checking') btns.push({ label: '{recycle} Erneut suchen', cls: 'blue', fn: () => updCheck(false) });
  btns.push({ label: Upd.busy ? 'Im Hintergrund weiter' : '{check} Schließen', fn: () => { Upd.open = false; hidePanel(); } });
  showPanel('{up} Spiel-Update', html, btns);
  if ($('updUrlSave')) $('updUrlSave').onclick = () => { save.updateUrl = $('updUrl').value.trim(); persist(); Upd.state = 'idle'; Upd.info = null; updCheck(false); };
}
/* Knopf in der Leiste links */
(function () {
  const rail = document.querySelector('.rail'); if (!rail || $('btnUpdate')) return;
  rail.insertAdjacentHTML('beforeend', '<button id="btnUpdate" class="railBtn"><span class="ri">{up}</span><small>Update</small></button>');
  $('btnUpdate').onclick = () => { sfx('coin'); openUpdPanel(); };
})();
/* automatische Prüfung beim Start (höchstens alle 3 Stunden), Hinweis einmal pro neuer Version */
setTimeout(async () => {
  if (!updPlugin() || !updSource()) return;
  if (Date.now() - (save.updChecked || 0) < 3 * 3600e3 && !save.updPending) return;
  const st = await updCheck(true);
  if (st === 'available') {
    save.updPending = Upd.info.versionCode; persist();
    if (state === 'menu' && save.updSeen !== Upd.info.versionCode && $('panel').classList.contains('hidden')) { save.updSeen = Upd.info.versionCode; persist(); openUpdPanel(); }
  } else if (save.updPending) { save.updPending = 0; persist(); }
}, 2500);
