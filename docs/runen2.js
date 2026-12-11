/* ===== Tiefenzwerg v2.3 – Runen überarbeitet: Seltenheiten, neue Runen, Fusionen, schwache Runen entfernt ===== */

const RUNE_RAR = [
  { name: 'Gewöhnlich', col: '#b8b0a4' }, { name: 'Selten', col: '#5fb0ff' }, { name: 'Episch', col: '#9a6bff' },
  { name: 'Legendär', col: '#ffc23a' }, { name: 'Fusion', col: '#ff4a5a' },
];
/* schwache Runen aus dem Spiel nehmen (Stufen bleiben gespeichert) */
const RUNE_OFF = ['side', 'rear', 'bounce', 'speed', 'greed', 'giant'];
/* neue Runen */
SKILLS.push(
  { id: 'wolf', ic: '{sk_wolf}', name: 'Geris Jagd', desc: 'Ein Geisterwolf jagt Gegner', max: 2, unlock: 1 },
  { id: 'tornado', ic: '{sk_tornado}', name: 'Sturmwirbel', desc: 'Wirbelstürme saugen Gegner ein', max: 2, unlock: 1 },
  { id: 'runenova', ic: '{sk_runenova}', name: 'Runenbruch', desc: 'Jeder 8. Wurf: Runensplitter-Ring', max: 2, unlock: 2 },
  { id: 'gjallar', ic: '{sk_gjallar}', name: 'Gjallarhorn', desc: 'Druckwelle stößt Gegner weg', max: 2, unlock: 4 },
  { id: 'einherjer', ic: '{sk_einherjer}', name: 'Einherjer-Geist', desc: 'Ein Geisterkrieger wirft mit', max: 1, unlock: 8 },
  // Fusionen: erscheinen nur, wenn du beide Runen besitzt
  { id: 'muspel', ic: '{sk_muspel}', name: 'Muspels Zorn', desc: 'Fusion aus Glutstahl + Dynamitwürfe', max: 1, fusion: ['fire', 'boom'] },
  { id: 'fimbul', ic: '{sk_fimbul}', name: 'Fimbulwinter', desc: 'Fusion aus Frostklinge + Niflheims Atem', max: 1, fusion: ['ice', 'frostnova'] },
  { id: 'mjolnir', ic: '{sk_mjolnir}', name: 'Mjölnirs Zorn', desc: 'Fusion aus Funkenschlag + Mjölnirs Echo', max: 1, fusion: ['bolt', 'thunder'] },
  { id: 'gefolge', ic: '{sk_gefolge}', name: 'Odins Gefolge', desc: 'Fusion aus Geris Jagd + Hugin & Munin', max: 1, fusion: ['wolf', 'ravens'] },
  { id: 'sturmhorn', ic: '{sk_sturmhorn}', name: 'Sturmhorn', desc: 'Fusion aus Sturmwirbel + Gjallarhorn', max: 1, fusion: ['tornado', 'gjallar'] },
);
for (const s of SKILLS) SKILL[s.id] = s;
const RRAR = { atk: 0, aspd: 0, hpmax: 0, heal: 0, crit: 0, front: 0, multi: 0,
  diag: 1, pierce: 1, ricochet: 1, fire: 1, ice: 1, bolt: 1, vamp: 1, orb: 1, runenova: 1, gjallar: 1,
  boom: 2, thunder: 2, shield: 2, frostnova: 2, ravens: 2, poison: 2, berserk: 2, rage: 2, wolf: 2, tornado: 2,
  execute: 3, revive: 3, meteor: 3, mirror: 3, einherjer: 3 };
