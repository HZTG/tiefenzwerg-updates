/* ===================== Paket I: Boss-Mimic =====================
   Ganz selten wird die Bosstruhe lebendig: Sie reißt das Maul auf, schnappt den Zwerg
   mit der Zunge und zieht ihn in ihren Schatzschlund. Dort warten Truhlinge, Beutelbeißer,
   Kistenwächter und am Ende Gierschlund, der König der Truhen.
   Seltene Beute: die mythische Waffe „Gierschlund“ und die Kosmetik „Truhenrucksack“. */

const MIM_GOLD = '#ffcc3a', MIM_RGB = '255,204,58', MIM_PINK = '#e8507a', MIM_PINK_RGB = '232,80,122';
const MIM_K = 'gierschlund', MIM_C = 'truhenrucksack';
const MIM_CHANCE = 0.025;   // pro Bosstruhe, höchstens einmal pro Lauf (Endlos: alle 30 Räume)
const MIM_CX = W / 2, MIM_CY = R.y + R.h * 0.42;
const MIM = { wake: null, lock: false, fx: [] };
function mimInWorld() { return !!(run && run.secret && run.secret.mimic); }
function mimAllowed() {
  if (!run || run.daily || run.secret || state !== 'play') return false;
  if (run.endless) return run.room - (run.mimRoom || -99) >= 30;
  return !run.mimDone;
}

/* ---------- Paletten ---------- */
const MIM_PAL = {
  holz:  { body: '#9a6234', body2: '#5a3418', band: '#4a4a4a', lock: '#c9a24a', leg: '#3a2414' },
  eisen: { body: '#6f7c8a', body2: '#323a46', band: '#c9d3dc', lock: '#8a96a4', leg: '#22282e', metal: true },
  gold:  { body: '#f0c24a', body2: '#9a6a12', band: '#8a2a3a', lock: '#ff4a6a', leg: '#4a2a10', metal: true },
};
function mimPalOfChest(tier) { const c = CHEST_STYLE[tier] || CHEST_STYLE[0]; return { body: c.body, body2: c.body2, band: c.band, lock: c.lock, leg: '#2a1a10' }; }

/* ---------- Zeichnen: lebende Truhe ----------
   Ursprung = Mitte der Oberkante des Korpus. w = Breite, h = Höhe des Korpus.
   o: { open 0..1, look (Winkel zum Ziel), tongue {len, a}, eye 0..1, legs (Phase) | null, fl, crown, cracks, eyes2 } */
