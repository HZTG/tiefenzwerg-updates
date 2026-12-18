/* Tiefenzwerg Web-Version: offline spielbar, aktualisiert sich selbst.
   VERSION und FILES werden von release.sh eingetragen. */
const VERSION = '114-0b29a3cabe';
const FILES = ["absicherung.js", "aliens71.js", "art.js", "atze.js", "automaten.js", "balance.js", "balance71.js", "balance712.js", "balance77.js", "bananenboss.js", "baum.js", "baum74.js", "begleiter.js", "bong711.js", "bosse2.js", "bosses.js", "bosswaffen.js", "cheat2.js", "cheatplus.js", "cloud.js", "design.js", "einstellungen.js", "endlos2.js", "extras.js", "fix71.js", "fixes73.js", "fonts/OFL.txt", "fonts/grenze-gotisch-latin-600-normal.woff2", "fonts/grenze-gotisch-latin-800-normal.woff2", "fonts/grenze-latin-400-normal.woff2", "fonts/grenze-latin-600-normal.woff2", "fonts/grenze-latin-700-normal.woff2", "fonts/grenze-latin-800-normal.woff2", "fonts/grenze-latin-900-normal.woff2", "fortschritt.js", "frauen.js", "game.js", "geschenke.js", "glanz.js", "gluecksspiel.js", "goetter.js", "goettlich.js", "heal712.js", "herkunft.js", "hermes.js", "hermes2.js", "hermes3.js", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "index.html", "k2_bosse.js", "k2_daten.js", "k2_gegner.js", "k2_karten.js", "k2_kulissen.js", "k2_zonen.js", "karten.js", "klingen.js", "komfort.js", "komfort2.js", "kosm712.js", "kosmetik.js", "kulissen.js", "lager.js", "leistung.js", "login.js", "magnus.js", "magnus711.js", "manifest.webmanifest", "max712.js", "menu.js", "menus72.js", "mimic.js", "minispiele.js", "mjoelnir.js", "mythisch.js", "navicons.js", "paket67.js", "paket_e.js", "paket_f.js", "paket_g.js", "paketc.js", "paketd.js", "pakete.js", "paketf.js", "paketh.js", "perf71.js", "pixelbogen.js", "pufferfisch.js", "raeume.js", "rangliste.js", "ratatoskr.js", "riesen.js", "ritual.js", "runen.js", "runen2.js", "runentags.js", "schatten.js", "schatten2.js", "schmiede.js", "seltenheit.js", "setknopf.js", "settings.js", "skins.js", "skins2.js", "spielstand.js", "sprungvorschau.js", "start75.js", "statistik2.js", "sternauge.js", "stil67.js", "stil68.js", "stil71.css", "stil71.js", "stil77.css", "style.css", "svea71.js", "taeglich.js", "tagesboss.js", "tagesboss2.js", "takt76.js", "takt80.js", "tausch.js", "themes.js", "truhen.js", "truhen2.js", "truhen71.js", "truhen711.js", "truhen712.js", "update.js", "version.js", "verteilen.js", "waffen.js", "waffenformen.js", "walzen.js", "web.js", "wunsch_a.js", "zonen.js"];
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
