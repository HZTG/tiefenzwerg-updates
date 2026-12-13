/* =====================================================================
   Tiefenzwerg v2.9 – Online-Rangliste (Supabase)
   Die Zugangsdaten sind öffentlich (nur Lesen + Eintragen über geprüfte
   Server-Funktionen). Sie kommen eingebaut oder aus update.json.
   ===================================================================== */
const RL_URL = 'https://ngckdsquvvgsmhkbjbnc.supabase.co', RL_KEY = 'sb_publishable_qwPMgxDQKPhMq2AYzGEilg_CecuSXSp';

UI.edit = g => {
  g.save(); g.rotate(0.75); rr(g, -4, -15, 8, 24, 2); g.lineWidth = 2.2; fs(g, '#ffcf3a', OL);
  g.beginPath(); g.moveTo(-4, 9); g.lineTo(0, 16); g.lineTo(4, 9); g.closePath(); fs(g, '#f4d8a8', OL);
  g.fillStyle = OL; g.beginPath(); g.moveTo(-1.4, 13.5); g.lineTo(0, 16); g.lineTo(1.4, 13.5); g.fill();
  rr(g, -4, -15, 8, 5, 2); fs(g, '#e8786a', OL); g.restore();
};
const RL_CATS = [
  { id: 'kapitel', ic: '{map}', name: 'Fortschritt', head: 'Level geschafft', val: v => `Level ${v}`, sub: e => `Minenstufe ${e.v2}` },
  { id: 'gold', ic: '{gold}', name: 'Gold', head: 'Gold verdient', val: v => fmt(v), sub: () => 'Gold verdient' },
  { id: 'kills', ic: '{sword}', name: 'Kills', head: 'Besiegte Gegner', val: v => fmt(v), sub: () => 'Gegner besiegt' },
  { id: 'bosse', ic: '{crown}', name: 'Bosse', head: 'Besiegte Bosse', val: v => fmt(v), sub: () => 'Bosse besiegt' },
  { id: 'tiefe', ic: '{tree}', name: 'Tiefe', head: 'Rekord in Yggdrasils Tiefe', val: v => v ? 'Tiefe ' + fmt(v) : '–', sub: () => 'Yggdrasils Tiefe' },
  { id: 'tagesboss', ic: '{skull}', name: 'Tagesboss', head: 'Tagesboss-Siege', val: v => fmt(v) + (v === 1 ? ' Sieg' : ' Siege'), sub: e => e.v2 ? `Beste Stufe ${e.v2}` : 'Tagesboss' },
  { id: 'gems', ic: '{gem}', name: 'Juwelen', head: 'Juwelen verdient', val: v => fmt(v), sub: () => 'Juwelen verdient' },
  { id: 'treffer', ic: '{crit}', name: 'Treffer', head: 'Höchster Einzeltreffer', val: v => fmt(v), sub: () => 'Höchster Treffer' },
  { id: 'legend', ic: '{star}', name: 'Legendär', head: 'Legendäre & mythische Waffen gefunden', val: v => fmt(v), sub: () => 'Legendäre & mythische Funde' },
  { id: 'mine', ic: '{up}', name: 'Minenstufe', head: 'Höchste Minenstufe', val: v => 'Stufe ' + v, sub: () => 'Minenstufe' },
  { id: 'zeit', ic: '{clock}', name: 'Spielzeit', head: 'Spielzeit im Kampf', val: v => fmtTime(v).replace(/ \d+ s$/, ''), sub: () => 'Zeit im Kampf' },
];
const RL_NAMES = ['Grimbart', 'Thorgrim', 'Balin', 'Hildra', 'Brokkur', 'Dvalin', 'Fjalar', 'Gunnhild', 'Ragnhild', 'Eitri', 'Nordri', 'Sudri', 'Austri', 'Vestri', 'Durinja', 'Hrodna', 'Skirfir', 'Alfrigg', 'Berling', 'Svala'];
const RL_ERR = {
  bad_name: 'Der Name ist nicht erlaubt. 3–16 Zeichen: Buchstaben, Zahlen, Leerzeichen, Punkt, Bindestrich.',
  name_taken: 'Diesen Namen hat schon ein anderer Zwerg. Bitte wähle einen anderen.',
  bad_secret: 'Dein Ranglisten-Eintrag gehört zu einem anderen Gerät.',
  too_fast: 'Kurz warten – gerade erst eingetragen.',
  server: 'Der Server hatte einen Fehler. Versuch es später noch einmal.',
  net: 'Keine Verbindung zur Rangliste. Bist du online?',
};
const rlEsc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])).replace(/[{}]/g, '');
const RL = { cat: 'kapitel', days: 0, cache: {}, busy: false, err: '', view: 'board', nameErr: '', cfgTry: 0 };

