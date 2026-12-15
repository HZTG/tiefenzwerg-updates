/* ===== Tiefenzwerg – begehbare Raum-Zonen, Buffs & Gegner-Markierung (v2.0) ===== */
let roomZones = [];
const ZONE_TIME = 1.4;               // so lange muss man im Kreis stehen
const BIF_BUFFS = [
  { k: 'gold', name: 'Goldsegen',     txt: 'Doppeltes Gold',        dur: 45, col: '#ffd34d' },
  { k: 'dmg',  name: 'Asgards Kraft', txt: '+35 % Schaden',         dur: 30, col: '#ff8a5a' },
  { k: 'aspd', name: 'Heimdalls Eile', txt: '+35 % Angriffstempo',  dur: 30, col: '#8ac8ff' },
  { k: 'luck', name: 'Freyjas Glück', txt: '+20 % Krit-Chance',     dur: 30, col: '#ff9ae0' },
];
const RAINBOW6 = ['#ff5a5a', '#ffb03a', '#ffe95a', '#6ae06a', '#5ab0ff', '#b07aff'];
let bifBeam = null;                   // laufende Strahl-Animation

function inZone(z) { return ((p.x - z.x) / z.rx) ** 2 + ((p.y - z.y) / z.ry) ** 2 < 1; }
function onLava(z) {
  if (p.x > z.bx0 && p.x < z.bx1) return false;           // Brücke ist sicher
  const i = clamp(Math.round((p.x - R.x) / 6), 0, z.ys.length - 1);
  return Math.abs(p.y - z.ys[i]) < z.w / 2 + 2;
}

/* ---------- Logik ---------- */
const _z_runeUpdate = runeUpdate;
runeUpdate = function (dt) {
  _z_runeUpdate(dt);
  if (!run || !p || state !== 'play') return;
  for (const z of roomZones) {
    if (z.type === 'lava') {
      if (onLava(z)) {
        z.tick = (z.tick || 0) - dt;
        if (z.tick <= 0) { z.tick = 0.45; if (p.inv <= 0) addText(p.x, p.y - 40, 'Lava!', '#ff8a3a', true); hurtPlayer(Math.max(8, p.maxHp * 0.07)); }
        if (Math.random() < dt * 14) amb.push({ k: 'ember', x: p.x + rand(-8, 8), y: p.y + 10, vx: rand(-10, 10), vy: rand(-60, -30), life: 0.6, max: 0.6 });
      }
      continue;
    }
    if (z.used) continue;
    if (inZone(z)) {
      z.t += dt;
      if (Math.random() < dt * 10) amb.push(z.type === 'shroom'
        ? { k: 'spore', x: z.x + rand(-30, 30), y: z.y + rand(-15, 15), vx: rand(-6, 6), vy: rand(-30, -15), life: 1.2, max: 1.2, col: CH.mush || '#9cff7a' }
        : { k: 'sparkle', x: z.x + rand(-30, 30), y: z.y + rand(-30, 30), vx: 0, vy: -40, life: 0.8, max: 0.8, col: pick(RAINBOW6) });
      if (z.t >= ZONE_TIME) { z.used = true; z.type === 'shroom' ? shroomReward(z) : bifrostStart(z); }
    } else z.t = Math.max(0, z.t - dt * 2);
  }
  if (run.buff) { run.buff.t -= dt; if (run.buff.t <= 0) { toast(`{clock} ${run.buff.name} ist verflogen.`, '#c9b38c'); run.buff = null; } }
  if (bifBeam) { bifBeam.t += dt; if (!bifBeam.hit && bifBeam.t >= 0.55) bifrostHit(); if (bifBeam.t > 2.2) bifBeam = null; }
};
function shroomReward(z) {
  const gems = 3 + run.ch * 2;
  run.gems += gems;
  addText(z.x, z.y - 50, `+${gems} {gem}`, '#8fe6ff', true);
  spark(z.x, z.y, CH.mush || '#9cff7a', 30, 220, 4, 0.9);
  effects.push({ type: 'ring', x: z.x, y: z.y, r: 90, life: 0.6, max: 0.6, col: hexRgb(CH.mush || '#9cff7a') });
  for (let i = 0; i < 40; i++) amb.push({ k: 'spore', x: z.x + rand(-40, 40), y: z.y + rand(-25, 25), vx: rand(-20, 20), vy: rand(-70, -30), life: rand(1, 2), max: 2, col: CH.mush || '#9cff7a' });
  toast(`{star} Der Pilzring schenkt dir eine Stufe und ${gems} Juwelen!`, '#9be070');
  sfx('level');
  addXp((p.xpNext - p.xp) / (p.xpMul || 1) + 0.5);
}
function bifrostStart(z) {
  bifBeam = { x: z.x, y: z.y, t: 0, hit: false };
  sfx('alarm'); shake = Math.max(shake, 4);
}
function bifrostHit() {
  const b = bifBeam; b.hit = true;
  const B = pick(BIF_BUFFS);
  run.buff = { k: B.k, name: B.name, txt: B.txt, t: B.dur, max: B.dur, col: B.col };
  p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.25 * (p.healMul || 1));
  shake = Math.max(shake, 12); hitStop = 0.08;
  for (let i = 0; i < 6; i++) effects.push({ type: 'ring', x: b.x, y: b.y, r: 50 + i * 22, life: 0.5 + i * 0.08, max: 0.5 + i * 0.08, col: hexRgb(RAINBOW6[i]) });
  for (let i = 0; i < 50; i++) { const a = rand(0, TAU), s = rand(80, 320); parts.push({ x: b.x, y: b.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.6, life: 0.8, max: 0.8, col: pick(RAINBOW6), size: rand(2, 4) }); }
  addDecal(b.x, b.y, 30, '#1a1430');
  toast(`{star} Bifröst! ${B.name}: ${B.txt} für ${B.dur} s (+25 % Leben)`, B.col);
  sfx('level'); sfx('boom');
}

