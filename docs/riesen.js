'use strict';
/* ===== Tiefenzwerg 6.0 – Die Riesenreiche: Kapitel 17–20 =====
   Eisenwald (Gríðr), Þrymheim (Þjazi), Steinfeld (Hrungnir), Utgard (Utgarða-Loki).
   Neue Gegner, eigene Endbosse, Boss-Relikte mit Spezialkraft + Animation, passende Rüstungssets, Kulissen, Saga. */

/* ---------------- Kapitel ---------------- */
CHAPTERS.push(
  { name: 'Járnviðr – der Eisenwald', short: 'Eisenwald', desc: 'Schwarze Eisenbäume, rostiges Laub und Wolfsaugen im Dunkeln. Hier haust die Riesin Gríðr.',
    floor: '#2e2824', wall: '#0e0b09', rock: '#5a5048', pit: 'abyss', accent: '#ff9a4a', slime: '#8a6a4a',
    dark: 'rgba(6,3,2,0.55)', boss: 'Eisenhexe Gríðr', bossCol: '#4a3a30', glow: '#ffb070', bullet: 'iron',
    critter: 'rat', mush: '#ff9a4a', props: ['roots', 'bones', 'runestone', 'lantern', 'roots', 'crate'],
    enemies: ['hag', 'wolf', 'jotunn', 'spider', 'troll', 'draugr', 'archer', 'bat'], golemCol: '#4a4038', gb: 'rock', cb: 'iron', crys: ['#ff9a4a', '#ffd8a0'], summon: 'wolf',
    wolf: '#4a4440', ghost: '#ffc890', chest: { name: 'Eisenholztruhe', types: [] } },
  { name: 'Þrymheim – die Sturmgipfel', short: 'Þrymheim', desc: 'Eisige Gipfel über den Wolken. Der Riese Þjazi jagt hier in Adlergestalt.',
    floor: '#46505e', wall: '#141820', rock: '#8a94a4', pit: 'abyss', accent: '#bfe0ff', slime: '#9ab8d8',
    dark: 'rgba(4,6,10,0.4)', boss: 'Sturmadler Þjazi', bossCol: '#6a5a4a', glow: '#dff0ff', bullet: 'gust',
    critter: 'beetle', mush: '#bfe0ff', props: ['crystals', 'runestone', 'bones', 'lantern', 'crystals'],
    enemies: ['falcon', 'valkyrie', 'jotunn', 'wolf', 'eye', 'archer', 'wraith', 'crystal'], golemCol: '#8a94a8', gb: 'ice', cb: 'gust', crys: ['#bfe0ff', '#ffffff'], summon: 'falcon',
    wolf: '#dfe6ee', ghost: '#e8f4ff', chest: { name: 'Adlerhorst-Truhe', types: [] } },
  { name: 'Grjótúnagarðar – Hrungnirs Steinfeld', short: 'Steinfeld', desc: 'Ein Feld aus Wetzsteinen und Geröll. Hrungnir, der Riese mit dem Herz aus Stein, wartet auf einen würdigen Gegner.',
    floor: '#463c34', wall: '#14100c', rock: '#7a6e60', pit: 'abyss', accent: '#e8c890', slime: '#a08a6a',
    dark: 'rgba(6,4,2,0.5)', boss: 'Steinriese Hrungnir', bossCol: '#6a6058', glow: '#ffd8a0', bullet: 'stone',
    critter: 'rat', mush: '#e8c890', props: ['bones', 'runestone', 'obsidian', 'cart', 'crate', 'barrel'],
    enemies: ['jotunn', 'golem', 'troll', 'worm', 'goblin', 'bomber', 'archer', 'hag'], golemCol: '#6a6058', gb: 'rock', cb: 'stone', crys: ['#e8c890', '#fff0d0'], summon: 'golem',
    wolf: '#7a6e60', ghost: '#ffe0b0', chest: { name: 'Wetzsteintruhe', types: [] } },
  { name: 'Utgard – Burg der Trugriesen', short: 'Utgard', desc: 'Eine Burg so hoch, dass man den Kopf in den Nacken legen muss. Nichts hier ist, wie es scheint.',
    floor: '#382838', wall: '#120a14', rock: '#6a5470', pit: 'abyss', accent: '#ff7ad8', slime: '#c07aff',
    dark: 'rgba(6,2,8,0.5)', boss: 'Utgarða-Loki, König der Riesen', bossCol: '#4a2a4a', glow: '#ffb0f0', bullet: 'loki',
    critter: 'rat', mush: '#ff7ad8', props: ['lantern', 'runestone', 'barrel', 'crate', 'bones', 'crystals'],
    enemies: ['trug', 'jotunn', 'hag', 'falcon', 'wraith', 'imp', 'troll', 'valkyrie', 'salamander'], golemCol: '#5a4460', gb: 'rune', cb: 'loki', crys: ['#ff7ad8', '#ffe0f8'], summon: 'trug',
    wolf: '#5a4060', ghost: '#ffb0f0', chest: { name: 'Trugschatulle von Utgard', types: [] } },
);
const RZ_CH0 = CHAPTERS.length - 3; // 17
CHEST_STYLE[27] = { body: '#3a302a', body2: '#120c08', band: '#6a6058', trim: '#ffb070', lock: '#ff9a4a', glow: '255,150,80', emblem: 4, spikes: '#4a4440' };
CHEST_STYLE[28] = { body: '#dfe8f2', body2: '#8a9ab0', band: '#7a5a3a', trim: '#ffffff', lock: '#bfe0ff', glow: '200,230,255', emblem: 1, spikes: '#ffffff' };
CHEST_STYLE[29] = { body: '#7a6e60', body2: '#3a3028', band: '#4a4038', trim: '#ffe0b0', lock: '#ffb050', glow: '255,200,120', emblem: 3, spikes: '#8a7e70' };
CHEST_STYLE[30] = { body: '#4a2a4a', body2: '#160a18', band: '#ff7ad8', trim: '#ffe0f8', lock: '#ff7ad8', glow: '255,122,216', emblem: 5, rainbow: true };

/* Alte Spielstände: Kapitel 16 geschafft → 17 freischalten */
try { if (save && save.cleared && save.cleared[16] && save.unlocked < 17) { save.unlocked = 17; persist(); } } catch (e) { }

/* ---------------- Kapitel-Waffen (je eine, dafür eigenständig) ---------------- */
[
  ['eisendorn', 17, 'spear', 'Eisendornspeer', 'Durchbohrt alles – zersplittert beim Kill', '#ff9a4a', { pierce: true, shatter: true }, 'Rostzahn', 'Járnviðrs Zorn'],
  ['sturmfeder', 18, 'dagger', 'Sturmfedern', '3 zielsuchende Sturmfedern pro Wurf', '#dff0ff', { count: 3, homing: true, atk: 0.42, col: '#dff0ff' }, 'Windreiter', 'Hræsvelgs Schwinge'],
  ['steinkeule', 19, 'hammer', 'Steinkeule', 'Riesenkeule: Schockwelle und Steinexplosion', '#e8c890', { shock: true, aoe: { r: 70, mul: 0.6 }, atk: 1.9, aspd: 0.58, col: '#e8c890' }, 'Bergfaust', 'Grjótúns Gewicht'],
  ['trugrad', 20, 'disc', 'Trugrad', 'Zwei Räder, Treffer springen als Blitz weiter', '#ff7ad8', { count: 2, chain: 2, atk: 0.55, col: '#ff7ad8' }, 'Gaukelkreis', 'Rad von Utgard'],
].forEach(([k, ch, base, name, desc, tint, mods, L, M]) => {
  const w = Object.assign({}, WTYPES[base], mods, { name, desc, ic: `{w_${k}}`, base, tint, ch });
  w.atk = +(w.atk * (1 + ch * 0.015)).toFixed(3);
  WTYPES[k] = w; LEGEND_NAMES[k] = L; MYTHIC_NAMES[k] = M;
  CH_WEAPONS[ch] = [k];
});
CHAPTERS[16].chest.types = ['eisendorn', 'wolfsaxt', 'riesenhacke'];
CHAPTERS[17].chest.types = ['sturmfeder', 'gletscherspeer', 'nebelzepter'];
CHAPTERS[18].chest.types = ['steinkeule', 'ahnenhammer', 'russbombe'];
CHAPTERS[19].chest.types = ['trugrad', 'trugklingen', 'spiegelrad'];

/* ---------------- neue Gegner ---------------- */
Object.assign(EN, {
  hag:    { name: 'Eisenhexe',      r: 15, hp: 95,  dmg: 56, speed: 62,  xp: 18, gold: 7 },
  falcon: { name: 'Sturmfalke',     r: 14, hp: 72,  dmg: 58, speed: 125, xp: 16, gold: 6, fly: true },
  jotunn: { name: 'Jötunn-Krieger', r: 28, hp: 340, dmg: 82, speed: 44,  xp: 34, gold: 14 },
  trug:   { name: 'Trugriese',      r: 18, hp: 115, dmg: 60, speed: 70,  xp: 20, gold: 8 },
});
const JOT_PAL = {
  17: { skin: '#8a7c6c', hair: '#3a3028', cloth: '#5a3a22', armor: '#4a4a52', eye: '#ffb040', club: '#3a3430' },
  18: { skin: '#a8c4dc', hair: '#f0f8ff', cloth: '#4a5a70', armor: '#dfe8f0', eye: '#bff4ff', club: '#cfe8f8' },
  19: { skin: '#9a8a78', hair: '#5a4a3a', cloth: '#6a4a2a', armor: '#7a6e60', eye: '#ffd080', club: '#8a7e70' },
  20: { skin: '#9a86a8', hair: '#2a1a30', cloth: '#5a2a5a', armor: '#4a3a58', eye: '#ff7ad8', club: '#6a5470' },
};
function jotPal() { return JOT_PAL[run && run.ch] || { skin: '#9a8a78', hair: '#4a3a2a', cloth: '#5a3a22', armor: CH.golemCol || '#6a6058', eye: '#ffcf6b', club: '#6a5a4a' }; }
function rzFree(x, y, r) { return x > R.x + 30 && x < R.x + R.w - 30 && y > R.y + 40 && y < R.y + R.h - 30 && !blockedAt(x, y, r, true); }

AI.hag = function (e, dt, sm) {
  e.t -= dt;
  if (e.state === 'aim') {
    if (e.t <= 0) { const a = angTo(e, p); for (const o of [-0.3, 0, 0.3]) ebq(e, a + o, 195, 8, 'iron', 0.9, 4); sfx('shoot'); e.state = 'idle'; e.t = rand(1.8, 2.6); e.n++; }
    return;
  }
  keepDist(e, dt, sm, 170, 300, 0.7);
  if (e.t <= 0) {
    if (e.n % 3 === 2) { // kurzer Sprung durch den Schatten
      for (let k = 0; k < 12; k++) { const a = rand(0, TAU), d = rand(150, 250), x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d;
        if (rzFree(x, y, e.r)) { spark(e.x, e.y, '#ff9a4a', 10, 160, 3, 0.4); e.x = x; e.y = y; spark(x, y, '#ffd8a0', 10, 160, 3, 0.4); break; } }
      e.n++; e.t = 0.5; return;
    }
    e.state = 'aim'; e.t = 0.7;
  }
};
AI.falcon = function (e, dt, sm) {
  e.t -= dt;
  if (e.state === 'aim') { if (e.t > 0.2) e.ang = angTo(e, p); if (e.t <= 0) { e.state = 'dive'; e.t = 0.42; e.ft = 0; sfx('zap'); } return; }
  if (e.state === 'dive') {
    mv(e, Math.cos(e.ang) * 600 * sm * dt, Math.sin(e.ang) * 600 * sm * dt);
    e.ft -= dt; if (e.ft <= 0) { e.ft = 0.09; ebq(e, e.ang + Math.PI + rand(-0.6, 0.6), 60, 5, 'feather', 0.6, 2.2); }
    if (e.t <= 0) { e.state = 'idle'; e.t = rand(1.8, 2.6); }
    return;
  }
  const d = dist(e, p), a = angTo(e, p), side = e.seed > 50 ? 1 : -1, tang = a + side * Math.PI / 2, rad = clamp((d - 180) / 120, -1, 1);
  const vx = Math.cos(tang) + Math.cos(a) * rad, vy = Math.sin(tang) + Math.sin(a) * rad, n = Math.hypot(vx, vy) || 1;
  const m = mv(e, vx / n * e.speed * sm * dt, vy / n * e.speed * sm * dt);
  if (m < e.speed * dt * 0.25) e.seed = 100 - e.seed;
  if (e.t <= 0) { e.state = 'aim'; e.t = 0.6; e.ang = a; }
};
AI.jotunn = function (e, dt, sm) {
  e.t -= dt;
  if (e.state === 'stomp') {
    if (e.t <= 0) { const n = 10; for (let i = 0; i < n; i++) ebq(e, i * TAU / n + e.seed, 150, 8, 'rock', 0.7, 2.2); e.state = 'idle'; e.t = rand(2.4, 3.2); }
    return;
  }
  if (e.state === 'throw') {
    if (e.t <= 0) { const a = angTo(e, p), d = dist(e, p), b = ebq(e, a, 240, 16, 'boulder', 1.2); b.life = clamp(d / 240, 0.4, 3); b.split = 6; sfx('shoot'); shake = Math.max(shake, 3); e.state = 'idle'; e.t = rand(2.6, 3.4); }
    return;
  }
  const a = angTo(e, p); mv(e, Math.cos(a) * e.speed * sm * dt, Math.sin(a) * e.speed * sm * dt);
  if (e.t <= 0) {
    if (dist(e, p) < 175) { e.state = 'stomp'; e.t = 0.95; addHz({ type: 'circle', x: e.x, y: e.y, r: 92 * (e.sc || 1) ** 0.5, t: 0.95, dmg: e.dmg, rgb: '255,200,140' }); }
    else { e.state = 'throw'; e.t = 0.8; }
  }
};
AI.trug = function (e, dt, sm) {
  e.t -= dt; if (e.fa === undefined) e.fa = 1;
  if (e.decoy) { e.life -= dt; if (e.life <= 0) { e.hp = 0; spark(e.x, e.y, '#ff7ad8', 10, 160, 3, 0.4); return; } }
  if (e.state === 'out') {
    e.fa = clamp(e.t / 0.4, 0, 1);
    if (e.t <= 0) {
      for (let k = 0; k < 12; k++) { const a = rand(0, TAU), d = rand(120, 170), x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; if (rzFree(x, y, e.r)) { e.x = x; e.y = y; break; } }
      e.state = 'in'; e.t = 0.35;
    }
    return;
  }
  if (e.state === 'in') {
    e.fa = clamp(1 - e.t / 0.35, 0, 1);
    if (e.t <= 0) {
      e.fa = 1; const n = e.decoy ? 5 : 8, o = rand(0, TAU); for (let i = 0; i < n; i++) ebq(e, o + i * TAU / n, 150, 8, 'loki', 0.7, 3);
      if (!e.decoy && Math.random() < 0.4 && enemies.length < 12) {
        const c = spawnEnemy('trug', clamp(e.x + rand(-50, 50), R.x + 40, R.x + R.w - 40), clamp(e.y + rand(-30, 30), R.y + 50, R.y + R.h - 40), 0.3);
        c.decoy = true; c.maxHp = c.hp = e.maxHp * 0.08; c.xp = 0; c.gold = 0; c.life = 6; c.dmg *= 0.5; c.name = 'Trugbild'; c.t = rand(1, 2);
      }
      e.state = 'idle'; e.t = rand(2.2, 3.2);
    }
    return;
  }
  const a = angTo(e, p) + (e.seed > 50 ? 0.6 : -0.6); mv(e, Math.cos(a) * e.speed * sm * dt, Math.sin(a) * e.speed * sm * dt);
  if (e.t <= 0) { e.state = 'out'; e.t = 0.4; }
};

