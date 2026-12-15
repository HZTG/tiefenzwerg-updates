'use strict';
/* ================= 7.4: Ratatöskr – das Eichhörnchen von Yggdrasil als Maskottchen ================= */

/* ---------- Zeichnung (Füße bei 0/0, ca. 44 Einheiten hoch, Blick nach rechts bei face = 1) ---------- */
function ratDraw(g, x, y, s, t, face = 1, pose = {}) {
  const OLc = typeof OL !== 'undefined' ? OL : '#1a0f08';
  const F1 = '#c8642a', F2 = '#8a3a14', F3 = '#f0a060', BELLY = '#ffe2b8';
  const tw = Math.sin(t * 2.2) * 0.12 + (pose.flick || 0), br = Math.sin(t * 3.1) * 0.6, blink = (t % 4.3) < 0.12;
  const hop = pose.hop || 0;
  g.save(); g.translate(x, y - hop); g.scale(s * face, s); g.lineJoin = 'round'; g.lineCap = 'round';
  const fs2 = (fill, lw = 1.3) => { g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = OLc; g.stroke(); };
  // Schatten
  if (!pose.noShadow) { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(0, 0.5 + hop / s, 11, 2.4, 0, 0, Math.PI * 2); g.fill(); }
  // Schwanz – großes buschiges S
  g.save(); g.translate(-7, -6); g.rotate(-0.15 + tw);
  const tail = () => { g.beginPath(); g.moveTo(0, 2); g.bezierCurveTo(-14, 2, -18, -14, -10, -24); g.bezierCurveTo(-4, -32, 8, -34, 10, -26); g.bezierCurveTo(11, -20, 4, -19, 2, -23);
    g.bezierCurveTo(-1, -26, -8, -22, -6, -14); g.bezierCurveTo(-4, -8, 2, -4, 4, -2); g.closePath(); };
  tail(); fs2(F1, 1.4);
  g.save(); tail(); g.clip(); g.fillStyle = F3; g.beginPath(); g.ellipse(-6, -20, 5, 9, -0.4, 0, Math.PI * 2); g.fill();
  g.strokeStyle = F2; g.lineWidth = 1; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-12 + i * 2.5, -4 - i * 4); g.lineTo(-9 + i * 2.5, -7 - i * 4); g.stroke(); } g.restore();
  // Fell-Zotteln am Schwanzrand (weich, in Fellfarbe)
  g.save(); tail(); g.clip(); g.strokeStyle = 'rgba(255,200,140,.55)'; g.lineWidth = 0.9;
  for (let i = 0; i < 9; i++) { const a = 2.2 + i * 0.42, r = 9 + (i % 2) * 2; g.beginPath(); g.moveTo(-4 + Math.cos(a) * (r - 4), -16 + Math.sin(a) * (r - 4)); g.lineTo(-4 + Math.cos(a) * r, -16 + Math.sin(a) * r); g.stroke(); } g.restore();
  g.restore();
  // Hinterbein
  g.beginPath(); g.ellipse(-3, -4, 6.5, 5, -0.3, 0, Math.PI * 2); fs2(F1);
  g.beginPath(); g.ellipse(1, -0.8, 4.5, 1.8, 0, 0, Math.PI * 2); fs2(F2, 1.1);
  // Körper
  g.beginPath(); g.ellipse(1, -11, 7.5, 9.5, 0.15, 0, Math.PI * 2); fs2(F1);
  g.save(); g.beginPath(); g.ellipse(1, -11, 7.5, 9.5, 0.15, 0, Math.PI * 2); g.clip(); g.fillStyle = BELLY; g.beginPath(); g.ellipse(5, -10, 4.5, 8, 0.15, 0, Math.PI * 2); g.fill(); g.restore();
  // Boten-Tasche mit Rune (Ratatöskr trägt Botschaften den Weltenbaum hinauf und hinab)
  g.strokeStyle = '#2a5a9a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(5, -19); g.lineTo(-4, -6); g.stroke();
  g.beginPath(); g.roundRect ? g.roundRect(-8, -9, 7, 6, 1.2) : g.rect(-8, -9, 7, 6); fs2('#7a4a24', 1.1);
  g.strokeStyle = '#9ae8ff'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-4.5, -4.2); g.lineTo(-4.5, -7.8); g.moveTo(-6, -7.6); g.lineTo(-4.5, -6.2); g.lineTo(-3, -7.6); g.stroke();
  // Vorderpfoten mit Schriftrolle oder Eichel
  if (pose.scroll) { g.save(); g.translate(8, -12); g.rotate(-0.3); g.beginPath(); g.rect(-1.5, -4, 3, 8); fs2('#f4e8c8', 0.9); g.beginPath(); g.ellipse(0, -4, 2, 0.9, 0, 0, Math.PI * 2); fs2('#d8c090', 0.8); g.restore(); }
  else { g.beginPath(); g.ellipse(9, -11.5, 2.6, 3, 0, 0, Math.PI * 2); fs2('#a86a2a', 1); g.beginPath(); g.ellipse(9, -14, 3, 1.6, 0, 0, Math.PI * 2); fs2('#6a3a14', 1); }
  for (const dx of [6.5, 10]) { g.beginPath(); g.ellipse(dx, -10, 1.8, 1.4, 0, 0, Math.PI * 2); fs2(F1, 0.9); }
  // Kopf
  g.save(); g.translate(4, -22); g.rotate(Math.sin(t * 1.3) * 0.06 + (pose.tilt || 0));
  // Ohren mit Pinseln
  for (const [ex, ea] of [[-3.5, -0.35], [2, 0.15]]) { g.save(); g.translate(ex, -5.5); g.rotate(ea + (ex < 0 ? br * 0.05 : 0));
    g.beginPath(); g.moveTo(-2.4, 1); g.quadraticCurveTo(-1.5, -6, 0, -7); g.quadraticCurveTo(1.6, -5, 2.4, 1); g.closePath(); fs2(F1, 1.1);
    g.beginPath(); g.moveTo(-1, 0); g.quadraticCurveTo(-0.6, -4, 0, -4.8); g.quadraticCurveTo(0.8, -3.5, 1, 0); g.closePath(); g.fillStyle = '#e88a6a'; g.fill();
    g.strokeStyle = F2; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -7); g.lineTo(-1, -10); g.moveTo(0, -7); g.lineTo(0.8, -10.5); g.moveTo(0, -7); g.lineTo(2, -9.5); g.stroke(); g.restore(); }
  g.beginPath(); g.ellipse(0, 0, 7, 6.2, 0, 0, Math.PI * 2); fs2(F1, 1.3);
  g.beginPath(); g.ellipse(4.2, 2, 3.8, 2.8, 0.1, 0, Math.PI * 2); g.fillStyle = BELLY; g.fill();
  g.beginPath(); g.ellipse(-3, 2.2, 1.8, 1.1, 0, 0, Math.PI * 2); g.fillStyle = 'rgba(255,120,120,.45)'; g.fill();
  // Auge
  if (blink) { g.strokeStyle = OLc; g.lineWidth = 1.1; g.beginPath(); g.moveTo(0.4, -1); g.quadraticCurveTo(2, 0, 3.6, -1); g.stroke(); }
  else { g.beginPath(); g.ellipse(2, -1, 2.1, 2.5, 0, 0, Math.PI * 2); g.fillStyle = OLc; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(2.6, -1.9, 0.8, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(1.4, -0.2, 0.35, 0, Math.PI * 2); g.fill(); }
  // Nase, Mund, Zähnchen
  g.beginPath(); g.ellipse(7, 1.2, 1.2, 0.9, 0, 0, Math.PI * 2); g.fillStyle = '#3a1a10'; g.fill();
  g.strokeStyle = OLc; g.lineWidth = 0.8; g.beginPath(); g.moveTo(7, 2); g.quadraticCurveTo(6, 3.8, 4.4, 3.4); g.stroke();
  if (pose.talk) { g.fillStyle = '#fff'; g.fillRect(5.2, 3.2, 1.4, 1.5 + Math.abs(Math.sin(t * 14)) * 0.8); }
  g.strokeStyle = 'rgba(60,30,10,.6)'; g.lineWidth = 0.5; for (const dy of [-0.5, 1.2]) { g.beginPath(); g.moveTo(6.8, 1.6); g.lineTo(10.5, 1 + dy); g.stroke(); }
  g.restore();
  g.restore();
}