for (const s of SKILLS) { s.rar = s.fusion ? 4 : (RRAR[s.id] ?? 1); if (RUNE_OFF.includes(s.id)) s.off = true; }
/* Aufwertungen langweiliger Runen */
SKILL.atk.desc = '+30 % Angriff'; SKILL.aspd.desc = '+25 % Wurftempo'; SKILL.vamp.max = 2; SKILL.crit.desc = '+12 % Krit-Chance';
Object.assign(SKDESC, {
  atk: m => `+${pc(0.3 * m)} Angriff`, aspd: m => `+${pc(0.25 * m)} Wurftempo`, crit: m => `+${pc(0.12 * m)} Krit-Chance und +${pc(0.15 * m)} Krit-Schaden`,
  vamp: m => `Heilt ${(5 * m).toFixed(1)} % Leben pro Besiegtem`,
  hpmax: m => `+${pc(0.25 * m)} max. Leben, heilt komplett`,
  wolf: m => `Ein Geisterwolf hetzt Gegner und beißt zu (${pc(1.2 * m)} Angriff). 2× gewählt: 2 Wölfe`,
  tornado: m => `Alle ${(4.5 / m).toFixed(1)} Sek. ein Wirbelsturm, der Gegner einsaugt (${pc(0.5 * m)} Angriff pro Treffer)`,
  runenova: m => `Jeder 8. Wurf (2×: jeder 5.) sprengt 10 Runensplitter rundum (je ${pc(0.9 * m)} Angriff, durchbohrend)`,
  gjallar: m => `Alle ${(7 / m).toFixed(1)} Sek. eine Druckwelle: ${pc(1.6 * m)} Schaden, stößt Gegner weg, löscht Geschosse`,
  einherjer: m => `Ein Geisterkrieger begleitet dich und wirft zielsuchend mit (${pc(0.6 * m)} Schaden)`,
  muspel: m => `Explosionen werden zu Feuerstürmen: +${pc(0.8 * m)} Flächenschaden, alles darin brennt doppelt`,
  fimbul: m => `Alle 6 Sek. friert eine Eiswelle alles nahe ein (${pc(2 * m)} Angriff) – eingefrorene Gegner nehmen +30 % Schaden`,
  mjolnir: m => `Alle 1,6 Sek. schlagen 3 Blitze ein (je ${pc(2.2 * m)} Angriff)`,
  gefolge: m => `+2 Geisterwölfe, Wölfe & Raben machen doppelten Schaden`,
  sturmhorn: m => `Jede Gjallarhorn-Welle entfesselt 3 Wirbelstürme`,
});
/* stärkere Basiswerte */
const _r2_applySkill = applySkill;
applySkill = function (id) {
  if (id === 'atk') { p.skills.atk = (p.skills.atk || 0) + 1; const k = 1 + 0.3 * RM('atk'); p.mods.atk *= k; p.atk *= k; runeApply(id); return; }
  if (id === 'aspd') { p.skills.aspd = (p.skills.aspd || 0) + 1; const k = 1 + 0.25 * RM('aspd'); p.mods.aspd *= k; p.atkSpd *= k; runeApply(id); return; }
  if (id === 'crit') { p.skills.crit = (p.skills.crit || 0) + 1; const c = 0.12 * RM('crit'); p.mods.crit += c; p.crit += c; p.critMul += 0.15 * RM('crit'); runeApply(id); return; }
  if (id === 'hpmax') { p.skills.hpmax = (p.skills.hpmax || 0) + 1; const k = 0.25 * RM('hpmax'); p.mods.hp *= 1 + k; p.maxHp *= 1 + k; p.hp = p.maxHp; runeApply(id); return; }
  _r2_applySkill(id);
};
const _r2_RM = RM;
RM = function (id) { const m = _r2_RM(id); return p && p.skills && p.skills.gefolge && (id === 'ravens' || id === 'wolf') ? m * 2 : m; };

