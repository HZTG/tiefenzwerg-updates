'use strict';
/* =====================================================================
   Tiefenzwerg 7.3 – kleine Verbesserungen
   - Götterbaum-Symbol unten: blauer, leuchtender Weltenbaum statt Hammer
   ===================================================================== */
if (typeof NAV_IC !== 'undefined') {
  NAV_IC.power = g => {
    // Leuchten
    g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(0, -5, 1, 0, -5, 20); gl.addColorStop(0, 'rgba(120,200,255,.75)'); gl.addColorStop(1, 'rgba(60,120,255,0)'); g.fillStyle = gl; g.beginPath(); g.arc(0, -5, 20, 0, TAU); g.fill(); g.restore();
    // Wurzeln & Stamm
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [lw, c] of [[6.2, OL], [3.4, '#3a5a8a']]) { g.strokeStyle = c; g.lineWidth = lw;
      g.beginPath(); g.moveTo(0, 15); g.quadraticCurveTo(-1.5, 6, 0, -3); g.stroke();
      g.beginPath(); g.moveTo(0, 4); g.quadraticCurveTo(-4, 0, -8, -6); g.moveTo(0, 2); g.quadraticCurveTo(4, -2, 8, -7); g.stroke();
      g.beginPath(); g.moveTo(0, 14); g.quadraticCurveTo(-5, 14, -10, 17); g.moveTo(0, 14); g.quadraticCurveTo(5, 14, 10, 17); g.moveTo(0, 15); g.lineTo(0, 18); g.stroke(); }
    g.strokeStyle = 'rgba(160,220,255,.7)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(0.8, 13); g.quadraticCurveTo(-0.4, 6, 0.8, -1); g.stroke();
    // Krone aus blauen Blattwolken
    for (const [x, y, r] of [[-9, -6, 6.5], [9, -6, 6.5], [0, -11, 9], [-5, -14, 5.5], [5, -15, 5.5]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.lineWidth = 2; fs(g, lgrad(g, '#9ad8ff', '#2a6ad0', y - r, y + r), OL); }
    for (const [x, y, r] of [[-9, -6, 5], [9, -6, 5], [0, -11, 7.6], [-5, -14, 4.2], [5, -15, 4.2]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = lgrad(g, '#b8e8ff', '#3a80e0', y - r, y + r); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.55)'; ell(g, -3, -15, 4, 2); ell(g, -10, -8, 2.4, 1.4);
    g.fillStyle = '#ffffff'; for (const [x, y, r] of [[4, -10, 1.1], [-6, -9, 0.9], [9, -4, 0.9], [1, -17, 0.8], [-1, -6, 0.8]]) circ(g, x, y, r);
  };
  try { delete _navUrl.power; document.querySelectorAll('.navbar button[data-tab="power"] span').forEach(sp => { delete sp.dataset.nav; }); navApplyIcons(); } catch (e) { }
}

/* ---------- Farbspritzer-Aura: echte Farbkleckse wie 🫟 ---------- */
function fxSplat(g, x, y, r, col, seed, a, flat) {
  if (r <= 0.2 || a <= 0) return;
  const R = i => { const s = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return s - Math.floor(s); };
  g.save(); g.translate(x, y); g.scale(1, flat || 0.5); g.globalAlpha *= a;
  // Strahlen mit Tropfen am Ende
  const n = 5 + Math.floor(R(1) * 3);
  g.fillStyle = col;
  for (let i = 0; i < n; i++) { const an = i / n * TAU + R(i + 3) * 0.8, len = r * (1.2 + R(i + 9) * 0.9), w = r * (0.16 + R(i + 5) * 0.12);
    g.save(); g.rotate(an); g.beginPath(); g.moveTo(r * 0.5, -w); g.quadraticCurveTo(len * 0.8, -w * 0.4, len, 0); g.quadraticCurveTo(len * 0.8, w * 0.4, r * 0.5, w); g.closePath(); g.fill();
    g.beginPath(); g.arc(len + w * 0.6, 0, w * 1.2, 0, TAU); g.fill(); g.restore(); }
  // wellige Hauptform
  g.beginPath(); const m = 11;
  for (let i = 0; i <= m; i++) { const an = i / m * TAU, rr2 = r * (0.78 + R(i % m + 20) * 0.38), an0 = (i - 0.5) / m * TAU, rc = r * (0.62 + R(i % m + 40) * 0.2);
    if (!i) g.moveTo(Math.cos(an) * rr2, Math.sin(an) * rr2); else g.quadraticCurveTo(Math.cos(an0) * rc, Math.sin(an0) * rc, Math.cos(an) * rr2, Math.sin(an) * rr2); }
  g.closePath(); g.fill(); g.lineWidth = 0.8; g.strokeStyle = 'rgba(0,0,0,.35)'; g.stroke();
  // Spritzer drumherum
  for (let i = 0; i < 4; i++) { const an = R(i + 60) * TAU, d = r * (1.5 + R(i + 70) * 1.2); g.beginPath(); g.arc(Math.cos(an) * d, Math.sin(an) * d, r * (0.1 + R(i + 80) * 0.12), 0, TAU); g.fill(); }
  // Glanz
  g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(-r * 0.25, -r * 0.3, r * 0.32, r * 0.16, -0.5, 0, TAU); g.fill();
  g.restore();
}
if (typeof COSM !== 'undefined' && COSM.farbspritzer) {
  const PC = ['#ff3a8a', '#ffd21a', '#2ac8ff', '#7ae03a', '#a85aff'];
  COSM.farbspritzer.desc = 'Knallbunte Farbkleckse platschen um deine Füße';
  COSM.farbspritzer.back = function (g, t) {
    for (let i = 0; i < 5; i++) { const k = t * 0.5 + i / 5, ph = k % 1, cyc = Math.floor(k), a = i * 1.26 + cyc * 2.1;
      const grow = Math.min(1, ph * 6), fade = ph > 0.7 ? 1 - (ph - 0.7) / 0.3 : 1;
      fxSplat(g, Math.cos(a) * 17, 15 + Math.sin(a) * 4, 4.6 * (0.5 + grow * 0.5), PC[(i + cyc) % 5], i * 13 + cyc * 7, fade * 0.95, 0.42); }
  };
  COSM.farbspritzer.front = function (g, t) {
    if (typeof GFX !== 'undefined' && GFX.particles === 0) return;
    for (let i = 0; i < 4; i++) { const k = t * 0.5 + i / 4 + 0.1, ph = (k % 1), cyc = Math.floor(k);
      if (ph > 0.2) continue; const u = ph / 0.2, a = i * 1.57 + cyc * 2.1, x = Math.cos(a) * 17 * u, y = 15 - Math.sin(u * Math.PI) * 24 - 6 * (1 - u);
      g.save(); g.fillStyle = PC[(i + cyc + 1) % 5]; g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 3.2, 2, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(-4, 0, 1.1, 0, TAU); g.fill(); g.restore(); }
  };
}

/* ---------- Papierschwert: Schwerthieb + Papierflieger ---------- */
if (typeof WTYPES !== 'undefined' && WTYPES.papierschwert) {
  WTYPES.papierschwert.desc = 'Magnus’ Origami-Klinge: Hiebe im Bogen, jeder Schlag schickt Papierflieger los · Papierschnitte lassen bluten';
  const swingFx = [];
  const _fv = fireVolley;
  fireVolley = function (t) {
    if (p.wtype !== 'papierschwert' || fireVolley.mir) return _fv.apply(this, arguments);
    const n0 = pshots.length; _fv.apply(this, arguments);
    const base = Math.atan2(t.y - p.y, t.x - p.x);
    // Papierflieger statt fliegender Schwerter
    for (let i = n0; i < pshots.length; i++) { const s = pshots[i]; if (s.kind !== 'papierschwert') continue; s.plane = true; s.vx *= 0.82; s.vy *= 0.82; s.dm = (s.dm || 1) * 0.7; s.life = s.life0 = 1.5; s.wob = rand(0, TAU); s.pierce = true; }
    // Schwerthieb im Bogen vor dem Zwerg
    p.pswing = 0.26; p.pswingA = base; p.pswingD = (p.pswingD || 1) * -1;
    const R = 92 * (p.skills && p.skills.giant ? 1.25 : 1);
    for (const e of enemies) { if (e.hp <= 0 || e.under || e.sleep) continue; const d = Math.hypot(e.x - p.x, e.y - p.y); if (d > R + (e.r || 12)) continue;
      let da = Math.atan2(e.y - p.y, e.x - p.x) - base; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > 1.25 && d > (e.r || 12) + 18) continue;
      hitEnemy(e, { kind: 'papierschwert', dm: 1.1, hit: new Set() }); spark(e.x, e.y, '#ffffff', 4, 140, 2.4, 0.3); }
    swingFx.push({ x: p.x, y: p.y - 10, a: base, dir: p.pswingD, t: 0, R });
    if (typeof sfx === 'function') sfx('throw');
  };
  const _up = update;
  update = function (dt) {
    _up.apply(this, arguments);
    if (p && p.pswing > 0) p.pswing = Math.max(0, p.pswing - dt);
    for (let i = swingFx.length - 1; i >= 0; i--) if ((swingFx[i].t += dt) > 0.22) swingFx.splice(i, 1);
    if (state === 'play') for (const s of pshots) if (s.plane) { s.wob += dt * 7; const sp = Math.hypot(s.vx, s.vy), a = Math.atan2(s.vy, s.vx) + Math.sin(s.wob) * 0.9 * dt; s.vx = Math.cos(a) * sp; s.vy = Math.sin(a) * sp; }
  };
  function drawPlane(g, s) {
    const a = Math.atan2(s.vy, s.vx), bank = Math.sin(s.wob || 0) * 0.35;
    g.save(); g.translate(s.x, s.y); g.rotate(a);
    g.globalAlpha = 0.35; g.strokeStyle = '#ffffff'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(-24, Math.sin(s.wob) * 4, -34, 0); g.stroke(); g.globalAlpha = 1;
    g.scale(1, 1 - Math.abs(bank) * 0.5); g.lineJoin = 'round';
    // Flügel (oben/unten), Rumpf-Falz
    g.beginPath(); g.moveTo(12, 0); g.lineTo(-10, -9); g.lineTo(-6, 0); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = OL; g.stroke();
    g.beginPath(); g.moveTo(12, 0); g.lineTo(-10, 9); g.lineTo(-6, 0); g.closePath(); g.fillStyle = '#e4e4dc'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(12, 0); g.lineTo(-8, 2.4); g.lineTo(-6, 0); g.closePath(); g.fillStyle = '#c8c8c0'; g.fill(); g.stroke();
    g.strokeStyle = '#e8304a'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-4, -5); g.lineTo(2, -3.4); g.stroke();
    g.restore();
  }
  const _ds = drawShot;
  drawShot = function (s) { if (s.plane) { drawPlane(ctx, s); return; } return _ds.apply(this, arguments); };
  // Schwert bleibt in der Hand und schwingt
  const _dd = drawDwarf;
  drawDwarf = function (g, x, y, face, sc, o, st) {
    if (!st || st.weapon !== 'papierschwert' || !(st.throwing > 0) || typeof p === 'undefined' || !(p.pswing > 0)) return _dd.apply(this, arguments);
    _dd.call(this, g, x, y, face, sc, o, Object.assign({}, st, { throwing: 0, weapon: null }));
    const k = 1 - p.pswing / 0.26, dir = p.pswingD || 1, ang = p.pswingA + dir * (-1.5 + k * 3);
    g.save(); g.translate(x, y - 10 * sc); g.rotate(ang); g.translate(8 * sc, 0); g.scale(sc * 0.55, sc * 0.55); qmSword(g, 58, true, time); g.restore();
  };
  // Hieb-Bogen zeichnen (über dem Boden, unter den Effekten)
  const _dlf = drawLiveFloor;
  drawLiveFloor = function () {
    _dlf.apply(this, arguments);
    for (const f of swingFx) { const k = f.t / 0.22, a0 = f.a - f.dir * 1.3, a1 = f.a - f.dir * 1.3 + f.dir * 2.6 * Math.min(1, k * 1.6);
      ctx.save(); ctx.globalAlpha = 0.75 * (1 - k); ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round';
      for (const [r, lw] of [[f.R * 0.92, 7], [f.R * 0.78, 3]]) { ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(f.x, f.y, r, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke(); }
      ctx.restore(); }
  };
}