/* ---------- Sprüche: Tipps passend zum Spielstand + Klatsch aus Yggdrasil ---------- */
const RAT_GOSSIP = [
  'Der Adler oben in der Krone sagt, du hackst wie ein Troll. Ich hab’s ihm natürlich nicht geglaubt!',
  'Nidhöggr unten an den Wurzeln lässt ausrichten: Er hat Hunger. Wie immer.',
  'Ich renn den Weltenbaum jeden Tag hundertmal hoch und runter. Du schaffst bestimmt ein Level mehr!',
  'Gerüchte aus Asgard: Thor hat seinen eigenen Automaten im Glücksspiel aufgestellt!',
  'Hermes ist schnell. Aber ich bin schneller. Sag ihm das bloß nicht!',
  'Psst … in den Tiefen soll es Truhen geben, die noch kein Zwerg geöffnet hat.',
  'Die Nornen flüstern, dass heute ein guter Tag für legendäre Funde ist.',
  'Eichel gefunden! … Ach nein, nur ein Runenstein. Auch gut.',
  'Wusstest du? Jeder Begleiter hat eine eigene Fähigkeit im Kampf.',
  'Ich trage Botschaften zwischen allen neun Welten. Und manchmal auch Klatsch.',
];
function ratTips() {
  const T = [];
  try {
    if (!(save.rl && save.rl.name)) T.push('Du stehst noch nicht in der Rangliste! Tipp oben auf die Rangliste und trag deinen Namen ein.');
    if (typeof slotFreeReady === 'function' && slotFreeReady()) T.push('Im Glücksspiel wartet heute ein Gratis-Dreh auf dich!');
    if (typeof hxMedals === 'function' && typeof HM !== 'undefined') T.push('Im Botenlauf gibt’s Medaillen, wenn du schneller als die Eilboten-Zeit bist.');
    if (typeof petOwned === 'function' && !petOwned('ratatoskr')) T.push(save.ratNuts ? `Du hast schon ${save.ratNuts} von ${RAT_NEED} Goldeicheln! Noch ${RAT_NEED - save.ratNuts}, dann komm ich als Begleiter mit.` : `Manchmal flitze ich in den Minen durch einen Raum und lasse eine Goldeichel fallen. Sammle ${RAT_NEED} – dann komm ich als Begleiter mit!`);
    else if (save.petOn !== 'ratatoskr') T.push('Nimm mich doch mal als Begleiter mit! Ich werfe mit Eicheln – und die goldenen springen weiter.');
    if (save.pets && save.pets.length && !save.petOn) T.push('Du hast einen Begleiter, nimmst ihn aber nicht mit! In der Garderobe kannst du ihn ausrüsten.');
  } catch (e) { /* */ }
  return T;
}
/* ---------- 7.4.3/7.4.4: Ratatöskr klettert klein über den Bildschirm und folgt dir durch die Menüs ----------
   Er läuft an den Rändern zwischen oberer Leiste und Navigationsleiste entlang, springt aber auch auf die
   Oberkanten von Tafeln im Menü, spaziert darauf herum und fährt beim Scrollen mit. Nie vor Knöpfen oder Text,
   kommt ihm der Finger nahe, flitzt er weg. Tipps gibt es nur als dezente Notiz, wenn du ihn antippst.
   Leistung: Position nur per CSS-transform, Zeichnen gedrosselt (30 Bilder/s in Bewegung, 12 in Ruhe),
   Scroll-Stand kommt aus dem Scroll-Ereignis (keine Layout-Abfrage pro Bild), Sitzplatzsuche nur alle paar Sekunden. */
const RAT = { mode: 'rail', s: -1, tgt: null, sp: 140, rest: 2, said: 0, lt: 0, dl: 0, t: 0, flick: 0, hop: 0, cv: null, g: null, hit: null, note: null, noteT: 0, R: null, rT: 0, vis: false, dir: 1, then: null, tip: 0,
  P: null, pt: null, j: null, seek: null, dizzy: 0, slotCd: 0, jx: 0, jy: 0, px: -1e4, py: -1e4, face: 1, lastSide: -1 };
const RAT_BTN = 'button, .railBtn, .tnode, [data-tn], a, input, select, textarea, label, .chip, .btn, [onclick], [data-tab]';
function ratLine() {
  const tips = ratTips(); RAT.said++;
  if (tips.length && RAT.said % 2 === 1) return tips[(RAT.said >> 1) % tips.length];
  return RAT_GOSSIP[(Math.random() * RAT_GOSSIP.length) | 0];
}
function ratRect() { // Kletter-Rahmen in CSS-Pixeln relativ zu #wrap
  const wrap = $('wrap'), wr = wrap.getBoundingClientRect(), tb = document.querySelector('#menu .topbar'), nb = document.querySelector('.navbar');
  const top = tb ? tb.getBoundingClientRect().bottom - wr.top : 50, bot = nb ? nb.getBoundingClientRect().top - wr.top + 6 : wr.height - 60;
  return { w: wr.width, top, bot, h: bot - top, P: 2 * wr.width + 2 * (bot - top), l: wr.left, t: wr.top };
}
function ratPos(s) { // Umfang: oben (→), rechts (↓), unten (←), links (↑)
  const R = RAT.R, P = R.P; s = ((s % P) + P) % P;
  if (s < R.w) return { x: s, y: R.top, side: 0 };
  s -= R.w; if (s < R.h) return { x: R.w, y: R.top + s, side: 1 };
  s -= R.h; if (s < R.w) return { x: R.w - s, y: R.bot, side: 2 };
  s -= R.w; return { x: 0, y: R.bot - s, side: 3 };
}
function ratSOf(side, f) { const R = RAT.R; return side === 0 ? R.w * f : side === 1 ? R.w + R.h * f : side === 2 ? R.w + R.h + R.w * (1 - f) : 2 * R.w + R.h + R.h * (1 - f); }
function ratGo(s, sp, then) { const P = RAT.R.P; let d = ((s - RAT.s) % P + P) % P; if (d > P / 2) d -= P; RAT.tgt = RAT.s + d; RAT.dir = d >= 0 ? 1 : -1; RAT.sp = sp; RAT.then = then || null; }
function ratSkip(el) { return el.classList && (el.classList.contains('ratHit2') || el.classList.contains('ratCv') || el.classList.contains('ratNote')); }
function ratBlocks(el) { // würde er hier etwas verdecken? Knöpfe, Bilder, Text
  if (!el || el.nodeType !== 1) return false;
  if (el.closest(RAT_BTN)) return true;
  const tg = el.tagName; if (tg === 'IMG' || tg === 'CANVAS' || tg === 'svg' || tg === 'SVG' || tg === 'B' || tg === 'I' || tg === 'SPAN' || tg === 'P' || /^H\d$/.test(tg)) return true;
  for (const n of el.childNodes) if (n.nodeType === 3 && n.nodeValue.trim()) return true;
  return false;
}
function ratFree(s) { // liegt an dieser Stelle ein Knopf o. Ä.? Dann setzt er sich nicht davor
  const p = ratPos(s), wr = $('wrap').getBoundingClientRect(), n = [[0, 1], [-1, 0], [0, -1], [1, 0]][p.side];
  for (const k of [10, 22]) { const els = document.elementsFromPoint(wr.left + p.x + n[0] * k, wr.top + p.y + n[1] * k);
    for (const el of els) { if (ratSkip(el)) continue; if (el.closest && el.closest(RAT_BTN)) return false; break; } }
  return true;
}
function ratPickRest() { // meist an den Seiten, manchmal unten in einer Ecke, selten oben – nie vor Knöpfen
  let best = null;
  for (let i = 0; i < 10; i++) {
    const r = Math.random(), side = r < 0.42 ? 1 : r < 0.84 ? 3 : r < 0.95 ? 2 : 0;
    const f = side === 2 ? (Math.random() < 0.5 ? 0.03 + Math.random() * 0.08 : 0.89 + Math.random() * 0.08) : side === 0 ? (Math.random() < 0.5 ? 0.05 : 0.95) : 0.12 + Math.random() * 0.76;
    const s = ratSOf(side, f); if (best === null) best = s; if (ratFree(s)) return s;
  }
  return best;
}
/* --- Sitzplätze im Menü: Oberkanten von Tafeln/Karten. Gespeichert wird die Lage beim Aussuchen + Scroll-Stand,
       danach wird nur noch der Scroll-Stand (aus dem Scroll-Ereignis) verrechnet. --- */