/* ---------- Level-Up: gewichtete Auswahl nach Seltenheit + Fusionen ---------- */
const RW = [1, 0.8, 0.55, 0.32];
function skillPool() { return SKILLS.filter(s => !s.off && !s.fusion && skillUnlocked(s) && (p.skills[s.id] || 0) < s.max && !(s.id === 'heal' && p.hp >= p.maxHp)); }
function fusionPool() { return SKILLS.filter(s => s.fusion && !p.skills[s.id] && s.fusion.every(k => p.skills[k])); }
function pickWeighted(list, n) {
  const out = [], L = list.slice();
  while (out.length < n && L.length) { const sum = L.reduce((a, s) => a + RW[s.rar], 0); let r = Math.random() * sum, i = 0; for (; i < L.length - 1; i++) { r -= RW[L[i].rar]; if (r < 0) break; } out.push(L.splice(i, 1)[0]); }
  return out;
}
function runeCardHtml(s) {
  const R = RUNE_RAR[s.rar], fu = s.fusion ? `<span class="fuse">${s.fusion.map(k => SKILL[k].name).join(' + ')}</span><br>` : '';
  return `<button class="card rcard rr${s.rar}" data-sk="${s.id}" style="--rr:${R.col}"><canvas class="scv" width="96" height="96" data-sk="${s.id}"></canvas><span><i class="rrTag">${R.name}</i><b>${s.name}</b> <span class="lv">Rune ${runeLv(s.id)}</span><br>${fu}<span class="small">${skillDesc(s.id)}</span>${p.skills[s.id] ? `<br><span class="lvl">bereits ${p.skills[s.id]}×</span>` : ''}</span></button>`;
}
showLevelUp = function () {
  state = 'levelup'; joy = null; sfx('level');
  let opts = pickWeighted(skillPool(), 3);
  const fu = fusionPool();
  if (fu.length && Math.random() < 0.8) { opts = opts.slice(0, 2); opts.unshift(pick(fu)); }
  const html = `<div class="center small">${p.level === 1 && run.room <= 1 ? '{t_bragi} Bragis Lied – wähle eine Start-Fähigkeit' : `Level ${p.level} erreicht – wähle eine Fähigkeit`}</div><div class="cards" style="margin-top:.5rem">` + opts.map(runeCardHtml).join('') + '</div>';
  showPanel(fu.length && opts[0].fusion ? '{star} Level Up – Fusion möglich!' : '{star} Level Up!', html, p.rerolls > 0 ? [{ label: `{recycle} Neu würfeln (${p.rerolls})`, cls: 'blue', fn: () => { p.rerolls--; showLevelUp(); } }] : []);
  paintCanvases($('panelBody'));
  $('panelBody').querySelectorAll('[data-sk]').forEach(b => b.onclick = () => {
    applySkill(b.dataset.sk); levelQueue--;
    if (SKILL[b.dataset.sk].fusion) { toast(`{star} Fusion: ${SKILL[b.dataset.sk].name}!`, '#ff8a9a'); effects.push({ type: 'ring', x: p.x, y: p.y, r: 120, life: 0.6, max: 0.6, col: '255,90,110' }); }
    if (levelQueue > 0) showLevelUp(); else { hidePanel(); state = 'play'; }
  });
};

