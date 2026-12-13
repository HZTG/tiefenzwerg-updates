'use strict';
/* ===== Tiefenzwerg 3.6 – Web-Version / iPhone =====
   Läuft das Spiel nicht in der Android-App, sondern im Browser (z. B. Safari auf dem iPhone):
   sichere Bildschirmränder (Notch, Home-Leiste), Ton freischalten, keine Zoom-Gesten,
   offline spielbar über den Service Worker, automatische Updates, Hinweis „Zum Home-Bildschirm“. */
(function () {
  const C = window.Capacitor;
  const native = !!(C && typeof C.isNativePlatform === 'function' && C.isNativePlatform());
  if (native) return;
  const ua = navigator.userAgent || '';
  const IOS = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const STANDALONE = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
  document.documentElement.classList.add('web');
  if (IOS) document.documentElement.classList.add('ios');
  if (STANDALONE) document.documentElement.classList.add('standalone');
  window.TZ_WEB = { ios: IOS, standalone: STANDALONE };

  /* ---------- Größe: sichere Ränder (Notch / Dynamic Island / Home-Leiste) ---------- */
  const _resize = resize;
  resize = function () {
    const cs = getComputedStyle(document.body);
    const pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0, pt = parseFloat(cs.paddingTop) || 0, pb = parseFloat(cs.paddingBottom) || 0;
    const vv = window.visualViewport;
    const ww = Math.max(200, (vv ? vv.width : window.innerWidth) - pl - pr), wh = Math.max(300, (window.innerHeight) - pt - pb);
    DPR = Math.min(window.devicePixelRatio || 1, [1, 1.5, 2][GFX.quality]);
    scale = Math.min(ww / W, wh / H);
    const cw = Math.floor(W * scale), chh = Math.floor(H * scale);
    cv.style.width = cw + 'px'; cv.style.height = chh + 'px';
    cv.width = Math.floor(cw * DPR); cv.height = Math.floor(chh * DPR);
    LR = [0.25, 0.35, 0.5][GFX.quality]; dark.width = Math.ceil(cv.width * LR); dark.height = Math.ceil(cv.height * LR);
    const wrap = $('wrap'); wrap.style.width = cw + 'px'; wrap.style.height = chh + 'px';
    document.documentElement.style.fontSize = (22 * scale) + 'px';
  };
  const later = () => { resize(); setTimeout(resize, 120); setTimeout(resize, 450); };
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', later);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
  later();

  /* ---------- Ton: iOS gibt Audio erst nach einer Berührung frei ---------- */
  let unlocked = false;
  const unlock = () => {
    try {
      initAudio();
      if (actx && (actx.state === 'suspended' || actx.state === 'interrupted')) actx.resume();
      if (actx && !unlocked) { const b = actx.createBuffer(1, 1, 22050), s = actx.createBufferSource(); s.buffer = b; s.connect(actx.destination); s.start(0); unlocked = true; }
    } catch (e) { /* ignore */ }
  };
  ['touchend', 'pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, unlock, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => {
    if (!actx) return;
    try { if (document.hidden) actx.suspend(); } catch (e) { /* ignore */ }
    if (document.hidden && typeof state !== 'undefined' && state === 'play' && typeof showPause === 'function') { try { showPause(); } catch (e) { /* ignore */ } }
    if (document.hidden) persist();
  });
  window.addEventListener('pagehide', () => persist());

  /* ---------- Keine Zoom-/Wisch-Gesten des Browsers ---------- */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
  document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });
  // 7.4.6: ob der Finger auf etwas Scrollbarem liegt, wird einmal beim Aufsetzen geprüft – nicht bei jeder Bewegung
  // (getComputedStyle für die ganze Elternkette bei jedem touchmove bremste das Scrollen)
  let tmFree = false;
  const scrollFree = t => {
    let el = t;
    while (el && el !== document.body) {
      if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') return true;
      const cs = getComputedStyle(el);
      if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && el.scrollHeight > el.clientHeight) return true;
      if ((cs.overflowX === 'auto' || cs.overflowX === 'scroll') && el.scrollWidth > el.clientWidth) return true;
      el = el.parentElement;
    }
    return false;
  };
  document.addEventListener('touchstart', e => { tmFree = scrollFree(e.target); }, { passive: true, capture: true });
  document.addEventListener('touchmove', e => {
    if (e.touches && e.touches.length > 1) { e.preventDefault(); return; }
    if (!tmFree) e.preventDefault();
  }, { passive: false });
  document.addEventListener('contextmenu', e => { if (!/TEXTAREA|INPUT/.test(e.target.tagName)) e.preventDefault(); });

  /* ---------- Speicher behalten ---------- */
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* ignore */ }

  /* ---------- Offline & automatische Updates ---------- */
  let reg = null, reloadPending = false, wasControlled = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
  const safeReload = () => { persist(); location.reload(); };
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').then(r => { reg = r; }).catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!wasControlled) { wasControlled = true; return; } // erste Installation: nichts neu laden
      if (typeof state !== 'undefined' && state === 'menu' && $('panel').classList.contains('hidden')) safeReload();
      else { reloadPending = true; if (typeof toastMenu === 'function') toastMenu('Neue Version geladen – startet gleich im Lager'); }
    });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && reg) reg.update().catch(() => {}); });
  }
  const _sm = showMenu;
  showMenu = function () { if (reloadPending) { safeReload(); return; } return _sm.apply(this, arguments); };

  /* ---------- Update-Fenster für die Web-Version ---------- */
  const cur = window.TZ_VER || { name: '?', code: 0 };
  openUpdPanel = function () {
    const box = id => $(id);
    const html = `<div class="updWeb">
      <div class="updState">{check} Du spielst die <b>Web-Version ${cur.name}</b>${STANDALONE ? ' als App' : ''}.</div>
      <div class="small center">Neue Versionen lädt das Spiel automatisch, sobald du online bist – sie starten beim nächsten Öffnen im Lager.</div>
      <div class="updState" id="updWebNew"><span class="updSpin"></span> Suche nach neuer Version …</div>
      ${IOS && !STANDALONE ? `<div class="iosHint">{star} <b>Tipp:</b> Tippe in Safari auf <b>Teilen</b> <span class="shareIc"></span> und dann auf <b>„Zum Home-Bildschirm“</b>. Dann läuft Tiefenzwerg im Vollbild wie eine App und dein Spielstand bleibt sicher gespeichert.</div>` : ''}
    </div>`;
    showPanel('{up} Spiel-Update', html, [
      { label: '{recycle} Jetzt aktualisieren', cls: 'blue', fn: () => { if (reg) reg.update().finally(safeReload); else safeReload(); } },
      { label: '{check} Schließen', cls: 'green', fn: () => hidePanel() },
    ]);
    fetch(UPDATE_URL + '?t=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).then(I => {
      const el = box('updWebNew'); if (!el) return;
      if (I.versionCode > cur.code) { el.className = 'updState'; el.innerHTML = `{up} Version <b>${I.versionName}</b> ist erschienen – tippe auf „Jetzt aktualisieren“.`; }
      else { el.className = 'updState ok'; el.innerHTML = '{check} Du hast die neueste Version.'; }
    }).catch(() => { const el = box('updWebNew'); if (el) { el.className = 'updState'; el.textContent = 'Offline – Update-Suche nicht möglich.'; } });
  };

  /* ---------- Einmaliger Hinweis auf dem iPhone ---------- */
  if (IOS && !STANDALONE && !localStorage.getItem('tz_iosHint')) {
    setTimeout(() => {
      if (typeof state !== 'undefined' && state !== 'menu') return;
      localStorage.setItem('tz_iosHint', '1');
      showPanel('{star} Tiefenzwerg auf dem iPhone', `<div class="iosHint big">
        <p>So wird Tiefenzwerg zur App auf deinem Home-Bildschirm:</p>
        <ol><li>Unten in Safari auf <b>Teilen</b> <span class="shareIc"></span> tippen</li><li><b>„Zum Home-Bildschirm“</b> wählen</li><li>Tiefenzwerg über das neue Symbol starten</li></ol>
        <p class="small">Dann läuft das Spiel im Vollbild, auch offline, und dein Spielstand wird von iOS nicht gelöscht.<br>Spielstand vom Android-Handy übernehmen: dort <b>Einstellungen → Spielstand</b> → Code kopieren, hier einfügen.</p></div>`,
        [{ label: '{check} Verstanden', cls: 'green', fn: () => hidePanel() }]);
    }, 2500);
  }
})();
