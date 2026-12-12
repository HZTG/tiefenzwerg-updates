/* Tiefenzwerg Web-Version: offline spielbar, aktualisiert sich selbst.
   VERSION und FILES werden von release.sh eingetragen. */
const VERSION = '76-986c8bc171';
const FILES = ["art.js", "atze.js", "automaten.js", "balance.js", "bananenboss.js", "baum.js", "begleiter.js", "bosse2.js", "bosses.js", "bosswaffen.js", "cheatplus.js", "design.js", "einstellungen.js", "endlos2.js", "extras.js", "fortschritt.js", "frauen.js", "game.js", "glanz.js", "gluecksspiel.js", "goetter.js", "herkunft.js", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "index.html", "k2_bosse.js", "k2_daten.js", "k2_gegner.js", "k2_karten.js", "k2_kulissen.js", "k2_zonen.js", "karten.js", "komfort.js", "komfort2.js", "kosmetik.js", "kulissen.js", "lager.js", "leistung.js", "login.js", "manifest.webmanifest", "menu.js", "minispiele.js", "mythisch.js", "navicons.js", "paketd.js", "pakete.js", "paketf.js", "paketh.js", "pixelbogen.js", "raeume.js", "rangliste.js", "riesen.js", "ritual.js", "runen.js", "runen2.js", "runentags.js", "schmiede.js", "settings.js", "skins.js", "skins2.js", "spielstand.js", "sprungvorschau.js", "statistik2.js", "sternauge.js", "style.css", "taeglich.js", "tagesboss.js", "themes.js", "truhen.js", "truhen2.js", "update.js", "version.js", "verteilen.js", "waffen.js", "waffenformen.js", "walzen.js", "web.js", "zonen.js"];
const CACHE = 'tiefenzwerg-' + VERSION;
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./'].concat(FILES))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('tiefenzwerg-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return; // Rangliste & Update-Infos gehen direkt ins Netz
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
    if (res.ok && res.type === 'basic') { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
    return res;
  }).catch(() => caches.match('./'))));
});
