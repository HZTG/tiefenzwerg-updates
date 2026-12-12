'use strict';
/* ================= 6.3: Schachtsprung-Vorschau als echte Mini-Szene =================
   Ein KI-Zwerg spielt mit der echten Sprungphysik: zielt auf die nächste Plattform,
   landet mit Staub, Sprungfedern mit Salto, Bröckelplatten, Gold & Münzen einsammeln,
   Steinklumpen plattmachen und Fledermäuse mit der Spitzhacke abwerfen. Flüssig per rAF. */
const SVW = { S: null, c: null, raf: 0, last: 0 };
const SV_VH = 324; // sichtbare Höhe in Spiel-Einheiten (Breite = MG_W)
function svRng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function svReset() {
  const r = svRng(Date.now() & 0xffff);
  const S = SVW.S = { t: 0, cam: 0, r, plats: [], picks: [], mons: [], fx: [], texts: [], shots: [], stars: [], surfaceY: null, n: 0, lastY: 300, lastType: 'normal', fade: 1,
    p: { x: MG_W / 2, y: 300, vx: 0, vy: -MG_JUMP, face: 1, sq: 0, spin: 0, throwT: 0, target: 1 }, pet: { x: MG_W / 2 - 40, y: 300, face: 1 }, score: 0, batT: 2.5, end: false };
  S.plats.push({ n: 0, x: MG_W / 2, y: 300, w: 150, type: 'normal', x0: MG_W / 2 });
  for (let i = 0; i < 40; i++) S.stars.push({ x: r() * MG_W, y: r() * MG_H, r: r() * 1.6 + 0.4, s: r() * 0.3 + 0.1 });
  svGen(S);
}
function svGen(S) {
  const r = S.r;
  while (S.lastY > S.cam - 700) {
    const n = ++S.n;
    let gap = 72 + r() * 26; if (S.lastType === 'schleim') gap = Math.min(gap, 66);
    const w = 92, y = S.lastY - gap;
    let type = 'normal';
    if (n > 2) { const q = r(); type = q < 0.09 ? 'feder' : q < 0.22 ? 'broeckel' : q < 0.3 ? 'schleim' : q < 0.46 ? 'move' : 'normal'; }
    if (n % 10 === 0 && (type === 'broeckel' || type === 'schleim')) type = 'normal';
    if (S.lastType === 'feder' && type === 'feder') type = 'normal';
    let x = 26 + w / 2 + 10 + r() * (MG_W - 52 - w - 20);
    const prev = S.plats[S.plats.length - 1]; if (prev && Math.abs(x - prev.x0) < 70) x = clamp(prev.x0 + (x < prev.x0 ? -1 : 1) * (90 + r() * 80), 26 + w / 2 + 10, MG_W - 26 - w / 2 - 10);
    const P = { n, x, x0: x, y, w, type, ph: r() * TAU, sp: 0.8 + r() * 0.5, amp: 70 + r() * 60 };
    if (type === 'move') P.x0 = clamp(x, 26 + w / 2 + P.amp * 0.5 + 6, MG_W - 26 - w / 2 - P.amp * 0.5 - 6);
    S.plats.push(P);
    if (n % 10 === 0) S.picks.push({ kind: 'gold', n: 50, P, dx: n % 20 === 0 ? -20 : 0, x, y: y - 34 });
    if (n % 20 === 0) S.picks.push({ kind: 'tok', P, dx: 22, x, y: y - 38 });
    if (n > 5 && n % 7 === 3 && type === 'normal') { S.mons.push({ kind: 'klumpen', P, dx: (r() - 0.5) * 20, x, y: y - 20, r: 22, ph: r() * TAU }); P.mon = true; }
    if (n > 8 && r() < 0.12) S.plats.push({ n: -1, x: 60 + r() * (MG_W - 120), x0: 0, y: y + gap * 0.5, w, type: 'geist' });
    S.lastY = y; S.lastType = type;
  }
  S.plats = S.plats.filter(P => P.y < S.cam + SV_VH + 160);
  S.picks = S.picks.filter(Q => Q.y < S.cam + SV_VH + 160);
  S.mons = S.mons.filter(m => m.y < S.cam + SV_VH + 200);
}
function svPlatX(P, t) { return P.type === 'move' ? P.x0 + Math.sin(t * P.sp + P.ph) * P.amp * 0.5 : P.x; }
function svText(S, x, y, txt, col, big) { S.texts.push({ x, y, txt, col, big, t: 0 }); }
function svLand(S, P) {
  const p = S.p; p.sq = 1; if (P.n > S.score) S.score = P.n;
  let k = 1;
  if (P.type === 'feder') {
    k = 5; const T = S.plats.find(q => q.n === P.n + k), h = T ? (P.y - T.y) + 70 : 560;
    p.vy = -Math.sqrt(2 * MG_G * h); p.spin = 0.001; P.press = 0.2; S.shake = 0.2; svText(S, p.x, P.y - 50, 'BOING! +5', '#ffd34d', true);
  } else if (P.type === 'schleim') { p.vy = -MG_JUMP * 0.6; svText(S, p.x, P.y - 40, 'Klebrig!', '#8af04a', false); for (let i = 0; i < 8; i++) S.fx.push({ x: p.x + (S.r() - 0.5) * 28, y: P.y, vx: (S.r() - 0.5) * 180, vy: -40 - S.r() * 120, t: 0, col: '#8af04a' }); }
  else {
    p.vy = -MG_JUMP;
    for (let i = 0; i < 6; i++) S.fx.push({ x: p.x + (S.r() - 0.5) * 24, y: P.y + 2, vx: (S.r() - 0.5) * 160, vy: -20 - S.r() * 80, t: 0.2, col: 'rgba(220,200,170,.85)' });
    if (P.type === 'broeckel') { P.broken = 0.001; svText(S, P.x, P.y - 30, 'Krack!', '#e9d2ad', false); }
  }
  p.target = P.n + k;
}
function svUpdate(dt) {
  const S = SVW.S, p = S.p; S.t += dt;
  for (const P of S.plats) { if (P.type === 'move') P.x = svPlatX(P, S.t); if (P.broken) P.broken += dt; if (P.press > 0) P.press -= dt; if (P.poof) P.poof += dt; }
  for (const Q of S.picks) if (Q.P && !Q.got) { Q.x = Q.P.x + Q.dx; }
  for (const m of S.mons) { if (m.dead) { m.dead += dt; m.vy = (m.vy || -200) + 900 * dt; m.y += m.vy * dt; m.x += (m.vx || 0) * dt; continue; }
    if (m.kind === 'klumpen') { m.x = m.P.x + m.dx + Math.sin(S.t * 1.4 + m.ph) * 4; m.y = m.P.y - 20; }
    else { m.x += m.vx * dt; m.y = m.y0 + Math.sin(S.t * 3 + m.ph) * 10; m.face = m.vx > 0 ? 1 : -1; } }
  // Fledermaus fliegt ab und zu durchs Bild
  S.batT -= dt; if (S.batT <= 0) { S.batT = 5 + S.r() * 4; const L = S.r() < 0.5; S.mons.push({ kind: 'fleder', x: L ? -40 : MG_W + 40, vx: L ? 150 : -150, y0: S.cam + 50 + S.r() * 60, y: 0, ph: S.r() * TAU, r: 22, shotAt: false }); }
  // KI-Steuerung: so lenken, dass der Zwerg im Fall genau auf dem Ziel landet
  const T = S.plats.find(q => q.n === p.target);
  if (T) {
    const d = p.y - T.y, disc = p.vy * p.vy - 2 * MG_G * d;
    let tl = disc >= 0 ? (-p.vy + Math.sqrt(disc)) / MG_G : 0.4; tl = Math.max(tl, 0.06);
    const tx = svPlatX(T, S.t + tl), want = clamp((tx - p.x) / tl, -620, 620);
    p.vx += (want - p.vx) * Math.min(1, dt * 9);
  }
  const oy = p.y; p.vy += MG_G * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.x = clamp(p.x, 40, MG_W - 40);
  if (Math.abs(p.vx) > 30) p.face = p.vx > 0 ? 1 : -1;
  p.sq = Math.max(0, p.sq - dt * 5); if (p.spin > 0) { p.spin += dt; if (p.spin > 0.6) p.spin = 0; } p.throwT = Math.max(0, p.throwT - dt);
  if (p.vy > 0) {
    for (const m of S.mons) if (!m.dead && m.kind === 'klumpen' && Math.abs(p.x - m.x) < 30 && p.y > m.y - 30 && oy <= m.y - 26) {
      m.dead = 0.001; m.vx = p.face * 60; m.vy = -260; p.vy = -MG_JUMP * 1.12; p.sq = 1; p.spin = 0.001; m.P.mon = false;
      svText(S, m.x, m.y - 30, 'Platt! +10', '#ffd34d', false); for (let i = 0; i < 8; i++) S.fx.push({ x: m.x, y: m.y, vx: (S.r() - 0.5) * 260, vy: -60 - S.r() * 160, t: 0, col: '#a8a296' });
    }
    for (const P of S.plats) {
      if (P.broken || P.type === 'geist' && P.poof) continue;
      if (oy <= P.y + 2 && p.y >= P.y && Math.abs(p.x - P.x) < P.w / 2 + 12) {
        if (P.type === 'geist') { P.poof = 0.001; svText(S, P.x, P.y - 24, 'Huch!', '#b8c8ff', false); continue; }
        p.y = P.y; svLand(S, P); break;
      }
    }
  }
  // Spitzhacke auf Fledermäuse
  for (const m of S.mons) if (!m.dead && m.kind === 'fleder' && !m.shotAt && m.y < p.y - 60 && m.y > p.y - 300 && Math.abs(m.x - p.x) < 200) {
    m.shotAt = true; p.throwT = 0.25; const dx = m.x + m.vx * 0.35 - p.x, dy = m.y - (p.y - 30);
    S.shots.push({ x: p.x, y: p.y - 30, vx: dx / 0.35, vy: dy / 0.35 - 500 * 0.35 / 2 + 0, t: 0, m });
  }
  for (const sh of S.shots) { sh.t += dt; sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.vy += 500 * dt;
    if (!sh.hit && sh.m && !sh.m.dead && Math.hypot(sh.x - sh.m.x, sh.y - sh.m.y) < 34) { sh.hit = true; sh.m.dead = 0.001; sh.m.vy = -120; sh.m.vx = sh.vx * 0.2; svText(S, sh.m.x, sh.m.y - 26, 'Treffer! +10', '#ffd34d', false); for (let i = 0; i < 8; i++) S.fx.push({ x: sh.m.x, y: sh.m.y, vx: (S.r() - 0.5) * 260, vy: (S.r() - 0.5) * 260, t: 0, col: '#c08aff' }); } }
  S.shots = S.shots.filter(sh => !sh.hit && sh.t < 1);
  S.mons = S.mons.filter(m => !(m.dead > 1.2) && m.x > -80 && m.x < MG_W + 80);
  for (const Q of S.picks) if (!Q.got && Math.hypot(Q.x - p.x, Q.y - (p.y - 20)) < 40) { Q.got = true; svText(S, Q.x, Q.y - 14, Q.kind === 'tok' ? '+1 Münze' : '+50 Gold', Q.kind === 'tok' ? '#8aff9a' : '#ffd34d', true); for (let i = 0; i < 10; i++) S.fx.push({ x: Q.x, y: Q.y, vx: (S.r() - 0.5) * 220, vy: (S.r() - 0.5) * 220, t: 0, col: Q.kind === 'tok' ? '#8aff9a' : '#ffd34d' }); }
  for (const f of S.fx) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 500 * dt; } S.fx = S.fx.filter(f => f.t < 0.7);
  for (const x of S.texts) { x.t += dt; x.y -= 40 * dt; } S.texts = S.texts.filter(x => x.t < 1.2);
  if (save.petOn && typeof PETS !== 'undefined' && PETS[save.petOn]) { const tx = p.x - p.face * 34, ty = p.y + 6; S.pet.x += (tx - S.pet.x) * Math.min(1, dt * 5); S.pet.y += (ty - S.pet.y) * Math.min(1, dt * 5); if (Math.abs(tx - S.pet.x) > 3) S.pet.face = tx > S.pet.x ? 1 : -1; }
  const want = p.y - SV_VH * 0.6; S.cam += (Math.min(S.cam, want) - S.cam) * Math.min(1, dt * 6);
  S.shake = Math.max(0, (S.shake || 0) - dt);
  svGen(S);
  // nach einer Weile sanft neu starten
  if (S.score >= 45 || p.y > S.cam + SV_VH + 80) S.end = true;
  S.fade = S.end ? S.fade + dt * 2 : Math.max(0, S.fade - dt * 2);
  if (S.end && S.fade >= 1) { svReset(); SVW.S.fade = 1; }
}
function svDraw() {
  const c = SVW.c, S = SVW.S, g = c.getContext('2d'), sc = c.width / MG_W, t = S.t;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
  g.save(); g.scale(sc, sc);
  if (S.shake > 0) { const k = S.shake * 14; g.translate((Math.random() - 0.5) * k, (Math.random() - 0.5) * k); }
  g.save(); g.beginPath(); g.rect(0, 0, MG_W, SV_VH); g.clip();
  try { mgBg(g, S); } catch (e) { g.fillStyle = '#3a2a1e'; g.fillRect(0, 0, MG_W, SV_VH); }
  g.translate(0, -S.cam);
  for (const P of S.plats) if (P.y - S.cam > -40 && P.y - S.cam < SV_VH + 40) mgPlat(g, P, t);
  for (const Q of S.picks) if (!Q.got && Q.y - S.cam > -40 && Q.y - S.cam < SV_VH + 40) mgPickup(g, Q, t);
  for (const m of S.mons) mgMon(g, m, t);
  for (const sh of S.shots) { g.save(); g.translate(sh.x, sh.y); g.rotate(sh.t * 18); g.scale(1.25, 1.25); try { drawWeaponShape(g, 'pick', '#cfd6dc', null); } catch (e) { } g.restore(); }
  for (const f of S.fx) { g.globalAlpha = Math.max(0, 1 - f.t / 0.7); g.fillStyle = f.col; g.beginPath(); g.arc(f.x, f.y, 3.5, 0, TAU); g.fill(); } g.globalAlpha = 1;
  const p = S.p;
  if (save.petOn && typeof petDrawAt === 'function' && typeof PETS !== 'undefined' && PETS[save.petOn]) try { petDrawAt(g, save.petOn, S.pet.x, S.pet.y, 1.5, S.pet.face, t, true); } catch (e) { }
  g.save(); g.translate(p.x, p.y);
  const sq = p.sq * 0.22, st = p.vy < -200 ? 0.08 : 0; g.scale(1 + sq - st, 1 - sq + st);
  g.translate(0, -14); g.rotate(clamp(p.vx / 640, -1, 1) * 0.28); g.translate(0, 14);
  if (p.spin > 0) { const k = Math.min(1, p.spin / 0.6), e = 1 - Math.pow(1 - k, 3); g.translate(0, -20); g.rotate(e * TAU * p.face); g.translate(0, 20); }
  try { drawDwarf(g, 0, 0, p.face, 1.35, outfitObj(), { t, moving: Math.abs(p.vx) > 40, weapon: null, throwing: p.throwT > 0 ? 1 : 0 }); } catch (e) { }
  g.restore();
  for (const T of S.texts) { g.globalAlpha = Math.min(1, (1.2 - T.t) / 0.4); g.font = `900 ${T.big ? 24 : 17}px system-ui, sans-serif`; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#1a0e06'; g.strokeText(T.txt, T.x, T.y); g.fillStyle = T.col; g.fillText(T.txt, T.x, T.y); } g.globalAlpha = 1;
  g.restore();
  // kleiner Höhenzähler wie im Spiel
  g.fillStyle = 'rgba(10,6,3,.55)'; rr(g, 12, 12, 112, 40, 12); g.fill();
  g.font = '900 26px system-ui, sans-serif'; g.textAlign = 'left'; const sw = g.measureText(String(S.score)).width; g.lineWidth = 4; g.strokeStyle = '#1a0e06'; g.strokeText(S.score, 24, 42); g.fillStyle = '#fff3dc'; g.fillText(S.score, 24, 42);
  g.font = '800 11px system-ui, sans-serif'; g.fillStyle = '#e9d2ad'; g.fillText('Plattformen', 24 + sw + 6, 36);
  if (S.fade > 0) { g.fillStyle = `rgba(10,6,3,${Math.min(1, S.fade)})`; g.fillRect(0, 0, MG_W, SV_VH); }
  g.restore();
}
function svLoop(now) {
  SVW.raf = 0;
  const c = SVW.c;
  if (!c || !c.isConnected || MG.on || state !== 'menu' || curTab !== 'minis' || document.hidden) return;
  const dt = Math.min(0.033, Math.max(0, (now - SVW.last) / 1000)); SVW.last = now;
  try { svUpdate(dt); svDraw(); } catch (e) { svReset(); }
  SVW.raf = requestAnimationFrame(svLoop);
}
mgPreview = function (c) {
  if (!c) return;
  if (SVW.c !== c) { SVW.c = c; if (!SVW.S) svReset(); }
  if (!SVW.raf) { SVW.last = performance.now(); SVW.raf = requestAnimationFrame(svLoop); }
};