/* ---------- Spiellogik der neuen Runen ---------- */
function rTargets(x, y, rad) { return enemies.filter(e => e.hp > 0 && !e.under && !e.passive && Math.hypot(e.x - x, e.y - y) < rad + e.r); }
function rDmg(k) { return p.atk * k * cheats().dmgMul; }
const _r2_runeUpdate = runeUpdate;
runeUpdate = function (dt) {
  _r2_runeUpdate(dt);
  const sk = p.skills;
  // Geisterwölfe
  const nW = (sk.wolf || 0) + (sk.gefolge ? 2 : 0);
  if (nW) {
    if (!p.wolves || p.wolves.length !== nW) p.wolves = Array.from({ length: nW }, (_, i) => ({ i, x: p.x, y: p.y, cd: 0.5 + i * 0.4, tgt: null, run: 0, face: 1, step: 0 }));
    for (const w of p.wolves) {
      w.cd -= dt; w.step += dt * 12;
      if (w.tgt && w.tgt.hp > 0 && w.run > 0) {
        w.run -= dt; const dx = w.tgt.x - w.x, dy = w.tgt.y - w.y, d = Math.hypot(dx, dy) || 1, sp = 520 * dt;
        w.x += dx / d * Math.min(sp, d); w.y += dy / d * Math.min(sp, d); w.face = dx >= 0 ? 1 : -1;
        if (d < w.tgt.r + 12) { damageEnemy(w.tgt, rDmg(1.2 * RM('wolf')), Math.random() < p.crit, true); spark(w.x, w.y, '#cfe8ff', 6, 140, 2.5, 0.3);
          if (!w.tgt.boss) { const a = Math.atan2(dy, dx); w.tgt.x += Math.cos(a) * 10; w.tgt.y += Math.sin(a) * 10; clampRoom(w.tgt, false); }
          w.tgt = null; w.run = 0; w.cd = 0.85; }
      } else {
        w.tgt = null; const a = time * 1.4 + w.i * TAU / nW, hx = p.x + Math.cos(a) * 46, hy = p.y + 18 + Math.sin(a) * 18;
        const k = Math.min(1, dt * 6); w.face = hx >= w.x ? 1 : -1; w.x += (hx - w.x) * k; w.y += (hy - w.y) * k;
        if (w.cd <= 0) { const t = nearestTarget(w.x, w.y, null, 340); if (t) { w.tgt = t; w.run = 0.9; } w.cd = 0.4; }
      }
    }
  } else p.wolves = null;
  // Wirbelstürme
  p.tornados = p.tornados || [];
  if (sk.tornado) { p.toT = (p.toT ?? 1.5) - dt; if (p.toT <= 0) { p.toT = 4.5 / RM('tornado') * (sk.tornado > 1 ? 0.65 : 1); spawnTornado(p.x, p.y); } }
  for (let i = p.tornados.length - 1; i >= 0; i--) {
    const t = p.tornados[i]; t.life -= dt; t.tick -= dt; t.a += dt * 9;
    if (!t.tgt || t.tgt.hp <= 0) t.tgt = nearestTarget(t.x, t.y, null, 500);
    if (t.tgt) { const dx = t.tgt.x - t.x, dy = t.tgt.y - t.y, d = Math.hypot(dx, dy) || 1; t.x += dx / d * 95 * dt; t.y += dy / d * 95 * dt; }
    for (const e of rTargets(t.x, t.y, 90)) if (!e.boss) { const dx = t.x - e.x, dy = t.y - e.y, d = Math.hypot(dx, dy) || 1; e.x += dx / d * Math.min(d, 70 * dt); e.y += dy / d * Math.min(d, 70 * dt); }
    if (t.tick <= 0) { t.tick = 0.3; for (const e of rTargets(t.x, t.y, 40)) damageEnemy(e, rDmg(0.5 * RM('tornado')), false, true); }
    if (Math.random() < dt * 20) amb.push({ k: 'spore', x: t.x + rand(-18, 18), y: t.y + rand(-10, 10), vx: rand(-40, 40), vy: -60, life: 0.5, max: 0.5, col: '#d8d0c0' });
    if (t.life <= 0) p.tornados.splice(i, 1);
  }
  // Gjallarhorn
  if (sk.gjallar) { p.gjT = (p.gjT ?? 3) - dt; if (p.gjT <= 0) { p.gjT = 7 / RM('gjallar') * (sk.gjallar > 1 ? 0.72 : 1); gjallarBlast(); } }
  // Runensplitter
  if (p.rshards && p.rshards.length) for (let i = p.rshards.length - 1; i >= 0; i--) {
    const s = p.rshards[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    for (const e of rTargets(s.x, s.y, 8)) if (!s.hit.has(e)) { s.hit.add(e); damageEnemy(e, rDmg(0.9 * RM('runenova')), Math.random() < p.crit, true); spark(s.x, s.y, '#ffe08a', 3, 90, 2, 0.2); }
    if (s.life <= 0) p.rshards.splice(i, 1);
  }
  // Fimbulwinter
  if (sk.fimbul) { p.fiT = (p.fiT ?? 2) - dt; if (p.fiT <= 0) { p.fiT = 6;
    for (const e of rTargets(p.x, p.y, 210)) { e.slow = 4; e.frozen = 1.6; damageEnemy(e, rDmg(2 * RM('fimbul')), false, true); }
    effects.push({ type: 'ring', x: p.x, y: p.y, r: 210, life: 0.6, max: 0.6, col: '190,235,255' }); effects.push({ type: 'ring', x: p.x, y: p.y, r: 140, life: 0.45, max: 0.45, col: '255,255,255' });
    spark(p.x, p.y, '#e0f6ff', 26, 320, 3, 0.6); addText(p.x, p.y - 40, 'Fimbulwinter!', '#cff4ff', true); sfx('zap'); shake = Math.max(shake, 5); } }
  for (const e of enemies) if (e.frozen > 0) { e.frozen -= dt; e.slow = Math.max(e.slow || 0, 0.2); }
  // Mjölnirs Zorn
  if (sk.mjolnir) { p.mjT = (p.mjT ?? 1) - dt; if (p.mjT <= 0) { p.mjT = 1.6; const live = rTargets(p.x, p.y, 460);
    for (let i = 0; i < 3 && live.length; i++) { const t = live.splice(Math.floor(Math.random() * live.length), 1)[0]; const d = rDmg(2.2 * RM('mjolnir')); damageEnemy(t, d, false); chainBolt(t, d * 0.3);
      effects.push({ type: 'skybolt', x: t.x, y: t.y, life: 0.3, max: 0.3 }); }
    sfx('zap'); shake = Math.max(shake, 3); } }
  // Einherjer-Geist folgt
  if (sk.einherjer) { const hx = p.x - 34 * p.face, hy = p.y - 26 + Math.sin(time * 3) * 4; p.ghX = p.ghX ?? hx; p.ghY = p.ghY ?? hy; const k = Math.min(1, dt * 5); p.ghX += (hx - p.ghX) * k; p.ghY += (hy - p.ghY) * k; }
};
function spawnTornado(x, y) { if ((p.tornados = p.tornados || []).length < 6) p.tornados.push({ x, y, life: 3, tick: 0, a: 0, tgt: null }); }
function gjallarBlast() {
  const R0 = 175;
  for (const e of rTargets(p.x, p.y, R0)) { damageEnemy(e, rDmg(1.6 * RM('gjallar')), false, true); if (!e.boss) { const a = angTo(p, e); e.x += Math.cos(a) * 46; e.y += Math.sin(a) * 46; if (!e.fly) for (const o of obstacles) pushOut(e, o); clampRoom(e, false); } }
  for (let i = ebullets.length - 1; i >= 0; i--) if (Math.hypot(ebullets[i].x - p.x, ebullets[i].y - p.y) < R0) ebullets.splice(i, 1);
  effects.push({ type: 'ring', x: p.x, y: p.y, r: R0, life: 0.5, max: 0.5, col: '255,226,150' }); effects.push({ type: 'ring', x: p.x, y: p.y, r: R0 * 0.6, life: 0.35, max: 0.35, col: '255,255,230' });
  addText(p.x, p.y - 44, 'Gjallarhorn!', '#ffe9a0', true); sfx('alarm'); shake = Math.max(shake, 6);
  if (p.skills.sturmhorn) for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + time; spawnTornado(p.x + Math.cos(a) * 60, p.y + Math.sin(a) * 60); }
}
/* Würfe: Runenbruch-Zähler und Einherjer-Würfe */
const _r2_fireVolley = fireVolley;
fireVolley = function (t) {
  _r2_fireVolley(t);
  if (fireVolley.mir || !p) return;
  const sk = p.skills;
  if (sk.runenova) { p.rnC = (p.rnC || 0) + 1; if (p.rnC >= (sk.runenova > 1 ? 5 : 8)) { p.rnC = 0; p.rshards = p.rshards || [];
    const o = rand(0, TAU); for (let i = 0; i < 10; i++) { const a = o + i * TAU / 10; p.rshards.push({ x: p.x, y: p.y - 6, vx: Math.cos(a) * 430, vy: Math.sin(a) * 430, life: 0.75, hit: new Set(), g: i % RUNE_GLYPHS.length }); }
    effects.push({ type: 'ring', x: p.x, y: p.y, r: 60, life: 0.3, max: 0.3, col: '255,224,138' }); sfx('magic'); } }
  if (sk.einherjer && t && p.ghX !== undefined) {
    const WT = WTYPES[p.wtype], a = Math.atan2(t.y - p.ghY, t.x - p.ghX), spd = WT.spd, life = WT.proj === 'bomb' ? clamp(Math.hypot(t.x - p.ghX, t.y - p.ghY) / spd, 0.3, 1.4) : 2;
    pshots.push({ x: p.ghX, y: p.ghY, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r: 8, spin: 0, kind: p.wtype, bounce: 0, rico: 0, pierce: !!WT.pierce, hit: new Set(),
      life, life0: life, t: 0, out: 0.42, back: false, dm: 0.6 * RM('einherjer'), homing: WT.proj !== 'bomb', bomb: WT.proj === 'bomb', ghost: true });
  }
};
/* Muspels Zorn & eingefrorene Gegner */
const _r2_hitEnemy = hitEnemy;
hitEnemy = function (e, s) {
  _r2_hitEnemy(e, s);
  if (p.skills.muspel && (p.muCd || 0) <= time) {
    p.muCd = time + 0.22; const d = playerDamage().d * 0.8 * RM('muspel');
    explode(e.x, e.y, 95, d, '255,110,30', null);
    for (const o of rTargets(e.x, e.y, 95)) { o.burn = 3; o.burnDps = p.atk * 0.7 * cheats().dmgMul; }
  }
};
const _r2_damageEnemy = damageEnemy;
damageEnemy = function (e, d, crit, silent) { if (e.frozen > 0) d *= 1.3; return _r2_damageEnemy(e, d, crit, silent); };
/* Zeichnen */
const _r2_runeDraw = runeDraw;
runeDraw = function () {
  _r2_runeDraw();
  if (!p) return;
  if (p.tornados) for (const t of p.tornados) {
    const fade = Math.min(1, t.life * 2);
    ctx.save(); ctx.translate(t.x, t.y); ctx.globalAlpha = fade;
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ell(ctx, 0, 6, 26, 8);
    for (let k = 0; k < 7; k++) { const y = 2 - k * 9, rw = 10 + k * 4.5, off = Math.sin(t.a + k * 0.9) * (3 + k);
      ctx.strokeStyle = `rgba(${220 - k * 6},${226 - k * 4},${235},${0.75 - k * 0.06})`; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.ellipse(off, y, rw, rw * 0.32, 0, t.a + k, t.a + k + 4.6); ctx.stroke(); }
    ctx.restore();
  }
  if (p.rshards) for (const s of p.rshards) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glowSpr('#ffd86a'), s.x - 16, s.y - 16, 32, 32); ctx.restore();
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(Math.atan2(s.vy, s.vx) + Math.PI / 2); drawRune(ctx, s.g, 0, 0, 9); ctx.restore();
  }
  for (const e of enemies) if (e.frozen > 0 && e.hp > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, e.frozen * 2) * 0.8; ctx.fillStyle = 'rgba(190,235,255,.35)'; circ(ctx, e.x, e.y, e.r + 6);
    for (let k = 0; k < 5; k++) crystalSpike(ctx, e.x + Math.cos(k * 1.26) * e.r * 0.8, e.y + Math.sin(k * 1.26) * e.r * 0.6 + 4, '#dff4ff', 10, Math.cos(k * 1.26) * 0.6); ctx.restore(); }
  if (p.wolves) for (const w of p.wolves) drawSpiritWolf(ctx, w.x, w.y, w.face, w.step, w.run > 0);
  if (p.skills.einherjer && p.ghX !== undefined) {
    ctx.save(); ctx.globalAlpha = 0.5 + Math.sin(time * 4) * 0.1;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glowSpr('#8fd0ff'), p.ghX - 30, p.ghY - 36, 60, 60); ctx.restore();
    ctx.filter = 'grayscale(1) brightness(1.5) sepia(.6) hue-rotate(165deg)';
    drawDwarf(ctx, p.ghX, p.ghY, p.face, 0.85, outfitObj(), { t: time, weapon: p.wtype, metal: '#cfe8ff' });
    ctx.restore();
  }
};
function drawSpiritWolf(g, x, y, face, step, running) {
  g.save(); g.translate(x, y); g.scale(face, 1);
  g.fillStyle = 'rgba(0,0,0,.22)'; ell(g, 0, 9, 14, 3.5);
  g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#8fd0ff'), -26, -24, 52, 44); g.restore();
  g.globalAlpha *= 0.9; g.lineJoin = 'round'; g.lineCap = 'round';
  const l = Math.sin(step) * (running ? 5 : 2.5), tw = Math.sin(step * 0.7) * 2;
  // Beine
  for (const [lw, c] of [[3.8, OL], [2.1, '#cfe8ff']]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath();
    g.moveTo(-7, 1); g.lineTo(-9 - l * 0.2, 5); g.lineTo(-7 - l * 0.6, 9); g.moveTo(-4, 2); g.lineTo(-4 + l * 0.6, 9);
    g.moveTo(6, 2); g.lineTo(6 - l * 0.6, 9); g.moveTo(9, 2); g.lineTo(9 + l * 0.6, 9); g.stroke(); }
  // Geister-Rute mit Nebelschweif
  g.lineWidth = 1.4; g.beginPath(); g.moveTo(-10, -3); g.quadraticCurveTo(-17, -10 + tw, -23, -6 + tw); g.lineTo(-21, -4 + tw); g.lineTo(-25, -1 + tw); g.lineTo(-20, 0 + tw);
  g.quadraticCurveTo(-15, 2, -10, 1); g.closePath(); fs(g, '#a8d4ff', OL);
  g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { g.fillStyle = `rgba(160,210,255,${0.25 - k * 0.07})`; circ(g, -26 - k * 4, -1 + tw - k * 1.5 + Math.sin(step + k) * 1.5, 3 - k * 0.6); } g.restore();
  // Körper
  const bg = g.createLinearGradient(0, -7, 0, 6); bg.addColorStop(0, '#8ec4ff'); bg.addColorStop(1, '#e8f6ff');
  g.beginPath(); g.moveTo(-11, -1); g.quadraticCurveTo(-5, -6.5, 4, -7); g.quadraticCurveTo(10, -7, 11, -2); g.lineTo(10, 4);
  g.lineTo(6, 5.5); g.lineTo(4, 4); g.lineTo(0, 5.5); g.quadraticCurveTo(-6, 3.5, -9, 4.5); g.quadraticCurveTo(-12, 3, -11, -1); g.closePath(); g.lineWidth = 1.5; fs(g, bg, OL);
  // Rückenmähne
  g.beginPath(); g.moveTo(-3, -6); for (let k = 0; k < 4; k++) { const xx = -2.5 + k * 3; g.lineTo(xx + 0.6, -10 - (k === 1 || k === 2 ? 1.2 : 0)); g.lineTo(xx + 2.2, -6.6); } g.lineTo(10, -4); g.closePath(); fs(g, '#7ab4f0', OL);
  // Halskrause + Kopf
  g.beginPath(); for (let k = 0; k <= 8; k++) { const a = -2.1 + k * 0.4, rr = k % 2 ? 4.5 : 7.5; g.lineTo(10 + Math.cos(a) * rr, -2 + Math.sin(a) * rr); } g.closePath(); fs(g, '#d8eeff', OL);
  for (const ex of [9.5, 12.5]) { g.beginPath(); g.moveTo(ex, -7.5); g.lineTo(ex + 1, -14.5); g.lineTo(ex + 4, -8); g.closePath(); fs(g, '#bfe0ff', OL); }
  g.beginPath(); g.ellipse(12, -5, 5, 4, -0.1, 0, TAU); fs(g, '#d8eeff', OL);
  g.beginPath(); g.moveTo(14.5, -7.5); g.lineTo(21.5, -4.8); g.quadraticCurveTo(22.8, -3.6, 21.5, -2.4); g.lineTo(15, -1.5); g.closePath(); fs(g, '#eef8ff', OL);
  g.fillStyle = OL; ell(g, 21.6, -4.2, 1.3, 1);
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(17, -2); g.lineTo(17.6, 0.2); g.lineTo(18.2, -2); g.fill();
  g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#2a8aff'), 10, -12, 12, 10); g.restore();
  g.fillStyle = '#2a6aff'; g.beginPath(); g.moveTo(12.6, -6.2); g.quadraticCurveTo(14.4, -7.8, 16.4, -6.6); g.quadraticCurveTo(14.4, -5.4, 12.6, -6.2); g.fill();
  g.restore();
}

