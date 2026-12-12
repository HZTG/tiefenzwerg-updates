'use strict';
/* ================= v4.6: Glücksautomaten – schöner & umfangreicher =================
   Lichterkette, Glasglanz, Bewegungsunschärfe, Gewinn-Symbole leuchten, Münzregen,
   Statistik & Verlauf je Automat, Glücksrad als Bonus alle WHEEL_N Drehs. */
const WHEEL_N = 12;
const WHEEL_PRIZES = [ // [Schlüssel, Gewicht, Farbe, Icon, Text, Beute()]
  ['gold', 22, '#e8b030', 'gold', 'Goldhaufen', () => [{ k: 'gold', n: Math.round(1500 * goldScale()) }]],
  ['gems', 18, '#3ab8e8', 'gem', '40 Juwelen', () => [{ k: 'gems', n: 40 }]],
  ['runes', 14, '#5a7ae8', 'rune', '3 Runensteine', () => [{ k: 'runes', n: 3 }]],
  ['parts', 14, '#8a96a2', 'parts', '40 Waffenteile', () => [{ k: 'parts', n: 40 }]],
  ['coin', 12, '#3ac84a', 'lcoin', 'Glücksmünze', () => [{ k: 'slotCoins', n: 1 }]],
  ['gems2', 8, '#1a7ab8', 'gem', '100 Juwelen', () => [{ k: 'gems', n: 100 }]],
  ['chest', 8, '#b07a3a', 'chest', 'Goldtruhe', () => [{ k: 'chest', tier: 2 }]],
  ['coin3', 4, '#e83a6a', 'lcoin', '3 Glücksmünzen', () => [{ k: 'slotCoins', n: 3 }]],
];
function amInit() {
  if (!Array.isArray(save.slotHist)) save.slotHist = [];
  if (!save.slotStats || typeof save.slotStats !== 'object') save.slotStats = {};
  if (typeof save.slotWheel !== 'number') save.slotWheel = 0;
}
function amStats(m) { amInit(); return save.slotStats[m] || (save.slotStats[m] = { spins: 0, wins: 0, big: 0, jack: 0 }); }

/* ---------- Aufzeichnen ---------- */
{
  const _res = slotResult;
  slotResult = function (R_) {
    amInit();
    const m = R_.m || gmCur(), S = amStats(m);
    S.spins++; if (R_.loot.length) S.wins++; if (R_.big) S.big++; if (R_.res === 'jack') S.jack++;
    save.slotHist.unshift({ m, res: R_.res, s: R_.reels[1], big: !!R_.big, win: R_.loot.length > 0, niete: !!R_.niete });
    save.slotHist.length = Math.min(save.slotHist.length, 10);
    save.slotWheel = Math.min(WHEEL_N, save.slotWheel + 1);
    persist();
    _res.apply(this, arguments);
    if (curTab === 'slots') amCelebrate(R_);
  };
}

/* ---------- Drehen: Unschärfe & schnelle Lichter ---------- */
{
  const _sp = slotSpin;
  slotSpin = function (how, fast) {
    const was = slotBusy; _sp.apply(this, arguments);
    if (was || !slotBusy) return;
    const f = fast ? 0.42 : 1, durs = [1.5 * f, 2.1 * f, 2.7 * f];
    for (let i = 0; i < 3; i++) { const el = $('reel' + i); if (!el) continue; el.classList.add('spin'); setTimeout(() => el.classList.remove('spin'), durs[i] * 1000 - 120); }
    const mc = $('pageBody').querySelector('.slotMachine'); if (mc) mc.querySelectorAll('.smWindow .hit').forEach(c => c.classList.remove('hit'));
  };
}