function mimTeeth(g, x0, x1, y, n, len, dir, col) {
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w, l = len * (0.75 + ((i * 7) % 5) * 0.08) * (i === 1 || i === n - 2 ? 1.35 : 1);
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w * 0.15, y + l * 0.6 * dir, x + w / 2, y + l * dir); g.quadraticCurveTo(x + w * 0.85, y + l * 0.6 * dir, x + w, y); g.closePath();
    const tg = g.createLinearGradient(x, 0, x + w, 0); tg.addColorStop(0, col ? col : '#d8c8a4'); tg.addColorStop(0.35, '#fffaf0'); tg.addColorStop(1, '#bfae88');
    g.lineWidth = 0.8; fs(g, tg, OL);
  }
}
function mimEye(g, x, y, r, look, open, col, fl) {
  if (open < 0.08) { g.strokeStyle = OL; g.lineWidth = 1.2; ln(g, x - r, y, x + r, y); return; }
  g.save(); g.beginPath(); g.ellipse(x, y, r, r * open, 0, 0, TAU);
  const sg = g.createRadialGradient(x, y, r * 0.2, x, y, r); sg.addColorStop(0, '#fffbe6'); sg.addColorStop(1, '#f0c8b0');
  g.lineWidth = 1.1; fs(g, fl ? '#fff' : sg, OL); g.clip();
  g.strokeStyle = 'rgba(200,30,40,.55)'; g.lineWidth = Math.max(0.4, r * 0.08);
  for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.4; g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.quadraticCurveTo(x + Math.cos(a + 0.3) * r * 0.75, y + Math.sin(a + 0.3) * r * 0.75, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55); g.stroke(); }
  const px = x + Math.cos(look) * r * 0.35, py = y + Math.sin(look) * r * 0.25;
  const ig = g.createRadialGradient(px, py, r * 0.1, px, py, r * 0.62); ig.addColorStop(0, '#ffe25a'); ig.addColorStop(0.55, col || '#ff3a4a'); ig.addColorStop(1, '#6a0a14');
  g.fillStyle = ig; g.beginPath(); g.arc(px, py, r * 0.62, 0, TAU); g.fill();
  g.fillStyle = '#120408'; g.beginPath(); g.ellipse(px, py, r * 0.15, r * 0.52, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,.9)'; circ(g, px - r * 0.25, py - r * 0.28, r * 0.17); circ(g, px + r * 0.22, py + r * 0.2, r * 0.07);
  g.restore();
}
function mimLegs(g, w, h, ph, col, n) {
  g.lineCap = 'round';
  for (let s = -1; s <= 1; s += 2) for (let i = 0; i < n; i++) {
    const bx = s * (w * 0.18 + i * w * 0.14), up = Math.max(0, Math.sin(ph * 2 + i * 2.1 + (s > 0 ? Math.PI : 0))) * h * 0.25;
    const kx = bx + s * w * 0.2, ky = h + 2 - up, fx = bx + s * w * 0.28, fy = h + h * 0.45 - up * 0.4;
    g.lineWidth = Math.max(2, w * 0.07); g.strokeStyle = OL; g.beginPath(); g.moveTo(bx, h - 2); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke();
    g.lineWidth = Math.max(1.2, w * 0.045); g.strokeStyle = col; g.stroke();
    g.fillStyle = OL; circ(g, kx, ky, Math.max(1, w * 0.03)); g.fillStyle = '#e8dcc0'; circ(g, fx, fy, Math.max(0.8, w * 0.02));
  }
}
/* Zunge als lebendige Kurve: Welle läuft zur Spitze, verjüngt sich, Mittelfurche und Papillen */
function mimTongue(g, sx, sy, a, L, tw, t, fl, amp) {
  const N = Math.max(6, Math.min(18, Math.round(L / 6))), P = [], nx = -Math.sin(a), ny = Math.cos(a);
  amp = amp == null ? Math.min(12, L * 0.12) : amp;
  for (let i = 0; i <= N; i++) { const k = i / N, off = Math.sin(k * 5 - t * 11) * amp * k + Math.sin(t * 3) * amp * 0.4 * k * k; P.push([sx + Math.cos(a) * L * k + nx * off, sy + Math.sin(a) * L * k + ny * off]); }
  const path = () => { g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length - 1; i++) { const m = [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2]; g.quadraticCurveTo(P[i][0], P[i][1], m[0], m[1]); } g.lineTo(P[N][0], P[N][1]); };
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < N; i++) { const k = i / N, w = tw * (1 - k * 0.35); g.strokeStyle = OL; g.lineWidth = w + 2.2; ln(g, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1]); }
  for (let i = 0; i < N; i++) { const k = i / N, w = tw * (1 - k * 0.35); g.strokeStyle = fl ? '#fff' : MIM_PINK; g.lineWidth = w; ln(g, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1]); }
  if (fl) return;
  for (let i = 0; i < N; i++) { const k = i / N, w = tw * (1 - k * 0.35); g.strokeStyle = 'rgba(255,170,195,.55)'; g.lineWidth = w * 0.4; ln(g, P[i][0] - nx * w * 0.18, P[i][1] - ny * w * 0.18, P[i + 1][0] - nx * w * 0.18, P[i + 1][1] - ny * w * 0.18); }
  g.strokeStyle = 'rgba(120,10,40,.55)'; g.lineWidth = Math.max(0.6, tw * 0.12); path(); g.stroke();
  g.fillStyle = 'rgba(255,210,225,.7)'; for (let i = 1; i < N; i += 2) { const s = (i % 4 ? 1 : -1) * tw * 0.22; circ(g, P[i][0] + nx * s, P[i][1] + ny * s, Math.max(0.5, tw * 0.08)); }
  g.fillStyle = '#ff8aac'; g.beginPath(); g.arc(P[N][0], P[N][1], tw * 0.42, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,.6)'; circ(g, P[N][0] - tw * 0.12, P[N][1] - tw * 0.15, tw * 0.12);
}
function mimWood(g, hw, y0, h, pal, metal) { // Bretter / Metallplatten mit Maserung
  const n = Math.max(3, Math.round(hw / 6));
  for (let i = 0; i < n; i++) {
    const x = -hw + i * hw * 2 / n, w = hw * 2 / n, sh = ((i * 37) % 7) / 7;
    g.fillStyle = `rgba(${sh > 0.5 ? '255,255,255' : '0,0,0'},${0.05 + Math.abs(sh - 0.5) * 0.12})`; g.fillRect(x, y0, w, h);
    g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 0.8; ln(g, x, y0, x, y0 + h);
    if (!metal) { g.strokeStyle = 'rgba(40,20,5,.22)'; g.lineWidth = 0.6; for (let k = 0; k < 2; k++) { const gx = x + w * (0.3 + k * 0.4); g.beginPath(); g.moveTo(gx, y0); g.bezierCurveTo(gx + w * 0.2, y0 + h * 0.3, gx - w * 0.2, y0 + h * 0.6, gx + w * 0.1, y0 + h); g.stroke(); } }
  }
  if (metal) { const sg = g.createLinearGradient(-hw, y0, hw, y0 + h); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.45, 'rgba(255,255,255,.22)'); sg.addColorStop(0.55, 'rgba(255,255,255,0)'); g.fillStyle = sg; g.fillRect(-hw, y0, hw * 2, h); }
}
function drawMimicBox(g, w, h, pal, t, o) {
  const k = clamp(o.open || 0, 0, 1), fl = o.fl, hw = w / 2, lh = h * 1.1 * k + h * 0.42 * (1 - k), metal = !!pal.metal;
  g.lineJoin = 'round'; g.lineCap = 'round';
  if (o.legs != null) mimLegs(g, w, h, o.legs, pal.leg, w > 50 ? 3 : 2);
  if (k > 0.02) {
    // Deckel-Innenseite = Gaumen
    g.beginPath(); g.moveTo(-hw, 0); g.lineTo(-hw - 1.5, -lh); g.lineTo(hw + 1.5, -lh); g.lineTo(hw, 0); g.closePath();
    const mg = g.createLinearGradient(0, -lh, 0, 0); mg.addColorStop(0, '#7a1a2c'); mg.addColorStop(0.5, '#3a0612'); mg.addColorStop(1, '#120106');
    g.lineWidth = 1.4; fs(g, fl ? '#fff' : mg, OL);
    if (!fl) {
      g.strokeStyle = 'rgba(255,130,160,.3)'; g.lineWidth = 1; for (let i = 1; i < 4; i++) { const y = -lh * i / 4.4; g.beginPath(); g.moveTo(-hw * 0.7, y); g.quadraticCurveTo(0, y + 3, hw * 0.7, y); g.stroke(); }
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,150,180,.18)'; ell(g, -hw * 0.3, -lh * 0.6, hw * 0.25, lh * 0.12); g.restore();
      // Zahnfleisch oben und unten
      g.fillStyle = '#c84a6a'; g.beginPath(); g.moveTo(-hw, -lh + 1); for (let i = 0; i <= 8; i++) g.quadraticCurveTo(-hw + (i - 0.5) * w / 8, -lh + 5, -hw + i * w / 8, -lh + 2.5); g.lineTo(hw, -lh + 1); g.closePath(); g.fill();
    }
    g.fillStyle = fl ? '#fff' : pal.band; rr(g, -hw - 2, -lh - 3.5, w + 4, 4.5, 1.5); g.fill(); g.strokeStyle = OL; g.lineWidth = 1; g.stroke();
    if (!fl) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-hw - 1, -lh - 3, w + 2, 1); g.fillStyle = OL; for (let i = 0; i < 5; i++) circ(g, -hw + i * w / 4, -lh - 1.2, 0.7); }
    const tn = Math.max(5, Math.round(w / 6));
    mimTeeth(g, -hw + 1, hw - 1, -lh + 2, tn, Math.min(h * 0.55, lh * 0.38), 1);
    mimTeeth(g, -hw + 1, hw - 1, 0, tn, Math.min(h * 0.45, lh * 0.3), -1);
    // Speichelfäden
    if (!fl && k > 0.45) { g.strokeStyle = 'rgba(255,225,235,.55)'; g.lineWidth = 0.8; for (const fx of [-0.45, 0.2, 0.55]) { const x = hw * fx, sag = Math.sin(t * 2 + fx * 9) * 2 + lh * 0.25; g.beginPath(); g.moveTo(x, -lh * 0.62); g.quadraticCurveTo(x + 1.5, -lh * 0.62 + sag + lh * 0.3, x - 0.5, -lh * 0.1); g.stroke(); } }
    if (o.eyes2) { g.save(); g.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) g.drawImage(glowSpr('#ff3a4a'), s * w * 0.2 - 7, -lh * 0.55 - 7, 14, 14); g.restore(); g.fillStyle = '#ffe0a0'; for (const s of [-1, 1]) circ(g, s * w * 0.2, -lh * 0.55, 1.6); }
  } else {
    g.beginPath(); g.moveTo(-hw, 0); g.lineTo(-hw, -lh * 0.45); g.quadraticCurveTo(0, -lh * 1.25, hw, -lh * 0.45); g.lineTo(hw, 0); g.closePath();
    const lg = g.createLinearGradient(0, -lh, 0, 0); lg.addColorStop(0, pal.body); lg.addColorStop(1, pal.body2);
    g.lineWidth = 1.4; fs(g, fl ? '#fff' : lg, OL);
    if (!fl) { g.save(); g.clip(); mimWood(g, hw, -lh, lh, pal, metal); g.restore(); }
    g.fillStyle = fl ? '#fff' : pal.band; g.fillRect(-hw * 0.62, -lh * 0.95, w * 0.12, lh * 0.95); g.fillRect(hw * 0.5, -lh * 0.95, w * 0.12, lh * 0.95);
  }
  // Korpus
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, pal.body); gr.addColorStop(1, pal.body2);
  rr(g, -hw, 0, w, h, 3); g.lineWidth = 1.5; fs(g, fl ? '#fff' : gr, OL);
  if (!fl) {
    g.save(); rr(g, -hw, 0, w, h, 3); g.clip();
    mimWood(g, hw, 0, h, pal, metal);
    g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(-hw, 0, w, 1.8);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-hw, h - 2.5, w, 2.5);
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 0.9; ln(g, -hw, h * 0.45, hw, h * 0.45);
    if (o.cracks) { g.strokeStyle = 'rgba(40,0,10,.75)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-hw * 0.7, 0); g.lineTo(-hw * 0.5, h * 0.4); g.lineTo(-hw * 0.62, h * 0.8); g.moveTo(hw * 0.4, 0); g.lineTo(hw * 0.55, h * 0.5); g.lineTo(hw * 0.3, h); g.stroke(); g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,60,80,.55)'; g.lineWidth = 0.7; g.stroke(); g.restore(); }
    g.restore();
  }
  // Beschläge mit Nieten
  g.strokeStyle = OL; g.lineWidth = 1;
  for (const s of [-1, 1]) {
    const bx = s * hw * 0.62 - w * 0.06; g.fillStyle = fl ? '#fff' : pal.band; rr(g, bx, 0, w * 0.12, h, 1); g.fill(); g.stroke();
    if (!fl) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(bx + 0.6, 0.5, Math.max(0.6, w * 0.025), h - 1); g.fillStyle = OL; circ(g, bx + w * 0.06, h * 0.18, Math.max(0.6, w * 0.016)); circ(g, bx + w * 0.06, h * 0.8, Math.max(0.6, w * 0.016)); }
  }
  // Schloss = Auge
  const er = o.eyeR || Math.max(3.2, w * 0.11), ey = h * 0.42;
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.5 + Math.sin(t * 5) * 0.15; g.drawImage(glowSpr('#ff3a4a'), -er * 2.4, ey - er * 2.4, er * 4.8, er * 4.8); g.restore();
  g.beginPath(); g.arc(0, ey, er + 2.6, 0, TAU); const lk = g.createRadialGradient(-er * 0.5, ey - er * 0.6, 0, 0, ey, er + 2.6); lk.addColorStop(0, '#fff2b0'); lk.addColorStop(0.5, pal.lock); lk.addColorStop(1, shade(pal.lock, -40)); g.lineWidth = 1.2; fs(g, fl ? '#fff' : lk, OL);
  mimEye(g, 0, ey, er, o.look || 0, o.eye == null ? 1 : o.eye, '#ff3a4a', fl);
  // Zunge: Angriff (o.tongue) oder lässig heraushängend und schwingend
  let T = o.tongue;
  if (!T && k > 0.35 && !o.noIdle) T = { a: Math.PI / 2 + Math.sin(t * 2.3) * 0.45, len: h * (0.55 + 0.25 * Math.sin(t * 1.7)) * k, amp: h * 0.12 };
  if (T && T.len > 2) mimTongue(g, 0, -lh * 0.12, T.a, T.len, Math.max(3, w * 0.13), t, fl, T.amp);
  // Krone
  if (o.crown) {
    const cy = k > 0.02 ? -lh - 3.5 : -lh * 0.85, cw = w * 0.5;
    g.save(); g.translate(0, cy); if (o.crownTilt) g.rotate(o.crownTilt);
    g.beginPath(); g.moveTo(-cw / 2, 0); g.lineTo(-cw / 2, -cw * 0.42); g.lineTo(-cw / 4, -cw * 0.2); g.lineTo(0, -cw * 0.55); g.lineTo(cw / 4, -cw * 0.2); g.lineTo(cw / 2, -cw * 0.42); g.lineTo(cw / 2, 0); g.closePath();
    const cg = g.createLinearGradient(0, -cw * 0.55, 0, 0); cg.addColorStop(0, '#fff2a0'); cg.addColorStop(1, '#d08a10'); g.lineWidth = 1.2; fs(g, fl ? '#fff' : cg, OL);
    g.fillStyle = '#ff3a5a'; circ(g, 0, -cw * 0.18, cw * 0.07); g.fillStyle = '#5ad0ff'; circ(g, -cw * 0.3, -cw * 0.12, cw * 0.05); circ(g, cw * 0.3, -cw * 0.12, cw * 0.05);
    g.fillStyle = 'rgba(255,255,255,.7)'; for (const [x, y] of [[-cw / 2, -cw * 0.42], [0, -cw * 0.55], [cw / 2, -cw * 0.42]]) circ(g, x, y, cw * 0.04);
    g.restore();
  }
}