/* ---------- Konfiguration & Identität ---------- */
function rlCfg() {
  const c = save.rlCfg || {}, url = String(RL_URL || c.url || '').trim().replace(/\/+$/, ''), key = String(RL_KEY || c.key || '').trim();
  return /^https:\/\//.test(url) && key ? { url, key } : null;
}
function rlTakeCfg(info) {
  const l = info && info.leaderboard;
  if (l && typeof l.url === 'string' && typeof l.key === 'string' && /^https:\/\//.test(l.url)) {
    const changed = !save.rlCfg || save.rlCfg.url !== l.url || save.rlCfg.key !== l.key;
    if (changed) { save.rlCfg = { url: l.url, key: l.key }; persist(); }
    return true;
  }
  return false;
}
async function rlFetchCfg() {
  if (rlCfg() || Date.now() - RL.cfgTry < 60000) return !!rlCfg();
  RL.cfgTry = Date.now();
  try {
    const src = typeof updSource === 'function' ? updSource() : '';
    if (!src) return false;
    const P = typeof updPlugin === 'function' ? updPlugin() : null;
    let text;
    if (P) text = (await P.fetchText({ url: src })).text;
    else text = await (await fetch(src + (src.includes('?') ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' })).text();
    rlTakeCfg(JSON.parse(text));
  } catch (e) { /* offline – später erneut */ }
  return !!rlCfg();
}
if (typeof updCheck === 'function') {
  const _rl_updCheck = updCheck;
  updCheck = async function (silent) { const r = await _rl_updCheck(silent); if (Upd && Upd.info) rlTakeCfg(Upd.info); return r; };
}
function rlRand(n) { const a = new Uint8Array(n); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => a[i] = Math.random() * 256 | 0); return a; }
function rlUuid() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  const b = rlRand(16); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
  const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
function rlMe() {
  if (!save.rl || typeof save.rl !== 'object') save.rl = {};
  const r = save.rl;
  if (!r.id || !r.secret) { r.id = rlUuid(); r.secret = [...rlRand(24)].map(x => x.toString(16).padStart(2, '0')).join(''); persist(); }
  return r;
}

/* ---------- Server ---------- */
async function rlRpc(fn, body) {
  const c = rlCfg(); if (!c) throw new Error('nocfg');
  const h = { 'Content-Type': 'application/json', apikey: c.key };
  if (/^eyJ/.test(c.key)) h.Authorization = 'Bearer ' + c.key;
  const ctl = typeof AbortController === 'function' ? new AbortController() : null, t = ctl && setTimeout(() => ctl.abort(), 12000);
  try {
    const r = await fetch(`${c.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: h, body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined });
    const txt = await r.text();
    if (!r.ok) { const e = new Error('HTTP ' + r.status); e.http = r.status; e.body = txt; throw e; }
    return JSON.parse(txt);
  } finally { if (t) clearTimeout(t); }
}
function rlRaw() {
  const s = ST(), eq = equippedItem(), D = save.dboss || {};
  const ver = (typeof Upd !== 'undefined' && Upd.cur && Upd.cur.versionName) || '';
  return { outfit: save.outfit, wtype: eq.type, wrar: eq.rar,
    chapters: Object.keys(save.cleared || {}).filter(k => save.cleared[k]).length, mine: save.mineLv || 1,
    depth: s.bestEndless | 0, gold: Math.floor(s.goldEarned), gems: Math.floor(s.gemsEarned), kills: s.kills | 0, bosses: s.bosses | 0,
    dwins: D.wins | 0, dbest: D.best | 0, hit: Math.floor(s.bestHit), time: Math.floor(s.time), wins: s.wins | 0,
    legend: (s.weapons[3] || 0) + (s.weapons[4] || 0), ver };
}
async function rlSubmit(force, name) {
  const me = rlMe(), nm = name || me.name;
  if (!nm) return { ok: false, err: 'noname' };
  if (!(await rlFetchCfg())) return { ok: false, err: 'nocfg' };
  const st = rlStats(), sig = JSON.stringify([nm, st]);
  if (!force && (me.sig === sig || Date.now() - (me.lastSub || 0) < 45000)) return { ok: true, skip: true };
  try {
    const r = await rlRpc('tz_submit', { p_id: me.id, p_secret: me.secret, p_name: nm, p_stats: st });
    if (r && r.ok) { me.name = nm; me.sig = sig; me.lastSub = Date.now(); RL.cache = {}; persist(); }
    else if (r && r.err === 'too_fast') return { ok: true, skip: true };
    return r || { ok: false, err: 'server' };
  } catch (e) { return { ok: false, err: 'net' }; }
}
async function rlLoad(force) {
  const k = RL.cat + '|' + RL.days, c = RL.cache[k];
  if (!force && c && Date.now() - c.t < 30000) return c.d;
  const d = await rlRpc('tz_board', { p_cat: RL.cat, p_days: RL.days, p_limit: 50, p_me: rlMe().id });
  RL.cache[k] = { t: Date.now(), d };
  return d;
}

/* ---------- Schummel-Erkennung: Entwickler-Menü verändert den Spielstand ---------- */
function rlSnap() { try { return JSON.stringify([save.gold, save.gems, save.parts, save.runes, save.up, save.forge, save.unlocked, save.inv.length, save.outfits.length, save.cheats]); } catch (e) { return ''; } }
/* ---------- Wertung: nur selbst Erspieltes zählt ----------
   Alles, was über das Entwickler-Menü kommt (oder in Läufen mit aktiven Cheats bzw. Cheat-Waffe), wird herausgerechnet. */
const RL_SUM = ['gold', 'gems', 'kills', 'bosses', 'dwins', 'time', 'wins', 'legend'];
function rlMineTotal() { let x = save.mineXp || 0; for (let l = 1; l < (save.mineLv || 1); l++) x += mineNeed(l); return x; }
function rlMineLv(xp) { let l = 1; while (l < MINE_MAX && xp >= mineNeed(l)) { xp -= mineNeed(l); l++; } return l; }
function rlL() {
  if (save.rlL && save.rlL.v === 1) return save.rlL;
  const r = rlRaw(), L = { v: 1, off: {}, cleared: {}, mineXp: 0, depth: 0, dbest: 0, hit: 0 };
  if (save.cheated) { for (const k of RL_SUM) L.off[k] = r[k] || 0; L.fresh = true; }
  else { for (const k of RL_SUM) L.off[k] = 0; Object.assign(L.cleared, save.cleared || {}); L.mineXp = rlMineTotal(); L.depth = r.depth; L.dbest = r.dbest; L.hit = r.hit; }
  save.rlL = L; return L;
}
/* Ausnahme-Liste: bei diesen Zwergen zählt die Statistik ganz normal (ohne Herausrechnen).
   Sicher, weil jeder Name auf dem Server nur zum Gerät mit dem passenden Geheimschlüssel gehört. */
const RL_FREE = ['kuku'];
function rlFree() { const n = String((save.rl && save.rl.name) || '').trim().toLowerCase(); return RL_FREE.includes(n); }
function rlStats() {
  if (rlFree()) return rlRaw();
  const r = rlRaw(), L = rlL();
  for (const k of RL_SUM) r[k] = Math.max(0, (r[k] || 0) - (L.off[k] || 0));
  r.chapters = Object.keys(L.cleared).filter(k => L.cleared[k]).length;
  r.mine = rlMineLv(L.mineXp); r.depth = L.depth | 0; r.dbest = L.dbest | 0; r.hit = Math.floor(L.hit || 0);
  return r;
}
function rlCheatsOn() { const c = save.cheats || {}; const it = equippedItem && equippedItem(); return !!(c.god || c.onehit || c.dmgMul !== 1 || c.spdMul !== 1 || c.aspdMul !== 1 || (it && it.cheat)); }
let rlRunBase = null, rlMenuBase = null, rlInCheat = false, rlEndTaint = false, rlMenuSnap = '', rlTouched = false;
function rlSumDelta(a, b, L) { for (const k of RL_SUM) L.off[k] = (L.off[k] || 0) + Math.max(0, (b[k] || 0) - (a[k] || 0)); }
{
  const _sr = startRun;
  startRun = function (...a) { const r = _sr.apply(this, a); try { rlL(); rlRunBase = rlRaw(); if (run) run.rlTaint = rlCheatsOn(); } catch (e) { } return r; };
  const _up = update;
  update = function (dt) { _up(dt); if (run && !run.rlTaint && state === 'play' && rlCheatsOn()) run.rlTaint = true; };
  const _mx = addMineXp;
  addMineXp = function (v) { if (!rlInCheat && !rlEndTaint && !(state === 'play' && run && run.rlTaint)) rlL().mineXp += v; return _mx(v); };
  const _er = endRun;
  endRun = function (win) {
    const R0 = run, taint = !!(R0 && R0.rlTaint), L = rlL(), hit0 = ST().bestHit;
    rlEndTaint = taint;
    let res; try { res = _er.apply(this, arguments); } finally { rlEndTaint = false; }
    try {
      const after = rlRaw();
      if (taint && rlRunBase) rlSumDelta(rlRunBase, after, L);
      else if (R0) {
        if (win && !R0.endless && !R0.daily) L.cleared[R0.ch] = true;
        if (R0.endless) L.depth = Math.max(L.depth || 0, R0.room | 0);
        if (win && R0.daily) L.dbest = Math.max(L.dbest || 0, R0.daily.lvl | 0);
        if (ST().bestHit > hit0 || (rlRunBase && after.hit > rlRunBase.hit)) L.hit = Math.max(L.hit || 0, ST().bestHit);
      }
      rlRunBase = null; persist();
    } catch (e) { }
    return res;
  };
  const _oc = openCheat;
  openCheat = function () { rlInCheat = true; rlTouched = false; try { rlL(); rlMenuBase = rlRaw(); rlMenuSnap = rlSnap(); } catch (e) { } _oc(); };
  const _cc = closeCheat;
  closeCheat = function (lv) {
    const wasOpen = !$('cheat').classList.contains('hidden');
    _cc(lv);
    if (wasOpen && rlMenuBase && (rlTouched || rlSnap() !== rlMenuSnap)) {
      try { if (run && p && (state === 'play' || state === 'cheat')) run.rlTaint = true; else { rlSumDelta(rlMenuBase, rlRaw(), rlL()); persist(); } } catch (e) { }
    }
    rlMenuBase = null; rlInCheat = false;
  };
  document.addEventListener('click', e => {
    const cb = e.target.closest && e.target.closest('#cheatBox button');
    if (cb && !/^(c_close)$/.test(cb.id)) rlTouched = true;
    const b = e.target.closest && e.target.closest('#c_mkWeapon');
    if (b) { const uid = save.nextUid; setTimeout(() => { const it = save.inv.find(i => i.uid === uid); if (it) { it.cheat = true; persist(); } }, 0); }
  }, true);
}

/* ---------- Automatisch eintragen ---------- */
{
  const _rl_endRun = endRun;
  endRun = function (...a) { const r = _rl_endRun.apply(this, a); setTimeout(() => rlSubmit(false), 1800); return r; };
}
setTimeout(() => { if (save.rl && save.rl.name) rlSubmit(false); else rlFetchCfg(); }, 5000);

/* ---------- Oberfläche ---------- */
function rlDwarf(e, size, cls) {
  const o = OUTFIT[e.outfit] ? e.outfit : 'miner', wt = WTYPES[e.wtype] ? e.wtype : 'pick';
  return `<canvas class="rlDw ${cls || ''}" width="${size}" height="${size}" data-o="${o}"${e.name ? '' : ' data-me="1"'} data-wt="${wt}" data-wr="${Math.max(0, Math.min(4, e.wrar | 0))}"></canvas>`;
}
function rlPaint(root, animate) {
  const list = [...root.querySelectorAll('canvas.rlDw')];
  const draw = c => { const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
    let CF = false; if (!c.dataset.me) try { COSM_FORCE = null; CF = true; } catch (e) { } // andere Zwerge ohne eigene Skins zeichnen (7.4.8: typeof-Prüfung griff nie, weil der Wert undefined ist)
    try { if (c.dataset.o === 'sternauge' && typeof drawSvea === 'function') drawSvea(g, c.width / 2, c.height * 0.66, 1, c.width / 44, { t: c.classList.contains('pod') ? time : 0.4, weapon: c.dataset.wt, metal: RARITY[+c.dataset.wr].metal }, (typeof svDecode === 'function' && svDecode(c.dataset.v)) || {}); else drawDwarf(g, c.width / 2, c.height * 0.66, 1, c.width / 44, OUTFIT[c.dataset.o], { t: c.classList.contains('pod') ? time : 0, weapon: c.dataset.wt, metal: RARITY[+c.dataset.wr].metal }); } finally { if (CF) COSM_FORCE = undefined; } };
  list.forEach(draw);
  if (!animate) return;
  const pods = list.filter(c => c.classList.contains('pod'));
  const step = () => { if (!pods.length || !pods[0].isConnected) return; pods.forEach(draw); requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function rlCatChips() {
  return `<div class="rlCats">${RL_CATS.map(c => `<button class="rlCat${c.id === RL.cat ? ' on' : ''}" data-rlc="${c.id}">${c.ic}<span>${c.name}</span></button>`).join('')}</div>
    <div class="rlDays"><button data-rld="0" class="${RL.days ? '' : 'on'}">Alle Zwerge</button><button data-rld="7" class="${RL.days === 7 ? 'on' : ''}">Aktiv · 7 Tage</button></div>`;
}
function rlBoardHtml(d) {
  const C = RL_CATS.find(c => c.id === RL.cat), top = (d && d.top) || [], me = d && d.me, myName = rlMe().name;
  const pod = [top[1], top[0], top[2]].map((e, i) => {
    const place = [2, 1, 3][i];
    if (!e) return `<div class="rlPod p${place} empty"><div class="rlPodStand"><b>${place}</b></div></div>`;
    return `<div class="rlPod p${place}${e.me ? ' me' : ''}">${place === 1 ? '<i class="rlCrown">{crown}</i>' : ''}${rlDwarf(e, place === 1 ? 120 : 96, 'pod')}
      <div class="rlPodName">${rlEsc(e.name)}</div><div class="rlPodVal">${C.ic} ${C.val(+e.v)}</div><div class="rlPodStand"><b>${e.rank}</b></div></div>`;
  }).join('');
  const rows = top.slice(3).map(e => `<div class="rlRow${e.me ? ' me' : ''}"><b class="rlRk">${e.rank}</b>${rlDwarf(e, 44)}
      <span class="rlNm"><b>${rlEsc(e.name)}</b><small>${C.sub(e)}</small></span><b class="rlV">${C.val(+e.v)}</b></div>`).join('');
  let mine;
  if (me) mine = `<div class="rlMe"><b class="rlRk">${me.rank}</b>${rlDwarf({ outfit: save.outfit, wtype: equippedItem().type, wrar: equippedItem().rar }, 44)}
      <span class="rlNm"><b>${rlEsc(myName || 'Du')}</b><small>Dein Platz von ${fmt(d.total)}</small></span><b class="rlV">${C.val(+me.v)}</b></div>`;
  else mine = `<div class="rlMe off">${RL.days ? 'In den letzten 7 Tagen noch nicht eingetragen.' : 'Dein Eintrag wird gleich hochgeladen …'}</div>`;
  return `${rlCatChips()}
    <div class="rlHead"><span>${C.ic} ${C.head}</span><span>${fmt((d && d.total) || 0)} Zwerge</span></div>
    ${top.length ? `<div class="rlPodium">${pod}</div><div class="rlList">${rows}</div>` : '<div class="rlEmpty">{trophy}<br>Noch niemand in dieser Liste. Sei der Erste!</div>'}
    ${mine}`;
}
function rlNameHtml() {
  const cur = rlMe().name || '';
  return `<div class="rlName">
      <div class="rlNameHero">${rlDwarf({ outfit: save.outfit, wtype: equippedItem().type, wrar: equippedItem().rar }, 132, 'pod')}</div>
      <div class="rlNameT">${cur ? 'Zwergennamen ändern' : 'Wie heißt dein Zwerg?'}</div>
      <div class="small center">Unter diesem Namen sehen dich alle Spieler in der Rangliste.</div>
      <div class="rlNameIn"><input id="rlName" maxlength="16" autocomplete="off" spellcheck="false" placeholder="z. B. ${RL_NAMES[0]}" value="${rlEsc(cur)}"><button class="btn" id="rlDice" title="Zufallsname">{luck}</button></div>
      <div class="rlNameErr" id="rlNameErr">${RL.nameErr ? rlEsc(RL.nameErr) : ''}</div>
      <div class="small center rlNameNote">3–16 Zeichen. Es werden nur dein Name, dein Outfit, deine Waffe und deine Statistik geteilt.</div>
    </div>`;
}
async function openRank() {
  initAudio();
  const me = rlMe(); me.seen = 1; persist(); rlBadge();
  RL.view = me.name ? 'board' : 'name';
  rlRender(true);
  if (!(await rlFetchCfg())) { rlRender(); return; }
  if (me.name) { await rlSubmit(false); rlRefresh(false); } else rlRender();
}
async function rlRefresh(force) {
  RL.busy = true; RL.err = ''; rlRender();
  try { RL.data = await rlLoad(force); } catch (e) { RL.err = RL_ERR.net; }
  RL.busy = false; rlRender();
}
function rlRender(loading) {
  if (!loading && (!RL.open || $('panel').classList.contains('hidden') || !$('panel').querySelector('.box.rlBox'))) return;
  RL.open = true;
  const cfg = rlCfg();
  let html, btns;
  if (!cfg) {
    html = `<div class="rlEmpty">{trophy}<br><b>Die Rangliste wird gerade aufgebaut.</b><br><span class="small">Sobald sie online ist, erscheint sie hier automatisch – ohne Update.</span></div>`;
    btns = [{ label: '{check} Schließen', cls: 'green', fn: rlClose }];
  } else if (RL.view === 'name') {
    html = rlNameHtml();
    btns = [{ label: '{check} Speichern', cls: 'green', fn: rlSaveName }];
    if (rlMe().name) btns.push({ label: 'Zurück', fn: () => { RL.view = 'board'; RL.nameErr = ''; rlRender(); } });
    else btns.push({ label: 'Später', fn: rlClose });
  } else {
    html = RL.err ? `${rlCatChips()}<div class="rlEmpty">{warn}<br>${RL.err}</div>`
      : !RL.data || (RL.busy && !RL.cache[RL.cat + '|' + RL.days]) ? `${rlCatChips()}<div class="rlEmpty rlLoad"><i class="rlSpin"></i><br>Lade Rangliste …</div>` : rlBoardHtml(RL.data);
    btns = [{ label: '{check} Schließen', cls: 'green', fn: rlClose }, { label: '{recycle} Neu laden', fn: () => rlRefresh(true) }, { label: '{edit} Name', fn: () => { RL.view = 'name'; RL.nameErr = ''; rlRender(); } }];
  }
  const keep = $('panelBody').querySelector('.rlCats'), sl = keep ? keep.scrollLeft : 0;
  showPanel('{trophy} Rangliste der Zwerge', html, btns);
  $('panel').querySelector('.box').className = 'box rlBox';
  const body = $('panelBody'), cats = body.querySelector('.rlCats');
  if (cats) { cats.scrollLeft = sl; const on = cats.querySelector('.on'); if (on && !keep) cats.scrollLeft = on.offsetLeft - 20; }
  body.querySelectorAll('[data-rlc]').forEach(b => b.onclick = () => { sfx('coin'); RL.cat = b.dataset.rlc; const c = RL.cache[RL.cat + '|' + RL.days]; if (c) RL.data = c.d; rlRefresh(false); });
  body.querySelectorAll('[data-rld]').forEach(b => b.onclick = () => { sfx('coin'); RL.days = +b.dataset.rld; rlRefresh(false); });
  if ($('rlDice')) $('rlDice').onclick = () => { $('rlName').value = RL_NAMES[Math.random() * RL_NAMES.length | 0] + (Math.random() < 0.6 ? ' ' + (10 + Math.random() * 89 | 0) : ''); };
  if ($('rlName')) $('rlName').onkeydown = e => { if (e.key === 'Enter') rlSaveName(); };
  rlPaint(body, true);
}
function rlClose() { RL.open = false; hidePanel(); }
async function rlSaveName() {
  const inp = $('rlName'); if (!inp) return;
  const nm = inp.value.trim().replace(/\s+/g, ' ');
  if (nm.length < 3 || nm.length > 16 || !/^[A-Za-z0-9ÄÖÜäöüß _.\-]+$/.test(nm)) { RL.nameErr = RL_ERR.bad_name; $('rlNameErr').textContent = RL.nameErr; sfx('error'); return; }
  $('rlNameErr').textContent = 'Wird geprüft …';
  const r = await rlSubmit(true, nm);
  if (r.ok) { RL.nameErr = ''; RL.view = 'board'; sfx('buy'); rlRefresh(true); }
  else { RL.nameErr = RL_ERR[r.err] || RL_ERR.server; if ($('rlNameErr')) $('rlNameErr').textContent = RL.nameErr; sfx('error'); }
}

/* Medaille oben rechts auf dem Startbildschirm */
function rlBadge() {
  const b = $('btnRank'); if (!b) return;
  const on = !(save.rl && save.rl.seen);
  let d = b.querySelector('.dot'); if (on && !d) { d = document.createElement('i'); d.className = 'dot'; d.textContent = 'Neu'; b.appendChild(d); } else if (!on && d) d.remove();
}
(function () {
  const q = $('btnQuests'); if (!q || $('btnRank')) return;
  q.insertAdjacentHTML('afterend', '<button id="btnRank" class="railBtn rank"><span class="ri">{trophy}</span><small>Rangliste</small></button>');
  $('btnRank').onclick = () => { sfx('coin'); openRank(); };
  rlBadge();
})();