function ratRoot() { const h = $('home'); return (typeof curTab === 'undefined' || curTab === 'home') ? (h && !h.classList.contains('hidden') ? h : null) : $('pageBody'); }
function ratScroller(el, root) {
  for (let e = el.parentElement; e && e !== root.parentElement; e = e.parentElement) {
    if (e.scrollHeight > e.clientHeight + 2) { const o = getComputedStyle(e).overflowY; if (o === 'auto' || o === 'scroll') return e; }
  }
  return null;
}
function ratCapture(P) { // Lage des Sitzplatzes (neu) messen
  const r = P.el.getBoundingClientRect(), R = RAT.R; if (r.width < 1) return false;
  P.x = r.left - R.l; P.y = r.top - R.t; P.w = r.width; P.sy = P.sc ? P.sc.scrollTop : 0; if (P.sc) P.sc._ratY = P.sy;
  return true;
}
function ratPerchPt(P, f) { return { x: P.x + (f === undefined ? P.f : f) * P.w, y: P.y - (P.sc ? (P.sc._ratY ?? P.sy) - P.sy : 0) + 2 }; }
function ratPerchOK(P, f) { // passt er an dieser Stelle hin, ohne etwas zu verdecken?
  const R = RAT.R, p = ratPerchPt(P, f);
  if (p.x < 18 || p.x > R.w - 18 || p.y < R.top + 44 || p.y > R.bot - 26) return false;
  for (const [dx, dy] of [[0, -9], [0, -22], [-11, -15], [11, -15], [0, -32]]) {
    const els = document.elementsFromPoint(R.l + p.x + dx, R.t + p.y + dy);
    for (const el of els) { if (ratSkip(el)) continue; if (ratBlocks(el)) return false;
      // läge er innerhalb einer kleineren Tafel (auf einer Innenkante)? Dann lieber nicht
      if (el !== P.el && el.contains(P.el) && el.getBoundingClientRect().height < R.h * 0.55) return false; break; }
  }
  const below = document.elementsFromPoint(R.l + p.x, R.t + p.y + 3).find(e => !ratSkip(e)); // die Kante muss wirklich sichtbar sein (kein Fenster darüber)
  return !!below && (below === P.el || P.el.contains(below) || below.contains(P.el));
}
function ratSeekInit(avoid) {
  const root = ratRoot(); if (!root || !RAT.R) return null;
  const all = root.querySelectorAll('div, section, li, .box, .card'); if (!all.length) return null;
  return { root, all, avoid, i: 0 };
}
function ratTryCand(S) {
  const el = S.all[(Math.random() * S.all.length) | 0]; if (el === S.avoid || !el.isConnected || el.closest('.treeWrap, .ratNote') || el.closest(RAT_BTN)) return null;
  const r = el.getBoundingClientRect(); if (r.width < 90 || r.height < 24) return null;
  const P = { el, sc: ratScroller(el, S.root), f: 0.5 }; if (!ratCapture(P)) return null;
  for (const f of [0.12 + Math.random() * 0.76, 0.18, 0.82, 0.5]) if (ratPerchOK(P, f)) { P.f = f; return P; }
  return null;
}
function ratFindPerch(avoid) { const S = ratSeekInit(avoid); if (!S) return null; for (let i = 0; i < 40; i++) { const P = ratTryCand(S); if (P) return P; } return null; }
// Suche über mehrere Bilder verteilt (höchstens ~1,2 ms pro Bild), damit nichts ruckelt
function ratSeek(avoid, done) { const S = ratSeekInit(avoid); if (!S) { done(null); return; } S.done = done; S.mode = RAT.mode; RAT.seek = S; }
function ratSeekStep() {
  const S = RAT.seek, t0 = performance.now();
  if (S.mode !== RAT.mode || !S.root.isConnected) { RAT.seek = null; return; }
  if (t0 - (RAT.scrT || 0) < 250) return; // 7.4.6: während gescrollt wird, keine Platzsuche (Trefferprüfung kostet dann am meisten)
  while (S.i < 40) { S.i++; const P = ratTryCand(S); if (P) { RAT.seek = null; S.done(P); return; } if (performance.now() - t0 > 0.8) return; }
  RAT.seek = null; S.done(null);
}
function ratCur() { // aktuelle Position in #wrap-Koordinaten
  if (RAT.mode === 'perch' && RAT.P) { const p = ratPerchPt(RAT.P); return { x: p.x, y: p.y, side: 2 }; }
  if (RAT.mode === 'jump' && RAT.j) return { x: RAT.jx, y: RAT.jy, side: 2 };
  if (RAT.mode === 'tree' && RAT.T) { const p = ratTreePt(RAT.T); return { x: p.x, y: p.y, side: 2 }; }
  return ratPos(RAT.s);
}
function ratJump(to, fast) { // Sprung zu einem Randpunkt ({s}) oder Sitzplatz ({P})
  const c = ratCur(), tp = to.T ? ratTreePt(to.T) : to.P ? ratPerchPt(to.P) : ratPos(to.s), d = Math.hypot(tp.x - c.x, tp.y - c.y);
  RAT.j = { x0: c.x, y0: Math.max(RAT.R.top + 8, Math.min(RAT.R.bot, c.y)), to, t: 0, dur: Math.min(0.75, 0.28 + d / (fast ? 1400 : 900)), h: Math.min(90, 26 + d * 0.18) };
  RAT.mode = 'jump'; RAT.seek = null; RAT.tgt = null; RAT.pt = null; RAT.then = null; RAT.dir = tp.x >= c.x ? 1 : -1; RAT.flick = 0.4;
}
function ratLeave(fast) { // vom Sitzplatz zurück an den Rand (nächste Seite)
  const c = ratCur(), side = c.x < RAT.R.w / 2 ? 3 : 1, f = Math.max(0.08, Math.min(0.92, (c.y - RAT.R.top) / RAT.R.h));
  RAT.P = null; RAT.T = null; ratJump({ s: ratSOf(side, f) }, fast);
}
function ratVisible() { return state === 'menu' && !document.getElementById('mgOv') && !$('menu').classList.contains('hidden') && !document.hidden; }
function ratNote(txt) {
  const wrap = $('wrap'); let n = RAT.note; if (!n) { n = RAT.note = document.createElement('div'); n.className = 'ratNote'; n.onclick = () => n.classList.remove('on'); wrap.appendChild(n); }
  n.innerHTML = `<i>🌰</i><span>${txt}</span>`; n.style.bottom = (RAT.R ? Math.max(8, wrap.getBoundingClientRect().height - RAT.R.bot + 14) : 80) + 'px';
  n.classList.add('on'); RAT.noteT = 6;
}
function ratDecide() { // was als Nächstes? (nur wenn die Ruhezeit um ist)
  const r = Math.random();
  if (typeof curTab !== 'undefined' && curTab === 'power' && r < 0.93 && ratTreeEnter()) return;
  if (RAT.mode === 'perch') {
    if (r < 0.38) { // auf der Kante herumspazieren
      for (let i = 0; i < 4; i++) { const f = 0.1 + Math.random() * 0.8; if (Math.abs(f - RAT.P.f) * RAT.P.w > 30 && ratPerchOK(RAT.P, f)) { RAT.pt = f; RAT.dir = f > RAT.P.f ? 1 : -1; return; } }
    }
    if (r < 0.7) { ratSeek(RAT.P.el, P => { if (RAT.mode !== 'perch') return; if (P) ratJump({ P }); else { RAT.P = null; ratJump({ s: ratPickRest() }); } }); return; }
    RAT.P = null; ratJump({ s: ratPickRest() }); return;
  }
  if (r < 0.6) { ratSeek(null, P => { if (RAT.mode !== 'rail' || RAT.tgt !== null) return; if (P) ratJump({ P }); else ratGo(ratPickRest(), 120 + Math.random() * 60); }); return; }
  ratGo(ratPickRest(), 120 + Math.random() * 60);
}
function ratFrame(now) {
  requestAnimationFrame(ratFrame);
  const vis = ratVisible() && RAT.mode !== 'slot';
  if (!RAT.cv) { const c = RAT.cv = document.createElement('canvas'); c.className = 'ratCv'; RAT.g = c.getContext('2d');
    const h = RAT.hit = document.createElement('div'); h.className = 'ratHit2'; h.title = 'Ratatöskr';
    h.onpointerdown = e => { e.stopPropagation(); };
    h.onclick = e => { e.stopPropagation(); if (typeof sfx === 'function') sfx('click'); RAT.hop = 0.35; RAT.flick = 0.6; if (RAT.note && RAT.note.classList.contains('on')) RAT.note.classList.remove('on'); else ratNote(ratLine()); };
    $('wrap').append(c, h);
    // Finger kommt nahe → wegflitzen, damit er nichts verdeckt
    $('wrap').addEventListener('pointerdown', e => { if (!RAT.vis || !RAT.R || e.target === RAT.hit || RAT.mode === 'jump' || RAT.mode === 'slot') return;
      const p = ratCur(), dx = e.clientX - RAT.R.l - p.x, dy = e.clientY - RAT.R.t - p.y;
      if (dx * dx + dy * dy >= 75 * 75) return; RAT.seek = null;
      if (RAT.mode === 'tree') { const T = RAT.T; T.fast = 0.7; T.rest = 0; if (T.e && T.d === T.dTo) T.dTo = T.end; RAT.flick = 0.6; }
      else if (RAT.mode === 'perch') { RAT.P = null; ratJump({ s: ratPickRest() }, true); }
      else { ratGo(RAT.s + (Math.random() < 0.5 ? -1 : 1) * (150 + Math.random() * 90), 420, () => { RAT.rest = 2 + Math.random() * 3; }); RAT.flick = 0.5; } }, true);
    // Scroll-Stand merken (Scroll-Ereignisse kommen ohnehin, hier kostet das Lesen nichts extra)
    document.addEventListener('scroll', e => { const t = e.target; if (t && t.nodeType === 1) { t._ratY = t.scrollTop; RAT.scrT = performance.now(); } }, { capture: true, passive: true });
  }
  if (vis !== RAT.vis) { RAT.vis = vis; RAT.cv.style.display = RAT.hit.style.display = vis ? '' : 'none'; if (!vis && RAT.note) RAT.note.classList.remove('on'); RAT.px = -1e4; }
  if (!vis) { RAT.lt = now; return; }
  const dt = Math.min(0.1, (now - (RAT.lt || now)) / 1000); RAT.lt = now; RAT.t += dt;
  if ((RAT.rT -= dt) <= 0 || !RAT.R) { RAT.R = ratRect(); RAT.rT = 0.8; try { RAT.tipN = ratTips().length; } catch (e) { RAT.tipN = 0; } if (RAT.s < 0) RAT.s = ratPickRest();
    if (RAT.mode === 'perch' && RAT.P && (!RAT.P.el.isConnected || !ratCapture(RAT.P))) ratLeave(true);
    if (RAT.mode === 'tree' && RAT.T) { const T = RAT.T, el = T.el.isConnected ? T.el : $('treeWrap');
      if (!el) ratLeave(true); else { if (el !== T.el || el.clientWidth !== T.w || el.clientHeight !== T.h) { T.el = el; T.sc = ratScroller(el, $('pageBody')); T.w = el.clientWidth; T.h = el.clientHeight; T.E = {}; } ratTreeCap(T); } } }
  // Bewegung
  let moving = false;
  if (RAT.mode === 'jump') {
    const J = RAT.j; J.t += dt; const k = Math.min(1, J.t / J.dur), e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
    if (J.to.P && !J.to.P.el.isConnected) { J.to = { s: ratPickRest() }; }
    if (J.to.T && !J.to.T.el.isConnected) { J.to = { s: ratPickRest() }; }
    const tp = J.to.T ? ratTreePt(J.to.T) : J.to.P ? ratPerchPt(J.to.P) : ratPos(J.to.s);
    RAT.jx = J.x0 + (tp.x - J.x0) * e; RAT.jy = J.y0 + (tp.y - J.y0) * e - J.h * 4 * k * (1 - k); moving = true;
    if (k >= 1) { RAT.j = null; RAT.flick = 0.5; RAT.hop = 0.2; RAT.rest = 3 + Math.random() * 6;
      if (J.to.T) { RAT.mode = 'tree'; RAT.T = J.to.T; RAT.P = null; } else if (J.to.P && J.to.P.dive) { RAT.P = null; ratSlotIn(J.to.P); } else if (J.to.P) { RAT.mode = 'perch'; RAT.P = J.to.P; RAT.face = RAT.dir; } else { RAT.mode = 'rail'; RAT.s = J.to.s; RAT.P = null; } }
  } else if (RAT.mode === 'tree') {
    const T = RAT.T; T.fast = Math.max(0, (T.fast || 0) - dt); moving = ratTreeStep(T, dt);
    const p = ratTreePt(T), inV = p.y > T.vt + 34 && p.y < T.vb - 4;
    T.off = inV ? 0 : T.off + dt;
    if (T.off > 4) { const ks = Object.keys(TREE).filter(k => k !== 'root' && ratTreeVis(T, k)); // lange nicht zu sehen → taucht auf einem sichtbaren Ast wieder auf
      if (ks.length) { const k = ks[(Math.random() * ks.length) | 0], E = ratTreeE(T, k); T.e = k; T.d = T.dTo = E.L * (0.3 + Math.random() * 0.4); T.mv = 1; T.end = E.L; T.rest = 2 + Math.random() * 3; RAT.flick = 0.6; } T.off = 0; }
    if (typeof curTab !== 'undefined' && curTab !== 'power') ratLeave(true);
  } else if (RAT.mode === 'perch') {
    const P = RAT.P;
    if (RAT.pt !== null) { const d = RAT.pt - P.f, st = Math.min(Math.abs(d), 75 * dt / P.w); P.f += Math.sign(d) * st; moving = true;
      if (Math.abs(RAT.pt - P.f) < 1e-3) { RAT.pt = null; RAT.face = RAT.dir; RAT.rest = 2.5 + Math.random() * 5; RAT.flick = 0.5; } }
    else if (RAT.seek) ratSeekStep(); else if ((RAT.rest -= dt) <= 0) ratDecide();
    if (RAT.mode === 'perch') { const p = ratPerchPt(P); // weggescrollt oder hinter eine Leiste gerutscht → abspringen
      if (p.y < RAT.R.top + 18 || p.y > RAT.R.bot - 8 || p.x < 6 || p.x > RAT.R.w - 6) ratLeave(true); }
  } else {
    if (RAT.tgt !== null) { const d = RAT.tgt - RAT.s, st = Math.min(Math.abs(d), RAT.sp * dt); RAT.s += Math.sign(d) * st; moving = true;
      if (Math.abs(RAT.tgt - RAT.s) < 0.5) { RAT.s = RAT.tgt; RAT.tgt = null; const f = RAT.then; RAT.then = null; RAT.rest = 3 + Math.random() * 6; RAT.flick = 0.5; if (f) f(); } }
    else if (RAT.seek) ratSeekStep(); else if ((RAT.rest -= dt) <= 0) ratDecide();
  }
  RAT.flick = Math.max(0, RAT.flick - dt); RAT.hop = Math.max(0, RAT.hop - dt); if (RAT.dizzy > 0) { RAT.dizzy -= dt; if (RAT.mode === 'rail' && RAT.tgt === null) RAT.rest = Math.max(RAT.rest, 0.5); }
  if (RAT.noteT > 0 && (RAT.noteT -= dt) <= 0 && RAT.note) RAT.note.classList.remove('on');
  // Position: jedes Bild nur, wenn sie sich geändert hat (fährt so beim Scrollen flüssig mit)
  const p = ratCur(), S = 76;
  { const hide = RAT.mode === 'tree' && RAT.T && !(p.y > RAT.T.vt + 34 && p.y < RAT.T.vb - 4), hv = hide ? 'hidden' : '', hd = RAT.mode === 'tree' ? 'none' : '';
    if (RAT.cv.style.visibility !== hv) RAT.cv.style.visibility = hv; if (RAT.hit.style.display !== hd) RAT.hit.style.display = hd; }
  if (Math.abs(p.x - RAT.px) > 0.05 || Math.abs(p.y - RAT.py) > 0.05 || p.side !== RAT.lastSide) {
    RAT.px = p.x; RAT.py = p.y;
    RAT.cv.style.transform = `translate(${(RAT.px - S / 2).toFixed(1)}px,${(RAT.py - S / 2).toFixed(1)}px)`;
    RAT.hit.style.transform = `translate(${(RAT.px - 22).toFixed(1)}px,${(RAT.py - (p.side === 2 ? 34 : 22)).toFixed(1)}px)`;
  }
  // Zeichnen gedrosselt: in Bewegung ~30 Bilder/s, in Ruhe ~12
  const tip = !moving && !(RAT.dizzy > 0) && RAT.tipN && Math.sin(RAT.t * 1.3) > 0.85, busy = moving || RAT.hop > 0 || RAT.flick > 0 || tip || RAT.dizzy > 0;
  if (now - RAT.dl < (busy ? 30 : 80) && p.side === RAT.lastSide) return;
  RAT.dl = now; RAT.lastSide = p.side;
  const dpr = Math.min(2, window.devicePixelRatio || 1), c = RAT.cv;
  if (c.width !== S * dpr) { c.width = c.height = S * dpr; c.style.width = c.style.height = S + 'px'; }
  const g = RAT.g, onRail = RAT.mode === 'rail', dir = onRail ? (moving ? RAT.dir : (p.side === 1 || p.side === 3 ? -1 : RAT.dir)) : (moving ? RAT.dir : RAT.face); // in Ruhe: Kopf nach oben
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
  let M = onRail ? [[dir, 0, 0, -1], [0, dir, 1, 0], [-dir, 0, 0, 1], [0, -dir, -1, 0]][p.side] : [-dir, 0, 0, 1];
  if (RAT.mode === 'tree' && RAT.T) { const T = RAT.T, l = Math.hypot(T.tx, T.ty) || 1; let fx = T.tx / l * T.mv, fy = T.ty / l * T.mv, nx = fy, ny = -fx; if (ny > 0) { nx = -nx; ny = -ny; }
    M = [-fx, -fy, -nx, -ny]; }
  // Füße an der Kante, Körper zeigt in den Bildschirm hinein
  g.setTransform(M[0] * dpr, M[1] * dpr, M[2] * dpr, M[3] * dpr, S / 2 * dpr, S / 2 * dpr);
  if (RAT.mode === 'jump' && RAT.j && RAT.j.spin) { g.translate(0, -14); g.rotate(RAT.j.t * 15 * RAT.dir); g.translate(0, 14); }
  else if (RAT.dizzy > 0) g.rotate(Math.sin(RAT.t * 9) * 0.12 * Math.min(1, RAT.dizzy));
  const hop = RAT.mode === 'jump' ? 0 : moving ? Math.abs(Math.sin(RAT.t * 18)) * 2.5 : RAT.hop > 0 ? Math.sin(RAT.hop / 0.35 * Math.PI) * 7 : 0;
  ratDraw(g, 0, 0, 0.72, RAT.t, 1, { noShadow: true, hop, flick: moving ? Math.sin(RAT.t * 18) * 0.2 : Math.sin(RAT.flick * 20) * RAT.flick, scroll: tip });
  if (RAT.dizzy > 0 && RAT.mode !== 'jump') ratDizzyStars(g, dpr, S, p.side);
  if (tip) { g.setTransform(dpr, 0, 0, dpr, 0, 0); const q = (Math.sin(RAT.t * 6) + 1) / 2; g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,230,140,${0.25 + q * 0.3})`; g.beginPath(); g.arc(S / 2 + (p.side === 3 ? 12 : p.side === 1 ? -12 : 0), S / 2 + (p.side === 2 ? -12 : p.side === 0 ? 12 : 0), 4 + q * 2, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; }
}
requestAnimationFrame(ratFrame);
// Folgt dir durch die Menüs: bei jedem Tab-Wechsel flitzt er unten zum angetippten Knopf und klettert dann weiter
{
  const _st = setTab;
  setTab = function (t) {
    RAT.seek = null; const old = typeof curTab !== 'undefined' ? curTab : null, wasPerch = RAT.mode !== 'rail', from = RAT.R && wasPerch ? ratCur() : null, r = _st.apply(this, arguments);
    try { if (RAT.R && old !== t && RAT.vis) { const b = document.querySelector(`.navbar [data-tab="${t}"]`), wr = $('wrap').getBoundingClientRect();
      if (b) { const br = b.getBoundingClientRect(), x = br.left + br.width / 2 - wr.left + (Math.random() < 0.5 ? -1 : 1) * (br.width * 0.6); RAT.R = ratRect();
        const s = ratSOf(2, 1 - Math.max(0.02, Math.min(0.98, x / RAT.R.w)));
        if (from) { RAT.P = null; RAT.jx = from.x; RAT.jy = from.y; RAT.mode = 'jump'; RAT.j = { x0: from.x, y0: Math.max(RAT.R.top + 8, Math.min(RAT.R.bot, from.y)), to: { s }, t: 0, dur: 0.45, h: 40 }; RAT.dir = x >= from.x ? 1 : -1; }
        else ratGo(s, 380, () => { RAT.rest = 0.8 + Math.random() * 0.8; });
        RAT.flick = 0.5; } } } catch (e) { /* */ }
    return r;
  };
}

/* ---------- 7.4.5: Ratatöskr im Glücksautomaten ----------
   Ab und zu, wenn du drehst, springt er aufs Walzenfenster, krabbelt hinein, wird von den Walzen mitgerissen
   und von Walze zu Walze geschleudert. Stoppt die letzte Walze, fliegt er wirbelnd heraus und ist kurz benommen. */
let RAT_SLOT_CH = 0.25;
const RSL = { on: false };
function ratStar(g, x, y, r, al) { g.save(); g.globalAlpha = al; g.translate(x, y); g.beginPath(); for (let k = 0; k < 10; k++) { const q = k % 2 ? r * 0.45 : r, a = k * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fillStyle = '#ffe14a'; g.fill(); g.lineWidth = 0.8; g.strokeStyle = '#7a4a10'; g.stroke(); g.restore(); }
function ratDizzyStars(g, dpr, S, side) {
  const u = [[0, 1], [-1, 0], [0, -1], [1, 0]][side], hx = S / 2 + u[0] * 27, hy = S / 2 + u[1] * 27;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (let i = 0; i < 3; i++) { const a = RAT.t * 5 + i * TAU / 3; ratStar(g, hx + Math.cos(a) * 11, hy + Math.sin(a) * 4, 3.2, Math.sin(a) > 0 ? 1 : 0.55); }
}
function ratSqueak(hi) {
  if (!save.sound || typeof actx === 'undefined' || !actx) return;
  try { const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain(); o.connect(g); g.connect(actx.destination); o.type = 'triangle';
    const f = (hi ? 1900 : 1450) * (0.9 + Math.random() * 0.25); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.05); o.frequency.exponentialRampToValueAtTime(f * 0.8, t + 0.11);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12); o.start(t); o.stop(t + 0.14); } catch (e) { /* */ }
}
function ratSlotTry(fast) {
  if (RSL.on || RAT.slotCd > Date.now() || !RAT.vis || !RAT.R || curTab !== 'slots' || RAT.mode === 'jump' || RAT.mode === 'slot') return;
  if (Math.random() >= (fast ? RAT_SLOT_CH * 0.25 : RAT_SLOT_CH)) return;
  const pb = $('pageBody'), win = pb && pb.querySelector('.smWindow'); if (!win) return;
  RAT.R = ratRect();
  const P = { el: win, sc: ratScroller(win, pb), f: 0.3 + Math.random() * 0.4, dive: true }; if (!ratCapture(P)) return;
  const pt = ratPerchPt(P); if (pt.y < RAT.R.top + 30 || pt.y > RAT.R.bot - 60) return; // Automat gerade nicht im Bild
  const t0 = performance.now(), durs = fast ? [0.63, 0.88, 1.13] : [1.5, 2.1, 2.7];
  Object.assign(RSL, { t0, durs, end: t0 + durs[2] * 1000 });
  RAT.slotCd = Date.now() + 20000; RAT.seek = null; RAT.P = null; RAT.dizzy = 0;
  ratJump({ P }, true); RAT.j.dur = Math.min(RAT.j.dur, fast ? 0.3 : 0.5); RAT.j.h = Math.max(RAT.j.h, 50);
}
function ratSlotIn(P) {
  const win = P.el, now = performance.now(), shade = win.isConnected && win.querySelector('.smShade');
  if (!shade || now > RSL.end - 350) { P.dive = false; RAT.mode = 'perch'; RAT.P = P; RAT.rest = 0.6; return; }
  const cv = document.createElement('canvas'); cv.className = 'ratSlotCv';
  Object.assign(cv.style, { left: shade.offsetLeft + 'px', top: shade.offsetTop + 'px', width: shade.offsetWidth + 'px', height: shade.offsetHeight + 'px' });
  win.insertBefore(cv, shade);
  const W = shade.offsetWidth, H = shade.offsetHeight, dpr = Math.min(2, window.devicePixelRatio || 1), cr = cv.getBoundingClientRect();
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const reels = [0, 1, 2].map(i => { const el = $('reel' + i); if (!el) return null; const r = el.getBoundingClientRect(); return { st: el.querySelector('.strip'), x: r.left - cr.left + r.width / 2 }; }).filter(Boolean);
  if (!reels.length) { cv.remove(); P.dive = false; RAT.mode = 'perch'; RAT.P = P; return; }
  const px = ratPerchPt(P).x + RAT.R.l - cr.left; let ri = 0; reels.forEach((r, i) => { if (Math.abs(r.x - px) < Math.abs(reels[ri].x - px)) ri = i; });
  Object.assign(RSL, { on: true, cv, g: cv.getContext('2d'), dpr, W, H, reels, ri, x: reels[ri].x, y: -12, vy: 60, rot: 0, vr: 0, st: 'fall', toss: null, nextToss: 0.45 + Math.random() * 0.3, lt: now, t: 0, face: RAT.dir || 1, shake: 0 });
  RAT.mode = 'slot'; ratSqueak(true);
  requestAnimationFrame(ratSlotFrame);
}
function ratSlotOut(fling) {
  const S = RSL; if (!S.on) return; S.on = false;
  let cr = null; try { cr = S.cv.getBoundingClientRect(); } catch (e) { /* */ }
  S.cv.remove();
  if (!fling || !cr || !RAT.R || !ratVisible()) { RAT.mode = 'rail'; RAT.rest = 1.5; return; }
  const R = RAT.R = ratRect(), x0 = cr.left - R.l + S.x, y0 = cr.top - R.t + 4, s = ratPickRest(), tp = ratPos(s);
  RAT.jx = x0; RAT.jy = y0; RAT.mode = 'jump'; RAT.dir = tp.x >= x0 ? 1 : -1;
  RAT.j = { x0, y0, to: { s }, t: 0, dur: 0.9, h: 170, spin: true };
  RAT.dizzy = 3.4; RAT.flick = 0.8; ratSqueak(true);
}
function ratSlotStop(i) { return (performance.now() - RSL.t0) / 1000 >= RSL.durs[i] - 0.04; }
function ratSlotFrame(now) {
  const S = RSL; if (!S.on) return;
  if (!S.cv.isConnected || curTab !== 'slots' || !ratVisible()) { ratSlotOut(false); return; }
  requestAnimationFrame(ratSlotFrame);
  const dt = Math.min(0.05, Math.max(0, (now - S.lt) / 1000)); S.lt = now; S.t += dt;
  // wie weit sind die Walzen seit dem letzten Bild gelaufen?
  for (const r of S.reels) { const tr = getComputedStyle(r.st).transform, y = tr && tr !== 'none' ? new DOMMatrixReadOnly(tr).m42 : 0; r.dy = r.py === undefined ? 0 : y - r.py; r.py = y; }
  const spinning = S.reels.map((r, i) => !ratSlotStop(i)), anyOn = spinning.some(Boolean);
  const tossTo = () => { const c = S.reels.map((r, i) => i).filter(i => i !== S.ri && spinning[i]); if (!c.length) return false;
    const to = c[(Math.random() * c.length) | 0]; S.toss = { x0: S.x, y0: S.y, to, t: 0, dur: 0.32 + Math.random() * 0.12, ty: S.H * (0.25 + Math.random() * 0.5) }; S.st = 'toss'; S.vr = (S.reels[to].x > S.x ? 1 : -1) * (12 + Math.random() * 6); S.face = S.reels[to].x > S.x ? 1 : -1; ratSqueak(); return true; };
  if (S.st !== 'out' && (!anyOn || now > S.end - 60)) { S.st = 'out'; S.vy = -880; S.vr = (Math.random() < 0.5 ? -1 : 1) * 16; ratSqueak(true); }
  if (S.st === 'fall') { S.vy += 1500 * dt; S.y += S.vy * dt; S.rot += 3 * dt; if (S.y > S.H * 0.38) { S.st = 'ride'; S.shake = 0.2; ratSqueak(); } }
  else if (S.st === 'ride') {
    const r = S.reels[S.ri]; S.y += r.dy * 0.7; S.x += (r.x - S.x) * Math.min(1, dt * 10);
    if (S.y < -26) S.y += S.H + 52; if (S.y > S.H + 26) S.y -= S.H + 52;
    S.vr += (Math.max(-14, Math.min(14, r.dy / Math.max(dt, 0.008) * -0.012)) - S.vr) * Math.min(1, dt * 4); S.rot += S.vr * dt;
    if (!spinning[S.ri] || (S.nextToss -= dt) <= 0) { S.nextToss = 0.4 + Math.random() * 0.45; if (!tossTo() && !spinning[S.ri]) { S.st = 'out'; S.vy = -880; } }
  } else if (S.st === 'toss') {
    const T = S.toss; T.t += dt; const k = Math.min(1, T.t / T.dur), tx = S.reels[T.to].x;
    S.x = T.x0 + (tx - T.x0) * k; S.y = T.y0 + (T.ty - T.y0) * k - 70 * 4 * k * (1 - k); S.rot += S.vr * dt;
    if (k >= 1) { S.ri = T.to; S.st = 'ride'; S.toss = null; S.shake = 0.15; }
  } else { S.vy += 1300 * dt; S.y += S.vy * dt; S.rot += S.vr * dt; if (S.y < -40) { ratSlotOut(true); return; } }
  S.shake = Math.max(0, S.shake - dt);
  // Zeichnen
  const g = S.g, d = S.dpr; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, S.cv.width, S.cv.height);
  if (S.st === 'ride') { g.setTransform(d, 0, 0, d, 0, 0); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2; g.lineCap = 'round';
    const dir = S.reels[S.ri].dy < 0 ? 1 : -1; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(S.x + i * 11, S.y + dir * 22); g.lineTo(S.x + i * 11, S.y + dir * (36 + (i === 0 ? 10 : 0))); g.stroke(); } }
  const sh = S.shake > 0 ? (Math.random() - 0.5) * 4 : 0;
  g.setTransform(d, 0, 0, d, (S.x + sh) * d, S.y * d); g.rotate(S.rot); g.translate(0, 17);
  ratDraw(g, 0, 0, 1.05, RAT.t + S.t, S.face, { noShadow: true, flick: Math.sin(S.t * 30) * 0.5, hop: 0 });
  if (S.st !== 'fall') { g.setTransform(d, 0, 0, d, 0, 0); for (let i = 0; i < 2; i++) { const a = S.t * 7 + i * Math.PI; ratStar(g, S.x + Math.cos(a) * 20, S.y - 8 + Math.sin(a) * 7, 3.6, 0.9); } }
}
{
  const _sp = slotSpin;
  slotSpin = function (how, fast) { const was = slotBusy, r = _sp.apply(this, arguments); if (!was && slotBusy) { try { ratSlotTry(!!fast); } catch (e) { /* */ } } return r; };
}

/* ---------- 7.4.5: Im Götterbaum krabbelt er über Stamm und Äste ----------
   Auf der Götter-Seite springt er in den Baum (der gemalte Ratatöskr am Fuß des Baums ist dafür weg) und
   klettert die Äste entlang, die die Talente verbinden – rastet nur mitten auf den Ästen, nie auf einem Talent. */
function ratTreeEdge(k, w, h) {
  const Q = treeEdgePts(k, w, h), pts = []; let L = 0;
  for (let i = 0; i <= 14; i++) { const [x, y] = bez(i / 14, ...Q); if (i) L += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]); pts.push([x, y, L]); }
  return { pts, L };
}
function ratTreeAt(E, d) {
  const p = E.pts; d = Math.max(0, Math.min(E.L, d)); let i = 1; while (i < p.length - 1 && p[i][2] < d) i++;
  const a = p[i - 1], b = p[i], f = (d - a[2]) / Math.max(1e-6, b[2] - a[2]);
  return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, tx: b[0] - a[0], ty: b[1] - a[1] };
}
function ratTreeNew() { // Baum-Zustand für den aktuellen #treeWrap
  const el = $('treeWrap'), pb = $('pageBody'); if (!el || !pb || typeof TREE === 'undefined' || typeof treeEdgePts !== 'function') return null;
  const T = { el, sc: ratScroller(el, pb), w: el.clientWidth, h: el.clientHeight, E: {}, node: 'root', e: null, d: 0, dTo: 0, mv: 1, rest: 0, sp: 55, off: 0, tx: 1, ty: 0 };
  if (T.w < 50 || !ratTreeCap(T)) return null;
  return T;
}
function ratTreeCap(T) { if (!ratCapture(T)) return false; T.x += T.el.clientLeft; T.y += T.el.clientTop; T.w = T.el.clientWidth; T.h = T.el.clientHeight;
  // sichtbares Band: unter dem Seitentitel, über der klebenden „Talente verteilen“-Leiste
  const R = RAT.R; let vt = R.top, vb = R.bot; if (T.sc) { const r = T.sc.getBoundingClientRect(); vt = Math.max(vt, r.top - R.t); vb = Math.min(vb, r.bottom - R.t); }
  const st = document.querySelector('#pageBody .stick'); if (st) { const r = st.getBoundingClientRect(); if (r.height > 0 && r.top - R.t < vb) vb = r.top - R.t; }
  T.vt = vt; T.vb = vb; return true; }
function ratTreeE(T, k) { return T.E[k] || (T.E[k] = ratTreeEdge(k, T.w, T.h)); }
function ratTreeLocal(T) { const E = T.e ? ratTreeE(T, T.e) : null; if (E) return ratTreeAt(E, T.d); const n = TREE[T.node]; return { x: n.x * T.w, y: T.node === 'root' ? T.h * 0.91 : TREE_ROWS[n.row] * T.h, tx: T.tx, ty: T.ty }; }
function ratTreePt(T) { const l = ratTreeLocal(T); return { x: T.x + l.x, y: T.y - (T.sc ? (T.sc._ratY ?? T.sy) - T.sy : 0) + l.y, tx: l.tx, ty: l.ty }; }
function ratTreeVis(T, k) { // liegt die Mitte dieser Kante im sichtbaren Bereich?
  const E = ratTreeE(T, k), m = ratTreeAt(E, E.L / 2), y = T.y - (T.sc ? (T.sc._ratY ?? T.sy) - T.sy : 0) + m.y; return y > T.vt + 50 && y < T.vb - 30;
}
function ratTreeNext(T) { // nächste Kante ab dem aktuellen Knoten
  const opts = [];
  for (const k in TREE) if (TREE[k].par === T.node) opts.push({ k, up: true, wt: ratTreeVis(T, k) ? 3 : 0.4 });
  if (T.node !== 'root') opts.push({ k: T.node, up: false, wt: (ratTreeVis(T, T.node) ? 3 : 0.4) * (opts.length ? 0.6 : 1) });
  let s = 0; for (const o of opts) s += o.wt; let r = Math.random() * s, o = opts[0]; for (const q of opts) { r -= q.wt; if (r <= 0) { o = q; break; } }
  const E = ratTreeE(T, o.k); T.e = o.k; T.d = o.up ? 0 : E.L; T.mv = o.up ? 1 : -1;
  const end = o.up ? E.L : 0; T.dTo = Math.random() < 0.45 ? E.L * (0.3 + Math.random() * 0.4) : end; T.end = end;
}
function ratTreeEnter() { // von außen in den Baum springen – auf einen sichtbaren Ast
  const T = ratTreeNew(); if (!T) return false;
  const ks = Object.keys(TREE).filter(k => k !== 'root' && ratTreeVis(T, k)); if (!ks.length) return false;
  const k = ks[(Math.random() * ks.length) | 0], E = ratTreeE(T, k), up = Math.random() < 0.6;
  T.e = k; T.d = E.L * (0.3 + Math.random() * 0.4); T.mv = up ? 1 : -1; T.end = up ? E.L : 0; T.dTo = T.d; T.rest = 1.5 + Math.random() * 2;
  RAT.P = null; ratJump({ T }); return true;
}
function ratTreeStep(T, dt) { // Bewegung im Baum; gibt zurück, ob er läuft
  if (T.e) {
    if (T.d !== T.dTo) { const E = ratTreeE(T, T.e), sp = T.sp * (T.fast > 0 ? 4 : 1), st = Math.min(Math.abs(T.dTo - T.d), sp * dt); T.d += Math.sign(T.dTo - T.d) * st;
      const a = ratTreeAt(E, T.d); T.tx = a.tx; T.ty = a.ty;
      if (Math.abs(T.dTo - T.d) < 0.01) { T.d = T.dTo;
        if (T.d === T.end) { T.node = T.end > 0 ? T.e : TREE[T.e].par; T.e = null; ratTreeNext(T); } // am Knoten nicht stehen bleiben
        else { T.rest = 2.5 + Math.random() * 5; RAT.flick = 0.5; } }
      return true; }
    if ((T.rest -= dt) <= 0) { if (Math.random() < 0.3) { T.mv = -T.mv; T.end = T.mv > 0 ? ratTreeE(T, T.e).L : 0; } T.dTo = T.end; }
    return false;
  }
  ratTreeNext(T); return false;
}

/* ================= 7.4: Ratatöskr als Begleiter + Goldeicheln in den Minen ================= */
const RAT_NEED = 10;
if (typeof save !== 'undefined') { if (!(save.ratNuts >= 0)) save.ratNuts = 0; }
function petRat(g, t, f, mv) { ratDraw(g, 0, 0, 0.5, t, f, { hop: mv ? Math.abs(Math.sin(t * 15)) * 2.2 : 0, flick: mv ? Math.sin(t * 15) * 0.15 : 0 }); }
if (typeof PETS !== 'undefined') {
  PETS.ratatoskr = { name: 'Ratatöskr', rar: 4, cs: 3.7, cx: -5, desc: 'Der flinke Bote von Yggdrasil. Wirft mit Eicheln und weiß immer den neuesten Klatsch.', price: { gems: 1e15 }, draw: petRat, ratOnly: true };
  if (!PET_ORDER.includes('ratatoskr')) PET_ORDER.unshift('ratatoskr');
  const _pc = petCard;
  petCard = function (id) { const h = _pc.apply(this, arguments); if (id !== 'ratatoskr' || petOwned(id)) return h;
    return h.replace(/<button class="btn blue" data-buypet="ratatoskr"[\s\S]*?<\/button>/, `<span class="small dq petDq ratDq">🌰 Goldeicheln in den Minen: <b>${Math.min(save.ratNuts || 0, RAT_NEED)} / ${RAT_NEED}</b></span>`); };
  // im Lager steht er schon als Maskottchen da – nicht doppelt neben dem Zwerg zeichnen
  const _pd = petDrawAt;
  petDrawAt = function (g, id) { if (id === 'ratatoskr' && PET_SHOW) return; return _pd.apply(this, arguments); };
}
if (typeof PET_AB !== 'undefined') PET_AB.ratatoskr = { n: 'Eichelhagel', d: 'Wirft alle 2,5&nbsp;s eine Eichel (55&nbsp;% Angriff) · jede 4. ist golden und springt auf 3 Gegner über', ic: '{star}' };
function ratGive() {
  if (petOwned('ratatoskr')) return;
  petGive('ratatoskr'); RATR.newPet = true; persist();
  if (typeof toast === 'function') toast('🌰 Ratatöskr kommt jetzt als Begleiter mit! (Garderobe → Begleiter)', '#ffb070');
}

/* Eicheln fliegen (Begleiter-Fähigkeit) und das Eichhörnchen flitzt durch die Räume (Goldeichel-Fund) */
const RATR = { fx: [], run: null, nut: null, room: -1, n: 0, got: 0, petT: 1.2, cnt: 0 };
function ratRunOk() { return run && !run.daily && !run.secret && state === 'play' && p; }
function ratThrow(e, gold, hops, from) {
  const sx = from ? from[0] : p.x - p.face * 26, sy = from ? from[1] : p.y - 14;
  RATR.fx.push({ sx, sy, e, t: 0, dur: Math.max(0.18, Math.hypot(e.x - sx, e.y - sy) / 700), gold, hops, ex: e.x, ey: e.y });
}
function ratFxDraw(g) {
  for (const a of RATR.fx) { const k = Math.min(1, a.t / a.dur), x = a.sx + (a.ex - a.sx) * k, y = a.sy + (a.ey - a.sy) * k - Math.sin(k * Math.PI) * 30;
    g.save(); g.translate(x, y); g.rotate(a.t * 18);
    if (a.gold) { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,210,90,.35)'; g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; }
    ratAcorn(g, 0, 0, 0.8, a.gold); g.restore(); }
}
function ratAcorn(g, x, y, s, gold) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 1.3; g.strokeStyle = OL;
  g.beginPath(); g.ellipse(0, 1.5, 4.6, 5.6, 0, 0, TAU); g.fillStyle = gold ? '#ffcf40' : '#b5762e'; g.fill(); g.stroke();
  g.fillStyle = gold ? '#fff3b0' : '#d89a52'; g.beginPath(); g.ellipse(-1.6, 1, 1.3, 2.6, -0.2, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(0, -3, 5.6, 2.8, 0, Math.PI, 0); g.quadraticCurveTo(0, -1, -5.6, -3); g.fillStyle = gold ? '#b07a10' : '#6a3a14'; g.fill(); g.stroke();
  g.beginPath(); g.moveTo(0, -5.6); g.lineTo(0.8, -8); g.lineWidth = 1.6; g.stroke();
  g.restore();
}
{
  const _sr = startRun;
  startRun = function () { RATR.fx = []; RATR.run = null; RATR.nut = null; RATR.room = -1; RATR.n = 0; RATR.got = 0; RATR.petT = 1.2; return _sr.apply(this, arguments); };
  const _up = update;
  update = function (dt) {
    const r = _up.apply(this, arguments);
    if (!ratRunOk() || !(dt > 0)) return r;
    // Eicheln im Flug
    for (let i = RATR.fx.length - 1; i >= 0; i--) { const a = RATR.fx[i]; a.t += dt; if (a.e && a.e.hp > 0 && !a.e.dead) { a.ex = a.e.x; a.ey = a.e.y; }
      if (a.t >= a.dur) { RATR.fx.splice(i, 1); const e = a.e; if (!e || !(e.hp > 0) || e.dead) continue;
        damageEnemy(e, p.atk * (a.gold ? 1.2 : 0.8), false); spark(e.x, e.y, a.gold ? '#ffd34d' : '#c8823a', 7, 150, 2.5, 0.35);
        if (a.gold && a.hops > 0) { let nx = null, bd = 210 * 210; for (const o of enemies) { if (o === e || !(o.hp > 0) || o.dead || a.hit && a.hit.includes(o)) continue; const d = (o.x - e.x) ** 2 + (o.y - e.y) ** 2; if (d < bd) { bd = d; nx = o; } }
          if (nx) { ratThrow(nx, true, a.hops - 1, [e.x, e.y]); RATR.fx[RATR.fx.length - 1].hit = (a.hit || []).concat([e]); } } } }
    // Begleiter-Fähigkeit: Eichelhagel
    if (typeof petAb === 'function' && petAb() === 'ratatoskr') {
      RATR.petT -= dt;
      if (RATR.petT <= 0) { const e = typeof petNear === 'function' ? petNear(360) : null;
        if (e) { RATR.petT = 1.5; RATR.cnt++; const gold = RATR.cnt % 3 === 0; ratThrow(e, gold, gold ? 4 : 0); if (gold) addText(p.x, p.y - 46, 'Goldeichel!', '#ffd34d'); }
        else RATR.petT = 0.4; }
    }
    // neuer Raum → vielleicht flitzt Ratatöskr durch und lässt eine Goldeichel fallen
    if (run.room !== RATR.room) { RATR.room = run.room; RATR.nut = null; RATR.run = null;
      const boss = enemies.some(e => e.boss || (typeof EN !== 'undefined' && EN[e.type] && EN[e.type].boss));
      if (!boss && RATR.n < 2 && run.room > 1 && Math.random() < 0.14) RATR.run = { wait: 1.2 + Math.random() * 2, x: 0, y: 0, dir: 0, drop: 0, said: false }; }
    const Q = RATR.run;
    if (Q) {
      if (Q.wait > 0) { Q.wait -= dt; if (Q.wait <= 0) { Q.dir = Math.random() < 0.5 ? 1 : -1; Q.x = Q.dir > 0 ? R.x - 30 : R.x + R.w + 30; Q.y = R.y + R.h * (0.3 + Math.random() * 0.35); Q.drop = R.x + R.w * (0.3 + Math.random() * 0.4); } }
      else { Q.x += Q.dir * 300 * dt;
        if (!Q.said && Q.x > R.x + 20 && Q.x < R.x + R.w - 20) { Q.said = true; addText(Q.x, Q.y - 44, 'Ratatöskr!', '#ffb070', true); if (typeof sfx === 'function') sfx('click'); }
        if (!RATR.nut && (Q.dir > 0 ? Q.x >= Q.drop : Q.x <= Q.drop)) { RATR.nut = { x: Q.x, y: Q.y, t: 0, vy: -140 }; RATR.n++; }
        if (Q.x < R.x - 60 || Q.x > R.x + R.w + 60) RATR.run = null; }
    }
    const N = RATR.nut;
    if (N) { N.t += dt; if (N.vy) { N.vy += 600 * dt; N.y += N.vy * dt; if (N.t > 0.35) N.vy = 0; }
      const d = Math.hypot(p.x - N.x, p.y - N.y);
      if (roomCleared || d < 70) { const a = Math.atan2(p.y - N.y, p.x - N.x), s = Math.min(d, (380 + N.t * 120) * dt); N.x += Math.cos(a) * s; N.y += Math.sin(a) * s; }
      if (d < 24 && N.t > 0.5) { RATR.nut = null; RATR.got++;
        if (!petOwned('ratatoskr')) { save.ratNuts = (save.ratNuts || 0) + 1; addText(p.x, p.y - 48, `🌰 Goldeichel ${Math.min(save.ratNuts, RAT_NEED)}/${RAT_NEED}`, '#ffd34d', true); if (save.ratNuts >= RAT_NEED) ratGive(); }
        else { const j = Math.round((150 + run.ch * 50) * (p.goldMul || 1)); run.gold += j; addText(p.x, p.y - 48, `🌰 +${fmt(j)} {gold}`, '#ffd34d', true); }
        spark(p.x, p.y, '#ffd34d', 16, 200, 3, 0.5); if (typeof sfx === 'function') sfx('coin'); persist(); }
    }
    return r;
  };
  const _dp = drawPlayer;
  drawPlayer = function () {
    if (state === 'play') {
      const N = RATR.nut; if (N) { const b = Math.sin(time * 4) * 2; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,200,80,${0.25 + Math.sin(time * 6) * 0.1})`; ctx.beginPath(); ctx.arc(N.x, N.y - 8 + b, 20, 0, TAU); ctx.fill(); ctx.restore();
        ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(N.x, N.y + 4, 6, 2, 0, 0, TAU); ctx.fill(); ratAcorn(ctx, N.x, N.y - 8 + b, 2.1, true); }
      const Q = RATR.run; if (Q && Q.wait <= 0) ratDraw(ctx, Q.x, Q.y, 0.95, time, Q.dir, { hop: Math.abs(Math.sin(time * 18)) * 5, flick: Math.sin(time * 18) * 0.2, scroll: true });
    }
    _dp.apply(this, arguments);
    if (state === 'play' && RATR.fx.length) ratFxDraw(ctx);
  };
}