/* ===== 7.3: Begleiter-Fähigkeiten ===== */
const PET_AB = {
  russ: { n: 'Schatzspürnase', d: '+12&nbsp;% Gold aus allen Quellen', ic: '{gold}' },
  manubegleiter: { n: 'Stich', d: 'Sticht alle 3 s den nächsten Gegner (60&nbsp;% Angriff) und verlangsamt ihn', ic: '{bolt}' },
  minimax: { n: 'Bananen-Schild', d: '+10&nbsp;% Leben · blockt alle 20 s einen Treffer', ic: '{shield}' },
  minidschinn: { n: 'Qualmwolke', d: 'Alle 6 s eine Qualmwolke am Gegner (40&nbsp;% Angriff, verlangsamt)', ic: '{fire}' },
  kugelfisch: { n: 'Stachelkugel', d: 'Wirst du getroffen, stechen Stacheln Gegner in der Nähe (80&nbsp;% Angriff)', ic: '{skull}' },
  botentaube: { n: 'Eilpost', d: '+8&nbsp;% Laufgeschwindigkeit und Angriffstempo', ic: '{star}' },
  elsterkueken: { n: 'Glitzerfund', d: '+20&nbsp;% Gold · 6&nbsp;% Chance pro Kill auf Juwelen (Elite/Boss: mehr) · klaut alle 5 s Gold vom nächsten Gegner (50&nbsp;% Angriff)', ic: '{gem}' },
};
function petAb() { const id = save && save.petOn; return id && PET_AB[id] && petOwned(id) ? id : null; }
function petNear(R) {
  let best = null, bd = R * R;
  for (const e of enemies) { if (!(e.hp > 0) || e.dead) continue; const d = (e.x - p.x) ** 2 + (e.y - p.y) ** 2; if (d < bd) { bd = d; best = e; } }
  return best;
}
{
  const _rc = recalc;
  recalc = function () {
    _rc.apply(this, arguments);
    const a = petAb(); if (!a) return;
    if (a === 'russ') p.goldMul *= 1.12;
    if (a === 'elsterkueken') p.goldMul *= 1.20;
    if (a === 'botentaube') p.atkSpd *= 1.08;
    if (a === 'minimax') { const r = p.hp / p.maxHp; p.maxHp *= 1.10; p.hp = Math.max(1, p.maxHp * r); }
  };
  const _mp = makePlayer;
  makePlayer = function () { const r = _mp.apply(this, arguments); if (petAb() === 'botentaube') p.speed *= 1.08; p.petT = 1.5; p.petShield = 0; p.petThorn = 0; return r; };
  const _hp = hurtPlayer;
  hurtPlayer = function (d) {
    const a = petAb();
    if (a === 'minimax' && p && p.inv <= 0 && state === 'play' && d > 0 && (p.petShield || 0) <= 0) {
      p.petShield = 20; p.inv = 0.5;
      addText(p.x, p.y - 34, '🍌 Geblockt!', '#ffe35a', true); spark(p.x, p.y, '#ffe35a', 14, 200, 3, 0.45);
      effects.push({ type: 'ring', x: p.x, y: p.y, r: 40, life: 0.3, max: 0.3, col: '255,227,90' });
      return;
    }
    const before = p ? p.hp : 0;
    _hp.apply(this, arguments);
    if (a === 'kugelfisch' && p && p.hp < before && p.hp > 0 && (p.petThorn || 0) <= 0) {
      p.petThorn = 1.5;
      for (const e of enemies) if (e.hp > 0 && !e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 70 + (e.r || 0)) damageEnemy(e, p.atk * 0.8, false);
      for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2; spark(p.x + Math.cos(an) * 20, p.y + Math.sin(an) * 20, '#ffd27a', 1, 260, 2.5, 0.3); }
      effects.push({ type: 'ring', x: p.x, y: p.y, r: 70, life: 0.3, max: 0.3, col: '255,210,120' });
    }
  };
  const _ke = killEnemy;
  killEnemy = function (e) {
    const r = _ke.apply(this, arguments);
    if (petAb() === 'elsterkueken' && Math.random() < (e.boss ? 1 : e.elite ? 0.25 : 0.06)) { const g = e.boss ? 10 : e.elite ? 3 : 1; save.gems = (save.gems || 0) + g; addText(e.x, e.y - 24, `+${g} 💎 Glitzerfund!`, '#9ae8ff', true); spark(e.x, e.y, '#9ae8ff', 10, 180, 3, 0.5); }
    return r;
  };
  const _up = update;
  update = function (dt) {
    const r = _up.apply(this, arguments);
    const a = petAb();
    if (a && p && state === 'play' && dt > 0) {
      p.petShield = Math.max(0, (p.petShield || 0) - dt); p.petThorn = Math.max(0, (p.petThorn || 0) - dt);
      if (a === 'manubegleiter' || a === 'minidschinn') {
        p.petT = (p.petT == null ? 1.5 : p.petT) - dt;
        if (p.petT <= 0) {
          const e = petNear(a === 'manubegleiter' ? 330 : 380);
          if (e) {
            if (a === 'manubegleiter') {
              p.petT = 3; damageEnemy(e, p.atk * 0.6, false); e.slow = Math.max(e.slow || 0, 1.2);
              effects.push({ type: 'ring', x: e.x, y: e.y, r: (e.r || 14) * 1.3, life: 0.25, max: 0.25, col: '255,120,120' });
              spark(e.x, e.y, '#ff6a6a', 8, 160, 2.5, 0.35); addText(e.x, e.y - (e.r || 14) - 10, 'Stich!', '#ff8a8a');
            } else {
              p.petT = 6; explode(e.x, e.y, 64, p.atk * 0.4, '185,166,216', null, false);
              for (const o of enemies) if (o.hp > 0 && Math.hypot(o.x - e.x, o.y - e.y) < 70) o.slow = Math.max(o.slow || 0, 1.6);
              for (let i = 0; i < 4; i++) spark(e.x, e.y, '#d8cce8', 6, 90, 6, 0.9);
            }
          } else p.petT = 0.4;
        }
      }
      if (a === 'elsterkueken') { // 7.6: Elster klaut alle 5 s Gold vom nächsten Gegner
        p.petT = (p.petT == null ? 1.5 : p.petT) - dt;
        if (p.petT <= 0) { const e = petNear(360);
          if (e) { p.petT = 5; damageEnemy(e, p.atk * 0.5, false); const g = Math.round((4 + run.ch * 3) * (p.goldMul || 1)); dropPickup('gold', e.x, e.y, g);
            spark(e.x, e.y, '#9ae8ff', 10, 200, 2.5, 0.4); addText(e.x, e.y - (e.r || 14) - 10, 'Geklaut!', '#9ae8ff'); }
          else p.petT = 0.4; }
      }
    }
    return r;
  };
  const _pc = petCard;
  petCard = function (id) {
    const h = _pc.apply(this, arguments), A = PET_AB[id]; if (!A) return h;
    const line = rich(`<span class="petAb">${A.ic} <b>${A.n}</b><br>${A.d}</span>`);
    const i = h.lastIndexOf('</span>', h.search(/<button|<span class="small dq/) > 0 ? h.search(/<button|<span class="small dq/) : h.length);
    return i > 0 ? h.slice(0, i + 7) + line + h.slice(i + 7) : h;
  };
}

