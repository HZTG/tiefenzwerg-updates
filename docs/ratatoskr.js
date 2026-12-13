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
  P: null, pt: null, j: null, seek: null, jx: 0, jy: 0, px: -1e4, py: -1e4, face: 1, lastSide: -1 };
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
  while (S.i < 40) { S.i++; const P = ratTryCand(S); if (P) { RAT.seek = null; S.done(P); return; } if (performance.now() - t0 > 1.2) return; }
  RAT.seek = null; S.done(null);
}
function ratCur() { // aktuelle Position in #wrap-Koordinaten
  if (RAT.mode === 'perch' && RAT.P) { const p = ratPerchPt(RAT.P); return { x: p.x, y: p.y, side: 2 }; }
  if (RAT.mode === 'jump' && RAT.j) return { x: RAT.jx, y: RAT.jy, side: 2 };
  return ratPos(RAT.s);
}
function ratJump(to, fast) { // Sprung zu einem Randpunkt ({s}) oder Sitzplatz ({P})
  const c = ratCur(), tp = to.P ? ratPerchPt(to.P) : ratPos(to.s), d = Math.hypot(tp.x - c.x, tp.y - c.y);
  RAT.j = { x0: c.x, y0: Math.max(RAT.R.top + 8, Math.min(RAT.R.bot, c.y)), to, t: 0, dur: Math.min(0.75, 0.28 + d / (fast ? 1400 : 900)), h: Math.min(90, 26 + d * 0.18) };
  RAT.mode = 'jump'; RAT.seek = null; RAT.tgt = null; RAT.pt = null; RAT.then = null; RAT.dir = tp.x >= c.x ? 1 : -1; RAT.flick = 0.4;
}
function ratLeave(fast) { // vom Sitzplatz zurück an den Rand (nächste Seite)
  const c = ratCur(), side = c.x < RAT.R.w / 2 ? 3 : 1, f = Math.max(0.08, Math.min(0.92, (c.y - RAT.R.top) / RAT.R.h));
  RAT.P = null; ratJump({ s: ratSOf(side, f) }, fast);
}
function ratVisible() { return state === 'menu' && !document.getElementById('mgOv') && !$('menu').classList.contains('hidden') && !document.hidden; }
function ratNote(txt) {
  const wrap = $('wrap'); let n = RAT.note; if (!n) { n = RAT.note = document.createElement('div'); n.className = 'ratNote'; n.onclick = () => n.classList.remove('on'); wrap.appendChild(n); }
  n.innerHTML = `<i>🌰</i><span>${txt}</span>`; n.style.bottom = (RAT.R ? Math.max(8, wrap.getBoundingClientRect().height - RAT.R.bot + 14) : 80) + 'px';
  n.classList.add('on'); RAT.noteT = 6;
}
function ratDecide() { // was als Nächstes? (nur wenn die Ruhezeit um ist)
  const r = Math.random();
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
  const vis = ratVisible();
  if (!RAT.cv) { const c = RAT.cv = document.createElement('canvas'); c.className = 'ratCv'; RAT.g = c.getContext('2d');
    const h = RAT.hit = document.createElement('div'); h.className = 'ratHit2'; h.title = 'Ratatöskr';
    h.onpointerdown = e => { e.stopPropagation(); };
    h.onclick = e => { e.stopPropagation(); if (typeof sfx === 'function') sfx('click'); RAT.hop = 0.35; RAT.flick = 0.6; if (RAT.note && RAT.note.classList.contains('on')) RAT.note.classList.remove('on'); else ratNote(ratLine()); };
    $('wrap').append(c, h);
    // Finger kommt nahe → wegflitzen, damit er nichts verdeckt
    $('wrap').addEventListener('pointerdown', e => { if (!RAT.vis || !RAT.R || e.target === RAT.hit || RAT.mode === 'jump') return;
      const p = ratCur(), dx = e.clientX - RAT.R.l - p.x, dy = e.clientY - RAT.R.t - p.y;
      if (dx * dx + dy * dy >= 75 * 75) return; RAT.seek = null;
      if (RAT.mode === 'perch') { RAT.P = null; ratJump({ s: ratPickRest() }, true); }
      else { ratGo(RAT.s + (Math.random() < 0.5 ? -1 : 1) * (150 + Math.random() * 90), 420, () => { RAT.rest = 2 + Math.random() * 3; }); RAT.flick = 0.5; } }, true);
    // Scroll-Stand merken (Scroll-Ereignisse kommen ohnehin, hier kostet das Lesen nichts extra)
    document.addEventListener('scroll', e => { const t = e.target; if (t && t.nodeType === 1) t._ratY = t.scrollTop; }, { capture: true, passive: true });
  }
  if (vis !== RAT.vis) { RAT.vis = vis; RAT.cv.style.display = RAT.hit.style.display = vis ? '' : 'none'; if (!vis && RAT.note) RAT.note.classList.remove('on'); RAT.px = -1e4; }
  if (!vis) { RAT.lt = now; return; }
  const dt = Math.min(0.1, (now - (RAT.lt || now)) / 1000); RAT.lt = now; RAT.t += dt;
  if ((RAT.rT -= dt) <= 0 || !RAT.R) { RAT.R = ratRect(); RAT.rT = 0.8; try { RAT.tipN = ratTips().length; } catch (e) { RAT.tipN = 0; } if (RAT.s < 0) RAT.s = ratPickRest();
    if (RAT.mode === 'perch' && RAT.P && (!RAT.P.el.isConnected || !ratCapture(RAT.P))) ratLeave(true); }
  // Bewegung
  let moving = false;
  if (RAT.mode === 'jump') {
    const J = RAT.j; J.t += dt; const k = Math.min(1, J.t / J.dur), e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
    if (J.to.P && !J.to.P.el.isConnected) { J.to = { s: ratPickRest() }; }
    const tp = J.to.P ? ratPerchPt(J.to.P) : ratPos(J.to.s);
    RAT.jx = J.x0 + (tp.x - J.x0) * e; RAT.jy = J.y0 + (tp.y - J.y0) * e - J.h * 4 * k * (1 - k); moving = true;
    if (k >= 1) { RAT.j = null; RAT.flick = 0.5; RAT.hop = 0.2; RAT.rest = 3 + Math.random() * 6;
      if (J.to.P) { RAT.mode = 'perch'; RAT.P = J.to.P; RAT.face = RAT.dir; } else { RAT.mode = 'rail'; RAT.s = J.to.s; RAT.P = null; } }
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
  RAT.flick = Math.max(0, RAT.flick - dt); RAT.hop = Math.max(0, RAT.hop - dt);
  if (RAT.noteT > 0 && (RAT.noteT -= dt) <= 0 && RAT.note) RAT.note.classList.remove('on');
  // Position: jedes Bild nur, wenn sie sich geändert hat (fährt so beim Scrollen flüssig mit)
  const p = ratCur(), S = 76;
  if (Math.abs(p.x - RAT.px) > 0.05 || Math.abs(p.y - RAT.py) > 0.05 || p.side !== RAT.lastSide) {
    RAT.px = p.x; RAT.py = p.y;
    RAT.cv.style.transform = `translate(${(RAT.px - S / 2).toFixed(1)}px,${(RAT.py - S / 2).toFixed(1)}px)`;
    RAT.hit.style.transform = `translate(${(RAT.px - 22).toFixed(1)}px,${(RAT.py - (p.side === 2 ? 34 : 22)).toFixed(1)}px)`;
  }
  // Zeichnen gedrosselt: in Bewegung ~30 Bilder/s, in Ruhe ~12
  const tip = !moving && RAT.tipN && Math.sin(RAT.t * 1.3) > 0.85, busy = moving || RAT.hop > 0 || RAT.flick > 0 || tip;
  if (now - RAT.dl < (busy ? 30 : 80) && p.side === RAT.lastSide) return;
  RAT.dl = now; RAT.lastSide = p.side;
  const dpr = Math.min(2, window.devicePixelRatio || 1), c = RAT.cv;
  if (c.width !== S * dpr) { c.width = c.height = S * dpr; c.style.width = c.style.height = S + 'px'; }
  const g = RAT.g, onRail = RAT.mode === 'rail', dir = onRail ? (moving ? RAT.dir : (p.side === 1 || p.side === 3 ? -1 : RAT.dir)) : (moving ? RAT.dir : RAT.face); // in Ruhe: Kopf nach oben
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
  const M = onRail ? [[dir, 0, 0, -1], [0, dir, 1, 0], [-dir, 0, 0, 1], [0, -dir, -1, 0]][p.side] : [-dir, 0, 0, 1];
  // Füße an der Kante, Körper zeigt in den Bildschirm hinein
  g.setTransform(M[0] * dpr, M[1] * dpr, M[2] * dpr, M[3] * dpr, S / 2 * dpr, S / 2 * dpr);
  const hop = RAT.mode === 'jump' ? 0 : moving ? Math.abs(Math.sin(RAT.t * 18)) * 2.5 : RAT.hop > 0 ? Math.sin(RAT.hop / 0.35 * Math.PI) * 7 : 0;
  ratDraw(g, 0, 0, 0.72, RAT.t, 1, { noShadow: true, hop, flick: moving ? Math.sin(RAT.t * 18) * 0.2 : Math.sin(RAT.flick * 20) * RAT.flick, scroll: tip });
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
        damageEnemy(e, p.atk * 0.55, false); spark(e.x, e.y, a.gold ? '#ffd34d' : '#c8823a', 7, 150, 2.5, 0.35);
        if (a.gold && a.hops > 0) { let nx = null, bd = 170 * 170; for (const o of enemies) { if (o === e || !(o.hp > 0) || o.dead || a.hit && a.hit.includes(o)) continue; const d = (o.x - e.x) ** 2 + (o.y - e.y) ** 2; if (d < bd) { bd = d; nx = o; } }
          if (nx) { ratThrow(nx, true, a.hops - 1, [e.x, e.y]); RATR.fx[RATR.fx.length - 1].hit = (a.hit || []).concat([e]); } } } }
    // Begleiter-Fähigkeit: Eichelhagel
    if (typeof petAb === 'function' && petAb() === 'ratatoskr') {
      RATR.petT -= dt;
      if (RATR.petT <= 0) { const e = typeof petNear === 'function' ? petNear(360) : null;
        if (e) { RATR.petT = 2.5; RATR.cnt++; const gold = RATR.cnt % 4 === 0; ratThrow(e, gold, gold ? 2 : 0); if (gold) addText(p.x, p.y - 46, 'Goldeichel!', '#ffd34d'); }
        else RATR.petT = 0.4; }
    }
    // neuer Raum → vielleicht flitzt Ratatöskr durch und lässt eine Goldeichel fallen
    if (run.room !== RATR.room) { RATR.room = run.room; RATR.nut = null; RATR.run = null;
      const boss = enemies.some(e => e.boss || (typeof EN !== 'undefined' && EN[e.type] && EN[e.type].boss));
      if (!boss && RATR.n < 2 && run.room > 1 && Math.random() < 0.22) RATR.run = { wait: 1.2 + Math.random() * 2, x: 0, y: 0, dir: 0, drop: 0, said: false }; }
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
        else { const j = 3 + run.ch; run.gems += j; addText(p.x, p.y - 48, `🌰 +${j} {gem}`, '#ffd34d', true); }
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
      else if (RATR.got) txt = `Du hast ${RATR.got} Goldeichel${RATR.got > 1 ? 'n' : ''} aufgesammelt!${petOwned('ratatoskr') ? ' Dafür gab’s Juwelen.' : ` Noch ${Math.max(0, RAT_NEED - (save.ratNuts || 0))}, dann komm ich als Begleiter mit.`}`;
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
