'use strict';
/* ================= Endbosse ab Kapitel 4, Champions & Gefahrenzonen ================= */
let hazards = [];
const LORDS = {
  4:  { look: 'smith', pats: ['slam', 'fan', 'meteor', 'summon', 'ring', 'charge'], hz: '255,190,80', champ: ['draugr', 'Draugr-Fürst Skeggi'] },
  5:  { look: 'giant', skin: '#a9c8dc', beard: '#f4fbff', armor: '#4e6e88', eye: '#bff4ff', deco: 'ice', pats: ['slam', 'fan', 'charge', 'meteor', 'ring', 'summon'], hz: '170,230,255', champ: ['wolf', 'Leitwolf Hrimfang'] },
  6:  { look: 'wyrm', pats: ['roots', 'spiral', 'charge', 'fan', 'summon', 'roots'], hz: '150,230,80', champ: ['spider', 'Dornenmutter Vexa'] },
  7:  { look: 'queen', pats: ['spiral', 'teleport', 'summon', 'fan', 'meteor', 'ring'], hz: '110,255,190', champ: ['wraith', 'Seelenfänger'] },
  8:  { look: 'giant', skin: '#b0a090', beard: '#6a5444', armor: '#5c5248', eye: '#ffcf6b', deco: 'rock', pats: ['boulder', 'slam', 'charge', 'meteor', 'ring', 'boulder'], hz: '255,200,120', champ: ['golem', 'Steintroll Grumm'] },
  9:  { look: 'giant', skin: '#3a1c12', beard: '#ff7a1a', armor: '#1c0c08', eye: '#ffe07a', deco: 'fire', pats: ['meteor', 'beam', 'spiral', 'slam', 'summon', 'charge'], hz: '255,110,40', champ: ['golem', 'Lavakoloss'] },
  10: { look: 'trickster', pats: ['clones', 'fan', 'teleport', 'spiral', 'meteor', 'ring'], hz: '120,255,140', champ: ['wraith', 'Trugbild'] },
  11: { look: 'guardian', pats: ['beam', 'horn', 'fan', 'charge', 'meteor', 'horn'], hz: '255,240,170', rainbow: true, champ: ['draugr', 'Einherjer-Hauptmann'] },
  12: { look: 'fenrir', pats: ['charge', 'howl', 'meteor', 'charge', 'spiral', 'ring'], hz: '255,70,40', champ: ['wolf', 'Hati, der Mondjäger'] },
};
function rgbaOf(rgb, a) { return `rgba(${rgb},${a})`; }
function spawnLord() {
  const e = spawnEnemy('lord', W / 2, R.y + 230); e.L = LORDS[run.ch]; e.name = CH.boss; e.alpha = 1; e.trail = [];
  return e;
}
function spawnChampion() {
  const L = LORDS[run.ch]; const e = spawnEnemy(L.champ[0], W / 2, R.y + 230);
  e.champ = true; e.boss = true; e.sc = 1.9; e.r *= 1.9; e.maxHp = e.hp = e.maxHp * 18; e.dmg *= 1.35; e.xp *= 8; e.gold *= 10; e.jewels = 6;
  e.name = L.champ[1]; e.champT = 3; e.speed *= 0.9;
  return e;
}
function champTick(e, dt) {
  e.champT -= dt;
  if (e.champT <= 0) {
    const rage = e.hp < e.maxHp * 0.5, n = rage ? 14 : 10, a0 = rand(0, TAU);
    for (let i = 0; i < n; i++) shootE(e, a0 + i * TAU / n, 165, 9);
    if (rage) addHz({ type: 'circle', x: p.x, y: p.y, r: 60, t: 1.0, dmg: e.dmg, rgb: LORDS[run.ch].hz });
    e.champT = rage ? 2.2 : 3.0;
  }
}
function addHz(h) { h.t0 = h.t; hazards.push(h); }
function lordStart(e, pat, rage) {
  const a = angTo(e, p), L = e.L, bk = CH.bullet, rgb = L.hz;
  const cast = (t, st, fn) => { e.state = 'cast'; e.t = t; e.st = st; e.onTick = fn; };
  switch (pat) {
    case 'ring': { let w = 0; cast(1.4, 0.1, () => { const n = rage ? 20 : 14; for (let i = 0; i < n; i++) shootE(e, i * TAU / n + w * 0.2, 175, 10, bk); w++; e.st = 0.45; }); break; }
    case 'fan': cast(1.5, 0.25, () => { const n = rage ? 7 : 5, aa = angTo(e, p); for (let i = 0; i < n; i++) shootE(e, aa + (i - (n - 1) / 2) * 0.17, 230, 9, bk); e.st = 0.42; }); break;
    case 'spiral': e.sa = rand(0, TAU); cast(rage ? 3 : 2.3, 0, () => { const k = rage ? 3 : 2; e.sa += 0.31; for (let i = 0; i < k; i++) shootE(e, e.sa + i * TAU / k, 185, 8, bk, 0.7); e.st = 0.09; }); break;
    case 'charge': e.state = 'aim'; e.t = 0.75; e.ang = a; break;
    case 'summon': cast(0.9, 0.5, () => {
      if (enemies.length < 7) for (let i = 0; i < (rage ? 3 : 2); i++) spawnEnemy(CH.summon || 'bat', e.x + rand(-70, 70), e.y + rand(30, 80), 0.5);
      addText(e.x, e.y - e.r - 30, 'Herbei!', '#ffcf6b', true); e.st = 99; }); break;
    case 'slam': cast(1.5, 0.05, () => { addHz({ type: 'circle', x: e.x, y: e.y, r: 150, t: 1.05, dmg: e.dmg * 1.3, rgb, ring: rage ? 16 : 12, src: e }); e.st = 99; }); break;
    case 'meteor': cast(1.6, 0.05, () => {
      const n = rage ? 7 : 5;
      addHz({ type: 'circle', x: p.x, y: p.y, r: 52, t: 1.0, dmg: e.dmg, rgb, fall: true });
      for (let i = 1; i < n; i++) { const aa = rand(0, TAU), d = rand(60, 170); addHz({ type: 'circle', x: clamp(p.x + Math.cos(aa) * d, R.x + 30, R.x + R.w - 30), y: clamp(p.y + Math.sin(aa) * d, R.y + 40, R.y + R.h - 40), r: rand(40, 58), t: 1.0 + i * 0.16, dmg: e.dmg, rgb, fall: true }); }
      e.st = 99; }); break;
    case 'beam': cast(1.8, 0.05, () => {
      const n = rage ? 5 : 3, sp = rage ? 0.42 : 0.55;
      for (let i = 0; i < n; i++) addHz({ type: 'beam', x: e.x, y: e.y, a: a + (i - (n - 1) / 2) * sp, w: 34, t: 1.0, dmg: e.dmg * 1.2, rgb, rainbow: !!L.rainbow });
      e.st = 99; }); break;
    case 'horn': case 'howl': cast(1.9, 0.2, () => {
      const waves = rage ? 3 : 2;
      for (let i = 0; i < waves; i++) addHz({ type: 'wave', x: e.x, y: e.y, r: e.r, spd: 240, w: 22, t: 0.25 + i * 0.55, dmg: e.dmg, rgb, gap: rand(0, TAU), gw: 1.1, rainbow: !!L.rainbow });
      if (pat === 'howl' && enemies.length < 7) for (let i = 0; i < 2; i++) spawnEnemy('wolf', e.x + rand(-80, 80), e.y + rand(20, 80), 0.5);
      addText(e.x, e.y - e.r - 30, pat === 'horn' ? 'Gjallarhorn!' : 'AUUUUH!', '#fff2b0', true); sfx('alarm'); e.st = 99; }); break;
    case 'teleport': e.state = 'tpout'; e.t = 0.45; break;
    case 'clones': cast(1.0, 0.3, () => {
      for (const o of enemies) if (o.type === 'mirror') o.hp = 0;
      for (let i = 0; i < (rage ? 3 : 2); i++) { const s = findSpawn(); const c = spawnEnemy('mirror', s.x, s.y, 0.4); c.L = e.L; c.alpha = 0.8; c.maxHp = c.hp = e.maxHp * 0.035; c.dmg = e.dmg * 0.7; c.name = 'Trugbild'; }
      const s = findSpawn(); effects.push({ type: 'ring', x: e.x, y: e.y, r: 70, life: 0.4, max: 0.4, col: rgb }); e.x = s.x; e.y = s.y;
      addText(e.x, e.y - e.r - 30, 'Welcher bin ich?', '#9affb0', true); e.st = 99; }); break;
    case 'boulder': cast(1.7, 0.2, () => {
      const aa = angTo(e, p); for (let i = -1; i <= 1; i++) { const b = shootE(e, aa + i * 0.35, 150, 19, 'boulder', 1.3); b.split = rage ? 8 : 6; b.life = 1.5; }
      e.st = 0.75; }); break;
    case 'roots': cast(1.7, 0.1, () => {
      const lines = rage ? 3 : 2, aa = angTo(e, p);
      for (let l = 0; l < lines; l++) { const a2 = aa + (l - (lines - 1) / 2) * 0.5; for (let i = 1; i <= 9; i++) addHz({ type: 'circle', x: e.x + Math.cos(a2) * i * 55, y: e.y + Math.sin(a2) * i * 55, r: 30, t: 0.7 + i * 0.07, dmg: e.dmg, rgb, spike: true }); }
      e.st = 99; }); break;
  }
}
AI.lord = function (e, dt, sm) {
  e.t -= dt; const rage = e.hp < e.maxHp * 0.5, a = angTo(e, p), L = e.L;
  if (L.look === 'wyrm') { e.trail.unshift({ x: e.x, y: e.y }); if (e.trail.length > 60) e.trail.length = 60; }
  switch (e.state) {
    case 'idle': e.state = 'walk'; e.t = 1.6; e.cycle = 0; break;
    case 'walk': {
      const d = dist(e, p), dir = d > 190 ? 1 : d < 120 ? -0.6 : 0.25, sp = e.speed * sm * (rage ? 1.2 : 1);
      mv(e, Math.cos(a) * sp * dt * dir, Math.sin(a) * sp * dt * dir);
      if (e.t <= 0) lordStart(e, L.pats[e.cycle++ % L.pats.length], rage);
      break;
    }
    case 'aim': e.ang = a; if (e.t <= 0) { e.state = 'charge'; e.t = 1.0; } break;
    case 'charge': {
      const want = (L.look === 'fenrir' ? 560 : 480) * dt, moved = mv(e, Math.cos(e.ang) * want, Math.sin(e.ang) * want);
      if (Math.random() < 0.7) parts.push({ x: e.x + rand(-20, 20), y: e.y + 30, vx: 0, vy: 0, life: 0.35, max: 0.35, col: `rgba(${L.hz},.6)`, size: 6 });
      if (e.t <= 0 || moved < want * 0.4) {
        const n = rage ? 16 : 11; for (let i = 0; i < n; i++) shootE(e, i * TAU / n, 200, 10);
        shake = 12; spark(e.x, e.y, CH.glow, 22, 260, 5, 0.5); addDecal(e.x, e.y + 20, 34, '#140d08');
        if (L.look === 'fenrir' && !e.chain2) { e.chain2 = true; e.state = 'aim'; e.t = 0.45; e.ang = angTo(e, p); break; }
        e.chain2 = false; e.state = 'dizzy'; e.t = rage ? 0.8 : 1.2; addText(e.x, e.y - 60, 'Verwundbar!', '#ffe14a', true);
      }
      break;
    }
    case 'dizzy': if (e.t <= 0) { e.state = 'walk'; e.t = 1.0; } break;
    case 'cast':
      e.st -= dt; if (e.st <= 0 && e.onTick) e.onTick();
      if (e.t <= 0) { e.onTick = null; e.state = 'walk'; e.t = rage ? 0.9 : 1.35; }
      break;
    case 'tpout':
      e.alpha = clamp(e.t / 0.45, 0, 1);
      if (e.t <= 0) { spark(e.x, e.y, '#c8ffe0', 14, 200, 3, 0.4); const s = findSpawn(); e.x = s.x; e.y = s.y; e.state = 'tpin'; e.t = 0.45; }
      break;
    case 'tpin':
      e.alpha = clamp(1 - e.t / 0.45, 0, 1);
      if (e.t <= 0) { e.alpha = 1; const n = rage ? 18 : 12; for (let i = 0; i < n; i++) shootE(e, i * TAU / n, 190, 9); e.state = 'walk'; e.t = 1.1; }
      break;
  }
};
AI.mirror = function (e, dt, sm) {
  e.t -= dt; e.life -= dt; const a = angTo(e, p);
  mv(e, Math.cos(a + 1.2) * 70 * sm * dt, Math.sin(a + 1.2) * 70 * sm * dt);
  if (e.t <= 0) { const b = shootE(e, a, 150, 9, 'loki'); b.home = 1.2; e.t = rand(1.6, 2.4); }
  if (e.life <= 0) { e.hp = 0; spark(e.x, e.y, '#9affb0', 10, 160, 3, 0.4); }
};
function updateHazards(dt) {
  for (let i = hazards.length - 1; i >= 0; i--) {
    const h = hazards[i]; h.t -= dt;
    if (h.type === 'circle') {
      if (h.t <= 0) {
        if (Math.hypot(h.x - p.x, h.y - p.y) < h.r + p.r * 0.4) hurtPlayer(h.dmg);
        spark(h.x, h.y, `rgb(${h.rgb})`, h.spike ? 6 : 14, 220, 4, 0.45);
        effects.push({ type: 'ring', x: h.x, y: h.y, r: h.r * 1.25, life: 0.35, max: 0.35, col: h.rgb });
        if (!h.spike) { addDecal(h.x, h.y, h.r * 0.7, '#140d08'); shake = Math.max(shake, h.r > 100 ? 12 : 5); sfx('boom'); }
        else effects.push({ type: 'spike', x: h.x, y: h.y, r: h.r, life: 0.45, max: 0.45, col: h.rgb });
        if (h.ring && h.src && h.src.hp > 0) for (let k = 0; k < h.ring; k++) shootE(h.src, k * TAU / h.ring + 0.13, 190, 10);
        hazards.splice(i, 1);
      }
    } else if (h.type === 'beam') {
      if (h.t <= 0 && !h.fired) {
        h.fired = true; h.act = 0.4; sfx('boom'); shake = Math.max(shake, 7);
        const dx = p.x - h.x, dy = p.y - h.y, along = dx * Math.cos(h.a) + dy * Math.sin(h.a), perp = Math.abs(-dx * Math.sin(h.a) + dy * Math.cos(h.a));
        if (along > 0 && perp < h.w / 2 + p.r * 0.5) hurtPlayer(h.dmg);
      }
      if (h.fired) { h.act -= dt; if (h.act <= 0) hazards.splice(i, 1); }
    } else if (h.type === 'wave') {
      if (h.t > 0) continue;
      h.r += h.spd * dt;
      if (!h.hit) {
        const d = Math.hypot(p.x - h.x, p.y - h.y);
        if (Math.abs(d - h.r) < h.w / 2 + p.r * 0.5) {
          let df = Math.atan2(p.y - h.y, p.x - h.x) - h.gap; df = Math.atan2(Math.sin(df), Math.cos(df));
          if (Math.abs(df) > h.gw / 2) { hurtPlayer(h.dmg); h.hit = true; }
        }
      }
      if (h.r > 1000) hazards.splice(i, 1);
    }
    if (state !== 'play') return;
  }
}
const RAINBOW = ['#ff5a5a', '#ffb03a', '#ffe95a', '#6ae06a', '#5ab0ff', '#b07aff'];
function drawHazards() {
  for (let h of hazards) {
    if (cbPal()) h = Object.assign({}, h, { rgb: cbPal().danger });
    if (h.type === 'circle') {
      const k = clamp(1 - h.t / h.t0, 0, 1);
      if (hiContrast()) { ctx.save(); ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, TAU); ctx.clip(); ctx.strokeStyle = rgbaOf(h.rgb, 0.45); ctx.lineWidth = 3;
        ctx.beginPath(); for (let d = -h.r * 2; d < h.r * 2; d += 12) { ctx.moveTo(h.x + d - h.r, h.y - h.r); ctx.lineTo(h.x + d + h.r, h.y + h.r); } ctx.stroke(); ctx.restore(); }
      ctx.fillStyle = rgbaOf(h.rgb, 0.1 + k * 0.12); circ(ctx, h.x, h.y, h.r);
      ctx.fillStyle = rgbaOf(h.rgb, 0.22 + k * 0.25); circ(ctx, h.x, h.y, h.r * k);
      ctx.strokeStyle = rgbaOf(h.rgb, 0.55 + Math.sin(time * 30) * 0.3); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, TAU); ctx.stroke();
      if (h.fall && k > 0.55) { // herabstürzender Brocken
        const yy = h.y - (1 - k) * 260, s = 6 + k * 10;
        ctx.fillStyle = 'rgba(0,0,0,.25)'; ell(ctx, h.x, h.y, s, s * 0.4);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgbaOf(h.rgb, 0.5); circ(ctx, h.x, yy, s + 6); ctx.restore();
        ctx.beginPath(); ctx.arc(h.x, yy, s, 0, TAU); ctx.lineWidth = 1.5; fs(ctx, `rgb(${h.rgb})`, OL);
      }
    } else if (h.type === 'beam') {
      ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.a);
      if (!h.fired) {
        const k = clamp(1 - h.t / h.t0, 0, 1);
        ctx.fillStyle = rgbaOf(h.rgb, 0.1 + k * 0.15); ctx.fillRect(0, -h.w / 2, 1000, h.w);
        ctx.strokeStyle = rgbaOf(h.rgb, 0.5 + Math.sin(time * 30) * 0.3); ctx.lineWidth = 1.5; ctx.setLineDash([10, 8]); ctx.lineDashOffset = -time * 80;
        ctx.beginPath(); ctx.moveTo(0, -h.w / 2); ctx.lineTo(1000, -h.w / 2); ctx.moveTo(0, h.w / 2); ctx.lineTo(1000, h.w / 2); ctx.stroke(); ctx.setLineDash([]);
      } else {
        const f = clamp(h.act / 0.4, 0, 1);
        ctx.globalCompositeOperation = 'lighter';
        if (h.rainbow) { const sw = h.w * 1.4 / RAINBOW.length; RAINBOW.forEach((c, i) => { ctx.globalAlpha = f * 0.85; ctx.fillStyle = c; ctx.fillRect(0, -h.w * 0.7 + i * sw, 1000, sw + 0.5); }); }
        else { ctx.fillStyle = rgbaOf(h.rgb, 0.55 * f); ctx.fillRect(0, -h.w * 0.75, 1000, h.w * 1.5); }
        ctx.globalAlpha = f; ctx.fillStyle = '#fffbe8'; ctx.fillRect(0, -h.w * 0.18, 1000, h.w * 0.36);
      }
      ctx.restore();
    } else if (h.type === 'wave' && h.t <= 0) {
      const a0 = h.gap + h.gw / 2, a1 = h.gap - h.gw / 2 + TAU;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      if (h.rainbow) { RAINBOW.forEach((c, i) => { ctx.strokeStyle = c; ctx.globalAlpha = 0.75; ctx.lineWidth = h.w / RAINBOW.length + 0.6; ctx.beginPath(); ctx.arc(h.x, h.y, Math.max(1, h.r - h.w / 2 + (i + 0.5) * h.w / RAINBOW.length), a0, a1); ctx.stroke(); }); }
      else { ctx.strokeStyle = rgbaOf(h.rgb, 0.55); ctx.lineWidth = h.w; ctx.beginPath(); ctx.arc(h.x, h.y, h.r, a0, a1); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(255,255,240,.8)'; ctx.lineWidth = 3; ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(h.x, h.y, h.r, a0, a1); ctx.stroke();
      ctx.restore();
    }
  }
}