/* ---------- Icons der neuen Runen ---------- */
Object.assign(SKILL_STYLE, { wolf: 'ice', tornado: 'stone', runenova: 'gold', gjallar: 'atk', einherjer: 'myst', muspel: 'fusion', fimbul: 'fusion', mjolnir: 'fusion', gefolge: 'fusion', sturmhorn: 'fusion' });
Object.assign(SKILL_BG, { fusion: ['#ff6a7a', '#3a0614'] });
function iHorn(g) { g.beginPath(); g.moveTo(-14, 8); g.quadraticCurveTo(-6, -12, 12, -10); g.lineTo(13, -3); g.quadraticCurveTo(0, -4, -9, 12); g.closePath(); g.lineWidth = 1.6; fs(g, '#f0e0b8', OL);
  g.strokeStyle = '#c9a24a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-4, -4); g.lineTo(-1, 3); g.moveTo(4, -8); g.lineTo(5, -1); g.stroke(); g.beginPath(); g.ellipse(12.5, -6.5, 2.2, 4, 0, 0, TAU); fs(g, '#3a2a1a', OL); }
function iSpiral(g, col = '#e8eef4') { for (const [lw, c] of [[5, OL], [2.6, col]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let a = 0; a < 12; a += 0.3) { const r = 2 + a * 1.15; g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.75 - a * 0.5 + 5); } g.stroke(); } }
Object.assign(ICON, {
  wolf: g => { g.save(); g.scale(1.1, 1.1); g.beginPath(); g.moveTo(-12, 8); g.lineTo(-10, -6); g.lineTo(-8, -15); g.lineTo(-3, -7); g.lineTo(3, -7); g.lineTo(8, -15); g.lineTo(10, -6); g.lineTo(12, 8); g.lineTo(0, 14); g.closePath(); g.lineWidth = 1.8; fs(g, '#d8eeff', OL);
    g.fillStyle = '#2a6aff'; g.beginPath(); g.moveTo(-7, -1); g.lineTo(-2, 1); g.lineTo(-7, 2); g.fill(); g.beginPath(); g.moveTo(7, -1); g.lineTo(2, 1); g.lineTo(7, 2); g.fill(); g.fillStyle = OL; ell(g, 0, 8, 2.5, 1.8); g.restore(); },
  tornado: g => iSpiral(g),
  runenova: g => { for (let i = 0; i < 8; i++) { const a = i * TAU / 8; iArrow(g, Math.cos(a) * 4, Math.sin(a) * 4, Math.cos(a) * 15, Math.sin(a) * 15, '#ffe08a'); } g.save(); drawRune(g, 1, 0, 0, 8); g.restore(); },
  gjallar: g => iHorn(g),
  einherjer: g => { g.save(); g.globalAlpha = 0.9; g.beginPath(); g.arc(0, -2, 11, Math.PI, 0); g.lineTo(11, 12); g.lineTo(6, 8); g.lineTo(0, 12); g.lineTo(-6, 8); g.lineTo(-11, 12); g.closePath(); g.lineWidth = 1.8; fs(g, '#cfe8ff', OL);
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 9, -6); g.quadraticCurveTo(s * 18, -10, s * 16, -18); g.quadraticCurveTo(s * 12, -10, s * 7, -10); g.closePath(); fs(g, '#f0e0b8', OL); }
    g.fillStyle = '#2a4a8a'; ell(g, -4, 0, 2, 2.6); ell(g, 4, 0, 2, 2.6); g.restore(); },
  muspel: g => { g.save(); g.scale(0.85, 0.85); ICON.boom(g); g.restore(); g.save(); g.translate(7, -7); g.scale(0.6, 0.6); ICON.fire(g); g.restore(); },
  fimbul: g => { for (let i = 0; i < 6; i++) { const a = i * TAU / 6; iPoly(g, [[0, 0], [Math.cos(a) * 15, Math.sin(a) * 15]], false, '#e0f6ff'); iPoly(g, [[Math.cos(a) * 9, Math.sin(a) * 9], [Math.cos(a + 0.5) * 13, Math.sin(a + 0.5) * 13]], false, '#e0f6ff'); } },
  mjolnir: g => { g.save(); g.rotate(-0.4); g.translate(-2, 3); drawWeaponShape(g, 'hammer', '#ffe9a0'); g.restore(); for (const [x, y] of [[-10, -8], [10, -8], [9, 8]]) { g.save(); g.translate(x, y); g.scale(0.38, 0.38); ICON.bolt(g); g.restore(); } },
  gefolge: g => { g.save(); g.translate(-4, 3); g.scale(0.75, 0.75); ICON.wolf(g); g.restore(); g.save(); g.translate(6, -6); g.scale(0.6, 0.6); ICON.ravens(g); g.restore(); },
  sturmhorn: g => { g.save(); g.translate(-3, 3); g.scale(0.8, 0.8); iHorn(g); g.restore(); g.save(); g.translate(8, -6); g.scale(0.5, 0.5); iSpiral(g); g.restore(); },
});