/* --- Zeichnungen der neuen Gegner (v6.0: detaillierter) --- */
const rzLg = (x0, y0, x1, y1, ...cs) => { const gr = ctx.createLinearGradient(x0, y0, x1, y1); cs.forEach((c, i) => gr.addColorStop(i / (cs.length - 1), c)); return gr; };
XDRAW.hag = (e, fl) => {
  const aim = e.state === 'aim', T = time + e.seed, bob = Math.sin(T * 3) * 1.2, sw = Math.sin(T * 2.2) * 1.6, F = c => fl ? '#ffffff' : c;
  ctx.scale(p.x >= e.x ? 1 : -1, 1);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ell(ctx, 0, 18, 15, 4);
  // Stab: verdrehtes Schwarzholz mit Eisenringen und glühendem Glutkäfig
  const sx = -12, sy = -26 + bob;
  ctx.strokeStyle = OL; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-10, 18); ctx.quadraticCurveTo(-14, -4, sx, sy); ctx.stroke();
  ctx.strokeStyle = F('#4a3a30'); ctx.lineWidth = 2.2; ctx.stroke(); ctx.strokeStyle = 'rgba(255,220,180,.18)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(-10.6, 16); ctx.quadraticCurveTo(-14.4, -4, -12.6, sy + 2); ctx.stroke();
  for (const k of [0.25, 0.55]) { const y = 18 + (sy - 18) * k, x = -10 + Math.sin(k * 3) * -3.4; rr(ctx, x - 2.4, y - 1, 4.8, 2, 0.8); ctx.lineWidth = 0.8; fs(ctx, F('#7a7a84'), OL); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 + Math.sin(T * 7) * 0.2; ctx.drawImage(glowSpr('#ff8a3a'), sx - 11, sy - 13, 22, 22); ctx.restore();
  ctx.fillStyle = '#ffd070'; circ(ctx, sx, sy - 2, 2); ctx.fillStyle = '#ff7a2a'; circ(ctx, sx + Math.sin(T * 9) * 0.5, sy - 2.4, 1.2);
  ctx.strokeStyle = OL; ctx.lineWidth = 1; for (const o of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(sx + o * 1.4, sy + 1.6); ctx.quadraticCurveTo(sx + o * 4.4, sy - 2, sx + o * 1.2, sy - 6.6); ctx.stroke(); }
  // Umhang: zwei Lagen, zerfetzter Saum, Rostflecken
  const cape = (w, hem, col, dy) => { ctx.beginPath(); ctx.moveTo(-6, -10 + bob); ctx.quadraticCurveTo(-w - 2 + sw * 0.4, 4, -w + sw, hem);
    for (let k = 0; k <= 7; k++) ctx.lineTo(-w + sw + k * (2 * w / 7), hem + dy + ((k * 37) % 3 - 1) * 1.6 + (k % 2 ? -3.6 : 0.6));
    ctx.quadraticCurveTo(w + 2, 2, 7, -10 + bob); ctx.closePath(); fs(ctx, F(col), OL); };
  cape(15, 15.5, rzLg(0, -10, 0, 18, '#4a4032', '#241c14'), 1.4);
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(160,80,40,.22)'; for (const [x, y, r] of [[-8, 9, 3], [6, 4, 2.4], [1, 13, 2]]) circ(ctx, x, y, r); ctx.restore();
  cape(11, 9, rzLg(0, -10, 0, 10, '#5a4e3c', '#3a3024'), 0);
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 0.8; for (const x of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(x * 0.5, -4 + bob); ctx.quadraticCurveTo(x + sw * 0.3, 4, x * 1.2 + sw * 0.6, 12); ctx.stroke(); }
  // Gürtel mit Knochenamulett und Runensteinen
  ctx.strokeStyle = OL; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-10, 1 + bob); ctx.quadraticCurveTo(0, 3.6 + bob, 10, 1 + bob); ctx.stroke(); ctx.strokeStyle = F('#7a5a3a'); ctx.lineWidth = 1.4; ctx.stroke();
  for (const [x, c] of [[-5, '#d8d0bc'], [0, '#7a7a84'], [5, '#d8d0bc']]) { const y = 3 + bob + Math.abs(x) * -0.05, dy = Math.sin(T * 3 + x) * 0.6; ctx.lineWidth = 0.6; ctx.strokeStyle = OL; ln(ctx, x, y, x + dy, y + 3); rr(ctx, x - 1.3 + dy, y + 3, 2.6, 3.4, 0.8); fs(ctx, F(c), OL); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,150,60,${0.5 + Math.sin(T * 4) * 0.25})`; ctx.lineWidth = 0.5; ln(ctx, 0, 6.6 + bob, 0, 8.6 + bob); ln(ctx, -0.8, 7 + bob, 0.8, 7.8 + bob); ctx.restore();
  // Pelzkragen: einzelne Büschel
  ctx.lineWidth = 1.1;
  for (let k = 0; k < 7; k++) { const x = -9 + k * 3, y = -8 + bob + Math.abs(k - 3) * 0.4; ctx.beginPath(); ctx.moveTo(x - 2.6, y - 1); ctx.quadraticCurveTo(x, y - 5, x + 2.6, y - 1); ctx.quadraticCurveTo(x + 0.6, y + 3.2, x - 0.4, y + 4.2 + (k % 2)); ctx.closePath(); fs(ctx, F(k % 2 ? '#7a7268' : '#8a8278'), OL); }
  ctx.fillStyle = 'rgba(255,255,255,.2)'; for (let k = 0; k < 7; k++) ell(ctx, -9.6 + k * 3, -10 + bob, 1, 0.6);
  // Arm mit Eisenhandschuh und Krallen; zielt: Dornen wachsen aus der Faust
  const k01 = aim ? 1 - clamp(e.t / 0.7, 0, 1) : 0, ay = aim ? -20 - k01 * 4 : -1;
  ctx.beginPath(); ctx.ellipse(8, (ay - 6) / 2 + bob, 3.6, aim ? 9 : 6, aim ? -0.3 : 0.2, 0, TAU); fs(ctx, F('#3e3428'), OL);
  ctx.save(); ctx.translate(9, ay + bob); ctx.rotate(aim ? -0.4 : 0.3);
  rr(ctx, -3.6, -1, 7.2, 5.4, 1.6); ctx.lineWidth = 1.1; fs(ctx, F(rzLg(0, -1, 0, 5, '#a0a0ac', '#4a4a54')), OL);
  ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(-2.6, 0, 5.2, 0.8); ctx.fillStyle = '#2a2a30'; for (const x of [-2, 0, 2]) circ(ctx, x, 3, 0.4);
  ctx.beginPath(); ctx.arc(0, -2, 3.6, Math.PI, TAU); ctx.closePath(); fs(ctx, F('#8a8a96'), OL);
  for (const o of [-2.4, -0.8, 0.8, 2.4]) { ctx.beginPath(); ctx.moveTo(o - 0.7, -4.6); ctx.lineTo(o + o * 0.15, -7.4); ctx.lineTo(o + 0.7, -4.6); ctx.closePath(); ctx.lineWidth = 0.6; fs(ctx, F('#c8c8d4'), OL); }
  ctx.restore();
  if (aim) { ctx.save(); ctx.translate(9, ay - 5 + bob); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.4 + k01 * 0.5; ctx.drawImage(glowSpr('#ff9a4a'), -10, -10, 20, 20); ctx.restore();
    for (const o of [-0.55, 0, 0.55]) { ctx.save(); ctx.translate(9, ay - 5 + bob); ctx.rotate(o); const L = 5 + k01 * 7; ctx.beginPath(); ctx.moveTo(-1.5, 0); ctx.lineTo(0, -L); ctx.lineTo(1.5, 0); ctx.closePath(); ctx.lineWidth = 0.8; fs(ctx, F(rzLg(0, 0, 0, -L, '#5a5048', '#d0c8c0')), OL); ctx.restore(); } }
  // Kopf: vorgebeugt, Hakennase, wildes weißes Haar, Eisenkrone
  const hx = 4, hy = -15 + bob;
  ctx.beginPath(); ctx.moveTo(hx - 6, hy - 4); ctx.bezierCurveTo(hx - 17, hy + 2, hx - 15 + sw * 0.6, hy + 12, hx - 14 + sw, hy + 16); ctx.lineTo(hx - 10.4, hy + 10); ctx.lineTo(hx - 9 + sw * 0.4, hy + 15); ctx.lineTo(hx - 6, hy + 8); ctx.lineTo(hx - 3.6, hy + 11); ctx.lineTo(hx - 3, hy + 3); ctx.closePath(); fs(ctx, F(rzLg(0, hy - 4, 0, hy + 16, '#f2eee4', '#a8a498')), OL);
  ctx.beginPath(); ctx.arc(hx, hy, 6.6, 0, TAU); fs(ctx, F(rzLg(hx - 6, hy - 6, hx + 6, hy + 6, '#b4bea0', '#7a8468')), OL);
  ctx.fillStyle = 'rgba(60,70,40,.35)'; circ(ctx, hx - 2, hy + 3, 0.8); circ(ctx, hx + 1.4, hy + 4.4, 0.5); // Warzen
  ctx.beginPath(); ctx.moveTo(hx + 5, hy - 2); ctx.quadraticCurveTo(hx + 11.6, hy, hx + 10.4, hy + 4.4); ctx.quadraticCurveTo(hx + 8, hy + 3, hx + 5, hy + 3); ctx.closePath(); fs(ctx, F('#94a07e'), OL);
  ctx.beginPath(); ctx.moveTo(hx + 1, hy + 4); ctx.quadraticCurveTo(hx + 3.6, hy + 5.8, hx + 6, hy + 4.2); ctx.strokeStyle = '#2a2a1a'; ctx.lineWidth = 0.9; ctx.stroke(); ctx.fillStyle = '#f0ead8'; ctx.fillRect(hx + 3.4, hy + 4.4, 0.9, 1.2);
  ctx.beginPath(); ctx.arc(hx - 1, hy - 1, 7.4, Math.PI * 0.82, Math.PI * 1.92); ctx.quadraticCurveTo(hx + 1, hy - 3.4, hx - 2.4, hy - 0.6); ctx.closePath(); fs(ctx, F('#ece8dc'), OL);
  ctx.strokeStyle = 'rgba(120,110,100,.5)'; ctx.lineWidth = 0.5; for (const o of [-4, -1.4, 1.2]) { ctx.beginPath(); ctx.moveTo(hx + o, hy - 6.4); ctx.quadraticCurveTo(hx + o - 3, hy - 3, hx + o - 6, hy + 2); ctx.stroke(); }
  rr(ctx, hx - 7, hy - 8, 13, 2.4, 0.8); ctx.lineWidth = 0.9; fs(ctx, F(rzLg(0, hy - 8, 0, hy - 5.6, '#a0a0ac', '#54545e')), OL);
  for (const [dx, h] of [[-5.6, 5], [-2.2, 7], [1.2, 6], [4.2, 4.4]]) { ctx.beginPath(); ctx.moveTo(hx + dx - 1.3, hy - 7.8); ctx.lineTo(hx + dx, hy - 7.8 - h); ctx.lineTo(hx + dx + 1.3, hy - 7.8); ctx.closePath(); fs(ctx, F(rzLg(0, hy - 8, 0, hy - 14, '#5a5a64', '#c8c8d4')), OL); }
  ctx.fillStyle = '#ff7a3a'; circ(ctx, hx - 0.5, hy - 6.8, 0.8);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,170,60,.45)'; circ(ctx, hx + 3, hy - 0.6, 3.4); ctx.fillStyle = '#ffd070'; circ(ctx, hx + 3, hy - 0.6, 1.6); ctx.restore();
  ctx.fillStyle = '#3a1a0a'; circ(ctx, hx + 3.4, hy - 0.6, 0.55);
  ctx.strokeStyle = '#3a3a2a'; ctx.lineWidth = 0.9; ln(ctx, hx + 0.8, hy - 3.6, hx + 5, hy - 2.4); ctx.lineWidth = 1.3;
};
XDRAW.falcon = (e, fl) => {
  const dive = e.state === 'dive', aim = e.state === 'aim', F = c => fl ? '#ffffff' : c, T = time + e.seed;
  if (aim) {
    ctx.save(); ctx.rotate(e.ang); ctx.fillStyle = `rgba(${DGR('220,240,255')},${0.1 + (1 - e.t / 0.6) * 0.2})`; ctx.fillRect(0, -9, 250, 18);
    ctx.strokeStyle = `rgba(${DGR('220,240,255')},.6)`; ctx.lineWidth = 1.5; ctx.setLineDash([6, 5]); ctx.strokeRect(0, -9, 250, 18); ctx.setLineDash([]); ctx.restore();
  }
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ell(ctx, 0, 26, dive ? 7 : 14, 4);
  const a = dive ? e.ang : (e.vx || 0) !== 0 ? Math.atan2(e.vy, e.vx) : angTo(e, p);
  ctx.save(); ctx.rotate(a + Math.PI / 2);
  if (dive) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(220,240,255,.45)'; ctx.lineWidth = 1; for (const x of [-7, -3, 3, 7]) ln(ctx, x, 10 + Math.abs(x), x * 1.2, 30 + Math.abs(x) * 2); ctx.restore(); }
  const fl2 = dive ? 0.1 : Math.sin(T * 9), span = dive ? 10 : 23;
  // Schwanzfächer
  for (let k = -2; k <= 2; k++) { ctx.save(); ctx.translate(0, 7); ctx.rotate(k * 0.16); ctx.beginPath(); ctx.moveTo(-1.8, 0); ctx.lineTo(-1.6, 9); ctx.quadraticCurveTo(0, 11, 1.6, 9); ctx.lineTo(1.8, 0); ctx.closePath(); ctx.lineWidth = 0.9; fs(ctx, F(rzLg(0, 0, 0, 10, '#7a5a3a', '#4a3420')), OL);
    ctx.fillStyle = 'rgba(240,230,210,.7)'; ctx.fillRect(-1.4, 5.4, 2.8, 0.9); ctx.fillRect(-1.2, 7.8, 2.4, 0.8); ctx.restore(); }
  // Flügel: Handschwingen einzeln, darüber Deckfedern
  for (const s of [-1, 1]) {
    const tipY = -2 - fl2 * 8;
    for (let k = 0; k < 6; k++) { const f = k / 5, x0 = s * (4 + span * 0.55 * f), y0 = 1 - fl2 * 5 * f, L = 8 + (5 - k) * 0.8 + (k > 3 ? 2 : 0);
      ctx.save(); ctx.translate(x0, y0); ctx.rotate(s * (0.5 + f * 0.9) + (dive ? s * 0.8 : 0) - fl2 * 0.25 * s);
      ctx.beginPath(); ctx.moveTo(-1.6, 0); ctx.quadraticCurveTo(-2, L * 0.7, 0, L); ctx.quadraticCurveTo(2, L * 0.7, 1.6, 0); ctx.closePath(); ctx.lineWidth = 0.9; fs(ctx, F(rzLg(0, 0, 0, L, '#6a4a2e', '#2e2014')), OL);
      ctx.strokeStyle = 'rgba(255,240,220,.25)'; ctx.lineWidth = 0.4; ln(ctx, 0, 0.6, 0, L - 1); ctx.restore(); }
    ctx.beginPath(); ctx.moveTo(s * 3, -3); ctx.quadraticCurveTo(s * span * 0.55, -7 - fl2 * 6, s * span * 0.9, tipY + 1); ctx.quadraticCurveTo(s * span * 0.6, 2 - fl2 * 3, s * 3, 5); ctx.closePath();
    ctx.lineWidth = 1.2; fs(ctx, F(rzLg(0, -7, 0, 5, '#a07a50', '#6a4a2e')), OL);
    ctx.fillStyle = 'rgba(40,24,10,.35)'; for (let k = 1; k < 5; k++) { const x = s * (3 + k * span * 0.17), y = -2 - fl2 * 1.2 * k; ell(ctx, x, y + 1.4, 1.8, 0.9); }
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(s * 4, -3); ctx.quadraticCurveTo(s * span * 0.5, -7 - fl2 * 6, s * span * 0.86, tipY + 0.6); ctx.stroke();
    if (!dive) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(220,240,255,${0.25 + Math.max(0, -fl2) * 0.3})`; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(s * span * 0.95, tipY + 6, 5, s > 0 ? -1.2 : Math.PI + 1.2 - 2.4, s > 0 ? 1.2 : Math.PI + 1.2); ctx.stroke(); ctx.restore(); }
  }
  // Körper: gesprenkelte Brust
  ctx.beginPath(); ctx.ellipse(0, 1, 4.8, 8, 0, 0, TAU); ctx.lineWidth = 1.2; fs(ctx, F(rzLg(0, -6, 0, 9, '#9a7a56', '#5a3e24')), OL);
  ctx.fillStyle = 'rgba(250,240,220,.7)'; ell(ctx, 0, 0, 2.6, 5);
  ctx.fillStyle = 'rgba(70,40,20,.6)'; for (const [x, y] of [[-1, -2], [1, 0], [-1.2, 2], [0.8, 3.6], [0, -3.6]]) ell(ctx, x, y, 0.6, 0.4);
  // Kopf: weißer Sturmkopf, Hakenschnabel, eisblaue Augen
  ctx.beginPath(); ctx.arc(0, -6.4, 4.4, 0, TAU); fs(ctx, F(rzLg(0, -11, 0, -2, '#ffffff', '#cfd8e0')), OL);
  ctx.fillStyle = 'rgba(90,70,50,.45)'; ell(ctx, 0, -4, 2.4, 1);
  ctx.beginPath(); ctx.moveTo(-1.8, -9.6); ctx.quadraticCurveTo(0, -15, 1.8, -9.6); ctx.quadraticCurveTo(0.4, -11, 0, -10.2); ctx.closePath(); ctx.lineWidth = 0.9; fs(ctx, F(rzLg(0, -15, 0, -9.6, '#3a3020', '#ffcf3a')), OL);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(150,220,255,.5)'; circ(ctx, -2, -7, 1.9); circ(ctx, 2, -7, 1.9); ctx.fillStyle = '#c8f0ff'; circ(ctx, -2, -7, 1); circ(ctx, 2, -7, 1); ctx.restore();
  ctx.fillStyle = '#0a1a2a'; circ(ctx, -2, -7.2, 0.45); circ(ctx, 2, -7.2, 0.45);
  ctx.restore();
};
XDRAW.jotunn = (e, fl) => {
  const J = jotPal(), F = c => fl ? '#ffffff' : c, T = time + e.seed, bob = Math.sin(T * 2.4) * 1.2;
  const stomp = e.state === 'stomp', thr = e.state === 'throw', lift = stomp ? 1 - clamp(e.t / 0.95, 0, 1) : thr ? 1 - clamp(e.t / 0.8, 0, 1) : 0;
  ctx.scale(p.x >= e.x ? 1 : -1, 1);
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ell(ctx, 0, 28, 26, 6);
  // Beine mit Fellwickeln und Stiefeln
  for (const [x, l] of [[-13, 0], [3, stomp ? -lift * 7 : 0]]) {
    rr(ctx, x, 12 + l, 11, 13, 3); fs(ctx, F(rzLg(0, 12, 0, 25, J.cloth, shade(J.cloth, -30))), OL);
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; for (const y of [15, 18.5]) ln(ctx, x + 1, y + l, x + 10, y + 1.4 + l);
    rr(ctx, x - 1.4, 21 + l, 13.8, 7, 2.4); ctx.lineWidth = 1.3; fs(ctx, F(rzLg(0, 21, 0, 28, '#5a4630', '#2a1e12')), OL);
    ctx.fillStyle = F(shade(J.hair, 20)); rr(ctx, x - 1.6, 20 + l, 14.2, 2.4, 1); ctx.fill(); ctx.stroke(); }
  // hinterer Arm
  ctx.beginPath(); ctx.ellipse(-22, bob, 7, 12, 0.2, 0, TAU); fs(ctx, F(shade(J.skin, -25)), OL);
  rr(ctx, -27, 6 + bob, 9, 5, 1.6); fs(ctx, F(J.armor), OL);
  // Körper mit Muskeln, Narben und leuchtenden Runen-Tätowierungen
  const gr = rzLg(-10, -24, 10, 20, shade(J.skin, 12), J.skin, shade(J.skin, -42));
  ctx.beginPath(); ctx.ellipse(0, -2 + bob, 24, 22, 0, 0, TAU); ctx.lineWidth = 1.6; fs(ctx, F(gr), OL); ctx.lineWidth = 1.3;
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -2 + bob, 24, 22, 0, 0, TAU); ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ell(ctx, 16, 2 + bob, 10, 20);
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(-6, -9 + bob, 7, 0.3, 2.6); ctx.stroke(); ctx.beginPath(); ctx.arc(8, -9 + bob, 7, 0.5, 2.8); ctx.stroke();
  for (const y of [-1, 3]) { ctx.beginPath(); ctx.moveTo(-5, y + bob); ctx.quadraticCurveTo(1, y + 1.6 + bob, 7, y + bob); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,220,200,.35)'; ctx.lineWidth = 0.8; ln(ctx, -15, -14 + bob, -9, -6 + bob); ln(ctx, -14, -9 + bob, -11, -11 + bob);
  ctx.fillStyle = 'rgba(255,255,255,.14)'; ell(ctx, -8, -14 + bob, 8, 4);
  ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45 + Math.sin(T * 3) * 0.2 + lift * 0.4; ctx.strokeStyle = J.eye; ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.moveTo(-14, -6 + bob); ctx.lineTo(-14, 2 + bob); ctx.moveTo(-14, -4 + bob); ctx.lineTo(-11, -6.4 + bob); ctx.moveTo(-14, -1 + bob); ctx.lineTo(-11, -3.4 + bob); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-2, -16 + bob); ctx.lineTo(1, -12 + bob); ctx.lineTo(-2, -8 + bob); ctx.moveTo(1, -16 + bob); ctx.lineTo(1, -8 + bob); ctx.stroke(); ctx.restore();
  // Fellschurz + Gürtel mit Knochenschnalle
  ctx.beginPath(); ctx.moveTo(-22, 6 + bob); ctx.lineTo(22, 6 + bob); for (let k = 0; k <= 8; k++) ctx.lineTo(21 - k * 5.25, 18 + (k % 2 ? -3.4 : 0.4) + bob * 0.3); ctx.closePath(); fs(ctx, F(rzLg(0, 6, 0, 18, shade(J.hair, 25), shade(J.hair, -10))), OL);
  ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 0.7; for (let k = 0; k < 8; k++) { const x = -18 + k * 5; ln(ctx, x, 8 + bob, x + 1, 14 + bob); } ctx.lineWidth = 1.3;
  rr(ctx, -23, 3 + bob, 46, 5, 1.5); fs(ctx, F(rzLg(0, 3, 0, 8, '#6a4a2a', '#2a1a0a')), OL);
  ctx.fillStyle = 'rgba(255,220,160,.35)'; for (let x = -20; x < 22; x += 6) circ(ctx, x, 5.5 + bob, 0.6);
  ctx.beginPath(); ctx.arc(0, 5.5 + bob, 4.6, 0, TAU); fs(ctx, F('#e8e0cc'), OL); ctx.fillStyle = '#3a2a1a'; circ(ctx, -1.6, 4.8 + bob, 1); circ(ctx, 1.6, 4.8 + bob, 1); ctx.fillRect(-1.4, 7 + bob, 2.8, 0.8);
  // Schulterplatte mit Nieten und Fellbesatz
  ctx.beginPath(); ctx.ellipse(14, -16 + bob, 11.5, 7.5, -0.3, 0, TAU); fs(ctx, F(rzLg(8, -23, 20, -9, shade(J.armor, 35), J.armor, shade(J.armor, -40))), OL);
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.ellipse(14, -16 + bob, 8, 4.6, -0.3, 0.3, 2.8); ctx.stroke(); ctx.lineWidth = 1.3;
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ell(ctx, 10.6, -19.6 + bob, 5, 1.8);
  for (const [x, y] of [[7, -13], [13, -10.6], [19.6, -12.4]]) { ctx.fillStyle = F('#d8d0b8'); circ(ctx, x, y + bob, 1.1); ctx.fillStyle = 'rgba(0,0,0,.4)'; circ(ctx, x + 0.3, y + 0.4 + bob, 0.5); }
  ctx.lineWidth = 1; for (let k = 0; k < 5; k++) { const x = 4 + k * 3.4; ctx.beginPath(); ctx.moveTo(x - 1.8, -21 + bob + k * 0.6); ctx.quadraticCurveTo(x, -25 + bob + k * 0.6, x + 1.8, -21 + bob + k * 0.6); ctx.closePath(); fs(ctx, F(shade(J.hair, 30)), OL); } ctx.lineWidth = 1.3;
  // Kopf: Stirnband, geflochtener Bart mit Ringen, glühende Augen
  const hy = -28 + bob;
  ctx.beginPath(); ctx.arc(5, hy, 10, 0, TAU); fs(ctx, F(rzLg(0, hy - 10, 0, hy + 10, shade(J.skin, 10), shade(J.skin, -20))), OL);
  ctx.beginPath(); ctx.moveTo(-3.6, hy + 1); ctx.bezierCurveTo(-2, hy + 14, 12, hy + 14, 13.6, hy + 1); ctx.quadraticCurveTo(5, hy + 7, -3.6, hy + 1); ctx.closePath(); fs(ctx, F(rzLg(0, hy, 0, hy + 12, shade(J.hair, 15), J.hair)), OL);
  ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 0.6; for (const x of [0, 3, 7, 10]) ln(ctx, x, hy + 5, x + (x - 5) * 0.1, hy + 10); ctx.lineWidth = 1.3;
  for (const s of [-1, 1]) { const bx = 5 + s * 4.6;
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(bx + Math.sin(T * 2 + k) * 0.3, hy + 11 + k * 2.6, 1.9, 1.5, s * 0.4 * (k % 2 ? 1 : -1), 0, TAU); ctx.lineWidth = 0.8; fs(ctx, F(k % 2 ? J.hair : shade(J.hair, 18)), OL); }
    rr(ctx, bx - 2.1, hy + 18.6, 4.2, 2.2, 0.9); fs(ctx, F('#e0b44a'), OL); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(bx - 1.4, hy + 19, 1.4, 0.6); }
  ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.arc(5, hy - 2, 10.5, Math.PI * 1.05, Math.PI * 1.95); ctx.lineTo(13, hy - 4); ctx.lineTo(-3, hy - 4); ctx.closePath(); fs(ctx, F(J.hair), OL);
  ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 0.6; for (const x of [0, 4, 8]) { ctx.beginPath(); ctx.moveTo(x, hy - 11); ctx.quadraticCurveTo(x + 1.6, hy - 8, x + 1, hy - 5); ctx.stroke(); } ctx.lineWidth = 1.3;
  rr(ctx, -2.4, hy - 5, 16.8, 3.4, 1.2); fs(ctx, F(rzLg(0, hy - 5, 0, hy - 1.6, shade(J.armor, 30), shade(J.armor, -30))), OL);
  ctx.fillStyle = F(J.eye); rr(ctx, 4, hy - 4.6, 2.4, 2.6, 0.6); ctx.fill();
  ctx.fillStyle = shade(J.skin, -35); ctx.beginPath(); ctx.moveTo(7, hy - 1); ctx.lineTo(9.4, hy + 2.6); ctx.lineTo(7, hy + 2.6); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = J.eye; circ(ctx, 4, hy - 0.6, 1.7); circ(ctx, 10, hy - 0.6, 1.6); ctx.globalAlpha = 0.35; circ(ctx, 4, hy - 0.6, 3.2); circ(ctx, 10, hy - 0.6, 3); ctx.restore();
  ctx.strokeStyle = OL; ctx.lineWidth = 1.2; ln(ctx, 1.6, hy - 3.2, 6, hy - 2); ln(ctx, 8, hy - 2, 12.4, hy - 3.4); ctx.lineWidth = 1.3;
  // vorderer Arm: Armschiene, Keule mit Eisennieten und Maserung
  const armA = stomp ? -2.4 + lift * 0.2 : thr ? -2.6 : 0.5 + Math.sin(T * 2) * 0.08;
  ctx.save(); ctx.translate(22, -10 + bob); ctx.rotate(armA);
  ctx.beginPath(); ctx.ellipse(0, 10, 7, 12, 0, 0, TAU); fs(ctx, F(rzLg(-7, 0, 7, 0, shade(J.skin, 10), shade(J.skin, -25))), OL);
  rr(ctx, -6, 12, 12, 7, 2); fs(ctx, F(rzLg(0, 12, 0, 19, shade(J.armor, 25), shade(J.armor, -30))), OL);
  ctx.fillStyle = F('#d8d0b8'); for (const x of [-3.4, 0, 3.4]) circ(ctx, x, 15.5, 0.8);
  ctx.beginPath(); ctx.arc(0, 22, 6, 0, TAU); fs(ctx, F(shade(J.skin, -15)), OL);
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 0.7; for (const x of [-2.4, 0, 2.4]) ln(ctx, x, 19, x, 21.6); ctx.lineWidth = 1.3;
  if (!thr) {
    rr(ctx, -3, 20, 6, 22, 2); fs(ctx, F(rzLg(-3, 0, 3, 0, '#7a5838', '#3a2614')), OL);
    ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 0.9; ln(ctx, -3, 30, 3, 28.6); ln(ctx, -3, 33, 3, 31.6); ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.ellipse(0, 46, 9.4, 12.4, 0, 0, TAU); ctx.lineWidth = 1.5; fs(ctx, F(rzLg(-9, 36, 9, 58, shade(J.club, 30), J.club, shade(J.club, -35))), OL); ctx.lineWidth = 1.3;
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 0.6; for (const o of [-4, 0, 4]) { ctx.beginPath(); ctx.moveTo(o, 36); ctx.quadraticCurveTo(o * 1.6, 46, o, 57); ctx.stroke(); } ctx.lineWidth = 1.3;
    for (const [x, y] of [[-6.4, 42], [5.6, 40], [-2, 52], [6, 50], [0, 36.4], [-7, 50]]) { ctx.beginPath(); ctx.moveTo(x - 1.4, y); ctx.lineTo(x + (x > 0 ? 3 : -3), y - 0.4); ctx.lineTo(x, y + 1.4); ctx.closePath(); ctx.lineWidth = 0.7; fs(ctx, F('#b8b8c4'), OL); }
    ctx.fillStyle = 'rgba(255,255,255,.22)'; ell(ctx, -3, 41, 2.4, 5);
  }
  ctx.restore();
  if (thr) { const by = -58 - lift * 8 + bob;
    ctx.beginPath(); for (let i = 0; i < 11; i++) { const a = i * TAU / 11, q = 15.5 * (i % 2 ? 0.86 : 1) * (i % 3 ? 1 : 0.94); ctx.lineTo(8 + Math.cos(a) * q, by + Math.sin(a) * q); } ctx.closePath(); ctx.lineWidth = 1.6; fs(ctx, F(rzLg(-6, by - 15, 20, by + 15, shade(J.club, 35), J.club, shade(J.club, -40))), OL);
    ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(2, by - 8); ctx.lineTo(7, by - 2); ctx.lineTo(5, by + 5); ctx.moveTo(7, by - 2); ctx.lineTo(14, by); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.25)'; ell(ctx, 3, by - 7, 5, 2.4); ctx.fillStyle = 'rgba(0,0,0,.2)'; ell(ctx, 13, by + 7, 6, 3); ctx.lineWidth = 1.3; }
};
XDRAW.trug = (e, fl) => {
  const F = c => fl ? '#ffffff' : c, T = time + e.seed, bob = Math.sin(T * 2.6) * 2, al = ctx.globalAlpha * (e.fa === undefined ? 1 : e.fa) * (e.decoy ? 0.6 : 1);
  ctx.scale(p.x >= e.x ? 1 : -1, 1);
  const body = (dx, a, ghost) => {
    ctx.save(); ctx.globalAlpha = al * a; ctx.translate(dx, 0);
    // schwebender Robenschweif statt Füßen
    ctx.beginPath(); ctx.moveTo(-9, -14 + bob); ctx.bezierCurveTo(-19, 0, -16, 14, -12, 20 + Math.sin(T * 3) * 1.4);
    for (let k = 0; k <= 6; k++) { const x = -12 + k * 4, y = 21 + (k % 2 ? 3.4 : 0) + Math.sin(T * 4 + k) * 1.2; ctx.lineTo(x, y); }
    ctx.bezierCurveTo(16, 14, 19, 0, 9, -14 + bob); ctx.closePath();
    fs(ctx, F(rzLg(0, -14, 0, 24, '#7a4a8c', '#3a1a48', '#14061a')), OL);
    if (!ghost) {
      ctx.save(); ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ell(ctx, -6, 0, 5, 18);
      ctx.fillStyle = 'rgba(255,200,250,.7)'; for (const [x, y, s] of [[-6, 2, 1.8], [4, 8, 1.5], [-2, 14, 1.3], [7, -4, 1.2], [-9, 12, 1], [8, 15, 1]]) { ctx.save(); ctx.translate(x, y + bob * 0.5); ctx.rotate(T * 0.6 + x); star5(ctx, s, s * 0.45); ctx.fill(); ctx.restore(); }
      ctx.strokeStyle = 'rgba(255,200,250,.25)'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(-6, 2 + bob * 0.5); ctx.lineTo(4, 8 + bob * 0.5); ctx.lineTo(-2, 14 + bob * 0.5); ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = F('#e8c060'); ctx.lineWidth = 1; ctx.beginPath(); for (let k = 0; k <= 6; k++) { const x = -11 + k * 3.7, y = 18.4 + (k % 2 ? 2.8 : 0) + Math.sin(T * 4 + k) * 1.1; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -12 + bob); ctx.lineTo(0, 16); ctx.stroke();
    }
    ctx.lineWidth = 1.3;
    // Kragen mit Goldspitzen
    ctx.beginPath(); ctx.moveTo(-10, -12 + bob); for (let k = 0; k <= 4; k++) ctx.lineTo(-10 + k * 5, -12 + bob + (k % 2 ? 4 : -2)); ctx.lineTo(10, -12 + bob); ctx.quadraticCurveTo(0, -7 + bob, -10, -12 + bob); ctx.closePath(); fs(ctx, F(rzLg(0, -14, 0, -8, '#f4d880', '#a07a2a')), OL);
    // lange Hände, schweben neben dem Körper
    for (const s of [-1, 1]) { const hy = 6 + bob + Math.sin(T * 2 + s) * 2, hx = s * 17;
      ctx.strokeStyle = OL; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(s * 10, -6 + bob); ctx.quadraticCurveTo(s * 16, -2 + bob, hx, hy); ctx.stroke();
      ctx.strokeStyle = F('#5a2a6a'); ctx.lineWidth = 1.8; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(hx, hy + 1.6, 2.6, 2.2, 0, 0, TAU); ctx.lineWidth = 0.9; fs(ctx, F('#d8c8e8'), OL);
      ctx.strokeStyle = F('#d8c8e8'); ctx.lineWidth = 0.9; for (const o of [-1.6, 0, 1.6]) { ctx.beginPath(); ctx.moveTo(hx + o * 0.7, hy + 3); ctx.quadraticCurveTo(hx + o * 1.4, hy + 6, hx + o * 0.9 + s * 0.6, hy + 8 + Math.sin(T * 5 + o) * 0.6); ctx.stroke(); }
      if (!ghost) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,120,216,${0.4 + Math.sin(T * 5 + s) * 0.2})`; circ(ctx, hx, hy + 9.5, 1.4); ctx.restore(); } }
    ctx.lineWidth = 1.3;
    // Hörner (gedreht, mit Ringen)
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(1 + s * 3.6, -30 + bob); ctx.bezierCurveTo(1 + s * 13, -34 + bob, 1 + s * 12, -42 + bob, 1 + s * 7, -46 + bob); ctx.bezierCurveTo(1 + s * 9, -40 + bob, 1 + s * 8, -35 + bob, 1 + s * 0.6, -31.4 + bob); ctx.closePath(); fs(ctx, F(rzLg(0, -46, 0, -30, '#e8d8f0', '#6a3a7a', '#2a1030')), OL);
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 0.7; for (const k of [0.35, 0.6]) { const x = 1 + s * (3.6 + 8 * k), y = -31 - 11 * k + bob; ln(ctx, x - s * 1.4, y + 1, x + s * 1.2, y - 1.2); } ctx.lineWidth = 1.3; }
    // Maske: links lachend, rechts weinend, goldene Naht
    ctx.save(); ctx.beginPath(); ctx.ellipse(1, -22 + bob, 8, 10, 0, 0, TAU); ctx.lineWidth = 1.4; fs(ctx, F(rzLg(-6, -32, 8, -12, '#ffffff', '#e8d8f0', '#b8a0c8')), OL); ctx.clip();
    ctx.fillStyle = 'rgba(40,10,50,.12)'; ctx.fillRect(1, -33 + bob, 9, 22);
    ctx.restore();
    ctx.strokeStyle = F('#e8c060'); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(1, -32 + bob); ctx.quadraticCurveTo(2.4, -26 + bob, 0.6, -22 + bob); ctx.quadraticCurveTo(-0.6, -17 + bob, 1.2, -12.2 + bob); ctx.stroke();
    ctx.fillStyle = '#2a1030'; ctx.beginPath(); ctx.moveTo(-4.4, -23.4 + bob); ctx.quadraticCurveTo(-2.4, -27.6 + bob, -0.4, -23.4 + bob); ctx.quadraticCurveTo(-2.4, -24.6 + bob, -4.4, -23.4 + bob); ctx.fill();
    ctx.beginPath(); ctx.moveTo(2.6, -25.4 + bob); ctx.quadraticCurveTo(4.6, -22 + bob, 6.6, -25.4 + bob); ctx.quadraticCurveTo(4.6, -23.6 + bob, 2.6, -25.4 + bob); ctx.fill();
    ctx.strokeStyle = '#2a1030'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-4, -18.6 + bob); ctx.quadraticCurveTo(-2, -15.6 + bob, 0.8, -17.6 + bob); ctx.quadraticCurveTo(3.4, -19.4 + bob, 6, -16.6 + bob); ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#ff7ad8'; circ(ctx, -2.4, -24.4 + bob, 0.9); circ(ctx, 4.6, -24.2 + bob, 0.9);
    if (!ghost) { ctx.fillStyle = `rgba(160,220,255,${0.5 + Math.sin(T * 3) * 0.3})`; const ty = ((T * 6) % 6); ell(ctx, 5.4, -21.6 + bob + ty, 0.6, 1); } ctx.restore();
    ctx.fillStyle = F('#ff7ad8'); ctx.save(); ctx.translate(1, -29.6 + bob); ctx.rotate(Math.PI / 4); ctx.fillRect(-1.1, -1.1, 2.2, 2.2); ctx.strokeStyle = OL; ctx.lineWidth = 0.5; ctx.strokeRect(-1.1, -1.1, 2.2, 2.2); ctx.restore();
    ctx.restore();
  };
  if (!e.decoy) { const o = 4 + Math.sin(T * 3) * 2; ctx.save(); ctx.globalCompositeOperation = 'lighter'; body(-o, 0.16, true); body(o, 0.16, true); ctx.restore(); }
  body(0, 1, false);
};

/* --- neue Geschosse --- */
{
  const _bc = bulletCol; bulletCol = function (k) { return k === 'iron' ? '#8a8078' : k === 'gust' ? '#eef6ff' : k === 'stone' ? '#a8987e' : _bc(k); };
  const _de = drawEBullet;
  drawEBullet = function (b) {
    if (b.kind === 'iron') {
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(time * 10 + b.x * 0.01);
      ctx.fillStyle = 'rgba(255,150,80,.28)'; circ(ctx, 0, 0, b.r + 5);
      for (let i = 0; i < 3; i++) { ctx.rotate(TAU / 3); ctx.beginPath(); ctx.moveTo(-b.r * 0.35, 0); ctx.lineTo(0, -b.r * 1.3); ctx.lineTo(b.r * 0.35, 0); ctx.closePath(); ctx.lineWidth = 1.2; fs(ctx, '#7a7068', OL); }
      ctx.fillStyle = '#ffb050'; circ(ctx, 0, 0, b.r * 0.32); ctx.restore(); return;
    }
    if (b.kind === 'gust') {
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx)); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(220,240,255,.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-b.r * 0.4, 0, b.r * 1.1, -1.1, 1.1); ctx.stroke();
      ctx.strokeStyle = 'rgba(160,210,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-b.r * 1.4, 0, b.r * 0.9, -1, 1); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.8)'; circ(ctx, b.r * 0.5, 0, b.r * 0.35); ctx.restore(); return;
    }
    if (b.kind === 'stone') {
      ctx.save(); ctx.translate(b.x, b.y); ctx.fillStyle = 'rgba(0,0,0,.3)'; ell(ctx, 0, b.r * 0.9, b.r, b.r * 0.3); ctx.rotate(time * 7);
      ctx.beginPath(); ctx.moveTo(-b.r * 1.3, 0); ctx.lineTo(-b.r * 0.7, -b.r * 0.5); ctx.lineTo(b.r * 0.7, -b.r * 0.5); ctx.lineTo(b.r * 1.3, 0); ctx.lineTo(b.r * 0.7, b.r * 0.5); ctx.lineTo(-b.r * 0.7, b.r * 0.5); ctx.closePath();
      ctx.lineWidth = 2; fs(ctx, '#a8987e', OL); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-b.r * 0.7, -b.r * 0.45, b.r * 1.4, b.r * 0.25);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,190,90,.8)'; rzHeart(ctx, 0, 0, b.r * 0.32); ctx.fill(); ctx.restore();
      ctx.restore(); return;
    }
    return _de(b);
  };
}
function rzHeart(g, x, y, r) { // Hrungnirs dreieckiges Steinherz
  g.beginPath(); for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * TAU / 3, b = a + Math.PI / 3; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(b) * r * 0.55, y + Math.sin(b) * r * 0.55); } g.closePath();
}

/* ---------------- Endbosse ---------------- */
LORDS[17] = { look: 'hag', pats: ['ironthorn', 'staffstorm', 'howl', 'gauntlet', 'teleport', 'ironthorn', 'summon'], hz: '255,150,80', champ: ['hag', 'Eisenhexe Járnsaxa'] };
LORDS[18] = { look: 'eagle', pats: ['feathers', 'tornado', 'charge', 'gale', 'teleport', 'feathers', 'summon'], hz: '210,235,255', champ: ['falcon', 'Windfresser Hræsvelg'] };
LORDS[19] = { look: 'stoneheart', pats: ['whetstone', 'quake', 'slam', 'clay', 'whetstone', 'boulder', 'charge'], hz: '255,200,130', champ: ['jotunn', 'Lehmriese Mökkurkálfi'] };
LORDS[20] = { look: 'utgard', pats: ['fist', 'clones', 'logi', 'spiral', 'fist', 'teleport', 'beam'], hz: '255,122,216', champ: ['trug', 'Hugi, der Gedankenläufer'] };
const RZ_LOOKS = { hag: 1, eagle: 1, stoneheart: 1, utgard: 1 };
const RZ_INTRO = {
  17: ['Gríðr', 'Wer meinen Wald betritt, trägt bald Rost in den Knochen!'],
  18: ['Þjazi', 'Dein Bart wird ein feines Nest für meine Jungen!'],
  19: ['Hrungnir', 'Mein Herz ist aus Stein. Und deins, Zwerg?'],
  20: ['Utgarða-Loki', 'Du bist kleiner, als die Lieder sagen …'],
};
{
  const _ls = lordStart;
  lordStart = function (e, pat, rage) {
    const a = angTo(e, p), rgb = e.L.hz;
    const cast = (t, st, fn) => { e.state = 'cast'; e.t = t; e.st = st; e.onTick = fn; };
    const say = (t, c) => addText(e.x, e.y - e.r - 34, t, c || '#fff2b0', true);
    const inR = (x, y) => [clamp(x, R.x + 30, R.x + R.w - 30), clamp(y, R.y + 40, R.y + R.h - 40)];
    switch (pat) {
      /* Gríðr */
      case 'ironthorn': cast(1.8, 0.05, () => { // Eisendornen brechen in Linien aus dem Boden
        const lines = rage ? 5 : 3, aa = angTo(e, p);
        for (let l = 0; l < lines; l++) { const a2 = aa + (l - (lines - 1) / 2) * 0.42;
          for (let i = 1; i <= 10; i++) { const [x, y] = [e.x + Math.cos(a2) * i * 50, e.y + Math.sin(a2) * i * 50]; if (x < R.x + 20 || x > R.x + R.w - 20 || y < R.y + 30 || y > R.y + R.h - 20) break;
            addHz({ type: 'circle', x, y, r: 28, t: 0.6 + i * 0.07, dmg: e.dmg, rgb: '200,170,150', spike: true }); } }
        say('Eisendorn!', '#ffb070'); e.st = 99; }); break;
      case 'staffstorm': { const a0 = a - 1.2, dir = Math.random() < 0.5 ? 1 : -1; let k = 0; cast(rage ? 2.4 : 2.0, 0.15, () => { // Gríðarvölr fegt über den Boden
        addHz({ type: 'beam', x: e.x, y: e.y, a: a0 + dir * k * 0.3, w: 30, t: 0.7, dmg: e.dmg * 1.1, rgb: '255,160,80' }); k++; e.st = rage ? 0.14 : 0.2; if (k > (rage ? 10 : 8)) e.st = 99; });
        say('Gríðarvölr!', '#ffb070'); break; }
      case 'gauntlet': cast(1.5, 0.3, () => { // eiserne Riesenhandschuhe werfen schwere Dornenkugeln
        for (const o of rage ? [-0.35, 0, 0.35] : [-0.25, 0.25]) { const b = eb(e.x, e.y - 20, a + o, 170, 14, 'iron', e.dmg, 1.6); b.split = rage ? 10 : 8; b.home = 0.8; }
        e.st = 0.9; }); say('Járngreipr!', '#ffb070'); break;
      /* Þjazi */
      case 'feathers': e.sa = rand(0, TAU); cast(rage ? 2.8 : 2.2, 0, () => { e.sa += 0.38;
        for (let i = 0; i < (rage ? 4 : 3); i++) eb(e.x, e.y - 10, e.sa + i * TAU / (rage ? 4 : 3), 175, 7, 'feather', e.dmg * 0.7, 6);
        e.st = 0.1; }); say('Federsturm!', '#dff0ff'); break;
      case 'tornado': cast(1.2, 0.05, () => {
        const n = rage ? 3 : 2;
        for (let i = 0; i < n; i++) { const aa = a + (i - (n - 1) / 2) * 1.1; hazards.push({ type: 'whirl', x: e.x + Math.cos(aa) * 60, y: e.y + Math.sin(aa) * 60, age: 0, life: rage ? 5 : 4.2, dmg: e.dmg * 0.8, hurtT: 0, sp: rand(0, 9), rage }); }
        say('Wirbelwind!', '#dff0ff'); sfx('alarm'); e.st = 99; }); break;
      case 'gale': cast(1.8, 0.25, () => { // Flügelschlag: Windböen-Fächer und eine Druckwelle
        const n = rage ? 9 : 7; for (let i = 0; i < n; i++) eb(e.x, e.y, a + (i - (n - 1) / 2) * 0.16, 260, 11, 'gust', e.dmg * 0.8, 4);
        addHz({ type: 'wave', x: e.x, y: e.y, r: e.r, spd: 260, w: 20, t: 0.05, dmg: e.dmg, rgb: '220,240,255', gap: a + Math.PI, gw: 1.4 });
        e.st = 0.55; }); say('Sturmflügel!', '#dff0ff'); break;
      /* Hrungnir */
      case 'whetstone': cast(1.6, 0.55, () => {
        const b = eb(e.x + 20, e.y - 30, angTo(e, p), 250, 22, 'stone', e.dmg * 1.3, clamp(dist(e, p) / 250, 0.5, 2.2)); b.split = rage ? 14 : 10;
        shake = Math.max(shake, 5); sfx('shoot'); e.st = rage ? 0.5 : 99; }); say('Wetzstein!', '#ffd8a0'); break;
      case 'quake': cast(2.2, 0.05, () => { // Beben in Ringen nach außen
        const rings = rage ? 4 : 3;
        for (let k = 1; k <= rings; k++) { const n = 6 + k * 3, o = rand(0, TAU);
          for (let i = 0; i < n; i++) { const [x, y] = inR(e.x + Math.cos(o + i * TAU / n) * k * 80, e.y + Math.sin(o + i * TAU / n) * k * 80); addHz({ type: 'circle', x, y, r: 34, t: 0.7 + k * 0.32, dmg: e.dmg, rgb: '255,200,130' }); } }
        say('Grjótúnagarðar bebt!', '#ffd8a0'); e.st = 99; }); break;
      case 'clay': cast(1.0, 0.4, () => { // Mökkurkálfi, der Lehmriese
        if (!enemies.some(o => o.clay && o.hp > 0)) { const c = spawnEnemy('jotunn', clamp(e.x + 90, R.x + 50, R.x + R.w - 50), e.y + 40, 0.6); c.clay = true; c.name = 'Mökkurkálfi'; c.maxHp = c.hp = c.maxHp * 2.2; c.sc = 1.3; c.r *= 1.3; say('Mökkurkálfi, steh auf!', '#ffd8a0'); }
        else if (enemies.length < 8) for (let i = 0; i < 2; i++) spawnEnemy('golem', e.x + rand(-70, 70), e.y + rand(30, 80), 0.5);
        e.st = 99; }); break;
      /* Utgarða-Loki */
      case 'fist': cast(rage ? 2.4 : 1.9, 0.05, () => { // Skrýmirs Hand
        const n = rage ? 2 : 1; for (let i = 0; i < n; i++) hazards.push({ type: 'fist', x: p.x + (i ? rand(-80, 80) : 0), y: p.y + (i ? rand(-60, 60) : 0), age: 0, track: 1.0 + i * 0.4, drop: 0.42, dmg: e.dmg * 1.5, r: 64, src: e, rage });
        say('Skrýmirs Hand!', '#ffb0f0'); sfx('alarm'); e.st = 99; }); break;
      case 'logi': { const fromL = Math.random() < 0.5; cast(2.4, 0.05, () => { // Logi – das Wildfeuer frisst sich durch den Saal
        const cols = 7, rows = 6, gapR = randi(1, rows - 2);
        for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) { if (r === gapR || (rage ? false : r === gapR + 1)) continue;
          const x = R.x + 40 + (fromL ? c : cols - 1 - c) * (R.w - 80) / (cols - 1), y = R.y + 60 + r * (R.h - 100) / (rows - 1);
          addHz({ type: 'circle', x, y, r: 36, t: 0.8 + c * 0.18, dmg: e.dmg, rgb: '255,120,60', spike: true }); }
        say('Logi frisst alles!', '#ff9a6a'); e.st = 99; }); break; }
      default: return _ls(e, pat, rage);
    }
  };
}
/* eigene Gefahren: Wirbelsturm & Riesenfaust */
{
  const _uh = updateHazards;
  updateHazards = function (dt) {
    for (let i = hazards.length - 1; i >= 0; i--) {
      const h = hazards[i];
      if (h.type === 'whirl') {
        h.age += dt; const a = Math.atan2(p.y - h.y, p.x - h.x), sp = h.rage ? 70 : 55;
        h.x = clamp(h.x + Math.cos(a) * sp * dt, R.x + 30, R.x + R.w - 30); h.y = clamp(h.y + Math.sin(a) * sp * dt, R.y + 40, R.y + R.h - 30);
        const d = Math.hypot(p.x - h.x, p.y - h.y);
        if (d < 120 && d > 1) { const f = (1 - d / 120) * 55 * dt; p.x -= (p.x - h.x) / d * f; p.y -= (p.y - h.y) / d * f; }
        h.hurtT -= dt; if (d < 30 + p.r * 0.5 && h.hurtT <= 0) { hurtPlayer(h.dmg); h.hurtT = 0.7; }
        if (h.age > h.life) { for (let k = 0; k < 8; k++) eb(h.x, h.y, k * TAU / 8, 150, 7, 'gust', h.dmg * 0.6, 2.5); hazards.splice(i, 1); }
      } else if (h.type === 'fist') {
        h.age += dt;
        if (h.age < h.track) { const k = Math.min(1, dt * 5); h.x += (p.x - h.x) * k; h.y += (p.y - h.y) * k; }
        if (h.age >= h.track + h.drop) {
          if (Math.hypot(h.x - p.x, h.y - p.y) < h.r + p.r * 0.4) hurtPlayer(h.dmg);
          const src = h.src && h.src.hp > 0 ? h.src : null, n = h.rage ? 14 : 10;
          for (let k = 0; k < n; k++) eb(h.x, h.y, k * TAU / n + 0.2, 170, 8, 'loki', h.dmg * 0.45, 2.6);
          spark(h.x, h.y, '#ff9ae8', 22, 260, 5, 0.5); addDecal(h.x, h.y, 40, '#140a14'); shake = Math.max(shake, 14); sfx('boom'); hitStop = Math.max(hitStop || 0, 0.05);
          effects.push({ type: 'ring', x: h.x, y: h.y, r: h.r * 1.6, life: 0.45, max: 0.45, col: '255,150,230' });
          hazards.splice(i, 1); void src;
        }
      }
      if (state !== 'play') return;
    }
    _uh(dt);
  };
  const _dh = drawHazards;
  drawHazards = function () {
    _dh();
    for (const h of hazards) {
      if (h.type === 'whirl') {
        const k = Math.min(1, h.age / 0.4), fade = Math.min(1, (h.life - h.age) / 0.4);
        ctx.save(); ctx.globalAlpha = k * fade;
        ctx.fillStyle = 'rgba(0,0,0,.25)'; ell(ctx, h.x, h.y + 6, 30, 10);
        ctx.strokeStyle = 'rgba(200,230,255,.25)'; ctx.lineWidth = 2; ctx.setLineDash([5, 7]); ctx.lineDashOffset = -time * 40; ctx.beginPath(); ctx.arc(h.x, h.y, 120, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.globalCompositeOperation = 'lighter';
        for (let j = 0; j < 7; j++) { const y = h.y - j * 11, rx = 10 + j * 5, w = Math.sin(time * 6 + j + h.sp) * 4;
          ctx.strokeStyle = `rgba(${j % 2 ? '220,240,255' : '160,210,255'},${0.55 - j * 0.04})`; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(h.x + w, y, rx, rx * 0.32, 0, time * 9 + j, time * 9 + j + 4.6); ctx.stroke(); }
        for (let j = 0; j < 4; j++) { const a = time * 7 + j * 1.6, r = 14 + j * 7; ctx.save(); ctx.translate(h.x + Math.cos(a) * r, h.y - 20 - j * 9 + Math.sin(a) * r * 0.3); ctx.rotate(a * 2); ctx.fillStyle = '#f4f0e6'; ctx.beginPath(); ctx.ellipse(0, 0, 4, 1.4, 0, 0, TAU); ctx.fill(); ctx.restore(); }
        ctx.restore();
      } else if (h.type === 'fist') {
        const tr = h.age < h.track, k = tr ? h.age / h.track : 1, kd = tr ? 0 : clamp((h.age - h.track) / h.drop, 0, 1);
        ctx.fillStyle = `rgba(255,122,216,${0.08 + k * 0.12 + kd * 0.15})`; circ(ctx, h.x, h.y, h.r);
        ctx.strokeStyle = `rgba(255,150,230,${0.5 + Math.sin(time * 30) * 0.3})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, TAU); ctx.stroke();
        ctx.fillStyle = `rgba(0,0,0,${0.15 + kd * 0.35})`; ell(ctx, h.x, h.y, 26 + kd * 26, 10 + kd * 10);
        const yy = h.y - (tr ? 420 : (1 - kd * kd) * 420); if (!tr || k > 0.5) { ctx.save(); ctx.globalAlpha = tr ? (k - 0.5) * 1.2 : 1; ctx.translate(h.x, yy); rzDrawFist(ctx, 1.4 + kd * 0.4, false); ctx.restore(); }
      }
    }
  };
}
function rzDrawFist(g, s, glow) { // durchscheinende Riesenfaust (Skrýmirs Hand)
  g.save(); g.scale(s, s); g.lineJoin = 'round';
  if (glow !== false) { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ff7ad8'), -40, -40, 80, 80); g.restore(); }
  const gr = g.createLinearGradient(0, -40, 0, 26); gr.addColorStop(0, 'rgba(200,170,220,.92)'); gr.addColorStop(1, 'rgba(120,80,150,.95)');
  // Unterarm mit Stulpe
  g.beginPath(); g.moveTo(-14, -60); g.lineTo(14, -60); g.lineTo(16, -18); g.lineTo(-16, -18); g.closePath(); g.lineWidth = 2; fs(g, gr, OL);
  rr(g, -18, -26, 36, 9, 3); fs(g, '#4a2a5a', OL);
  // Faust
  rr(g, -22, -20, 44, 34, 10); fs(g, gr, OL);
  g.strokeStyle = 'rgba(60,20,70,.7)'; g.lineWidth = 1.6; for (const x of [-11, 0, 11]) ln(g, x, -18, x, 0);
  g.beginPath(); g.ellipse(-24, -2, 7, 11, 0.3, 0, TAU); g.lineWidth = 2; fs(g, gr, OL);
  g.fillStyle = 'rgba(255,255,255,.35)'; for (const x of [-16, -5, 6]) ell(g, x, -16, 3, 1.4);
  g.restore();
}
/* Boss-Zeichnungen */
{
  const _dl = drawLord;
  drawLord = function (e, fl) {
    const L = e.L;
    if (!L || !RZ_LOOKS[L.look]) return _dl(e, fl);
    const t = time + e.seed, angry = e.state === 'aim' || e.state === 'charge' || e.state === 'cast';
    ctx.globalAlpha *= e.alpha === undefined ? 1 : e.alpha;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${L.hz},${0.14 + Math.sin(t * 3) * 0.06})`; circ(ctx, 0, 0, 72); ctx.restore();
    const F = c => fl ? '#ffffff' : c;
    ({ hag: rzDrawGridr, eagle: rzDrawThjazi, stoneheart: rzDrawHrungnir, utgard: rzDrawUtgard })[L.look](e, F, angry, t);
  };
}
function rzDrawGridr(e, F, angry, t) { // Eisenhexe Gríðr: gebeugte Riesin mit Eisenstab, Eisenhandschuhen und Kraftgürtel
  const g = ctx, br = Math.sin(t * 1.8) * 1.5, face = p.x >= e.x ? 1 : -1;
  g.fillStyle = 'rgba(0,0,0,.4)'; ell(g, 0, 46, 44, 11);
  g.save(); g.scale(face, 1);
  // Stab Gríðarvölr
  const sx = -40, sTop = -78 + br;
  g.strokeStyle = OL; g.lineWidth = 7; ln(g, sx + 4, 46, sx, sTop); g.strokeStyle = F('#4a4440'); g.lineWidth = 4.4; ln(g, sx + 4, 46, sx, sTop);
  g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 1.2; ln(g, sx + 3, 40, sx - 1, sTop + 6);
  for (const o of [-1, 0, 1]) { g.save(); g.translate(sx, sTop); g.rotate(o * 0.5); g.beginPath(); g.moveTo(-2.4, 2); g.lineTo(0, -16); g.lineTo(2.4, 2); g.closePath(); g.lineWidth = 1.6; fs(g, F('#6a6058'), OL); g.restore(); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 + Math.sin(t * 5) * 0.2; g.drawImage(glowSpr('#ff9a4a'), sx - 26, sTop - 30, 52, 52); g.restore();
  g.beginPath(); g.arc(sx, sTop - 5, 6.5, 0, TAU); g.lineWidth = 2; fs(g, F('#ffb050'), OL); g.fillStyle = '#fff4d0'; circ(g, sx - 2, sTop - 7, 2);
  // Umhang
  g.beginPath(); g.moveTo(-18, -26 + br); g.quadraticCurveTo(-46, 4, -38, 44);
  for (let k = 0; k <= 8; k++) g.lineTo(-38 + k * 9.5, 44 + (k % 2 ? -8 : 0));
  g.quadraticCurveTo(46, 4, 22, -26 + br); g.closePath();
  const cg = g.createLinearGradient(0, -26, 0, 44); cg.addColorStop(0, '#4a4234'); cg.addColorStop(1, '#1a160e'); g.lineWidth = 2.4; fs(g, F(cg), OL);
  g.strokeStyle = 'rgba(255,150,80,.25)'; g.lineWidth = 1.4; for (const x of [-20, -6, 10, 24]) { g.beginPath(); g.moveTo(x * 0.6, -10 + br); g.quadraticCurveTo(x, 18, x * 1.1, 38); g.stroke(); }
  // Kraftgürtel mit Runen
  rr(g, -30, 6 + br, 60, 9, 3); g.lineWidth = 2; fs(g, F('#5a3a22'), OL);
  g.save(); g.shadowColor = '#ff9a4a'; g.shadowBlur = 8; g.strokeStyle = '#ffb070'; g.lineWidth = 1.5; for (let i = 0; i < 4; i++) drawRune(g, i + 3, -21 + i * 14, 10.5 + br, 0.55); g.restore();
  // Wolfspelz über der Schulter
  g.beginPath(); g.ellipse(0, -22 + br, 30, 12, 0, 0, TAU); g.lineWidth = 2; fs(g, F('#6a645c'), OL);
  g.fillStyle = 'rgba(255,255,255,.16)'; for (let i = -4; i <= 4; i++) ell(g, i * 6, -26 + br, 2.4, 1.2);
  g.save(); g.translate(-26, -26 + br); // Wolfskopf
  g.beginPath(); g.moveTo(-10, 2); g.lineTo(-4, -8); g.lineTo(0, -16); g.lineTo(3, -7); g.lineTo(10, -2); g.lineTo(6, 6); g.lineTo(-6, 7); g.closePath(); g.lineWidth = 1.8; fs(g, F('#5a544c'), OL);
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ffb040'; circ(g, -1, -3, 1.6); g.restore(); g.restore();
  // Arme mit Eisenhandschuhen
  for (const s of [-1, 1]) {
    const up = s > 0 && angry, ax = s * 26, ay = up ? -40 + Math.sin(t * 14) * 3 : 4;
    g.lineWidth = 8; g.strokeStyle = OL; g.beginPath(); g.moveTo(s * 18, -18 + br); g.quadraticCurveTo(s * 32, -8, ax, ay + br); g.stroke();
    g.lineWidth = 5; g.strokeStyle = F('#3a3226'); g.stroke();
    g.save(); g.translate(ax, ay + br);
    rr(g, -9, -8, 18, 16, 4); g.lineWidth = 2; fs(g, F('#5a5a64'), OL);
    g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-7, -6, 14, 2.4); g.fillStyle = 'rgba(0,0,0,.4)'; for (const x of [-5, 0, 5]) circ(g, x, 3, 1.1);
    if (up) { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ff9a4a'), -18, -22, 36, 36); g.restore(); }
    g.restore();
  }
  // Kopf
  const hx = 8, hy = -40 + br;
  g.beginPath(); g.moveTo(hx - 12, hy - 6); g.quadraticCurveTo(hx - 34, hy + 10, hx - 28, hy + 40); g.lineTo(hx - 20, hy + 26); g.lineTo(hx - 16, hy + 38); g.lineTo(hx - 10, hy + 20); g.lineTo(hx - 4, hy + 30); g.lineTo(hx - 2, hy + 6); g.closePath();
  g.lineWidth = 2; fs(g, F('#dedad0'), OL);
  g.beginPath(); g.arc(hx, hy, 15, 0, TAU); fs(g, F('#9aa48a'), OL);
  g.beginPath(); g.moveTo(hx + 12, hy - 3); g.quadraticCurveTo(hx + 24, hy + 4, hx + 13, hy + 8); g.closePath(); fs(g, F('#8a9478'), OL);
  g.beginPath(); g.arc(hx - 2, hy - 2, 16.5, Math.PI * 0.85, Math.PI * 1.92); g.quadraticCurveTo(hx + 2, hy - 6, hx - 5, hy - 2); g.closePath(); fs(g, F('#eeeae0'), OL);
  for (const dx of [-11, -4, 3, 10]) { g.beginPath(); g.moveTo(hx + dx - 2.4, hy - 13); g.lineTo(hx + dx, hy - 25 - (dx === -4 ? 4 : 0)); g.lineTo(hx + dx + 2.4, hy - 13); g.closePath(); g.lineWidth = 1.6; fs(g, F('#5a5048'), OL); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = angry ? '#ffd070' : '#ffb040'; ell(g, hx + 6, hy - 1, 3.2, 2.4); g.fillStyle = 'rgba(255,170,60,.45)'; circ(g, hx + 6, hy - 1, 6); g.restore();
  g.strokeStyle = '#2a2a1a'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(hx + 2, hy + 8); g.quadraticCurveTo(hx + 7, angry ? hy + 12 : hy + 9, hx + 11, hy + 8); g.stroke();
  g.restore();
  // Rostfunken
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const k = (t * 0.5 + i * 0.14) % 1; g.fillStyle = `rgba(255,150,70,${0.8 * (1 - k)})`; circ(g, Math.sin(i * 2.3 + t) * 40, 30 - k * 90, 1.6); } g.restore();
}
function rzDrawThjazi(e, F, angry, t) { // Sturmadler Þjazi mit Iðunns goldenem Apfel
  const g = ctx, dive = e.state === 'charge', flap = dive ? 0.2 : Math.sin(t * (angry ? 9 : 5)), hov = dive ? 0 : Math.sin(t * 2.5) * 5;
  g.fillStyle = 'rgba(0,0,0,.3)'; ell(g, 0, 50, 46 + flap * 6, 10);
  g.save(); g.translate(0, -10 + hov);
  // Windspuren
  g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(220,240,255,.3)'; g.lineWidth = 2;
  for (let i = 0; i < 4; i++) { const y = -30 + i * 18 + Math.sin(t * 3 + i) * 4, x0 = ((t * 120 + i * 70) % 220) - 110; g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo(x0 + 20, y - 6, x0 + 46, y); g.stroke(); }
  g.restore();
  // Schwanzfedern
  for (let i = -2; i <= 2; i++) { g.save(); g.translate(0, 26); g.rotate(i * 0.2); g.beginPath(); g.ellipse(0, 14, 6, 18, 0, 0, TAU); g.lineWidth = 1.8; fs(g, F(i % 2 ? '#5a3e24' : '#6a4a2e'), OL); g.fillStyle = '#f4f0e6'; ell(g, 0, 28, 4, 4); g.restore(); }
  // Schwingen
  const span = dive ? 46 : 92;
  for (const s of [-1, 1]) {
    g.save(); g.scale(s, 1); g.rotate(-flap * 0.35);
    g.beginPath(); g.moveTo(10, -10); g.quadraticCurveTo(span * 0.5, -40 - flap * 12, span, -24 - flap * 26);
    for (let k = 0; k < 6; k++) { const x = span - k * span * 0.13, y = -14 - flap * 18 * (1 - k / 6) + k * 5; g.lineTo(x - 4, y + 12); g.lineTo(x - span * 0.08, y + 4); }
    g.lineTo(12, 16); g.closePath();
    const wg = g.createLinearGradient(10, -30, span, 10); wg.addColorStop(0, '#7a5a3a'); wg.addColorStop(1, '#3a2614'); g.lineWidth = 2.2; fs(g, F(wg), OL);
    g.strokeStyle = 'rgba(255,240,200,.35)'; g.lineWidth = 1.2; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(14 + k * 3, -4 + k * 3); g.quadraticCurveTo(span * 0.45, -22 - flap * 10 + k * 7, span * (0.9 - k * 0.08), -14 - flap * 18 + k * 8); g.stroke(); }
    g.fillStyle = F('#e8d8b0'); g.beginPath(); g.moveTo(span * 0.55, -30 - flap * 16); g.lineTo(span * 0.8, -26 - flap * 22); g.lineTo(span * 0.6, -22 - flap * 14); g.closePath(); g.fill();
    g.restore();
  }
  // Körper
  g.beginPath(); g.ellipse(0, 6, 22, 30, 0, 0, TAU); const bg = g.createLinearGradient(0, -24, 0, 36); bg.addColorStop(0, '#8a6a48'); bg.addColorStop(1, '#4a321c'); g.lineWidth = 2.4; fs(g, F(bg), OL);
  g.fillStyle = 'rgba(255,240,210,.25)'; for (let r = 0; r < 4; r++) for (let c = -1; c <= 1; c++) { g.beginPath(); g.arc(c * 8 + (r % 2) * 4, -4 + r * 8, 3.2, 0, Math.PI); g.fill(); }
  // Fänge mit goldenem Apfel
  for (const s of [-1, 1]) { g.strokeStyle = OL; g.lineWidth = 4; ln(g, s * 8, 30, s * 10, 42); g.strokeStyle = F('#ffcf3a'); g.lineWidth = 2.4; ln(g, s * 8, 30, s * 10, 42); g.lineWidth = 1.6; for (const o of [-1, 0, 1]) ln(g, s * 10, 42, s * 10 + o * 3, 46); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 + Math.sin(t * 4) * 0.2; g.drawImage(glowSpr('#ffd84a'), -18, 32, 36, 36); g.restore();
  g.beginPath(); g.arc(0, 48, 8, 0, TAU); g.lineWidth = 1.8; fs(g, F('#ffd84a'), OL); g.fillStyle = 'rgba(255,255,255,.6)'; ell(g, -3, 45, 2.4, 1.6);
  g.strokeStyle = '#5a3a1a'; g.lineWidth = 1.5; ln(g, 0, 40, 1, 37); g.fillStyle = F('#6ab83a'); g.beginPath(); g.ellipse(4, 37, 3.4, 1.6, -0.4, 0, TAU); g.fill();
  // Kopf
  const hy = -30, la = clamp(angTo(e, p), -2.6, -0.5) + Math.PI / 2;
  g.save(); g.translate(0, hy); g.rotate(clamp(la * 0.25, -0.3, 0.3));
  g.beginPath(); g.ellipse(0, 0, 16, 18, 0, 0, TAU); fs(g, F('#f4f0e6'), OL);
  g.fillStyle = 'rgba(200,190,170,.5)'; for (const [x, y] of [[-8, 8], [8, 8], [0, 12]]) { g.beginPath(); g.moveTo(x - 4, y - 2); g.lineTo(x, y + 5); g.lineTo(x + 4, y - 2); g.fill(); }
  g.beginPath(); g.moveTo(-6, 4); g.quadraticCurveTo(0, angry ? 26 : 22, 6, 4); g.quadraticCurveTo(0, 8, -6, 4); g.lineWidth = 2; fs(g, F('#ffcf3a'), OL);
  if (angry) { g.fillStyle = '#5a1a0a'; g.beginPath(); g.moveTo(-3, 9); g.lineTo(0, 16); g.lineTo(3, 9); g.fill(); }
  g.fillStyle = '#2a1a0a'; g.beginPath(); g.moveTo(-14, -6); g.lineTo(-3, -2); g.lineTo(-13, -1); g.fill(); g.beginPath(); g.moveTo(14, -6); g.lineTo(3, -2); g.lineTo(13, -1); g.fill();
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = angry ? '#ffffff' : '#9ad8ff'; ell(g, -7, -1, 2.6, 2.2); ell(g, 7, -1, 2.6, 2.2); g.fillStyle = 'rgba(150,210,255,.4)'; circ(g, -7, -1, 6); circ(g, 7, -1, 6); g.restore();
  g.restore();
  g.restore();
}
function rzDrawHrungnir(e, F, angry, t) { // Hrungnir: Riese aus Stein mit dreieckigem Steinherz, Schild und Wetzstein
  const g = ctx, br = Math.sin(t * 1.4) * 1.2, face = p.x >= e.x ? 1 : -1;
  g.fillStyle = 'rgba(0,0,0,.45)'; ell(g, 0, 48, 50, 12);
  g.save(); g.scale(face, 1);
  const stone = (c, k) => F(shade(c, k));
  // Beine
  for (const x of [-24, 6]) { g.beginPath(); g.moveTo(x, 18); g.lineTo(x + 18, 18); g.lineTo(x + 20, 46); g.lineTo(x - 2, 46); g.closePath(); g.lineWidth = 2.2; fs(g, stone('#7a6e60', -10), OL); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1.2; ln(g, x + 4, 28, x + 14, 32); }
  // Schild (hinterer Arm)
  g.save(); g.translate(-44, -2 + br); g.rotate(angry ? -0.2 : 0.1);
  g.beginPath(); g.arc(0, 0, 26, 0, TAU); g.lineWidth = 2.6; fs(g, stone('#8a7e70', -20), OL);
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, 19, 0, TAU); g.stroke(); ln(g, -12, -8, 6, 12); ln(g, 8, -16, 14, -2);
  g.save(); g.shadowColor = '#ffb050'; g.shadowBlur = 6; g.strokeStyle = '#ffc870'; g.lineWidth = 1.6; drawRune(g, 7, 0, 0, 1.1); g.restore();
  g.restore();
  // Rumpf aus Blöcken
  g.beginPath(); g.moveTo(-34, -30 + br); g.lineTo(34, -30 + br); g.lineTo(28, 22); g.lineTo(-28, 22); g.closePath();
  const tg = g.createLinearGradient(0, -30, 0, 22); tg.addColorStop(0, '#9a8e7e'); tg.addColorStop(1, '#5a5046'); g.lineWidth = 2.6; fs(g, F(tg), OL);
  g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1.4; for (const [x1, y1, x2, y2] of [[-34, -8, -12, -6], [12, -10, 32, -12], [-26, 10, -4, 12], [6, 8, 28, 6], [-8, -30, -10, -6], [16, -30, 14, -10]]) ln(g, x1, y1 + br, x2, y2 + br);
  g.fillStyle = 'rgba(90,140,60,.6)'; for (const [x, y] of [[-28, -24], [26, 14], [-20, 16]]) { circ(g, x, y + br, 3); circ(g, x + 3, y + 1 + br, 2); }
  // Steinherz (dreieckig, glühend)
  const pul = 0.75 + Math.sin(t * (angry ? 8 : 4)) * 0.25;
  g.fillStyle = '#2a2018'; rzHeart(g, 0, -10 + br, 15); g.fill();
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = pul; g.drawImage(glowSpr('#ffb050'), -26, -36 + br, 52, 52);
  g.fillStyle = '#ffc060'; rzHeart(g, 0, -10 + br, 11); g.fill(); g.fillStyle = '#fff4d0'; rzHeart(g, 0, -10 + br, 5); g.fill(); g.restore();
  g.strokeStyle = 'rgba(255,190,90,.7)'; g.lineWidth = 1.4; for (const a of [0.6, 2.2, 4]) ln(g, Math.cos(a) * 12, -10 + br + Math.sin(a) * 12, Math.cos(a) * 22, -10 + br + Math.sin(a) * 22);
  // Arm mit Wetzstein
  g.save(); g.translate(34, -20 + br); g.rotate(angry ? -1.9 + Math.sin(t * 10) * 0.2 : -0.2);
  g.beginPath(); g.ellipse(0, 12, 10, 16, 0, 0, TAU); g.lineWidth = 2.2; fs(g, stone('#8a7e70', -5), OL);
  g.beginPath(); g.arc(0, 28, 9, 0, TAU); fs(g, stone('#7a6e60', -10), OL);
  g.beginPath(); g.moveTo(-6, 30); g.lineTo(-8, 72); g.lineTo(0, 80); g.lineTo(8, 72); g.lineTo(6, 30); g.closePath(); g.lineWidth = 2.2; fs(g, F('#b0a48e'), OL);
  g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-5, 34, 3, 36);
  g.restore();
  // Kopf
  const hy = -46 + br;
  g.beginPath(); g.moveTo(-15, hy - 12); g.lineTo(15, hy - 12); g.lineTo(17, hy + 12); g.lineTo(-17, hy + 12); g.closePath(); g.lineWidth = 2.4; fs(g, stone('#9a8e7e', 0), OL);
  for (const [x, h] of [[-12, 12], [0, 18], [12, 12]]) { g.beginPath(); g.moveTo(x - 5, hy - 11); g.lineTo(x, hy - 11 - h); g.lineTo(x + 5, hy - 11); g.closePath(); g.lineWidth = 2; fs(g, stone('#8a7e70', -8), OL); }
  rr(g, -14, hy - 4, 28, 6, 2); fs(g, F('#3a3028'), OL);
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = angry ? '#fff0b0' : '#ffb050'; g.fillRect(-11, hy - 2.5, 8, 2.6); g.fillRect(3, hy - 2.5, 8, 2.6); g.restore();
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2; ln(g, -8, hy + 7, 8, hy + 7);
  g.restore();
  // Steinsplitter
  g.fillStyle = 'rgba(140,128,112,.9)'; for (let i = 0; i < 5; i++) { const k = (t * 0.6 + i * 0.2) % 1; g.fillRect(Math.sin(i * 3.1) * 36 - 1.5, -20 + k * 60, 3, 3); }
}
function rzDrawUtgard(e, F, angry, t) { // Utgarða-Loki: riesiger Trugkönig in einer Robe aus Sternen, mit Maskengesicht und drittem Auge
  const g = ctx, br = Math.sin(t * 1.6) * 2;
  g.fillStyle = 'rgba(0,0,0,.4)'; ell(g, 0, 48, 40, 10);
  const draw = (dx, al, ghost) => {
    g.save(); g.translate(dx, 0); g.globalAlpha *= al;
    // Robe
    g.beginPath(); g.moveTo(-18, -44 + br); g.quadraticCurveTo(-48, 0, -40, 46); g.quadraticCurveTo(0, 54, 40, 46); g.quadraticCurveTo(48, 0, 18, -44 + br); g.closePath();
    const rg = g.createLinearGradient(0, -44, 0, 50); rg.addColorStop(0, '#5a2a6a'); rg.addColorStop(1, '#14061a'); g.lineWidth = 2.4; fs(g, F(rg), OL);
    if (!ghost) { g.save(); g.clip(); g.fillStyle = 'rgba(255,210,250,.8)'; for (let i = 0; i < 14; i++) { const x = Math.sin(i * 7.3) * 34, y = -30 + ((i * 13 + t * 6) % 76); g.save(); g.translate(x, y); g.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); star5(g, 2.2, 0.9); g.fill(); g.restore(); } g.restore(); }
    g.strokeStyle = F('#ffb0f0'); g.lineWidth = 2; g.beginPath(); g.moveTo(-38, 44); g.quadraticCurveTo(0, 52, 38, 44); g.stroke();
    // lange Arme mit Spinnenfingern
    for (const s of [-1, 1]) {
      const up = angry ? -30 : 0, wave = Math.sin(t * 3 + s) * 4;
      g.lineWidth = 7; g.strokeStyle = OL; g.beginPath(); g.moveTo(s * 18, -34 + br); g.quadraticCurveTo(s * 46, -20 + up, s * 52, 6 + up + wave); g.stroke(); g.lineWidth = 4.4; g.strokeStyle = F('#4a2a5a'); g.stroke();
      g.lineWidth = 1.8; g.strokeStyle = F('#e8d8f0'); for (const o of [-6, -2, 2, 6]) { g.beginPath(); g.moveTo(s * 52, 6 + up + wave); g.quadraticCurveTo(s * (56 + Math.abs(o)), 12 + up + o + wave, s * (54 + o * 0.6), 20 + up + wave); g.stroke(); }
      if (angry && !ghost) { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ff7ad8'), s * 52 - 16, -8 + up + wave, 32, 32); g.restore(); }
    }
    // Kragen
    g.beginPath(); for (let i = 0; i <= 8; i++) { const a = Math.PI + i * Math.PI / 8, r = i % 2 ? 22 : 30; g.lineTo(Math.cos(a) * r, -42 + br + Math.sin(a) * r * 0.45); } g.closePath(); g.lineWidth = 2; fs(g, F('#2a1030'), OL);
    // Maskengesicht
    const hy = -62 + br;
    g.beginPath(); g.ellipse(0, hy, 15, 20, 0, 0, TAU); g.lineWidth = 2.2; fs(g, F('#f4ecf8'), OL);
    g.fillStyle = 'rgba(180,140,200,.5)'; g.beginPath(); g.ellipse(6, hy + 2, 7, 15, 0, 0, TAU); g.fill();
    g.fillStyle = '#1a0820'; ell(g, -6, hy - 2, 3.4, 4.6); ell(g, 6, hy - 2, 3.4, 4.6);
    g.strokeStyle = '#1a0820'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-7, hy + 10); g.quadraticCurveTo(0, angry ? hy + 6 : hy + 15, 7, hy + 10); g.stroke();
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ff7ad8'; circ(g, -6, hy - 2, 1.6); circ(g, 6, hy - 2, 1.6);
    g.globalAlpha *= 0.7 + Math.sin(t * 5) * 0.3; g.drawImage(glowSpr('#ff7ad8'), -12, hy - 26, 24, 24); g.restore();
    g.beginPath(); g.ellipse(0, hy - 14, 2.6, 4.4, 0, 0, TAU); g.lineWidth = 1.2; fs(g, F('#ffe0f8'), OL); g.fillStyle = '#c0207a'; circ(g, 0, hy - 14, 1.4);
    // Krone aus sich windenden Hörnern
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
      const w = Math.sin(t * 2 + k + s) * 3; g.beginPath(); g.moveTo(s * (5 + k * 4), hy - 16); g.quadraticCurveTo(s * (12 + k * 9) + w, hy - 30 - k * 4, s * (8 + k * 10) + w, hy - 42 - k * 6 + (k === 1 ? -6 : 0));
      g.quadraticCurveTo(s * (6 + k * 7), hy - 28, s * (2 + k * 4), hy - 17); g.closePath(); g.lineWidth = 1.6; fs(g, F(k === 1 ? '#ffb0f0' : '#8a4a9a'), OL);
    }
    g.restore();
  };
  if (GFX.quality) { const o = 10 + Math.sin(t * 1.3) * 6; g.save(); g.globalCompositeOperation = 'lighter'; draw(-o, 0.14, true); draw(o, 0.14, true); g.restore(); }
  draw(0, 1, false);
}
/* Auftritt mit Saga-Zeile */
{
  const _sl = spawnLord;
  spawnLord = function () {
    const e = _sl.apply(this, arguments);
    try {
      const I = run && !run.endless && RZ_INTRO[run.ch];
      if (I && e) setTimeout(() => { if (state === 'play' && e.hp > 0) { addText(e.x, e.y - e.r - 46, `„${I[1]}“`, '#fff2d0', true); toast(`{scroll} ${I[0]}: „${I[1]}“`, CH.accent); } }, 900);
    } catch (err) { }
    return e;
  };
}

/* ---------------- Saga: kurze Einleitung beim Betreten eines Riesenreichs ---------------- */
const RZ_SAGA = {
  17: 'Im Eisenwald wachsen die Bäume aus Erz. Die Riesin Gríðr hütet hier Stab, Gürtel und Handschuhe – Kräfte, die einst sogar einem Donnergott halfen.',
  18: 'Hoch über den Wolken liegt Þrymheim. Der Riese Þjazi hat Iðunns goldene Äpfel geraubt und kreist nun als Sturmadler über den Gipfeln.',
  19: 'Auf dem Steinfeld wartet Hrungnir, der stärkste der Steinriesen. Sein Herz hat drei Ecken und ist aus purem Fels.',
  20: 'Utgard ist so hoch, dass du den Kopf in den Nacken legen musst. Sein König ist ein Meister der Trugbilder – traue nicht einmal deinen Augen.',
};
{
  const _sr = startRun;
  startRun = function (ch, endless) {
    const r = _sr.apply(this, arguments);
    try { if (!endless && RZ_SAGA[ch] && !(save.rzSaga || {})[ch]) { save.rzSaga = save.rzSaga || {}; save.rzSaga[ch] = 1; persist(); RZ_SAGA[ch].split(/(?<=[.!–]) /).forEach((sn, i) => setTimeout(() => { if (state === 'play') toast(`${i ? '' : '{scroll} '}${sn}`, CHAPTERS[ch - 1].accent); }, 700 + i * 2600)); } } catch (e) { }
    return r;
  };
}

/* ---------------- Boss-Relikte: Boss-Waffen mit eigener Kraft ---------------- */
const RZ_REL = [
  ['gridarvoelr', 17, 'stormstaff', 'Gríðarvölr', 'Der Eisenstab der Riesin Gríðr', '#ff9a4a', 'iron', 'eisenwald', 'Eisenwald',
    'Eisendornen: Treffer lassen einen Kranz aus Eisendornen aus dem Boden brechen.', 'Gríðr lieh ihren Stab einst einem Gott, der ohne Waffe in Riesenland stand. Wer ihn trägt, dem gehorcht das Eisen unter der Erde.'],
  ['thjazischwinge', 18, 'crossbow', 'Þjazis Sturmschwinge', 'Armbrust mit Schwingen aus Adlerfedern', '#dff0ff', 'frost', 'sturmadler', 'Adlerhorst',
    'Wirbelsturm: Treffer entfesseln einen Wirbel, der Gegner zusammenzieht und zerschneidet.', 'Aus den Federn des Sturmadlers gefertigt. Þjazi stürzte, als er Iðunn zurückholen wollte – seine Schwingen tragen noch immer den Sturm.'],
  ['hrungnirstein', 19, 'bomb', 'Hrungnirs Wetzstein', 'Ein Splitter des Riesenwetzsteins', '#e8c890', 'quake', 'steinherz', 'Steinherz',
    'Steinherz-Beben: Explosionen lösen ein zweites, gewaltiges Beben mit Hrungnirs Herzsiegel aus.', 'Als Hrungnirs Wetzstein im Kampf zerbrach, flog ein Splitter so weit, dass er bis heute in Midgards Felsen steckt.'],
  ['skrymirfaust', 20, 'hammer', 'Skrýmirs Riesenfaust', 'Ein Hammer, dem eine Riesenhand folgt', '#ff7ad8', 'trick', 'utgard', 'Trug von Utgard',
    'Riesenhand: Bei Treffern schlägt Skrýmirs Geisterfaust vom Himmel herab.', 'Ein Gott schlief einst in einem Handschuh und hielt ihn für eine Halle. Es war Skrýmirs Hand – und Skrýmir war Utgarða-Loki selbst.'],
];
const RZ_REL_BY = {};
for (const [k, ref, base, name, desc, tint, fx, outfit, setName, power, saga] of RZ_REL) {
  const B = WTYPES[base], ci = ref;
  const w = Object.assign({}, B, { name, desc: desc + ' · Boss-Relikt', ic: `{w_${k}}`, base, tint, slot: true, bossW: true, bfx: fx, col: tint, relic: true });
  w.aspd = +Math.max(0.34, B.aspd * 0.62).toFixed(3);
  w.atk = +(1.55 * (1 + (ci - 17) * 0.04) / w.aspd).toFixed(3); // v6.0: alle Relikte gleich stark pro Sekunde (≈ andere mythische Boss-Waffen)
  if (!w.aoe) w.aoe = { r: 52, mul: 0.45 };
  w.crit = (B.crit || 0) + 0.06;
  WTYPES[k] = w; LEGEND_NAMES[k] = name; MYTHIC_NAMES[k] = name;
  BW[k] = { key: k, ref, rar: 4, outfit, setName, fx, tint, elem: fx === 'flame' ? 'fire' : fx === 'frost' ? 'ice' : 'bolt', relic: true, power, saga };
  BW_BY_REF[ref] = k; BW_KEYS.push(k); RZ_REL_BY[k] = BW[k];
}
/* Relikt-Effekte (eigene kleine Effekt-Liste) */
const RZ_FX = [];
function rzAdd(o) { o.t = 0; if (RZ_FX.length > (GFX.particles === 0 ? 20 : 60)) RZ_FX.shift(); RZ_FX.push(o); return o; }
{
  const _ru = runeUpdate; runeUpdate = function (dt) { _ru(dt); for (let i = RZ_FX.length - 1; i >= 0; i--) { const o = RZ_FX[i]; o.t += dt; try { o.upd && o.upd(o, dt); } catch (e) { } if (o.t >= o.life) RZ_FX.splice(i, 1); } };
  const _dt = drawTexts; drawTexts = function () { if (run && state !== 'menu' && RZ_FX.length) { for (const o of RZ_FX) { ctx.save(); try { o.draw(ctx, o, Math.min(1, o.t / o.life)); } catch (e) { } ctx.restore(); } } _dt(); };
  const _br = buildRoom; buildRoom = function () { RZ_FX.length = 0; return _br.apply(this, arguments); };
}
const RZ_CD = {};
function rzReady(k, cd) { if ((RZ_CD[k] || -9) + cd > time) return false; RZ_CD[k] = time; return true; }
function rzDmg(s) { return playerDamage().d * ((s && s.dm) || 1); }
const RZ_POWER = {
  gridarvoelr(e, s) { // Kranz aus Eisendornen
    if (!rzReady('g', 0.65)) return; const x = e.x, y = e.y, d = rzDmg(s);
    explode(x, y, 78, d * 0.6, '255,150,80', null);
    rzAdd({ x, y, life: 0.7, seed: rand(0, TAU), draw(g, o, k) {
      const n = 9, up = k < 0.25 ? k / 0.25 : k > 0.7 ? (1 - k) / 0.3 : 1;
      g.fillStyle = `rgba(0,0,0,${0.3 * up})`; ell(g, o.x, o.y + 4, 70, 22);
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = up * 0.7; g.drawImage(glowSpr('#ff9a4a'), o.x - 60, o.y - 60, 120, 120); g.restore();
      for (let i = 0; i < n; i++) { const a = o.seed + i * TAU / n, r = 40 + (i % 2) * 22, h = (24 + (i % 3) * 8) * up, x = o.x + Math.cos(a) * r, y = o.y + Math.sin(a) * r * 0.45;
        g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x - 1, y - h); g.lineTo(x + 1.5, y - h * 0.92); g.lineTo(x + 5, y); g.closePath(); g.lineWidth = 1.6; fs(g, '#6a6058', OL);
        g.fillStyle = `rgba(255,170,90,${0.8 * up})`; g.fillRect(x - 1, y - h, 2, h * 0.5); }
    } });
    shake = Math.max(shake, 3);
  },
  thjazischwinge(e, s) { // Wirbelsturm zieht Gegner zusammen
    if (!rzReady('t', 1.3)) return; const d = rzDmg(s);
    rzAdd({ x: e.x, y: e.y, life: 1.9, tick: 0, sp: rand(0, 9), upd(o, dt) {
      o.tick -= dt;
      for (const q of enemies) { if (q.hp <= 0 || q.under || q.boss) continue; const dx = o.x - q.x, dy = o.y - q.y, dd = Math.hypot(dx, dy); if (dd < 130 && dd > 6) { const f = Math.min(dd, 160 * dt); q.x += dx / dd * f; q.y += dy / dd * f; } }
      if (o.tick <= 0) { o.tick = 0.3; for (const q of enemies) if (q.hp > 0 && !q.under && Math.hypot(q.x - o.x, q.y - o.y) < 60 + q.r) damageEnemy(q, d * 0.22, false, true); }
    }, draw(g, o, k) {
      const a = Math.min(1, k * 6) * Math.min(1, (1 - k) * 5); g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 8; j++) { const y = o.y + 10 - j * 10, rx = 12 + j * 6, w = Math.sin(time * 6 + j + o.sp) * 5; g.strokeStyle = `rgba(${j % 2 ? '230,245,255' : '170,215,255'},${0.6 - j * 0.04})`; g.lineWidth = 3; g.beginPath(); g.ellipse(o.x + w, y, rx, rx * 0.3, 0, time * 10 + j, time * 10 + j + 4.4); g.stroke(); }
      g.globalCompositeOperation = 'source-over';
      for (let j = 0; j < 6; j++) { const aa = time * 8 + j * 1.05, r = 18 + j * 8; g.save(); g.translate(o.x + Math.cos(aa) * r, o.y - 16 - j * 8 + Math.sin(aa) * r * 0.3); g.rotate(aa * 2); g.beginPath(); g.ellipse(0, 0, 5, 1.6, 0, 0, TAU); g.lineWidth = 0.8; fs(g, j % 2 ? '#f4f0e6' : '#8a6a48', OL); g.restore(); }
      g.restore();
    } });
  },
  hrungnirstein(e, s) { // zweites Beben mit Herzsiegel
    const x = e.x, y = e.y, d = rzDmg(s);
    rzAdd({ x, y, life: 0.95, done: false, upd(o) { if (!o.done && o.t > 0.22) { o.done = true; explode(o.x, o.y, 135, d * 0.65, '255,200,130', null); shake = Math.max(shake, 9); sfx('boom'); addDecal(o.x, o.y, 30, '#140d08'); } },
      draw(g, o, k) {
        const a = 1 - k, sc = 0.6 + k * 1.2;
        g.save(); g.translate(o.x, o.y); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a;
        g.drawImage(glowSpr('#ffb050'), -90 * sc, -90 * sc, 180 * sc, 180 * sc);
        g.scale(sc, sc); g.rotate(k * 0.8); g.strokeStyle = '#ffd890'; g.lineWidth = 4; rzHeart(g, 0, 0, 40); g.stroke(); g.lineWidth = 2; rzHeart(g, 0, 0, 26); g.stroke();
        g.restore();
        if (o.t > 0.22) { const k2 = (o.t - 0.22) / 0.73; g.strokeStyle = `rgba(255,210,150,${1 - k2})`; g.lineWidth = 6 * (1 - k2) + 1; g.beginPath(); g.arc(o.x, o.y, 30 + k2 * 120, 0, TAU); g.stroke();
          for (let i = 0; i < 8; i++) { const aa = i * TAU / 8 + 0.3, r = 20 + k2 * 110; g.fillStyle = `rgba(150,136,116,${1 - k2})`; g.save(); g.translate(o.x + Math.cos(aa) * r, o.y + Math.sin(aa) * r - Math.sin(k2 * Math.PI) * 30); g.rotate(k2 * 9 + i); g.fillRect(-4, -3, 8, 6); g.restore(); } }
      } });
  },
  skrymirfaust(e, s) { // Riesenhand schlägt vom Himmel
    if (!rzReady('s', 1.5)) return; const d = rzDmg(s), tg = e;
    rzAdd({ x: e.x, y: e.y, life: 0.95, done: false, upd(o) {
      if (o.t < 0.3 && tg.hp > 0) { o.x += (tg.x - o.x) * 0.3; o.y += (tg.y - o.y) * 0.3; }
      if (!o.done && o.t > 0.42) { o.done = true; explode(o.x, o.y, 100, d * 1.6, '255,122,216', null); shake = Math.max(shake, 12); sfx('boom'); addDecal(o.x, o.y, 36, '#140a14'); spark(o.x, o.y, '#ff9ae8', 16, 260, 4, 0.5); }
    }, draw(g, o, k) {
      const kd = clamp(o.t / 0.42, 0, 1);
      g.fillStyle = `rgba(0,0,0,${0.15 + kd * 0.35})`; ell(g, o.x, o.y + 6, 24 + kd * 30, 8 + kd * 10);
      if (!o.done) { g.save(); g.translate(o.x, o.y - (1 - kd * kd) * 360); g.globalAlpha = Math.min(1, kd * 3); rzDrawFist(g, 0.9, true); g.restore(); }
      else { const k2 = (o.t - 0.42) / 0.53; g.save(); g.translate(o.x, o.y - 6); g.globalAlpha = 1 - k2; rzDrawFist(g, 0.9 + k2 * 0.1, true); g.restore();
        g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,150,230,${1 - k2})`; g.lineWidth = 8 * (1 - k2) + 1; g.beginPath(); g.ellipse(o.x, o.y + 6, 30 + k2 * 100, 12 + k2 * 36, 0, 0, TAU); g.stroke(); g.restore(); }
    } });
  },
};
{
  const _he = hitEnemy;
  hitEnemy = function (e, s) {
    const ex = e.x, ey = e.y; _he(e, s);
    const k = s && !s.shard && s.kind; if (k && RZ_POWER[k] && k !== 'hrungnirstein') { try { RZ_POWER[k](e.hp > 0 ? e : { x: ex, y: ey, hp: 0 }, s); } catch (err) { } }
  };
  const _det = detonate;
  detonate = function (s) { _det(s); if (s && s.kind === 'hrungnirstein') try { RZ_POWER.hrungnirstein(s, s); } catch (err) { } };
}
/* Relikt- & Kapitelwaffen sehen eigen aus (v6.0: detaillierter gezeichnet) */
{
  const _dws = drawWeaponShape;
  const G = (g, x0, y0, x1, y1, ...cs) => { const gr = g.createLinearGradient(x0, y0, x1, y1); cs.forEach((c, i) => gr.addColorStop(i / (cs.length - 1), c)); return gr; };
  const glow = (g, col, x, y, s, a = 1) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= a; g.drawImage(glowSpr(col), x - s / 2, y - s / 2, s, s); g.restore(); };
  const shaft = (g, y1, y2, w, c1, c2, x1 = 0, x2 = 0) => { g.strokeStyle = OL; g.lineWidth = w + 2; ln(g, x1, y1, x2, y2); g.strokeStyle = G(g, -w / 2, 0, w / 2, 0, c1, c2); g.lineWidth = w; ln(g, x1, y1, x2, y2); };
  const wrap = (g, x, y, w, h, col) => { rr(g, x - w / 2, y, w, h, 0.8); g.lineWidth = 0.8; fs(g, col, OL); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 0.6; for (let k = 1.4; k < h; k += 1.8) ln(g, x - w / 2, y + k, x + w / 2, y + k - 1); };
  const ring = (g, x, y, w, col) => { rr(g, x - w / 2, y - 1.1, w, 2.2, 0.8); g.lineWidth = 0.8; fs(g, G(g, 0, y - 1, 0, y + 1, '#ffffff', col, wShade(col, -60)), OL); };
  const ART = {
    // ---------- Kapitelwaffen (Farbe der Klinge folgt der Seltenheit) ----------
    eisendorn(g, m) {
      shaft(g, 28, -8, 3.2, '#5a4a40', '#2a2420');
      wrap(g, 0, 16, 4.6, 8, '#4a3020'); ring(g, 0, 26.5, 5.2, '#8a8a96'); ring(g, 0, 2, 5, '#8a8a96');
      g.save(); g.translate(0, -8); // Wolfsfell-Quaste
      for (const s of [-1, 0, 1]) { g.beginPath(); g.moveTo(s * 1.4, 0); g.quadraticCurveTo(s * 5, 5, s * 3.4 - 0.6, 11); g.quadraticCurveTo(s * 2, 5, 0, 1); g.closePath(); g.lineWidth = 0.8; fs(g, s ? '#6a625a' : '#8a8278', OL); }
      // gezackte Eisenspitze mit Widerhaken
      g.beginPath(); g.moveTo(0, -24); g.lineTo(3.6, -14); g.lineTo(6.4, -12.6); g.lineTo(4, -9.6); g.lineTo(5.6, -5.6); g.lineTo(2.6, -3.6); g.lineTo(2.2, 1.4); g.lineTo(-2.2, 1.4); g.lineTo(-2.6, -3.6); g.lineTo(-5.6, -5.6); g.lineTo(-4, -9.6); g.lineTo(-6.4, -12.6); g.lineTo(-3.6, -14); g.closePath();
      g.lineWidth = 1.3; fs(g, G(g, -6, -24, 6, 0, wShade(m, 70), m, wShade(m, -90)), OL);
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 0.7; ln(g, -0.6, -21, -1.2, -2); g.strokeStyle = 'rgba(0,0,0,.3)'; ln(g, 0.8, -21, 1.2, -2);
      g.fillStyle = 'rgba(160,70,30,.45)'; circ(g, 2, -6, 1.2); circ(g, -2.6, -11, 0.9);
      glow(g, '#ff8a3a', 0, -11, 14, 0.6); g.fillStyle = '#ffb060'; g.beginPath(); g.moveTo(0, -14); g.lineTo(1.2, -11); g.lineTo(0, -8); g.lineTo(-1.2, -11); g.closePath(); g.fill();
      g.restore();
    },
    sturmfeder(g, m) {
      const feather = (x, y, rot, s, main) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
        g.beginPath(); g.moveTo(0, -24); g.bezierCurveTo(6.4, -18, 6.6, -6, 2.4, 2); g.lineTo(-2.4, 2); g.bezierCurveTo(-6.6, -6, -6.4, -18, 0, -24); g.closePath();
        g.lineWidth = 1.3; fs(g, G(g, -6, -24, 6, 2, '#ffffff', main ? wShade(m, 40) : '#cfe4f4', main ? m : '#8aaccc'), OL);
        g.strokeStyle = 'rgba(60,90,130,.45)'; g.lineWidth = 0.55; for (let k = 0; k < 6; k++) { const y0 = -19 + k * 3.4; ln(g, 0, y0, -4.4 + k * 0.3, y0 + 2.4); ln(g, 0, y0, 4.4 - k * 0.3, y0 + 2.4); }
        g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.moveTo(4.6, -10); g.lineTo(6.4, -9); g.lineTo(4.4, -7.6); g.closePath(); g.fill(); // Kerbe
        g.strokeStyle = '#f4f8ff'; g.lineWidth = 0.9; ln(g, 0, -22, 0, 2); g.restore(); };
      feather(-6, 2, -0.35, 0.62, false); feather(6, 2, 0.35, 0.62, false);
      feather(0, 0, 0, 1, true);
      rr(g, -3.6, 2, 7.2, 2.6, 1); g.lineWidth = 1; fs(g, '#c9a24a', OL);
      wrap(g, 0, 4.6, 3.6, 10, '#3a4a6a'); g.beginPath(); g.arc(0, 17, 2.4, 0, TAU); g.lineWidth = 0.9; fs(g, G(g, -2, 15, 2, 19, '#ffffff', '#9ad8ff', '#2a6a9a'), OL);
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(200,235,255,.55)'; g.lineWidth = 0.8; g.beginPath(); g.arc(9, -12, 5, -1.6, 1.2); g.stroke(); g.beginPath(); g.arc(-9, -6, 4, 1.8, 4.6); g.stroke(); g.restore();
    },
    steinkeule(g, m) {
      shaft(g, 28, -6, 4, '#8a5a2e', '#3a2410');
      g.strokeStyle = 'rgba(40,20,8,.5)'; g.lineWidth = 0.5; ln(g, 0.6, 24, 0.4, 0); ln(g, -0.8, 20, -0.8, 4);
      wrap(g, 0, 17, 5.6, 9, '#5a3a22'); g.beginPath(); g.arc(0, 28, 2.6, 0, TAU); g.lineWidth = 1; fs(g, '#8a7e70', OL);
      // Steinkopf: kantiger Fels, mit Seil und Eisenband gebunden
      g.beginPath(); g.moveTo(-13, -8); g.lineTo(-15, -17); g.lineTo(-9, -25); g.lineTo(2, -27); g.lineTo(12, -23); g.lineTo(15, -14); g.lineTo(12, -5); g.lineTo(2, -2); g.lineTo(-8, -3); g.closePath();
      g.lineWidth = 1.6; fs(g, G(g, -14, -27, 14, -2, '#e8dcc4', '#b4a48a', '#6a5a44'), OL);
      g.save(); g.clip();
      g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.moveTo(-9, -24); g.lineTo(2, -26); g.lineTo(-2, -20); g.lineTo(-11, -18); g.closePath(); g.fill();
      g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.moveTo(12, -22); g.lineTo(15, -14); g.lineTo(12, -5); g.lineTo(6, -10); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(60,40,20,.55)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-6, -26); g.lineTo(-3, -19); g.lineTo(-7, -13); g.moveTo(9, -24); g.lineTo(6, -17); g.lineTo(10, -10); g.stroke();
      g.fillStyle = 'rgba(80,110,60,.45)'; circ(g, -11, -10, 1.6); circ(g, -9, -7, 1.1); // Moos
      g.restore();
      g.fillStyle = G(g, 0, -16, 0, -11, wShade(m, 60), m, wShade(m, -80)); rr(g, -15, -15.6, 30, 4.6, 1); g.fill(); g.lineWidth = 1; g.strokeStyle = OL; g.stroke();
      for (const x of [-10, -3, 4, 11]) { g.fillStyle = '#e8e0c8'; circ(g, x, -13.3, 0.9); }
      g.strokeStyle = '#c8a86a'; g.lineWidth = 1.2; ln(g, -6, -4, -1, -11); ln(g, 6, -4, 1, -11); g.strokeStyle = OL; g.lineWidth = 0.4; ln(g, -6, -4, -1, -11);
      glow(g, '#ffb050', 0, -20, 12, 0.6); g.strokeStyle = '#ffd080'; g.lineWidth = 0.9; drawRune(g, 1, 0, -20.6, 0.5);
    },
    trugrad(g, m) {
      g.save(); g.rotate(time * 0.6);
      for (let k = 0; k < 10; k++) { const a = k * TAU / 10, big = k % 2 === 0; g.save(); g.rotate(a); g.beginPath(); g.moveTo(-3, -15); g.lineTo(0, big ? -25 : -21); g.lineTo(3, -15); g.closePath(); g.lineWidth = 1; fs(g, G(g, 0, -15, 0, -25, big ? wShade(m, -40) : '#7a3a8a', big ? '#ffffff' : '#ffb8f0'), OL); g.restore(); }
      g.beginPath(); g.arc(0, 0, 16, 0, TAU); g.arc(0, 0, 9.6, 0, TAU, true); g.lineWidth = 1.4; fs(g, G(g, -16, -16, 16, 16, '#ffd8f8', '#c04ab0', '#4a1048'), OL);
      g.strokeStyle = '#e8c060'; g.lineWidth = 0.8; g.beginPath(); g.arc(0, 0, 12.8, 0, TAU); g.stroke();
      g.fillStyle = 'rgba(255,230,255,.9)'; for (let k = 0; k < 5; k++) { g.save(); g.rotate(k * TAU / 5 + 0.3); g.translate(0, -12.8); star5(g, 1.4, 0.6); g.fill(); g.restore(); }
      g.restore();
      // Doppelmaske in der Mitte (dreht sich nicht)
      g.beginPath(); g.ellipse(0, 0, 7.4, 8.6, 0, 0, TAU); g.lineWidth = 1.2; fs(g, G(g, -6, -8, 6, 8, '#ffffff', '#e8d8f0', '#a890b8'), OL);
      g.save(); g.beginPath(); g.ellipse(0, 0, 7.4, 8.6, 0, 0, TAU); g.clip(); g.fillStyle = 'rgba(40,10,50,.14)'; g.fillRect(0, -9, 8, 18); g.restore();
      g.strokeStyle = '#e8c060'; g.lineWidth = 0.7; ln(g, 0, -8.4, 0, 8.4);
      g.fillStyle = '#2a1030'; g.beginPath(); g.moveTo(-5, -1.6); g.quadraticCurveTo(-3, -5, -1.2, -1.6); g.quadraticCurveTo(-3, -2.6, -5, -1.6); g.fill(); g.beginPath(); g.moveTo(1.2, -3); g.quadraticCurveTo(3, -0.2, 5, -3); g.quadraticCurveTo(3, -1.4, 1.2, -3); g.fill();
      g.strokeStyle = '#2a1030'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-4.6, 2.6); g.quadraticCurveTo(-2.4, 5.6, 0, 3.4); g.quadraticCurveTo(2.4, 1.8, 4.6, 4.6); g.stroke();
      glow(g, '#ff7ad8', 0, 0, 26, 0.45);
    },
    // ---------- Boss-Relikte ----------
    gridarvoelr(g) {
      // gedrehter Eisenstab mit Spiralrillen
      shaft(g, 29, -14, 3.6, '#7a7a86', '#2a2a32', -1.4, 1.4);
      g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 0.8; for (let y = 26; y > -12; y -= 4.2) { const x = -1.4 + (29 - y) / 43 * 2.8; ln(g, x - 2, y, x + 2, y - 2.4); }
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.7; ln(g, -2.2, 24, 0.4, -10);
      wrap(g, -0.6, 14, 5.4, 7, '#5a2a1e'); ring(g, -0.2, 6, 6, '#b8b8c4'); ring(g, 0.8, -6, 6, '#b8b8c4');
      // Kette mit Eisenringen
      g.strokeStyle = '#8a8a96'; g.lineWidth = 0.9; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(4 + k * 0.6, -4 + k * 3, 1.3, 1.8, 0.3, 0, TAU); g.stroke(); }
      g.beginPath(); g.moveTo(5.6, 8); g.lineTo(8, 11); g.lineTo(5.6, 14); g.lineTo(3.2, 11); g.closePath(); g.lineWidth = 0.8; fs(g, '#5a5a64', OL);
      // Dornenkrone mit Glutkristall
      g.save(); g.translate(1.6, -16);
      for (let k = -3; k <= 3; k++) { g.save(); g.rotate(k * 0.42); g.beginPath(); g.moveTo(-1.6, 0); g.quadraticCurveTo(-0.6, -8, k % 2 ? -1 : 1, -13 + Math.abs(k) * 1.4); g.quadraticCurveTo(0.8, -7, 1.6, 0); g.closePath(); g.lineWidth = 1; fs(g, G(g, 0, 0, 0, -13, '#3a3a42', '#c0c0cc'), OL); g.restore(); }
      glow(g, '#ff8a3a', 0, -6, 34, 0.9);
      g.beginPath(); g.moveTo(0, -12.6); g.lineTo(3.8, -6); g.lineTo(0, -0.6); g.lineTo(-3.8, -6); g.closePath(); g.lineWidth = 1.2; fs(g, G(g, -3, -12, 3, 0, '#fff4d0', '#ff9a3a', '#8a2a0a'), OL);
      g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.moveTo(-0.6, -10.6); g.lineTo(-2.4, -6.4); g.lineTo(-1, -6.4); g.closePath(); g.fill();
      g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 4; k++) { const ph = (time * 0.9 + k / 4) % 1; g.fillStyle = `rgba(255,${150 + k * 20},60,${1 - ph})`; circ(g, Math.sin(k * 2.3 + time) * 4, -10 - ph * 12, 0.8); } g.restore();
      g.restore();
    },
    thjazischwinge(g) {
      g.save(); g.translate(0, 4);
      // Schaft: geschnitzter Adlerkopf vorn
      rr(g, -2.8, -8, 5.6, 28, 1.6); g.lineWidth = 1.3; fs(g, G(g, -3, 0, 3, 0, '#a07a50', '#5a3e24'), OL);
      g.strokeStyle = 'rgba(40,20,8,.5)'; g.lineWidth = 0.5; ln(g, 0.6, -6, 0.6, 18); wrap(g, 0, 10, 6.4, 7, '#3a4a6a');
      // Flügel aus einzelnen Federn
      for (const s of [-1, 1]) {
        for (let k = 0; k < 6; k++) { const f = k / 5, x = s * (3 + f * 21), y = -5 - Math.sin(f * Math.PI) * 6 + f * 2, L = 9 - f * 2.4;
          g.save(); g.translate(x, y); g.rotate(s * (0.25 + f * 0.6)); g.beginPath(); g.moveTo(-1.8, 0); g.quadraticCurveTo(-2.2, L * 0.7, 0, L); g.quadraticCurveTo(2.2, L * 0.7, 1.8, 0); g.closePath(); g.lineWidth = 0.9;
          fs(g, G(g, 0, 0, 0, L, '#ffffff', k % 2 ? '#c8dcef' : '#a8c4dc'), OL); g.strokeStyle = 'rgba(80,110,150,.5)'; g.lineWidth = 0.4; ln(g, 0, 0.6, 0, L - 1); g.restore(); }
        g.beginPath(); g.moveTo(0, -6); g.quadraticCurveTo(s * 12, -15, s * 25, -6.6); g.quadraticCurveTo(s * 13, -6, s * 2, -1); g.closePath(); g.lineWidth = 1.2; fs(g, G(g, 0, -14, 0, -2, '#f4f0e6', '#a07a50'), OL);
        g.fillStyle = 'rgba(60,40,20,.3)'; for (let k = 1; k < 4; k++) ell(g, s * (3 + k * 5), -8 - Math.sin(k / 4 * Math.PI) * 3, 1.6, 0.8);
        g.fillStyle = '#ffcf3a'; circ(g, s * 25, -6.6, 1.5); }
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(210,240,255,.85)'; g.lineWidth = 0.8; ln(g, -25, -6.6, 0, 9); ln(g, 25, -6.6, 0, 9); g.restore();
      // Bolzen mit Eisspitze
      g.strokeStyle = OL; g.lineWidth = 2.6; ln(g, 0, -10, 0, 8); g.strokeStyle = '#8a6a48'; g.lineWidth = 1.4; ln(g, 0, -10, 0, 8);
      glow(g, '#bfe8ff', 0, -16, 16, 0.7); g.beginPath(); g.moveTo(0, -21); g.lineTo(-2.8, -11); g.lineTo(0, -12.4); g.lineTo(2.8, -11); g.closePath(); g.lineWidth = 1; fs(g, G(g, 0, -21, 0, -11, '#ffffff', '#9ad8ff'), OL);
      // Adlerkopf am Schaftende + Iðunns goldener Apfel
      g.save(); g.translate(0, 20); g.beginPath(); g.arc(0, 0, 3.4, 0, TAU); g.lineWidth = 1; fs(g, '#f4f0e6', OL); g.beginPath(); g.moveTo(2.4, -0.8); g.quadraticCurveTo(6, 0, 3.6, 2.6); g.lineTo(2.2, 1.4); g.closePath(); fs(g, '#ffcf3a', OL); g.fillStyle = '#2a6a9a'; circ(g, 1, -0.8, 0.7); g.restore();
      g.strokeStyle = '#c9a24a'; g.lineWidth = 0.6; ln(g, -2.6, 14, -6.6, 19); glow(g, '#ffd040', -7.4, 21.4, 10, 0.6);
      g.beginPath(); g.arc(-7.4, 21.6, 2.6, 0, TAU); g.lineWidth = 0.9; fs(g, G(g, -9, 19, -5, 24, '#fff4a0', '#ffc020', '#a06a0a'), OL); g.strokeStyle = '#4a3a10'; g.lineWidth = 0.6; ln(g, -7.4, 19, -7, 18); g.fillStyle = '#5aa04a'; ell(g, -6.2, 18.6, 1.2, 0.6);
      g.restore();
    },
    hrungnirstein(g) {
      // dreieckiges Steinherz (Wetzstein-Splitter), glühende Risse, schwebende Kiesel, Lederriemen an einer Ecke
      for (let k = 0; k < 4; k++) { const a = time * 1.4 + k * TAU / 4, r = 20 + Math.sin(time * 2 + k) * 1.5; g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r * 0.5 + 2); g.rotate(a); g.beginPath(); g.moveTo(-2, -1); g.lineTo(0, -2.4); g.lineTo(2.2, -0.6); g.lineTo(1, 1.8); g.lineTo(-1.8, 1.4); g.closePath(); g.lineWidth = 0.7; fs(g, '#a89880', OL); g.restore(); }
      g.save(); g.rotate(-0.12);
      const tri = () => { g.beginPath(); g.moveTo(0, 20); g.quadraticCurveTo(-4, 6, -19, -10); g.quadraticCurveTo(-14, -20, 0, -15); g.quadraticCurveTo(14, -20, 19, -10); g.quadraticCurveTo(4, 6, 0, 20); g.closePath(); };
      tri(); g.lineWidth = 1.8; fs(g, G(g, -16, -18, 16, 20, '#ece0c8', '#b4a488', '#6a5a44'), OL);
      g.save(); tri(); g.clip();
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(-17, -11); g.quadraticCurveTo(-12, -18, 0, -14); g.lineTo(-4, -9); g.lineTo(-14, -8); g.closePath(); g.fill();
      g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.moveTo(19, -10); g.quadraticCurveTo(4, 6, 0, 20); g.lineTo(6, 2); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(80,60,40,.5)'; g.lineWidth = 0.6; for (let k = 0; k < 5; k++) ln(g, -14 + k * 6, -12 + k, -10 + k * 6, -4 + k); // Wetzspuren
      glow(g, '#ffb050', 0, -2, 30, 0.7 + Math.sin(time * 3) * 0.2);
      g.strokeStyle = '#ffc060'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-10, -9); g.lineTo(-4, -4); g.lineTo(-6, 3); g.moveTo(-4, -4); g.lineTo(3, -6); g.lineTo(9, -10); g.moveTo(3, -6); g.lineTo(2, 4); g.lineTo(0, 12); g.stroke();
      g.strokeStyle = '#fff4d0'; g.lineWidth = 0.5; g.stroke();
      g.restore();
      // Hrungnirs Herzknoten-Rune in der Mitte
      g.save(); g.translate(0, -3); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#ffe0a0'; g.lineWidth = 1;
      for (let k = 0; k < 3; k++) { g.save(); g.rotate(k * TAU / 3); g.beginPath(); g.moveTo(0, -5); g.lineTo(4.3, 2.5); g.lineTo(-4.3, 2.5); g.closePath(); g.stroke(); g.restore(); } g.restore();
      g.restore();
      g.strokeStyle = OL; g.lineWidth = 3; g.beginPath(); g.moveTo(17, -9); g.quadraticCurveTo(24, -4, 21, 6); g.stroke(); g.strokeStyle = '#7a4a2a'; g.lineWidth = 1.8; g.stroke();
      ring(g, 18.4, -9, 4.6, '#c9a24a');
    },
    skrymirfaust(g) {
      shaft(g, 29, -4, 4, '#4a2a5a', '#1a0a24');
      wrap(g, 0, 14, 5.6, 10, '#2a1030'); g.strokeStyle = '#e8c060'; g.lineWidth = 0.6; ln(g, -2.8, 14, 2.8, 24);
      g.beginPath(); g.moveTo(0, 25.6); g.lineTo(2.6, 28.4); g.lineTo(0, 31.2); g.lineTo(-2.6, 28.4); g.closePath(); g.lineWidth = 0.9; fs(g, G(g, -2, 26, 2, 31, '#ffffff', '#ff7ad8', '#7a1a6a'), OL);
      // Sternenärmel
      g.beginPath(); g.moveTo(-8, -2); g.lineTo(8, -2); g.lineTo(7, -9); g.lineTo(-7, -9); g.closePath(); g.lineWidth = 1.2; fs(g, G(g, 0, -9, 0, -2, '#7a4a8c', '#2a1030'), OL);
      g.fillStyle = 'rgba(255,220,250,.85)'; for (const [x, y] of [[-4, -5], [3, -6.6], [5, -3.6]]) { g.save(); g.translate(x, y); star5(g, 1, 0.45); g.fill(); g.restore(); }
      g.strokeStyle = '#e8c060'; g.lineWidth = 1; ln(g, -8, -2.4, 8, -2.4);
      // gepanzerte Riesenfaust
      g.save(); g.translate(0, -18);
      g.beginPath(); g.moveTo(-10, 9); g.quadraticCurveTo(-13, 0, -11, -6); g.lineTo(11, -6); g.quadraticCurveTo(13, 0, 10, 9); g.closePath(); g.lineWidth = 1.5; fs(g, G(g, -12, -6, 12, 9, '#e8d0f4', '#9a6ab0', '#4a2a5a'), OL);
      for (let k = 0; k < 4; k++) { const x = -8.4 + k * 5.6; g.beginPath(); g.ellipse(x, -7, 2.9, 3.6, 0, 0, TAU); g.lineWidth = 1.1; fs(g, G(g, x - 3, -11, x + 3, -3, '#f4e8fa', '#b088c8', '#5a3a6a'), OL);
        g.beginPath(); g.ellipse(x, -8.6, 2.2, 1.2, 0, Math.PI, TAU); g.lineWidth = 0.9; fs(g, G(g, 0, -10, 0, -8, '#fff4c0', '#c9a24a'), OL); }
      g.beginPath(); g.moveTo(10, 2); g.quadraticCurveTo(15, 0, 13.6, -4.4); g.quadraticCurveTo(11, -5, 9.6, -2); g.closePath(); g.lineWidth = 1.1; fs(g, '#b088c8', OL); // Daumen
      g.strokeStyle = 'rgba(40,10,50,.4)'; g.lineWidth = 0.7; ln(g, -6, 2, 6, 2); ln(g, -5, 5, 5, 5);
      g.fillStyle = 'rgba(255,255,255,.35)'; ell(g, -6, -1, 3, 1.4);
      glow(g, '#ff7ad8', 0, 1, 12, 0.6); g.save(); g.translate(0, 1.6); g.rotate(Math.PI / 4); g.fillStyle = G(g, -2, -2, 2, 2, '#ffffff', '#ff7ad8', '#8a1a6a'); g.fillRect(-2, -2, 4, 4); g.lineWidth = 0.7; g.strokeStyle = OL; g.strokeRect(-2, -2, 4, 4); g.restore();
      g.restore();
      glow(g, '#ff7ad8', 0, -20, 34, 0.35 + Math.sin(time * 2.4) * 0.12);
    },
  };
  drawWeaponShape = function (g, type, metal, elemCol) {
    const f = ART[type]; if (!f) return _dws(g, type, metal, elemCol);
    const B = BW[type];
    if (B) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.55; g.drawImage(glowSpr(B.tint), -26, -26, 52, 52); g.restore(); }
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 1.3; f(g, metal || '#cfd6dc'); g.restore();
    if (B) { g.save(); g.translate(-11, 11); g.scale(0.28, 0.28); UI.crown(g); g.restore(); }
    else if (elemCol) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.35; g.drawImage(glowSpr(elemCol), -20, -20, 40, 40); g.restore(); }
  };
}
/* Relikt-Infos in der Waffenansicht */
{
  const _wd = renderWeaponDetail;
  renderWeaponDetail = function (uid) {
    _wd(uid);
    try {
      const it = save.inv.find(i => i.uid === uid), B = it && RZ_REL_BY[it.type]; if (!B) return;
      const box = document.createElement('div'); box.className = 'rzRelic'; box.style.setProperty('--rc', B.tint);
      box.innerHTML = `<div class="rzRelT">{crown} Boss-Relikt · ${CHAPTERS[B.ref - 1].boss}</div><div class="rzRelP">✦ ${B.power}</div><div class="rzRelS">„${B.saga}“</div>`;
      const wd = $('pageBody').querySelector('.statgrid'); if (wd) wd.after(box); else $('pageBody').appendChild(box);
    } catch (e) { }
  };
}

