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
const RAT = { x: 182, y: 152, face: 1, side: 0, jump: null, bubble: null, next: 6, autoT: 0, talkT: 0, flick: 0, hit: null, shown: false, said: 0 };
function ratSay(txt, dur = 5.5) {
  const wrap = $('wrap'); if (!wrap) return;
  let b = RAT.bubble; if (!b) { b = RAT.bubble = document.createElement('div'); b.className = 'ratBubble'; b.onclick = () => ratHide(); wrap.appendChild(b); }
  b.innerHTML = `<b>Ratatöskr</b>${txt}`; b.classList.add('on'); RAT.talkT = dur; RAT.flick = 0.6;
  ratPlace();
}
function ratHide() { if (RAT.bubble) RAT.bubble.classList.remove('on'); RAT.talkT = 0; }
function ratLine() {
  const tips = ratTips(); RAT.said++;
  if (tips.length && RAT.said % 2 === 1) return tips[(RAT.said >> 1) % tips.length];
  return RAT_GOSSIP[(Math.random() * RAT_GOSSIP.length) | 0];
}
function ratPlace() {
  const sc = typeof scale !== 'undefined' ? scale : 1;
  if (RAT.hit) { RAT.hit.style.left = (RAT.x - 30) * sc + 'px'; RAT.hit.style.top = (RAT.y - 86) * sc + 'px'; RAT.hit.style.width = 70 * sc + 'px'; RAT.hit.style.height = 92 * sc + 'px'; }
  if (RAT.bubble) { const right = RAT.x > 270; RAT.bubble.style.left = (right ? Math.max(8, (RAT.x - 300) * sc) : Math.max(8, (RAT.x - 40) * sc)) + 'px'; RAT.bubble.style.top = ''; RAT.bubble.style.bottom = ((typeof H !== 'undefined' ? H : 960) - RAT.y + 92) * sc + 'px'; RAT.bubble.classList.toggle('r', right); }
}
function ratOnHome() { return state === 'menu' && typeof curTab !== 'undefined' && curTab === 'home' && $('panel').classList.contains('hidden'); }
{
  const _hh = drawHomeHero;
  drawHomeHero = function () {
    _hh.apply(this, arguments);
    const dt = Math.min(0.05, Math.max(0, time - (RAT.lt || time))); RAT.lt = time;
    // Banner-Stäbe links/rechts: Ratatöskr hüpft ab und zu hinüber
    const py = HERO.y + 64, spots = [[HERO.x + 128, py], save.petOn && save.petOn !== 'ratatoskr' ? [HERO.x + 96, py + 14] : [HERO.x - 132, py]];
    if (!RAT.jump) { const sp = spots[RAT.side]; RAT.x = sp[0]; RAT.y = sp[1]; RAT.face = RAT.x > HERO.x ? -1 : 1;
      RAT.next -= dt; if (RAT.next <= 0 && RAT.talkT <= 0) { RAT.next = 9 + Math.random() * 8; RAT.jump = { t: 0, from: sp, to: spots[1 - RAT.side] }; } }
    else { const J = RAT.jump; J.t += dt / 0.9; const k = Math.min(1, J.t); RAT.x = J.from[0] + (J.to[0] - J.from[0]) * k; RAT.y = J.from[1] + (J.to[1] - J.from[1]) * k - Math.sin(k * Math.PI) * 70;
      RAT.face = J.to[0] > J.from[0] ? 1 : -1; if (J.t >= 1) { RAT.side = 1 - RAT.side; RAT.jump = null; RAT.flick = 0.5; } }
    RAT.flick = Math.max(0, RAT.flick - dt); if (RAT.talkT > 0) { RAT.talkT -= dt; if (RAT.talkT <= 0) ratHide(); }
    ratDraw(ctx, RAT.x, RAT.y, 1.85, time, RAT.face, { flick: Math.sin(RAT.flick * 20) * RAT.flick, talk: RAT.talkT > 0, scroll: RAT.talkT > 0, noShadow: !!RAT.jump, hop: RAT.jump ? 0 : Math.max(0, Math.sin(time * 6)) * (RAT.flick > 0 ? 3 : 0) });
    // Antippen-Fläche
    if (!RAT.hit) { RAT.hit = document.createElement('div'); RAT.hit.className = 'ratHit'; RAT.hit.title = 'Ratatöskr';
      RAT.hit.onclick = e => { e.stopPropagation(); if (typeof sfx === 'function') sfx('click'); if (RAT.bubble && RAT.bubble.classList.contains('on')) ratHide(); else ratSay(ratLine()); };
      $('wrap').appendChild(RAT.hit); }
    RAT.shown = time; ratPlace();
    // einmal pro Besuch im Lager von selbst etwas sagen
    if (ratOnHome()) { RAT.autoT += dt; if (RAT.autoT > 6 && !RAT.autoDone) { RAT.autoDone = true; const tips = ratTips(); if (tips.length) ratSay(tips[0], 5); } }
  };
  setInterval(() => { const on = ratOnHome() && time - (RAT.shown || -9) < 0.5; if (RAT.hit) RAT.hit.style.display = on ? '' : 'none'; if (!on && RAT.bubble) ratHide(); if (!on) { RAT.autoT = 0; if (state !== 'menu') RAT.autoDone = false; } }, 250);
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
