'use strict';
/* ================= v4.9: Minispiele-Tab – erstes Spiel „Schachtsprung“ =================
   Der Zwerg hüpft im Minenschacht von Plattform zu Plattform nach oben.
   Jede 10. Plattform: +50 Gold · jede 20. Plattform: 1 Glücksmünze.
   Fallen: Bröckelplatte (hält nur einen Sprung), Geisterplatte (man fällt durch), Schleimplatte (klebt – nur ein kleiner Hüpfer).
   Booster: Sprungfeder (+5 Plattformen), Raketen-Lore (+12 Plattformen). */
Object.assign(SFX, { mgjump: [330, 720, 0.08, 'triangle', 0.035], mgspring: [220, 1300, 0.28, 'sine', 0.06], mgcrack: [200, 70, 0.14, 'square', 0.04], mgslime: [160, 90, 0.16, 'sine', 0.05], mgrocket: [120, 900, 0.6, 'sawtooth', 0.04] });
const MG_TOK_CAP = 15; // Glücksmünzen aus Minispielen pro Tag
function mgSave() {
  if (!save.mg || typeof save.mg !== 'object') save.mg = {};
  const M = save.mg; M.sprung = Object.assign({ best: 0, runs: 0, gold: 0, tok: 0, falls: 0, springs: 0 }, M.sprung || {});
  const k = typeof dayKey === 'function' ? dayKey() : new Date().toDateString();
  if (M.day !== k) { M.day = k; M.dayTok = 0; }
  return M;
}
mgSave();