/* ===== 7.3: Rangliste – Liste aller Zwerge ===== */
const RLA = { data: null, t: 0, sort: 'prog', q: '', open: null, busy: false };
async function rlaLoad(force) {
  if (!force && RLA.data && Date.now() - RLA.t < 60000) return RLA.data;
  const me = rlMe().id, map = {};
  const res = await Promise.all(RL_CATS.map(c => rlRpc('tz_board', { p_cat: c.id, p_days: 0, p_limit: 500, p_me: me }).catch(() => null)));
  res.forEach((d, i) => { const C = RL_CATS[i];
    for (const e of (d && d.top) || []) { const k = String(e.name || '').trim().toLowerCase(); if (!k) continue;
      const o = map[k] || (map[k] = { name: e.name, outfit: e.outfit, wtype: e.wtype, wrar: e.wrar, seen: e.seen, me: e.me, st: {} });
      if (e.me) o.me = true; if (e.seen && (!o.seen || e.seen > o.seen)) o.seen = e.seen;
      o.st[C.id] = { v: +e.v, v2: e.v2, rank: e.rank }; } });
  RLA.data = Object.values(map); RLA.t = Date.now(); return RLA.data;
}
function rlaAgo(s) {
  if (!s) return ''; const m = (Date.now() - new Date(s).getTime()) / 60000;
  if (!(m >= 0)) return ''; if (m < 10) return 'gerade aktiv'; if (m < 60) return `vor ${m | 0} Min.`; if (m < 1440) return `vor ${m / 60 | 0} Std.`;
  const d = m / 1440 | 0; return d === 1 ? 'gestern' : `vor ${d} Tagen`;
}
function rlaSorted() {
  const L = (RLA.data || []).slice(), g = (e, c) => (e.st[c] ? e.st[c].v : -1);
  if (RLA.sort === 'name') L.sort((a, b) => a.name.localeCompare(b.name, 'de'));
  else if (RLA.sort === 'seen') L.sort((a, b) => String(b.seen || '').localeCompare(String(a.seen || '')));
  else L.sort((a, b) => g(b, 'kapitel') - g(a, 'kapitel') || g(b, 'mine') - g(a, 'mine') || g(b, 'gold') - g(a, 'gold'));
  return L;
}
function rlaHtml() {
  const head = `<div class="rlaTop"><div class="rlaSearch"><input id="rlaQ" placeholder="Zwerg suchen …" autocomplete="off" spellcheck="false" value="${rlEsc(RLA.q)}"></div>
    <div class="rlDays rlaSort">${[['prog', 'Fortschritt'], ['name', 'Name A–Z'], ['seen', 'Zuletzt aktiv']].map(([k, n]) => `<button data-rlas="${k}" class="${RLA.sort === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>`;
  if (RLA.busy && !RLA.data) return head + '<div class="rlEmpty rlLoad"><i class="rlSpin"></i><br>Lade alle Zwerge …</div>';
  if (!RLA.data) return head + `<div class="rlEmpty">{warn}<br>${RL_ERR.net}</div>`;
  const L = rlaSorted();
  const rows = L.map((e, i) => {
    const k = e.st.kapitel, mi = e.st.mine;
    const sub = [k ? `Level ${k.v}` : '', mi ? `Minenstufe ${mi.v}` : '', rlaAgo(e.seen)].filter(Boolean).join(' · ');
    const det = RL_CATS.map(C => { const s = e.st[C.id]; return `<div class="rlaSt"><span>${C.ic} ${C.name}</span><b>${s ? C.val(s.v) : '–'}</b><small>${s ? '#' + s.rank : ''}</small></div>`; }).join('');
    return `<div class="rlaRow${e.me ? ' me' : ''}${RLA.open === e.name ? ' open' : ''}" data-rlan="${rlEsc(e.name.toLowerCase())}" data-rlak="${rlEsc(e.name)}">
      <div class="rlaMain"><b class="rlRk">${i + 1}</b>${rlDwarf(e, 44)}<span class="rlNm"><b>${rlEsc(e.name)}${e.me ? ' <i class="rlaDu">Du</i>' : ''}</b><small>${sub}</small></span><i class="rlaArr">›</i></div>
      <div class="rlaDet">${det}</div></div>`;
  }).join('');
  return head + `<div class="rlHead"><span>{helmet} Alle Zwerge</span><span>${fmt(L.length)} Zwerge</span></div><div class="rlaList">${rows || '<div class="rlEmpty">Noch keine Zwerge.</div>'}</div><div class="rlEmpty rlaNone" style="display:none">Kein Zwerg mit diesem Namen.</div>`;
}
function rlaFilter(body) {
  const q = RLA.q.trim().toLowerCase(); let n = 0;
  body.querySelectorAll('.rlaRow').forEach(r => { const on = !q || r.dataset.rlan.includes(q); r.style.display = on ? '' : 'none'; if (on) n++; });
  const no = body.querySelector('.rlaNone'); if (no) no.style.display = n ? 'none' : '';
}
async function rlaOpen() {
  RL.view = 'all'; RLA.busy = true; rlRender();
  try { await rlaLoad(false); } catch (e) { }
  RLA.busy = false; if (RL.view === 'all') rlRender();
}
{
  const _rr = rlRender;
  rlRender = function (loading) {
    if (RL.view !== 'all') {
      _rr.apply(this, arguments);
      if (RL.view === 'board' && rlCfg() && RL.open) {
        const bb = $('panel').querySelector('.btns') || $('panel').querySelector('.panelBtns');
        const host = $('panelBody').querySelector('.rlHead');
        if (host && !$('panelBody').querySelector('.rlaGo')) host.insertAdjacentHTML('afterend', rich('<button class="btn blue rlaGo">{helmet} Alle Zwerge ansehen</button>'));
        const g = $('panelBody').querySelector('.rlaGo'); if (g) g.onclick = () => { sfx('click'); rlaOpen(); };
      }
      return;
    }
    if (!loading && (!RL.open || $('panel').classList.contains('hidden'))) return;
    RL.open = true;
    showPanel('{trophy} Rangliste der Zwerge', rlaHtml(), [
      { label: 'Zurück', fn: () => { RL.view = 'board'; rlRender(); } },
      { label: '{recycle} Neu laden', fn: async () => { RLA.busy = true; RLA.data = null; rlRender(); try { await rlaLoad(true); } catch (e) { } RLA.busy = false; rlRender(); } }]);
    $('panel').querySelector('.box').className = 'box rlBox';
    const body = $('panelBody');
    const q = $('rlaQ'); if (q) q.oninput = () => { RLA.q = q.value; rlaFilter(body); };
    body.querySelectorAll('[data-rlas]').forEach(b => b.onclick = () => { sfx('coin'); RLA.sort = b.dataset.rlas; rlRender(); });
    body.querySelectorAll('.rlaRow').forEach(r => r.onclick = () => { sfx('click'); const k = r.dataset.rlak; RLA.open = RLA.open === k ? null : k;
      body.querySelectorAll('.rlaRow.open').forEach(o => { if (o !== r) o.classList.remove('open'); }); r.classList.toggle('open', RLA.open === k); });
    rlaFilter(body); rlPaint(body, false);
  };
}

