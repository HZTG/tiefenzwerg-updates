/* ===== Tiefenzwerg v2.3 – eigene Endbosse für Kapitel 13–16 (eigene Figuren + eigene Angriffe) ===== */

LORDS[13] = { look: 'bloom', root: true, pats: ['pollen', 'vines', 'bloom', 'teleport', 'pollen', 'summon'], hz: '255,214,90', champ: ['valkyrie', 'Wanen-Schildmaid Eydis'] };
LORDS[14] = { look: 'sun', pats: ['sunburst', 'lightorbs', 'starfall', 'teleport', 'sunburst', 'spiral'], hz: '255,246,190', rainbow: false, champ: ['crystal', 'Lichtwächter Glóri'] };
LORDS[15] = { look: 'shadowsmith', pats: ['sparks', 'anvil', 'chains', 'summon', 'sparks', 'slam'], hz: '190,120,255', champ: ['troll', 'Rußtroll Kolbrand'] };
LORDS[16] = { look: 'primal', pats: ['duality', 'icefire', 'void', 'beam', 'duality', 'charge'], hz: '160,200,255', champ: ['salamander', 'Glutfunke aus Muspel'] };

/* ---------- eigene Angriffe ---------- */
function eb(x, y, a, spd, r, kind, dmg, life = 6) { const b = { x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r, kind, dmg, life }; ebullets.push(b); return b; }
const _b2_lordStart = lordStart;
lordStart = function (e, pat, rage) {
  const L = e.L, rgb = L.hz, a = angTo(e, p);
  const cast = (t, st, fn) => { e.state = 'cast'; e.t = t; e.st = st; e.onTick = fn; };
  const say = (t, c) => addText(e.x, e.y - e.r - 34, t, c || '#fff2b0', true);
  switch (pat) {
    /* Vanagor – Blütenhydra */
    case 'pollen': { let w = 0; cast(2.2, 0.2, () => { // Blütenblätter-Spirale aus 5 Blüten
      for (let k = 0; k < 5; k++) { const base = k * TAU / 5 + w * 0.22; for (const o of [-0.12, 0.12]) eb(e.x, e.y - 20, base + o, 120 + w * 6, 8, 'thorn', e.dmg * 0.7, 7); }
      w++; e.st = rage ? 0.3 : 0.4; }); say('Blütenstaub!', '#ffe08a'); break; }
    case 'vines': cast(1.6, 0.05, () => { // drei Rankenpeitschen, folgen den Köpfen
      const n = rage ? 4 : 3; for (let i = 0; i < n; i++) addHz({ type: 'beam', x: e.x, y: e.y, a: a + (i - (n - 1) / 2) * 0.62, w: 30, t: 0.95, dmg: e.dmg * 1.15, rgb: '150,220,80' });
      e.st = 99; }); break;
    case 'bloom': cast(1.2, 0.05, () => { // Knospen um den Spieler, platzen in Dornen
      const n = rage ? 5 : 4;
      for (let i = 0; i < n; i++) { const aa = i * TAU / n + rand(0, 1), d = i === 0 ? 0 : rand(70, 140);
        hazards.push({ type: 'bud', x: clamp(p.x + Math.cos(aa) * d, R.x + 30, R.x + R.w - 30), y: clamp(p.y + Math.sin(aa) * d, R.y + 40, R.y + R.h - 40), t: 1.3 + i * 0.12, t0: 1.3 + i * 0.12, dmg: e.dmg, n: rage ? 10 : 8 }); }
      say('Erblühe!', '#ffe08a'); e.st = 99; }); break;
    /* Sólrun – Lichtalb-Königin */
    case 'sunburst': cast(2.0, 0.05, () => {
      const n = rage ? 8 : 6, off = rand(0, TAU);
      for (let i = 0; i < n; i++) addHz({ type: 'beam', x: e.x, y: e.y, a: off + i * TAU / n, w: 26, t: 0.9, dmg: e.dmg * 1.1, rgb: '255,240,170' });
      for (let i = 0; i < n; i++) addHz({ type: 'beam', x: e.x, y: e.y, a: off + (i + 0.5) * TAU / n, w: 26, t: 1.55, dmg: e.dmg * 1.1, rgb: '255,250,220' });
      say('Sonnenkranz!', '#fff4b0'); e.st = 99; }); break;
    case 'lightorbs': cast(1.6, 0.25, () => { const n = rage ? 4 : 3;
      for (let i = 0; i < n; i++) { const b = eb(e.x, e.y - 30, a + (i - (n - 1) / 2) * 0.7, 110, 12, 'rainbow', e.dmg * 0.9, 6); b.home = 2.2; }
      e.st = 0.7; }); break;
    case 'starfall': cast(1.5, 0.05, () => { // Sternmuster um den Spieler
      addHz({ type: 'circle', x: p.x, y: p.y, r: 46, t: 1.0, dmg: e.dmg, rgb, fall: true });
      for (let i = 0; i < 5; i++) { const aa = -Math.PI / 2 + i * TAU / 5; for (const d of rage ? [85, 160] : [110]) addHz({ type: 'circle', x: clamp(p.x + Math.cos(aa) * d, R.x + 30, R.x + R.w - 30), y: clamp(p.y + Math.sin(aa) * d, R.y + 40, R.y + R.h - 40), r: 40, t: 1.15 + d * 0.002, dmg: e.dmg, rgb, fall: true }); }
      say('Sternenfall!', '#fff4b0'); e.st = 99; }); break;
    /* Dvalin – Schattenschmied */
    case 'sparks': cast(1.6, 0.3, () => { // glühende Barren platzen am Ziel in Funken
      const n = rage ? 3 : 2; for (let i = 0; i < n; i++) { const aa = a + (i - (n - 1) / 2) * 0.45, d = Math.min(320, dist(e, p));
        const b = eb(e.x + 26, e.y - 10, aa, d / 0.9, 13, 'fire', e.dmg, 0.9); b.split = rage ? 12 : 9; b.ingot = true; }
      e.st = 0.8; }); say('Glut!', '#e8b0ff'); break;
    case 'anvil': cast(1.4, 0.05, () => { // Ambosse stürzen herab, auch dorthin, wo du hinläufst
      const vx = (p.vx || 0), vy = (p.vy || 0), n = rage ? 5 : 3;
      for (let i = 0; i < n; i++) { const k = i * 0.35; hazards.push({ type: 'anvil', x: clamp(p.x + vx * k + rand(-30, 30) * (i ? 1 : 0), R.x + 34, R.x + R.w - 34), y: clamp(p.y + vy * k + rand(-30, 30) * (i ? 1 : 0), R.y + 44, R.y + R.h - 40), r: 46, t: 1.0 + i * 0.28, t0: 1.0 + i * 0.28, dmg: e.dmg * 1.25 }); }
      say('Amboss!', '#e8b0ff'); e.st = 99; }); break;
    case 'chains': { const off = (e.chainOff = (e.chainOff || 0) + 0.4); cast(1.8, 0.05, () => { // Schattenketten-Kreuz
      for (let i = 0; i < 4; i++) addHz({ type: 'beam', x: e.x, y: e.y, a: off + i * Math.PI / 2, w: 34, t: 1.0, dmg: e.dmg * 1.2, rgb: '170,90,255' });
      if (rage) for (let i = 0; i < 4; i++) addHz({ type: 'beam', x: e.x, y: e.y, a: off + Math.PI / 4 + i * Math.PI / 2, w: 30, t: 1.6, dmg: e.dmg * 1.2, rgb: '170,90,255' });
      e.st = 99; }); break; }
    /* Aurgelmir – Urriese */
    case 'duality': { const side = (e.side = !e.side); cast(1.8, 0.05, () => { // Eis links / Glut rechts, dann umgekehrt
      for (let yy = R.y + 70; yy < R.y + R.h - 30; yy += 92) for (let xx = R.x + 50; xx < R.x + R.w - 30; xx += 92) {
        const left = xx < R.x + R.w / 2; if (left !== side) continue;
        addHz({ type: 'circle', x: xx + rand(-8, 8), y: yy + rand(-8, 8), r: 44, t: 1.1 + rand(0, 0.25), dmg: e.dmg, rgb: left ? '150,220,255' : '255,130,50', spike: left });
      }
      say(side ? 'Reif!' : 'Glut!', side ? '#bfe8ff' : '#ffb070'); e.st = 99; }); break; }
    case 'icefire': e.sa = rand(0, TAU); cast(rage ? 3 : 2.4, 0, () => { e.sa += 0.27;
      eb(e.x, e.y, e.sa, 170, 9, 'ice', e.dmg * 0.7, 7); eb(e.x, e.y, -e.sa + Math.PI, 170, 9, 'fire', e.dmg * 0.7, 7);
      if (rage) { eb(e.x, e.y, e.sa + Math.PI, 170, 9, 'ice', e.dmg * 0.7, 7); eb(e.x, e.y, -e.sa, 170, 9, 'fire', e.dmg * 0.7, 7); }
      e.st = 0.1; }); break;
    case 'void': cast(2.8, 0.05, () => { // Urkluft: Sog zur Mitte
      hazards.push({ type: 'pull', x: W / 2, y: R.y + R.h * 0.42, t: 2.6, t0: 2.6, r: 60, dmg: e.dmg * 0.6, tick: 0, src: e, rage });
      say('Ginnungagap!', '#a8c8ff'); sfx('alarm'); e.st = 99; }); break;
    default: return _b2_lordStart(e, pat, rage);
  }
};
/* verwurzelter Boss läuft nicht */
const _b2_AIlord = AI.lord;
AI.lord = function (e, dt, sm) {
  if (e.L && e.L.root && (e.state === 'walk' || e.state === 'idle')) {
    if (e.state === 'idle') { e.state = 'walk'; e.t = 1.6; e.cycle = 0; return; }
    e.t -= dt; if (e.t <= 0) lordStart(e, e.L.pats[e.cycle++ % e.L.pats.length], e.hp < e.maxHp * 0.5); return;
  }
  _b2_AIlord(e, dt, sm);
};
/* eigene Gefahrenzonen */
const _b2_updHz = updateHazards;
updateHazards = function (dt) {
  for (let i = hazards.length - 1; i >= 0; i--) {
    const h = hazards[i];
    if (h.type === 'bud') {
      h.t -= dt; if (h.t > 0) continue;
      for (let k = 0; k < h.n; k++) eb(h.x, h.y, k * TAU / h.n + 0.2, 160, 8, 'thorn', h.dmg * 0.7, 4);
      if (Math.hypot(h.x - p.x, h.y - p.y) < 34 + p.r * 0.4) hurtPlayer(h.dmg);
      spark(h.x, h.y, '#ffe08a', 12, 200, 3, 0.4); effects.push({ type: 'ring', x: h.x, y: h.y, r: 44, life: 0.3, max: 0.3, col: '255,224,138' });
      hazards.splice(i, 1);
    } else if (h.type === 'anvil') {
      h.t -= dt; if (h.t > 0) continue;
      if (Math.hypot(h.x - p.x, h.y - p.y) < h.r + p.r * 0.4) hurtPlayer(h.dmg);
      for (let k = 0; k < 6; k++) eb(h.x, h.y, k * TAU / 6, 150, 7, 'rune', h.dmg * 0.5, 2.5);
      spark(h.x, h.y, '#c27bff', 16, 220, 4, 0.45); addDecal(h.x, h.y, 26, '#120a18'); shake = Math.max(shake, 8); sfx('boom');
      effects.push({ type: 'ring', x: h.x, y: h.y, r: h.r * 1.3, life: 0.35, max: 0.35, col: '190,120,255' });
      hazards.splice(i, 1);
    } else if (h.type === 'pull') {
      h.t -= dt; const dx = h.x - p.x, dy = h.y - p.y, d = Math.hypot(dx, dy) || 1;
      if (!cheats().god || true) { const f = Math.min(d, 95 * dt); p.x += dx / d * f; p.y += dy / d * f; }
      h.tick -= dt; if (h.tick <= 0) { h.tick = 0.32; const k = h.rage ? 6 : 4, o = rand(0, TAU); for (let j = 0; j < k; j++) eb(h.x, h.y, o + j * TAU / k, 130, 8, j % 2 ? 'ice' : 'fire', h.dmg, 4); }
      if (d < h.r * 0.5 && (h.hurtT = (h.hurtT || 0) - dt) <= 0) { hurtPlayer(h.dmg); h.hurtT = 0.6; }
      if (h.t <= 0) { effects.push({ type: 'ring', x: h.x, y: h.y, r: 160, life: 0.45, max: 0.45, col: '168,200,255' }); hazards.splice(i, 1); }
    }
    if (state !== 'play') return;
  }
  _b2_updHz(dt);
};
const _b2_drawHz = drawHazards;
drawHazards = function () {
  _b2_drawHz();
  for (const h of hazards) {
    const k = h.t0 ? clamp(1 - h.t / h.t0, 0, 1) : 0;
    if (h.type === 'bud') {
      ctx.fillStyle = `rgba(255,214,90,${0.12 + k * 0.15})`; circ(ctx, h.x, h.y, 34);
      ctx.strokeStyle = `rgba(255,224,138,${0.6 + Math.sin(time * 25) * 0.3})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(h.x, h.y, 34, 0, TAU); ctx.stroke();
      const s = 6 + k * 10; ctx.save(); ctx.translate(h.x, h.y);
      for (let i = 0; i < 5; i++) { ctx.rotate(TAU / 5); ctx.beginPath(); ctx.ellipse(0, -s * 0.8, s * 0.45, s * 0.8, 0, 0, TAU); ctx.lineWidth = 1.2; fs(ctx, k > 0.7 ? '#ffd86a' : '#7ab83a', OL); }
      ctx.fillStyle = '#ff9a3a'; circ(ctx, 0, 0, s * 0.35); ctx.restore();
    } else if (h.type === 'anvil') {
      ctx.fillStyle = `rgba(190,120,255,${0.1 + k * 0.18})`; circ(ctx, h.x, h.y, h.r);
      ctx.strokeStyle = `rgba(200,140,255,${0.6 + Math.sin(time * 30) * 0.3})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ell(ctx, h.x, h.y, 10 + k * 14, 4 + k * 5);
      if (k > 0.35) { const yy = h.y - (1 - k) * 300; ctx.save(); ctx.translate(h.x, yy); drawAnvilIcon(ctx, 1 + k * 0.5); ctx.restore(); }
    } else if (h.type === 'pull') {
      ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(time * 3);
      const gr = ctx.createRadialGradient(0, 0, 4, 0, 0, 120); gr.addColorStop(0, 'rgba(0,0,0,.95)'); gr.addColorStop(0.35, 'rgba(40,40,90,.6)'); gr.addColorStop(1, 'rgba(60,80,160,0)');
      ctx.fillStyle = gr; circ(ctx, 0, 0, 120);
      for (let i = 0; i < 3; i++) { ctx.rotate(TAU / 3); ctx.strokeStyle = i % 2 ? 'rgba(255,140,60,.7)' : 'rgba(160,210,255,.7)'; ctx.lineWidth = 3; ctx.beginPath();
        for (let r = 8; r < 110; r += 4) { const aa = r * 0.05; ctx.lineTo(Math.cos(aa) * r, Math.sin(aa) * r); } ctx.stroke(); }
      ctx.fillStyle = '#000'; circ(ctx, 0, 0, 16 + Math.sin(time * 8) * 2); ctx.strokeStyle = '#cfe0ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 18, 0, TAU); ctx.stroke();
      ctx.restore();
    }
  }
};
function drawAnvilIcon(g, s) {
  g.save(); g.scale(s, s);
  g.beginPath(); g.moveTo(-16, -8); g.lineTo(14, -8); g.quadraticCurveTo(22, -8, 24, -4); g.lineTo(8, -2); g.lineTo(6, 4); g.lineTo(10, 10); g.lineTo(-10, 10); g.lineTo(-6, 4); g.lineTo(-8, -2); g.lineTo(-16, -2); g.closePath();
  g.lineWidth = 2; fs(g, '#4a4256', OL); g.fillStyle = 'rgba(200,140,255,.6)'; g.fillRect(-14, -8, 26, 2); g.restore();
}

