'use strict';
/* =====================================================================
   Kapitel 2 – Endbosse
   Level 1–4 jeder Region: gekrönte Riesenform eines Regionsgegners (eigene Angriffe)
   Level 5 jeder Region: eigener Boss – Rán, Hnefi, Eikþyrnir, Níðhöggr
   ===================================================================== */
const K2_LORDS = [
  ['beast', 'krabbe', ['fan', 'tide', 'charge', 'summon', 'ring', 'tide'], '255,140,110', ['krabbe', 'Panzerkrebs Skel']],
  ['beast', 'qualle', ['spiral', 'zapfield', 'teleport', 'ring', 'summon', 'zapfield'], '150,240,255', ['qualle', 'Leuchtqualle Ljós']],
  ['beast', 'aal', ['charge', 'pearls', 'fan', 'tide', 'charge', 'summon'], '120,220,200', ['aal', 'Schlammaal Leirr']],
  ['beast', 'kugelfisch', ['ring', 'pearls', 'slam', 'spiral', 'summon', 'ring'], '255,220,120', ['kugelfisch', 'Igelfisch Broddr']],
  ['ran', null, ['net', 'tide', 'pearls', 'teleport', 'summon', 'spiral', 'net'], '120,230,230', ['aal', 'Hrönn, Ráns Tochter']],
  ['beast', 'eber', ['stampede', 'charge', 'slam', 'summon', 'charge', 'fan'], '255,200,120', ['eber', 'Keiler Hildisvíni']],
  ['beast', 'kraehe', ['feathers', 'crows', 'charge', 'fan', 'teleport', 'feathers'], '200,200,230', ['kraehe', 'Schwatzkrähe Kvakk']],
  ['beast', 'spielstein', ['taflrows', 'ring', 'summon', 'fan', 'taflrows', 'spiral'], '255,220,100', ['spielstein', 'Goldener Springer']],
  ['beast', 'halmling', ['seedstorm', 'teleport', 'fan', 'summon', 'spiral', 'seedstorm'], '200,240,120', ['halmling', 'Ährenwicht Korn']],
  ['hnefi', null, ['taflrows', 'kingmove', 'ring', 'summon', 'beam', 'stampede', 'taflrows'], '255,215,90', ['spielstein', 'Tafl-Turm']],
  ['beast', 'moosling', ['seedstorm', 'slam', 'summon', 'ring', 'roots', 'seedstorm'], '170,230,100', ['moosling', 'Moosbrocken']],
  ['beast', 'irrlicht', ['wisps', 'teleport', 'spiral', 'ring', 'teleport', 'fan'], '216,255,154', ['irrlicht', 'Irrlicht-Schwarm']],
  ['beast', 'rindenwicht', ['roots', 'fan', 'summon', 'meteor', 'roots', 'ring'], '200,160,90', ['rindenwicht', 'Rindenkrieger']],
  ['beast', 'dornhirsch', ['charge', 'antlers', 'fan', 'charge', 'summon', 'ring'], '200,230,120', ['dornhirsch', 'Junghirsch Hjörtr']],
  ['eik', null, ['antlers', 'spring', 'charge', 'seedstorm', 'spring', 'antlers', 'summon'], '160,230,255', ['dornhirsch', 'Dornenbock Þyrnir']],
  ['beast', 'wolkenwidder', ['charge', 'gale', 'ring', 'charge', 'summon', 'fan'], '230,240,255', ['wolkenwidder', 'Sturmwidder']],
  ['beast', 'lichtfalter', ['sunbeams', 'spiral', 'teleport', 'summon', 'fan', 'spiral'], '255,236,170', ['lichtfalter', 'Goldfalter']],
  ['beast', 'sonnenwaechter', ['slam', 'sunbeams', 'fan', 'charge', 'summon', 'ring'], '255,230,140', ['sonnenwaechter', 'Schildmeister Varðr']],
  ['beast', 'hornblaeser', ['horn', 'sunbeams', 'ring', 'summon', 'horn', 'fan'], '255,220,140', ['hornblaeser', 'Hornknappe Ómr']],
  ['nid', null, ['breath', 'shadowdive', 'shadowrain', 'summon', 'breath', 'shadowdive', 'spiral'], '170,110,255', ['wraith', 'Schattenbote']],
];
K2_LORDS.forEach(([look, beast, pats, hz, champ], i) => { LORDS[K2_FIRST + i] = { look: look === 'beast' ? 'k2beast' : 'k2' + look, beast, pats, hz, champ, k2: true }; });
Object.assign(RZ_INTRO, {
  [K2_FIRST + 4]: ['Rán', 'Alles, was ins Meer fällt, gehört mir. Auch du, kleiner Zwerg.'],
  [K2_FIRST + 9]: ['Hnefi', 'Ein Bauer auf meinem Brett? Schachmatt ist dir sicher – äh, Tafl-matt!'],
  [K2_FIRST + 14]: ['Eikþyrnir', 'Aus meinem Geweih fließen alle Flüsse. Du wirst darin ertrinken.'],
  [K2_FIRST + 19]: ['Níðhöggr', 'Ich habe die Wurzeln der Welt zernagt. Dein Bart ist nur ein Häppchen.'],
});

