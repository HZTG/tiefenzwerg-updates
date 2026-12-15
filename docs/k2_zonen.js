'use strict';
/* =====================================================================
   Kapitel 2 – neue Raum-Mechaniken (Pilzkreis/Bifröst neu gedacht)
   see   : Ægirs Perlmuschel – öffnet & schließt sich; drin stehen, solange sie offen ist
   wiese : Goldene Spielsteine – drei Tafl-Figuren im Gras einsammeln → Götterspiel-Segen
   hain  : Glühwürmchen-Schwarm – wandernder Lichtkreis, ihm folgen → Stufe & Heilung
   gimle : Sonnenuhr – drehender Sonnenstrahl, auf seiner Spitze bleiben → Sonnenkraft
   Die Zonen liegen mit used:true in roomZones (die Logik aus zonen.js ignoriert sie dann).
   ===================================================================== */
const K2Z_TIP = {
  see: '{gem} Eine Perlmuschel! Stell dich hinein, solange sie offen ist – aber raus, bevor sie zuschnappt.',
  wiese: '{crown} Goldene Spielsteine liegen im Gras. Sammle alle drei für den Segen der Götter.',
  hain: '{star} Ein Glühwürmchen-Schwarm zieht umher. Bleib in seinem Licht, um zu wachsen.',
  gimle: '{star} Eine Sonnenuhr! Folge der Spitze des Sonnenstrahls, um Sonnenkraft zu sammeln.',
};
const K2Z_BUFFS = {
  wiese: [
    { k: 'luck', name: 'Asen-Spielglück', txt: '+20 % Krit-Chance', dur: 35, col: '#ffe070' },
    { k: 'gold', name: 'Goldene Tafeln', txt: 'Doppeltes Gold', dur: 50, col: '#ffd34d' },
  ],
  gimle: [
    { k: 'dmg', name: 'Sonnenkraft', txt: '+35 % Schaden', dur: 32, col: '#ffcc55' },
    { k: 'aspd', name: 'Baldrs Glanz', txt: '+35 % Angriffstempo', dur: 32, col: '#fff0a0' },
  ],
};
let k2Pillar = null;

function k2AddZone(reg, rng) {
  const z = { k2z: reg, type: 'k2', used: true, t: 0, done: false, seed: rng() * 10 };
  if (reg === 'see') {
    const s = rmSpot(rng, 50); if (!s) return; Object.assign(z, s, { r: 40, ph: rng() * 3, open: false, warn: false });
  } else if (reg === 'wiese') {
    const pcs = [];
    for (let i = 0; i < 30 && pcs.length < 3; i++) { const s = rmSpot(rng, 24); if (s && pcs.every(q => Math.hypot(q.x - s.x, q.y - s.y) > 140)) pcs.push({ x: s.x, y: s.y, got: false }); }
    if (pcs.length < 3) return; z.pcs = pcs; z.x = pcs[0].x; z.y = pcs[0].y;
  } else if (reg === 'hain') {
    const s = rmSpot(rng, 110); if (!s) return; Object.assign(z, { cx: s.x, cy: s.y, x: s.x, y: s.y, ax: 70 + rng() * 40, ay: 50 + rng() * 30, r: 50, ph: rng() * TAU, need: 2.8 });
  } else if (reg === 'gimle') {
    const s = rmSpot(rng, 90); if (!s) return; Object.assign(z, s, { R: 66, r: 24, ph: rng() * TAU, need: 2.4, dir: rng() < 0.5 ? 1 : -1 });
  }
  roomZones.push(z);
  save.k2Tips = save.k2Tips || {};
  if (!save.k2Tips[reg]) { save.k2Tips[reg] = 1; persist(); setTimeout(() => { if (state === 'play') toast(K2Z_TIP[reg], CH.accent); }, 1400); }
}