/* ---------------- Rüstungssets der Riesenreiche ---------------- */
const RZ_OUTFITS = [
  { id: 'eisenwald', rar: 4, bossOut: 17, name: 'Eisenwald-Pirscher', cost: 0, atk: 0.24, crit: 0.08, move: 0.06, bonusTxt: '+24 % Angriff, +8 % Krit, +6 % Laufen', helmet: 'wolfhood', helm: '#5a544c', body: '#4a3a2a', body2: '#22180e',
    trim: '#7a5a3a', beard: '#8a5a3a', beard2: '#5a3a1e', beardStyle: 'braided', ring: '#ff9a4a', skin: '#e8b088', boots: '#2a2018', cuff: '#6a645c', cape: '#4a4440', capeTrim: '#ff9a4a', pauldron: '#5a5a64', detail: 'shadow', glow: '#ff9a4a' },
  { id: 'sturmadler', rar: 4, bossOut: 18, name: 'Sturmadler-Federkleid', cost: 0, aspd: 0.16, move: 0.1, hp: 0.15, bonusTxt: '+16 % Tempo, +10 % Laufen, +15 % Leben', helmet: 'eaglehelm', helm: '#f4f0e6', body: '#7a5a3a', body2: '#3a2614',
    trim: '#ffcf3a', beard: '#f4f0e6', beard2: '#c8c0b0', beardStyle: 'long', ring: '#ffcf3a', skin: '#f0c39a', boots: '#3a2614', cuff: '#f4f0e6', pauldron: '#8a6a48', detail: 'rune', glow: '#dff0ff' },
  { id: 'steinherz', rar: 4, bossOut: 19, name: 'Steinherz-Wächter', cost: 0, hp: 0.45, atk: 0.15, bonusTxt: '+45 % Leben, +15 % Angriff', helmet: 'stonehelm', helm: '#8a7e70', body: '#7a6e60', body2: '#3a3028',
    trim: '#4a4038', beard: '#c8b8a0', beard2: '#8a7a64', beardStyle: 'full', ring: '#ffb050', skin: '#e0b090', boots: '#3a3028', cuff: '#8a7e70', pauldron: '#9a8e7e', detail: 'magma', glow: '#ffb050' },
  { id: 'utgard', rar: 4, bossOut: 20, name: 'Gaukler von Utgard', cost: 0, atk: 0.22, aspd: 0.1, crit: 0.1, gold: 0.2, bonusTxt: '+22 % Angriff, +10 % Tempo, +10 % Krit, +20 % Gold', helmet: 'trugkrone', helm: '#4a2a5a', body: '#4a2a5a', body2: '#1a0a20',
    trim: '#ff7ad8', beard: '#e8d8f0', beard2: '#a890c0', beardStyle: 'forked', ring: '#ff7ad8', skin: '#ecc8b0', boots: '#1a0a20', cuff: '#ff7ad8', cape: '#2a1030', capeTrim: '#ffb0f0', detail: 'crystal', glow: '#ff7ad8' },
];
for (const o of RZ_OUTFITS) { OUTFITS.push(o); OUTFIT[o.id] = o; }
{
  const lin = (g, y0, y1, a, b) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; };
  const fxOn = () => !(GFX && GFX.particles === 0);
  const HELM = {
    wolfhood(g, o, t) { // Wolfskopf-Kapuze mit Bernsteinaugen und Eisennieten
      g.beginPath(); g.moveTo(-13, -6); g.quadraticCurveTo(-15, -26, 0, -29); g.quadraticCurveTo(15, -26, 13, -6); g.quadraticCurveTo(0, -14, -13, -6); g.closePath(); fs(g, lin(g, -29, -6, '#7a746c', '#3a3630'), OL);
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 5, -26); g.lineTo(s * 10, -36); g.lineTo(s * 12, -24); g.closePath(); fs(g, '#5a544c', OL); g.fillStyle = '#c89a8a'; g.beginPath(); g.moveTo(s * 7, -26); g.lineTo(s * 10, -32); g.lineTo(s * 10.5, -25); g.fill(); }
      g.beginPath(); g.moveTo(-6, -24); g.quadraticCurveTo(0, -20, 6, -24); g.lineTo(9, -15); g.quadraticCurveTo(0, -11, -9, -15); g.closePath(); fs(g, '#6a645c', OL);
      g.beginPath(); g.moveTo(-4, -15); g.lineTo(0, -11); g.lineTo(4, -15); g.closePath(); fs(g, '#2a2420', OL);
      g.fillStyle = '#f4ecd8'; for (const x of [-6, -3, 3, 6]) { g.beginPath(); g.moveTo(x - 1, -14); g.lineTo(x, -11); g.lineTo(x + 1, -14); g.fill(); }
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,170,60,${0.7 + Math.sin(t * 4) * 0.3})`; ell(g, -4, -21, 1.8, 1.2); ell(g, 4, -21, 1.8, 1.2); g.restore();
      g.fillStyle = '#9a9aa4'; for (const x of [-11, -7.5, 7.5, 11]) circ(g, x, -9 - Math.abs(x) * 0.2, 0.9);
    },
    eaglehelm(g, o, t) { // Adlerhelm mit Schnabelvisier und Federkamm
      const sw = Math.sin(t * 3) * 1.5;
      for (let i = 0; i < 5; i++) { g.save(); g.translate(-2 - i * 2, -26 + i * 1.5); g.rotate(-0.9 - i * 0.18 + sw * 0.04); g.beginPath(); g.ellipse(0, -7, 2.4, 8, 0, 0, TAU); fs(g, i % 2 ? '#8a6a48' : '#f4f0e6', OL); g.restore(); }
      g.beginPath(); g.arc(0, -14, 11, Math.PI, 0); g.closePath(); fs(g, lin(g, -25, -13, '#ffffff', '#c8c0b0'), OL);
      g.fillStyle = 'rgba(255,255,255,.6)'; ell(g, -4, -21, 3.5, 1.6);
      rr(g, -11.5, -16, 23, 3.2, 1); fs(g, '#ffcf3a', OL);
      g.beginPath(); g.moveTo(4, -16); g.quadraticCurveTo(13, -16, 14, -9); g.quadraticCurveTo(10, -12, 5, -12); g.closePath(); fs(g, '#ffcf3a', OL);
      g.fillStyle = '#2a1a0a'; g.beginPath(); g.moveTo(-6, -19); g.lineTo(-1, -17); g.lineTo(-6, -16.5); g.fill(); g.beginPath(); g.moveTo(6, -19); g.lineTo(1, -17); g.lineTo(6, -16.5); g.fill();
    },
    stonehelm(g, o, t) { // Steinhelm mit Dreizacken und glühendem Herzstein
      g.beginPath(); g.moveTo(-12, -11); g.lineTo(-11, -24); g.lineTo(11, -24); g.lineTo(12, -11); g.closePath(); fs(g, lin(g, -24, -11, '#a89a88', '#6a5e50'), OL);
      for (const [x, h] of [[-8, 7], [0, 11], [8, 7]]) { g.beginPath(); g.moveTo(x - 3.5, -23.5); g.lineTo(x, -23.5 - h); g.lineTo(x + 3.5, -23.5); g.closePath(); fs(g, '#8a7e70', OL); }
      g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 0.9; ln(g, -9, -19, -3, -18); ln(g, 4, -22, 8, -16); g.lineWidth = 1.3;
      rr(g, -12.5, -14, 25, 3.6, 1); fs(g, '#4a4038', OL);
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 + Math.sin(t * 4) * 0.3; g.drawImage(glowSpr('#ffb050'), -8, -27, 16, 16); g.restore();
      g.fillStyle = '#ffc060'; rzHeart(g, 0, -19, 3.4); g.fill(); g.lineWidth = 0.8; g.strokeStyle = OL; g.stroke();
    },
    trugkrone(g, o, t) { // Krone aus sich windenden Hörnern + halbe Maske
      for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const w = Math.sin(t * 2.4 + k + s) * 1.6; g.beginPath(); g.moveTo(s * (3 + k * 4), -22); g.quadraticCurveTo(s * (8 + k * 6) + w, -30 - k * 2, s * (5 + k * 7) + w, -37 - k * 3); g.quadraticCurveTo(s * (5 + k * 5), -29, s * (1 + k * 4), -22); g.closePath(); fs(g, k ? '#ffb0f0' : '#8a4a9a', OL); }
      g.beginPath(); g.arc(0, -14, 11, Math.PI, 0); g.closePath(); fs(g, lin(g, -25, -13, '#6a3a7a', '#2a1030'), OL);
      rr(g, -11.5, -16, 23, 3.2, 1); fs(g, '#ff7ad8', OL);
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,122,216,${0.6 + Math.sin(t * 5) * 0.4})`; circ(g, 0, -20, 1.8); g.restore();
      g.beginPath(); g.moveTo(1, -12.5); g.lineTo(11, -12.5); g.quadraticCurveTo(12, -6, 8, -5); g.quadraticCurveTo(4, -6, 1, -8); g.closePath(); fs(g, '#f4ecf8', OL); g.fillStyle = '#1a0820'; ell(g, 6, -10, 1.6, 1.2);
    },
  };
  const _helm = drawHelmet;
  drawHelmet = function (g, o, t) { const f = HELM[o.helmet]; if (!f) return _helm(g, o, t); g.save(); g.lineWidth = 1.3; g.lineJoin = 'round'; g.lineCap = 'round'; f(g, o, t); g.restore(); };
  const LAY = {
    eisenwald: { back(g, o, t) { if (!fxOn()) return; for (let i = 0; i < 4; i++) { const k = (t * 0.45 + i / 4) % 1; g.save(); g.globalAlpha = Math.sin(k * Math.PI) * 0.8; g.translate(-16 + i * 10 + Math.sin(t + i) * 2, 8 - k * 40); g.rotate(t * 2 + i); g.fillStyle = '#c86a2a'; g.beginPath(); g.ellipse(0, 0, 2.2, 1.2, 0, 0, TAU); g.fill(); g.restore(); } } },
    sturmadler: { back(g, o, t) { // zwei Schwingen auf dem Rücken
      const f = Math.sin(t * 3) * 0.12;
      for (const s of [1, -1]) { g.save(); g.translate(-4, -4); g.scale(s === 1 ? 1 : 0.8, 1); g.rotate(-0.5 - f * s);
        g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-14, -16, -26, -10); for (let k = 0; k < 4; k++) g.lineTo(-24 + k * 5, -5 + k * 2.6); g.lineTo(0, 6); g.closePath(); fs(g, lin(g, -16, 6, '#f4f0e6', '#7a5a3a'), OL);
        g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 0.8; for (let k = 1; k < 4; k++) ln(g, -3, 1, -24 + k * 5, -5 + k * 2.6); g.restore(); }
    }, front(g, o, t) { if (!fxOn()) return; for (let i = 0; i < 2; i++) { const k = (t * 0.35 + i / 2) % 1; g.save(); g.globalAlpha = Math.sin(k * Math.PI); g.translate(-14 + i * 24, -24 + k * 40); g.rotate(Math.sin(t * 3 + i) * 0.8); g.beginPath(); g.ellipse(0, 0, 1.4, 4, 0, 0, TAU); g.lineWidth = 0.7; fs(g, '#f4f0e6', OL); g.restore(); } } },
    steinherz: { back(g, o, t) { for (let i = 0; i < 3; i++) { const a = t * 1.2 + i * TAU / 3, s = Math.sin(a); if (s > 0) continue; g.save(); g.translate(Math.cos(a) * 19, -2 + s * 6); g.rotate(a); rr(g, -3, -2.5, 6, 5, 1); g.lineWidth = 0.9; fs(g, '#8a7e70', OL); g.restore(); } },
      front(g, o, t) { for (let i = 0; i < 3; i++) { const a = t * 1.2 + i * TAU / 3, s = Math.sin(a); if (s <= 0) continue; g.save(); g.translate(Math.cos(a) * 19, -2 + s * 6); g.rotate(a); rr(g, -3, -2.5, 6, 5, 1); g.lineWidth = 0.9; fs(g, '#9a8e7e', OL); g.restore(); }
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55 + Math.sin(t * 4) * 0.3; g.drawImage(glowSpr('#ffb050'), -7, -4, 14, 14); g.restore(); g.fillStyle = '#ffc060'; rzHeart(g, 0, 3, 3.2); g.fill(); } },
    utgard: {},
  };
  const _dd = drawDwarf;
  drawDwarf = function (g, x, y, face, sc, o, st) {
    const L = o && LAY[o.id];
    if (!L) return _dd(g, x, y, face, sc, o, st);
    const s = st || {}, t = s.t || 0, mv = !!s.moving, bob = mv ? -Math.abs(Math.sin(t * 14)) * 1.3 : Math.sin(t * 2.5) * 0.5;
    const layer = f => { if (!f) return; g.save(); g.translate(x, y); g.scale(face * sc, sc); g.translate(0, bob); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 1.3; try { f(g, o, t); } catch (e) { } g.restore(); };
    if (o.id === 'utgard' && fxOn()) { // Trugbilder neben dem Zwerg
      const off = (5 + Math.sin(t * 2) * 2) * sc; g.save(); g.globalAlpha *= 0.22; _dd(g, x - off, y, face, sc, o, s); _dd(g, x + off, y, face, sc, o, s); g.restore();
    }
    layer(L.back); _dd(g, x, y, face, sc, o, s); layer(L.front);
  };
}
/* Sets erbeuten: Endboss eines Riesenreichs besiegen (selten, Glück hilft; spätestens beim 3. Sieg) */
{
  const _ke = killEnemy;
  killEnemy = function (e) {
    const r = _ke.apply(this, arguments);
    try {
      if (run && !run.endless && !run.daily && e.type === 'lord' && !e._rzO) {
        e._rzO = 1; const o = RZ_OUTFITS.find(q => q.bossOut === run.ch);
        if (o && !save.outfits.includes(o.id)) {
          save.rzKills = save.rzKills || {}; const n = save.rzKills[o.id] = (save.rzKills[o.id] || 0) + 1;
          if (n >= 3 || Math.random() < 0.3) {
            save.outfits.push(o.id); ST().outfitsFound = (ST().outfitsFound || 0) + 1; persist();
            toast(`{helmet} RÜSTUNGSSET: ${o.name}!`, o.glow); sfx('loot');
            effects.push({ type: 'ring', x: e.x, y: e.y, r: 170, life: 1, max: 1, col: hexRgb(o.glow) });
            if (typeof celebrate === 'function') setTimeout(() => celebrate({ kind: 'outfit', id: o.id, rar: 4 }), 400);
          } else { toast(`{helmet} ${o.name} ist diesmal nicht gefallen (${n}/3)`, '#c8b8a0'); persist(); }
        }
      }
    } catch (err) { console.error(err); }
    return r;
  };
}
{
  const _rw = renderWardrobe;
  renderWardrobe = function () {
    _rw();
    try {
      $('pageBody').querySelectorAll('.ocard').forEach(c => {
        const cv = c.querySelector('canvas[data-o]'), o = cv && OUTFIT[cv.dataset.o]; if (!o || !o.bossOut || save.outfits.includes(o.id)) return;
        const b = c.querySelector('[data-buyo]'); if (!b) return;
        const n = (save.rzKills || {})[o.id] || 0, sp = document.createElement('span'); sp.className = 'small dq';
        sp.innerHTML = `{skull} Beute von ${CHAPTERS[o.bossOut - 1].boss} (${n}/3)`; b.replaceWith(sp);
      });
    } catch (e) { }
  };
}

