'use strict';
/* ================= 8.2: Paket F – kleine Inhalte ================= */

/* ---------- F1: Jede 100. Welle im Yggdrasil ein wechselnder Boss ----------
   100, 400, 700 … Max der Bananen-Brecher (wie bisher)
   200, 500, 800 … Herrscher-Duell: zwei Herrscher aus verschiedenen Kapiteln gleichzeitig
   300, 600, 900 … Champion-Parade: drei Champions nacheinander, der letzte mit Herrscher-Unterstützung */
function f1Mode() {
  if (!run || !run.endless || run.daily || run.room < 100 || run.room % 100) return null;
  const n = run.room / 100, m = (n - 1) % 3;
  return m === 0 ? null : m === 1 ? 'duel' : 'parade';
}
{
  const _pdmr = pdMaxRoom;
  pdMaxRoom = function () { return _pdmr.apply(this, arguments) && !f1Mode(); };
}
function f1Dps() {
  const WT = WTYPES[p.wtype] || {};
  const v = p.atk * p.atkSpd * (1 + Math.min(1, p.crit || 0) * ((p.critMul || 2) - 1)) * (WT.count || 1) * (WT.aoe ? 1.25 : 1) * (1 + (p.skills.front || 0) * 0.6 + (p.skills.multi || 0) * 0.6);
  return Number.isFinite(v) ? Math.max(40, v) : 40;
}
function f1Lords() { return Object.keys(LORDS).map(Number).filter(k => k >= 1 && k <= CHAPTERS.length && LORDS[k] && LORDS[k].champ); }
function f1SpawnLordOf(ch, x) {
  const och = run.ch, oCH = CH;
  run.ch = ch; CH = CHAPTERS[ch - 1];
  try { const e = spawnLord(); e.x = x; e.name = CHAPTERS[ch - 1].boss; e.f1 = true; return e; } finally { run.ch = och; CH = oCH; }
}
function f1SpawnChampOf(ch, x) {
  const och = run.ch, oCH = CH;
  run.ch = ch; CH = CHAPTERS[ch - 1];
  try { const e = spawnChampion(); e.x = x; e.f1 = true; return e; } finally { run.ch = och; CH = oCH; }
}
{
  const _br = buildRoom;
  buildRoom = function () {
    const r = _br.apply(this, arguments);
    const mode = f1Mode(); if (!mode || !p) return r;
    const n = run.room / 100, dps = f1Dps(), L = f1Lords().sort(() => Math.random() - 0.5);
    enemies = enemies.filter(e => !e.boss && !e.champ);
    run.f1 = { mode, n, wave: 0, done: false, list: L };
    toasts = toasts.filter(t => !/erwacht/.test(t.txt));
    if (mode === 'duel') {
      const a = f1SpawnLordOf(L[0], W / 2 - 110), b = f1SpawnLordOf(L[1] || L[0], W / 2 + 110);
      for (const e of [a, b]) { e.maxHp = e.hp = Math.max(3000, dps * 30 * (1 + (n - 1) * 0.45)); e.dmg = Math.max(e.dmg, p.maxHp * 0.06 * (1 + (n - 1) * 0.2)); }
      toast(`{skull} Tiefe ${run.room}: Herrscher-Duell! ${a.name} & ${b.name}`, '#ff8a6a');
    } else {
      run.f1.wave = 1; f1Parade();
      toast(`{skull} Tiefe ${run.room}: Champion-Parade!`, '#ff8a6a');
    }
    return r;
  };
}
function f1Parade() {
  const F = run.f1, dps = f1Dps(), n = F.n, ch = F.list[(F.wave - 1) % F.list.length];
  const e = f1SpawnChampOf(ch, W / 2);
  e.maxHp = e.hp = Math.max(2000, dps * 16 * (1 + (n - 1) * 0.45)); e.dmg = Math.max(e.dmg, p.maxHp * 0.05 * (1 + (n - 1) * 0.2));
  roomCleared = false;
  if (F.wave === 3) { const l = f1SpawnLordOf(F.list[3 % F.list.length], W / 2 + 120); l.maxHp = l.hp = e.maxHp * 0.8; l.dmg = e.dmg; }
  toast(`{warn} Champion ${F.wave}/3: ${e.name}`, '#ffb06a');
}
{
  const _up = update;
  update = function (dt) {
    const r = _up.apply(this, arguments);
    const F = run && run.f1;
    if (F && !F.done && state === 'play' && p) {
      if (F.room === undefined) F.room = run.room;
      if (F.room !== run.room) { delete run.f1; return r; }
      const alive = enemies.some(e => (e.f1 || e.boss || e.champ) && e.hp > 0);
      if (!alive) {
        if (F.mode === 'parade' && F.wave < 3) { F.wave++; f1Parade(); return r; }
        F.done = true;
        const x = W / 2, y = R.y + 260, gems = 45 * F.n;
        run.gems += gems; addText(x, y - 60, `+${gems} {gem}`, '#8fe6ff', true);
        for (let i = 0; i < 16; i++) dropPickup('gold', x + rand(-40, 40), y + rand(-20, 20), Math.round((10 + run.ch * 6) * p.goldMul));
        dropPickup('chest', x, y, 3); dropPickup('chest', x + 30, y, 10 + Math.min(run.ch, 10));
        dropWeapon(x - 30, y, rollWeapon(2, 0.4));
        toast(F.mode === 'duel' ? '{crown} Beide Herrscher besiegt!' : '{crown} Champion-Parade geschafft!', '#ffd83a');
      }
    }
    return r;
  };
}

