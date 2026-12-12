'use strict';
/* ================= Runen (Fähigkeiten), Minenstufe, Truhen-Info ================= */
const RUNE_MAX = 5;
const RUNE_COST = { runes: [3, 6, 10, 16], gold: [500, 1500, 4000, 10000] };
function runeLv(id) { return (save.runeLv && save.runeLv[id]) || 1; }
function RM(id) { return 1 + 0.15 * (runeLv(id) - 1); }
function skillUnlocked(s) { return (s.unlock || 1) <= save.mineLv; }

/* ---------- Minenstufe ---------- */
const MINE_MAX = 30;
const mineNeed = l => Math.round(120 * Math.pow(l, 1.3));
function mineUnlocksAt(l) {
  const out = SKILLS.filter(s => (s.unlock || 1) === l).map(s => `Rune: ${s.name}`);
  for (const [k, u] of Object.entries(UPG)) if ((u.tier || 1) === l && l > 1) out.push(`Talent: ${u.name}`);
  return out;
}
function addMineXp(v) {
  const res = { xp: v, ups: [], unlocks: [] };
  save.mineXp += v;
  while (save.mineLv < MINE_MAX && save.mineXp >= mineNeed(save.mineLv)) {
    save.mineXp -= mineNeed(save.mineLv); save.mineLv++;
    save.gems += 10 + save.mineLv * 2; save.runes += 2;
    res.ups.push(save.mineLv); res.unlocks.push(...mineUnlocksAt(save.mineLv));
  }
  if (save.mineLv >= MINE_MAX) save.mineXp = 0;
  return res;
}
function mineBarHtml() {
  const l = save.mineLv, need = mineNeed(l), f = l >= MINE_MAX ? 1 : save.mineXp / need;
  const next = []; for (let k = l + 1; k <= MINE_MAX && next.length < 1; k++) if (mineUnlocksAt(k).length) next.push([k, mineUnlocksAt(k)]);
  return `<div class="mine"><div class="mineTop"><b>{w_pick} Minenstufe ${l}</b><span class="small">${l >= MINE_MAX ? 'Maximal' : `${fmt(save.mineXp)} / ${fmt(need)} EP`}</span></div>
    <div class="lvbar"><i style="width:${f * 100}%"></i></div>
    ${next.length ? `<div class="small">Nächste Freischaltung bei Stufe ${next[0][0]}: ${next[0][1].join(', ')}</div>` : ''}</div>`;
}