/* ---------- Münz-Geschosse ---------- */
{
  const _bc = bulletCol;
  bulletCol = function (k) { return k === 'coin' ? MIM_GOLD : _bc(k); };
  const _deb = drawEBullet;
  drawEBullet = function (b) {
    if (b.kind !== 'coin') return _deb(b);
    const sq = Math.abs(Math.cos(time * 9 + b.x * 0.05)), r = b.r;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.8; ctx.drawImage(glowSpr(MIM_GOLD), b.x - r * 2.4, b.y - r * 2.4, r * 4.8, r * 4.8); ctx.restore();
    ctx.fillStyle = '#7a4a06'; ell(ctx, b.x, b.y + 1, r * sq + 1, r); ctx.fillStyle = '#ffd34d'; ell(ctx, b.x, b.y, r * sq + 0.6, r);
    ctx.strokeStyle = '#a86a0a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(b.x, b.y, Math.max(0.5, r * sq * 0.6), r * 0.6, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#fff6c0'; ell(ctx, b.x - r * 0.3 * sq, b.y - r * 0.35, r * 0.28 * sq + 0.3, r * 0.25);
  };
}

/* ---------- Gegner ---------- */
Object.assign(EN, {
  truhling:       { name: 'Truhling', r: 15, hp: 120, dmg: 50, speed: 74, xp: 18, gold: 10 },
  beutelbeisser:  { name: 'Beutelbeißer', r: 12, hp: 70, dmg: 44, speed: 88, xp: 14, gold: 12, fly: true },
  kistenwaechter: { name: 'Kistenwächter', r: 21, hp: 320, dmg: 62, speed: 42, xp: 30, gold: 18 },
  gierschlund:    { name: 'Gierschlund, König der Truhen', r: 42, hp: 2100, dmg: 72, speed: 52, xp: 220, gold: 120, boss: true, jewels: 10 },
});
function mimCoinBurst(x, y, s = 1) {
  effects.push({ type: 'ring', x, y, r: 46 * s, life: 0.4, max: 0.4, col: MIM_RGB });
  spark(x, y, '#ffd34d', Math.round(12 * s), 190, 3, 0.55); spark(x, y, '#fff2a0', Math.round(5 * s), 120, 2, 0.4);
}
AI.truhling = function (e, dt, sm) {
  e.t -= dt; e.ph = (e.ph || 0) + dt * 7;
  if (k2Charge(e, dt, sm, 430, 0.38, () => { e.bite = 0.3; })) { e.bite = Math.max(e.bite || 0, e.state === 'rush' ? 0.3 : 0); return; }
  e.bite = Math.max(0, (e.bite || 0) - dt);
  const a = angTo(e, p), d = dist(e, p), hop = Math.max(0, Math.sin(e.ph * 0.7));
  mv(e, Math.cos(a) * e.speed * sm * dt * (0.4 + hop), Math.sin(a) * e.speed * sm * dt * (0.4 + hop));
  if (e.t <= 0 && d < 240) { e.state = 'aim'; e.t = 0.5; e.ang = a; }
  else if (e.t <= 0) e.t = 0.4;
};
AI.beutelbeisser = function (e, dt, sm) {
  e.t -= dt; e.orb = (e.orb || rand(0, TAU)) + dt * 1.0 * (e.seed > 50 ? 1 : -1);
  const tx = p.x + Math.cos(e.orb) * 160, ty = p.y + Math.sin(e.orb) * 120, ta = Math.atan2(ty - e.y, tx - e.x), td = Math.hypot(tx - e.x, ty - e.y);
  if (td > 8) mv(e, Math.cos(ta) * e.speed * sm * dt, Math.sin(ta) * e.speed * sm * dt);
  e.bite = Math.max(0, (e.bite || 0) - dt);
  if (e.t <= 0) { const a = angTo(e, p); for (const o of [-0.22, 0, 0.22]) shootE(e, a + o, 185, 6, 'coin'); e.bite = 0.35; sfx('coin'); e.t = rand(2.0, 2.8); }
};
AI.kistenwaechter = function (e, dt, sm) {
  e.t -= dt; e.ph = (e.ph || 0) + dt * 4;
  if (e.state === 'slam') { e.open = Math.min(1, (e.open || 0) + dt * 3); if (e.t <= 0) { e.state = 'idle'; e.t = rand(2.6, 3.4); } return; }
  e.open = Math.max(0, (e.open || 0) - dt * 2);
  const a = angTo(e, p);
  mv(e, Math.cos(a) * e.speed * sm * dt, Math.sin(a) * e.speed * sm * dt);
  if (e.t <= 0 && dist(e, p) < 300) { e.state = 'slam'; e.t = 1.0; addHz({ type: 'circle', x: e.x, y: e.y, r: 85, t: 0.9, dmg: e.dmg, rgb: MIM_RGB, ring: 8, src: e }); }
  else if (e.t <= 0) e.t = 0.5;
};

/* Gierschlund – Boss */
const MIM_ATK = ['lash', 'spew', 'jump', 'summon'], MIM_ATK2 = ['lash', 'spew', 'jump', 'summon', 'rain', 'inhale'];
AI.gierschlund = function (e, dt, sm) {
  const d = dist(e, p), a = angTo(e, p), rage = e.hp < e.maxHp * 0.5;
  e.ph = (e.ph || 0) + dt * (rage ? 6 : 4); e.t -= dt;
  if (rage && !e.p2) { e.p2 = true; e.atk = null; e.t = 1.2; e.crownT = 0; shake = 14; sfx('boom'); mimCoinBurst(e.x, e.y - 30, 2.4); toast('{skull} Gierschlund verliert die Krone – jetzt wird er richtig gierig!', MIM_PINK); }
  if (e.crownT != null) e.crownT += dt;
  if (e.tongue) { e.tongue.t += dt; if (e.tongue.t > e.tongue.life) e.tongue = null; }
  const A = e.atk;
  if (!A) {
    e.open = Math.max(0.15, (e.open || 0) - dt * 2);
    const want = d > 230 ? 1 : d < 140 ? -0.6 : 0.15, hop = 0.5 + Math.max(0, Math.sin(e.ph)) * 0.8;
    mv(e, Math.cos(a) * want * e.speed * sm * dt * hop, Math.sin(a) * want * e.speed * sm * dt * hop);
    if (e.t <= 0) {
      const pool = rage ? MIM_ATK2 : MIM_ATK; let k = pool[randi(0, pool.length - 1)];
      if (k === e.last) k = pool[(pool.indexOf(k) + 1) % pool.length];
      if (k === 'summon' && enemies.filter(x => x.type === 'truhling' && x.hp > 0).length >= 4) k = 'spew';
      e.last = k; e.atk = { k, t: 0, n: 0, a };
    }
    return;
  }
  A.t += dt;
  const done = (cd) => { e.atk = null; e.t = (cd || 1.4) * (rage ? 0.7 : 1); };
  switch (A.k) {
    case 'lash': { // Zungenpeitsche: Warnlinie, dann schnellt die Zunge heraus
      e.open = Math.min(1, e.open + dt * 4);
      const n = rage ? 3 : 1;
      if (A.n < n && A.t > 0.15 + A.n * 0.35) {
        const aa = angTo(e, p) + (n > 1 ? (A.n - 1) * 0.38 : 0); A.n++;
        addHz({ type: 'beam', x: e.x, y: e.y - 20, a: aa, w: 34, t: 0.7, dmg: e.dmg, rgb: MIM_PINK_RGB, warn: true });
        A.q = (A.q || []).concat([{ a: aa, at: A.t + 0.7 }]);
      }
      for (const q of A.q || []) if (!q.f && A.t >= q.at) { q.f = true; e.tongue = { a: q.a, t: 0, life: 0.42 }; sfx('zap'); }
      if (A.t > 0.9 + n * 0.35) done(1.3);
      break;
    }
    case 'spew': { // Münzschwall im Bogen
      e.open = Math.min(1, e.open + dt * 4);
      if (A.t > 0.35) { A.c = (A.c || 0) - dt; if (A.c <= 0) { A.c = rage ? 0.05 : 0.07; const sw = Math.sin(A.t * 5) * 0.9; shootE(e, A.a + sw, 200 + Math.random() * 40, 7, 'coin'); if (Math.random() < 0.3) sfx('coin'); } }
      if (A.t > (rage ? 1.9 : 1.5)) done(1.5);
      break;
    }
    case 'jump': { // Sprung mit Aufprall
      if (!A.tx) { A.tx = clamp(p.x, R.x + 60, R.x + R.w - 60); A.ty = clamp(p.y, R.y + 80, R.y + R.h - 50); A.sx = e.x; A.sy = e.y; addHz({ type: 'circle', x: A.tx, y: A.ty, r: 105, t: 1.15, dmg: e.dmg * 1.25, rgb: MIM_RGB, ring: rage ? 14 : 10, src: e }); e.open = 0.1; }
      const k = clamp((A.t - 0.15) / 1.0, 0, 1);
      e.x = A.sx + (A.tx - A.sx) * k; e.y = A.sy + (A.ty - A.sy) * k; e.air = Math.sin(k * Math.PI) * 140;
      if (k >= 1 && !A.land) { A.land = true; e.air = 0; mimCoinBurst(e.x, e.y, 2); }
      if (A.t > 1.6) { e.air = 0; done(1.2); }
      break;
    }
    case 'summon': { // spuckt Truhlinge aus
      e.open = Math.min(1, e.open + dt * 3);
      const n = rage ? 3 : 2;
      if (A.n < n && A.t > 0.5 + A.n * 0.3) { A.n++; const aa = rand(0, TAU), x = clamp(e.x + Math.cos(aa) * 80, R.x + 40, R.x + R.w - 40), y = clamp(e.y + Math.sin(aa) * 60, R.y + 60, R.y + R.h - 40); const t = spawnEnemy('truhling', x, y, 0.4); t.xp = 4; t.gold = 2; mimCoinBurst(x, y, 0.8); sfx('chest'); }
      if (A.t > 0.6 + n * 0.3) done(1.4);
      break;
    }
    case 'rain': { // Goldregen
      e.open = Math.min(1, e.open + dt * 3);
      if (!A.f) { A.f = true; sfx('alarm'); addHz({ type: 'circle', x: p.x, y: p.y, r: 50, t: 1.0, dmg: e.dmg * 0.9, rgb: MIM_RGB, fall: true }); for (let i = 1; i < 8; i++) { const aa = rand(0, TAU), dd = rand(60, 200); addHz({ type: 'circle', x: clamp(p.x + Math.cos(aa) * dd, R.x + 30, R.x + R.w - 30), y: clamp(p.y + Math.sin(aa) * dd, R.y + 40, R.y + R.h - 40), r: rand(38, 56), t: 1.0 + i * 0.12, dmg: e.dmg * 0.9, rgb: MIM_RGB, fall: true }); } }
      if (A.t > 1.6) done(1.2);
      break;
    }
    case 'inhale': { // Gier-Sog: zieht den Zwerg ins Maul
      e.open = Math.min(1, e.open + dt * 4);
      if (A.t > 0.3 && A.t < 2.3 && state === 'play') try { const pa = angTo(p, e), f = 85 * dt; mv(p, Math.cos(pa) * f, Math.sin(pa) * f); } catch (err) { }
      if (Math.random() < dt * 30) { const aa = rand(0, TAU), rr_ = rand(120, 260); MIM.fx.push({ k: 'suck', x: e.x + Math.cos(aa) * rr_, y: e.y - 20 + Math.sin(aa) * rr_ * 0.7, tx: e.x, ty: e.y - 20, t: 0, life: 0.6 }); }
      if (A.t >= 2.3 && !A.f) { A.f = true; if (d < e.r + 46 && p.inv <= 0) hurtPlayer(e.dmg * 1.4); shake = 10; sfx('boom'); e.open = 0; mimCoinBurst(e.x, e.y - 10, 1.4); for (let k = 0; k < 12; k++) shootE(e, k * TAU / 12, 170, 7, 'coin'); }
      if (A.t > 2.7) done(1.5);
      break;
    }
    default: done(1);
  }
};

