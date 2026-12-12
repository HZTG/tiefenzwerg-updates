'use strict';
/* ================= v5.1: Komfort & Leistung =================
   - Menü: Lagerszene wird nicht mehr gezeichnet, solange ein anderer Tab sie komplett verdeckt (spart Akku)
   - Android-Zurück-Taste: schließt Fenster/Minispiel, pausiert den Lauf, führt zurück ins Lager; im Lager zweimal = Beenden
   - Bildschirm bleibt im Lauf und im Minispiel wach (wichtig fürs Neige-Steuern)
   - Lange Erklärtexte (Hinweise) werden zu einer Zeile eingeklappt – Tippen klappt sie auf */

/* ---------- Leistung: verdeckte Lagerszene nicht zeichnen ---------- */
{
  const _r = render;
  let lastTab = null;
  render = function () {
    if (state === 'menu' && curTab !== 'home') {
      if (lastTab === curTab) return; // einmal gezeichnet, danach bleibt das Bild stehen
      lastTab = curTab;
    } else lastTab = null;
    return _r.apply(this, arguments);
  };
}

/* ---------- Zurück-Taste (Android / Browser) ---------- */
{
  const push = () => { try { history.pushState({ tz: Date.now() }, ''); } catch (e) { } };
  let exitArm = 0;
  const panelOpen = () => { const p = $('panel'); return p && !p.classList.contains('hidden'); };
  const onBack = () => {
    // Minispiel offen → beenden
    if (typeof MG !== 'undefined' && MG.on) { if (MG.S && MG.S.phase === 'play') mgGameOver(true); else mgClose(); push(); return; }
    // im Lauf: pausieren (Level-Up-Auswahl bleibt offen)
    if (state === 'play') { if (typeof showPause === 'function') showPause(); push(); return; }
    if (state !== 'menu') { push(); return; }
    if (panelOpen()) { hidePanel(); push(); return; }
    if (curTab !== 'home') { sfx('click'); setTab('home'); push(); return; }
    const now = performance.now();
    if (now - exitArm < 2200) { try { history.back(); } catch (e) { } return; } // zweites Mal: App darf sich schließen
    exitArm = now; if (typeof toastMenu === 'function') toastMenu('Nochmal „Zurück“ zum Beenden'); push();
  };
  push();
  addEventListener('popstate', onBack);
}

/* ---------- Bildschirm wach halten (Wake Lock) ---------- */
{
  let lock = null, want = false;
  const req = async () => { try { if (!lock && navigator.wakeLock && document.visibilityState === 'visible') { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } } catch (e) { lock = null; } };
  const rel = () => { try { if (lock) lock.release(); } catch (e) { } lock = null; };
  setInterval(() => {
    const w = state === 'play' || state === 'levelup' || (typeof MG !== 'undefined' && MG.on);
    if (w !== want) { want = w; if (w) req(); else rel(); }
    else if (w && !lock) req();
  }, 1500);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && want) req(); });
}

/* ---------- Hinweise einklappen ---------- */
function kfHints(root) {
  (root || $('pageBody')).querySelectorAll('.hint').forEach(h => {
    if (h.dataset.kf || (h.textContent || '').trim().length < 80) return;
    h.dataset.kf = '1'; h.classList.add('kfHint');
    const key = 'h_' + curTab + '_' + (h.textContent || '').trim().slice(0, 24);
    const open = !!(save.kfOpen && save.kfOpen[key]);
    h.classList.toggle('open', open);
    h.addEventListener('click', e => { if (e.target.closest('button,a,input')) return; const o = !h.classList.contains('open'); h.classList.toggle('open', o); save.kfOpen = save.kfOpen || {}; if (o) save.kfOpen[key] = 1; else delete save.kfOpen[key]; persist(); });
  });
}
{
  const _rp = renderPage;
  renderPage = function () { const r = _rp.apply(this, arguments); try { kfHints(); } catch (e) { } return r; };
}