/* ---------- Beschreibungen mit Runenstufe ---------- */
const pc = v => Math.round(v * 100) + ' %';
const SKDESC = {
  fire: m => `Treffer setzen Gegner in Brand (${pc(0.35 * m)} Angriff pro Sek.)`,
  ice: m => `Treffer verlangsamen Gegner ${(2 * m).toFixed(1)} Sek. lang`,
  bolt: m => `Treffer lösen einen Kettenblitz aus (${pc(0.45 * m)} Schaden)`,
  boom: m => `Treffer explodieren (${pc(0.5 * m)} Flächenschaden)`,
  orb: m => `2 Erzbrocken umkreisen dich (${pc(0.55 * m)} Schaden) und blocken Geschosse`,
  atk: m => `+${pc(0.25 * m)} Angriff`, aspd: m => `+${pc(0.2 * m)} Wurftempo`, crit: m => `+${pc(0.1 * m)} Krit-Chance`,
  hpmax: m => `+${pc(0.2 * m)} max. Leben (und heilt)`, heal: m => `Heilt ${pc(0.4 * m)} deines Lebens`,
  vamp: m => `Heilt ${(3 * m).toFixed(1)} % Leben pro Besiegtem`, speed: m => `+${pc(0.15 * m)} Laufgeschwindigkeit`,
  rage: m => `Bis zu +${pc(1.2 * m)} Schaden bei wenig Leben`,
  thunder: m => `Alle ${(3.5 / m).toFixed(1)} Sek. schlägt ein Blitz in den nächsten Gegner (${pc(2.5 * m)} Angriff)`,
  shield: m => `Ein Schild fängt einen Treffer ab, lädt sich in ${(8 / m).toFixed(1)} Sek. neu auf`,
  frostnova: m => `Wirst du getroffen, entsteht eine Frostwelle (${pc(1.5 * m)} Schaden, verlangsamt)`,
  ravens: m => `2 Raben kreisen um dich und stoßen auf Gegner herab (${pc(0.8 * m)} Schaden)`,
  poison: m => `Treffer vergiften (bis 5-fach, je ${pc(0.12 * m)} Angriff pro Sek.)`,
  greed: m => `+${pc(0.3 * m)} Gold in diesem Lauf, Besiegte lassen manchmal Juwelen fallen`,
  berserk: m => `Jeder Besiegte gibt 5 Sek. lang +${pc(0.04 * m)} Wurftempo (bis 10-fach)`,
  execute: m => `Normale Gegner unter ${pc(0.12 * m)} Leben sterben sofort, Bosse nehmen darunter +15 % Schaden`,
  revive: m => `Einmal pro Lauf: Statt zu fallen stehst du mit ${pc(0.4 * m)} Leben wieder auf`,
  meteor: m => `Alle 5 Sek. regnen 3 Feuerbrocken auf Gegner (${pc(2 * m)} Angriff)`,
  giant: m => `Größere Würfe mit +${pc(0.15 * m)} Schaden`,
  mirror: m => `${pc(0.25 * m)} Chance, dass jede Salve auf ein zweites Ziel gespiegelt wird`,
};
const PROJ_SK = ['multi', 'front', 'diag', 'side', 'rear', 'pierce', 'bounce', 'ricochet'];
function skillDesc(id, lv) {
  const s = SKILL[id], L = lv || runeLv(id), m = 1 + 0.15 * (L - 1);
  if (SKDESC[id]) return SKDESC[id](m);
  return s.desc + (L > 1 ? ` · Runenbonus: +${(L - 1) * 5} % Schaden` : '');
}
function runeProjBonus() { let b = 1; for (const k of PROJ_SK) if (p.skills[k]) b += 0.05 * (runeLv(k) - 1); return b; }