/* ---------- Runen-Seite: nach Seltenheit sortiert, mit Fusionen ---------- */
renderRunes = function () {
  const card = s => {
    const un = s.fusion ? true : skillUnlocked(s), L = runeLv(s.id), R = RUNE_RAR[s.rar];
    return `<button class="runeCard rr${s.rar} ${un ? '' : 'locked'}" style="--rr:${R.col}" data-rune="${s.id}"><canvas class="rcv" width="96" height="104" data-rn="${s.id}" data-lv="${un ? L : 0}"></canvas>
      <b>${s.name}</b><span class="small">${un ? `Stufe ${L} / ${RUNE_MAX}` : `{lock} Minenstufe ${s.unlock}`}</span></button>`;
  };
  const groups = [0, 1, 2, 3].map(r => {
    const list = SKILLS.filter(s => !s.off && !s.fusion && s.rar === r);
    return `<div class="rSec" style="--rr:${RUNE_RAR[r].col}"><div class="rSecT"><i></i>${RUNE_RAR[r].name}e Runen <span class="small">${list.filter(skillUnlocked).length} / ${list.length}</span></div><div class="runeGrid">${list.map(card).join('')}</div></div>`;
  }).join('');
  const fus = SKILLS.filter(s => s.fusion).map(s => `<button class="fuseRow" data-rune="${s.id}">
      <canvas class="rcv sm" width="96" height="104" data-rn="${s.fusion[0]}" data-lv="0"></canvas><b>+</b><canvas class="rcv sm" width="96" height="104" data-rn="${s.fusion[1]}" data-lv="0"></canvas><b>=</b>
      <canvas class="rcv sm fz" width="96" height="104" data-rn="${s.id}" data-lv="0"></canvas><span><b>${s.name}</b><br><span class="small">${SKDESC[s.id](1)}</span></span></button>`).join('');
  pageSet('{rune} Runen', `${mineBarHtml()}
    <div class="hint">Runen sind deine Fähigkeiten im Lauf. Seltene Runen erscheinen seltener beim Level-Up, sind aber stärker. Besitzt du zwei passende Runen, kann eine <b style="color:#ff6a7a">Fusion</b> erscheinen!</div>
    ${groups}
    <div class="rSec fus" style="--rr:#ff4a5a"><div class="rSecT"><i></i>Runen-Fusionen</div>${fus}</div>`);
  $('pageBody').querySelectorAll('[data-rune]').forEach(b => b.onclick = () => openRuneDetail(b.dataset.rune));
};