/* ---------- neue Angriffsmuster ---------- */
{
  const _ls = lordStart;
  lordStart = function (e, pat, rage) {
    if (!e.L || !e.L.k2) return _ls(e, pat, rage);
    const a = angTo(e, p), rgb = e.L.hz, bk = CH.bullet;
    const cast = (t, st, fn) => { e.state = 'cast'; e.t = t; e.st = st; e.onTick = fn; };
    const say = (t, c) => addText(e.x, e.y - e.r - 34, t, c || '#fff2b0', true);
    const inR = (x, y) => [clamp(x, R.x + 30, R.x + R.w - 30), clamp(y, R.y + 40, R.y + R.h - 40)];
    const sum = (type, n) => { if (enemies.length < 9) for (let i = 0; i < n; i++) { const s = findSpawn(); spawnEnemy(type, s.x, s.y, 0.6); } };
    switch (pat) {
      case 'tide': { let k = 0; cast(rage ? 2.6 : 2.0, 0.05, () => { // Flutwellen mit Lücke
        addHz({ type: 'wave', x: e.x, y: e.y, r: e.r, spd: 230, w: 22, t: 0.05, dmg: e.dmg, rgb, gap: angTo(e, p) + rand(-0.9, 0.9), gw: 1.0 });
        k++; e.st = 0.85; if (k >= (rage ? 3 : 2)) e.st = 99; }); say('Flutwelle!', '#aef0ff'); break; }
      case 'zapfield': cast(1.8, 0.05, () => { // Stromfeld rund um den Boss und beim Spieler
        for (let i = 0; i < (rage ? 7 : 5); i++) { const [x, y] = inR(p.x + rand(-140, 140), p.y + rand(-140, 140)); addHz({ type: 'circle', x, y, r: 44, t: 0.8 + i * 0.12, dmg: e.dmg, rgb: '150,240,255', spike: true }); }
        say('Glimmstrom!', '#aef0ff'); e.st = 99; }); break;
      case 'pearls': cast(1.6, 0.35, () => { const n = rage ? 10 : 7, o = rand(0, TAU);
        for (let i = 0; i < n; i++) { const b = eb(e.x, e.y, o + i * TAU / n, 120, 12, 'pearl', e.dmg * 0.9, 3); b.split = 4; }
        e.st = 0.7; }); say('Perlenregen!', '#ffe8f8'); break;
      case 'net': cast(1.6, 0.05, () => { // Ráns Netz: Gitter aus Treffern rund um den Spieler, eine Masche bleibt frei
        const gx = Math.floor(rand(0, 3)), gy = Math.floor(rand(0, 3));
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { if (i === gx && j === gy) continue; const [x, y] = inR(p.x + (i - 1) * 64, p.y + (j - 1) * 64); addHz({ type: 'circle', x, y, r: 34, t: 1.0, dmg: e.dmg * 1.1, rgb: '200,190,150', spike: true }); }
        say('Ráns Netz!', '#e8dcb0'); e.st = 99; }); break;
      case 'stampede': cast(2.2, 0.05, () => { // Keiler-Herde rennt in Bahnen durch den Saal
        const lanes = rage ? 4 : 3, used = new Set();
        for (let i = 0; i < lanes; i++) { let y; do { y = R.y + 90 + Math.floor(rand(0, 8)) * (R.h - 160) / 7; } while (used.has(y)); used.add(y);
          const left = Math.random() < 0.5; addHz({ type: 'beam', x: left ? R.x - 20 : R.x + R.w + 20, y, a: left ? 0 : Math.PI, w: 44, t: 0.9 + i * 0.3, dmg: e.dmg * 1.2, rgb: '255,200,120' }); }
        say('Die Herde stürmt!', '#ffd8a0'); sfx('alarm'); e.st = 99; }); break;
      case 'crows': cast(1.0, 0.4, () => { sum('kraehe', rage ? 3 : 2); say('Kraaah!', '#d8d8f0'); e.st = 99; }); break;
      case 'taflrows': { const ph = Math.random() < 0.5 ? 0 : 1; cast(2.4, 0.05, () => { // Spielbrett: erst helle, dann dunkle Felder
        const cols = 7, rows = 10, cw = R.w / cols, chh = (R.h - 40) / rows;
        for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) { const k = (c + r + ph) % 2; if (!rage && (c + r) % 3 === 0) continue;
          addHz({ type: 'circle', x: R.x + (c + 0.5) * cw, y: R.y + 30 + (r + 0.5) * chh, r: Math.min(cw, chh) * 0.42, t: 0.9 + k * 0.9, dmg: e.dmg, rgb: k ? '255,215,90' : '200,150,60', spike: true }); }
        say('Zug um Zug!', '#ffe08a'); e.st = 99; }); break; }
      case 'kingmove': cast(1.4, 0.05, () => { // Hnefi springt wie eine Figur aufs Feld neben dir
        const s = findSpawn(); effects.push({ type: 'ring', x: e.x, y: e.y, r: 80, life: 0.4, max: 0.4, col: rgb });
        const tx = clamp(p.x + (Math.random() < 0.5 ? -110 : 110), R.x + 60, R.x + R.w - 60), ty = clamp(p.y - 90, R.y + 80, R.y + R.h - 100);
        e.x = blockedAt(tx, ty, e.r) ? s.x : tx; e.y = blockedAt(tx, ty, e.r) ? s.y : ty; shake = Math.max(shake, 8);
        for (let i = 0; i < 8; i++) shootE(e, i * Math.PI / 4, 190, 11, 'tafl');
        addHz({ type: 'circle', x: e.x, y: e.y, r: 90, t: 0.6, dmg: e.dmg, rgb }); say('König zieht!', '#ffe08a'); e.st = 99; }); break;
      case 'seedstorm': e.sa = rand(0, TAU); cast(rage ? 2.6 : 2.0, 0, () => { e.sa += 0.45;
        for (let i = 0; i < 3; i++) eb(e.x, e.y, e.sa + i * TAU / 3, 150, 7, CH.k2 === 'hain' ? 'spore' : 'seed', e.dmg * 0.7, 5); e.st = 0.1; }); say(CH.k2 === 'hain' ? 'Sporenwolke!' : 'Samensturm!', '#d8ff9a'); break;
      case 'wisps': cast(1.0, 0.4, () => { sum('irrlicht', rage ? 3 : 2); say('Folgt dem Licht …', '#e8ffc0'); e.st = 99; }); break;
      case 'antlers': { const dir = Math.random() < 0.5 ? 1 : -1; let k = 0; cast(rage ? 2.4 : 2.0, 0.12, () => { // Geweih-Fegen: zwei Strahlen drehen sich
        for (const o of [0, Math.PI]) addHz({ type: 'beam', x: e.x, y: e.y, a: a + o + dir * k * 0.28, w: 26, t: 0.55, dmg: e.dmg, rgb });
        k++; e.st = rage ? 0.13 : 0.18; if (k > 9) e.st = 99; }); say('Geweihsturm!', '#d8ffa0'); break; }
      case 'spring': cast(2.2, 0.05, () => { // Quellen brechen auf (aus Eikþyrnirs Geweih fließen die Flüsse)
        for (let i = 0; i < (rage ? 9 : 6); i++) { const [x, y] = inR(p.x + rand(-180, 180), p.y + rand(-200, 160)); addHz({ type: 'circle', x, y, r: 40, t: 0.7 + i * 0.16, dmg: e.dmg, rgb: '160,230,255', ring: 0 }); }
        say('Die Quellen erwachen!', '#bfeeff'); e.st = 99; }); break;
      case 'sunbeams': { let k = 0; const o = rand(0, TAU); cast(rage ? 2.6 : 2.1, 0.05, () => { // Sonnenstrahlen in Kreuzform, drehend
        for (let i = 0; i < 4; i++) addHz({ type: 'beam', x: e.x, y: e.y, a: o + i * Math.PI / 2 + k * 0.22, w: 24, t: 0.7, dmg: e.dmg, rgb: '255,236,170' });
        k++; e.st = 0.35; if (k >= (rage ? 5 : 3)) e.st = 99; }); say('Sonnenkreuz!', '#fff0b0'); break; }
      case 'breath': cast(rage ? 2.4 : 1.9, 0.1, () => { // Drachenatem: Fächer aus Schattenfeuer
        const aa = angTo(e, p); for (let i = -3; i <= 3; i++) eb(e.x, e.y - 10, aa + i * 0.12 + rand(-0.04, 0.04), 230 + rand(-20, 20), 9, 'shadow', e.dmg * 0.75, 3);
        e.st = 0.12; }); say('Schattenatem!', '#d8b0ff'); break;
      case 'shadowdive': { let k = 0; cast(2.0, 0.05, () => { // taucht in die Wolken und stürzt in Bahnen herab
        if (k++) { e.alpha = 1; e.st = 99; return; }
        e.alpha = 0.25; const n = rage ? 4 : 3;
        for (let i = 0; i < n; i++) { const x = clamp(p.x + (i - (n - 1) / 2) * 90 + rand(-20, 20), R.x + 40, R.x + R.w - 40); addHz({ type: 'beam', x, y: R.y - 20, a: Math.PI / 2, w: 50, t: 1.0 + i * 0.25, dmg: e.dmg * 1.2, rgb: '170,110,255' }); }
        say('Níðhöggr taucht ab!', '#c8a0ff'); sfx('alarm'); e.st = 1.6; }); break; }
      case 'shadowrain': cast(2.2, 0.05, () => {
        for (let i = 0; i < (rage ? 12 : 8); i++) { const [x, y] = inR(p.x + rand(-200, 200), p.y + rand(-220, 200)); addHz({ type: 'circle', x, y, r: 38, t: 0.8 + i * 0.12, dmg: e.dmg, rgb: '170,110,255', fall: true }); }
        say('Schuppenregen!', '#c8a0ff'); e.st = 99; }); break;
      default: return _ls(e, pat, rage);
    }
  };
}