/* ---------- Spiellogik der neuen Fähigkeiten ---------- */
function runeApply(id) {
  p.rpb = runeProjBonus();
  if (id === 'greed') p.goldMul *= 1 + 0.3 * RM('greed');
  if (id === 'shield') p.shieldT = 0;
}
function runeUpdate(dt) {
  const sk = p.skills;
  if (p.bersT > 0) { p.bersT -= dt; if (p.bersT <= 0) p.bers = 0; }
  if (sk.shield && p.shieldT > 0) p.shieldT -= dt;
  if (sk.thunder) {
    p.thT = (p.thT || 0) - dt;
    if (p.thT <= 0) {
      const t = nearestTarget(p.x, p.y, null, 420);
      if (t) { const d = p.atk * 2.5 * RM('thunder') * cheats().dmgMul; damageEnemy(t, d, false); explode(t.x, t.y, 50, d * 0.3, '255,240,150', t);
        effects.push({ type: 'skybolt', x: t.x, y: t.y, life: 0.3, max: 0.3 }); sfx('zap'); shake = Math.max(shake, 3); }
      p.thT = 3.5 / RM('thunder') * (sk.thunder > 1 ? 0.7 : 1);
    }
  }
  if (sk.meteor) {
    p.meT = (p.meT || 2) - dt;
    if (p.meT <= 0) {
      p.meT = 5; const live = enemies.filter(e => e.hp > 0 && !e.under && !e.passive);
      for (let i = 0; i < 3 + (sk.meteor - 1) * 2 && live.length; i++) { const e = pick(live); p.meteors.push({ x: e.x + rand(-15, 15), y: e.y + rand(-15, 15), t: 0.7 + i * 0.12, t0: 0.7 + i * 0.12 }); }
    }
  }
  if (p.meteors && p.meteors.length) for (let i = p.meteors.length - 1; i >= 0; i--) {
    const m = p.meteors[i]; m.t -= dt;
    if (m.t <= 0) { explode(m.x, m.y, 60, p.atk * 2 * RM('meteor') * cheats().dmgMul, '255,130,40'); p.meteors.splice(i, 1); }
  }
  if (sk.ravens) {
    const n = sk.ravens * 2; p.ravA = (p.ravA || 0) + dt * 2;
    if (!p.ravens || p.ravens.length !== n) p.ravens = Array.from({ length: n }, (_, i) => ({ i, x: p.x, y: p.y, cd: 0.6 + i * 0.3, tgt: null, dive: 0 }));
    for (const r of p.ravens) {
      const a = p.ravA + r.i * TAU / n, hx = p.x + Math.cos(a) * 78, hy = p.y + Math.sin(a) * 50 - 20;
      r.cd -= dt;
      if (r.dive > 0 && r.tgt && r.tgt.hp > 0) {
        r.dive -= dt; const k = Math.min(1, dt * 12); r.x += (r.tgt.x - r.x) * k; r.y += (r.tgt.y - r.y) * k;
        if (Math.hypot(r.x - r.tgt.x, r.y - r.tgt.y) < r.tgt.r + 6) { damageEnemy(r.tgt, p.atk * 0.8 * RM('ravens') * cheats().dmgMul, false, true); spark(r.x, r.y, '#3a3050', 5, 120, 2.5, 0.3); r.dive = 0; r.tgt = null; }
      } else {
        r.dive = 0; const k = Math.min(1, dt * 8); r.x += (hx - r.x) * k; r.y += (hy - r.y) * k;
        if (r.cd <= 0) { const t = nearestTarget(r.x, r.y, null, 320); if (t) { r.tgt = t; r.dive = 0.6; } r.cd = 1.2; }
      }
    }
  }
  if (sk.poison) for (const e of enemies) if (e.pois > 0 && e.hp > 0) {
    e.poisT -= dt; e.poisTick = (e.poisTick || 0) - dt;
    if (e.poisTick <= 0) { e.poisTick = 0.5; damageEnemy(e, p.atk * 0.12 * RM('poison') * e.pois * 0.5 * cheats().dmgMul, false, true); if (Math.random() < 0.5) amb.push({ k: 'spore', x: e.x + rand(-8, 8), y: e.y, vx: 0, vy: -30, life: 0.5, max: 0.5, col: '#8aff5a' }); }
    if (e.poisT <= 0) e.pois = 0;
  }
}
function runeOnHit(e, d) {
  if (e.hp <= 0) return;
  if (p.skills.poison) { e.pois = Math.min(5, (e.pois || 0) + 1); e.poisT = 4; }
  if (p.skills.execute) {
    const th = 0.12 * RM('execute');
    if (!e.boss && e.hp < e.maxHp * th) { addText(e.x, e.y - e.r - 20, 'Urteil!', '#fff3b0', true); damageEnemy(e, e.hp + 1, false, true); return; }
  }
  if (p.hel && !e.boss && !e.passive && Math.random() < p.hel) { addText(e.x, e.y - e.r - 20, 'Hels Griff!', '#7affc8', true); damageEnemy(e, e.hp + 1, false, true); }
}
function runeOnKill(e) {
  if (p.skills.berserk) { p.bers = Math.min(10, (p.bers || 0) + 1); p.bersT = 5; }
  if (p.skills.greed && Math.random() < 0.08) { run.gems += 1; addText(e.x, e.y - 30, '+1 {gem}', '#8fe6ff'); }
}
function berserkMul() { return p.skills.berserk ? 1 + (p.bers || 0) * 0.04 * RM('berserk') : 1; }
function runeOnHurt(d) { // true = Treffer abgefangen
  if (p.skills.shield && (p.shieldT || 0) <= 0) {
    p.shieldT = 8 / RM('shield'); p.inv = 0.5; addText(p.x, p.y - 30, 'Geblockt!', '#bfe8ff', true);
    effects.push({ type: 'ring', x: p.x, y: p.y, r: 40, life: 0.3, max: 0.3, col: '190,230,255' }); sfx('hit'); return true;
  }
  return false;
}
function runeAfterHurt() {
  if (p.skills.frostnova) {
    const d = p.atk * 1.5 * RM('frostnova') * cheats().dmgMul;
    effects.push({ type: 'ring', x: p.x, y: p.y, r: 130, life: 0.45, max: 0.45, col: '170,230,255' });
    for (const e of enemies) if (e.hp > 0 && !e.under && Math.hypot(e.x - p.x, e.y - p.y) < 130 + e.r) { e.slow = 3; damageEnemy(e, d, false, true); }
    spark(p.x, p.y, '#cff4ff', 14, 240, 3, 0.4);
  }
}
function runeRevive() {
  if (p.skills.revive && !run.runeRevived) {
    run.runeRevived = true; p.hp = p.maxHp * 0.4 * RM('revive'); p.inv = 2;
    toast('{skull} Walhall ruft dich zurück in den Kampf!', '#ffe9a0'); effects.push({ type: 'ring', x: p.x, y: p.y, r: 120, life: 0.6, max: 0.6, col: '255,233,160' });
    for (const e of enemies) if (!e.boss && e.hp > 0 && Math.hypot(e.x - p.x, e.y - p.y) < 140) { const a = angTo(p, e); e.x += Math.cos(a) * 50; e.y += Math.sin(a) * 50; clampRoom(e, false); }
    return true;
  }
  return false;
}
function runeOnRoom() { if (p && p.idun) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * p.idun); }
function runeDraw() {
  if (!p) return;
  if (p.skills.shield && (p.shieldT || 0) <= 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(170,220,255,${0.5 + Math.sin(time * 4) * 0.2})`; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(p.x, p.y - 4, 26, 0, TAU); ctx.stroke(); ctx.fillStyle = 'rgba(120,190,255,.12)'; circ(ctx, p.x, p.y - 4, 26); ctx.restore();
  }
  if (p.ravens && p.skills.ravens) for (const r of p.ravens) {
    const f = Math.sin(time * 16 + r.i) * 5, dir = r.dive > 0 && r.tgt ? (r.tgt.x >= r.x ? 1 : -1) : 1;
    ctx.save(); ctx.translate(r.x, r.y); ctx.scale(dir, 1);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ell(ctx, 0, 18, 6, 2);
    ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(-11, -4 - f); ctx.lineTo(-5, 2); ctx.moveTo(2, 0); ctx.lineTo(11, -4 - f); ctx.lineTo(5, 2); ctx.lineWidth = 1.2; fs(ctx, '#1e1a28', OL);
    ctx.beginPath(); ctx.ellipse(0, 1, 6, 3.6, 0, 0, TAU); fs(ctx, '#2a2438', OL); ctx.beginPath(); ctx.arc(5, -1, 2.8, 0, TAU); fs(ctx, '#2a2438', OL);
    ctx.fillStyle = '#e8c070'; ctx.beginPath(); ctx.moveTo(7.5, -1.5); ctx.lineTo(11, -0.5); ctx.lineTo(7.5, 0.5); ctx.fill(); ctx.fillStyle = '#ffe14a'; circ(ctx, 5.8, -1.8, 0.9);
    ctx.restore();
  }
  if (p.meteors) for (const m of p.meteors) {
    const k = clamp(1 - m.t / m.t0, 0, 1);
    ctx.strokeStyle = `rgba(255,140,40,${0.4 + k * 0.4})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(m.x, m.y, 60 * (0.4 + k * 0.6), 0, TAU); ctx.stroke();
    const yy = m.y - (1 - k) * 300, xx = m.x + (1 - k) * 90;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,120,30,.5)'; circ(ctx, xx, yy, 13); ctx.restore();
    ctx.beginPath(); ctx.arc(xx, yy, 8, 0, TAU); ctx.lineWidth = 1.5; fs(ctx, '#ffb040', OL);
  }
}