/* Ergebnis-Bildschirm: Ratatöskr berichtet */
const RAT_WIN = ['Ha! Das erzähl ich gleich dem Adler oben in der Krone!', 'Saubere Arbeit, Zwerg! Ganz Yggdrasil redet schon davon.', 'So schnell war nicht mal Hermes!'];
const RAT_LOSE = ['Kopf hoch! In der Schmiede kannst du deine Waffe verbessern.', 'Nidhöggr lacht schon … zeig’s ihm beim nächsten Mal!', 'Tipp: Runen im Götterbaum machen dich dauerhaft stärker.', 'Truhen öffnen nicht vergessen – da steckt oft was Besseres drin!'];
{
  const _sr = showResult;
  showResult = function (win) {
    const r = _sr.apply(this, arguments);
    try {
      const pb = $('panelBody'); if (!pb || !run || run.daily) return r;
      const pool = win ? RAT_WIN : RAT_LOSE; let txt = pool[(Math.random() * pool.length) | 0];
      if (RATR.newPet) { RATR.newPet = false; txt = `Du hast alle ${RAT_NEED} Goldeicheln gefunden – ab jetzt komm ich mit! Rüste mich in der Garderobe unter Begleiter aus.`; }
      else if (RATR.got) txt = `Du hast ${RATR.got} Goldeichel${RATR.got > 1 ? 'n' : ''} aufgesammelt!${petOwned('ratatoskr') ? ' Dafür gab’s Gold.' : ` Noch ${Math.max(0, RAT_NEED - (save.ratNuts || 0))}, dann komm ich als Begleiter mit.`}`;
      const d = document.createElement('div'); d.className = 'ratRep';
      d.innerHTML = `<canvas width="120" height="120"></canvas><div><b>Ratatöskr</b>${txt}</div>`;
      pb.appendChild(d);
      const c = d.querySelector('canvas'), g = c.getContext('2d'); g.lineJoin = 'round'; g.lineCap = 'round'; ratDraw(g, 64, 108, 2.1, 1.1, 1, { talk: false, scroll: true });
    } catch (e) { /* */ }
    return r;
  };
}
/* Licht um Ratatöskr und seine Goldeichel, damit man sie in dunklen Minen sieht */
{
  const _dl = drawLighting;
  drawLighting = function () {
    if (state !== 'play' || typeof lights === 'undefined' || !Array.isArray(lights)) return _dl.apply(this, arguments);
    const add = [];
    if (RATR.nut) add.push({ x: RATR.nut.x, y: RATR.nut.y, r: 80, a: 0.85 });
    if (RATR.run && RATR.run.wait <= 0) add.push({ x: RATR.run.x, y: RATR.run.y - 14, r: 95, a: 0.9 });
    if (!add.length) return _dl.apply(this, arguments);
    lights.push(...add);
    try { return _dl.apply(this, arguments); } finally { lights.splice(lights.length - add.length, add.length); }
  };
}