/* ---------- Zeichnungen ---------- */
{
  const _dl = drawLord;
  drawLord = function (e, fl) {
    const L = e.L; if (!L || !L.k2) return _dl(e, fl);
    const t = time + e.seed, angry = e.state === 'aim' || e.state === 'charge' || e.state === 'cast';
    ctx.globalAlpha *= e.alpha === undefined ? 1 : e.alpha; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${L.hz},${0.14 + Math.sin(t * 3) * 0.06})`; circ(ctx, 0, 0, 72); ctx.restore();
    const F = c => fl ? '#ffffff' : c;
    if (L.look === 'k2beast') return k2DrawBeast(e, L, fl, t, angry);
    ({ k2ran: k2DrawRan, k2hnefi: k2DrawHnefi, k2eik: k2DrawEik, k2nid: k2DrawNid })[L.look](e, F, angry, t);
  };
}
function k2Crown(x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-9, 4); ctx.lineTo(-10, -5); ctx.lineTo(-5, -1); ctx.lineTo(0, -8); ctx.lineTo(5, -1); ctx.lineTo(10, -5); ctx.lineTo(9, 4); ctx.closePath();
  ctx.lineWidth = 1.4; fs(ctx, '#ffd040', OL); ctx.fillStyle = col; circ(ctx, 0, 0.5, 1.8); ctx.fillStyle = '#ffffff'; circ(ctx, -5, 1, 1); circ(ctx, 5, 1, 1);
  ctx.restore();
}
function k2DrawBeast(e, L, fl, t, angry) {
  const fake = Object.assign({}, e, { r: 16, state: e.state === 'charge' ? 'rush' : e.state === 'cast' ? (L.beast === 'krabbe' ? 'snap' : 'pop') : e.state, ang: e.ang, inf: e.state === 'cast' ? 0.8 : 0.2, zap: e.state === 'cast' ? 0.5 : 0, hide: 0, blow: e.state === 'cast' ? 0.3 : 0, throwT: e.state === 'cast' ? 0.2 : 0, fa: 1 });
  ctx.save(); ctx.scale(2.5, 2.5);
  try { XDRAW[L.beast](fake, fl); } catch (err) { /* ignore */ }
  ctx.restore();
  const cy = { krabbe: -40, qualle: -42, aal: -24, kugelfisch: -46, eber: -32, kraehe: -24, spielstein: -60, halmling: -50, moosling: -44, irrlicht: -42, rindenwicht: -44, dornhirsch: -56, wolkenwidder: -40, lichtfalter: -34, sonnenwaechter: -64, hornblaeser: -56 }[L.beast] || -44;
  k2Crown(0, cy + Math.sin(t * 2) * 1.5, 1.4, `rgb(${L.hz})`);
  if (angry) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${L.hz},.6)`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 50 + Math.sin(t * 20) * 3, 0, TAU); ctx.stroke(); ctx.restore(); }
}
function k2DrawRan(e, F, angry, t) { // Rán: Meeresriesin mit Netz, Tanghaar und Muschelkrone
  const sw = Math.sin(t * 1.6) * 3;
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ell(ctx, 0, 40, 40, 10);
  // Netz hinter ihr
  ctx.save(); ctx.strokeStyle = F('rgba(220,210,170,.7)'); ctx.lineWidth = 1.2; ctx.translate(26, -4); ctx.rotate(0.2 + Math.sin(t) * 0.08);
  for (let i = -3; i <= 3; i++) { ln(ctx, i * 8, -26, i * 9, 30); } for (let j = -3; j <= 3; j++) { ctx.beginPath(); ctx.moveTo(-26, j * 9); ctx.quadraticCurveTo(0, j * 9 + 5, 28, j * 9); ctx.stroke(); }
  ctx.fillStyle = F('#e8d8b0'); for (let i = -3; i <= 3; i++) circ(ctx, i * 9, 31, 2.4); ctx.restore();
  // Kleid aus Wellen
  ctx.beginPath(); ctx.moveTo(-20, -6); ctx.quadraticCurveTo(-30 + sw, 20, -34 + sw, 38);
  for (let k = 0; k <= 8; k++) ctx.quadraticCurveTo(-34 + k * 8.5 + 4 + sw, 32 + (k % 2 ? 0 : 8), -34 + (k + 1) * 8.5 + sw, 38);
  ctx.quadraticCurveTo(30 + sw, 20, 20, -6); ctx.closePath(); ctx.lineWidth = 2; fs(ctx, F(k2Lg(0, -6, 0, 40, '#2a8a9a', '#0e3a4a')), OL);
  ctx.strokeStyle = 'rgba(200,250,255,.35)'; ctx.lineWidth = 1.4; for (const y of [10, 22]) { ctx.beginPath(); for (let x = -26; x <= 26; x += 4) ctx.lineTo(x + sw * 0.5, y + Math.sin(x * 0.4 + t * 3) * 2); ctx.stroke(); }
  // Oberkörper
  rr(ctx, -15, -30, 30, 28, 10); ctx.lineWidth = 2; fs(ctx, F('#7ab8b0'), OL);
  ctx.fillStyle = F('#e8d8c8'); for (const x of [-7, 0, 7]) { ctx.beginPath(); ctx.arc(x, -14, 3, 0, TAU); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 0.8; ctx.stroke(); }
  // Arme
  ctx.strokeStyle = OL; ctx.lineWidth = 7; ln(ctx, -14, -24, -28, -8 + (angry ? -10 : 0)); ln(ctx, 14, -24, 26, -10);
  ctx.strokeStyle = F('#9ad0c8'); ctx.lineWidth = 4.6; ln(ctx, -14, -24, -28, -8 + (angry ? -10 : 0)); ln(ctx, 14, -24, 26, -10);
  // Kopf
  ctx.beginPath(); ctx.arc(0, -42, 13, 0, TAU); ctx.lineWidth = 2; fs(ctx, F('#a8dcd4'), OL);
  // Tanghaar
  ctx.lineWidth = 3.4; for (let i = 0; i < 9; i++) { const x = -14 + i * 3.5; ctx.strokeStyle = F(i % 2 ? '#2a6a3a' : '#3a8a4a'); ctx.beginPath(); ctx.moveTo(x, -50); ctx.quadraticCurveTo(x * 1.6 + Math.sin(t * 2 + i) * 4, -30, x * 1.7 + Math.sin(t * 2 + i) * 6, -10 + (i % 3) * 4); ctx.stroke(); }
  // Muschelkrone
  for (let i = -2; i <= 2; i++) { ctx.save(); ctx.translate(i * 6, -56 + Math.abs(i) * 2); ctx.rotate(i * 0.25); ctx.beginPath(); ctx.moveTo(0, 3); for (let k = 0; k <= 6; k++) { const a = Math.PI + k * Math.PI / 6; ctx.lineTo(Math.cos(a) * 5, Math.sin(a) * 6); } ctx.closePath(); ctx.lineWidth = 1; fs(ctx, F(i ? '#f0d8c0' : '#ffd8e8'), OL); ctx.restore(); }
  ctx.fillStyle = F('#ffffff'); circ(ctx, 0, -60, 2.6);
  // Gesicht
  ctx.fillStyle = angry ? '#ffe070' : '#1a3a3a'; ell(ctx, -5, -42, 2.4, angry ? 1.6 : 2.4); ell(ctx, 5, -42, 2.4, angry ? 1.6 : 2.4);
  ctx.strokeStyle = '#1a3a3a'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, -36, 4, angry ? Math.PI + 0.4 : 0.3, angry ? -0.4 : Math.PI - 0.3); ctx.stroke();
}
function k2DrawHnefi(e, F, angry, t) { // Hnefi: riesige goldene Königsfigur des Tafl-Spiels
  const bob = Math.sin(t * 2) * 2;
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ell(ctx, 0, 42, 36, 10);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const a = t * 0.8 + i * Math.PI / 2; ctx.fillStyle = 'rgba(255,220,100,.5)'; circ(ctx, Math.cos(a) * 48, 20 + Math.sin(a) * 12, 4); } ctx.restore();
  ctx.translate(0, bob);
  ctx.beginPath(); ctx.ellipse(0, 36, 32, 9, 0, 0, TAU); ctx.lineWidth = 2; fs(ctx, F('#b8901e'), OL);
  ctx.beginPath(); ctx.ellipse(0, 30, 27, 8, 0, 0, TAU); fs(ctx, F('#ffd850'), OL);
  ctx.beginPath(); ctx.moveTo(-22, 30); ctx.lineTo(-15, -14); ctx.lineTo(15, -14); ctx.lineTo(22, 30); ctx.closePath(); fs(ctx, F(k2Lg(-22, 0, 22, 0, '#a8801a', '#ffe680', '#ffd040', '#a8801a')), OL);
  ctx.save(); ctx.strokeStyle = angry ? '#ff7a2a' : '#7a5008'; ctx.lineWidth = 2.2; drawRune(ctx, 7, 0, 10, 1.4); ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, -16, 19, 6, 0, 0, TAU); fs(ctx, F('#ffd850'), OL);
  ctx.beginPath(); ctx.arc(0, -30, 14, 0, TAU); fs(ctx, F(k2Lg(-14, -44, 14, -16, '#fff0a0', '#e0b030')), OL);
  // Gesicht: eingelegte Runen-Augen
  ctx.fillStyle = angry ? '#ff5a2a' : '#5a3a08'; ctx.fillRect(-7, -33, 5, 2.4); ctx.fillRect(2, -33, 5, 2.4);
  if (angry) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,120,40,.6)'; circ(ctx, -4.5, -32, 4); circ(ctx, 4.5, -32, 4); ctx.restore(); }
  ctx.strokeStyle = '#5a3a08'; ctx.lineWidth = 1.4; ln(ctx, -4, -24, 4, -24);
  // Krone mit Kreuzknauf (Hnefi = König)
  ctx.beginPath(); ctx.moveTo(-13, -40); ctx.lineTo(-14, -52); ctx.lineTo(-7, -46); ctx.lineTo(0, -56); ctx.lineTo(7, -46); ctx.lineTo(14, -52); ctx.lineTo(13, -40); ctx.closePath(); fs(ctx, F('#ffe070'), OL);
  ctx.fillStyle = F('#ffffff'); rr(ctx, -2, -68, 4, 12, 1); ctx.fill(); rr(ctx, -6, -64, 12, 4, 1); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 1; ctx.strokeRect(-2, -68, 4, 12);
  for (const [x, c] of [[-8, '#ff5a5a'], [0, '#5ab0ff'], [8, '#6ae06a']]) { ctx.fillStyle = c; circ(ctx, x, -44, 2); }
  ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(-10, -8, 3, 34);
}
function k2DrawEik(e, F, angry, t) { // Eikþyrnir: riesiger Hirsch, aus dessen Geweih Wasser rinnt
  const ch = e.state === 'charge', ang = ch || e.state === 'aim' ? e.ang : angTo(e, p), T = t * (ch ? 14 : 5);
  ctx.scale(Math.cos(ang) >= 0 ? 1 : -1, 1);
  ctx.fillStyle = 'rgba(0,0,0,.32)'; ell(ctx, 0, 42, 46, 11);
  for (const [x, k] of [[-24, 0], [-14, 2], [16, 1], [26, 3]]) { ctx.strokeStyle = OL; ctx.lineWidth = 8; ln(ctx, x, 12, x + Math.sin(T + k) * 6, 42); ctx.strokeStyle = F('#8a6a44'); ctx.lineWidth = 5.4; ln(ctx, x, 12, x + Math.sin(T + k) * 6, 41); ctx.fillStyle = '#2a1a0a'; ell(ctx, x + Math.sin(T + k) * 6, 42, 4, 2); }
  ctx.beginPath(); ctx.ellipse(0, 2, 36, 19, 0, 0, TAU); ctx.lineWidth = 2.2; fs(ctx, F(k2Lg(0, -18, 0, 20, '#c89a64', '#8a6038')), OL);
  ctx.fillStyle = 'rgba(255,255,240,.45)'; for (const [x, y] of [[-18, -6], [-8, -10], [4, -8], [-12, 2], [10, -2]]) circ(ctx, x, y, 2.4);
  ctx.beginPath(); ctx.moveTo(22, -8); ctx.quadraticCurveTo(30, -26, 34, -30); ctx.lineTo(44, -24); ctx.quadraticCurveTo(40, -8, 32, 6); ctx.closePath(); fs(ctx, F('#b88a58'), OL);
  const hy = ch ? -16 : -34; ctx.beginPath(); ctx.ellipse(42, hy, 13, 9, 0.35, 0, TAU); fs(ctx, F('#c8a070'), OL);
  ctx.fillStyle = '#2a1a0a'; circ(ctx, 53, hy + 4, 2); ctx.fillStyle = angry ? '#9af0ff' : '#1a1a1a'; circ(ctx, 44, hy - 3, 2.4);
  if (angry) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(150,240,255,.6)'; circ(ctx, 44, hy - 3, 5); ctx.restore(); }
  // Geweih wie Baumkronen
  ctx.lineCap = 'round';
  for (const s of [0, 1]) { const bx = 36 + s * 6, by = hy - 8;
    const br = (x, y, a, l, w, d) => { const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; ctx.strokeStyle = OL; ctx.lineWidth = w + 1.6; ln(ctx, x, y, x2, y2); ctx.strokeStyle = F('#e8dcc0'); ctx.lineWidth = w; ln(ctx, x, y, x2, y2);
      if (d > 0) { br(x2, y2, a - 0.45, l * 0.72, w * 0.72, d - 1); br(x2, y2, a + 0.4, l * 0.7, w * 0.72, d - 1); }
      else { ctx.fillStyle = F('#6ab83a'); circ(ctx, x2, y2, 2.6); } };
    br(bx, by, -Math.PI / 2 - 0.5 + s * 0.4, 16, 4, 3); }
  // Wasser rinnt aus dem Geweih
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const x = 20 + i * 7, y = hy - 30 + ((t * 60 + i * 13) % 50); ctx.fillStyle = `rgba(150,230,255,${0.7 - ((t * 60 + i * 13) % 50) / 80})`; ell(ctx, x, y, 1.6, 3); } ctx.restore();
  ctx.fillStyle = 'rgba(120,200,80,.7)'; for (const [x, y] of [[-20, -15], [-6, -18], [10, -16]]) { ctx.beginPath(); ctx.ellipse(x, y, 5, 2.4, -0.3, 0, TAU); ctx.fill(); }
}
function k2DrawNid(e, F, angry, t) { // Níðhöggr: dunkler Drache mit Schwingen, flatternd
  const fl = Math.sin(t * 4) * 0.35, bob = Math.sin(t * 2) * 4;
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ell(ctx, 0, 46, 44, 10);
  ctx.translate(0, -6 + bob);
  // Schwingen
  for (const s of [-1, 1]) { ctx.save(); ctx.scale(s, 1); ctx.rotate(-fl * 0.6);
    ctx.beginPath(); ctx.moveTo(8, -10); ctx.lineTo(40, -44); ctx.lineTo(70, -30); ctx.quadraticCurveTo(58, -18, 62, -4); ctx.quadraticCurveTo(48, -10, 46, 2); ctx.quadraticCurveTo(32, -6, 28, 8); ctx.quadraticCurveTo(18, 0, 8, 6); ctx.closePath();
    ctx.lineWidth = 2; fs(ctx, F(k2Lg(8, -40, 60, 10, '#3a2058', '#1a0e2a')), OL);
    ctx.strokeStyle = F('#5a3a80'); ctx.lineWidth = 2.2; ln(ctx, 8, -10, 40, -44); ln(ctx, 40, -44, 62, -4); ln(ctx, 40, -44, 46, 2); ln(ctx, 40, -44, 28, 8);
    ctx.restore(); }
  // Schwanz
  ctx.strokeStyle = OL; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(0, 18); ctx.quadraticCurveTo(-30 + Math.sin(t * 2) * 8, 40, -50, 30 + Math.sin(t * 2.4) * 8); ctx.stroke();
  ctx.strokeStyle = F('#2a1840'); ctx.lineWidth = 8; ctx.stroke();
  ctx.fillStyle = F('#7a4ab0'); ctx.beginPath(); const tx = -50, ty = 30 + Math.sin(t * 2.4) * 8; ctx.moveTo(tx, ty); ctx.lineTo(tx - 10, ty - 6); ctx.lineTo(tx - 6, ty + 6); ctx.fill();
  // Körper
  ctx.beginPath(); ctx.ellipse(0, 6, 20, 24, 0, 0, TAU); ctx.lineWidth = 2.2; fs(ctx, F(k2Lg(0, -18, 0, 30, '#3a2a58', '#160c24')), OL);
  ctx.fillStyle = F('#6a4a90'); for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(0, -8 + i * 7, 9 - i * 0.6, 3, 0, 0, TAU); ctx.fill(); }
  // Hals & Kopf
  ctx.strokeStyle = OL; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, -12); ctx.quadraticCurveTo(4, -30, 0, -40); ctx.stroke(); ctx.strokeStyle = F('#2a1a44'); ctx.lineWidth = 9; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-12, -44); ctx.quadraticCurveTo(0, -58, 12, -44); ctx.lineTo(8, -30); ctx.quadraticCurveTo(0, -26, -8, -30); ctx.closePath(); fs(ctx, F('#3a2a58'), OL);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 7, -50); ctx.quadraticCurveTo(s * 16, -62, s * 20, -70); ctx.quadraticCurveTo(s * 12, -60, s * 3, -52); fs(ctx, F('#c8b8e0'), OL); }
  ctx.fillStyle = angry ? '#ff5a3a' : '#c890ff'; ell(ctx, -5, -42, 2.6, 1.6); ell(ctx, 5, -42, 2.6, 1.6);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = angry ? 'rgba(255,90,60,.5)' : 'rgba(200,140,255,.45)'; circ(ctx, -5, -42, 5); circ(ctx, 5, -42, 5);
  if (angry) { ctx.fillStyle = 'rgba(190,120,255,.5)'; for (let i = 0; i < 4; i++) circ(ctx, Math.sin(t * 9 + i) * 4, -28 + i * 3, 3 - i * 0.5); } ctx.restore();
  ctx.fillStyle = '#fff'; for (const x of [-5, -2, 2, 5]) { ctx.beginPath(); ctx.moveTo(x - 1, -31); ctx.lineTo(x, -28); ctx.lineTo(x + 1, -31); ctx.fill(); }
}