/* ---------- F2: Ratatöskr taucht selten in einem Level auf und hilft – auf seine Art ---------- */
const RF2_ACTS = {
  hagel:   { say: ['Eichelhagel! Wer hat Nüsse bestellt?', 'Achtung, Nuss von oben!', 'Ich hab noch ein paar übrig …'] },
  klatsch: { say: ['Psst … Nidhöggr findet euch langweilig!', 'Wusstet ihr schon? Eure Mama ist ein Stein!', 'Ich hab gehört, ihr schnarcht!'] },
  picknick:{ say: ['Mund auf, Zwerg! Nüsse machen stark.', 'Picknick-Pause! Hier, iss was.', 'Vitamine aus Yggdrasil!'] },
  klau:    { say: ['Danke für die Spende!', 'Das gehört jetzt mir … äh, dir!', 'Wer nicht aufpasst, ist sein Gold los!'] },
};
const RF2 = { q: null, runN: 0, room: -1 };
{
  const _sr = startRun;
  startRun = function () { RF2.q = null; RF2.runN = 0; RF2.room = -1; return _sr.apply(this, arguments); };
}
function rf2Start(act) {
  const ks = Object.keys(RF2_ACTS); act = act || ks[(Math.random() * ks.length) | 0];
  if (act === 'picknick' && p.hp > p.maxHp * 0.8 && Math.random() < 0.7) act = 'hagel';
  const dir = Math.random() < 0.5 ? 1 : -1, say = RF2_ACTS[act].say;
  RF2.q = { act, dir, ph: 'in', t: 0, x: dir > 0 ? R.x - 30 : R.x + R.w + 30, y: Math.min(R.y + R.h - 60, Math.max(R.y + 60, p.y + rand(-50, 50))),
    tx: Math.max(R.x + 50, Math.min(R.x + R.w - 50, p.x - dir * 90)), say: say[(Math.random() * say.length) | 0], n: 0, cd: 0, nut: null };
  RF2.runN++;
  return RF2.q;
}
{
  const _up = update;
  update = function (dt) {
    const r = _up.apply(this, arguments);
    if (typeof ratRunOk !== 'function' || !ratRunOk() || !(dt > 0)) return r;
    if (run.room !== RF2.room) { RF2.room = run.room; RF2.q = null;
      const boss = enemies.some(e => e.boss || e.champ || (EN[e.type] && EN[e.type].boss));
      const cap = run.endless ? 2 : 1;
      if (!boss && !f1Mode() && run.room >= 3 && RF2.runN < cap && !RATR.run && enemies.length >= 3 && Math.random() < 0.06) { rf2Start(); RF2.q.ph = 'wait'; RF2.q.t = 1.5 + Math.random() * 2; } }
    const Q = RF2.q; if (!Q) return r;
    const live = enemies.filter(e => e.hp > 0 && !e.dead);
    if (Q.ph === 'wait') { if ((Q.t -= dt) <= 0) { Q.ph = 'in'; Q.t = 0; } return r; }
    Q.t += dt;
    if (Q.ph === 'in') {
      const d = Q.tx - Q.x; Q.x += Math.sign(d) * Math.min(Math.abs(d), 380 * dt);
      if (Math.abs(d) < 2) { Q.ph = 'act'; Q.t = 0; Q.bub = 2.6; sfx && sfx('click'); }
    } else if (Q.ph === 'act') {
      Q.bub -= dt; Q.cd -= dt;
      if (Q.act === 'hagel') {
        if (Q.cd <= 0 && Q.n < 10 && live.length) { Q.cd = 0.16; Q.n++; const e = live[(Math.random() * live.length) | 0]; ratThrow(e, Q.n % 3 === 0, Q.n % 3 === 0 ? 3 : 0, [Q.x, Q.y - 22]); }
        if (Q.n >= 10 || (!live.length && Q.t > 1)) Q.done = true;
      } else if (Q.act === 'klatsch') {
        if (!Q.n && Q.t > 0.6) { Q.n = 1; for (const e of live) { e.slow = Math.max(e.slow || 0, 6); addText(e.x, e.y - (e.r || 14) - 14, rand(0, 1) < 0.5 ? '?!' : '…', '#ffd0a0'); } toast('🐿️ Ratatöskr lästert – alle Gegner sind beleidigt und langsam!', '#ffb070'); }
        if (Q.t > 2.4) Q.done = true;
      } else if (Q.act === 'picknick') {
        if (!Q.nut && !Q.n && Q.t > 0.5) { Q.n = 1; Q.nut = { x: Q.x, y: Q.y - 20, t: 0 }; }
        if (Q.nut) { const N = Q.nut; N.t += dt; const a = Math.atan2(p.y - 14 - N.y, p.x - N.x), dd = Math.hypot(p.x - N.x, p.y - 14 - N.y), s = Math.min(dd, 420 * dt); N.x += Math.cos(a) * s; N.y += Math.sin(a) * s;
          if (dd < 14) { const h = p.maxHp * 0.35 * (p.healMul || 1); p.hp = Math.min(p.maxHp, p.hp + h); addText(p.x, p.y - 50, `+${fmt(Math.round(h))} ♥`, '#7dff8a', true); spark(p.x, p.y, '#7dff8a', 18, 180, 3, 0.5); sfx && sfx('coin'); Q.nut = null; Q.done = true; } }
      } else if (Q.act === 'klau') {
        if (Q.cd <= 0) { Q.cd = 0.3;
          const e = live.filter(o => !o.rf2).sort((a, b) => Math.hypot(a.x - Q.x, a.y - Q.y) - Math.hypot(b.x - Q.x, b.y - Q.y))[0];
          if (e && Q.n < 6) { Q.n++; e.rf2 = 1; const g = Math.round((25 + run.ch * 12) * (p.goldMul || 1)); for (let i = 0; i < 3; i++) dropPickup('gold', e.x, e.y, g); addText(e.x, e.y - 30, 'Hey!', '#ffd34d'); damageEnemy(e, p.atk * 0.6, false); spark(e.x, e.y, '#ffd34d', 10, 160, 2.5, 0.4); Q.x = e.x - Q.dir * 24; Q.y = e.y + 6; }
          else Q.done = true; }
      }
      if (Q.done && Q.bub <= 0) { Q.ph = 'out'; Q.t = 0; addText(Q.x, Q.y - 50, 'Tschüss!', '#ffb070'); }
    } else if (Q.ph === 'out') {
      Q.x += Q.dir * 420 * dt; if (Q.x < R.x - 70 || Q.x > R.x + R.w + 70) RF2.q = null;
    }
    return r;
  };
  const _dp = drawPlayer;
  drawPlayer = function () {
    _dp.apply(this, arguments);
    const Q = RF2.q; if (state !== 'play' || !Q || Q.ph === 'wait') return;
    const mv = Q.ph !== 'act' || Q.act === 'klau', face = Q.ph === 'act' && !mv ? (p.x >= Q.x ? 1 : -1) : Q.dir;
    ratDraw(ctx, Q.x, Q.y, 1.05, time, face, { hop: mv ? Math.abs(Math.sin(time * 18)) * 5 : Math.abs(Math.sin(time * 6)) * 2, flick: Math.sin(time * (mv ? 18 : 5)) * 0.2, scroll: true });
    if (Q.nut) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(120,255,140,.35)'; ctx.beginPath(); ctx.arc(Q.nut.x, Q.nut.y, 14, 0, TAU); ctx.fill(); ctx.restore(); ratAcorn(ctx, Q.nut.x, Q.nut.y, 1.8, false); }
    if (Q.ph === 'act' && Q.bub > 0) rf2Bubble(ctx, Q.x, Q.y - 58, Q.say, Math.min(1, Q.bub * 3, Q.t * 6));
  };
}
function rf2Bubble(g, x, y, txt, a) {
  g.save(); g.globalAlpha = Math.max(0, a); g.font = 'bold 13px sans-serif';
  const w = Math.min(230, g.measureText(txt).width + 20), lines = [];
  let cur = ''; for (const wd of txt.split(' ')) { const t = cur ? cur + ' ' + wd : wd; if (g.measureText(t).width > w - 18 && cur) { lines.push(cur); cur = wd; } else cur = t; } lines.push(cur);
  const h = lines.length * 16 + 12, bx = Math.max(R.x + 4, Math.min(R.x + R.w - w - 4, x - w / 2)), by = y - h;
  g.fillStyle = '#fff8ea'; g.strokeStyle = '#3a2210'; g.lineWidth = 2;
  g.beginPath(); g.roundRect ? g.roundRect(bx, by, w, h, 9) : g.rect(bx, by, w, h); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(x - 7, by + h - 1); g.lineTo(x, by + h + 9); g.lineTo(x + 7, by + h - 1); g.fill(); g.stroke();
  g.fillStyle = '#3a2210'; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => g.fillText(l, bx + w / 2, by + 14 + i * 16));
  g.restore();
}
{
  const _dl = drawLighting;
  drawLighting = function () {
    const Q = RF2.q;
    if (state !== 'play' || !Q || Q.ph === 'wait' || typeof lights === 'undefined' || !Array.isArray(lights)) return _dl.apply(this, arguments);
    lights.push({ x: Q.x, y: Q.y - 14, r: 110, a: 0.9 });
    try { return _dl.apply(this, arguments); } finally { lights.pop(); }
  };
}