/* ---------- Gegner zeichnen ---------- */
const mimLook = e => Math.atan2(p.y - e.y, p.x - e.x);
XDRAW.truhling = (e, fl) => {
  const g = ctx, hop = Math.max(0, Math.sin((e.ph || 0) * 0.7)) * 5, rush = e.state === 'rush', aim = e.state === 'aim';
  const open = rush || e.bite > 0 ? 1 : aim ? 0.75 : 0.25 + Math.max(0, Math.sin((e.ph || 0) * 1.4)) * 0.25;
  g.save(); g.translate(0, -8 - hop + (aim ? Math.sin(time * 60) * 0.8 : 0));
  drawMimicBox(g, 28, 15, MIM_PAL.holz, time + e.seed, { open, look: mimLook(e), legs: (e.ph || 0), fl });
  g.restore();
};
XDRAW.kistenwaechter = (e, fl) => {
  const g = ctx, slam = e.state === 'slam';
  g.save(); g.translate(0, -12 + (slam ? Math.sin(time * 50) * 1 : 0));
  drawMimicBox(g, 40, 22, MIM_PAL.eisen, time + e.seed, { open: e.open || 0.2, look: mimLook(e), legs: (e.ph || 0) * 0.8, fl });
  // Stacheln auf den Ecken
  g.fillStyle = fl ? '#fff' : '#c9d3dc'; g.strokeStyle = OL; g.lineWidth = 1;
  for (const [x, y, s] of [[-20, 4, -1], [20, 4, 1], [-20, 16, -1], [20, 16, 1]]) { g.beginPath(); g.moveTo(x, y - 3); g.lineTo(x + s * 6, y); g.lineTo(x, y + 3); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
};
XDRAW.beutelbeisser = (e, fl) => {
  const g = ctx, t = time * 12 + e.seed, f = Math.sin(t) * 0.5, bite = e.bite > 0, b = Math.sin(time * 4 + e.seed) * 2;
  g.save(); g.translate(0, -6 + b);
  g.fillStyle = 'rgba(0,0,0,.25)'; ell(g, 0, 26 - b, 9, 3);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 6, -2); g.quadraticCurveTo(s * 18, -14 - f * 10, s * 22, -4 - f * 8); g.quadraticCurveTo(s * 16, -2, s * 18, 4); g.quadraticCurveTo(s * 12, 1, s * 6, 5); g.closePath(); g.lineWidth = 1.1; fs(g, fl ? '#fff' : '#6a3a5a', OL); }
  // Beutel
  g.beginPath(); g.moveTo(-6, -6); g.quadraticCurveTo(-15, 2, -11, 11); g.quadraticCurveTo(0, 17, 11, 11); g.quadraticCurveTo(15, 2, 6, -6); g.closePath();
  const bg = g.createLinearGradient(0, -6, 0, 15); bg.addColorStop(0, '#b0844a'); bg.addColorStop(1, '#6a4a22'); g.lineWidth = 1.3; fs(g, fl ? '#fff' : bg, OL);
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 0.8; ln(g, -4, 2, -6, 10); ln(g, 4, 2, 6, 10);
  // Maul oben mit Zähnen
  const mo = bite ? 7 : 3 + Math.sin(time * 6 + e.seed) * 1;
  g.beginPath(); g.ellipse(0, -7, 8, mo, 0, 0, TAU); g.lineWidth = 1.1; fs(g, fl ? '#fff' : '#3a0610', OL);
  g.save(); g.beginPath(); g.ellipse(0, -7, 8, mo, 0, 0, TAU); g.clip(); mimTeeth(g, -8, 8, -7 - mo, 5, mo * 0.7, 1); mimTeeth(g, -8, 8, -7 + mo, 5, mo * 0.6, -1);
  g.fillStyle = '#ffd34d'; circ(g, 0, -7, Math.min(2.6, mo * 0.5)); g.restore();
  g.strokeStyle = '#ffd34d'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, -2, 8, 2, 0, 0, Math.PI); g.stroke();
  mimEye(g, 0, 5, 3.6, mimLook(e), 1, '#ff3a4a', fl);
  g.restore();
};
XDRAW.gierschlund = (e, fl) => {
  const g = ctx, rage = e.hp < e.maxHp * 0.5, air = e.air || 0, S = 1.35;
  g.save();
  if (air > 0) { g.fillStyle = `rgba(0,0,0,${0.45 - air / 400})`; ell(g, 0, 34, 64 * (1 - air / 300), 16 * (1 - air / 300)); }
  else { g.fillStyle = "rgba(0,0,0,.45)"; ell(g, 0, 34, 66, 16); }
  g.translate(0, -air - 14 + Math.max(0, Math.sin(e.ph || 0)) * -4);
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= (rage ? 0.6 : 0.35) + Math.sin(time * 4) * 0.1; g.drawImage(glowSpr(rage ? MIM_PINK : MIM_GOLD), -70, -80, 140, 140); g.restore();
  const T = e.tongue ? { a: e.tongue.a, len: Math.sin(clamp(e.tongue.t / e.tongue.life, 0, 1) * Math.PI) * 420 } : null;
  g.scale(S, S);
  drawMimicBox(g, 74, 36, MIM_PAL.gold, time + e.seed, { open: e.open == null ? 0.2 : e.open, look: mimLook(e), legs: air > 0 ? null : (e.ph || 0), fl, tongue: T, crown: !e.p2, eyes2: true, cracks: rage });
  if (e.p2 && e.crownT != null && e.crownT < 1.2) { // Krone fliegt davon
    const k = e.crownT / 1.2; g.save(); g.globalAlpha *= 1 - k; g.translate(40 * k, -60 - 80 * k + 120 * k * k); g.rotate(k * 5);
    g.beginPath(); g.moveTo(-18, 0); g.lineTo(-18, -15); g.lineTo(-9, -7); g.lineTo(0, -20); g.lineTo(9, -7); g.lineTo(18, -15); g.lineTo(18, 0); g.closePath(); g.lineWidth = 1.2; fs(g, '#f0c24a', OL); g.restore();
  }
  g.restore();
};