/* ---------- Aufbau ---------- */
function amLightsHtml() {
  const pts = [], N = 9, M = 6; // oben/unten N, links/rechts M
  for (let i = 0; i < N; i++) pts.push([(i + 0.5) / N * 100, 0]);
  for (let i = 0; i < M; i++) pts.push([100, (i + 0.5) / M * 100]);
  for (let i = N - 1; i >= 0; i--) pts.push([(i + 0.5) / N * 100, 100]);
  for (let i = M - 1; i >= 0; i--) pts.push([0, (i + 0.5) / M * 100]);
  return `<div class="smLights">${pts.map(([x, y], i) => `<i style="left:${x}%;top:${y}%;--d:${i}"></i>`).join('')}</div>`;
}
function amHistHtml(m) {
  amInit();
  const H = save.slotHist.filter(h => h.m === m).slice(0, 8);
  const S = amStats(m), rate = S.spins ? Math.round(S.wins / S.spins * 100) : 0;
  const chips = H.length ? H.map(h => `<span class="amH${h.big ? ' hBig' : h.win ? ' hWin' : ''}" title="${h.res}">${symTag(h.s)}</span>`).join('') : '<span class="small">Noch keine Drehs an diesem Automaten.</span>';
  return `<div class="amPanel" style="--mc:${MACH[m].col}">
    <div class="amHist"><small>Letzte Drehs</small><div class="amHRow">${chips}</div></div>
    <div class="amStats"><span><b>${fmt(S.spins)}</b><small>Drehs</small></span><span><b>${rate} %</b><small>Gewinnrate</small></span><span><b>${fmt(S.big)}</b><small>Große Gewinne</small></span><span><b>${fmt(S.jack)}</b><small>Jackpots</small></span></div>
  </div>`;
}
function amWheelHtml() {
  amInit();
  const n = save.slotWheel, ready = n >= WHEEL_N;
  return `<div class="amWheelBar${ready ? ' ready' : ''}">
    <canvas class="amWheelIc" width="64" height="64"></canvas>
    <span class="grow"><b>Glücksrad</b><br><small>${ready ? 'Bereit! Dreh das Rad für einen Bonus.' : `Noch ${WHEEL_N - n} Drehs bis zum Bonus-Rad`}</small>
      <span class="pbar"><i style="width:${n / WHEEL_N * 100}%"></i></span></span>
    <button class="btn ${ready ? 'gold' : ''} mini" id="amWheelBtn" ${ready ? '' : 'disabled'}>${ready ? '{star} Drehen' : `${n}/${WHEEL_N}`}</button></div>`;
}
{
  const _rs = renderSlots;
  renderSlots = function () {
    _rs.apply(this, arguments);
    const pb = $('pageBody'), mc = pb && pb.querySelector('.slotMachine'); if (!mc) return;
    const m = gmCur(), win = mc.querySelector('.smWindow');
    if (win && !win.querySelector('.smLights')) { win.insertAdjacentHTML('beforeend', '<div class="smGlass"></div>' + amLightsHtml()); }
    const top = mc.querySelector('.smTop');
    if (top && !top.querySelector('.smEmblem')) top.insertAdjacentHTML('afterbegin', `<div class="smEmblem">${symTag(MACH[m].jack)}</div>`);
    const note = mc.querySelector('.smNote'); if (note) note.insertAdjacentHTML('beforebegin', rich(amWheelHtml()));
    mc.insertAdjacentHTML('afterend', rich(amHistHtml(m)));
    amPaintWheelIc(pb);
    const wb = $('amWheelBtn'); if (wb) wb.onclick = () => { if (slotBusy || gmAuto) { toastMenu('Erst die Walzen anhalten lassen'); return; } amOpenWheel(); };
    // Gewinn-Symbole im Fenster markieren (letztes Ergebnis)
    const R_ = slotLastRes; if (R_ && R_.reels && R_.loot.length && !slotBusy) amMarkHits(R_);
  };
}
function amMarkHits(R_) {
  const r = R_.reels, same = i => r.filter(x => x === r[i]).length >= 2;
  for (let i = 0; i < 3; i++) { if (!same(i)) continue; const el = $('reel' + i); if (!el) continue; const cells = el.querySelectorAll('.cell'); const c = cells[cells.length - 2] || cells[1]; if (c) c.classList.add('hit'); }
}

/* ---------- Jubel: Münz- & Juwelenregen, Jackpot-Banner ---------- */
function amCelebrate(R_) {
  const pb = $('pageBody'), mc = pb && pb.querySelector('.slotMachine'); if (!mc || !R_.loot.length) return;
  amMarkHits(R_);
  if (gmAuto && !R_.big) return;
  const lay = document.createElement('div'); lay.className = 'amFx'; mc.appendChild(lay);
  const jack = R_.res === 'jack', n = (typeof GFX !== 'undefined' && GFX.particles === 0) ? 6 : jack ? 36 : R_.big ? 22 : 10;
  const ics = jack ? ['coin', 'gem', MACH[R_.m || gmCur()].jack] : R_.big ? ['coin', 'gem'] : ['coin'];
  for (let i = 0; i < n; i++) {
    const s = document.createElement('img'); s.src = symImg(pick(ics)); s.className = 'amCoin';
    const ang = rand(-2.6, -0.5), sp = rand(90, jack ? 260 : 190);
    s.style.setProperty('--x', `${Math.cos(ang) * sp}px`); s.style.setProperty('--y', `${Math.sin(ang) * sp}px`); s.style.setProperty('--r', `${rand(-540, 540)}deg`);
    s.style.animationDelay = `${rand(0, jack ? 0.6 : 0.25)}s`; lay.appendChild(s);
  }
  if (R_.big) { const bn = document.createElement('div'); bn.className = 'amBanner' + (jack ? ' jack' : ''); bn.textContent = jack ? 'JACKPOT!' : R_.res === 'chest' ? 'TRUHE!' : 'GROSSER GEWINN!'; lay.appendChild(bn); }
  setTimeout(() => lay.remove(), jack ? 3200 : 2200);
}