/* ===== 7.3: Erinnerung, sich in der Rangliste einzutragen ===== */
function rlNoName() { return !(save.rl && save.rl.name); }
{
  const _bd = rlBadge;
  rlBadge = function () {
    _bd.apply(this, arguments);
    const b = $('btnRank'); if (!b) return;
    let d = b.querySelector('.dot');
    if (rlNoName()) { if (!d) { d = document.createElement('i'); d.className = 'dot'; b.appendChild(d); } d.textContent = '!'; d.classList.add('rlNag'); }
    else if (d && d.classList.contains('rlNag')) d.remove();
  };
  let rlNagT = null;
  const nag = (tries) => {
    if (!rlNoName() || state !== 'menu' || !rlCfg()) return;
    if ((save.unlocked || 1) < 2) return; // erst nach dem ersten geschafften Level
    const r = save.rl || (save.rl = {});
    if (Date.now() - (r.nagT || 0) < 20 * 3600e3) return;
    if (!$('panel').classList.contains('hidden') || (typeof curTab !== 'undefined' && curTab !== 'home')) { if (tries < 8) rlNagT = setTimeout(() => nag(tries + 1), 2500); return; }
    r.nagT = Date.now(); r.nagN = (r.nagN || 0) + 1; persist();
    showPanel('{trophy} Rangliste', `<div class="rlNagBox"><div class="rlNameHero">${rlDwarf({ outfit: save.outfit, wtype: equippedItem().type, wrar: equippedItem().rar }, 120, 'pod')}</div>
      <b>Du bist noch nicht in der Rangliste!</b><span class="small">Gib deinem Zwerg einen Namen und miss dich mit allen anderen Zwergen – Fortschritt, Gold, Bosse, Tiefe und mehr.</span></div>`,
      [{ label: '{check} Jetzt eintragen', cls: 'green', fn: () => { hidePanel(); openRank(); } }, { label: 'Später', fn: hidePanel }]);
    rlPaint($('panelBody'), true);
  };
  const _sm = showMenu;
  showMenu = function () { const r = _sm.apply(this, arguments); rlBadge(); clearTimeout(rlNagT); rlNagT = setTimeout(() => nag(0), 1500); return r; };
  setTimeout(() => { rlBadge(); if (state === 'menu') nag(0); }, 2500);
}