/* ---------- Zeichnen: Plattformen & Pickups ---------- */
const MG_W = 540, MG_H = 960;
function mgPlat(g, P, t) {
  const x = P.x, y = P.y, w = P.w, h = 16;
  if (P.type === 'geist') { // schimmernd, halb durchsichtig
    g.save(); g.globalAlpha = (P.poof ? Math.max(0, 1 - P.poof * 3) : 0.42 + Math.sin(t * 4 + P.x) * 0.1);
    rr(g, x - w / 2, y, w, h, 7); g.fillStyle = '#b8c8ff'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#5a6aa8'; g.setLineDash([5, 4]); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#2a3060'; g.beginPath(); g.arc(x - 7, y + 7, 2, 0, TAU); g.arc(x + 7, y + 7, 2, 0, TAU); g.fill();
    g.restore(); return;
  }
  if (P.broken) { // Bröckel-Stücke fallen
    const k = P.broken; g.save(); g.globalAlpha = Math.max(0, 1 - k * 1.4);
    for (let i = 0; i < 4; i++) { const px = x - w / 2 + (i + 0.5) * w / 4 + (i - 1.5) * k * 40, py = y + k * k * 600 + i * k * 30; g.save(); g.translate(px, py); g.rotate((i - 1.5) * k * 2); rr(g, -w / 8, 0, w / 4 - 2, h, 4); g.fillStyle = '#8a6a44'; g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke(); g.restore(); }
    g.restore(); return;
  }
  g.save();
  g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, x - w / 2 + 3, y + 5, w, h, 7); g.fill();
  let top = '#a07a4a', side = '#6a4a2a';
  if (P.type === 'move') { top = '#7a8a9a'; side = '#4a5664'; }
  if (P.type === 'broeckel') { top = '#9a7a54'; side = '#5e4428'; }
  if (P.type === 'schleim') { top = '#6ac83a'; side = '#3a7a20'; }
  if (P.type === 'feder' || P.type === 'rakete') { top = '#b08a50'; side = '#6a4a2a'; }
  rr(g, x - w / 2, y, w, h, 7); g.fillStyle = side; g.fill();
  rr(g, x - w / 2, y, w, h - 5, 7); g.fillStyle = top; g.fill();
  rr(g, x - w / 2, y, w, h, 7); g.lineWidth = 2.2; g.strokeStyle = OL; g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 1.2;
  if (P.type === 'move') { for (const sx of [-1, 1]) { g.fillStyle = '#ffd34d'; g.beginPath(); g.moveTo(x + sx * (w / 2 - 6), y + 5); g.lineTo(x + sx * (w / 2 - 12), y + 1.5); g.lineTo(x + sx * (w / 2 - 12), y + 8.5); g.closePath(); g.fill(); } }
  else if (P.type === 'broeckel') { g.strokeStyle = '#2a1a0a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x - 4, y + 6); g.lineTo(x - 8, y + 12); g.moveTo(x + 14, y + 1); g.lineTo(x + 9, y + 8); g.lineTo(x + 15, y + 14); g.stroke(); }
  else if (P.type === 'schleim') { g.fillStyle = '#8af04a'; for (let i = 0; i < 4; i++) { const dx = x - w / 2 + 10 + i * (w - 20) / 3, L = 6 + Math.sin(t * 2 + i * 1.7) * 3 + 3; g.beginPath(); g.ellipse(dx, y + h + L / 2 - 2, 2.6, L / 2, 0, 0, TAU); g.fill(); } g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(x - w / 4, y + 4, 8, 2, 0, 0, TAU); g.fill(); }
  else { for (let i = 1; i < 4; i++) { const lx = x - w / 2 + i * w / 4; g.beginPath(); g.moveTo(lx, y + 2); g.lineTo(lx, y + h - 3); g.stroke(); } }
  if (P.type === 'feder') { // Sprungfeder
    const c = P.press > 0 ? 0.45 : 1, sx = x, sy = y;
    g.strokeStyle = '#d8dde4'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 6; i++) { const yy = sy - i * 3.2 * c, xx = sx + (i % 2 ? 8 : -8); i ? g.lineTo(xx, yy) : g.moveTo(sx - 8, sy); } g.stroke();
    g.strokeStyle = OL; g.lineWidth = 1; g.stroke();
    rr(g, sx - 13, sy - 22 * c - 5, 26, 6, 3); g.fillStyle = '#e8463a'; g.fill(); g.lineWidth = 1.8; g.strokeStyle = OL; g.stroke();
  }
  if (P.type === 'rakete' && !P.used) { // Raketen-Lore
    g.save(); g.translate(x, y - 2);
    rr(g, -18, -20, 36, 18, 4); g.fillStyle = '#5a6470'; g.fill(); g.lineWidth = 2; g.strokeStyle = OL; g.stroke();
    g.fillStyle = '#e8463a'; g.beginPath(); g.moveTo(-6, -20); g.lineTo(0, -34); g.lineTo(6, -20); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffd34d'; for (const sx of [-12, 12]) { g.beginPath(); g.arc(sx, -1, 3.4, 0, TAU); g.fill(); g.stroke(); }
    g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,160,40,${0.4 + Math.sin(t * 20) * 0.2})`; g.beginPath(); g.arc(0, -11, 5, 0, TAU); g.fill();
    g.restore();
  }
  g.restore();
}
function mgIcon(name) { try { return iconCanvas(name); } catch (e) { return null; } }
function mgPickup(g, Q, t) {
  if (Q.got) return;
  const bob = Math.sin(t * 3 + Q.x) * 3, x = Q.x, y = Q.y + bob;
  g.save();
  g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(x, y, 2, x, y, 26); gl.addColorStop(0, Q.kind === 'tok' ? 'rgba(120,255,140,.5)' : 'rgba(255,210,80,.5)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.beginPath(); g.arc(x, y, 26, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
  const ic = mgIcon(Q.kind === 'tok' ? 'lcoin' : 'gold'); if (ic) { const s = Q.kind === 'tok' ? 34 : 30, sq = Math.abs(Math.cos(t * 2.4 + Q.x)); g.drawImage(ic, x - s / 2 * (Q.kind === 'tok' ? sq * 0.6 + 0.4 : 1), y - s / 2, s * (Q.kind === 'tok' ? sq * 0.6 + 0.4 : 1), s); }
  if (Q.kind === 'gold') { g.font = '900 13px system-ui, sans-serif'; g.textAlign = 'center'; g.lineWidth = 3.5; g.strokeStyle = '#2a1a0a'; g.strokeText('+' + Q.n, x, y + 26); g.fillStyle = '#ffd34d'; g.fillText('+' + Q.n, x, y + 26); }
  if (Q.kind === 'tok' && Q.capped) { g.font = '800 11px system-ui, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#e9d2ad'; g.fillText('Tageslimit', x, y + 28); }
  g.restore();
}

/* ---------- Das Spiel ---------- */
const MG = { on: false };
function mgOpen(id) {
  if (MG.on) return;
  if (typeof initAudio === 'function') initAudio();
  const ov = document.createElement('div'); ov.id = 'mgOv';
  ov.innerHTML = `<canvas id="mgCv" width="${MG_W}" height="${MG_H}"></canvas><button id="mgX" class="mgX" aria-label="Beenden">✕</button><div id="mgCard" class="mgCard hidden"></div>`;
  document.body.appendChild(ov);
  MG.on = true; MG.cv = $('mgCv'); MG.g = MG.cv.getContext('2d'); MG.ov = ov;
  const fit = () => { const s = Math.min(innerWidth / MG_W, innerHeight / MG_H); MG.cv.style.width = MG_W * s + 'px'; MG.cv.style.height = MG_H * s + 'px'; MG.sc = s; };
  fit(); MG.fit = fit; addEventListener('resize', fit);
  MG.keys = {}; MG.touch = 0;
  MG.kd = e => { if (e.key === 'ArrowLeft' || e.key === 'a') MG.keys.l = 1; if (e.key === 'ArrowRight' || e.key === 'd') MG.keys.r = 1; if (e.key === 'Escape') mgClose(); if ((e.key === ' ' || e.key === 'Enter') && MG.S && MG.S.phase === 'ready') mgBegin(); };
  MG.ku = e => { if (e.key === 'ArrowLeft' || e.key === 'a') MG.keys.l = 0; if (e.key === 'ArrowRight' || e.key === 'd') MG.keys.r = 0; };
  addEventListener('keydown', MG.kd); addEventListener('keyup', MG.ku);
  const pt = e => { const r = MG.cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width * MG_W; };
  MG.ptrs = new Map();
  const upd = () => { let d = 0; for (const x of MG.ptrs.values()) d += x < MG_W / 2 ? -1 : 1; MG.touch = Math.sign(d); };
  MG.cv.addEventListener('pointerdown', e => { e.preventDefault(); if (MG.S.phase === 'ready') { mgBegin(); return; } MG.ptrs.set(e.pointerId, pt(e)); upd(); });
  MG.cv.addEventListener('pointermove', e => { if (MG.ptrs.has(e.pointerId)) { MG.ptrs.set(e.pointerId, pt(e)); upd(); } });
  const end = e => { MG.ptrs.delete(e.pointerId); upd(); };
  MG.cv.addEventListener('pointerup', end); MG.cv.addEventListener('pointercancel', end); MG.cv.addEventListener('pointerleave', end);
  $('mgX').onclick = () => { sfx('click'); if (MG.S && MG.S.phase === 'play') mgGameOver(true); else mgClose(); };
  MG.vis = () => { if (document.hidden && MG.S && MG.S.phase === 'play') MG.S.paused = true; };
  document.addEventListener('visibilitychange', MG.vis);
  mgReset(); MG.last = performance.now(); MG.raf = requestAnimationFrame(mgLoop);
}
function mgClose() {
  if (!MG.on) return;
  MG.on = false; cancelAnimationFrame(MG.raf);
  removeEventListener('resize', MG.fit); removeEventListener('keydown', MG.kd); removeEventListener('keyup', MG.ku); document.removeEventListener('visibilitychange', MG.vis);
  MG.ov.remove(); MG.S = null;
  updateMenu(); if (curTab === 'minis') renderPage();
}
function mgReset() {
  const M = mgSave();
  MG.S = { phase: 'ready', t: 0, cam: 0, p: { x: MG_W / 2, y: 820, vx: 0, vy: 0, face: 1, sq: 0, rocket: 0, boostTo: 0 }, plats: [], picks: [], fx: [], texts: [], chainN: 0, lastY: 860, lastType: 'normal', score: 0, gold: 0, tok: 0, best: M.sprung.best, newBest: false, paused: false, pet: { x: MG_W / 2 - 40, y: 820, face: 1 }, surfaceY: null, stars: [] };
  const S = MG.S;
  S.plats.push({ n: 0, x: MG_W / 2, y: 860, w: 150, type: 'normal' });
  for (let i = 0; i < 60; i++) S.stars.push({ x: Math.random() * MG_W, y: Math.random() * MG_H, r: Math.random() * 1.6 + 0.4, s: Math.random() * 0.3 + 0.1 });
  mgGen(S);
  $('mgCard').classList.add('hidden');
}
function mgBegin() { const S = MG.S; S.phase = 'play'; S.p.vy = -820; sfx('mgjump'); }
const MG_G = 1500, MG_JUMP = 820;
function mgGen(S) {
  while (S.lastY > S.cam - 2300) {
    const n = ++S.chainN, diff = Math.min(1, n / 420);
    let gap = rand(68, 92) + diff * rand(25, 80);
    if (S.lastType === 'schleim') gap = Math.min(gap, 78);
    gap = Math.min(gap, 172);
    const y = S.lastY - gap, w = Math.max(68, 96 - diff * 28);
    const x = rand(w / 2 + 14, MG_W - w / 2 - 14);
    let type = 'normal';
    if (n > 6) {
      const r = Math.random();
      const pMove = 0.08 + diff * 0.22, pBr = 0.07 + diff * 0.12, pSl = n > 25 ? 0.05 + diff * 0.06 : 0, pFe = 0.05, pRk = n > 40 ? 0.014 : 0;
      if (r < pRk) type = 'rakete'; else if (r < pRk + pFe) type = 'feder'; else if (r < pRk + pFe + pBr) type = 'broeckel'; else if (r < pRk + pFe + pBr + pSl) type = 'schleim'; else if (r < pRk + pFe + pBr + pSl + pMove) type = 'move';
    }
    if (n % 10 === 0 && (type === 'broeckel' || type === 'schleim')) type = 'normal'; // Belohnungs-Plattformen sind sicher
    const P = { n, x, y, w, type, x0: x, ph: Math.random() * TAU, sp: rand(0.7, 1.3) * (1 + diff * 0.6), amp: rand(60, MG_W / 2 - w / 2 - 20) };
    if (type === 'move') { P.amp = Math.min(P.amp, Math.min(x - w / 2 - 10, MG_W - x - w / 2 - 10) + 80); P.x0 = clamp(x, w / 2 + P.amp * 0.5, MG_W - w / 2 - P.amp * 0.5); }
    S.plats.push(P);
    if (n % 10 === 0) S.picks.push({ kind: 'gold', n: 50, x: n % 20 === 0 ? x - 20 : x, y: y - 34, P });
    if (n % 20 === 0) { const M = mgSave(); S.picks.push({ kind: 'tok', x: x + 22, y: y - 38, P, capped: M.dayTok + S.tok >= MG_TOK_CAP }); }
    // Geisterplatte als Köder zwischen zwei echten Plattformen
    if (n > 12 && Math.random() < 0.1 + diff * 0.18) S.plats.push({ n: -1, x: rand(60, MG_W - 60), y: y + gap * rand(0.35, 0.65), w: w, type: 'geist' });
    if (n === 250) S.surfaceY = y - 40;
    S.lastY = y; S.lastType = type;
  }
  S.plats = S.plats.filter(P => P.y < S.cam + MG_H + 120);
  S.picks = S.picks.filter(Q => Q.y < S.cam + MG_H + 120);
}
function mgText(S, x, y, txt, col, big) { S.texts.push({ x, y, txt, col: col || '#fff', big, t: 0 }); }
function mgChainY(S, n) { const P = S.plats.find(q => q.n === n); return P ? P.y : null; }
function mgLand(S, P) {
  const p = S.p; p.sq = 1;
  if (P.n > S.score) { S.score = P.n; if (S.score > S.best && !S.newBest && S.best > 0) { S.newBest = true; mgText(S, MG_W / 2, S.cam + 260, 'NEUER REKORD!', '#ffd34d', true); sfx('level'); } }
  if (P.type === 'schleim') { p.vy = -MG_JUMP * 0.6; sfx('mgslime'); mgText(S, p.x, P.y - 40, 'Klebrig!', '#8af04a', false); for (let i = 0; i < 8; i++) S.fx.push({ x: p.x + rand(-14, 14), y: P.y, vx: rand(-90, 90), vy: rand(-160, -40), t: 0, col: '#8af04a' }); return; }
  if (P.type === 'feder' || P.type === 'rakete') {
    const k = P.type === 'feder' ? 5 : 12, ty = mgChainY(S, P.n + k);
    const h = ty != null ? (P.y - ty) + 70 : (P.type === 'feder' ? 600 : 1500);
    p.vy = -Math.sqrt(2 * MG_G * h);
    if (P.type === 'feder') { P.press = 0.2; sfx('mgspring'); mgText(S, p.x, P.y - 50, 'BOING! +5', '#ffd34d', true); mgSave().sprung.springs++; }
    else { P.used = true; p.rocket = 1.0 + h / 1500; sfx('mgrocket'); mgText(S, p.x, P.y - 50, 'RAKETE! +12', '#ff9a3a', true); }
    p.boostTo = P.n + k; return;
  }
  p.vy = -MG_JUMP; sfx('mgjump');
  if (P.type === 'broeckel') { P.broken = 0.001; sfx('mgcrack'); mgText(S, P.x, P.y - 30, 'Krack!', '#e9d2ad', false); }
}
function mgUpdate(dt) {
  const S = MG.S; if (!S) return; S.t += dt;
  for (const P of S.plats) { if (P.type === 'move') P.x = P.x0 + Math.sin(S.t * P.sp + P.ph) * P.amp * 0.5; if (P.broken) P.broken += dt; if (P.press > 0) P.press -= dt; if (P.poof) P.poof += dt; }
  for (const f of S.fx) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 600 * dt; } S.fx = S.fx.filter(f => f.t < 0.7);
  for (const T of S.texts) { T.t += dt; T.y -= 30 * dt; } S.texts = S.texts.filter(T => T.t < 1.4);
  const p = S.p;
  // Begleiter folgt
  if (save.petOn && typeof PETS !== 'undefined' && PETS[save.petOn]) { const tx = p.x - p.face * 34, ty = p.y + 6; S.pet.x += (tx - S.pet.x) * Math.min(1, dt * 5); S.pet.y += (ty - S.pet.y) * Math.min(1, dt * 5); if (Math.abs(tx - S.pet.x) > 3) S.pet.face = tx > S.pet.x ? 1 : -1; }
  if (S.phase === 'ready') { p.y = 820 + Math.sin(S.t * 3) * 0; return; }
  if (S.phase === 'over') { p.vy += MG_G * dt; p.y += p.vy * dt; p.x += p.vx * dt; return; }
  if (S.paused) return;
  const dir = (MG.keys.r ? 1 : 0) - (MG.keys.l ? 1 : 0) || MG.touch;
  const tvx = dir * 400; p.vx += (tvx - p.vx) * Math.min(1, dt * 10); if (dir) p.face = dir;
  p.x += p.vx * dt; if (p.x < -20) p.x += MG_W + 40; if (p.x > MG_W + 20) p.x -= MG_W + 40;
  const oy = p.y;
  if (p.rocket > 0) { p.rocket -= dt; p.vy = Math.min(p.vy, -900); for (let i = 0; i < 2; i++) S.fx.push({ x: p.x + rand(-8, 8), y: p.y + 4, vx: rand(-40, 40), vy: rand(150, 300), t: 0, col: Math.random() < 0.5 ? '#ffb43a' : '#ff5a2a' }); if (p.rocket <= 0) p.vy = -500; }
  p.vy += MG_G * dt; p.y += p.vy * dt;
  if (p.sq > 0) p.sq -= dt * 5;
  // Landung (nur im Fall)
  if (p.vy > 0 && p.rocket <= 0) {
    for (const P of S.plats) {
      if (P.broken || P.poof) continue;
      if (oy <= P.y + 2 && p.y >= P.y && Math.abs(p.x - P.x) < P.w / 2 + 12) {
        if (P.type === 'geist') { P.poof = 0.001; mgText(S, P.x, P.y - 24, 'Huch!', '#b8c8ff', false); sfx('squeak'); continue; }
        p.y = P.y; mgLand(S, P); break;
      }
    }
  }
  // Pickups
  for (const Q of S.picks) {
    if (Q.got) continue;
    if (Math.hypot(Q.x - p.x, Q.y - (p.y - 26)) < 34) {
      Q.got = true;
      if (Q.kind === 'gold') { S.gold += Q.n; sfx('coin'); mgText(S, Q.x, Q.y - 10, '+' + Q.n + ' Gold', '#ffd34d', true); }
      else if (Q.capped || mgSave().dayTok + S.tok >= MG_TOK_CAP) { mgText(S, Q.x, Q.y - 10, 'Tageslimit erreicht', '#e9d2ad', false); }
      else { S.tok++; sfx('loot'); mgText(S, Q.x, Q.y - 10, '+1 Glücksmünze', '#8aff9a', true); }
      for (let i = 0; i < 10; i++) S.fx.push({ x: Q.x, y: Q.y, vx: rand(-160, 160), vy: rand(-220, -40), t: 0, col: Q.kind === 'tok' ? '#8aff9a' : '#ffd34d' });
    }
  }
  // Meilensteine
  for (const [n, txt] of [[50, 'Weiter so!'], [100, '100 Plattformen!'], [250, 'Oberfläche erreicht! ☀'], [400, 'Über den Wolken!'], [700, 'Ab ins All! 🚀']]) if (S.score >= n && !S['ms' + n]) { S['ms' + n] = 1; mgText(S, MG_W / 2, S.cam + 300, txt, '#ffd34d', true); sfx('magic'); }
  // Kamera
  const want = p.y - MG_H * 0.42; if (want < S.cam) S.cam = want;
  mgGen(S);
  if (p.y > S.cam + MG_H + 40) mgGameOver(false);
}
function mgGameOver(quit) {
  const S = MG.S; if (!S || S.phase === 'over') return;
  S.phase = 'over'; S.p.vy = Math.min(S.p.vy, 200);
  if (!quit) sfx('hurt');
  const M = mgSave(), J = M.sprung;
  J.runs++; J.falls += quit ? 0 : 1; J.gold += S.gold; J.tok += S.tok;
  const rec = S.score > J.best; if (rec) J.best = S.score;
  M.dayTok += S.tok;
  save.gold += S.gold; save.slotCoins = (save.slotCoins || 0) + S.tok;
  if (typeof ST === 'function') { const st = ST(); st.mgRuns = (st.mgRuns || 0) + 1; st.goldEarned = (st.goldEarned || 0) + S.gold; }
  persist(); updateMenu();
  setTimeout(() => {
    if (!MG.on || MG.S !== S) return;
    const card = $('mgCard');
    card.innerHTML = rich(`<div class="mgCt">${quit ? 'Beendet' : 'Abgestürzt!'}</div>
      <div class="mgScore"><b>${S.score}</b><span>Plattformen</span></div>
      ${rec && S.score > 0 ? '<div class="mgRec">{trophy} Neuer Rekord!</div>' : `<div class="small center">Rekord: ${J.best}</div>`}
      <div class="mgGot"><span class="chip">{gold} +${fmt(S.gold)}</span><span class="chip">{lcoin} +${S.tok}</span></div>
      <div class="small center">Glücksmünzen heute: ${M.dayTok} / ${MG_TOK_CAP}</div>
      <div class="btnrow"><button class="btn gold" id="mgAgain">↻ Nochmal</button><button class="btn red" id="mgBack">{camp} Zurück</button></div>`);
    card.classList.remove('hidden');
    $('mgAgain').onclick = () => { sfx('click'); mgReset(); };
    $('mgBack').onclick = () => { sfx('click'); mgClose(); };
  }, quit ? 50 : 700);
}
function mgBg(g, S) {
  const h = Math.max(0, -S.cam) / 100; // ~1 Einheit pro Plattform-Höhe
  const stops = [[0, [74, 50, 32]], [120, [84, 74, 66]], [210, [70, 80, 110]], [260, [120, 180, 240]], [380, [150, 205, 255]], [520, [40, 50, 120]], [650, [8, 8, 30]]];
  const col = k => { let a = stops[0], b = stops[stops.length - 1]; for (let i = 0; i < stops.length - 1; i++) if (k >= stops[i][0] && k <= stops[i + 1][0]) { a = stops[i]; b = stops[i + 1]; break; } if (k > b[0]) return b[1]; const f = (k - a[0]) / Math.max(1, b[0] - a[0]); return a[1].map((v, i) => Math.round(v + (b[1][i] - v) * f)); };
  const c1 = col(h + 6), c2 = col(h);
  const gr = g.createLinearGradient(0, 0, 0, MG_H); gr.addColorStop(0, `rgb(${c1})`); gr.addColorStop(1, `rgb(${c2})`); g.fillStyle = gr; g.fillRect(0, 0, MG_W, MG_H);
  if (h > 480) { g.fillStyle = '#fff'; for (const s of S.stars) { g.globalAlpha = Math.min(1, (h - 480) / 120) * (0.5 + Math.sin(S.t * 2 + s.x) * 0.3); const y = ((s.y - S.cam * s.s) % MG_H + MG_H) % MG_H; g.beginPath(); g.arc(s.x, y, s.r, 0, TAU); g.fill(); } g.globalAlpha = 1; }
  if (h > 230 && h < 560) { g.globalAlpha = 0.85; for (let i = 0; i < 6; i++) { const y = ((i * 260 - S.cam * 0.35) % (MG_H + 200) + MG_H + 200) % (MG_H + 200) - 100, x = (i * 173) % MG_W; g.fillStyle = 'rgba(255,255,255,.75)'; for (const [dx, dy, r] of [[0, 0, 26], [24, -8, 22], [46, 2, 20], [-22, 4, 18]]) { g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); } } g.globalAlpha = 1; }
  // Schachtwände bis zur Oberfläche
  const top = S.surfaceY != null ? S.surfaceY - S.cam : -99999;
  if (top < MG_H) {
    const y0 = Math.max(0, top);
    for (const sx of [0, MG_W - 26]) {
      g.fillStyle = '#2a1c12'; g.fillRect(sx, y0, 26, MG_H - y0);
      g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2;
      for (let wy = Math.floor((S.cam + y0) / 40) * 40; wy < S.cam + MG_H; wy += 40) { const yy = wy - S.cam; g.strokeRect(sx + ((wy / 40) % 2 ? 0 : -8), yy, 34, 40); }
      for (let wy = Math.floor((S.cam + y0) / 360) * 360; wy < S.cam + MG_H; wy += 360) { const yy = wy - S.cam + 120; if (yy < y0) continue; const lx = sx ? sx - 4 : sx + 30; g.fillStyle = '#5a3a20'; g.fillRect(lx - 2, yy, 4, 14); g.globalCompositeOperation = 'lighter'; const lg = g.createRadialGradient(lx, yy - 4, 1, lx, yy - 4, 40); lg.addColorStop(0, `rgba(255,170,60,${0.5 + Math.sin(S.t * 9 + wy) * 0.1})`); lg.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = lg; g.beginPath(); g.arc(lx, yy - 4, 40, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#ffcf5a'; g.beginPath(); g.ellipse(lx, yy - 4, 3, 6, 0, 0, TAU); g.fill(); }
    }
    if (top > 0) { g.fillStyle = '#4a8a2a'; g.fillRect(0, top - 10, 26, 12); g.fillRect(MG_W - 26, top - 10, 26, 12); }
  }
}
function mgDraw() {
  const S = MG.S, g = MG.g; if (!S) return;
  g.save(); mgBg(g, S);
  g.translate(0, -S.cam);
  for (const P of S.plats) if (P.y - S.cam > -40 && P.y - S.cam < MG_H + 40) mgPlat(g, P, S.t);
  for (const Q of S.picks) if (Q.y - S.cam > -40 && Q.y - S.cam < MG_H + 40) mgPickup(g, Q, S.t);
  for (const f of S.fx) { g.globalAlpha = Math.max(0, 1 - f.t / 0.7); g.fillStyle = f.col; g.beginPath(); g.arc(f.x, f.y, 3.5, 0, TAU); g.fill(); } g.globalAlpha = 1;
  const p = S.p;
  if (save.petOn && typeof petDrawAt === 'function' && PETS[save.petOn]) petDrawAt(g, save.petOn, S.pet.x, S.pet.y, 1.5, S.pet.face, S.t, true);
  // Zwerg (mit Stauchen beim Landen und Rakete)
  g.save(); g.translate(p.x, p.y);
  const sq = Math.max(0, p.sq) * 0.22, st = p.vy < -200 ? 0.08 : 0; g.scale(1 + sq - st, 1 - sq + st);
  if (p.rocket > 0) { g.save(); g.translate(0, -8); rr(g, -9, -30, 18, 30, 5); g.fillStyle = '#e8463a'; g.fill(); g.lineWidth = 2; g.strokeStyle = OL; g.stroke(); g.restore(); }
  try { drawDwarf(g, 0, 0, p.face, 1.35, outfitObj(), { t: S.t, moving: Math.abs(p.vx) > 40, weapon: null }); } catch (e) { }
  g.restore();
  for (const T of S.texts) { const a = Math.min(1, (1.4 - T.t) / 0.4); g.globalAlpha = a; g.font = `900 ${T.big ? 24 : 16}px system-ui, sans-serif`; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#1a0e06'; g.strokeText(T.txt, T.x, T.y); g.fillStyle = T.col; g.fillText(T.txt, T.x, T.y); } g.globalAlpha = 1;
  g.restore();
  // HUD
  g.save();
  g.fillStyle = 'rgba(10,6,3,.55)'; rr(g, 12, 12, 200, 58, 14); g.fill();
  g.font = '900 34px system-ui, sans-serif'; g.textAlign = 'left'; g.lineWidth = 5; g.strokeStyle = '#1a0e06'; const sw = g.measureText(String(S.score)).width; g.strokeText(S.score, 26, 54); g.fillStyle = '#fff3dc'; g.fillText(S.score, 26, 54);
  g.font = '800 13px system-ui, sans-serif'; g.fillStyle = '#e9d2ad'; g.fillText('Plattformen', 26 + sw + 10, 36); g.fillStyle = '#ffd34d'; g.fillText('Rekord ' + Math.max(S.best, S.score), 26 + sw + 10, 56);
  const gi = mgIcon('gold'), ti = mgIcon('lcoin');
  g.fillStyle = 'rgba(10,6,3,.55)'; rr(g, 12, 78, 200, 34, 12); g.fill();
  if (gi) g.drawImage(gi, 20, 83, 24, 24); if (ti) g.drawImage(ti, 112, 83, 24, 24);
  g.font = '900 16px system-ui, sans-serif'; g.fillStyle = '#ffd34d'; g.fillText('+' + fmt(S.gold), 48, 101); g.fillStyle = '#8aff9a'; g.fillText('+' + S.tok, 140, 101);
  // bis zur nächsten Belohnung
  const nx = (Math.floor(S.score / 10) + 1) * 10; g.font = '700 12px system-ui, sans-serif'; const nt = `Nächste Belohnung: Plattform ${nx}`; g.fillStyle = 'rgba(20,12,8,.55)'; rr(g, 10, 119, g.measureText(nt).width + 14, 19, 8); g.fill(); g.fillStyle = '#ffe7b8'; g.fillText(nt, 17, 132);
  if (S.phase === 'ready') {
    g.fillStyle = 'rgba(10,6,3,.62)'; rr(g, 50, 330, MG_W - 100, 230, 22); g.fill(); g.strokeStyle = '#c9963e'; g.lineWidth = 3; g.stroke();
    g.textAlign = 'center'; g.font = '900 30px system-ui, sans-serif'; g.fillStyle = '#ffd34d'; g.fillText('Schachtsprung', MG_W / 2, 380);
    g.font = '700 16px system-ui, sans-serif'; g.fillStyle = '#fff3dc';
    ['Halte links oder rechts gedrückt, um zu steuern.', 'Jede 10. Plattform: +50 Gold', 'Jede 20. Plattform: 1 Glücksmünze', 'Achtung vor Bröckel-, Geister- & Schleimplatten!'].forEach((l, i) => g.fillText(l, MG_W / 2, 420 + i * 26));
    g.font = '900 20px system-ui, sans-serif'; g.fillStyle = `rgba(255,220,120,${0.7 + Math.sin(S.t * 4) * 0.3})`; g.fillText('Tippen zum Starten', MG_W / 2, 535);
  }
  if (S.paused) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, MG_W, MG_H); g.textAlign = 'center'; g.font = '900 30px system-ui, sans-serif'; g.fillStyle = '#fff'; g.fillText('Pause – tippen zum Weiterspielen', MG_W / 2, MG_H / 2); }
  g.restore();
}
function mgLoop(now) {
  if (!MG.on) return;
  const dt = Math.min(0.033, (now - MG.last) / 1000); MG.last = now;
  if (MG.S && MG.S.paused && MG.ptrs.size) MG.S.paused = false;
  mgUpdate(dt); mgDraw();
  MG.raf = requestAnimationFrame(mgLoop);
}
// Hauptspiel pausiert das Zeichnen, solange ein Minispiel offen ist
{ const _r = render; render = function () { if (MG.on) return; return _r.apply(this, arguments); }; }

/* ---------- Tab „Minispiele“ ---------- */
function mgPreview(c) { // kleine Vorschau: Zwerg hüpft über Plattformen
  if (!c || (typeof cvVisible === 'function' && c._vis !== undefined && !cvVisible(c))) return; if (typeof cvVisible === 'function') cvVisible(c);
  const g = c.getContext('2d'), W_ = c.width, H_ = c.height, t = time;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W_, H_);
  const gr = g.createLinearGradient(0, 0, 0, H_); gr.addColorStop(0, '#5a7ab0'); gr.addColorStop(0.5, '#3a3430'); gr.addColorStop(1, '#1a100a'); g.fillStyle = gr; g.fillRect(0, 0, W_, H_);
  const sc = W_ / 300; g.scale(sc, sc);
  const off = (t * 40) % 90;
  const types = ['normal', 'broeckel', 'feder', 'schleim', 'move', 'normal', 'geist'];
  for (let i = -1; i < 5; i++) { const y = 180 - i * 90 + off - 70, k = ((Math.floor((t * 40) / 90) + i) % 7 + 7) % 7; mgPlat(g, { x: 70 + ((k * 97) % 160), y, w: 76, type: types[k], press: 0 }, t); }
  const ph = (t * 1.25) % 1, jy = 150 - Math.sin(ph * Math.PI) * 70;
  try { drawDwarf(g, 150, jy, Math.sin(t) > 0 ? 1 : -1, 1.15, outfitObj(), { t, weapon: null }); } catch (e) { }
  mgPickup(g, { kind: 'gold', n: 50, x: 230, y: 70 }, t); mgPickup(g, { kind: 'tok', x: 60, y: 50 }, t);
}
function renderMinis() {
  const M = mgSave(), J = M.sprung;
  const leg = [['normal', 'Normale Plattform'], ['move', 'Bewegt sich hin und her'], ['broeckel', 'Bröckelplatte – hält nur einen Sprung'], ['geist', 'Geisterplatte – du fällst durch!'], ['schleim', 'Schleimplatte – nur ein kleiner Hüpfer'], ['feder', 'Sprungfeder – 5 Plattformen höher'], ['rakete', 'Raketen-Lore – 12 Plattformen höher']];
  pageSet(rich('{dice} Minispiele'), rich(`
    <div class="mgHero">
      <div class="mgHeroTop"><b>Schachtsprung</b><span class="small">Hüpf aus dem Minenschacht – immer höher!</span></div>
      <canvas class="mgPrev" width="600" height="360"></canvas>
      <div class="mgStats"><div><b>${J.best}</b><span>Rekord</span></div><div><b>${fmt(J.runs)}</b><span>Spiele</span></div><div><b>${fmt(J.gold)}</b><span>{gold} Gold</span></div><div><b>${fmt(J.tok)}</b><span>{lcoin} Münzen</span></div></div>
      <button class="btn gold bxGo" id="mgPlay">{play} Spielen</button>
      <div class="small center">Glücksmünzen heute: ${M.dayTok} / ${MG_TOK_CAP}</div>
    </div>
    <div class="sec">{gold} Belohnungen</div>
    <div class="mgRw"><span class="chip">{gold} +50 Gold</span><span>auf jeder 10. Plattform</span></div>
    <div class="mgRw"><span class="chip">{lcoin} 1 Glücksmünze</span><span>auf jeder 20. Plattform</span></div>
    <div class="sec">{warn} Plattformen</div>
    <div class="mgLeg">${leg.map(([k, txt]) => `<div class="mgLegI"><canvas class="mgLegC" width="120" height="70" data-k="${k}"></canvas><span>${txt}</span></div>`).join('')}</div>
    <div class="sec">{star} Weitere Minispiele</div>
    <div class="mgSoonBanner">Es kommen noch mehr Minispiele – bleib gespannt!</div>
    <div class="bxPool"><div class="bxSoon on"><b>Sprung</b><span class="small">jetzt</span></div><div class="bxSoon"><b>?</b><span class="small">bald</span></div><div class="bxSoon"><b>?</b><span class="small">bald</span></div><div class="bxSoon"><b>?</b><span class="small">bald</span></div></div>`));
  const pb = $('pageBody');
  $('mgPlay').onclick = () => { sfx('click'); mgOpen('sprung'); };
  pb.querySelectorAll('canvas.mgLegC').forEach(c => { const g = c.getContext('2d'); g.clearRect(0, 0, 120, 70); g.save(); g.scale(1.3, 1.3); mgPlat(g, { x: 46, y: 30, w: 70, type: c.dataset.k, press: 0, ph: 0 }, 0); g.restore(); });
  if (typeof fixIcons === 'function') fixIcons(pb);
  mgPreview(pb.querySelector('canvas.mgPrev'));
}
setInterval(() => { if (state === 'menu' && curTab === 'minis' && !MG.on) mgPreview(document.querySelector('#pageBody canvas.mgPrev')); }, 50);
{
  const _rp = renderPage;
  renderPage = function () { if (curTab !== 'minis') return _rp(); renderMinis(); };
}
/* Symbole: Würfel (Seitentitel) und Gamepad (Leiste) */
if (typeof UI !== 'undefined' && !UI.dice) UI.dice = g => {
  rr(g, -16, -16, 32, 32, 7); g.lineWidth = 2.4; fs(g, '#f6f0e4', OL);
  g.fillStyle = '#c0281e'; for (const [x, y] of [[-8, -8], [8, -8], [0, 0], [-8, 8], [8, 8]]) { g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.fill(); }
};
if (typeof NAV_IC !== 'undefined') {
  NAV_IC.minis = g => {
    g.save(); g.translate(0, 2);
    g.beginPath(); g.moveTo(-16, -6); g.bezierCurveTo(-16, -14, -8, -12, 0, -12); g.bezierCurveTo(8, -12, 16, -14, 16, -6); g.bezierCurveTo(19, 4, 19, 12, 12, 12); g.bezierCurveTo(8, 12, 7, 6, 0, 6); g.bezierCurveTo(-7, 6, -8, 12, -12, 12); g.bezierCurveTo(-19, 12, -19, 4, -16, -6); g.closePath();
    g.lineWidth = 2.2; fs(g, lgrad(g, '#7a5ad8', '#3a2a8a', -12, 12), OL);
    g.fillStyle = '#f6f0e4'; g.fillRect(-11, -3.2, 9, 3.4); g.fillRect(-8.2, -6, 3.4, 9); g.strokeStyle = OL; g.lineWidth = 1; g.strokeRect(-11, -3.2, 9, 3.4); g.strokeRect(-8.2, -6, 3.4, 9);
    for (const [x, y, c] of [[7, -5, '#ff5a4a'], [11, -1, '#ffd34d'], [7, 3, '#4ad04a'], [3, -1, '#4aa8ff']]) { g.beginPath(); g.arc(x, y, 2.3, 0, TAU); g.fillStyle = c; g.fill(); g.lineWidth = 1; g.strokeStyle = OL; g.stroke(); }
    g.restore();
    g.save(); g.translate(11, -12); const ic = mgIcon('gold'); if (ic) g.drawImage(ic, -6, -6, 12, 12); g.restore();
  };
  if (typeof navApplyIcons === 'function') navApplyIcons();
}