/* ---------- Glücksrad ---------- */
let amWheelImgs = null;
function amWheelIcons() { if (amWheelImgs) return amWheelImgs; amWheelImgs = WHEEL_PRIZES.map(w => iconCanvas(w[3])); return amWheelImgs; }
function amDrawWheel(g, S, rot, hi) {
  const R = S / 2 - 8, n = WHEEL_PRIZES.length, seg = TAU / n, ic = amWheelIcons();
  g.clearRect(0, 0, S, S); g.save(); g.translate(S / 2, S / 2);
  g.beginPath(); g.arc(0, 0, R + 6, 0, TAU); g.fillStyle = '#3a2410'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#c9a24a'; g.stroke();
  g.save(); g.rotate(rot);
  for (let i = 0; i < n; i++) { const a0 = -Math.PI / 2 + i * seg - seg / 2;
    g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, a0, a0 + seg); g.closePath();
    const gr = g.createRadialGradient(0, 0, R * 0.2, 0, 0, R); gr.addColorStop(0, '#fff6e0'); gr.addColorStop(1, WHEEL_PRIZES[i][2]); g.fillStyle = gr; g.fill();
    if (hi === i) { g.fillStyle = 'rgba(255,255,255,.45)'; g.fill(); }
    g.lineWidth = 2; g.strokeStyle = '#2a1608'; g.stroke();
    g.save(); g.rotate(a0 + seg / 2 + Math.PI / 2); g.drawImage(ic[i], -R * 0.17, -R * 0.86, R * 0.34, R * 0.34); g.restore(); }
  g.restore();
  for (let i = 0; i < 16; i++) { const a = i * TAU / 16; g.beginPath(); g.arc(Math.cos(a) * (R + 3), Math.sin(a) * (R + 3), 2.2, 0, TAU); g.fillStyle = (i + Math.floor(rot * 3)) % 2 ? '#fff4b0' : '#ffb02a'; g.fill(); }
  g.beginPath(); g.arc(0, 0, R * 0.16, 0, TAU); g.fillStyle = '#c9a24a'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#2a1608'; g.stroke();
  g.restore();
  // Zeiger oben
  g.beginPath(); g.moveTo(S / 2 - 11, 2); g.lineTo(S / 2 + 11, 2); g.lineTo(S / 2, 26); g.closePath(); g.fillStyle = '#e83a3a'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#2a1608'; g.stroke();
}
function amPaintWheelIc(root) { root.querySelectorAll('canvas.amWheelIc').forEach(c => amDrawWheel(c.getContext('2d'), c.width, time * 0.4, -1)); }
function amOpenWheel() {
  amInit(); if (save.slotWheel < WHEEL_N) return;
  showPanel('{star} Glücksrad', `<div class="center"><canvas id="amWheel" width="280" height="280" style="width:16rem;height:16rem"></canvas></div><div class="center amWheelMsg" id="amWheelMsg">Tippe auf „Drehen“!</div>`,
    [{ label: '★ Drehen', cls: 'gold', fn: amSpinWheel }]);
  const c = $('amWheel'); if (c) amDrawWheel(c.getContext('2d'), c.width, 0, -1);
}
function amSpinWheel() {
  if (save.slotWheel < WHEEL_N || amSpinWheel.busy) return;
  const c = $('amWheel'); if (!c) return;
  amSpinWheel.busy = true; save.slotWheel = 0;
  const idx = rollTier(WHEEL_PRIZES.map(w => w[1])), P = WHEEL_PRIZES[idx], loot = P[5]();
  for (const l of loot) if (l.k === 'chest') save.pending.push(l.tier); applyLoot(loot.filter(l => l.k !== 'chest')); persist(); // sofort gutschreiben
  const n = WHEEL_PRIZES.length, seg = TAU / n, target = TAU * 5 - idx * seg + rand(-seg * 0.35, seg * 0.35);
  const btns = $('panelBtns').querySelectorAll('button'); if (btns) btns.forEach(b => b.disabled = true);
  const g = c.getContext('2d'), T = 3.6, t0 = performance.now(); let lastSeg = -1;
  const step = now => {
    const k = Math.min(1, (now - t0) / 1000 / T), e = 1 - Math.pow(1 - k, 3.4), rot = target * e;
    const cur = Math.floor(((rot + seg / 2) % TAU) / seg); if (cur !== lastSeg) { lastSeg = cur; if (k < 0.98) sfx('click'); }
    amDrawWheel(g, c.width, rot, k >= 1 ? idx : -1);
    if (k < 1) { requestAnimationFrame(step); return; }
    amSpinWheel.busy = false; sfx('loot');
    const m = $('amWheelMsg'); if (m) m.innerHTML = rich(`Gewonnen: <b>{${P[3]}} ${P[4]}</b>${loot[0].k === 'chest' ? ' – wartet bei den Truhen' : ''}`);
    if (btns) btns.forEach(b => { b.disabled = false; });
    { const bb = $('panelBtns'); if (bb) { bb.innerHTML = ''; const ok = document.createElement('button'); ok.className = 'btn green'; ok.innerHTML = rich('{check} Super!'); ok.onclick = () => { hidePanel(); updateMenu(); if (curTab === 'slots') renderPage(); }; bb.appendChild(ok); } }
  };
  requestAnimationFrame(step);
}
amInit();