/* ---------- Runenstein-Darstellung der Fähigkeiten ---------- */
const FUTHARK = [
  [[0, -4, 0, 4], [0, -2, 3, -4], [0, 0, 3, -2]], [[-2, 4, -2, -4], [-2, -4, 2, -1], [2, -1, 2, 4]], [[-2, -4, -2, 4], [-2, -2, 1, 0], [1, 0, -2, 2]],
  [[0, -4, 0, 4], [0, -4, 3, -2], [0, -2, 3, 0]], [[-2, -4, -2, 4], [-2, -4, 1, -2], [1, -2, -2, 0], [-2, 0, 2, 4]], [[2, -4, -2, 0], [-2, 0, 2, 4]],
  [[-3, -4, 3, 4], [3, -4, -3, 4]], [[-2, -4, -2, 4], [-2, -4, 1, -2], [1, -2, -2, 0]], [[-2, -4, -2, 4], [2, -4, 2, 4], [-2, -2, 2, 1]],
  [[0, -4, 0, 4], [-2, -2, 2, 1]], [[0, -4, 0, 4], [-2, -4, 2, -4], [-2, 4, 2, 4]], [[-1, -3, -3, -1], [-3, -1, -1, 1], [1, -1, 3, 1], [3, 1, 1, 3]],
  [[0, -4, 0, 4], [0, -4, 2, -2], [0, 4, -2, 2]], [[-2, -4, -2, 4], [-2, -4, 1, -2], [-2, 4, 1, 2]], [[0, -4, 0, 4], [0, -1, -3, -4], [0, -1, 3, -4]],
  [[2, -4, -2, -1], [-2, -1, 2, 1], [2, 1, -2, 4]], [[0, -4, 0, 4], [0, -4, -3, -1], [0, -4, 3, -1]], [[-2, -4, -2, 4], [-2, -4, 2, -2], [2, -2, -2, 0], [-2, 0, 2, 2], [2, 2, -2, 4]],
  [[-2, -4, -2, 4], [2, -4, 2, 4], [-2, -4, 0, -1], [0, -1, 2, -4]], [[-2, -4, -2, 4], [2, -4, 2, 4], [-2, -4, 2, 0], [2, -4, -2, 0]], [[-1, -4, -1, 4], [-1, -4, 2, -1]],
  [[0, -4, 3, 0], [3, 0, 0, 4], [0, 4, -3, 0], [-3, 0, 0, -4]], [[-3, -3, -3, 3], [3, -3, 3, 3], [-3, -3, 3, 3], [3, -3, -3, 3]],
  [[0, -4, 2, -2], [2, -2, -2, 2], [-2, -2, 2, 2], [0, -4, -2, -2], [-2, 2, -3, 4], [2, 2, 3, 4]],
];
const mirr = gl => gl.map(([a, b, c, d]) => [-a, b, -c, d]);
for (const [i, j] of [[16, 14], [0, 9], [6, 10], [21, 10], [12, 9], [3, 14], [15, 10], [18, 9], [5, 1]]) FUTHARK.push(FUTHARK[i].concat(mirr(FUTHARK[j])));
const _runeCache = {};
function drawSkillRune(g, id, cx, cy, R, lv) {
  const st = SKILL_BG[SKILL_STYLE[id] || 'atk'], idx = SKILLS.findIndex(s => s.id === id), gl = FUTHARK[(idx < 0 ? 0 : idx) % FUTHARK.length];
  g.save(); g.translate(cx, cy); g.scale(R / 20, R / 20); g.lineJoin = 'round'; g.lineCap = 'round';
  // Runenstein
  const stone = () => { g.beginPath(); g.moveTo(-13, 19); g.lineTo(-16, 2); g.quadraticCurveTo(-17, -14, -6, -19); g.quadraticCurveTo(2, -21, 9, -18); g.quadraticCurveTo(17, -12, 16, 2); g.lineTo(13, 19); g.closePath(); };
  const sg = g.createLinearGradient(-10, -20, 10, 20); sg.addColorStop(0, '#9a948c'); sg.addColorStop(0.5, '#6a645e'); sg.addColorStop(1, '#3a3632');
  stone(); g.fillStyle = sg; g.fill(); g.lineWidth = 2.6; g.strokeStyle = OL; g.stroke();
  g.save(); stone(); g.clip();
  const tg = g.createRadialGradient(0, -2, 1, 0, 0, 22); tg.addColorStop(0, st[0] + '55'); tg.addColorStop(1, st[1] + '00'); g.fillStyle = tg; g.fillRect(-20, -22, 40, 44);
  g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.ellipse(-6, -12, 8, 4, -0.5, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-14, 8); g.lineTo(-8, 10); g.moveTo(10, -10); g.lineTo(14, -6); g.stroke();
  g.restore();
  // eingeritzte, leuchtende Rune
  g.save(); g.translate(-3, -5);
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 4; g.beginPath(); for (const [a, b, c, d] of gl) { g.moveTo(a * 2.2, b * 2.2); g.lineTo(c * 2.2, d * 2.2); } g.stroke();
  g.shadowColor = st[0]; g.shadowBlur = 7; g.strokeStyle = st[0]; g.lineWidth = 2.4; g.stroke(); g.shadowBlur = 0;
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 0.9; g.stroke();
  g.restore();
  // kleines Fähigkeits-Abzeichen
  g.save(); g.translate(8.5, 9.5); g.beginPath(); g.arc(0, 0, 11, 0, TAU); const bg = g.createRadialGradient(-3, -4, 1, 0, 0, 11.5); bg.addColorStop(0, st[0]); bg.addColorStop(1, st[1]);
  g.fillStyle = bg; g.fill(); g.lineWidth = 1.6; g.strokeStyle = OL; g.stroke(); g.lineWidth = 1.1; g.strokeStyle = '#e8c070'; g.beginPath(); g.arc(0, 0, 11.8, 0, TAU); g.stroke();
  if (ICON[id]) { g.scale(0.48, 0.48); ICON[id](g); }
  g.restore();
  if (lv) for (let i = 0; i < RUNE_MAX; i++) { g.beginPath(); g.arc(-12 + i * 4.2, 21.5, 1.6, 0, TAU); g.lineWidth = 0.8; fs(g, i < lv ? '#ffd34d' : '#3a2a1a', OL); }
  g.restore();
}
function skillIconCanvas(id) {
  if (_runeCache[id]) return _runeCache[id];
  const c = document.createElement('canvas'); c.width = c.height = 96;
  drawSkillRune(c.getContext('2d'), id, 48, 50, 44);
  return (_runeCache[id] = c);
}

