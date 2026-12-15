'use strict';
/* ================= 7.8: Cloud-Spielstand =================
   Der Spielstand wird (wenn eingeschaltet) automatisch auf den Ranglisten-Server
   gesichert und kann auf jedem Gerät mit Name + PIN wieder geladen werden.
   Server-Teil: cloud.sql (tz_cloud_put / tz_cloud_get). */

const CL = { busy: false, last: 0 };

function clState() { if (!save.cloud || typeof save.cloud !== 'object') save.cloud = {}; return save.cloud; }
function clData(name) { rlMe(); const c = clState(); return JSON.stringify(Object.assign({}, save, { cloud: { on: true, name: name || c.name } })); }
function clInfo() { return { mine: save.mineLv || 1, gold: Math.floor(save.gold || 0), inv: (save.inv || []).length }; }
function clAgo(t) {
  if (!t) return 'noch nie';
  const m = Math.round((Date.now() - t) / 60000);
  return m < 1 ? 'gerade eben' : m < 60 ? `vor ${m} Min.` : m < 1440 ? `vor ${Math.round(m / 60)} Std.` : `vor ${Math.round(m / 1440)} Tagen`;
}
const CL_ERR = {
  net: 'Keine Verbindung zum Server.', nocfg: 'Server nicht erreichbar.', name_taken: 'Dieser Name ist schon vergeben.',
  bad_name: 'Name: 3 bis 20 Zeichen.', bad_pin: 'Falsche PIN (oder zu kurz: mind. 4 Zeichen).', not_found: 'Kein Cloud-Spielstand mit diesem Namen.',
  locked: 'Zu viele Fehlversuche. Bitte in 15 Minuten nochmal.', bad_secret: 'Dieser Cloud-Spielstand gehört zu einem anderen Gerät.',
  too_fast: 'Gerade erst gesichert.', bad_data: 'Spielstand ist ungültig.', server: 'Server-Fehler.',
  nosql: 'Die Cloud ist auf dem Server noch nicht eingerichtet.',
};
function clErr(r) { return CL_ERR[(r && r.err) || 'server'] || ('Fehler: ' + r.err); }

async function clCall(fn, body) {
  if (typeof rlFetchCfg === 'function' && !(await rlFetchCfg())) return { ok: false, err: 'nocfg' };
  try { return (await rlRpc(fn, body)) || { ok: false, err: 'server' }; }
  catch (e) { return { ok: false, err: e.http === 404 ? 'nosql' : e.http ? 'server' : 'net' }; }
}

/* Hochladen. name/pin nur beim Einrichten. */
async function clUpload(force, name, pin) {
  const c = clState();
  if (!c.on && !name) return { ok: false, err: 'off' };
  if (CL.busy) return { ok: true, skip: true };
  const data = clData(name);
  if (!force && c.sig === data.length + ':' + (save.gold | 0) + ':' + (save.inv || []).length && Date.now() - (c.at || 0) < 600000) return { ok: true, skip: true };
  CL.busy = true;
  try {
    const me = rlMe(), body = { p_id: me.id, p_secret: me.secret, p_data: data, p_info: clInfo() };
    if (name) { body.p_name = name; body.p_pin = pin; }
    const r = await clCall('tz_cloud_put', body);
    if (r.ok) { c.on = true; if (name) c.name = name; c.at = Date.now(); c.sig = data.length + ':' + (save.gold | 0) + ':' + (save.inv || []).length; persist(); }
    else if (r.err === 'too_fast') return { ok: true, skip: true };
    return r;
  } finally { CL.busy = false; }
}

/* Automatisch: alle 3 Minuten und wenn die App in den Hintergrund geht */
function clAuto() {
  const c = clState();
  if (!c.on || Date.now() - CL.last < 60000) return;
  CL.last = Date.now();
  clUpload(false).catch(() => {});
}
setInterval(() => { if (typeof state === 'undefined' || state !== 'play') clAuto(); }, 180000);
document.addEventListener('visibilitychange', () => { if (document.hidden) clAuto(); });
setTimeout(clAuto, 15000);

function clApply(json, name) {
  const obj = JSON.parse(json);
  if (!obj || typeof obj !== 'object' || !Array.isArray(obj.inv) || typeof obj.gold !== 'number') throw new Error('bad');
  localStorage.setItem(SAVE_KEY, JSON.stringify(obj)); save = loadSave(); ST(); questsFresh();
  const c = clState(); c.on = true; if (name) c.name = name; c.at = Date.now(); persist();
  hidePanel(); updateMenu(); setTab('home'); toastMenu('Spielstand aus der Cloud geladen!');
}