/* ---------- eigene Boss-Zeichnungen ---------- */
const _b2_drawLord = drawLord;
drawLord = function (e, fl) {
  const L = e.L;
  if (!L || !{ bloom: 1, sun: 1, shadowsmith: 1, primal: 1 }[L.look]) return _b2_drawLord(e, fl);
  const t = time + e.seed, angry = e.state === 'aim' || e.state === 'charge' || e.state === 'cast';
  ctx.globalAlpha *= e.alpha === undefined ? 1 : e.alpha;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${L.hz},${0.14 + Math.sin(t * 3) * 0.06})`; circ(ctx, 0, 0, 70); ctx.restore();
  const F = c => fl ? '#ffffff' : c;
  ({ bloom: drawBloom, sun: drawSunQueen, shadowsmith: drawShadowSmith, primal: drawPrimal })[L.look](e, F, angry, t);
};
function drawBloom(e, F, angry, t) { // Blütenhydra: Knolle mit drei Blütenköpfen auf Ranken
  const g = ctx, a = angTo(e, p);
  g.fillStyle = 'rgba(0,0,0,.35)'; ell(g, 0, 40, 46, 12);
  // Wurzeln
  g.strokeStyle = OL; g.lineWidth = 7; for (const s of [-1, -0.4, 0.4, 1]) { g.beginPath(); g.moveTo(s * 18, 30); g.quadraticCurveTo(s * 40, 40, s * 56, 46 + Math.sin(t + s) * 2); g.stroke(); }
  g.strokeStyle = F('#5a4a26'); g.lineWidth = 4; for (const s of [-1, -0.4, 0.4, 1]) { g.beginPath(); g.moveTo(s * 18, 30); g.quadraticCurveTo(s * 40, 40, s * 56, 46 + Math.sin(t + s) * 2); g.stroke(); }
  // Ranken mit Köpfen
  const heads = [-0.9, 0, 0.9].map((o, i) => { const sw = Math.sin(t * 2.2 + i * 2) * 10; const look = angry ? a : -Math.PI / 2 + o * 0.6;
    return { x: o * 40 + sw + Math.cos(look) * 8, y: -38 - (i === 1 ? 14 : 0) + Math.sin(t * 3 + i) * 4 + Math.sin(look) * 6, ang: look }; });
  for (const h of heads) {
    g.lineWidth = 9; g.strokeStyle = OL; g.beginPath(); g.moveTo(h.x * 0.25, 4); g.quadraticCurveTo(h.x * 0.9, -6, h.x, h.y); g.stroke();
    g.lineWidth = 6; g.strokeStyle = F('#5aa03a'); g.stroke();
    g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,255,255,.25)'; g.stroke();
  }
  // Knolle
  g.beginPath(); g.ellipse(0, 14, 34, 26, 0, 0, TAU); const bg = g.createRadialGradient(-10, 4, 4, 0, 14, 36); bg.addColorStop(0, '#9ad04a'); bg.addColorStop(1, '#3a6a1e');
  g.lineWidth = 2.4; fs(g, F(bg), OL);
  g.strokeStyle = 'rgba(30,60,10,.6)'; g.lineWidth = 1.5; for (const s of [-1, 0, 1]) { g.beginPath(); g.moveTo(s * 10, -10); g.quadraticCurveTo(s * 22, 14, s * 10, 38); g.stroke(); }
  for (const [x, y] of [[-20, 4], [16, 20], [-6, 30], [24, 2]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y - 7); g.lineTo(x + 7, y); g.closePath(); g.lineWidth = 1; fs(g, F('#e8e0a0'), OL); }
  // Köpfe: goldene Blüten mit Maul
  for (const h of heads) {
    g.save(); g.translate(h.x, h.y); g.rotate(h.ang + Math.PI / 2);
    const open = angry ? 0.6 + Math.sin(t * 14) * 0.3 : 0.25 + Math.sin(t * 3) * 0.1;
    for (let i = 0; i < 7; i++) { g.save(); g.rotate(i * TAU / 7 + t * 0.4); g.beginPath(); g.ellipse(0, -13, 6, 11, 0, 0, TAU); g.lineWidth = 1.6; fs(g, F(i % 2 ? '#ffd24a' : '#ffb03a'), OL); g.restore(); }
    g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.lineWidth = 2; fs(g, F('#8a2a3a'), OL);
    g.beginPath(); g.ellipse(0, 0, 7, 7 * open, 0, 0, TAU); g.fillStyle = '#2a0a12'; g.fill();
    g.fillStyle = '#fff6e0'; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * 2.6 - 1.2, -7 * open); g.lineTo(k * 2.6, -7 * open + 3); g.lineTo(k * 2.6 + 1.2, -7 * open); g.fill(); g.beginPath(); g.moveTo(k * 2.6 - 1.2, 7 * open); g.lineTo(k * 2.6, 7 * open - 3); g.lineTo(k * 2.6 + 1.2, 7 * open); g.fill(); }
    g.restore();
  }
  // Pollen
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const aa = t * 0.7 + i, r = 40 + (t * 20 + i * 13) % 30; g.fillStyle = 'rgba(255,230,120,.45)'; circ(g, Math.cos(aa) * r, Math.sin(aa) * r * 0.6 - 10, 2.2); } g.restore();
}
function drawSunQueen(e, F, angry, t) { // Lichtalb-Königin mit Sonnenscheibe und Klingenflügeln
  const g = ctx, fl = Math.sin(t * 2) * 5;
  g.fillStyle = 'rgba(0,0,0,.3)'; ell(g, 0, 46, 28, 8);
  g.save(); g.translate(0, -8 + fl);
  // Sonnenscheibe
  g.save(); g.rotate(t * 0.3); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 16; i++) { g.rotate(TAU / 16); g.fillStyle = `rgba(255,236,150,${i % 2 ? 0.3 : 0.5})`; g.beginPath(); g.moveTo(-4, -30); g.lineTo(0, -62 - (i % 2 ? 0 : 10)); g.lineTo(4, -30); g.fill(); }
  g.restore();
  g.beginPath(); g.arc(0, -30, 30, 0, TAU); g.lineWidth = 3; g.strokeStyle = F('#ffe08a'); g.stroke();
  // Klingenflügel
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    g.save(); g.translate(s * 10, -18); g.rotate(s * (0.7 + k * 0.42 + Math.sin(t * 2.5 + k) * 0.08));
    g.beginPath(); g.moveTo(0, 0); g.lineTo(s * 5, -46 + k * 6); g.lineTo(0, -58 + k * 8); g.lineTo(-s * 4, -40 + k * 6); g.closePath();
    const wg = g.createLinearGradient(0, 0, 0, -58); wg.addColorStop(0, 'rgba(255,255,255,.95)'); wg.addColorStop(1, 'rgba(180,220,255,.55)');
    g.lineWidth = 1.6; fs(g, F(wg), OL); g.restore();
  }
  // Robe
  g.beginPath(); g.moveTo(-12, -20); g.quadraticCurveTo(-30, 14, -26, 46); g.lineTo(26, 46); g.quadraticCurveTo(30, 14, 12, -20); g.closePath();
  const rg = g.createLinearGradient(0, -20, 0, 46); rg.addColorStop(0, '#fffaf0'); rg.addColorStop(1, '#c8c0e8'); g.lineWidth = 2.2; fs(g, F(rg), OL);
  g.strokeStyle = F('#e0b84a'); g.lineWidth = 2; ln(g, 0, -16, 0, 44); g.beginPath(); g.moveTo(-24, 40); g.lineTo(24, 40); g.stroke();
  // Arme mit Lichtkugel
  for (const s of [-1, 1]) { g.lineWidth = 5; g.strokeStyle = OL; g.beginPath(); g.moveTo(s * 10, -14); g.quadraticCurveTo(s * 26, -4, s * 28, angry ? -16 : 6); g.stroke(); g.lineWidth = 3; g.strokeStyle = F('#f4ecff'); g.stroke(); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,246,190,${0.5 + Math.sin(t * 7) * 0.25})`; circ(g, 28, angry ? -20 : 4, 11); circ(g, -28, angry ? -20 : 4, 8); g.restore();
  // Kopf: helle Haut, lange Ohren, goldenes Haar
  g.beginPath(); g.moveTo(-13, -34); g.quadraticCurveTo(-20, -6, -14, 6); g.lineTo(14, 6); g.quadraticCurveTo(20, -6, 13, -34); g.closePath(); fs(g, F('#ffe6a0'), OL);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 9, -30); g.lineTo(s * 24, -40); g.lineTo(s * 11, -24); g.closePath(); g.lineWidth = 1.6; fs(g, F('#f8e4d8'), OL); }
  g.beginPath(); g.arc(0, -30, 11, 0, TAU); g.lineWidth = 2; fs(g, F('#f8e4d8'), OL);
  g.fillStyle = angry ? '#ffb03a' : '#5ab0ff'; ell(g, -4, -30, 2, 2.6); ell(g, 4, -30, 2, 2.6);
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,255,255,.7)'; circ(g, -4, -31, 0.9); circ(g, 4, -31, 0.9); g.restore();
  // Krone aus Lichtzacken
  for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * 4.4 - 2.2, -39); g.lineTo(k * 4.4, -47 - (k === 0 ? 5 : 0)); g.lineTo(k * 4.4 + 2.2, -39); g.closePath(); g.lineWidth = 1.2; fs(g, F('#ffe08a'), OL); }
  g.restore();
}
function drawShadowSmith(e, F, angry, t) { // Dunkelalb-Schmied mit Riesenzange und Glutbarren
  const g = ctx, br = Math.sin(t * 2.4) * 1.5;
  g.fillStyle = 'rgba(0,0,0,.4)'; ell(g, 0, 44, 38, 10);
  // Mantel
  g.beginPath(); g.moveTo(-20, -18); g.quadraticCurveTo(-42, 16, -34, 44); for (let k = 0; k <= 6; k++) g.lineTo(-34 + k * 11.3, 44 + (k % 2 ? -7 : 0)); g.quadraticCurveTo(42, 16, 20, -18); g.closePath();
  const mg = g.createLinearGradient(0, -18, 0, 44); mg.addColorStop(0, '#3a2e48'); mg.addColorStop(1, '#100c16'); g.lineWidth = 2.2; fs(g, F(mg), OL);
  // Lederschürze mit Runen
  g.beginPath(); g.moveTo(-14, -4); g.lineTo(14, -4); g.lineTo(18, 38); g.lineTo(-18, 38); g.closePath(); fs(g, F('#5a3a2a'), OL);
  g.save(); g.shadowColor = '#c27bff'; g.shadowBlur = 6; g.strokeStyle = '#d8a0ff'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-4, 6); g.lineTo(-4, 26); g.moveTo(-4, 10); g.lineTo(4, 16); g.moveTo(4, 8); g.lineTo(4, 28); g.stroke(); g.restore();
  // linker Arm: Hammer
  g.save(); g.translate(-30, 2 + br); g.rotate(angry ? -1.4 + Math.sin(t * 16) * 0.3 : -0.5);
  g.lineWidth = 4; g.strokeStyle = OL; ln(g, 0, 0, 0, -30); g.lineWidth = 2.4; g.strokeStyle = F('#3a2a1e'); ln(g, 0, 0, 0, -30);
  rr(g, -9, -40, 18, 11, 2); g.lineWidth = 1.8; fs(g, F('#4a4256'), OL); g.restore();
  g.beginPath(); g.arc(-30, 4 + br, 8, 0, TAU); g.lineWidth = 2; fs(g, F('#6a6488'), OL);
  // rechter Arm: Zange mit Glutbarren
  g.save(); g.translate(28, 0 + br); g.rotate(angry ? -0.9 : -0.3);
  g.lineWidth = 4; g.strokeStyle = OL; ln(g, -2, 0, 6, -40); ln(g, 2, 0, 12, -38); g.lineWidth = 2.2; g.strokeStyle = F('#5a5070'); ln(g, -2, 0, 6, -40); ln(g, 2, 0, 12, -38);
  g.save(); g.translate(9, -44); g.rotate(0.3); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(200,120,255,${0.45 + Math.sin(t * 9) * 0.2})`; circ(g, 0, 0, 13); g.restore();
  rr(g, 2, -50, 15, 9, 2); g.lineWidth = 1.5; fs(g, F('#ffd0ff'), OL); g.restore();
  g.beginPath(); g.arc(28, 2 + br, 8, 0, TAU); g.lineWidth = 2; fs(g, F('#6a6488'), OL);
  // Kopf: graue Haut, spitze Ohren, Kapuze, violette Augen
  g.beginPath(); g.arc(0, -28 + br, 15, 0, TAU); g.lineWidth = 2; fs(g, F('#7a7490'), OL);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 12, -30 + br); g.lineTo(s * 32, -42 + br); g.lineTo(s * 14, -22 + br); g.closePath(); g.lineWidth = 1.8; fs(g, F('#7a7490'), OL); }
  g.beginPath(); g.moveTo(-17, -26 + br); g.quadraticCurveTo(-18, -50 + br, 0, -50 + br); g.quadraticCurveTo(18, -50 + br, 17, -26 + br); g.quadraticCurveTo(0, -38 + br, -17, -26 + br); g.closePath(); fs(g, F('#241c30'), OL);
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = angry ? 'rgba(255,120,255,.95)' : 'rgba(190,120,255,.9)'; ell(g, -6, -28 + br, 3.5, 2); ell(g, 6, -28 + br, 3.5, 2); g.restore();
  g.strokeStyle = '#2a2236'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-5, -19 + br); g.lineTo(5, -19 + br); g.stroke();
  // Funken
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const k = (t * 1.3 + i * 0.17) % 1; g.fillStyle = `rgba(220,160,255,${1 - k})`; circ(g, 36 + Math.sin(i * 3) * 10, -50 - k * 30, 1.8); } g.restore();
}
function drawPrimal(e, F, angry, t) { // Urriese: halb Reif, halb Glut
  const g = ctx, br = Math.sin(t * 1.6) * 1.5;
  g.fillStyle = 'rgba(0,0,0,.4)'; ell(g, 0, 46, 48, 12);
  const half = (side, fn) => { g.save(); g.beginPath(); g.rect(side < 0 ? -90 : 0, -120, 90, 220); g.clip(); fn(); g.restore(); };
  const body = () => { g.beginPath(); g.moveTo(-30, -24); g.quadraticCurveTo(-46, 10, -34, 42); g.lineTo(34, 42); g.quadraticCurveTo(46, 10, 30, -24); g.closePath(); };
  // Fäuste
  for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 50, 16 + br + (angry ? -8 : 0), 15, 0, TAU); g.lineWidth = 2.2; fs(g, F(s < 0 ? '#9ac8e8' : '#4a2018'), OL);
    if (s > 0) { g.strokeStyle = '#ff8a3a'; g.lineWidth = 1.4; ln(g, 44, 12 + br, 54, 20 + br); } else for (let k = 0; k < 3; k++) crystalSpike(g, -50 + (k - 1) * 8, 4 + br, '#dff4ff', 8, (k - 1) * 0.4); }
  half(-1, () => { body(); const ig = g.createLinearGradient(-40, -20, 0, 40); ig.addColorStop(0, '#cfe8ff'); ig.addColorStop(1, '#5a86b0'); g.lineWidth = 2.4; fs(g, F(ig), OL);
    for (const [x, y, h, r] of [[-28, -26, 14, -0.5], [-16, -30, 18, -0.2], [-36, -6, 11, -1]]) crystalSpike(g, x, y, '#e8f8ff', h, r); });
  half(1, () => { body(); const fg = g.createLinearGradient(40, -20, 0, 40); fg.addColorStop(0, '#5a2418'); fg.addColorStop(1, '#1a0806'); g.lineWidth = 2.4; fs(g, F(fg), OL);
    g.save(); g.shadowColor = '#ff6a1a'; g.shadowBlur = 8; g.strokeStyle = `rgba(255,${130 + Math.sin(t * 6) * 40 | 0},40,.95)`; g.lineWidth = 2;
    g.beginPath(); g.moveTo(6, -18); g.lineTo(16, -4); g.lineTo(10, 10); g.lineTo(22, 24); g.moveTo(16, -4); g.lineTo(30, -2); g.moveTo(10, 10); g.lineTo(4, 30); g.stroke(); g.restore(); });
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.5; ln(g, 0, -24, 0, 42);
  // Kopf
  const head = () => { g.beginPath(); g.arc(0, -40 + br, 19, 0, TAU); };
  half(-1, () => { head(); g.lineWidth = 2.2; fs(g, F('#bfe0f8'), OL); g.beginPath(); g.moveTo(-18, -34 + br); g.lineTo(-14, -12 + br); g.lineTo(-8, -26 + br); g.lineTo(-4, -8 + br); g.lineTo(0, -26 + br); g.lineTo(0, -34 + br); g.closePath(); fs(g, F('#f4fbff'), OL); });
  half(1, () => { head(); g.lineWidth = 2.2; fs(g, F('#3a1610'), OL);
    g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(255,${110 + k * 25},30,.4)`; g.beginPath(); g.moveTo(2 + k * 3, -54 + br); g.quadraticCurveTo(8 + k * 4, -70 - Math.sin(t * 8 + k) * 6 + br, 12 + k * 3, -54 + br); g.fill(); } g.restore(); });
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = angry ? 'rgba(200,240,255,1)' : 'rgba(160,220,255,.95)'; ell(g, -7, -42 + br, 4, 3); g.fillStyle = 'rgba(255,150,50,.95)'; ell(g, 7, -42 + br, 4, 3); g.restore();
  // Reif-Glut-Funken
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) { const aa = t * 0.8 + i * 0.63, r = 54 + Math.sin(t * 2 + i) * 6; g.fillStyle = Math.cos(aa) < 0 ? 'rgba(180,230,255,.6)' : 'rgba(255,140,50,.6)'; circ(g, Math.cos(aa) * r, Math.sin(aa) * r * 0.55 - 6, 2); } g.restore();
}