/* ---------- Runen-Seite im Menü ---------- */
function renderRunes() {
  const cards = SKILLS.map(s => {
    const un = skillUnlocked(s), L = runeLv(s.id);
    return `<button class="runeCard ${un ? '' : 'locked'}" data-rune="${s.id}"><canvas class="rcv" width="96" height="104" data-rn="${s.id}" data-lv="${un ? L : 0}"></canvas>
      <b>${s.name}</b><span class="small">${un ? `Stufe ${L} / ${RUNE_MAX}` : `{lock} Minenstufe ${s.unlock}`}</span></button>`;
  }).join('');
  pageSet('{rune} Runen', `${mineBarHtml()}
    <div class="hint">Jede Fähigkeit ist eine Rune. Verbessere sie mit Runensteinen und Gold – im Lauf wirken sie dann stärker. Neue Runen schaltest du mit höherer Minenstufe frei (EP gibt es für jeden Abstieg).</div>
    <div class="runeGrid">${cards}</div>`);
  $('pageBody').querySelectorAll('[data-rune]').forEach(b => b.onclick = () => openRuneDetail(b.dataset.rune));
}
function paintRunes(root) {
  root.querySelectorAll('canvas.rcv').forEach(c => { const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); drawSkillRune(g, c.dataset.rn, 48, 50, 44, +c.dataset.lv || 0); });
}
function openRuneDetail(id) {
  const s = SKILL[id], un = skillUnlocked(s), L = runeLv(id), max = L >= RUNE_MAX;
  const cr = max ? 0 : RUNE_COST.runes[L - 1], cg = max ? 0 : RUNE_COST.gold[L - 1], can = un && !max && save.runes >= cr && save.gold >= cg;
  const html = `<div class="center"><canvas class="rcv big" width="96" height="104" style="width:6.5rem;height:7rem" data-rn="${id}" data-lv="${un ? L : 0}"></canvas></div>
    <div class="center"><b>${s.name}</b> ${un ? `<span class="lv">Stufe ${L} / ${RUNE_MAX}</span>` : ''}</div>
    <div class="statgrid"><div><span>Aktuell</span><b class="small">${skillDesc(id, L)}</b></div>
    <div><span>${max ? 'Maximum' : `Stufe ${L + 1}`}</span><b class="small" style="color:#9be070">${max ? '—' : skillDesc(id, L + 1)}</b></div></div>
    <div class="small center">Max. ${s.max >= 99 ? 'beliebig oft' : s.max + '×'} pro Lauf wählbar</div>
    ${!un ? `<div class="hint center">{lock} Wird mit Minenstufe ${s.unlock} freigeschaltet (aktuell ${save.mineLv}).</div>` : max ? '<div class="hint center">{star} Maximale Runenstufe erreicht</div>'
      : `<div class="costs"><span class="${save.runes >= cr ? '' : 'no'}">{rune} ${save.runes} / ${cr}</span><span class="${save.gold >= cg ? '' : 'no'}">{gold} ${fmt(save.gold)} / ${fmt(cg)}</span></div>`}`;
  const btns = [];
  if (un && !max) btns.push({ label: '{up} Rune verbessern', cls: can ? 'gold' : '', fn: () => {
    if (!(save.runes >= cr && save.gold >= cg)) { openRuneDetail(id); return; }
    save.runes -= cr; save.gold -= cg; save.runeLv[id] = L + 1; persist(); sfx('buy'); delete _runeCache[id]; updateMenu(); renderPage(); openRuneDetail(id);
  } });
  btns.push({ label: '{check} Schließen', cls: 'green', fn: () => { hidePanel(); renderPage(); } });
  showPanel('{rune} Rune', html, btns);
  paintRunes($('panelBody'));
}