/* ---------- Logik ---------- */
{
  const _ru = runeUpdate;
  runeUpdate = function (dt) {
    _ru(dt);
    if (!run || !p || state !== 'play') return;
    if (k2Pillar) { k2Pillar.t += dt; if (k2Pillar.t > 1.6) k2Pillar = null; }
    for (const z of roomZones) {
      if (!z.k2z || z.done) continue;
      if (z.k2z === 'see') k2ClamUpdate(z, dt);
      else if (z.k2z === 'wiese') k2PiecesUpdate(z, dt);
      else if (z.k2z === 'hain') k2SwarmUpdate(z, dt);
      else if (z.k2z === 'gimle') k2SunUpdate(z, dt);
    }
  };
}
const K2_CLAM_OPEN = 1.8, K2_CLAM_SHUT = 1.9, K2_CLAM_NEED = 2.6;
function k2ClamUpdate(z, dt) {
  z.ph += dt; const cyc = K2_CLAM_OPEN + K2_CLAM_SHUT, k = z.ph % cyc, open = k < K2_CLAM_OPEN;
  z.warn = open && k > K2_CLAM_OPEN - 0.55;
  const inside = Math.hypot(p.x - z.x, p.y - z.y) < z.r;
  if (z.open && !open) { // schnappt zu
    sfx('hit'); shake = Math.max(shake, 4);
    if (inside) { hurtPlayer(Math.max(6, p.maxHp * 0.08)); addText(p.x, p.y - 40, 'Schnapp!', '#ff9a8a', true); z.t *= 0.5; }
  }
  z.open = open;
  if (open && inside) {
    z.t += dt; if (Math.random() < dt * 12) amb.push({ k: 'sparkle', x: z.x + rand(-20, 20), y: z.y + rand(-12, 8), vx: 0, vy: -40, life: 0.8, max: 0.8, col: '#fff0fa' });
    if (z.t >= K2_CLAM_NEED) k2ClamReward(z);
  }
}
function k2ClamReward(z) {
  z.done = true;
  const gems = 4 + Math.round(Math.min(run.ch, 20) * 2.2);
  run.gems += gems; p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.3 * (p.healMul || 1));
  addText(z.x, z.y - 50, `+${gems} {gem}`, '#8fe6ff', true);
  spark(z.x, z.y, '#ffe8f8', 30, 220, 4, 0.9);
  for (let i = 0; i < 4; i++) effects.push({ type: 'ring', x: z.x, y: z.y, r: 50 + i * 26, life: 0.5 + i * 0.1, max: 0.5 + i * 0.1, col: '230,250,255' });
  for (let i = 0; i < 30; i++) amb.push({ k: 'k2bub', x: z.x + rand(-40, 40), y: z.y + rand(-20, 20), vx: rand(-10, 10), vy: rand(-60, -25), life: rand(1, 2), max: 2, r: rand(2, 5) });
  toast(`{gem} Ægirs Perle! ${gems} Juwelen und +30 % Leben.`, '#aef0ff');
  sfx('level');
}
function k2PiecesUpdate(z, dt) {
  for (const q of z.pcs) {
    if (q.got || Math.hypot(p.x - q.x, p.y - q.y) > 28) continue;
    q.got = true; const n = z.pcs.filter(o => o.got).length;
    addText(q.x, q.y - 30, `${n}/3`, '#ffe070', true); spark(q.x, q.y, '#ffe070', 16, 180, 3, 0.5); sfx('coin');
    effects.push({ type: 'ring', x: q.x, y: q.y, r: 40, life: 0.4, max: 0.4, col: '255,224,112' });
    if (n === 3) { z.done = true; k2GiveBuff(pick(K2Z_BUFFS.wiese), q.x, q.y, 0.15, 'Götterspiel'); }
  }
}
function k2SwarmUpdate(z, dt) {
  z.ph += dt * 0.6; z.x = z.cx + Math.sin(z.ph * 0.6) * z.ax; z.y = z.cy + Math.sin(z.ph * 0.9 + 1.3) * z.ay;
  if (Math.hypot(p.x - z.x, p.y - z.y) < z.r) {
    z.t += dt; if (Math.random() < dt * 8) amb.push({ k: 'sparkle', x: p.x + rand(-14, 14), y: p.y + rand(-20, 4), vx: 0, vy: -30, life: 0.7, max: 0.7, col: '#e8ff9a' });
    if (z.t >= z.need) {
      z.done = true; const gems = 2 + Math.round(Math.min(run.ch, 20));
      run.gems += gems; p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.2 * (p.healMul || 1));
      spark(z.x, z.y, '#e8ff9a', 34, 240, 4, 1); effects.push({ type: 'ring', x: z.x, y: z.y, r: 100, life: 0.7, max: 0.7, col: '232,255,154' });
      for (let i = 0; i < 40; i++) amb.push({ k: 'sparkle', x: z.x + rand(-50, 50), y: z.y + rand(-30, 30), vx: rand(-30, 30), vy: rand(-80, -20), life: rand(1, 1.8), max: 1.8, col: '#e8ff9a' });
      toast(`{star} Die Glühwürmchen schenken dir eine Stufe, ${gems} Juwelen und +20 % Leben!`, '#d8ff9a');
      sfx('level'); addXp((p.xpNext - p.xp) / (p.xpMul || 1) + 0.5);
    }
  } else z.t = Math.max(0, z.t - dt * 0.35);
}
function k2SunTip(z) { const a = z.ph + time * 0.85 * z.dir; return { x: z.x + Math.cos(a) * z.R, y: z.y + Math.sin(a) * z.R * 0.62, a }; }
function k2SunUpdate(z, dt) {
  const tp = k2SunTip(z);
  if (Math.hypot(p.x - tp.x, p.y - tp.y) < z.r + p.r * 0.4) {
    z.t += dt; if (Math.random() < dt * 10) amb.push({ k: 'sparkle', x: tp.x + rand(-10, 10), y: tp.y + rand(-10, 10), vx: 0, vy: -50, life: 0.7, max: 0.7, col: '#fff2a0' });
    if (z.t >= z.need) { z.done = true; k2GiveBuff(pick(K2Z_BUFFS.gimle), z.x, z.y, 0.25, 'Sonnenuhr'); }
  } else z.t = Math.max(0, z.t - dt * 0.5);
}
function k2GiveBuff(B, x, y, heal, src) {
  const st = B.k === 'gold' && run.buff && run.buff.k === 'gold' ? Math.min(5, (run.buff.st || 1) + 1) : 1; // 7.6: Goldene Tafeln stapeln (bis ×6 Gold)
  run.buff = { k: B.k, name: st > 1 ? `${B.name} ×${st}` : B.name, txt: st > 1 ? `${st + 1}-faches Gold` : B.txt, t: B.dur, max: B.dur, col: B.col, st };
  if (st > 1) B = Object.assign({}, B, { name: run.buff.name, txt: run.buff.txt });
  p.hp = Math.min(p.maxHp, p.hp + p.maxHp * heal * (p.healMul || 1));
  k2Pillar = { x, y, t: 0, col: hexRgb(B.col) };
  shake = Math.max(shake, 10); hitStop = 0.06;
  for (let i = 0; i < 5; i++) effects.push({ type: 'ring', x, y, r: 50 + i * 24, life: 0.5 + i * 0.08, max: 0.5 + i * 0.08, col: hexRgb(B.col) });
  for (let i = 0; i < 40; i++) { const a = rand(0, TAU), s = rand(80, 300); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.6, life: 0.8, max: 0.8, col: B.col, size: rand(2, 4) }); }
  toast(`{star} ${src}! ${B.name}: ${B.txt} für ${B.dur} s (+${Math.round(heal * 100)} % Leben)`, B.col);
  sfx('level'); sfx('boom');
}