/* ---------- F3: Kapitel-2-Gegner schöner, ohne Ruckeln ----------
   - Farbverläufe werden pro Gegnerart einmal gebaut und wiederverwendet (vorher jedes Bild neu)
   - lebendiger: Atmen/Hüpfen, Treffer-Stauchen, kurzes Aufploppen beim Erscheinen
   - je Region ein weiches Leuchten und kleine Teilchen (Blasen, Pollen, Sporen, Funken) – nur aus fertigen Bildchen,
     und bei vielen Gegnern oder schwachem Handy automatisch weniger */
const F3_TYPES = { see: ['krabbe', 'qualle', 'aal', 'kugelfisch'], wiese: ['eber', 'kraehe', 'spielstein', 'halmling'], hain: ['moosling', 'irrlicht', 'rindenwicht', 'dornhirsch'], gimle: ['sonnenwaechter', 'lichtfalter', 'wolkenwidder', 'hornblaeser'] };
const F3_FX = { see: { glow: '#7fe8ff', p: 'bubble' }, wiese: { glow: '#fff0a0', p: 'pollen' }, hain: { glow: '#c8ff8a', p: 'spore' }, gimle: { glow: '#ffe08a', p: 'spark' } };
const F3_REG = {}; for (const k in F3_TYPES) for (const t of F3_TYPES[k]) F3_REG[t] = k;
const F3 = { grad: new Map(), parts: [], seq: 0, type: null, cnt: 0, lod: 0 };
const F3_SPR = {};
function f3Spr(kind) {
  if (F3_SPR[kind]) return F3_SPR[kind];
  const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');
  if (kind === 'bubble') { g.strokeStyle = 'rgba(200,250,255,.9)'; g.lineWidth = 1.4; g.beginPath(); g.arc(8, 8, 5.5, 0, TAU); g.stroke(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(6, 6, 1.6, 0, TAU); g.fill(); }
  else { const col = kind === 'pollen' ? '255,240,150' : kind === 'spore' ? '210,255,150' : '255,230,140'; const gr = g.createRadialGradient(8, 8, 0, 8, 8, 8); gr.addColorStop(0, `rgba(${col},1)`); gr.addColorStop(0.35, `rgba(${col},.7)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(0, 0, 16, 16); }
  return (F3_SPR[kind] = c);
}
{
  const _clg = ctx.createLinearGradient.bind(ctx);
  ctx.createLinearGradient = function (x0, y0, x1, y1) {
    if (!F3.type) return _clg(x0, y0, x1, y1);
    const key = F3.type + '|' + (F3.seq++) + '|' + Math.round(x0) + ',' + Math.round(y0) + ',' + Math.round(x1) + ',' + Math.round(y1);
    let gr = F3.grad.get(key);
    if (gr) { gr.addColorStop = F3_NOOP; return gr; }
    gr = _clg(x0, y0, x1, y1); if (F3.grad.size < 600) F3.grad.set(key, gr); return gr;
  };
}
{
  const _crg = ctx.createRadialGradient.bind(ctx);
  ctx.createRadialGradient = function (x0, y0, r0, x1, y1, r1) {
    if (!F3.type) return _crg(x0, y0, r0, x1, y1, r1);
    const key = F3.type + '|r' + (F3.seq++) + '|' + Math.round(x1) + ',' + Math.round(y1) + ',' + Math.round(r1);
    let gr = F3.grad.get(key);
    if (gr) { gr.addColorStop = F3_NOOP; return gr; }
    gr = _crg(x0, y0, r0, x1, y1, r1); if (F3.grad.size < 600) F3.grad.set(key, gr); return gr;
  };
}
function F3_NOOP() {}
for (const t in F3_REG) {
  const orig = XDRAW[t]; if (!orig) continue;
  const reg = F3_REG[t], FX = F3_FX[reg];
  XDRAW[t] = function (e, fl) {
    if (F3.off) return orig(e, fl);
    const fly = EN[t] && EN[t].fly, s = e.seed || 0, lod = F3.lod;
    // weiches Regionsleuchten hinter dem Gegner (fertiges Bild, billig)
    if (lod < 2) { const ga = ctx.globalAlpha; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = ga * (0.32 + Math.sin(time * 2.4 + s) * 0.08); ctx.drawImage(glowSpr(FX.glow), -26, -30, 52, 52); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = ga; }
    ctx.save();
    // Aufploppen beim Erscheinen, Atmen, Treffer-Stauchen
    const pop = e.spawnT > 0 ? 0.6 + 0.4 * (1 - Math.min(1, e.spawnT / 0.6)) : 1;
    const br = fly ? 0 : Math.sin(time * 3.2 + s) * 0.035, hit = e.flash > 0 ? 0.12 : 0;
    if (fly) ctx.translate(0, Math.sin(time * 2.6 + s) * 2.2);
    ctx.translate(0, 12); ctx.scale(1.12 * pop * (1 + br + hit), 1.12 * pop * (1 - br - hit * 0.7)); ctx.translate(0, -12);
    F3.type = t; F3.seq = 0;
    try { orig(e, fl); } finally { F3.type = null; ctx.restore(); }
    // Teilchen ausstoßen
    if (lod < 2 && Math.random() < (lod ? 0.03 : 0.07)) F3.parts.push({ x: e.x + rand(-e.r, e.r), y: e.y + rand(-e.r, e.r * 0.5), vx: rand(-8, 8), vy: FX.p === 'bubble' ? rand(-34, -20) : FX.p === 'spore' ? rand(-14, -4) : rand(-20, -8), t: 0, life: rand(0.9, 1.6), k: FX.p, s: rand(0.5, 1) });
  };
}
{
  const _up = update;
  update = function (dt) {
    const r = _up.apply(this, arguments);
    if (!(dt > 0)) return r;
    let n = 0; for (const e of enemies) if (F3_REG[e.type]) n++;
    const slow = typeof DYN !== 'undefined' && DYN.f < 0.95;
    F3.lod = n > 24 || (slow && n > 10) ? 2 : n > 12 || slow ? 1 : 0;
    const P = F3.parts;
    for (let i = P.length - 1; i >= 0; i--) { const q = P[i]; q.t += dt; if (q.t >= q.life) { P[i] = P[P.length - 1]; P.pop(); continue; } q.x += (q.vx + Math.sin(q.t * 4 + q.s * 9) * 10) * dt; q.y += q.vy * dt; }
    if (P.length > 80) P.splice(0, P.length - 80);
    if (state !== 'play') P.length = 0;
    return r;
  };
}
function f3DrawParts() {
  const P = F3.parts; if (!P.length) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const q of P) { const a = Math.min(1, q.t * 4, (q.life - q.t) * 2); ctx.globalAlpha = a * 0.9; const sz = (q.k === 'bubble' ? 9 : 11) * q.s; ctx.drawImage(f3Spr(q.k), q.x - sz / 2, q.y - sz / 2, sz, sz); }
  ctx.restore();
}
{
  const _dp = drawPlayer;
  drawPlayer = function () { if (state === 'play') f3DrawParts(); return _dp.apply(this, arguments); };
}

/* ---------- F4: Kapitel-2-Truhen mit eigenem Thema ----------
   Jedes der 20 Level von Kapitel 2 bekommt eine eigene Waffe, die zum Level passt. Die Level-Truhe
   gibt (wie in Kapitel 1) meist diese Waffe, sonst eine zufällige. */
const K2W = [
  ['scherenaxt', 21, 'axe', 'Scherenaxt', 'Zwickt doppelt: flink und +12 % Krit', '#ff7a5a', { crit: 0.12, aspd: 1.08 }, 'Klakks Zange', 'Schere des Meereskönigs'],
  ['quallenstab', 22, 'stormstaff', 'Quallenstab', 'Glimmblitze springen auf 3 Gegner', '#8ff0ff', { col: '#8ff0ff', chain: 3, atk: 0.75 }, 'Glimmas Laterne', 'Licht der Tiefsee'],
  ['perlenarmbrust', 23, 'crossbow', 'Perlenarmbrust', 'Perlenbolzen durchbohren alle Gegner', '#f0d0f0', { pierce: true, atk: 0.85, col: '#f8e8ff' }, 'Perlmuttauge', 'Sliþrs Perlenschuss'],
  ['nagelbombe', 24, 'bomb', 'Nagelbombe', 'Explosion mit riesigem Radius', '#b8c0c8', { aoe: { r: 82, mul: 0.9 }, atk: 1.5, aspd: 0.6 }, 'Splitter der Naglfar', 'Nagel des Totenschiffs'],
  ['netzrad', 25, 'disc', 'Ráns Netzrad', 'Zielsuchendes Frost-Rad, verlangsamt', '#ffd86a', { homing: true, elem: 'ice' }, 'Goldmasche', 'Ráns Fangnetz'],
  ['keilerspeer', 26, 'spear', 'Keilerspeer', 'Wuchtiger Stoß, +8 % Krit', '#c89a5a', { atk: 1.5, crit: 0.08 }, 'Goldborstes Hauer', 'Hauer der grünen Ebene'],
  ['rabenfedern', 27, 'dagger', 'Rabenfedern', '3 zielsuchende Federklingen', '#8a9ab8', { count: 3, homing: true, atk: 0.4 }, 'Krákas Schwingen', 'Federn von Hugin und Munin'],
  ['koenigsstein', 28, 'hammer', 'Königsstein', 'Schwerer Spielstein mit Schockwelle', '#ffd850', { atk: 2, aspd: 0.75, shock: true }, 'Zug des Turms', 'Stein der alten Götter'],
  ['aehrensichel', 29, 'axe', 'Ährensichel', 'Sehr schnelle, leichte Sichel', '#e8d870', { aspd: 1.3, atk: 0.85 }, 'Strás Ernte', 'Sichel der ersten Ernte'],
  ['thingbuch', 30, 'grimoire', 'Thingbuch', '4 goldene Urteilsgeschosse', '#ffe08a', { count: 4, atk: 0.42, col: '#ffe08a' }, 'Hnefis Urteil', 'Gesetzbuch der Götter'],
  ['moosbombe', 31, 'bomb', 'Moosbombe', 'Sporenwolke mit großem Radius', '#9ae070', { aoe: { r: 72, mul: 0.85 }, atk: 1.4, aspd: 0.66, col: '#b8f07a' }, 'Mosis Faust', 'Herz des Mooses'],
  ['irrlaterne', 32, 'firestaff', 'Irrlichtlaterne', 'Zielsuchende Irrlichter', '#d8ff9a', { homing: true, col: '#d8ff9a', elem: null }, 'Lýsas Flackern', 'Laterne der Senke'],
  ['rindenhacke', 33, 'pick', 'Rindenhacke', 'Eisenholz-Hacke, +10 % Krit', '#9a7a4a', { crit: 0.1, atk: 1.2 }, 'Börkrs Ast', 'Kernholz des Rindenwalds'],
  ['dornenarmbrust', 34, 'crossbow', 'Dornenarmbrust', 'Dornenbolzen springen auf 2 Gegner', '#a8e06a', { chain: 2, col: '#c8f070' }, 'Þyrnirs Stachel', 'Dorn des Pfades'],
  ['geweihspeer', 35, 'spear', 'Geweihspeer', 'Durchbohrt alle, +10 % Krit', '#e8f0c0', { pierce: true, crit: 0.1 }, 'Quellgeweih', 'Eikþyrnirs Krone'],
  ['wolkenrad', 36, 'disc', 'Wolkenrad', 'Zwei Wolkenräder pro Wurf', '#f4f6ff', { count: 2, atk: 0.6 }, 'Skýrrs Wirbel', 'Rad der Wolkentreppe'],
  ['falterstab', 37, 'froststaff', 'Falterstab', 'Lichtstaub springt auf 3 Gegner', '#ffe9a0', { chain: 3, col: '#ffe9a0', elem: null, atk: 0.72 }, 'Ljómis Staub', 'Flügel des Lichts'],
  ['schildbrecher', 38, 'hammer', 'Schildbrecher', 'Schockwelle, +6 % Krit', '#ffd860', { shock: true, crit: 0.06, atk: 1.8, aspd: 0.8 }, 'Skjaldars Ramme', 'Brecher des Schildtors'],
  ['hallstab', 39, 'stormstaff', 'Hallstab', 'Schallblitze springen auf 5 Gegner', '#fff0b0', { chain: 5, atk: 0.6, col: '#fff0b0' }, 'Hljóðrs Echo', 'Klang von Gimlé'],
  ['gimlespeer', 40, 'spear', 'Speer von Gimlé', 'Goldener Feuerspeer: schnell, +12 % Krit', '#ffd86a', { spd: 880, crit: 0.12, elem: 'fire' }, 'Goldglanz', 'Strahl der goldenen Halle'],
];
for (const [k, ch, base, name, desc, tint, mods, L, M] of K2W) {
  if (WTYPES[k] || !WTYPES[base]) continue;
  const w = Object.assign({}, WTYPES[base], mods, { name, desc, ic: `{w_${k}}`, base, tint, ch, k2w: true });
  for (const m in mods) if (mods[m] === null) delete w[m];
  w.atk = +(w.atk * (1 + ch * 0.015)).toFixed(3);
  WTYPES[k] = w; LEGEND_NAMES[k] = L; MYTHIC_NAMES[k] = M;
  CH_WEAPONS[ch] = [k];
  const C = CHAPTERS[ch - 1]; if (C && C.chest) C.chest.types = [k];
}