/* ---------- Buff-Wirkung ---------- */
const _z_playerDamage = playerDamage;
playerDamage = function () {
  if (run && run.buff && run.buff.k === 'luck') { const c = p.crit; p.crit = Math.min(1, c + 0.2); const r = _z_playerDamage(); p.crit = c; return r; }
  const r = _z_playerDamage();
  if (run && run.buff && run.buff.k === 'dmg') r.d *= 1.35;
  return r;
};
const _z_berserkMul = berserkMul;
berserkMul = function () { return _z_berserkMul() * (run && run.buff && run.buff.k === 'aspd' ? 1.35 : 1); };
const _z_dropPickup = dropPickup;
dropPickup = function (type, x, y, val) { if (type === 'gold' && run && run.buff && run.buff.k === 'gold') val *= 1 + (run.buff.st || 1); return _z_dropPickup(type, x, y, val); };

/* ---------- Zeichnen (Welt) ---------- */
const _z_runeDraw = runeDraw;
runeDraw = function () {
  for (const z of roomZones) {
    if (z.type === 'lava') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.12 + Math.sin(time * 3) * 0.06; ctx.strokeStyle = '#ff8a2a'; ctx.lineWidth = z.w * 0.7;
      ctx.beginPath(); z.ys.forEach((y, i) => { const x = R.x + i * 6; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.restore();
      continue;
    }
    const f = clamp(z.t / ZONE_TIME, 0, 1);
    if (z.used) { if (z.type === 'shroom') { ctx.fillStyle = 'rgba(0,0,0,.25)'; ell(ctx, z.x, z.y, z.rx + 8, z.ry + 8); } continue; }
    ctx.save();
    if (z.type === 'shroom') {
      const c = hexRgb(CH.mush || '#9cff7a');
      ctx.strokeStyle = `rgba(${c},${0.35 + Math.sin(time * 3) * 0.2})`; ctx.lineWidth = 2; ctx.setLineDash([5, 5]); ctx.lineDashOffset = -time * 12;
      ctx.beginPath(); ctx.ellipse(z.x, z.y, z.rx + 6, z.ry + 6, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      if (f > 0) { ctx.strokeStyle = `rgb(${c})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(z.x, z.y, z.rx + 6, z.ry + 6, 0, -Math.PI / 2, -Math.PI / 2 + TAU * f); ctx.stroke(); }
    } else {
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 6; i++) {
        const a = time * 1.5 + i * TAU / 6;
        ctx.fillStyle = RAINBOW6[i]; ctx.globalAlpha = 0.5 + f * 0.5; circ(ctx, z.x + Math.cos(a) * 44, z.y + Math.sin(a) * 44, 3 + f * 2);
      }
      ctx.globalAlpha = 0.12 + f * 0.35 + Math.sin(time * 4) * 0.05;
      const g = ctx.createRadialGradient(z.x, z.y, 4, z.x, z.y, 50); g.addColorStop(0, '#fff8e0'); g.addColorStop(1, 'rgba(255,248,224,0)'); ctx.fillStyle = g; circ(ctx, z.x, z.y, 50);
      if (f > 0) { ctx.globalAlpha = 1; ctx.lineWidth = 4; for (let i = 0; i < 6; i++) { ctx.strokeStyle = RAINBOW6[i]; ctx.beginPath(); ctx.arc(z.x, z.y, 54, -Math.PI / 2 + TAU * f * i / 6, -Math.PI / 2 + TAU * f * (i + 1) / 6); ctx.stroke(); } }
    }
    ctx.restore();
    if (f > 0 && f < 1) hudText(z.type === 'shroom' ? 'Bleib im Ring…' : 'Bifröst öffnet sich…', z.x, z.y - z.ry - 18, '800 11px system-ui, sans-serif', z.type === 'shroom' ? '#c8ff9a' : '#fff4c0', 'center');
  }
  _z_runeDraw();
  if (bifBeam) drawBifBeam(bifBeam);
};
/* eigener Regenbogen-Lichtstrahl: Prismensäule fährt herab, Runenring wirbelt, Lichtschock */
function drawBifBeam(b) {
  const t = b.t, down = clamp(t / 0.55, 0, 1), fade = t < 1.4 ? 1 : clamp(1 - (t - 1.4) / 0.8, 0, 1);
  const top = R.y - 70, bottom = top + (b.y - top) * down, wd = 30 + (t > 0.55 ? Math.sin((t - 0.55) * 20) * 4 : 0);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  // äußerer Schein
  const og = ctx.createLinearGradient(b.x - wd * 2, 0, b.x + wd * 2, 0); og.addColorStop(0, 'rgba(255,255,255,0)'); og.addColorStop(0.5, `rgba(255,250,230,${0.35 * fade})`); og.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = og; ctx.fillRect(b.x - wd * 2, top, wd * 4, bottom - top);
  // farbige Bänder, wandern spiralförmig
  for (let i = 0; i < 6; i++) {
    const off = Math.sin(time * 9 + i * 1.05) * wd * 0.55;
    ctx.fillStyle = RAINBOW6[i]; ctx.globalAlpha = 0.55 * fade;
    ctx.fillRect(b.x + off - 3.5, top, 7, bottom - top);
  }
  ctx.globalAlpha = 0.9 * fade; ctx.fillStyle = '#ffffff'; ctx.fillRect(b.x - 4, top, 8, bottom - top);
  if (t > 0.55) {
    const k = t - 0.55;
    // Bodenwirbel aus Runen
    ctx.globalAlpha = fade; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12 + k * 4, r = 36 + k * 30;
      ctx.strokeStyle = RAINBOW6[i % 6]; drawRune(ctx, i, b.x + Math.cos(a) * r, b.y + Math.sin(a) * r * 0.5, 1.3);
    }
    for (let i = 0; i < 3; i++) { ctx.strokeStyle = RAINBOW6[(i * 2 + Math.floor(time * 10)) % 6]; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(b.x, b.y, 40 + k * 120 + i * 18, (40 + k * 120 + i * 18) * 0.45, 0, 0, TAU); ctx.globalAlpha = fade * clamp(1 - k * 0.8, 0, 1); ctx.stroke(); }
    if (k < 0.3) { ctx.globalAlpha = (0.3 - k) * 2.2; ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, W, H); }
    const hg = ctx.createRadialGradient(b.x, b.y, 2, b.x, b.y, 80); hg.addColorStop(0, `rgba(255,255,255,${0.8 * fade})`); hg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = 1; ctx.fillStyle = hg; ctx.fillRect(b.x - 80, b.y - 80, 160, 160);
  }
  ctx.restore();
}

/* ---------- Gegner-Markierung ---------- */
if (GFX.eRing === undefined) GFX.eRing = true;
const _z_drawEnemy = drawEnemy;
drawEnemy = function (e) {
  if (GFX.eRing && !e.under && !e.sleep && !e.elite && !e.champ && e.type !== 'treasure' && e.spawnT <= 0.3) {
    const col = e.boss ? DGR('255,120,40') : DGR('255,70,55'), pulse = 0.8 + Math.sin(time * 4 + e.seed) * 0.2, rx = e.r * 1.2, ry = e.r * 0.48, y = e.y + e.r * 0.8;
    ctx.fillStyle = `rgba(${col},.22)`; ell(ctx, e.x, y, rx, ry);
    ctx.strokeStyle = `rgba(${col},${pulse * 0.3})`; ctx.lineWidth = e.boss ? 8 : 6;
    ctx.beginPath(); ctx.ellipse(e.x, y, rx, ry, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = `rgba(${col},${pulse})`; ctx.lineWidth = e.boss ? 3.2 : 2.4; ctx.stroke();
    // kleine Zielmarke vorne
    ctx.fillStyle = `rgba(${col},${pulse})`; ctx.beginPath(); ctx.moveTo(e.x - 4, y + ry + 1); ctx.lineTo(e.x + 4, y + ry + 1); ctx.lineTo(e.x, y + ry + 6); ctx.closePath(); ctx.fill();
  }
  _z_drawEnemy(e);
};

/* ---------- HUD: aktiver Buff ---------- */
const _z_drawHUD = drawHUD;
drawHUD = function () {
  _z_drawHUD();
  if (!run || !run.buff) return;
  const B = run.buff, x = 14, y = 112, w = 150, f = clamp(B.t / B.max, 0, 1);
  ctx.save();
  ctx.fillStyle = 'rgba(10,6,3,.78)'; rr(ctx, x, y, w, 26, 13); ctx.fill();
  const gr = ctx.createLinearGradient(x, 0, x + w, 0); RAINBOW6.forEach((c, i) => gr.addColorStop(i / 5, c));
  ctx.strokeStyle = gr; ctx.lineWidth = 2; rr(ctx, x, y, w, 26, 13); ctx.stroke();
  ctx.fillStyle = B.col; ctx.globalAlpha = 0.35; rr(ctx, x + 3, y + 3, (w - 6) * f, 20, 10); ctx.fill(); ctx.globalAlpha = 1;
  ctx.restore();
  hudText(`${B.name} · ${Math.ceil(B.t)} s`, x + w / 2, y + 18, '800 11px system-ui, sans-serif', '#fff', 'center');
};

/* ---------- Grafik-Menü: Schalter für die Markierung ---------- */
const _z_gfxPanelHtml = gfxPanelHtml;
gfxPanelHtml = function () {
  const html = _z_gfxPanelHtml();
  const row = `<div class="grow2"><div><b>Gegner-Markierung</b><br><span class="small">Leuchtender Ring unter jedem Gegner</span></div><div class="seg"><button class="${GFX.eRing ? 'on' : ''}" data-g="eRing" data-v='true'>An</button><button class="${GFX.eRing ? '' : 'on'}" data-g="eRing" data-v='false'>Aus</button></div></div>`;
  return html.replace('<div class="sec">Barrierefreiheit</div>', row + '<div class="sec">Barrierefreiheit</div>');
};
