'use strict';
/* ===== Tiefenzwerg 8.6 – Absturzsicherung für den Endlosmodus =====
   Bei jedem neuen Raum (und wenn die App in den Hintergrund geht) wird ein Spielstand des
   laufenden Endlos-Laufs gespeichert. Stürzt die App ab oder wird sie geschlossen, bietet das
   Lager beim nächsten Start an, in derselben Tiefe weiterzuspielen oder den Lauf mit Beute
   abzuschließen. War man schon gefallen, kann man nur noch die Beute einsammeln. */
const CP_KEY = 'tz_endless_cp', CP_MAX_AGE = 14 * 864e5;
const CP_P_SKIP = new Set(['x', 'y', 'cd', 'inv', 'face', 'moving', 'throwAnim', 'stepT', 'orbAngle', 'vx', 'vy']);
function cpPlain(v) { try { return JSON.parse(JSON.stringify(v)); } catch (e) { return undefined; } }
function cpMake(dead) {
  if (!run || !run.endless || !p) return null;
  const R_ = {}, P_ = {};
  for (const k in run) { const v = run[k], t = typeof v;
    if (t === 'number' || t === 'boolean' || t === 'string') R_[k] = v;
    else if ((k === 'chests' || k === 'weapons') && Array.isArray(v)) R_[k] = cpPlain(v) || [];
    else if (Array.isArray(v) && v.every(x => typeof x === 'number' || typeof x === 'string')) R_[k] = v.slice(); }
  for (const k in p) { if (CP_P_SKIP.has(k)) continue; const v = p[k], t = typeof v;
    if (t === 'number' || t === 'boolean' || t === 'string') P_[k] = v;
    else if (k === 'skills' || k === 'mods') P_[k] = cpPlain(v) || {}; }
  return { v: 1, t: Date.now(), dead: !!dead, room: run.room, run: R_, p: P_ };
}
function cpSave(dead) {
  try { const cp = cpMake(dead); if (!cp || (run.secret && !dead)) return; localStorage.setItem(CP_KEY, JSON.stringify(cp)); } catch (e) { }
}
function cpGet() {
  try { const s = localStorage.getItem(CP_KEY); if (!s) return null; const cp = JSON.parse(s);
    if (!cp || cp.v !== 1 || !(cp.room >= 1) || Date.now() - cp.t > CP_MAX_AGE) { localStorage.removeItem(CP_KEY); return null; } return cp; } catch (e) { return null; }
}
function cpClear() { try { localStorage.removeItem(CP_KEY); } catch (e) { } }

/* Lauf wiederherstellen: neuen Endlos-Lauf starten und Werte zurückspielen */
function cpRestore(cp) {
  startRun(1, true); levelQueue = 0;
  for (const k in cp.run) if (k !== 'room' && k !== 'endless') run[k] = cp.run[k];
  run.endless = true; run.room = cp.room - 1;
  toasts = []; nextRoom();
  Object.assign(p, cpPlain(cp.p) || {});
  try { recalc(); } catch (e) { }
  p.hp = Math.max(1, Math.min(cp.p.hp || p.maxHp, p.maxHp)); p.inv = 2;
  levelQueue = 0; state = 'play';
}
function cpResume(cp) {
  hidePanel(); cpClear();
  cpRestore(cp);
  toast(`{tree} Weiter in Tiefe ${run.room} – dein Lauf wurde gerettet!`, '#9be070');
  cpSave(false);
}
function cpFinish(cp) { // Lauf mit Beute abschließen, ohne weiterzuspielen
  hidePanel(); cpClear();
  cpRestore(cp);
  endRun(false); showResult(false);
}
function cpOffer() {
  const cp = cpGet(); if (!cp) return true;
  if (state !== 'menu' || run && state === 'play') return false;
  const pan = $('panel'); if (pan && !pan.classList.contains('hidden')) return false;
  const R_ = cp.run || {}, chests = (R_.chests || []).length;
  const html = `<div class="reward">{tree} Tiefe ${cp.room}</div>
    <div class="center small" style="margin:.3rem 0 .5rem">${cp.dead ? 'Du warst in diesem Lauf schon gefallen, als das Spiel beendet wurde. Deine Beute ist aber sicher.' : 'Dein Endlos-Lauf wurde unterbrochen – das Spiel hat ihn für dich gesichert.'}</div>
    <div class="row"><span class="grow">Gesammeltes Gold</span><b>{gold} ${fmt(R_.gold || 0)}</b></div>
    <div class="row"><span class="grow">Juwelen</span><b>{gem} ${R_.gems || 0}</b></div>
    <div class="row"><span class="grow">Truhen</span><b>{chest} ${chests}</b></div>
    <div class="row"><span class="grow">Level</span><b>${(cp.p && cp.p.level) || 1}</b></div>`;
  const btns = [];
  if (!cp.dead) btns.push({ label: '{play} Weiterspielen', cls: 'green', fn: () => cpResume(cp) });
  btns.push({ label: '{chest} Beute einsammeln und beenden', cls: cp.dead ? 'green' : 'gold', fn: () => cpFinish(cp) });
  showPanel(cp.dead ? '{shield} Beute gerettet' : '{shield} Lauf gerettet', rich(html), btns);
  return true;
}
{
  const _nr = nextRoom;
  nextRoom = function () { const r = _nr.apply(this, arguments); if (run && run.endless) cpSave(false); return r; };
  const _er = endRun;
  endRun = function () { cpClear(); return _er.apply(this, arguments); };
  const _pd = playerDied;
  playerDied = function () { if (run && run.endless) cpSave(true); return _pd.apply(this, arguments); };
  // Revive: wieder als lebendig sichern
  const _up = update;
  let cpT = 0;
  update = function (dt) {
    const r = _up.apply(this, arguments);
    if (run && run.endless && state === 'play' && !run.secret) { cpT += dt; if (cpT > 20) { cpT = 0; cpSave(false); } }
    return r;
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden && run && run.endless && (state === 'play' || state === 'levelup' || state === 'pause')) cpSave(false); });
  window.addEventListener('pagehide', () => { if (run && run.endless && (state === 'play' || state === 'levelup' || state === 'pause')) cpSave(false); });
  // Angebot beim Start, sobald das Lager frei ist
  let tries = 0;
  const iv = setInterval(() => { tries++; let done = false; try { done = cpOffer(); } catch (e) { done = true; } if (done || tries > 90) clearInterval(iv); }, 2000);
}