/* ---------------- Kulissen ---------------- */
SCENES[17] = { // Eisenwald
  bg(g, r) {
    kGrad(g, 0, H, ['#1a0c06', '#3a1a0a', '#2a1408', '#0a0604']);
    kGlow(g, W / 2, 200, 260, '255,120,40', 0.25);
    g.fillStyle = 'rgba(255,170,90,.7)'; circ(g, 400, 150, 34); kGlow(g, 400, 150, 90, '255,150,70', 0.4);
    for (const [x, h, c] of [[40, 520, '#120806'], [130, 440, '#1a0e0a'], [250, 480, '#160a08'], [360, 420, '#1a0e0a'], [470, 540, '#120806'], [520, 380, '#1a0e0a']]) { g.save(); kTree(g, x, 470, h, c, (r() - 0.5) * 0.2); g.restore(); }
    kRidge(g, r, 450, 30, 24, '#0e0806');
    kFloor(g, 460, '#2a1a10', '#080402', 'rgba(255,150,80,.05)');
    g.fillStyle = '#c86a2a'; for (let i = 0; i < 70; i++) { g.globalAlpha = 0.3 + r() * 0.5; g.beginPath(); g.ellipse(r() * W, 470 + r() * 120, 2 + r() * 2, 1 + r(), r() * 3, 0, TAU); g.fill(); } g.globalAlpha = 1;
    kVignette(g, 0.6);
  },
  fx(g, t) {
    kParts(g, t, 40, 27, 'fall', '#d0702a', 2, 30, [0, 0, W, 560]);
    kAdd(g, () => { for (let i = 0; i < 5; i++) { const x = 60 + kHash(i, 27) * 420, y = 330 + kHash(i, 28) * 110, bl = Math.sin(t * 0.7 + i * 2.1) > -0.6 && ((t * 0.9 + i) % 5) > 0.25; if (!bl) continue;
      g.fillStyle = 'rgba(255,170,60,.85)'; circ(g, x, y, 2.2); circ(g, x + 9, y, 2.2); kGlow(g, x + 4, y, 14, '255,150,40', 0.35); } });
  },
};
SCENES[18] = { // Þrymheim
  bg(g, r) {
    kGrad(g, 0, H, ['#3a4a6a', '#8aa4c8', '#c8dcf0', '#4a5a70']);
    kGlow(g, 140, 120, 220, '255,255,255', 0.4);
    kPeaks(g, r, 420, 6, 160, 300, '#6a7a94', '#f4f8ff'); kPeaks(g, r, 470, 7, 90, 180, '#4a5a74', '#e8f0ff');
    g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 6; i++) { const x = r() * W, y = 200 + r() * 160; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + k * 22, y + Math.sin(k) * 6, 30, 12, 0, 0, TAU); g.fill(); } }
    kFloor(g, 470, '#dfe8f2', '#6a7a90', 'rgba(255,255,255,.2)');
    kVignette(g, 0.35);
  },
  fx(g, t) {
    // kreisender Adler
    const a = t * 0.35, x = W / 2 + Math.cos(a) * 170, y = 150 + Math.sin(a) * 50, fl = Math.sin(t * 4) * 6;
    g.save(); g.translate(x, y); g.scale(Math.sin(a) > 0 ? -1 : 1, 1); g.fillStyle = 'rgba(40,30,30,.75)';
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-18, -8 - fl, -36, -2 - fl * 1.6); g.lineTo(-20, 3); g.lineTo(0, 5); g.lineTo(20, 3); g.lineTo(36, -2 - fl * 1.6); g.quadraticCurveTo(18, -8 - fl, 0, 0); g.fill(); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { const yy = 120 + kHash(i, 18) * 360, xx = ((t * (160 + i * 30) + kHash(i, 19) * W) % (W + 200)) - 100; g.beginPath(); g.moveTo(xx, yy); g.quadraticCurveTo(xx + 30, yy - 6, xx + 70, yy); g.stroke(); }
    kParts(g, t, 50, 18, 'fall', '#ffffff', 1.8, 40, [0, 0, W, 560]);
  },
};
SCENES[19] = { // Steinfeld
  bg(g, r) {
    kGrad(g, 0, H, ['#2a1e16', '#6a4a30', '#a07a50', '#2a1e14']);
    kGlow(g, W / 2, 260, 300, '255,190,110', 0.25);
    kPeaks(g, r, 400, 5, 120, 240, '#4a3a2c', null);
    // riesiges Steinherz im Berg
    g.save(); g.translate(W / 2, 250); g.fillStyle = '#2a1e16'; rzHeart(g, 0, 0, 70); g.fill(); g.restore();
    for (const [x, h] of [[70, 200], [150, 140], [400, 170], [480, 230], [260, 110]]) { g.fillStyle = '#5a4a3a'; g.beginPath(); g.moveTo(x - 14, 470); g.lineTo(x - 10, 470 - h); g.lineTo(x, 470 - h - 14); g.lineTo(x + 10, 470 - h); g.lineTo(x + 14, 470); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x - 9, 470 - h, 4, h); }
    kFloor(g, 470, '#6a5240', '#1a120c', 'rgba(255,220,160,.06)');
    g.fillStyle = '#4a3a2c'; for (let i = 0; i < 50; i++) { g.globalAlpha = 0.5 + r() * 0.5; const x = r() * W, y = 480 + r() * 120, s = 2 + r() * 5; g.fillRect(x, y, s, s * 0.7); } g.globalAlpha = 1;
    kVignette(g, 0.5);
  },
  fx(g, t) {
    kAdd(g, () => { g.save(); g.translate(W / 2, 250); const pul = 0.5 + Math.sin(t * 2) * 0.3; kGlow(g, 0, 0, 120, '255,170,70', 0.35 * pul); g.fillStyle = `rgba(255,190,90,${0.6 * pul})`; rzHeart(g, 0, 0, 40); g.fill(); g.fillStyle = `rgba(255,240,200,${0.7 * pul})`; rzHeart(g, 0, 0, 16); g.fill(); g.restore(); });
    kParts(g, t, 40, 19, 'rise', '#c8a880', 1.6, 20, [0, 300, W, 600]);
  },
};
SCENES[20] = { // Utgard
  bg(g, r) {
    kGrad(g, 0, H, ['#0e0414', '#2a0e30', '#4a1e4a', '#0a040c']);
    kStars(g, r, 120, 300, '#ffd8f4');
    // gigantische Mauern, deren Spitze man nicht sieht
    for (const [x, w] of [[30, 90], [W - 30, 90], [150, 70], [W - 150, 70]]) { const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); gr.addColorStop(0, '#1a0a1e'); gr.addColorStop(0.4, '#3a2040'); gr.addColorStop(1, '#14061a'); g.fillStyle = gr; g.fillRect(x - w / 2, -10, w, 490);
      g.fillStyle = 'rgba(0,0,0,.3)'; for (let y = 20; y < 470; y += 34) g.fillRect(x - w / 2, y, w, 2); }
    g.fillStyle = '#1a0a1e'; g.beginPath(); g.moveTo(190, 480); g.lineTo(190, 260); g.quadraticCurveTo(W / 2, 170, 350, 260); g.lineTo(350, 480); g.fill();
    g.fillStyle = 'rgba(255,122,216,.25)'; g.beginPath(); g.moveTo(205, 480); g.lineTo(205, 270); g.quadraticCurveTo(W / 2, 195, 335, 270); g.lineTo(335, 480); g.fill();
    kFloor(g, 470, '#3a2040', '#08020a', 'rgba(255,122,216,.07)');
    kVignette(g, 0.6);
  },
  fx(g, t) {
    for (const x of [205, 335]) { const f = 1 + Math.sin(t * 13 + x) * 0.15; g.fillStyle = '#ff7ad8'; ell(g, x, 330, 5 * f, 10 * f); g.fillStyle = '#fff0fa'; ell(g, x, 333, 2.4, 5); kAdd(g, () => kGlow(g, x, 330, 50, '255,122,216', 0.4)); }
    kAdd(g, () => { for (let i = 0; i < 3; i++) { const al = 0.08 + 0.06 * Math.sin(t * 0.8 + i * 2); g.fillStyle = `rgba(255,150,230,${al})`; const x = W / 2 + Math.sin(t * 0.3 + i * 2) * 80; g.beginPath(); g.ellipse(x, 380, 30, 80, 0, 0, TAU); g.fill(); } });
    kParts(g, t, 60, 20, 'twinkle', '#ffd8f4', 2.4, 1, [0, 0, W, 470]);
  },
};