/* ---------- Truhen-Inhalt & Chancen ---------- */
function rarityOdds(minRar, luck, ch) {
  const M = ch >= 10 ? 0.0015 + luck * 0.012 + (ch - 10) * 0.001 : 0, L = ch >= 5 ? 0.008 + luck * 0.05 + (ch - 5) * 0.003 : 0, E = 0.07 + luck * 0.35, Rr = 0.3 + luck * 0.8;
  const base = [0, 0, 0, 0, 0]; let acc = 0;
  for (const [r, v] of [[4, M], [3, L], [2, E], [1, Rr]]) { const take = Math.max(0, Math.min(v, 1 - acc)); base[r] = take; acc += take; }
  base[0] = Math.max(0, 1 - acc);
  const out = [0, 0, 0, 0, 0], cap = rarCap(ch);
  base.forEach((v, r) => { out[Math.min(Math.max(r, minRar), cap)] += v; });
  return out;
}
function lootRanges(D) {
  const tier = D.tier, m = 1 + (D.lootCh - 1) * 0.5, R_ = (a, b, k) => `${fmt(Math.round(a * (1 + tier * k) * m))}–${fmt(Math.round(b * (1 + tier * k) * m))}`;
  return { gold: R_(60, 120, 1.2), gems: R_(3, 7, 1.5), parts: R_(3, 6, 1.3), runes: `${1 + Math.max(0, tier - 1)}–${2 + Math.max(0, tier - 1)}`, weapon: '1 Waffe' };
}
function showChestInfo(id) {
  const D = chestDef(id), keys = Object.keys(LOOT_W), w = keys.map(k => LOOT_W[k][D.tier]), sum = w.reduce((a, b) => a + b, 0);
  const rng = lootRanges(D), odds = rarityOdds(D.minRar, D.luck, D.lootCh);
  const NAMES = { gold: '{gold} Gold', gems: '{gem} Juwelen', parts: '{parts} Waffenteile', runes: '{rune} Runensteine', weapon: '{blade} Waffe' };
  const fixed = (D.guaranteed ? 1 : 0) + (D.chapter ? 1 : 0), free = D.rolls - fixed;
  const pct = v => v <= 0 ? '–' : (v >= 0.1 ? (v * 100).toFixed(0) : v >= 0.01 ? (v * 100).toFixed(1) : (v * 100).toFixed(2)) + ' %';
  const html = `<div class="center">${chestCanvas(id, 200, 140)}</div>
    <div class="center small">Gilt für Kapitel ${D.lootCh} · ${D.rolls} Belohnungen pro Truhe</div>
    ${fixed ? `<div class="sec">Garantiert</div><div class="infoList">${D.guaranteed ? `<div><span>${NAMES.weapon}</span><b>100 %</b></div>` : ''}${D.chapter ? `<div><span>${NAMES.runes} (${rng.runes})</span><b>100 %</b></div>` : ''}</div>` : ''}
    <div class="sec">${fixed ? `Weitere ${free} Belohnungen` : `${free} Belohnungen`} – Chance je Ziehung</div>
    <div class="infoList">${keys.map((k, i) => w[i] ? `<div><span>${NAMES[k]} <em>${rng[k]}</em></span><i style="width:${w[i] / sum * 100}%"></i><b>${pct(w[i] / sum)}</b></div>` : '').join('')}</div>
    <div class="sec">Seltenheit der Waffen</div>
    <div class="infoList">${RARITY.map((r, i) => { const locked = i > rarCap(D.lootCh); return `<div class="${locked ? 'off' : ''}"><span style="color:${r.col}">${r.name}</span><i style="width:${odds[i] * 100}%;background:${r.col}"></i><b>${locked ? `{lock} ab Kap. ${i === 3 ? 5 : 10}` : pct(odds[i])}</b></div>`; }).join('')}</div>
    ${D.types ? `<div class="sec">Bevorzugte Waffen (75 %)</div><div class="center">${D.types.map(t => `${WTYPES[t].ic} ${WTYPES[t].name}`).join(' · ')}</div>` : ''}
    <div class="hint">Mindest-Seltenheit dieser Truhe: <b style="color:${RARITY[D.minRar].col}">${RARITY[D.minRar].name}</b>. Legendär ab Kapitel 5, Mythisch ab Kapitel 10.</div>`;
  showPanel(`{scroll} ${D.name}`, html, [{ label: '{check} Verstanden', cls: 'green', fn: () => { hidePanel(); renderPage(); } }]);
  paintCanvases($('panelBody'), true);
  const c = $('panelBody').querySelector('canvas.ccv'); if (c) { const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); drawChest(g, id % 1000, c.width / 2, c.height * 0.7, c.width / 85, false, 0); }
}