/* ---------------- Zeichnungen der Endbosse ---------------- */
function drawLord(e, fl) {
  const L = e.L, r = 44, W_ = '#ffffff', t = time + e.seed, angry = e.state === 'aim' || e.state === 'charge';
  ctx.globalAlpha *= e.alpha === undefined ? 1 : e.alpha;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${L.hz},${0.14 + Math.sin(t * 3) * 0.06})`; circ(ctx, 0, 0, 66); ctx.restore();
  const F = c => fl ? W_ : c;
  switch (L.look) {
    case 'giant': drawGiant(L, F, angry, t); break;
    case 'smith': drawSmith(L, F, angry, t); break;
    case 'wyrm': drawWyrm(e, F, angry, t); break;
    case 'queen': drawQueen(F, angry, t); break;
    case 'trickster': drawTrickster(F, angry, t); break;
    case 'guardian': drawGuardian(F, angry, t); break;
    case 'fenrir': drawFenrir(F, angry, t); break;
  }
}
function drawGiant(L, F, angry, t) {
  const g = ctx, sk = L.skin, ar = L.armor, br = Math.sin(t * 2) * 1.2;
  // Fäuste
  for (const s of [-1, 1]) {
    g.beginPath(); g.ellipse(s * 26, 2, 12, 20, s * 0.35, 0, TAU); g.lineWidth = 2; fs(g, F(shade(sk, -15)), OL);
    g.beginPath(); g.arc(s * 50, 18 + br, 15, 0, TAU); fs(g, F(sk), OL);
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1.3; for (let k = -1; k <= 1; k++) ln(g, s * 50 + k * 5, 8 + br, s * 50 + k * 5, 14 + br);
  }
  if (L.deco === 'fire') { // Flammenschwert
    g.save(); g.translate(56, 14 + br); g.rotate(-0.5);
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,120,30,${0.35 + Math.sin(t * 9) * 0.1})`; ell(g, 0, -44, 14, 44); g.restore();
    g.beginPath(); g.moveTo(-5, -4); g.lineTo(-6, -70); g.lineTo(0, -86); g.lineTo(6, -70); g.lineTo(5, -4); g.closePath(); g.lineWidth = 1.8;
    const sg = g.createLinearGradient(0, -86, 0, 0); sg.addColorStop(0, '#fff6b0'); sg.addColorStop(0.5, '#ff9a2a'); sg.addColorStop(1, '#c8300a'); fs(g, F(sg), OL);
    rr(g, -12, -6, 24, 6, 2); fs(g, '#2a120a', OL); rr(g, -3, 0, 6, 12, 2); fs(g, '#3a1a0e', OL); g.restore();
  }
  // Körper & Rüstung
  const bg = g.createLinearGradient(0, -30, 0, 40); bg.addColorStop(0, shade(ar, 30)); bg.addColorStop(1, shade(ar, -30));
  g.beginPath(); g.moveTo(-34, -22); g.quadraticCurveTo(0, -34, 34, -22); g.lineTo(28, 30); g.quadraticCurveTo(0, 42, -28, 30); g.closePath(); g.lineWidth = 2.2; fs(g, F(bg), OL);
  rr(g, -28, 14, 56, 9, 3); fs(g, F(shade(ar, -40)), OL); rr(g, -7, 12, 14, 13, 3); fs(g, F(L.deco === 'fire' ? '#ffb040' : '#c9a24a'), OL);
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 30, -20, 16, 12, s * 0.3, 0, TAU); fs(g, F(shade(ar, 15)), OL); }
  if (L.deco === 'ice') for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(s * (22 + k * 7), -28); g.lineTo(s * (25 + k * 7), -44 + k * 4); g.lineTo(s * (28 + k * 7), -27); g.closePath(); g.lineWidth = 1.2; fs(g, F('#e8f8ff'), '#3a6a8a'); }
  if (L.deco === 'rock') for (const [x, y, rr_] of [[-30, -24, 8], [33, -22, 9], [-14, 2, 5], [16, 24, 5]]) { g.beginPath(); g.arc(x, y, rr_, 0, TAU); g.lineWidth = 1.4; fs(g, F('#8a7e70'), OL); g.fillStyle = '#6a9a4a'; ell(g, x - 2, y - rr_ * 0.6, rr_ * 0.7, rr_ * 0.3); }
  if (L.deco === 'fire') { g.save(); g.shadowColor = '#ff7a1a'; g.shadowBlur = 8; g.strokeStyle = `rgba(255,${140 + Math.sin(t * 6) * 40 | 0},40,.95)`; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(-20, -10); g.lineTo(-8, 2); g.lineTo(-14, 12); g.moveTo(18, -16); g.lineTo(8, -2); g.lineTo(16, 8); g.moveTo(0, 26); g.lineTo(4, 34); g.stroke(); g.restore(); }
  // Kopf
  const hy = -38 + br * 0.5;
  g.beginPath(); g.arc(0, hy, 19, 0, TAU); g.lineWidth = 2; fs(g, F(sk), OL);
  g.beginPath(); g.moveTo(-17, hy + 2); g.quadraticCurveTo(-22, hy + 30, 0, hy + 40); g.quadraticCurveTo(22, hy + 30, 17, hy + 2); g.quadraticCurveTo(0, hy + 12, -17, hy + 2); g.closePath();
  fs(g, F(L.beard), OL);
  if (L.deco === 'fire') { g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(255,${120 + k * 20},30,.35)`; ell(g, -10 + k * 5, hy + 30 + Math.sin(t * 8 + k) * 3, 4, 8); } g.restore(); }
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; for (let k = -2; k <= 2; k++) ln(g, k * 5, hy + 14, k * 6, hy + 32);
  g.fillStyle = shade(sk, -40); rr(g, -14, hy - 9, 28, 5, 2); g.fill();
  g.save(); g.shadowColor = angry ? '#ff3a2a' : L.eye; g.shadowBlur = 10; g.fillStyle = angry ? '#ff4a3a' : L.eye; ell(g, -7, hy - 3, 4, 2.6); ell(g, 7, hy - 3, 4, 2.6); g.restore();
  g.fillStyle = shade(sk, -25); ell(g, 0, hy + 3, 3.5, 4);
  // Krone / Kopfschmuck
  if (L.deco === 'ice') for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * 7 - 4, hy - 15); g.lineTo(k * 7, hy - 30 + Math.abs(k) * 4); g.lineTo(k * 7 + 4, hy - 15); g.closePath(); g.lineWidth = 1.2; fs(g, F('#e8f8ff'), '#3a6a8a'); }
  if (L.deco === 'rock') { g.beginPath(); g.arc(0, hy - 4, 19.5, Math.PI * 1.05, Math.PI * 1.95); g.lineWidth = 6; g.strokeStyle = OL; g.stroke(); g.lineWidth = 3.5; g.strokeStyle = '#7a6a58'; g.stroke();
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 15, hy - 12); g.quadraticCurveTo(s * 30, hy - 18, s * 28, hy - 34); g.quadraticCurveTo(s * 22, hy - 22, s * 11, hy - 17); g.closePath(); g.lineWidth = 1.6; fs(g, F('#e8dcc0'), OL); } }
  if (L.deco === 'fire') { g.save(); g.globalCompositeOperation = 'lighter';
    for (let k = -3; k <= 3; k++) { const hh = 14 + Math.sin(t * 10 + k * 1.7) * 5 + (3 - Math.abs(k)) * 3; g.fillStyle = 'rgba(255,110,20,.55)'; g.beginPath(); g.moveTo(k * 6 - 5, hy - 12); g.quadraticCurveTo(k * 6, hy - 12 - hh * 1.3, k * 6 + 5, hy - 12); g.fill();
      g.fillStyle = 'rgba(255,230,120,.6)'; g.beginPath(); g.moveTo(k * 6 - 2.5, hy - 12); g.quadraticCurveTo(k * 6, hy - 12 - hh * 0.7, k * 6 + 2.5, hy - 12); g.fill(); }
    g.restore(); }
}
function drawSmith(L, F, angry, t) {
  const g = ctx;
  // großer Runenhammer hinter dem Zwerg
  g.save(); g.translate(28, -6); g.rotate(-0.6 + (angry ? Math.sin(t * 20) * 0.1 : 0)); g.scale(2.2, 2.2); drawWeaponShape(g, 'hammer', F('#8a7a70'), '#ffcf6b'); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,190,80,${0.3 + Math.sin(t * 6) * 0.15})`; circ(g, 44, -40, 18); g.restore();
  const o = Object.assign({}, OUTFIT.jarl || OUTFITS[0], { beard: '#e8e0d0', beard2: '#b8ab90', cape: '#6a1a12', body: '#6a2a1a', body2: '#3a140c', glow: '#ffb040' });
  drawDwarf(g, 0, 4, 1, 2.6, o, { t, moving: false });
  g.save(); g.shadowColor = '#ffb040'; g.shadowBlur = 10; g.strokeStyle = angry ? '#ff5a3a' : '#ffd070'; g.lineWidth = 2.5;
  drawRune(g, 2, -14, 14, 1.3); drawRune(g, 3, 14, 16, 1.3); g.restore();
}
function drawWyrm(e, F, angry, t) {
  const g = ctx, tr = e.trail, base = '#5a7a34', dk = '#2e4418';
  const segs = []; for (let i = 1; i <= 8; i++) { const q = tr[Math.min(tr.length - 1, i * 6)] || { x: e.x, y: e.y + i * 12 }; segs.push({ x: q.x - e.x, y: q.y - e.y + (tr.length < 10 ? i * 12 : 0), r: 30 - i * 2.6 }); }
  for (let i = segs.length - 1; i >= 0; i--) {
    const s = segs[i];
    g.beginPath(); g.arc(s.x, s.y, s.r, 0, TAU); g.lineWidth = 2; fs(g, F(i % 2 ? base : shade(base, 12)), OL);
    g.fillStyle = 'rgba(0,0,0,.2)'; ell(g, s.x, s.y + s.r * 0.35, s.r * 0.8, s.r * 0.35);
    g.fillStyle = '#c8b46a'; g.beginPath(); g.moveTo(s.x - 4, s.y - s.r + 2); g.lineTo(s.x, s.y - s.r - 9); g.lineTo(s.x + 4, s.y - s.r + 2); g.closePath(); g.fill(); g.strokeStyle = OL; g.lineWidth = 1; g.stroke();
  }
  const a = angTo(e, p), dir = Math.cos(a) >= 0 ? 1 : -1;
  g.save(); g.scale(dir, 1);
  g.beginPath(); g.ellipse(0, 0, 34, 28, 0, 0, TAU); g.lineWidth = 2.2; const hg = g.createRadialGradient(-6, -10, 4, 0, 0, 36); hg.addColorStop(0, shade(base, 30)); hg.addColorStop(1, dk); fs(g, F(hg), OL);
  // Wurzel-Hörner
  for (const s of [-1, 1]) { g.lineWidth = 7; g.strokeStyle = OL; g.beginPath(); g.moveTo(-6, s * -14); g.quadraticCurveTo(-28, s * -40, -10, s * -50); g.stroke(); g.lineWidth = 4; g.strokeStyle = F('#7a5a34'); g.stroke(); }
  // Schnauze & Maul
  const open = angry ? 0.5 : 0.18 + Math.sin(t * 3) * 0.06;
  g.beginPath(); g.moveTo(18, -14); g.quadraticCurveTo(48, -12, 52, -2); g.lineTo(20, 2); g.closePath(); g.lineWidth = 2; fs(g, F(shade(base, 8)), OL);
  g.save(); g.translate(20, 4); g.rotate(open); g.beginPath(); g.moveTo(0, 0); g.lineTo(30, 0); g.quadraticCurveTo(28, 10, 0, 10); g.closePath(); fs(g, F(dk), OL); g.restore();
  g.fillStyle = '#fff6d8'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(26 + k * 6, -1); g.lineTo(28 + k * 6, 5); g.lineTo(30 + k * 6, -1); g.fill(); }
  g.fillStyle = '#7a1a0a'; ell(g, 30, 6, 8, 3 * open * 4);
  g.save(); g.shadowColor = angry ? '#ff3a2a' : '#e8ff6a'; g.shadowBlur = 10; g.fillStyle = angry ? '#ff4a2a' : '#e8ff6a'; ell(g, 14, -12, 5, 3.5); g.fillStyle = '#111'; ell(g, 15, -12, 1.4, 3); g.restore();
  g.strokeStyle = '#a8e06a'; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-10 - k * 7, 16); g.quadraticCurveTo(-14 - k * 7, 26 + Math.sin(t * 4 + k) * 3, -8 - k * 7, 34); g.stroke(); }
  g.restore();
}
function drawQueen(F, angry, t) {
  const g = ctx, fl = Math.sin(t * 2.4) * 4;
  g.fillStyle = 'rgba(0,0,0,.35)'; ell(g, 0, 44, 30, 9);
  g.save(); g.translate(0, -6 + fl);
  // Robe
  g.beginPath(); g.moveTo(-16, -22); g.quadraticCurveTo(-38, 10, -36, 44);
  for (let k = 0; k <= 8; k++) g.lineTo(-36 + k * 9, 44 + (k % 2 ? -8 : 0) + Math.sin(t * 5 + k) * 3);
  g.quadraticCurveTo(38, 10, 16, -22); g.closePath(); g.lineWidth = 2.2;
  const rg = g.createLinearGradient(0, -20, 0, 48); rg.addColorStop(0, '#3a2e4a'); rg.addColorStop(1, '#120e1a'); fs(g, F(rg), OL);
  g.strokeStyle = '#6affc0'; g.globalAlpha *= 0.6; g.lineWidth = 1.5; for (let k = -1; k <= 1; k++) ln(g, k * 10, -6, k * 16, 38); g.globalAlpha /= 0.6;
  // Arme mit Seelenkugeln
  for (const s of [-1, 1]) {
    g.lineWidth = 6; g.strokeStyle = OL; g.beginPath(); g.moveTo(s * 14, -14); g.quadraticCurveTo(s * 36, -4, s * 38, 12); g.stroke(); g.lineWidth = 3.5; g.strokeStyle = F('#3a2e4a'); g.stroke();
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(110,255,190,${0.45 + Math.sin(t * 6 + s) * 0.2})`; circ(g, s * 40, 16, 10); g.restore(); g.fillStyle = '#e0fff0'; circ(g, s * 40, 16, 4);
  }
  // Haar
  g.beginPath(); g.moveTo(-18, -34); g.quadraticCurveTo(-30, -10, -22, 8); g.lineTo(22, 8); g.quadraticCurveTo(30, -10, 18, -34); g.closePath(); fs(g, F('#1a1420'), OL);
  // Gesicht: halb lebendig, halb Knochen
  g.save(); g.beginPath(); g.arc(0, -30, 15, 0, TAU); g.clip();
  g.fillStyle = F('#e8d8d0'); g.fillRect(-16, -46, 16, 32); g.fillStyle = F('#c8ccd8'); g.fillRect(0, -46, 16, 32);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-0.6, -46, 1.2, 32); g.restore();
  g.beginPath(); g.arc(0, -30, 15, 0, TAU); g.lineWidth = 2; g.strokeStyle = OL; g.stroke();
  g.fillStyle = '#1a1420'; ell(g, 6, -31, 4.5, 5); g.fillStyle = '#2a1a1a'; ell(g, -6, -31, 3, 2.2);
  g.save(); g.shadowColor = '#6affc0'; g.shadowBlur = 10; g.fillStyle = angry ? '#ff5a4a' : '#6affc0'; circ(g, 6, -31, 2); circ(g, -6, -31, 1.4); g.restore();
  g.strokeStyle = OL; g.lineWidth = 1; for (let k = 2; k <= 10; k += 3) ln(g, k, -22, k, -19); ln(g, 1, -21, 11, -21);
  g.strokeStyle = '#7a3a3a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-9, -21); g.quadraticCurveTo(-5, -19, -1, -21); g.stroke();
  // Knochenkrone
  for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(k * 5 - 2.5, -43); g.lineTo(k * 5, -56 + Math.abs(k) * 2.5); g.lineTo(k * 5 + 2.5, -43); g.closePath(); g.lineWidth = 1.2; fs(g, F('#efe6d0'), OL); }
  g.save(); g.shadowColor = '#6affc0'; g.shadowBlur = 8; g.fillStyle = '#6affc0'; circ(g, 0, -47, 2.5); g.restore();
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 5; k++) { const aa = t * 1.5 + k * TAU / 5; g.fillStyle = 'rgba(110,255,190,.35)'; ell(g, Math.cos(aa) * 50, Math.sin(aa) * 26 + 6, 5, 8); } g.restore();
}
function drawTrickster(F, angry, t) {
  const g = ctx, fl = Math.sin(t * 2.2) * 3;
  g.fillStyle = 'rgba(0,0,0,.35)'; ell(g, 0, 40, 28, 8);
  g.save(); g.translate(0, fl);
  // flatternder Umhang
  g.beginPath(); g.moveTo(-14, -26); g.quadraticCurveTo(-46, 0, -40 + Math.sin(t * 4) * 4, 40); g.quadraticCurveTo(0, 30, 40 + Math.sin(t * 4 + 1) * 4, 40); g.quadraticCurveTo(46, 0, 14, -26); g.closePath(); g.lineWidth = 2.2;
  const cg = g.createLinearGradient(0, -26, 0, 40); cg.addColorStop(0, '#2a6a4a'); cg.addColorStop(1, '#2a1a3a'); fs(g, F(cg), OL);
  g.strokeStyle = '#c9a24a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-40 + Math.sin(t * 4) * 4, 40); g.quadraticCurveTo(0, 30, 40 + Math.sin(t * 4 + 1) * 4, 40); g.stroke();
  // Körper
  g.beginPath(); g.moveTo(-15, -22); g.lineTo(15, -22); g.lineTo(12, 26); g.lineTo(-12, 26); g.closePath(); fs(g, F('#1e3a2e'), OL);
  g.strokeStyle = '#c9a24a'; g.lineWidth = 1.6; ln(g, 0, -20, 0, 24); rr(g, -13, 6, 26, 5, 2); fs(g, '#c9a24a', OL);
  // Schlange um die Schultern
  g.lineWidth = 8; g.strokeStyle = OL; g.beginPath(); g.moveTo(-26, 6); g.bezierCurveTo(-30, -24, 30, -24, 24, -4); g.stroke();
  g.lineWidth = 5; g.strokeStyle = F('#5ab84a'); g.stroke();
  g.strokeStyle = '#2a6a1a'; g.lineWidth = 1.2; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(-26, 6); g.bezierCurveTo(-30, -24, 30, -24, 24, -4); g.stroke(); g.setLineDash([]);
  g.beginPath(); g.ellipse(25, -2, 6, 4.5, 0.6, 0, TAU); g.lineWidth = 1.5; fs(g, F('#5ab84a'), OL); g.fillStyle = '#ffe14a'; circ(g, 26, -4, 1.3);
  g.strokeStyle = '#ff4a4a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(29, 0); g.lineTo(33, 3 + Math.sin(t * 12) * 2); g.stroke();
  // Dolche
  for (const s of [-1, 1]) { g.save(); g.translate(s * 30, 14); g.rotate(s * (0.4 + Math.sin(t * 3) * 0.15)); g.scale(s, 1); drawWeaponShape(g, 'dagger', F('#d8f0d8'), '#7aff9a'); g.restore(); }
  // Kapuze mit Maske
  g.beginPath(); g.moveTo(-17, -20); g.quadraticCurveTo(-22, -50, 0, -58); g.quadraticCurveTo(22, -50, 17, -20); g.closePath(); g.lineWidth = 2; fs(g, F('#24543c'), OL);
  g.beginPath(); g.moveTo(-12, -42); g.quadraticCurveTo(0, -48, 12, -42); g.quadraticCurveTo(13, -28, 0, -20); g.quadraticCurveTo(-13, -28, -12, -42); g.closePath(); fs(g, F('#f4efe2'), OL);
  // Fuchsohren an der Maske
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 7, -45); g.lineTo(s * 13, -54); g.lineTo(s * 13, -41); g.closePath(); g.lineWidth = 1.3; fs(g, F('#f4efe2'), OL); }
  g.save(); g.shadowColor = angry ? '#ff4a3a' : '#7aff9a'; g.shadowBlur = 10; g.fillStyle = angry ? '#ff4a3a' : '#7aff9a';
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 2.5, -35); g.lineTo(s * 9, -38); g.lineTo(s * 8, -34); g.closePath(); g.fill(); } g.restore();
  g.strokeStyle = '#2a1a12'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-6, -27); g.quadraticCurveTo(0, -23, 7, -28); g.stroke();
  g.strokeStyle = '#c9a24a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-10, -42); g.lineTo(-5, -39); g.moveTo(10, -42); g.lineTo(5, -39); g.stroke();
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 4; k++) { const aa = -t * 2 + k * TAU / 4; g.fillStyle = 'rgba(120,255,150,.45)'; g.beginPath(); const x = Math.cos(aa) * 46, y = Math.sin(aa) * 22 - 4; g.moveTo(x - 4, y + 6); g.quadraticCurveTo(x, y - 12, x + 4, y + 6); g.fill(); } g.restore();
}
function drawGuardian(F, angry, t) {
  const g = ctx;
  // Regenbogen-Halo (Brücke)
  g.save(); g.globalAlpha *= 0.8; RAINBOW.forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 3.2; g.beginPath(); g.arc(0, -18, 50 - i * 3.2, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); }); g.restore();
  // Umhang
  g.beginPath(); g.moveTo(-18, -24); g.quadraticCurveTo(-40, 6, -32, 40); g.lineTo(32, 40); g.quadraticCurveTo(40, 6, 18, -24); g.closePath(); g.lineWidth = 2.2; fs(g, F('#f0ece4'), OL);
  g.strokeStyle = '#c9a24a'; g.lineWidth = 2; ln(g, -32, 38, 32, 38);
  // Rüstung
  const ag = g.createLinearGradient(0, -26, 0, 30); ag.addColorStop(0, '#f4f6fa'); ag.addColorStop(1, '#8a96a8');
  g.beginPath(); g.moveTo(-20, -24); g.lineTo(20, -24); g.lineTo(16, 28); g.lineTo(-16, 28); g.closePath(); fs(g, F(ag), OL);
  g.strokeStyle = '#d8a83a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-14, -16); g.lineTo(0, -4); g.lineTo(14, -16); g.stroke(); rr(g, -17, 8, 34, 6, 2); fs(g, '#d8a83a', OL);
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 22, -20, 12, 8, s * 0.3, 0, TAU); fs(g, F('#e0e6ee'), OL); g.strokeStyle = '#d8a83a'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(s * 22, -20, 8, 4.5, s * 0.3, 0, TAU); g.stroke(); }
  // Schwert
  g.save(); g.translate(-32, 18); g.rotate(-0.25); g.scale(1.6, 1.6); drawWeaponShape(g, 'spear', F('#f4f6fa'), '#ffe95a'); g.restore();
  // Gjallarhorn
  g.save(); g.translate(28, 6); g.rotate(0.3 + (angry ? -0.6 : 0));
  g.beginPath(); g.moveTo(-6, -4); g.quadraticCurveTo(12, -16, 24, -30); g.lineTo(32, -22); g.quadraticCurveTo(14, -2, -2, 4); g.closePath(); g.lineWidth = 2; fs(g, F('#efe2bf'), OL);
  g.strokeStyle = '#d8a83a'; g.lineWidth = 2.4; ln(g, 4, -6, 8, 0); ln(g, 14, -14, 19, -8); g.beginPath(); g.ellipse(28, -26, 6, 3, 0.8, 0, TAU); g.lineWidth = 1.6; fs(g, '#d8a83a', OL); g.restore();
  // Kopf mit Helm
  g.beginPath(); g.arc(0, -36, 13, 0, TAU); g.lineWidth = 2; fs(g, F('#c89a7a'), OL);
  g.beginPath(); g.arc(0, -38, 14, Math.PI, 0); g.lineTo(14, -32); g.lineTo(-14, -32); g.closePath(); fs(g, F('#f4f6fa'), OL);
  rr(g, -2, -40, 4, 12, 1.5); fs(g, '#d8a83a', OL);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 12, -42); g.quadraticCurveTo(s * 26, -50, s * 24, -62); g.quadraticCurveTo(s * 18, -52, s * 10, -48); g.closePath(); g.lineWidth = 1.4; fs(g, F('#ffffff'), OL); }
  g.save(); g.shadowColor = angry ? '#ff5a3a' : '#ffffff'; g.shadowBlur = 10; g.fillStyle = angry ? '#ff7a4a' : '#ffffff'; ell(g, -5, -33, 3, 2); ell(g, 5, -33, 3, 2); g.restore();
  g.fillStyle = '#ffd34d'; g.fillRect(-3.5, -27, 7, 2);
}
function e_ang(angry) { const e = curE; if (!e) return 1; const a = angry ? e.ang : angTo(e, p); return Math.cos(a) >= 0 ? 1 : -1; }
function drawFenrir(F, angry, t) {
  const g = ctx, dir = e_ang(angry);
  g.save(); g.scale(dir, 1); g.lineJoin = 'round'; g.lineCap = 'round';
  const lg = Math.sin(t * (angry ? 26 : 9)) * 6, fur = '#3a3440', dk = '#16121a', mid = '#4c4454', lt = '#6e6478', tw = Math.sin(t * 5) * 4;
  // hintere Beine
  for (const [lw, c] of [[10, OL], [7, F('#221c26')]]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath();
    g.moveTo(-22, 6); g.lineTo(-30 - lg * 0.2, 20); g.lineTo(-22 - lg * 0.6, 34); g.moveTo(18, 8); g.lineTo(18 + lg * 0.5, 34); g.stroke(); }
  // Rute: buschig, glühende Spitze
  g.lineWidth = 2; g.beginPath(); g.moveTo(-34, -8);
  const tp = [[-48, -22], [-58, -20], [-64, -26], [-70, -16], [-78, -14], [-72, -6], [-78, 2], [-66, 2], [-60, 8], [-50, 6]];
  for (const [x, y] of tp) g.lineTo(x, y + tw * (-x - 34) / 44);
  g.quadraticCurveTo(-42, 8, -34, 6); g.closePath(); fs(g, F(mid), OL);
  g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ff4a2a'), -90, -28 + tw, 34, 34); g.restore();
  // Körper: Widerrist hoch, Hüfte tief
  const bg = g.createLinearGradient(0, -32, 0, 24); bg.addColorStop(0, dk); bg.addColorStop(0.45, fur); bg.addColorStop(1, lt);
  g.beginPath(); g.moveTo(-40, 0); g.quadraticCurveTo(-30, -20, -6, -24); g.quadraticCurveTo(18, -28, 28, -12); g.lineTo(30, 10);
  for (let k = 0; k < 6; k++) { g.lineTo(24 - k * 9, 16 + (k % 2) * 5); }
  g.lineTo(-32, 14); g.quadraticCurveTo(-44, 10, -40, 0); g.closePath(); g.lineWidth = 2.2; fs(g, F(bg), OL);
  // Narben-Fell + Glutrisse
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.2; for (let x = -32; x <= 12; x += 7) ln(g, x, -17, x - 5, -8);
  g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,${angry ? 120 : 80},40,${0.45 + Math.sin(t * 6) * 0.2})`; g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(-20, -4); g.lineTo(-12, 2); g.lineTo(-4, -2); g.moveTo(-28, 6); g.lineTo(-22, 10); g.stroke(); g.restore();
  // Rückenkamm
  g.beginPath(); g.moveTo(-26, -16);
  for (let k = 0; k < 9; k++) { const x = -24 + k * 5.6; g.lineTo(x + 1.5, -30 - (k > 2 && k < 7 ? 6 : 2) - Math.sin(t * 8 + k) * 1.2); g.lineTo(x + 4.6, -21); }
  g.lineTo(26, -14); g.closePath(); g.lineWidth = 1.8; fs(g, F(dk), OL);
  // vordere Beine + Krallen
  for (const [lw, c] of [[11, OL], [7.5, F(fur)]]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath();
    g.moveTo(-28, 8); g.lineTo(-36 + lg * 0.2, 22); g.lineTo(-28 + lg * 0.6, 35); g.moveTo(24, 10); g.lineTo(24 - lg * 0.5, 35); g.stroke(); }
  g.fillStyle = '#e8e0d0'; for (const bx of [-28 + lg * 0.6, 24 - lg * 0.5]) for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(bx + 1 + k * 2.6, 34); g.lineTo(bx + 3 + k * 2.6, 39); g.lineTo(bx + 3.4 + k * 2.6, 34); g.fill(); }
  // zerrissene Kette am Vorderlauf (Gleipnir)
  g.fillStyle = F('#7a828a'); g.strokeStyle = OL; g.lineWidth = 1.4; g.beginPath(); g.rect(19 - lg * 0.4, 24, 11, 5); g.fill(); g.stroke();
  g.strokeStyle = '#9aa2aa'; g.lineWidth = 2.2; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(16 - k * 8 - lg * 0.3, 30 + k * 2 + Math.sin(t * 4 + k) * 1.5, 4.5, 2.8, k * 0.7, 0, TAU); g.stroke(); }
  // Mähne / Halskrause
  g.beginPath(); for (let k = 0; k <= 16; k++) { const a = -2.5 + k * 0.23, rr = (k % 2 ? 22 : 33) + Math.sin(t * 6 + k) * 1.5; g.lineTo(26 + Math.cos(a) * rr * 0.85, -8 + Math.sin(a) * rr); } g.closePath();
  g.lineWidth = 2; fs(g, F(fur), OL);
  g.beginPath(); for (let k = 0; k <= 10; k++) { const a = -0.7 + k * 0.2, rr = k % 2 ? 12 : 20; g.lineTo(28 + Math.cos(a) * rr, -2 + Math.sin(a) * rr); } g.closePath(); g.fillStyle = F(lt); g.fill();
  // Ohren
  for (const [ex, c] of [[22, mid], [30, fur]]) { g.beginPath(); g.moveTo(ex, -22); g.lineTo(ex + 2, -46); g.lineTo(ex + 11, -24); g.closePath(); fs(g, F(c), OL);
    g.fillStyle = F('#5a1a1a'); g.beginPath(); g.moveTo(ex + 3, -24); g.lineTo(ex + 3.4, -40); g.lineTo(ex + 8, -25); g.fill(); }
  // Schädel
  g.beginPath(); g.ellipse(34, -14, 16, 13, -0.1, 0, TAU); g.lineWidth = 2; fs(g, F(fur), OL);
  // Unterkiefer
  const open = angry ? 0.55 : 0.16;
  g.save(); g.translate(42, -6); g.rotate(open);
  g.fillStyle = '#4a0808'; g.beginPath(); g.moveTo(0, -6); g.lineTo(26, -7); g.lineTo(24, 1); g.lineTo(0, 3); g.fill();
  if (angry) { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ff6a2a'), 2, -14, 26, 20); g.restore(); }
  g.beginPath(); g.moveTo(-2, 0); g.lineTo(25, -1); g.lineTo(23, 4); g.lineTo(0, 7); g.closePath(); fs(g, F(dk), OL);
  g.fillStyle = '#fff'; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(4 + k * 4.2, -0.5); g.lineTo(5.2 + k * 4.2, -4.5 - (k === 0 ? 2 : 0)); g.lineTo(6.6 + k * 4.2, -0.5); g.fill(); }
  g.restore();
  // Oberkiefer / Schnauze
  g.beginPath(); g.moveTo(40, -22); g.lineTo(62, -16); g.quadraticCurveTo(68, -13, 65, -8); g.lineTo(42, -5); g.closePath(); g.lineWidth = 2; fs(g, F(mid), OL);
  g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(44, -19); g.lineTo(54, -16); g.moveTo(46, -16.5); g.lineTo(52, -15); g.stroke();
  g.fillStyle = '#fff'; g.strokeStyle = OL; g.lineWidth = 0.8;
  for (let k = 0; k < 5; k++) { const big = k === 0 || k === 3; g.beginPath(); g.moveTo(45 + k * 4.2, -6); g.lineTo(46.4 + k * 4.2, -6 + (big ? 8 : 4.5)); g.lineTo(48 + k * 4.2, -6); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = '#0a0a0a'; ell(g, 64, -13, 3, 2.3);
  // Brauen + glühende Augen
  g.strokeStyle = OL; g.lineWidth = 3; g.beginPath(); g.moveTo(31, -24); g.lineTo(45, -18); g.stroke();
  g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ff2a1a'), 26, -32, 30, 26); g.restore();
  g.fillStyle = '#ff3a2a'; g.beginPath(); g.moveTo(33, -17); g.quadraticCurveTo(38, -22, 44, -18); g.quadraticCurveTo(38, -15, 33, -17); g.fill();
  g.fillStyle = '#ffe0a0'; circ(g, 39.5, -18.2, 1.2);
  if (angry) { g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(255,${80 + k * 30},30,.35)`; ell(g, 68 + k * 7, -2 + Math.sin(t * 20 + k) * 2, 7 - k, 4.5 - k * 0.6); } g.restore(); }
  g.restore();
}
let curE = null;

/* ---------------- Schönere Schleime ---------------- */
function drawSlime(e, r, fl) {
  const g = ctx, col = CH.slime, hop = e.state === 'hop', t = time * 6 + e.seed;
  const sq = hop ? -0.12 : Math.sin(t) * 0.05;
  const rx = r * (1.08 - sq), ry = r * (0.92 + sq);
  // Schatten-Pfütze
  g.fillStyle = `rgba(${hexRgb(col)},.25)`; ell(g, 0, ry * 0.75, rx * 1.1, ry * 0.32);
  // Körper
  const body = () => { g.beginPath(); g.moveTo(-rx, ry * 0.55);
    g.bezierCurveTo(-rx * 1.08, -ry * 0.55, -rx * 0.45, -ry * 1.12, 0, -ry * 1.08);
    g.bezierCurveTo(rx * 0.45, -ry * 1.12, rx * 1.08, -ry * 0.55, rx, ry * 0.55);
    g.quadraticCurveTo(rx * 0.6, ry * 0.85 + Math.sin(t * 0.7) * 1.5, rx * 0.25, ry * 0.7);
    g.quadraticCurveTo(0, ry * 0.95, -rx * 0.3, ry * 0.72);
    g.quadraticCurveTo(-rx * 0.65, ry * 0.88, -rx, ry * 0.55); g.closePath(); };
  const gr = g.createRadialGradient(-rx * 0.3, -ry * 0.45, 1, 0, 0, rx * 1.25);
  gr.addColorStop(0, shade(col, 70)); gr.addColorStop(0.45, col); gr.addColorStop(1, shade(col, -55));
  body(); g.globalAlpha *= 0.9; g.lineWidth = 1.8; fs(g, fl ? '#fff' : gr, OL); g.globalAlpha /= 0.9;
  // Kern & Bläschen im Inneren
  g.save(); body(); g.clip();
  g.fillStyle = 'rgba(0,0,0,.16)';
  ell(g, rx * 0.15, ry * 0.3, rx * 0.35, ry * 0.25);
  g.fillStyle = 'rgba(255,255,255,.35)';
  for (let k = 0; k < 4; k++) { const bx = Math.sin(e.seed * 3 + k * 2.1) * rx * 0.55, by = ry * 0.5 - ((time * 12 + k * 9 + e.seed * 5) % (ry * 1.4)); circ(g, bx, by, r * (0.05 + (k % 2) * 0.03)); }
  g.fillStyle = 'rgba(0,0,0,.12)'; ell(g, 0, ry * 0.75, rx, ry * 0.3);
  g.restore();
  // Glanzlichter
  g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-rx * 0.42, -ry * 0.55, rx * 0.22, ry * 0.12, -0.6, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,.9)'; circ(g, -rx * 0.18, -ry * 0.78, r * 0.06);
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = r * 0.08; g.beginPath(); g.arc(0, 0, rx * 0.8, Math.PI * 0.15, Math.PI * 0.45); g.stroke();
  // Augen
  const ex = rx * 0.32, ey = -ry * 0.12, er = r * 0.2, look = Math.atan2(p.y - e.y, p.x - e.x);
  for (const s of [-1, 1]) {
    g.beginPath(); g.ellipse(s * ex, ey, er, er * 1.2, 0, 0, TAU); g.lineWidth = 1.2; fs(g, '#fff', OL);
    g.fillStyle = '#1a1420'; circ(g, s * ex + Math.cos(look) * er * 0.35, ey + Math.sin(look) * er * 0.35 + er * 0.1, er * 0.62);
    g.fillStyle = '#fff'; circ(g, s * ex + Math.cos(look) * er * 0.35 - er * 0.25, ey + Math.sin(look) * er * 0.35 - er * 0.2, er * 0.24);
  }
  g.fillStyle = 'rgba(255,120,140,.45)'; ell(g, -ex - er * 0.6, ey + er * 1.3, er * 0.5, er * 0.28); ell(g, ex + er * 0.6, ey + er * 1.3, er * 0.5, er * 0.28);
  g.strokeStyle = '#1a1420'; g.lineWidth = 1.3;
  if (hop) { g.fillStyle = '#5a1a2a'; ell(g, 0, ey + er * 1.6, er * 0.42, er * 0.36); }
  else { g.beginPath(); g.arc(0, ey + er * 1.1, er * 0.45, 0.2, Math.PI - 0.2); g.stroke(); }
  if (e.type === 'slime' && !e.elite) { g.fillStyle = 'rgba(255,255,255,.18)'; ell(g, rx * 0.5, ry * 0.25, r * 0.08, r * 0.08); }
}