/* ---------- Erwachen der Bosstruhe ---------- */
{
  const _gi = getInput;
  getInput = function () { const i = _gi.apply(this, arguments); return MIM.lock ? { x: 0, y: 0 } : i; };
  const _up = updatePickups;
  updatePickups = function (dt) {
    if (!run || !p) return _up.apply(this, arguments);
    try {
      for (const k of pickups) if (k.type === 'chest' && (k.val % 1000) >= 11 && k.mimR === undefined && k.t > 0.3) {
        k.mimR = 1;
        if (mimAllowed() && (Math.random() < MIM_CHANCE || save.mimForce)) { save.mimForce = false; k.mim = { t: 0 }; MIM.wake = k; run.mimDone = true; if (run.endless) run.mimRoom = run.room; sfx('alarm'); }
      }
    } catch (err) { }
    const hold = pickups.filter(k => k.mim);
    if (hold.length) pickups = pickups.filter(k => !k.mim);
    try { _up.apply(this, arguments); } finally { if (hold.length) pickups.push(...hold); }
    try { if (MIM.wake) mimWakeTick(dt); } catch (err) { console.error(err); }
  };
}
function mimWakeTick(dt) {
  const k = MIM.wake; if (!k || !pickups.includes(k)) { MIM.wake = null; MIM.lock = false; return; }
  const m = k.mim; m.t += dt; k.vx *= 0.85; k.vy *= 0.85; k.x += k.vx * dt; k.y += k.vy * dt;
  p.inv = Math.max(p.inv, 0.4);
  if (m.t > 0.9 && !m.toast) { m.toast = true; toast('{skull} Die Bosstruhe … LEBT!', MIM_PINK); shake = Math.max(shake, 6); sfx('chest'); }
  if (m.t > 1.5 && !m.grab) { m.grab = true; MIM.lock = true; sfx('zap'); }
  if (m.grab) {
    const a = Math.atan2(k.y - 14 - p.y, k.x - p.x), d = Math.hypot(k.x - p.x, k.y - 14 - p.y);
    if (m.t > 1.85) { const f = Math.min(d, (260 + (m.t - 1.85) * 500) * dt); try { mv(p, Math.cos(a) * f, Math.sin(a) * f); } catch (err) { p.x += Math.cos(a) * f; p.y += Math.sin(a) * f; } }
    if ((d < 26 || m.t > 3.4) && !m.chomp) { m.chomp = m.t; shake = 12; sfx('boom'); mimCoinBurst(k.x, k.y - 10, 1.6); }
    if (m.chomp && m.t - m.chomp > 0.35 && !fadeDir) { fadeDir = 1; fadeCb = () => enterMimic(k); m.t = -99; }
  }
}
function drawMimicWake(k) {
  const m = k.mim, t = Math.max(0, m.t), tier = k.val % 1000, pal = mimPalOfChest(tier > 10 ? 3 : tier);
  const shakeX = t < 1.5 ? Math.sin(time * 70) * Math.min(3, t * 3) : 0, hop = t > 0.4 && t < 1.5 ? Math.abs(Math.sin(t * 9)) * 6 : 0;
  let open = t < 0.9 ? Math.max(0, Math.sin(t * 14)) * 0.2 * t : Math.min(1, (t - 0.9) * 3);
  if (m.chomp) open = Math.max(0, 1 - (m.t - m.chomp) * 6);
  let tongue = null;
  if (m.grab && !m.chomp) { const sx = k.x, sy = k.y - 14 - 1.1 * 15 * 0.25 * 1.4, a = Math.atan2(p.y - 6 - sy, p.x - sx), L = Math.hypot(p.x - sx, p.y - 6 - sy) / 1.4; tongue = { a, len: Math.min(L, (t - 1.5) * 900) }; }
  ctx.save(); ctx.translate(k.x + shakeX, k.y - 2 - hop);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + open * 0.4; ctx.drawImage(glowSpr(MIM_PINK), -50, -66, 100, 100); ctx.restore();
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ell(ctx, 0, 18 + hop, 26, 6);
  ctx.scale(1.4, 1.4);
  drawMimicBox(ctx, 36, 15, pal, time, { open, look: Math.atan2(p.y - k.y, p.x - k.x), eye: clamp((t - 0.3) * 3, 0, 1), legs: t > 0.6 ? time * 6 : null, tongue });
  ctx.restore();
}
{
  const _dp = drawPickup;
  drawPickup = function (k) { if (k && k.mim) { try { drawMimicWake(k); } catch (err) { } return; } return _dp.apply(this, arguments); };
}

/* ---------- Der Schatzschlund ---------- */
const MIM_THEME = { k2: null, name: 'Schatzschlund', floor: '#5a1a28', wall: '#24060e', rock: '#7a2a3a', accent: MIM_GOLD, dark: 'rgba(30,2,10,0.5)', glow: '#ffcc3a', bullet: 'coin', mush: MIM_PINK, critter: 'beetle', props: ['crate', 'crystals', 'crate', 'lantern'] };
function mimPts() { const P = []; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * TAU / 6; P.push([MIM_CX + Math.cos(a) * 170, MIM_CY + 20 + Math.sin(a) * 150]); } return P; }
function enterMimic(k) {
  MIM.lock = false; MIM.wake = null;
  const rest = pickups.filter(x => x !== k);
  const snap = { CH, obstacles, torches, floorCanvas, hazards, roomZones, glowProps, emitters, lights, decals, critters, pickups: rest, roomCleared, chest: k, px: k.x, py: k.y + 40 };
  save.mimRuns = (save.mimRuns || 0) + 1; persist();
  CH = Object.assign({}, CH, MIM_THEME);
  enemies = []; pshots = []; ebullets = []; pickups = []; parts = []; texts = []; effects = []; pendingVolleys = []; critters = []; amb = []; decals = []; hazards = [];
  obstacles = [];
  run.secretBuild = true; try { floorCanvas = renderFloor(); } finally { run.secretBuild = false; }
  roomZones = []; torches = []; lights = []; glowProps = [];
  if (typeof ritZone !== 'undefined') ritZone = null; if (typeof alnZone !== 'undefined') alnZone = null; if (typeof sdwZone !== 'undefined') sdwZone = null;
  const g = floorCanvas.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); mimFloor(g);
  for (const [x, y] of mimPts()) glowProps.push({ x, y: y - 10, r: 50, col: MIM_RGB, sp: 2 });
  run.secret = { mimic: true, snap, wave: 0, t: 1.8, done: false, ret: null, lootT: 0, bursts: [] };
  roomCleared = true; roomTime = 0;
  p.x = W / 2; p.y = R.y + R.h - 80; p.inv = 1.6;
  shake = 10; sfx('boom');
  toast('{skull} Verschluckt! Du bist im Schatzschlund – kämpf dich wieder heraus!', MIM_PINK);
  for (let i = 0; i < 36; i++) amb.push({ k: 'dust', x: rand(R.x, R.x + R.w), y: rand(R.y, R.y + R.h), vx: rand(-6, 6), vy: rand(-8, 2), ph: rand(0, TAU), s: rand(0.8, 2) });
}
function mimFloor(g) {
  g.save();
  const rng = mulberry32(777);
  // Wände: Fleisch und Zahnfleisch
  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.rect(R.x, R.y, R.w, R.h); g.clip('evenodd');
  const wg = g.createLinearGradient(0, 0, 0, H); wg.addColorStop(0, '#3a0812'); wg.addColorStop(0.5, '#5a1220'); wg.addColorStop(1, '#3a0812'); g.fillStyle = wg; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,120,150,.18)'; g.lineWidth = 2;
  for (let i = 0; i < 26; i++) { let x = rng() * W, y = rng() * H; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (rng() - 0.5) * 50; y += (rng() - 0.5) * 50; g.lineTo(x, y); } g.stroke(); }
  g.restore();
  // Zahnfleischrand + riesige Zähne oben und unten
  const gum = (y, dir) => { g.fillStyle = '#c84a6a'; g.beginPath(); g.moveTo(R.x - 10, y); for (let x = R.x - 10; x <= R.x + R.w + 10; x += 20) g.quadraticCurveTo(x + 10, y + dir * 12, x + 20, y); g.lineTo(R.x + R.w + 10, y - dir * 30); g.lineTo(R.x - 10, y - dir * 30); g.closePath(); g.fill(); g.strokeStyle = OL; g.lineWidth = 1.5; g.stroke(); };
  gum(R.y + 6, 1); gum(R.y + R.h - 6, -1);
  const tooth = (x, y, w, h, dir) => { g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x - w * 0.45, y + dir * h * 0.7, x, y + dir * h); g.quadraticCurveTo(x + w * 0.45, y + dir * h * 0.7, x + w / 2, y); g.closePath();
    const tg = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); tg.addColorStop(0, '#d8ccb0'); tg.addColorStop(0.4, '#fff8e8'); tg.addColorStop(1, '#c8b898'); g.lineWidth = 1.4; fs(g, tg, OL);
    g.strokeStyle = 'rgba(120,100,70,.35)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x - w * 0.15, y + dir * 3); g.quadraticCurveTo(x - w * 0.1, y + dir * h * 0.5, x, y + dir * h * 0.8); g.stroke(); };
  // Boden: Gaumen mit Goldschatz
  g.save(); g.beginPath(); g.rect(R.x, R.y + 20, R.w, R.h - 40); g.clip();
  const fg = g.createRadialGradient(MIM_CX, MIM_CY, 30, MIM_CX, MIM_CY, R.h * 0.75); fg.addColorStop(0, '#8a2a3e'); fg.addColorStop(1, '#3a0a16'); g.fillStyle = fg; g.fillRect(R.x, R.y, R.w, R.h);
  // Gaumenfalten
  g.strokeStyle = 'rgba(30,0,8,.35)'; g.lineWidth = 3; for (let y = R.y + 60; y < R.y + R.h - 40; y += 46) { g.beginPath(); g.moveTo(R.x, y); for (let x = R.x; x <= R.x + R.w; x += 30) g.quadraticCurveTo(x + 15, y + Math.sin(x * 0.03 + y) * 8 + 6, x + 30, y); g.stroke(); }
  // Fleisch-Flecken, Adern und nasse Glanzstellen
  for (let i = 0; i < 40; i++) { const x = R.x + rng() * R.w, y = R.y + 30 + rng() * (R.h - 60), r = 10 + rng() * 26; const bg = g.createRadialGradient(x, y, 0, x, y, r); bg.addColorStop(0, `rgba(${rng() < 0.5 ? '160,40,70' : '60,6,20'},.35)`); bg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = bg; g.fillRect(x - r, y - r, r * 2, r * 2); }
  const vein = (x, y, a, len, w, d) => { g.strokeStyle = `rgba(90,10,40,${0.5 - d * 0.12})`; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); let cx = x, cy = y; for (let j = 0; j < 5; j++) { a += (rng() - 0.5) * 0.8; cx += Math.cos(a) * len / 5; cy += Math.sin(a) * len / 5; g.lineTo(cx, cy); if (d < 2 && rng() < 0.35) vein(cx, cy, a + (rng() < 0.5 ? 0.9 : -0.9), len * 0.5, w * 0.6, d + 1); } g.stroke(); g.strokeStyle = `rgba(200,60,110,${0.25 - d * 0.06})`; g.lineWidth = w * 0.35; g.stroke(); };
  for (let i = 0; i < 12; i++) vein(R.x + rng() * R.w, R.y + 40 + rng() * (R.h - 80), rng() * TAU, 60 + rng() * 60, 2.2, 0);
  g.fillStyle = 'rgba(255,200,215,.16)'; for (let i = 0; i < 26; i++) { const x = R.x + rng() * R.w, y = R.y + 40 + rng() * (R.h - 80); ell(g, x, y, 4 + rng() * 9, 1.5 + rng() * 2.5); }
  // Schatzhaufen
  const pile = (x, y, s) => {
    g.fillStyle = 'rgba(0,0,0,.3)'; ell(g, x, y + 4 * s, 30 * s, 9 * s);
    g.beginPath(); g.moveTo(x - 30 * s, y + 3 * s); g.quadraticCurveTo(x - 12 * s, y - 22 * s, x, y - 20 * s); g.quadraticCurveTo(x + 14 * s, y - 22 * s, x + 30 * s, y + 3 * s); g.closePath();
    const pg = g.createLinearGradient(0, y - 22 * s, 0, y + 3 * s); pg.addColorStop(0, '#ffe27a'); pg.addColorStop(1, '#b07a12'); g.lineWidth = 1.3; fs(g, pg, '#5a3a06');
    for (let i = 0; i < 14; i++) { const cx = x + (rng() - 0.5) * 50 * s, cy = y - rng() * 16 * s; if (Math.abs(cx - x) > 26 * s - (y - cy) * 0.6) continue; g.beginPath(); g.ellipse(cx, cy, 3.4 * s, 2.2 * s, 0, 0, TAU); fs(g, '#ffd34d', '#8a5a0a'); }
    if (rng() < 0.6) { g.fillStyle = ['#5ad0ff', '#ff4a6a', '#7aff8a', '#c27bff'][(rng() * 4) | 0]; g.beginPath(); const gx = x + (rng() - 0.5) * 20 * s, gy = y - 12 * s; g.moveTo(gx, gy - 4 * s); g.lineTo(gx + 3 * s, gy); g.lineTo(gx, gy + 3 * s); g.lineTo(gx - 3 * s, gy); g.closePath(); g.fill(); g.strokeStyle = OL; g.lineWidth = 0.8; g.stroke(); }
    if (rng() < 0.4) { const gx = x + (rng() - 0.5) * 30 * s, gy = y - 16 * s; g.fillStyle = '#e0a020'; g.strokeStyle = OL; g.lineWidth = 1; g.beginPath(); g.moveTo(gx - 5 * s, gy - 10 * s); g.lineTo(gx + 5 * s, gy - 10 * s); g.lineTo(gx + 3 * s, gy - 2 * s); g.lineTo(gx - 3 * s, gy - 2 * s); g.closePath(); g.fill(); g.stroke(); g.fillRect(gx - 1, gy - 2 * s, 2, 4 * s); g.fillRect(gx - 4 * s, gy + 2 * s, 8 * s, 1.6 * s); }
  };
  const spots = [[R.x + 50, R.y + 90, 1.1], [R.x + R.w - 55, R.y + 100, 1.2], [R.x + 40, R.y + R.h * 0.55, 0.9], [R.x + R.w - 45, R.y + R.h * 0.6, 1], [R.x + 70, R.y + R.h - 70, 1.15], [R.x + R.w - 70, R.y + R.h - 80, 0.95], [R.x + R.w * 0.28, R.y + 70, 0.7], [R.x + R.w * 0.72, R.y + 66, 0.75]];
  for (const [x, y, s] of spots) pile(x, y, s);
  // verstreute Münzen
  for (let i = 0; i < 70; i++) { const x = R.x + 20 + rng() * (R.w - 40), y = R.y + 40 + rng() * (R.h - 80); if (Math.abs(x - MIM_CX) < 80 && y > MIM_CY - 30) continue; g.beginPath(); g.ellipse(x, y, 3, 2, 0, 0, TAU); g.lineWidth = 0.8; fs(g, '#e8b830', '#6a4206'); }
  g.restore();
  for (let x = R.x + 14; x < R.x + R.w; x += 34) { const big = ((x / 34) | 0) % 3 === 0; tooth(x + rng() * 6, R.y + 10, big ? 30 : 22, big ? 46 : 30, 1); tooth(x + 17 + rng() * 6, R.y + R.h - 10, big ? 28 : 20, big ? 40 : 26, -1); }
  g.restore();
}