/* ===== 7.3: Neuer Automat – Thors Donnerwalzen ===== */
if (typeof MACH !== 'undefined' && typeof GM_ORDER !== 'undefined' && !MACH.thor) {
  const TO = [
    { id: 'donnerknappe', machine: 'thor', rar: 3, name: 'Donnerknappe', atk: 0.16, hp: 0.14, aspd: 0.05, bonusTxt: '+16 % Angriff, +14 % Leben, +5 % Tempo', helmet: 'winged', helm: '#c8d4e8',
      body: '#3a5aa8', body2: '#1a2a5a', trim: '#ffd86a', beard: '#e0582a', beard2: '#a0300e', beardStyle: 'braided', ring: '#ffd86a', skin: '#f0c4a0', boots: '#2a1a10', cuff: '#ffd86a',
      cape: '#a82a2a', capeTrim: '#ffd86a', pauldron: '#9aa8c0', detail: 'rune', glow: '#9ad8ff' },
    { id: 'donnergott', machine: 'thor', rar: 4, name: 'Herr des Donners', atk: 0.32, hp: 0.24, crit: 0.08, aspd: 0.08, bonusTxt: '+32 % Angriff, +24 % Leben, +8 % Krit, +8 % Tempo', helmet: 'winged', helm: '#ffd86a',
      body: '#5a2a8a', body2: '#1e0e3a', trim: '#9ae8ff', beard: '#ff6a2a', beard2: '#b8300a', beardStyle: 'forked', ring: '#9ae8ff', skin: '#f2c8a6', boots: '#1a1020', cuff: '#9ae8ff',
      cape: '#c0282a', capeTrim: '#ffe07a', pauldron: '#e0e8f8', detail: 'king', glow: '#7ad8ff' },
  ];
  for (const o of TO) { o.slot = true; o.cost = 0; OUTFITS.push(o); OUTFIT[o.id] = o; }
  OUTFIT.donnerknappe.perk = 'Funkenflug: Jeder 10. Kill schleudert einen Blitz auf den nächsten Gegner';
  OUTFIT.donnergott.perk = 'Gewitterzorn: Jeder 6. Kill entfesselt einen Kettenblitz (3 Gegner)';
  for (const o of TO) o.bonusTxt += ' · ✦ ' + o.perk;
  const TW = [
    ['donnerkeil', 'hammer', 'Donnerkeil', 'Fliegt zurück in deine Hand und trifft doppelt', '#9ad8ff', { boomer: true, atk: 1.7 }, 'Donnerkeil der Ahnen', 'Weltenzertrümmerer'],
    ['blitzspeer', 'spear', 'Blitzspeer', 'Durchbohrt alles in einer Linie, +15 % Krit', '#ffe07a', { pierce: true, crit: 0.2 }, 'Speer des Gewitters', 'Himmelsriss'],
    ['sturmhorn', 'stormstaff', 'Sturmhorn', '3 Blitzkugeln pro Stoß', '#7ad8ff', { count: 3, atk: 0.42, col: '#9ad8ff' }, 'Horn der Wolken', 'Ruf des Donnerers'],
  ];
  GM_WEAPONS.thor = [];
  for (const [k, base, name, desc, tint, mods, L, M] of TW) {
    const wt = Object.assign({}, WTYPES[base], mods, { name, desc, ic: `{w_${k}}`, base, tint, slot: true, machine: 'thor' });
    wt.atk = +(wt.atk * 1.12).toFixed(3); WTYPES[k] = wt; LEGEND_NAMES[k] = L; MYTHIC_NAMES[k] = M; GM_WEAPONS.thor.push(k);
    if (typeof W_HEAD !== 'undefined') W_HEAD[k] = W_HEAD[base];
  }
  const glowAt = (g, x, y, r, c, a = 1) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= a; g.drawImage(glowSpr(c), x - r, y - r, r * 2, r * 2); g.restore(); };
  const thLg = (g, x1, y1, x2, y2, st) => { const gr = g.createLinearGradient(x1, y1, x2, y2); st.forEach((c, i) => gr.addColorStop(i / (st.length - 1), c)); return gr; };
  const bolt = (g, x, y, s, col) => { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(1.5, -6); g.lineTo(-2.5, 0.6); g.lineTo(0.2, 0.6); g.lineTo(-1.5, 6); g.lineTo(2.8, -1); g.lineTo(0.1, -1); g.closePath(); g.lineWidth = 0.9 / s; fs(g, col, OL); g.restore(); };
  WF.donnerkeil = g => {
    glowAt(g, 0, -9, 16, '#9ad8ff');
    g.strokeStyle = OL; g.lineWidth = 4.6; ln(g, 0, 16, 0, -4); g.strokeStyle = '#7a4a2a'; g.lineWidth = 2.8; ln(g, 0, 16, 0, -4);
    g.strokeStyle = '#d8c090'; g.lineWidth = 0.8; for (let y = 6; y < 15; y += 1.8) ln(g, -1.5, y, 1.5, y + 1);
    g.beginPath(); g.arc(0, 17, 1.9, 0, TAU); g.lineWidth = 0.8; fs(g, '#ffd86a', OL);
    rr(g, -10, -15, 20, 11, 2); g.lineWidth = 1.3; fs(g, thLg(g, 0, -15, 0, -4, ['#eef4ff', '#9aa8c8', '#5a6888']), OL);
    g.strokeStyle = 'rgba(60,70,100,.8)'; g.lineWidth = 0.7; ln(g, -6, -15, -6, -4); ln(g, 6, -15, 6, -4);
    bolt(g, 0, -9.5, 0.75, '#ffe07a');
  };
  WF.blitzspeer = g => {
    glowAt(g, 0, -14, 15, '#ffe07a');
    g.strokeStyle = OL; g.lineWidth = 3.6; ln(g, 0, 18, 0, -8); g.strokeStyle = '#4a3a6a'; g.lineWidth = 2; ln(g, 0, 18, 0, -8);
    g.strokeStyle = '#9ad8ff'; g.lineWidth = 0.7; for (let y = 2; y < 16; y += 3) { g.beginPath(); g.moveTo(-1, y); g.lineTo(1, y + 1.5); g.lineTo(-1, y + 3); g.stroke(); }
    g.beginPath(); g.moveTo(0, -21); g.lineTo(3.2, -13); g.lineTo(1.2, -12.5); g.lineTo(3.6, -7); g.lineTo(0, -8.5); g.lineTo(-3.6, -7); g.lineTo(-1.2, -12.5); g.lineTo(-3.2, -13); g.closePath();
    g.lineWidth = 1.1; fs(g, thLg(g, 0, -21, 0, -7, ['#ffffff', '#ffe07a', '#d89a1a']), OL);
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 2, -7); g.lineTo(s * 5.5, -4); g.lineTo(s * 2, -5); g.closePath(); g.lineWidth = 0.7; fs(g, '#c8d4e8', OL); }
  };
  WF.sturmhorn = g => {
    glowAt(g, 2, -6, 17, '#7ad8ff');
    g.beginPath(); g.moveTo(-7, 14); g.quadraticCurveTo(-11, 0, -2, -10); g.quadraticCurveTo(4, -16, 10, -12); g.lineTo(11, -6); g.quadraticCurveTo(4, -8, 1, -3); g.quadraticCurveTo(-4, 4, -2, 14); g.closePath();
    g.lineWidth = 1.3; fs(g, thLg(g, -10, 14, 10, -14, ['#6a4a2a', '#e8d4a8', '#fff6e0']), OL);
    for (let i = 0; i < 3; i++) { const y = 8 - i * 7; g.strokeStyle = '#ffd86a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-8 + i * 2.4, y); g.quadraticCurveTo(-4 + i * 3, y - 1.5, -2.4 + i * 3.4, y + 1); g.stroke(); }
    g.beginPath(); g.ellipse(10.5, -9, 1.8, 3.4, 0.3, 0, TAU); g.lineWidth = 1; fs(g, '#2a3a5a', OL);
    bolt(g, -3, 2, 0.6, '#9ae8ff');
  };
  if (typeof COSM !== 'undefined') Object.assign(COSM, {
    gewitterwolke: { m: 'thor', rar: 4, name: 'Gewitterwolke', desc: 'Eine kleine Donnerwolke folgt dir – mit Blitzen!',
      front(g, t) {
        g.save(); g.translate(0, -50 + Math.sin(t * 1.6) * 1.5);
        for (const [x, y, r] of [[-9, 0, 6], [-2, -3, 7.5], [7, -1, 6.5], [12, 2, 4.5], [-14, 3, 4], [1, 3, 6]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = '#5a6278'; g.fill(); }
        for (const [x, y, r] of [[-6, -2, 3.5], [1, -5, 4], [8, -3, 3]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = 'rgba(200,210,230,.55)'; g.fill(); }
        const ph = (t * 0.8) % 1;
        if (ph < 0.18) { g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,240,140,' + (1 - ph / 0.18) + ')'; g.lineWidth = 1.6; g.beginPath();
          const sx = Math.sin(Math.floor(t * 0.8) * 7.3) * 8; g.moveTo(sx, 5); g.lineTo(sx - 3, 11); g.lineTo(sx + 1, 12); g.lineTo(sx - 2, 19); g.stroke(); glowAt(g, sx, 8, 14, '#ffe07a', 0.6 * (1 - ph / 0.18)); }
        g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(150,200,255,.7)';
        for (let i = 0; i < 4; i++) { const k = (t * 1.4 + i / 4) % 1; g.fillRect(-10 + i * 6, 6 + k * 16, 0.9, 2.5); }
        g.restore(); } },
    donnermantel: { m: 'thor', rar: 3, name: 'Donnermantel', desc: 'Roter Umhang, in dem kleine Blitze knistern',
      back(g, t) { const fl = Math.sin(t * 2.4) * 2;
        g.beginPath(); g.moveTo(-9, -24); g.quadraticCurveTo(-17, 0, -15 + fl, 14); g.lineTo(-5, 11); g.lineTo(0, 15 + fl * 0.5); g.lineTo(5, 11); g.lineTo(15 + fl, 14); g.quadraticCurveTo(17, 0, 9, -24); g.closePath();
        g.lineWidth = 1.3; fs(g, thLg(g, 0, -24, 0, 15, ['#d83a3a', '#8a1414']), OL);
        g.strokeStyle = '#ffd86a'; g.lineWidth = 1; g.beginPath(); g.moveTo(-15 + fl, 14); g.lineTo(-5, 11); g.lineTo(0, 15 + fl * 0.5); g.lineTo(5, 11); g.lineTo(15 + fl, 14); g.stroke();
        if ((t * 1.3) % 1 < 0.25) { const k = Math.floor(t * 1.3), x = Math.sin(k * 3.1) * 8; g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(160,230,255,.95)'; g.lineWidth = 1.1;
          g.beginPath(); g.moveTo(x, -14); g.lineTo(x + 3, -6); g.lineTo(x - 1, -4); g.lineTo(x + 2, 4); g.stroke(); g.restore(); } } },
  });
  if (typeof KS_SLOT !== 'undefined') { KS_SLOT.gewitterwolke = 'aura'; KS_SLOT.donnermantel = 'back'; }
  MACH.thor = { god: 'Thor', name: 'Thors Donnerwalzen', runes: 'ᚦᛟᚱ', col: '#7ad8ff', dark: '#0e1e3a', jack: 'bolt', jackName: 'Blitz', outfits: TO.map(o => o.id), weapons: GM_WEAPONS.thor,
    cosm: ['gewitterwolke', 'donnermantel'], laugh: 'Nur Wetterleuchten… diesmal nichts.' };
  GM_ORDER.push('thor');
  if (typeof SYM_NAME !== 'undefined') SYM_NAME.bolt = 'Blitz';
  const _gsn = GM_SYM_NAME; GM_SYM_NAME = function (s) { return s === 'bolt' ? 'Blitze' : _gsn(s); };
  const _ds = drawSym;
  drawSym = function (g, k) {
    if (k !== 'bolt') return _ds.apply(this, arguments);
    g.save(); g.translate(48, 50); g.lineJoin = 'round';
    g.shadowColor = '#7ad8ff'; g.shadowBlur = 16;
    g.beginPath(); g.moveTo(10, -40); g.lineTo(-20, 4); g.lineTo(-2, 4); g.lineTo(-12, 40); g.lineTo(22, -8); g.lineTo(4, -8); g.lineTo(16, -40); g.closePath();
    const gr = g.createLinearGradient(0, -40, 0, 40); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.4, '#ffe86a'); gr.addColorStop(1, '#f0a01a'); g.fillStyle = gr; g.fill();
    g.shadowBlur = 0; g.lineWidth = 4; g.strokeStyle = '#1a0f08'; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(9, -34); g.lineTo(-12, 0); g.stroke();
    g.restore();
  };
  const _gd = gmDecide;
  gmDecide = function (m) { const R_ = _gd.apply(this, arguments); if (m === 'thor' && R_.res === 'jack' && !R_.great) R_.msg = 'JACKPOT! Thors Donner grollt!'; return R_; };
  // Outfit-Fähigkeiten
  const zap = (x0, y0, e, d) => { effects.push({ type: 'bolt', x1: x0, y1: y0, x2: e.x, y2: e.y, life: 0.22 }); damageEnemy(e, d, false); effects.push({ type: 'ring', x: e.x, y: e.y, r: (e.r || 14) * 1.4, life: 0.25, max: 0.25, col: '160,230,255' }); spark(e.x, e.y, '#bfefff', 10, 200, 2.5, 0.35); };
  const _ke = killEnemy;
  killEnemy = function (e) {
    const r = _ke.apply(this, arguments);
    if (run && p && e && (save.outfit === 'donnerknappe' || save.outfit === 'donnergott')) {
      run.thK = (run.thK || 0) + 1;
      const god = save.outfit === 'donnergott';
      if (run.thK % (god ? 6 : 10) === 0) {
        const hit = new Set([e]); let from = e;
        for (let i = 0; i < (god ? 3 : 1); i++) {
          let best = null, bd = 260 * 260; for (const o of enemies) { if (hit.has(o) || !(o.hp > 0)) continue; const d = (o.x - from.x) ** 2 + (o.y - from.y) ** 2; if (d < bd) { bd = d; best = o; } }
          if (!best) break; hit.add(best); zap(from.x, from.y, best, p.atk * (god ? 1.2 : 1)); from = best;
        }
        if (typeof sfx === 'function') sfx('zap');
      }
    }
    return r;
  };
}