/* ---------- Zeichnen ---------- */
{
  const _rd = runeDraw;
  runeDraw = function () {
    _rd();
    for (const z of roomZones) {
      if (!z.k2z) continue;
      ctx.save();
      if (z.k2z === 'see') k2DrawClam(z);
      else if (z.k2z === 'wiese') k2DrawPieces(z);
      else if (z.k2z === 'hain') k2DrawSwarm(z);
      else if (z.k2z === 'gimle') k2DrawSun(z);
      ctx.restore();
    }
    if (k2Pillar) k2DrawPillar(k2Pillar);
  };
}
function k2Meter(x, y, f, col) {
  if (f <= 0 || f >= 1) return;
  ctx.fillStyle = 'rgba(10,6,3,.7)'; rr(ctx, x - 26, y - 4, 52, 8, 4); ctx.fill();
  ctx.fillStyle = col; rr(ctx, x - 24, y - 2, 48 * f, 4, 2); ctx.fill();
}
function k2DrawClam(z) {
  const cyc = K2_CLAM_OPEN + K2_CLAM_SHUT, k = z.done ? K2_CLAM_OPEN + 1 : z.ph % cyc;
  let op = k < K2_CLAM_OPEN ? Math.min(1, k / 0.25) : Math.max(0, 1 - (k - K2_CLAM_OPEN) / 0.15);
  if (z.done) op = 0.25;
  const x = z.x, y = z.y, tr = z.warn ? Math.sin(time * 50) * 1.5 : 0;
  // Ring auf dem Sand
  ctx.strokeStyle = `rgba(200,250,255,${z.done ? 0.1 : 0.25 + op * 0.25})`; ctx.lineWidth = 2; ctx.setLineDash([4, 6]); ctx.lineDashOffset = -time * 10;
  ctx.beginPath(); ctx.ellipse(x, y, z.r, z.r * 0.62, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ell(ctx, x, y + 10, 34, 10);
  ctx.translate(x + tr, y);
  // untere Schale
  const shell = (lid) => { ctx.beginPath(); ctx.moveTo(-30, 0); ctx.quadraticCurveTo(-28, lid ? -22 : 18, 0, lid ? -24 : 20); ctx.quadraticCurveTo(28, lid ? -22 : 18, 30, 0); ctx.closePath(); };
  shell(false); ctx.lineWidth = 2; fs(ctx, k2Lg(0, 0, 0, 20, '#e8c8d8', '#a87890'), OL);
  ctx.strokeStyle = 'rgba(90,50,70,.45)'; ctx.lineWidth = 1; for (let i = -3; i <= 3; i++) ln(ctx, i * 3, 18, i * 9, 2);
  // Inneres + Perle
  if (op > 0.05) {
    ctx.fillStyle = '#5a2a40'; ctx.beginPath(); ctx.ellipse(0, 0, 27, 6 + op * 8, 0, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = '#f8d8e8'; ctx.beginPath(); ctx.ellipse(0, 1, 26, 5, 0, 0, Math.PI); ctx.fill();
    if (!z.done) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, -4, 1, 0, -4, 26); g.addColorStop(0, `rgba(255,240,255,${0.7 * op})`); g.addColorStop(1, 'rgba(255,240,255,0)'); ctx.fillStyle = g; circ(ctx, 0, -4, 26); ctx.restore();
      ctx.beginPath(); ctx.arc(0, -3, 7, 0, TAU); ctx.lineWidth = 1.2; fs(ctx, k2Lg(-5, -9, 5, 3, '#ffffff', '#e0d0f0'), OL); ctx.fillStyle = '#fff'; circ(ctx, -2.4, -5.4, 2);
    }
  }
  // Deckel (klappt nach hinten auf)
  ctx.save(); ctx.translate(0, 0); ctx.scale(1, 1 - op * 0.75 + (z.warn ? Math.sin(time * 30) * 0.05 : 0)); ctx.translate(0, -op * 10);
  shell(true); ctx.lineWidth = 2; fs(ctx, k2Lg(0, -24, 0, 0, '#ffe0ec', '#c890a8'), OL);
  ctx.strokeStyle = 'rgba(90,50,70,.45)'; ctx.lineWidth = 1; for (let i = -3; i <= 3; i++) ln(ctx, i * 3, -22, i * 9, -2);
  ctx.restore();
  ctx.translate(-x - tr, -y);
  if (!z.done) {
    k2Meter(x, y - 40, z.t / K2_CLAM_NEED, '#ffd8f0');
    if (z.warn) hudText('!', x, y - 34, '900 16px system-ui, sans-serif', '#ff8a7a', 'center');
    else if (op > 0.5 && z.t <= 0) hudText('Offen!', x, y - 34, '800 11px system-ui, sans-serif', '#fff0fa', 'center');
  }
}
function k2Pawn(x, y, s, col, col2) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 8, 10, 3.6, 0, 0, TAU); ctx.lineWidth = 1.4; fs(ctx, col2, OL);
  ctx.beginPath(); ctx.moveTo(-8, 7); ctx.quadraticCurveTo(-4, -2, -3, -6); ctx.lineTo(3, -6); ctx.quadraticCurveTo(4, -2, 8, 7); ctx.closePath(); fs(ctx, k2Lg(-8, 0, 8, 0, col2, '#fff6c0', col, col2), OL);
  ctx.beginPath(); ctx.arc(0, -10, 5.5, 0, TAU); fs(ctx, k2Lg(-5, -15, 5, -5, '#fff6c0', col), OL);
  ctx.fillStyle = 'rgba(255,255,255,.7)'; circ(ctx, -2, -12, 1.6);
  ctx.restore();
}
function k2DrawPieces(z) {
  for (const q of z.pcs) {
    if (q.got) { ctx.fillStyle = 'rgba(0,0,0,.18)'; ell(ctx, q.x, q.y + 8, 9, 3); continue; }
    const b = Math.sin(time * 2.4 + q.x) * 3;
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ell(ctx, q.x, q.y + 10, 10, 3.4);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,220,100,${0.18 + Math.sin(time * 3 + q.y) * 0.08})`; circ(ctx, q.x, q.y - 4, 26); ctx.restore();
    k2Pawn(q.x, q.y - 4 + b, 1.2, '#ffd040', '#b88a18');
    if (Math.random() < 0.03) amb.push({ k: 'sparkle', x: q.x + rand(-10, 10), y: q.y - 10, vx: 0, vy: -30, life: 0.6, max: 0.6, col: '#ffe070' });
  }
  if (!z.done) { const n = z.pcs.filter(o => o.got).length; if (n > 0) hudText(`Spielsteine ${n}/3`, p.x, p.y - 56, '800 11px system-ui, sans-serif', '#ffe070', 'center'); }
}
function k2DrawSwarm(z) {
  const f = clamp(z.t / z.need, 0, 1), x = z.x, y = z.y;
  if (z.done) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 4, x, y, z.r * 1.2); g.addColorStop(0, `rgba(220,255,140,${0.16 + f * 0.2})`); g.addColorStop(1, 'rgba(220,255,140,0)'); ctx.fillStyle = g; circ(ctx, x, y, z.r * 1.2);
  for (let i = 0; i < 16; i++) {
    const a = time * (0.7 + (i % 4) * 0.25) * (i % 2 ? 1 : -1) + i * 1.7, rr_ = z.r * (0.35 + ((i * 37) % 60) / 100);
    const fx = x + Math.cos(a) * rr_, fy = y + Math.sin(a) * rr_ * 0.65 - 8 + Math.sin(time * 3 + i) * 5, bl = 0.5 + Math.sin(time * 5 + i * 2.1) * 0.5;
    ctx.fillStyle = `rgba(230,255,150,${0.25 * bl})`; circ(ctx, fx, fy, 6); ctx.fillStyle = `rgba(250,255,200,${0.6 + bl * 0.4})`; circ(ctx, fx, fy, 1.8);
  }
  ctx.restore();
  ctx.strokeStyle = `rgba(230,255,150,${0.3 + Math.sin(time * 3) * 0.15})`; ctx.lineWidth = 1.6; ctx.setLineDash([3, 7]); ctx.lineDashOffset = time * 14;
  ctx.beginPath(); ctx.ellipse(x, y, z.r, z.r * 0.65, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  if (f > 0) { ctx.strokeStyle = '#e8ff9a'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.ellipse(x, y, z.r + 4, z.r * 0.65 + 4, 0, -Math.PI / 2, -Math.PI / 2 + TAU * f); ctx.stroke(); hudText('Folge dem Licht…', x, y - z.r * 0.65 - 16, '800 11px system-ui, sans-serif', '#e8ff9a', 'center'); }
}
function k2DrawSun(z) {
  const x = z.x, y = z.y, f = clamp(z.t / z.need, 0, 1);
  // Scheibe
  ctx.fillStyle = 'rgba(0,0,0,.2)'; ell(ctx, x, y + 6, z.R + 14, (z.R + 14) * 0.62);
  ctx.beginPath(); ctx.ellipse(x, y, z.R + 12, (z.R + 12) * 0.62, 0, 0, TAU); ctx.lineWidth = 2; fs(ctx, k2Lg(x, y - 50, x, y + 50, '#fff2c0', '#d8b860'), OL);
  ctx.beginPath(); ctx.ellipse(x, y, z.R - 4, (z.R - 4) * 0.62, 0, 0, TAU); ctx.strokeStyle = 'rgba(150,110,30,.6)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.save(); ctx.strokeStyle = 'rgba(120,80,20,.75)'; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
  for (let k = 0; k < 12; k++) { const a = k * TAU / 12; drawRune(ctx, k, x + Math.cos(a) * (z.R + 3), y + Math.sin(a) * (z.R + 3) * 0.62, 0.5); }
  ctx.restore();
  ctx.fillStyle = '#ffd040'; circ(ctx, x, y, 7); ctx.strokeStyle = OL; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.stroke();
  if (z.done) return;
  const tp = k2SunTip(z);
  // Sonnenstrahl
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'rgba(255,240,170,.35)'; ctx.lineWidth = 10; ln(ctx, x, y, tp.x, tp.y);
  ctx.strokeStyle = 'rgba(255,250,220,.8)'; ctx.lineWidth = 3; ln(ctx, x, y, tp.x, tp.y);
  const g = ctx.createRadialGradient(tp.x, tp.y, 2, tp.x, tp.y, z.r + 10); g.addColorStop(0, `rgba(255,240,160,${0.55 + f * 0.4})`); g.addColorStop(1, 'rgba(255,240,160,0)'); ctx.fillStyle = g; circ(ctx, tp.x, tp.y, z.r + 10);
  ctx.restore();
  ctx.strokeStyle = `rgba(255,230,120,${0.6 + Math.sin(time * 6) * 0.3})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(tp.x, tp.y, z.r, z.r * 0.7, 0, 0, TAU); ctx.stroke();
  if (f > 0) { ctx.strokeStyle = '#ffd040'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, y, z.R + 16, (z.R + 16) * 0.62, 0, -Math.PI / 2, -Math.PI / 2 + TAU * f); ctx.stroke(); hudText('Bleib im Sonnenstrahl…', x, y - z.R * 0.62 - 24, '800 11px system-ui, sans-serif', '#fff0a0', 'center'); }
}
function k2DrawPillar(b) {
  const k = b.t / 1.6, a = k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8, w = 40 + Math.sin(k * Math.PI) * 30;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(b.x - w, 0, b.x + w, 0); g.addColorStop(0, `rgba(${b.col},0)`); g.addColorStop(0.5, `rgba(${b.col},${0.55 * a})`); g.addColorStop(1, `rgba(${b.col},0)`);
  ctx.fillStyle = g; ctx.fillRect(b.x - w, R.y - 40, w * 2, b.y - R.y + 40);
  ctx.fillStyle = `rgba(255,255,240,${0.6 * a})`; ctx.fillRect(b.x - w * 0.15, R.y - 40, w * 0.3, b.y - R.y + 40);
  ctx.fillStyle = `rgba(${b.col},${0.5 * a})`; ell(ctx, b.x, b.y, w * 1.4, w * 0.5);
  ctx.restore();
}
{ const _sr = startRun; startRun = function () { k2Pillar = null; return _sr.apply(this, arguments); }; }