/* Lebendige Riesenzunge im Schatzschlund (jedes Bild neu gezeichnet) */
function mimDrawArenaTongue() {
  const g = ctx, t = time, cx = MIM_CX, top = MIM_CY - 34 + Math.sin(t * 1.3) * 6, bot = R.y + R.h - 14, N = 14, L = [], Rr = [];
  for (let i = 0; i <= N; i++) {
    const k = i / N, y = bot + (top - bot) * k, sw = Math.sin(k * 3.2 - t * 1.8) * 14 * k + Math.sin(t * 0.9) * 8 * k * k;
    const wdt = (72 - 22 * k * k) * (1 + Math.sin(t * 2.4 - k * 4) * 0.05);
    L.push([cx + sw - wdt, y]); Rr.push([cx + sw + wdt, y]);
  }
  // runde Spitze: Halbellipse über dem letzten Querschnitt
  const tx = (L[N][0] + Rr[N][0]) / 2, tr = (Rr[N][0] - L[N][0]) / 2, ty = L[N][1], tip = [];
  for (let i = 1; i < 12; i++) { const a = Math.PI + i * Math.PI / 12; tip.push([tx + Math.cos(a) * tr, ty + Math.sin(a) * tr * 0.85]); }
  const P = L.concat(tip, Rr.slice().reverse());
  g.save();
  g.fillStyle = 'rgba(30,0,10,.35)'; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x + 4, y + 6) : g.moveTo(x + 4, y + 6)); g.closePath(); g.fill();
  g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath();
  const tg = g.createLinearGradient(cx - 80, 0, cx + 80, 0); tg.addColorStop(0, '#6a1630'); tg.addColorStop(0.3, '#a8385a'); tg.addColorStop(0.5, '#b84a6a'); tg.addColorStop(0.7, '#a8385a'); tg.addColorStop(1, '#6a1630');
  g.fillStyle = tg; g.fill(); g.strokeStyle = 'rgba(60,0,20,.8)'; g.lineWidth = 2; g.stroke();
  g.save(); g.clip();
  // Mittelfurche
  g.strokeStyle = 'rgba(120,20,55,.6)'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= N; i++) { const x = (L[i][0] + Rr[i][0]) / 2, y = L[i][1]; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  // Papillen, wandern mit der Welle
  g.fillStyle = 'rgba(255,200,215,.45)';
  for (let i = 0; i < N; i++) for (let j = 0; j < 6; j++) { const k = (j + 0.5) / 6, x = L[i][0] + (Rr[i][0] - L[i][0]) * k + Math.sin(i * 3 + j) * 3, y = L[i][1] - 6 + ((i * 7 + j * 3) % 5) * 2; if (Math.abs(k - 0.5) > 0.08) circ(g, x, y, 1.4); }
  // nasser Glanz
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,190,210,${0.1 + Math.sin(t * 2) * 0.04})`; g.lineWidth = 5;
  g.beginPath(); for (let i = 2; i < N - 1; i++) { const x = L[i][0] + (Rr[i][0] - L[i][0]) * 0.3, y = L[i][1]; i > 2 ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.restore(); g.restore();
}
{
  const _dlf = drawLiveFloor;
  drawLiveFloor = function () { _dlf.apply(this, arguments); try { if (mimInWorld()) mimDrawArenaTongue(); } catch (err) { } };
}
const MIM_WAVES = [
  ['truhling', 'truhling', 'beutelbeisser', 'truhling', 'beutelbeisser'],
  ['kistenwaechter', 'truhling', 'beutelbeisser', 'truhling', 'beutelbeisser', 'truhling'],
  ['kistenwaechter', 'kistenwaechter', 'beutelbeisser', 'truhling', 'truhling', 'beutelbeisser'],
  ['gierschlund', 'truhling', 'truhling'],
];
function mimSpawn(type, x, y) {
  const e = spawnEnemy(type, x, y, 0.7); mimCoinBurst(x, y, type === 'gierschlund' ? 2.4 : 0.9);
  if (type === 'gierschlund') { e.open = 0.2; e.t = 2.2; }
  return e;
}
function mimUpdate(dt) {
  const S = run.secret;
  if (Math.random() < dt * 3) amb.push({ k: 'sparkle', x: rand(R.x + 20, R.x + R.w - 20), y: rand(R.y + 40, R.y + R.h - 40), vx: 0, vy: rand(-26, -8), life: 1.2, max: 1.2, col: MIM_GOLD });
  if (S.done) {
    if (S.ret) {
      const R_ = S.ret; R_.age += dt;
      const inside = Math.hypot(p.x - MIM_CX, p.y - MIM_CY) < 42 && R_.age > 1;
      if (inside) { R_.t += dt; if (R_.t > 1.1 && !fadeDir) { fadeDir = 1; fadeCb = mimLeave; R_.t = -99; } } else if (R_.t > 0) R_.t = Math.max(0, R_.t - dt * 2);
    } else if ((S.lootT += dt) > 2.4) { S.ret = { t: 0, age: 0 }; sfx('door'); toast('{check} Der Schlund würgt – stell dich ins Licht in der Mitte!', '#ffe9a0'); }
    return;
  }
  if (enemies.some(e => !e.passive && e.hp > 0)) return;
  S.t -= dt; if (S.t > 0) return;
  if (S.wave >= MIM_WAVES.length) { mimReward(); S.done = true; return; }
  const wv = MIM_WAVES[S.wave++], P = mimPts();
  wv.forEach((type, i) => { const [x, y] = type === 'gierschlund' ? [MIM_CX, MIM_CY - 30] : P[(i * 2 + S.wave) % 6]; mimSpawn(type, x, y); });
  sfx('alarm'); shake = Math.max(shake, 6);
  toast(S.wave === MIM_WAVES.length ? '{skull} Gierschlund, der König der Truhen, schnappt zu!' : `{chest} Welle ${S.wave}/${MIM_WAVES.length}: Die Schätze erwachen!`, S.wave === MIM_WAVES.length ? MIM_PINK : MIM_GOLD);
  S.t = 1.3;
}
const MIM_LOOT = ['waffe', 'kosmetik'];
function mimHas(k) { return k === 'waffe' ? !!(save.mimWeapon || save.inv.some(i => i.type === MIM_K)) : (save.cosm || []).includes(MIM_C); }
function mimReward() {
  const ch = run.endless ? 20 : run.ch, cx = MIM_CX, cy = MIM_CY;
  mimCoinBurst(cx, cy, 3); shake = 12; sfx('chest'); sfx('level');
  for (let i = 0; i < 26; i++) dropPickup('gold', cx + rand(-40, 40), cy + rand(-26, 26), Math.round((7 + ch * 3) * (p.goldMul || 1)));
  const gems = 14 + Math.min(ch, 30) * 3; run.gems += gems; addText(cx, cy - 60, `+${gems} {gem}`, '#8fe6ff', true);
  dropPickup('chest', cx - 50, cy, rollTier([0, 20, 50, 30]));
  dropPickup('chest', cx + 50, cy, rollTier([10, 40, 40, 10]));
  dropPickup('chest', cx, cy + 40, rollTier([30, 40, 30, 0]));
  save.slotCoins = (save.slotCoins || 0) + 3; addText(cx, cy - 84, '+3 {lcoin} Glücksmünzen', '#ffd34d', true);
  // sehr seltene Beute: 30 % auf ein fehlendes Teil (Waffe 60, Kosmetik 40); alles gesammelt → 10 % auf eine weitere Waffe
  const miss = MIM_LOOT.filter(k => !mimHas(k)), W8 = { waffe: 60, kosmetik: 40 };
  let next = null;
  if (miss.length && Math.random() < 0.3) { let r = Math.random() * miss.reduce((a, k) => a + W8[k], 0); for (const k of miss) { r -= W8[k]; if (r <= 0) { next = k; break; } } next = next || miss[0]; }
  if (!miss.length && Math.random() < 0.1) next = 'waffe';
  if (miss.length && !next) toast('{chest} Gierschlund hatte diesmal nur Gold im Bauch …', '#ffe9a0');
  if (next === 'waffe') {
    save.mimWeapon = true; const it = { uid: save.nextUid++, type: MIM_K, rar: 4, lvl: 1 }; dropWeapon(cx, cy - 24, it);
    effects.push({ type: 'ring', x: cx, y: cy, r: 220, life: 1, max: 1, col: MIM_RGB });
    toast('{blade} GIERSCHLUND! Eine Waffe, die zubeißt und Gold ausspuckt.', MIM_GOLD);
  } else if (next === 'kosmetik') {
    save.cosm = save.cosm || []; save.cosm.push(MIM_C); effects.push({ type: 'ring', x: p.x, y: p.y, r: 170, life: 1, max: 1, col: MIM_RGB });
    toast('{star} NEUE KOSMETIK: Truhenrucksack, ein kleiner Mimic reist auf deinem Rücken mit!', MIM_GOLD);
  }
  toast('{check} Gierschlund ist besiegt! Der Schatzschlund erschlafft …', '#ffe9a0');
  persist();
}
function mimLeave() {
  const S = run.secret, s = S.snap;
  for (const k of pickups) { if (k.type === 'gold') run.gold += k.val; else if (k.type === 'weapon' && k.item) collectWeapon(k.item); else if (k.type === 'chest') s.pickups.push(Object.assign(k, { x: s.px + rand(-30, 30), y: s.py - 30, t: 0 })); }
  CH = s.CH; obstacles = s.obstacles; torches = s.torches; floorCanvas = s.floorCanvas; hazards = []; roomZones = s.roomZones; glowProps = s.glowProps; emitters = s.emitters; lights = s.lights; decals = s.decals; critters = s.critters;
  enemies = []; pshots = []; ebullets = []; pickups = s.pickups; parts = []; texts = []; effects = []; amb = [];
  // die Bosstruhe gibt es trotzdem – jetzt ganz brav
  const c = s.chest; if (c) { delete c.mim; c.mimR = 1; c.x = s.px; c.y = s.py - 40; c.vx = 0; c.vy = 0; c.t = 0; pickups.push(c); }
  roomCleared = s.roomCleared; run.secret = null; MIM.fx.length = 0;
  p.x = s.px; p.y = s.py; p.inv = 1.2;
  mimCoinBurst(p.x, p.y, 1.4); sfx('level');
  toast('{door} Ausgespuckt! Die Bosstruhe ist jetzt ganz zahm.', '#ffe9a0');
  persist();
}
function drawMimWorld() {
  const S = run.secret, g = ctx, pulse = 0.5 + Math.sin(time * 1.8) * 0.3;
  // Spawn-Punkte: kleine Münzwirbel
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const [x, y] of mimPts()) { g.globalAlpha = 0.2 + pulse * 0.2; g.drawImage(glowSpr(MIM_GOLD), x - 26, y - 20, 52, 40); }
  g.globalAlpha = 1; g.restore();
  if (S.ret) {
    const a = clamp(S.ret.age, 0, 1), k = clamp(S.ret.t / 1.1, 0, 1);
    g.save(); g.globalCompositeOperation = 'lighter';
    const lg = g.createLinearGradient(0, MIM_CY - 260, 0, MIM_CY + 20); lg.addColorStop(0, 'rgba(255,240,180,0)'); lg.addColorStop(1, `rgba(255,230,150,${0.55 * a})`);
    g.fillStyle = lg; g.beginPath(); g.moveTo(MIM_CX - 30, MIM_CY - 260); g.lineTo(MIM_CX + 30, MIM_CY - 260); g.lineTo(MIM_CX + 48, MIM_CY + 10); g.lineTo(MIM_CX - 48, MIM_CY + 10); g.closePath(); g.fill();
    g.globalAlpha = a * (0.6 + pulse * 0.3); g.drawImage(glowSpr('#fff2b0'), MIM_CX - 60, MIM_CY - 44, 120, 88);
    g.restore();
    g.strokeStyle = `rgba(255,230,150,${0.8 * a})`; g.lineWidth = 2.5; g.beginPath(); g.ellipse(MIM_CX, MIM_CY, 42, 26, 0, 0, TAU); g.stroke();
    if (k > 0) { g.strokeStyle = '#fff6c0'; g.lineWidth = 4; g.beginPath(); g.ellipse(MIM_CX, MIM_CY, 42, 26, 0, -Math.PI / 2, -Math.PI / 2 + k * TAU); g.stroke(); }
  }
}
function mimDrawFx(dt) {
  for (let i = MIM.fx.length - 1; i >= 0; i--) {
    const f = MIM.fx[i]; f.t += dt; if (f.t > f.life) { MIM.fx.splice(i, 1); continue; }
    const k = f.t / f.life;
    if (f.k === 'suck') { const x = f.x + (f.tx - f.x) * k * k, y = f.y + (f.ty - f.y) * k * k; ctx.fillStyle = `rgba(255,220,120,${0.8 * (1 - k)})`; circ(ctx, x, y, 2.4 * (1 - k * 0.5)); }
    else if (f.k === 'chomp') { // Biss der Waffe
      const o = Math.max(0, 1 - Math.abs(k - 0.4) * 2.5); ctx.save(); ctx.translate(f.x, f.y); ctx.globalAlpha = 1 - Math.max(0, k - 0.6) * 2.5; ctx.scale(f.s, f.s);
      drawMimicBox(ctx, 34, 14, MIM_PAL.gold, time, { open: k < 0.4 ? k * 2.5 : Math.max(0, 1 - (k - 0.4) * 5), look: 0, eye: 1, noIdle: true }); ctx.restore();
    }
  }
}
{
  let last = 0;
  const _su = secretUpdate; secretUpdate = function (dt) { return run.secret && run.secret.mimic ? mimUpdate(dt) : _su(dt); };
  const _ds = drawSecret; drawSecret = function () { return run.secret && run.secret.mimic ? drawMimWorld() : _ds(); };
  const _ls = leaveSecret; leaveSecret = function () { return run.secret && run.secret.mimic ? mimLeave() : _ls(); };
  const _sr = startRun; startRun = function () { MIM.wake = null; MIM.lock = false; MIM.fx.length = 0; return _sr.apply(this, arguments); };
  const _br = buildRoom; buildRoom = function () { MIM.lock = false; MIM.wake = null; return _br.apply(this, arguments); };
  const _rd = runeDraw;
  runeDraw = function () { _rd.apply(this, arguments); try { if (run && MIM.fx.length) { const n = performance.now(), dt = Math.min(0.05, (n - (last || n)) / 1000); last = n; mimDrawFx(dt); } else last = 0; } catch (err) { } };
}

/* ---------- Waffe: Gierschlund ---------- */
{
  const B = WTYPES.hammer;
  const w = Object.assign({}, B, { name: 'Gierschlund', cls: 'Wurfwaffe',
    desc: 'Eine lebende Truhenkeule mit Zähnen · Treffer spucken manchmal Gold aus · jeder 5. Wurf (mit Truhenrucksack jeder 3.) beißt zu: Biss mit Flächenschaden und Goldregen',
    ic: `{w_${MIM_K}}`, base: 'hammer', tint: MIM_GOLD, slot: true, mim: true, col: MIM_GOLD });
  w.atk = +(B.atk * 1.35).toFixed(3); w.aspd = +(B.aspd * 1.25).toFixed(3); w.crit = 0.1;
  WTYPES[MIM_K] = w; LEGEND_NAMES[MIM_K] = w.name; MYTHIC_NAMES[MIM_K] = w.name;
  if (typeof MY_THEME !== 'undefined') MY_THEME[MIM_K] = { col: MIM_GOLD, name: 'Truhengold' };
  WF[MIM_K] = g => { // Griff unten, Truhenkopf oben
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.55; g.drawImage(glowSpr(MIM_GOLD), -16, -30, 32, 32); g.restore();
    // Griff: Knochen mit Goldwicklung
    rr(g, -1.8, -4, 3.6, 17, 1.4); g.lineWidth = 1; fs(g, '#e8dcc0', OL);
    g.strokeStyle = '#c8901a'; g.lineWidth = 1; for (let y = 0; y < 12; y += 2.4) ln(g, -1.6, y, 1.6, y + 1);
    g.beginPath(); g.arc(0, 14, 2.6, 0, TAU); fs(g, '#e8dcc0', OL);
    // Kopf: kleine Truhe mit offenem Maul
    g.save(); g.translate(0, -10); g.scale(0.5, 0.5);
    drawMimicBox(g, 26, 13, MIM_PAL.gold, (typeof time !== 'undefined' ? time : 0), { open: 0.55 + Math.sin((typeof time !== 'undefined' ? time : 0) * 3) * 0.1, look: -Math.PI / 2, eye: 1, legs: null, noIdle: true });
    g.restore();
  };
}
function mimOn() { if (!p || !save || !save.inv) return false; const it = equippedItem(); return !!(it && it.type === MIM_K); }
function mimSet() { return save.cosmOn === MIM_C; }
{
  const _fv = fireVolley;
  fireVolley = function (t) {
    const n0 = pshots.length, r = _fv.apply(this, arguments);
    try {
      if (!fireVolley.mir && mimOn() && t && state === 'play') {
        p.mimN = (p.mimN || 0) + 1;
        if (p.mimN >= (mimSet() ? 3 : 5)) { p.mimN = 0; for (let i = n0; i < pshots.length; i++) if (pshots[i].kind === MIM_K) { pshots[i].mimBite = true; break; } }
      }
    } catch (err) { }
    return r;
  };
  const _he = hitEnemy;
  hitEnemy = function (e, s) {
    const ex = e && e.x, ey = e && e.y, r = _he.apply(this, arguments);
    try {
      if (s && s.kind === MIM_K && e) {
        if (Math.random() < 0.2) dropPickup('gold', ex, ey, Math.max(1, Math.round((2 + (run ? Math.min(run.ch, 20) : 1)) * (p.goldMul || 1))));
        if (s.mimBite && !s.mimBit) {
          s.mimBit = true; const pd = playerDamage(), d = pd.d * 1.6;
          for (const o of enemies) if (o.hp > 0 && Math.hypot(o.x - ex, o.y - ey) < 72) damageEnemy(o, d, pd.crit);
          MIM.fx.push({ k: 'chomp', x: ex, y: ey - 6, t: 0, life: 0.45, s: 1.6 });
          for (let i = 0; i < 3; i++) dropPickup('gold', ex, ey, Math.max(1, Math.round((2 + (run ? Math.min(run.ch, 20) : 1)) * (p.goldMul || 1))));
          mimCoinBurst(ex, ey, 0.8); shake = Math.max(shake, 3); sfx('chest');
        }
      }
    } catch (err) { }
    return r;
  };
  const _dsh = drawShot;
  drawShot = function (s) {
    if (!s || !s.mimBite || s.mimBit) return _dsh.apply(this, arguments);
    try { // fliegender Mini-Mimic, der das Maul auf- und zuklappt
      const a = Math.atan2(s.vy, s.vx);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.7; ctx.drawImage(glowSpr(MIM_GOLD), s.x - 24, s.y - 30, 48, 48); ctx.restore();
      ctx.save(); ctx.translate(s.x, s.y - 6); ctx.scale(Math.cos(a) < 0 ? -1.1 : 1.1, 1.1);
      drawMimicBox(ctx, 22, 11, MIM_PAL.gold, time, { open: 0.3 + Math.abs(Math.sin(time * 16)) * 0.7, look: 0, eye: 1, legs: time * 14 });
      ctx.restore();
    } catch (err) { return _dsh.apply(this, arguments); }
  };
}

/* ---------- Kosmetik: Truhenrucksack ---------- */
if (typeof COSM !== 'undefined') Object.assign(COSM, {
  [MIM_C]: { m: 'loki', boss: 'mimic', rar: 4, name: 'Truhenrucksack', desc: 'Ein kleiner Mimic reist auf deinem Rücken mit – schnappt, sabbert Gold und zwinkert',
    front(g, t) { // sitzt auf der linken Schulter
      const cyc = t % 4, open = cyc > 3.1 ? Math.sin((cyc - 3.1) / 0.9 * Math.PI) : 0.15 + Math.sin(t * 3) * 0.07, blink = (t % 3.3) < 0.12 ? 0.05 : 1;
      g.save(); g.translate(-16, -6 + Math.abs(Math.sin(t * 4)) * -0.8); g.rotate(-0.1);
      drawMimicBox(g, 13, 7, MIM_PAL.gold, t, { open, look: -0.4, eye: blink, eyeR: 2.1, legs: null, tongue: open > 0.6 ? { a: -Math.PI * 0.75 + Math.sin(t * 9) * 0.2, len: 8 } : null });
      g.restore();
      if (open > 0.5 && GFX.particles !== 0 && Math.random() < 0.15) { g.fillStyle = '#ffd34d'; circ(g, -16 + Math.random() * 4, -9 - Math.random() * 5, 0.9); }
    } },
});
{ const _ks = typeof ksSource === 'function' ? ksSource : null; if (_ks) ksSource = function (id) { const C = COSM[id]; if (C && C.boss === 'mimic') return '{skull} Belohnung aus dem Schatzschlund'; return _ks.apply(this, arguments); }; }

/* ---------- Cheat-Menü ---------- */
if (typeof ch2CollHtml === 'function') {
  const _ch = ch2CollHtml;
  ch2CollHtml = function () { return _ch.apply(this, arguments) + `<div class="row"><span class="grow">{chest} Mimic: nächste Bosstruhe wird lebendig</span><button class="btn mini ${save.mimForce ? 'green' : 'blue'}" id="c2_mimf">${save.mimForce ? 'Aktiv' : 'Erzwingen'}</button></div><div class="row"><span class="grow">{blade} Gierschlund (mythisch)</span><button class="btn mini blue" id="c2_mimw">Geben</button></div>`; };
  const _cb = ch2BindColl;
  ch2BindColl = function (root) {
    _cb.apply(this, arguments);
    const f = $('c2_mimf'); if (f) f.onclick = () => { save.mimForce = !save.mimForce; persist(); f.textContent = save.mimForce ? 'Aktiv' : 'Erzwingen'; f.className = 'btn mini ' + (save.mimForce ? 'green' : 'blue'); toast(save.mimForce ? '{chest} Die nächste Bosstruhe wird lebendig!' : 'Mimic wieder zufällig', MIM_GOLD); };
    const b = $('c2_mimw'); if (b) b.onclick = () => { addToInv({ uid: save.nextUid++, type: MIM_K, rar: 4, lvl: 1 }); persist(); sfx('loot'); toast('{blade} Gierschlund liegt im Waffenlager', MIM_GOLD); };
  };
}