function clHtml() {
  const c = clState(), nm = c.name || (save.rl && save.rl.name) || '';
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const up = c.on
    ? `<div class="hint">{check} Cloud ist an als <b>${esc(c.name || '?')}</b>. Wird automatisch gesichert, zuletzt ${clAgo(c.at)}.</div>
       <div class="btnrow"><button class="btn blue" id="clNow">{up} Jetzt sichern</button><button class="btn" id="clEdit">Name/PIN ändern</button></div>`
    : `<div class="hint">Sichert deinen Spielstand automatisch online. Mit Name + PIN holst du ihn auf jedem Gerät zurück, auch nach dem Löschen der App.</div>`;
  const form = `<div id="clForm" style="${c.on ? 'display:none' : ''}">
       <div class="row"><span class="grow">Name</span><input id="clName" maxlength="20" autocomplete="off" spellcheck="false" value="${esc(nm)}"></div>
       <div class="row"><span class="grow">PIN (merken!)</span><input id="clPin" type="password" maxlength="32" autocomplete="off" placeholder="mind. 4 Zeichen"></div>
       <div class="btnrow"><button class="btn gold" id="clSet">{up} Cloud einschalten</button></div></div>`;
  return `<div class="sec">Cloud-Sicherung</div>${up}${form}
    <div class="sec">Aus der Cloud laden</div>
    <div class="row"><span class="grow">Name</span><input id="clGetName" maxlength="20" autocomplete="off" spellcheck="false"></div>
    <div class="row"><span class="grow">PIN</span><input id="clGetPin" type="password" maxlength="32" autocomplete="off"></div>
    <div class="btnrow"><button class="btn gold" id="clGet">{disk} Laden</button></div>
    <div id="clMsg" class="center small"></div>`;
}
function clBind() {
  const msg = t => { const m = $('clMsg'); if (m) m.innerHTML = t; };
  const ok = t => msg(`<span style="color:#9be070">${t}</span>`), bad = t => msg(`<span style="color:#ff6a5a">${t}</span>`);
  if ($('clEdit')) $('clEdit').onclick = () => { $('clForm').style.display = ''; };
  if ($('clNow')) $('clNow').onclick = async () => {
    msg('Sichere …'); const r = await clUpload(true);
    r.ok ? (r.skip ? ok('Gerade erst gesichert.') : ok('Gesichert!')) : bad(clErr(r));
  };
  $('clSet').onclick = async () => {
    const n = $('clName').value.trim(), p = $('clPin').value;
    if (n.length < 3) return bad(CL_ERR.bad_name);
    if (p.length < 4) return bad('PIN: mindestens 4 Zeichen.');
    msg('Richte Cloud ein …'); const r = await clUpload(true, n, p);
    if (r.ok) { openSaveIO(); setTimeout(() => { const m = $('clMsg'); if (m) m.innerHTML = '<span style="color:#9be070">Cloud ist an! Merk dir Name und PIN.</span>'; }, 50); }
    else bad(clErr(r));
  };
  $('clGet').onclick = async () => {
    const n = $('clGetName').value.trim(), p = $('clGetPin').value;
    if (!n || !p) return bad('Bitte Name und PIN eingeben.');
    msg('Lade …'); const r = await clCall('tz_cloud_get', { p_name: n, p_pin: p });
    if (!r.ok) return bad(clErr(r));
    const i = r.info || {}, when = r.at ? new Date(r.at).toLocaleString('de-DE') : '?';
    showPanel('{warn} Spielstand ersetzen?', `<div class="center">Der Spielstand auf diesem Gerät wird überschrieben.<br><br>Cloud-Spielstand vom <b>${when}</b><br>Minenstufe <b>${i.mine || '?'}</b>, <b>${fmt(i.gold || 0)}</b> {gold}, <b>${i.inv || '?'}</b> Waffen.</div>`, [
      { label: '{check} Ja, laden', cls: 'red', fn: () => { try { clApply(r.data, (r.info && r.info.name) || n); } catch (e) { toastMenu('Cloud-Spielstand ist beschädigt.'); } } },
      { label: 'Abbrechen', fn: openSaveIO },
    ]);
  };
}

/* In das Spielstand-Fenster einhängen */
const _clOpenSaveIO = openSaveIO;
openSaveIO = function () {
  _clOpenSaveIO.apply(this, arguments);
  const m = $('ioMsg');
  if (!m || $('clMsg')) return;
  m.insertAdjacentHTML('afterend', clHtml());
  clBind();
};
