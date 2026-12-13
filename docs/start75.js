/* ---------- 7.4.5: Level-Auswahl beim Start ----------
   1) Fehler behoben: Beim Start wurde die Auswahl auf die Zahl der Level begrenzt, bevor alle Level (Kapitel 2 …)
      geladen waren – man landete nach jedem Neustart/Update auf einem falschen Level. Jetzt wird die gespeicherte
      Auswahl nach dem Laden wiederhergestellt.
   2) Nach einem Update steht die Auswahl automatisch auf dem höchsten freigeschalteten Level, damit man sofort
      weiterspielen kann.
   3) Eine selbst gewählte Level-Auswahl wird sofort gespeichert. */
function tzRestoreSel() {
  const want = clamp((save.chapter | 0) || 1, 1, CHAPTERS.length);
  if (selCh !== want) { selCh = want; if (typeof state !== 'undefined' && state === 'menu') try { updateMenu(); } catch (e) { /* */ } }
}
function tzPickTop() {
  const top = clamp(Math.max(1, save.unlocked || 1), 1, CHAPTERS.length);
  selCh = top; save.chapter = top;
  if (typeof homeMode !== 'undefined') { homeMode = 'ch'; save.homeMode = 'ch'; }
  persist(); if (typeof state !== 'undefined' && state === 'menu') try { updateMenu(); } catch (e) { /* */ }
}
async function tzVerCheck() {
  tzRestoreSel();
  let code = 0;
  if (typeof updCurrent === 'function') { try { const c = await updCurrent(); code = c ? +c.versionCode : 0; } catch (e) { /* */ } }
  if (!code && typeof TZ_VER !== 'undefined' && TZ_VER) code = +TZ_VER.code; // Web-Version
  if (!code || save.lastBuild === code) return;
  save.lastBuild = code; tzPickTop();
}
tzRestoreSel();
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => tzVerCheck()); else tzVerCheck();
document.addEventListener('click', e => {
  if (!e.target.closest || !e.target.closest('#chPrev, #chNext, #chPips, [data-kap]')) return;
  setTimeout(() => { if (save.chapter === selCh) persist(); }, 0);
});
