/* =====================================================================
   Tiefenzwerg v1.7 – Extras: neue Gegner, Truhenschnapper, Endlos-Modus,
   Statistik, Spielstand-Export, Truhen-Überarbeitung
   ===================================================================== */

/* ---------------- Neue Icons ---------------- */
UI.tree = g => {
  g.lineCap = 'round';
  for (const [lw, c] of [[6, OL], [3.2, '#8a5a32']]) { g.strokeStyle = c; g.lineWidth = lw; ln(g, 0, 15, 0, -2); ln(g, 0, 4, -8, -6); ln(g, 0, 2, 8, -7); ln(g, 0, 15, -7, 16); ln(g, 0, 15, 7, 16); }
  for (const [x, y, r] of [[0, -9, 9], [-9, -5, 6.5], [9, -5, 6.5]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.lineWidth = 2; fs(g, '#4ab84a', OL); }
  g.fillStyle = '#9be070'; circ(g, -3, -12, 3); circ(g, 7, -7, 2);
};
UI.chart = g => {
  rr(g, -15, -15, 30, 30, 4); g.lineWidth = 2.2; fs(g, '#2a2030', OL);
  [['#e8453c', 6], ['#ffcf3a', 14], ['#5fb0ff', 10], ['#9be070', 20]].forEach(([c, h], i) => { rr(g, -11 + i * 6, 11 - h, 4.5, h, 1); g.lineWidth = 1; fs(g, c, OL); });
};
UI.disk = g => {
  rr(g, -14, -14, 28, 28, 3); g.lineWidth = 2.4; fs(g, '#4a6ab0', OL);
  rr(g, -8, -14, 16, 10, 1); g.lineWidth = 1.5; fs(g, '#d8dee8', OL); g.fillStyle = '#4a6ab0'; g.fillRect(2, -12, 3, 6);
  rr(g, -10, 2, 20, 12, 1); fs(g, '#f4efe0', OL);
  g.strokeStyle = '#b0a890'; g.lineWidth = 1; ln(g, -7, 6, 7, 6); ln(g, -7, 10, 7, 10);
};
UI.clock = g => {
  g.beginPath(); g.arc(0, 0, 15, 0, TAU); g.lineWidth = 2.4; fs(g, '#f4efe0', OL);
  g.strokeStyle = OL; g.lineCap = 'round'; g.lineWidth = 2.6; ln(g, 0, 0, 0, -9); g.lineWidth = 2; ln(g, 0, 0, 7, 3);
  g.fillStyle = '#e8453c'; circ(g, 0, 0, 2);
};
UI.luck = g => {
  g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, r = i % 2 ? 5 : 16; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  g.closePath(); g.lineWidth = 2.2; fs(g, lgrad(g, '#fff8c0', '#ffb02a'), OL);
};
UI.quest = g => {
  rr(g, -12, -15, 24, 30, 3); g.lineWidth = 2.4; fs(g, '#efe0b8', OL);
  rr(g, -6, -18, 12, 6, 2); g.lineWidth = 1.8; fs(g, '#8a6a4a', OL);
  for (let i = 0; i < 3; i++) {
    const y = -6 + i * 8; g.strokeStyle = '#3a8a2a'; g.lineWidth = 2.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-8, y); g.lineTo(-5.5, y + 2.5); g.lineTo(-1.5, y - 2.5); g.stroke();
    g.strokeStyle = '#8a7a5a'; g.lineWidth = 1.6; ln(g, 2, y, 8, y);
  }
};

/* ---------------- Statistik ---------------- */
const STAT_DEF = { runs: 0, wins: 0, deaths: 0, kills: 0, killsBy: {}, bosses: 0, elites: 0, treasure: 0, mimics: 0,
  goldEarned: 0, gemsEarned: 0, chests: 0, chestsBy: [0, 0, 0, 0, 0, 0], weapons: [0, 0, 0, 0, 0], time: 0, bestHit: 0,
  bestEndless: 0, endlessRuns: 0, rooms: 0, bestKills: 0, dmgTaken: 0, quests: 0, outfitsFound: 0 };
function ST() {
  if (!save.stats || typeof save.stats !== 'object') save.stats = {};
  const s = save.stats;
  for (const [k, v] of Object.entries(STAT_DEF)) {
    if (Array.isArray(v)) { if (!Array.isArray(s[k])) s[k] = v.slice(); while (s[k].length < v.length) s[k].push(0); }
    else if (typeof v === 'object') { if (!s[k] || typeof s[k] !== 'object') s[k] = {}; }
    else if (typeof s[k] !== 'number' || !isFinite(s[k])) s[k] = v;
  }
  return s;
}
ST();

const _x_killEnemy = killEnemy;
killEnemy = function (e) {
  const s = ST(); s.kills++; s.killsBy[e.type] = (s.killsBy[e.type] || 0) + 1;
  if (e.boss) s.bosses++; if (e.elite) s.elites++; if (e.type === 'treasure') s.treasure++;
  if (e.type === 'mimic') { s.mimics++; mimicLoot(e); }
  questEvent('kill', 1, e);
  _x_killEnemy(e);
};
const _x_damageEnemy = damageEnemy;
damageEnemy = function (e, d, crit, silent) {
  const h = e.hp; _x_damageEnemy(e, d, crit, silent);
  if (!cheats().onehit) { const dealt = h - e.hp; if (dealt > save.stats.bestHit) save.stats.bestHit = Math.round(dealt); }
};
const _x_hurtPlayer = hurtPlayer;
hurtPlayer = function (d) { const h = p ? p.hp : 0; _x_hurtPlayer(d); if (p) save.stats.dmgTaken += Math.max(0, Math.round(h - Math.max(0, p.hp))); };
const _x_updateEnemies = updateEnemies;
updateEnemies = function (dt) { save.stats.time += dt; _x_updateEnemies(dt); };
const _x_addToInv = addToInv;
addToInv = function (item) { const s = ST(); s.weapons[item.rar] = (s.weapons[item.rar] || 0) + 1; _x_addToInv(item); };
const _x_applyLoot = applyLoot;
applyLoot = function (list) { const s = ST(); for (const l of list) { if (l.k === 'gold') s.goldEarned += l.n; if (l.k === 'gems') s.gemsEarned += l.n; } _x_applyLoot(list); };
function statsEndRun(win) {
  const s = ST(), r = lastReward;
  s.runs++; if (win && !run.endless) s.wins++; else s.deaths++;
  s.goldEarned += r.gold; s.gemsEarned += r.gems; s.rooms += run.room;
  s.bestKills = Math.max(s.bestKills, run.kills);
  if (run.endless) { s.endlessRuns++; s.bestEndless = Math.max(s.bestEndless, run.room); }
  questEvent('rooms', run.room);
  if (win && !run.endless) questEvent('win', 1);
  questEvent('gold', r.gold);
  if (run.endless) questEvent('endless', run.room);
}
function fmtTime(sec) { sec = Math.floor(sec); const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60; return h ? `${h} h ${m} min` : `${m} min ${sec % 60} s`; }
function openStats() {
  const s = ST();
  const row = (ic, label, val) => `<div class="row"><span class="grow">${ic} ${label}</span><b>${val}</b></div>`;
  const cleared = Object.keys(save.cleared).filter(k => save.cleared[k]).length;
  const best = Object.entries(s.killsBy).sort((a, b) => b[1] - a[1]);
  const max = best.length ? best[0][1] : 1;
  const nameOf = t => t === 'king' || t === 'lord' ? 'Kapitel-Endbosse' : (EN[t] ? EN[t].name : t);
  const rarRow = RARITY.map((R_, i) => `<span class="statPill" style="color:${R_.col};border-color:${R_.col}">${R_.name}<b>${s.weapons[i] || 0}</b></span>`).join('');
  const chestNames = ['Holz', 'Eisen', 'Gold', 'Runen', 'Kapitel', 'Tages'];
  const html = `
    <div class="sec">{star} Allgemein</div>
    ${row('{clock}', 'Spielzeit (im Kampf)', fmtTime(s.time))}
    ${row('{play}', 'Läufe gestartet', fmt(s.runs))}
    ${row('{trophy}', 'Kapitel-Siege', fmt(s.wins))}
    ${row('{skull}', 'Niederlagen', fmt(s.deaths))}
    ${row('{map}', 'Kapitel geschafft', `${cleared} / ${CHAPTERS.length}`)}
    ${row('{door}', 'Räume durchquert', fmt(s.rooms))}
    ${row('{tree}', 'Rekord Yggdrasils Tiefe', s.bestEndless ? 'Tiefe ' + s.bestEndless : '–')}
    ${row('{up}', 'Minenstufe', save.mineLv)}
    ${row('{quest}', 'Tagesaufgaben erledigt', fmt(s.quests))}
    <div class="sec">{sword} Kampf</div>
    ${row('{skull}', 'Besiegte Gegner', fmt(s.kills))}
    ${row('{crown}', 'Bosse besiegt', fmt(s.bosses))}
    ${row('{crown}', 'Elite-Gegner besiegt', fmt(s.elites))}
    ${row('{sack}', 'Schatzkobolde erwischt', fmt(s.treasure))}
    ${row('{chest}', 'Truhenschnapper besiegt', fmt(s.mimics))}
    ${row('{crit}', 'Höchster Einzeltreffer', fmt(s.bestHit))}
    ${row('{trophy}', 'Meiste Kills in einem Lauf', fmt(s.bestKills))}
    ${row('{heart}', 'Erlittener Schaden', fmt(s.dmgTaken))}
    <div class="sec">{gold} Beute</div>
    ${row('{gold}', 'Gold verdient', fmt(s.goldEarned))}
    ${row('{gem}', 'Juwelen verdient', fmt(s.gemsEarned))}
    ${row('{chest}', 'Truhen geöffnet', fmt(s.chests))}
    <div class="statPills">${s.chestsBy.map((n, i) => `<span class="statPill">${chestNames[i]}<b>${n}</b></span>`).join('')}</div>
    ${row('{blade}', 'Waffen gefunden', fmt(s.weapons.reduce((a, b) => a + b, 0)))}
    <div class="statPills">${rarRow}</div>
    <div class="sec">{skull} Bestiarium – Kills nach Gegnerart</div>
    ${best.length ? best.map(([t, n]) => `<div class="bar"><span>${nameOf(t)}</span><i style="width:${Math.max(4, n / max * 100)}%"></i><b>${fmt(n)}</b></div>`).join('') : '<div class="hint center">Noch keine Gegner besiegt.</div>'}`;
  showPanel('{chart} Statistik', html, [{ label: '{check} Schließen', cls: 'green', fn: () => { hidePanel(); } }]);
}

/* ---------------- Spielstand Export / Import ---------------- */
function saveCode() { return 'TZ1:' + btoa(unescape(encodeURIComponent(JSON.stringify(save)))); }
function parseSaveCode(code) {
  code = String(code || '').trim().replace(/\s+/g, '');
  if (code.startsWith('TZ1:')) code = code.slice(4);
  const obj = JSON.parse(decodeURIComponent(escape(atob(code))));
  if (!obj || typeof obj !== 'object' || !Array.isArray(obj.inv) || typeof obj.gold !== 'number') throw new Error('bad');
  return obj;
}
function openSaveIO() {
  const code = saveCode();
  const html = `<div class="hint">{disk} Mit diesem Code kannst du deinen Spielstand sichern oder auf ein anderes Gerät übertragen. Kopiere ihn z. B. in eine Notiz.</div>
    <div class="sec">Exportieren</div>
    <textarea id="ioOut" class="io" readonly>${code}</textarea>
    <div class="btnrow"><button class="btn blue" id="ioCopy">{scroll} Code kopieren</button>${navigator.share ? '<button class="btn" id="ioShare">{up} Teilen</button>' : ''}</div>
    <div class="small center" style="opacity:.7">${fmt(code.length)} Zeichen · Minenstufe ${save.mineLv} · ${save.inv.length} Waffen</div>
    <div class="sec">Importieren</div>
    <textarea id="ioIn" class="io" placeholder="Spielstand-Code hier einfügen…"></textarea>
    <div class="btnrow"><button class="btn gold" id="ioLoad">{disk} Spielstand laden</button></div>
    <div id="ioMsg" class="center small"></div>`;
  showPanel('{disk} Spielstand', html, [{ label: '{check} Schließen', cls: 'green', fn: () => { hidePanel(); } }]);
  const out = $('ioOut'), msg = $('ioMsg');
  $('ioCopy').onclick = async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(code); ok = true; } catch (e) { /* Fallback */ }
    if (!ok) { out.focus(); out.select(); out.setSelectionRange(0, code.length); try { ok = document.execCommand('copy'); } catch (e) { ok = false; } }
    msg.innerHTML = ok ? '<span style="color:#9be070">Code kopiert!</span>' : 'Bitte Code markieren und manuell kopieren.';
  };
  if ($('ioShare')) $('ioShare').onclick = () => navigator.share({ title: 'Tiefenzwerg Spielstand', text: code }).catch(() => {});
  $('ioLoad').onclick = () => {
    let obj;
    try { obj = parseSaveCode($('ioIn').value); } catch (e) { msg.innerHTML = '<span style="color:#ff6a5a">Ungültiger Code – bitte prüfen.</span>'; return; }
    const lv = obj.mineLv || 1, nW = obj.inv.length;
    showPanel('{warn} Spielstand ersetzen?', `<div class="center">Der aktuelle Spielstand wird überschrieben.<br><br>Neuer Spielstand: Minenstufe <b>${lv}</b>, <b>${fmt(obj.gold)}</b> {gold}, <b>${nW}</b> Waffen.</div>`, [
      { label: '{check} Ja, laden', cls: 'red', fn: () => {
        localStorage.setItem(SAVE_KEY, JSON.stringify(obj)); save = loadSave(); ST(); questsFresh(); persist();
        hidePanel(); updateMenu(); setTab('home'); toastMenu('Spielstand geladen!');
      } },
      { label: 'Abbrechen', fn: openSaveIO },
    ]);
  };
}
function toastMenu(t) {
  const d = document.createElement('div'); d.className = 'menuToast'; d.textContent = t; document.body.appendChild(d);
  setTimeout(() => d.remove(), 2200);
}

/* ---------------- Endlos-Modus: Yggdrasils Tiefe ---------------- */
const ENDLESS_REQ = 3;
function endlessUnlocked() { return !!save.cleared[ENDLESS_REQ]; }
function endlessEnv() {
  const ch = (Math.floor((run.room - 1) / 5) % CHAPTERS.length) + 1;
  if (ch !== run.ch || CH !== CHAPTERS[ch - 1]) {
    run.ch = ch; CH = CHAPTERS[ch - 1];
    if (run.room > 1) toast(`{tree} Tiefe ${run.room}: ${CH.name}`, '#9be070');
  }
}
function endlessMilestone() {
  const g = 4 + Math.floor(run.room / 2); run.gems += g;
  toast(`{tree} Tiefen-Bonus: +${g} {gem}`, '#9be070');
}
const _x_diffMult = diffMult;
diffMult = function () {
  if (!run || !run.endless) return _x_diffMult();
  const d = run.room - 1;
  return { hp: 1.35 * (1 + d * 0.22) * (1 + d * 0.012), dmg: 1.3 * (1 + d * 0.07) * (1 + d * 0.006) };
};
const _x_rarCap = rarCap;
rarCap = function (ch) { const c = _x_rarCap(ch); return run && run.endless ? Math.min(c, _x_rarCap(save.unlocked)) : c; };
function startEndless() { if (!endlessUnlocked()) return; persist(); startRun(1, true); toast('{tree} Yggdrasils Tiefe – wie weit kommst du?', '#9be070'); }

/* ---------------- Gift-/Glutpfützen ---------------- */
let xpools = [];
function addPool(x, y, r, life, dmg, rgb) { if (xpools.length > 45) xpools.shift(); xpools.push({ x, y, r, life, max: life, dmg, rgb }); }
const _x_updateHazards = updateHazards;
updateHazards = function (dt) {
  _x_updateHazards(dt);
  for (let i = xpools.length - 1; i >= 0; i--) {
    const q = xpools[i]; q.life -= dt;
    if (q.life <= 0) { xpools.splice(i, 1); continue; }
    if (q.life < q.max - 0.25 && (q.x - p.x) ** 2 + (q.y - p.y) ** 2 < (q.r + p.r * 0.3) ** 2) hurtPlayer(q.dmg);
  }
};
const _x_drawHazards = drawHazards;
drawHazards = function () {
  for (const q of xpools) {
    const a = clamp(q.life / q.max * 2, 0, 1), rgb = DGR(q.rgb), fl = 1 + Math.sin(time * 9 + q.x) * 0.06;
    ctx.fillStyle = `rgba(${rgb},${0.22 * a})`; ell(ctx, q.x, q.y, q.r * 1.25 * fl, q.r * 0.8 * fl);
    ctx.fillStyle = `rgba(${rgb},${0.5 * a})`; ell(ctx, q.x, q.y, q.r * fl, q.r * 0.62 * fl);
    ctx.fillStyle = `rgba(255,240,180,${0.45 * a})`; ell(ctx, q.x - q.r * 0.2, q.y - q.r * 0.1, q.r * 0.35, q.r * 0.18);
    if (hiContrast()) { ctx.strokeStyle = `rgba(${rgb},${a})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(q.x, q.y, q.r, q.r * 0.62, 0, 0, TAU); ctx.stroke(); }
  }
  _x_drawHazards();
};
const _x_buildRoom = buildRoom;
buildRoom = function () { xpools = []; _x_buildRoom(); };

/* ---------------- Neue Gegner ---------------- */
Object.assign(EN, {
  bomber:     { name: 'Sprengkobold',     r: 13, hp: 40,  dmg: 75, speed: 108, xp: 12, gold: 5 },
  shaman:     { name: 'Knochenschamane',  r: 15, hp: 75,  dmg: 45, speed: 58,  xp: 17, gold: 7 },
  worm:       { name: 'Felsenwurm',       r: 18, hp: 115, dmg: 55, speed: 130, xp: 17, gold: 7 },
  eye:        { name: 'Grubenauge',       r: 16, hp: 85,  dmg: 42, speed: 48,  xp: 16, gold: 6, fly: true },
  salamander: { name: 'Glutmolch',        r: 14, hp: 65,  dmg: 45, speed: 100, xp: 14, gold: 6 },
  archer:     { name: 'Draugr-Schütze',   r: 15, hp: 70,  dmg: 62, speed: 55,  xp: 16, gold: 6 },
  troll:      { name: 'Höhlentroll',      r: 26, hp: 270, dmg: 72, speed: 40,  xp: 30, gold: 12 },
  valkyrie:   { name: 'Schildmaid-Geist', r: 16, hp: 95,  dmg: 60, speed: 80,  xp: 18, gold: 7, fly: true },
  mimic:      { name: 'Truhenschnapper',  r: 18, hp: 170, dmg: 65, speed: 115, xp: 30, gold: 20 },
});
function ebq(e, a, spd, r, kind, mul = 1, life = 7) {
  const b = { x: e.x + Math.cos(a) * e.r * 0.7, y: e.y + Math.sin(a) * e.r * 0.7, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r, kind, dmg: e.dmg * 0.8 * mul, life };
  ebullets.push(b); return b;
}
function keepDist(e, dt, sm, near, far, side = 0.6) {
  const d = dist(e, p), a = angTo(e, p);
  let dir = 0; if (d < near) dir = -1; else if (d > far) dir = 1;
  if (dir) return mv(e, Math.cos(a) * dir * e.speed * sm * dt, Math.sin(a) * dir * e.speed * sm * dt);
  const s = a + Math.PI / 2 * (e.seed > 50 ? 1 : -1);
  const m = mv(e, Math.cos(s) * e.speed * side * sm * dt, Math.sin(s) * e.speed * side * sm * dt);
  if (m < e.speed * side * dt * 0.3) e.seed = 100 - e.seed;
  return m;
}
AI.bomber = function (e, dt, sm) {
  if (e.state === 'fuse') {
    e.t -= dt;
    if (e.t <= 0) { e.hp = 0; spark(e.x, e.y, '#ffb04a', 14, 240, 4, 0.5); }
    return;
  }
  const a = angTo(e, p) + Math.sin(time * 6 + e.seed) * 0.35;
  mv(e, Math.cos(a) * e.speed * sm * dt, Math.sin(a) * e.speed * sm * dt);
  if (dist(e, p) < 78) { e.state = 'fuse'; e.t = 0.95; addHz({ type: 'circle', x: e.x, y: e.y, r: 80, t: 0.95, dmg: e.dmg, rgb: '255,140,40' }); sfx('alarm'); }
};
AI.shaman = function (e, dt, sm) {
  e.t -= dt;
  if (e.state === 'cast') {
    if (e.t <= 0) {
      const hurt = enemies.filter(o => o !== e && o.hp > 0 && o.hp < o.maxHp * 0.95 && !o.boss && !o.under && Math.hypot(o.x - e.x, o.y - e.y) < 240);
      if (hurt.length && e.n % 2 === 0) {
        for (const o of hurt.slice(0, 3)) {
          o.hp = Math.min(o.maxHp, o.hp + o.maxHp * 0.25);
          effects.push({ type: 'ring', x: o.x, y: o.y, r: o.r * 1.7, life: 0.45, max: 0.45, col: '120,255,140' });
          spark(o.x, o.y, '#8aff9a', 6, 80, 2, 0.5); addText(o.x, o.y - o.r - 8, '+', '#8aff9a', true);
        }
      } else { const a = angTo(e, p); for (let i = -1; i <= 1; i++) ebq(e, a + i * 0.27, 205, 9, CH.bullet); sfx('shoot'); }
      e.n++; e.state = 'idle'; e.t = rand(2.2, 3.0);
    }
    return;
  }
  keepDist(e, dt, sm, 190, 330);
  if (e.t <= 0) { e.state = 'cast'; e.t = 0.6; }
};
AI.worm = function (e, dt, sm) {
  e.t -= dt;
  if (e.state === 'idle') { e.state = 'up'; e.t = rand(1.8, 2.3); e.fired = false; }
  if (e.state === 'up') {
    if (!e.fired && e.t < 1.5) { e.fired = true; const n = 8; for (let i = 0; i < n; i++) ebq(e, i * TAU / n + e.seed, 170, 9, 'rock'); sfx('shoot'); }
    if (e.t <= 0) { e.state = 'down'; e.under = true; e.t = rand(1.3, 1.9); }
  } else if (e.state === 'down') {
    const a = angTo(e, p); mv(e, Math.cos(a) * e.speed * sm * dt, Math.sin(a) * e.speed * sm * dt);
    if (Math.random() < dt * 10) parts.push({ x: e.x + rand(-10, 10), y: e.y + rand(-4, 6), vx: rand(-30, 30), vy: rand(-50, -10), life: 0.5, max: 0.5, col: 'rgba(120,90,60,.8)', size: rand(2, 4) });
    if (e.t <= 0) { e.state = 'rise'; e.t = 0.55; addHz({ type: 'circle', x: e.x, y: e.y, r: 40, t: 0.55, dmg: e.dmg, rgb: '210,150,90', spike: true }); }
  } else if (e.state === 'rise') {
    if (e.t <= 0) { e.under = false; e.state = 'up'; e.t = rand(2.0, 2.6); e.fired = false; shake = Math.max(shake, 3); spark(e.x, e.y, '#a8865a', 10, 160, 3, 0.4); }
  }
};
AI.eye = function (e, dt, sm) {
  e.t -= dt;
  if (e.state === 'cast') {
    e.st -= dt; e.spin += dt * 1.7 * (e.seed > 50 ? 1 : -1);
    if (e.st <= 0) { e.st = 0.15; for (const k of [0, Math.PI]) ebq(e, e.spin + k, 150, 8, CH.bullet); }
    if (e.t <= 0) { e.state = 'idle'; e.t = rand(2.2, 3.2); }
    return;
  }
  keepDist(e, dt, sm, 170, 260, 0.8);
  if (e.t <= 0) { e.state = 'cast'; e.t = 1.7; e.st = 0.35; e.spin = angTo(e, p); sfx('zap'); }
};
AI.salamander = function (e, dt, sm) {
  e.t -= dt; e.dropT = (e.dropT || 0) - dt;
  if (e.t <= 0) { e.ang = angTo(e, p) + rand(-1.1, 1.1); e.t = rand(0.6, 1.1); }
  const m = mv(e, Math.cos(e.ang) * e.speed * sm * dt, Math.sin(e.ang) * e.speed * sm * dt);
  if (m < e.speed * dt * 0.3) e.ang = rand(0, TAU);
  if (e.dropT <= 0) { e.dropT = 0.32; addPool(e.x, e.y + 4, 15, 3.2, e.dmg * 0.55, '255,110,30'); }
};
AI.archer = function (e, dt, sm) {
  e.t -= dt;
  if (e.state === 'aim') {
    if (e.t > 0.3) e.ang = angTo(e, p);
    if (e.t <= 0) { ebq(e, e.ang, 540, 6, 'arrow', 1.2); sfx('shoot'); e.state = 'idle'; e.t = rand(1.8, 2.6); }
    return;
  }
  keepDist(e, dt, sm, 210, 360);
  if (e.t <= 0 && dist(e, p) < 560) { e.state = 'aim'; e.t = 0.9; e.ang = angTo(e, p); }
};
AI.troll = function (e, dt, sm) {
  e.t -= dt;
  if (e.state === 'wind') {
    if (e.t <= 0) {
      const a = angTo(e, p), d = dist(e, p), spd = 250, b = ebq(e, a, spd, 15, 'boulder', 1.3);
      b.life = clamp(d / spd, 0.35, 3); b.split = 5; e.state = 'idle'; e.t = rand(2.8, 3.6); sfx('shoot'); shake = Math.max(shake, 3);
    }
    return;
  }
  const a = angTo(e, p); mv(e, Math.cos(a) * e.speed * sm * dt, Math.sin(a) * e.speed * sm * dt);
  if (e.t <= 0) { e.state = 'wind'; e.t = 0.85; }
};
AI.valkyrie = function (e, dt, sm) {
  e.t -= dt;
  if (e.state === 'aim') { if (e.t > 0.25) e.ang = angTo(e, p); if (e.t <= 0) { e.state = 'dash'; e.t = 0.38; e.ft = 0; sfx('zap'); } return; }
  if (e.state === 'dash') {
    mv(e, Math.cos(e.ang) * 620 * sm * dt, Math.sin(e.ang) * 620 * sm * dt);
    e.ft -= dt;
    if (e.ft <= 0) { e.ft = 0.075; for (const s of [-1, 1]) ebq(e, e.ang + s * Math.PI / 2, 70, 6, 'feather', 0.7, 3.2); }
    if (e.t <= 0) { e.state = 'idle'; e.t = rand(1.6, 2.4); }
    return;
  }
  keepDist(e, dt, sm, 160, 260, 0.9);
  if (e.t <= 0) { e.state = 'aim'; e.t = 0.75; e.ang = angTo(e, p); }
};
AI.mimic = function (e, dt, sm) {
  if (e.sleep) { if (dist(e, p) < 88 || e.hp < e.maxHp) wakeMimic(e); return; }
  e.t -= dt;
  if (e.state === 'hop') {
    mv(e, Math.cos(e.ang) * e.speed * 2.3 * sm * dt, Math.sin(e.ang) * e.speed * 2.3 * sm * dt);
    if (e.t <= 0) { e.state = 'idle'; e.t = rand(0.35, 0.6); spark(e.x, e.y + 12, '#a8865a', 4, 80, 2, 0.3); }
  } else if (e.t <= 0) { e.state = 'hop'; e.t = 0.38; e.ang = angTo(e, p); }
};
function spawnMimic() {
  const s = findSpawn(); const e = spawnEnemy('mimic', s.x, s.y, 0);
  e.sleep = true; e.passive = true; e.tier = rollTier([60, 40]);
}
function wakeMimic(e) {
  e.sleep = false; e.passive = false; e.t = 0.4; e.state = 'idle';
  roomCleared = false; shake = Math.max(shake, 7); sfx('alarm');
  toast('{warn} Das ist keine Truhe – ein Truhenschnapper!', '#ff8a6a');
  effects.push({ type: 'ring', x: e.x, y: e.y, r: 60, life: 0.4, max: 0.4, col: '255,120,90' });
}
function mimicLoot(e) {
  for (let i = 0; i < 10; i++) dropPickup('gold', e.x, e.y, Math.round((4 + run.ch * 3) * p.goldMul));
  dropPickup('chest', e.x, e.y, rollTier([25, 45, 25, 5]));
  if (Math.random() < 0.35) dropWeapon(e.x, e.y, rollWeapon(1, 0.15));
  toast('{chest} Der Truhenschnapper spuckt echte Beute aus!', '#ffcf6b');
}

/* ---------------- Gegner-Zeichnungen ---------------- */
const XDRAW = {};
const fl_ = (fl, c) => fl ? '#ffffff' : c;
XDRAW.bomber = (e, fl) => {
  const fuse = e.state === 'fuse', bob = Math.abs(Math.sin(time * 14 + e.seed)) * 2;
  ctx.scale(p.x >= e.x ? 1 : -1, 1);
  ctx.fillStyle = '#3a2a1a'; ctx.fillRect(-5, 7, 4, 7 - bob * 0.5); ctx.fillRect(2, 7, 4, 6 + bob * 0.5);
  const blink = fuse && Math.sin(time * 40) > 0;
  ctx.beginPath(); ctx.arc(-8, -3 - bob, 9.5, 0, TAU); fs(ctx, fl_(fl, blink ? '#ff4a2a' : '#2a2a32'), OL);
  ctx.fillStyle = 'rgba(255,255,255,.3)'; ell(ctx, -11, -7 - bob, 3, 2);
  ctx.strokeStyle = '#6a6a72'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-8, -3 - bob, 9.5, -2.2, -1.2); ctx.stroke();
  ctx.strokeStyle = '#a8865a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-10, -12 - bob); ctx.quadraticCurveTo(-14, -18 - bob, -9, -21 - bob); ctx.stroke();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,200,80,${0.5 + Math.random() * 0.5})`; circ(ctx, -9, -21 - bob, fuse ? 4.5 : 2.6); ctx.restore();
  ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.ellipse(2, 3 - bob * 0.5, 7.5, 7.5, 0, 0, TAU); fs(ctx, fl_(fl, '#6a8a4a'), OL);
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(-5, 4 - bob * 0.5, 14, 2.5);
  const hy = -7 - bob * 0.6;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(3 + s * 5, hy - 1); ctx.lineTo(3 + s * 12, hy - 4); ctx.lineTo(3 + s * 6, hy + 3); ctx.closePath(); fs(ctx, fl_(fl, '#7a9a5a'), OL); }
  ctx.beginPath(); ctx.arc(3, hy, 7, 0, TAU); fs(ctx, fl_(fl, '#82a462'), OL);
  ctx.beginPath(); ctx.arc(3, hy - 1, 7.2, Math.PI * 1.05, Math.PI * 1.95); ctx.lineTo(3, hy - 3); ctx.closePath(); fs(ctx, '#c8302a', OL);
  ctx.fillStyle = '#c8302a'; ctx.beginPath(); ctx.moveTo(-3, hy - 3); ctx.lineTo(-9, hy - 1 + Math.sin(time * 12) * 2); ctx.lineTo(-8, hy - 5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff2a0'; circ(ctx, 5, hy, 1.8); circ(ctx, 9, hy, 1.5); ctx.fillStyle = '#1a1a1a'; circ(ctx, 5.5, hy, 0.8); circ(ctx, 9.3, hy, 0.7);
  ctx.strokeStyle = OL; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(6, hy + 2.5, 2.5, 0.2, Math.PI - 0.2); ctx.stroke();
};
XDRAW.shaman = (e, fl) => {
  const cast = e.state === 'cast', bob = Math.sin(time * 3 + e.seed) * 1.5, gc = CH.glow || '#8affc8';
  ctx.scale(p.x >= e.x ? 1 : -1, 1);
  ctx.beginPath(); ctx.moveTo(-11, 15); ctx.lineTo(-7, -4 + bob); ctx.lineTo(7, -4 + bob); ctx.lineTo(11, 15); ctx.closePath(); fs(ctx, fl_(fl, '#4a3a2a'), OL);
  ctx.fillStyle = '#6a5038'; for (let i = -9; i <= 7; i += 4) { ctx.beginPath(); ctx.moveTo(i, 15); ctx.lineTo(i + 2, 19); ctx.lineTo(i + 4, 15); ctx.fill(); }
  ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 1; for (const y of [3, 8]) ln(ctx, -8, y + bob * 0.3, 8, y + bob * 0.3);
  ctx.fillStyle = '#e8e0c8'; for (let i = -1; i <= 1; i++) circ(ctx, i * 3.5, -2 + bob, 1.6);
  ctx.lineWidth = 2.4; ctx.strokeStyle = '#6a4a2a'; ln(ctx, 11, 16, 13, -18 + bob);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${hexRgb(gc)},${cast ? 0.6 : 0.3})`; circ(ctx, 13, -21 + bob, cast ? 10 : 7); ctx.restore();
  ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(13, -21 + bob, 4, 0, TAU); fs(ctx, fl_(fl, gc), OL);
  const hy = -10 + bob;
  ctx.strokeStyle = '#d8ccb0'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 4, hy - 6); ctx.lineTo(s * 9, hy - 14); ctx.lineTo(s * 14, hy - 16); ctx.moveTo(s * 8, hy - 12); ctx.lineTo(s * 6, hy - 18); ctx.stroke(); }
  ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(-6, hy - 6); ctx.lineTo(6, hy - 6); ctx.lineTo(5, hy + 3); ctx.lineTo(0, hy + 7); ctx.lineTo(-5, hy + 3); ctx.closePath(); fs(ctx, fl_(fl, '#e8e0c8'), OL);
  ctx.fillStyle = '#1a1410'; ell(ctx, -2.5, hy - 1.5, 2, 2.4); ell(ctx, 2.5, hy - 1.5, 2, 2.4);
  ctx.fillStyle = gc; circ(ctx, -2.5, hy - 1.5, 1); circ(ctx, 2.5, hy - 1.5, 1);
  ctx.strokeStyle = '#1a1410'; ctx.lineWidth = 0.8; for (let i = -2; i <= 2; i += 2) ln(ctx, i, hy + 3, i, hy + 5.5);
};
XDRAW.worm = (e, fl) => {
  const rise = e.state === 'up', w = Math.sin(time * 6 + e.seed) * 2;
  ctx.fillStyle = 'rgba(70,48,30,.95)'; ell(ctx, 0, 12, 22, 8); ctx.fillStyle = 'rgba(40,28,18,.95)'; ell(ctx, 0, 12, 15, 5);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = '#6a4a30'; circ(ctx, Math.cos(i * 1.1) * 20, 12 + Math.sin(i * 1.1) * 6, 2.6); }
  const segs = [[0, 8, 12], [w * 0.5, -1, 11], [w, -10, 10]];
  for (const [x, y, r] of segs) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); fs(ctx, fl_(fl, '#b07a5a'), OL); ctx.strokeStyle = 'rgba(80,40,20,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y + r * 0.2, r * 0.8, 0.3, Math.PI - 0.3); ctx.stroke(); ctx.lineWidth = 1.3; }
  ctx.fillStyle = 'rgba(255,220,200,.25)'; ell(ctx, w - 3, -14, 4, 2);
  const open = rise ? 0.6 + Math.sin(time * 10) * 0.25 : 0.3;
  ctx.beginPath(); ctx.ellipse(w, -12, 7, 5 * open + 1, 0, 0, TAU); fs(ctx, '#3a0a10', OL);
  ctx.fillStyle = '#f4ecd8';
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8, x = w + Math.cos(a) * 6.5, y = -12 + Math.sin(a) * (5 * open + 1); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(w + Math.cos(a) * 3.5, -12 + Math.sin(a) * (2.5 * open)); ctx.lineTo(x + Math.cos(a + 1.6) * 2, y + Math.sin(a + 1.6) * 2); ctx.fill(); }
};
XDRAW.eye = (e, fl) => {
  const bob = Math.sin(time * 2.5 + e.seed) * 3, gc = CH.glow || '#ff6a4a', cast = e.state === 'cast';
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ell(ctx, 0, 22, 12, 4);
  ctx.strokeStyle = '#5a4a3a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 6, 8 + bob); ctx.quadraticCurveTo(i * 9 + Math.sin(time * 4 + i) * 4, 14 + bob, i * 5 + Math.sin(time * 3 + i * 2) * 3, 20 + bob); ctx.stroke(); }
  ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.arc(0, bob, 15, 0, TAU); fs(ctx, fl_(fl, '#4a4450'), OL);
  ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 1; ln(ctx, -12, bob - 6, -8, bob - 2); ln(ctx, 10, bob + 8, 13, bob + 3); ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.arc(0, bob, 11, 0, TAU); fs(ctx, '#f4efe6', OL);
  ctx.strokeStyle = 'rgba(200,40,40,.5)'; ctx.lineWidth = 0.7; for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.4; ln(ctx, Math.cos(a) * 10.5, bob + Math.sin(a) * 10.5, Math.cos(a) * 6, bob + Math.sin(a) * 6); } ctx.lineWidth = 1.3;
  const a = cast ? e.spin : angTo(e, p), ix = Math.cos(a) * 4, iy = bob + Math.sin(a) * 4;
  ctx.save(); if (cast) { ctx.shadowColor = gc; ctx.shadowBlur = 12; } ctx.fillStyle = gc; circ(ctx, ix, iy, 5.5); ctx.restore();
  ctx.fillStyle = '#0a0a0a'; ell(ctx, ix, iy, 2, 4); ctx.fillStyle = '#fff'; circ(ctx, ix - 2, iy - 2, 1.2);
  const blink = (Math.sin(time * 0.9 + e.seed) > 0.97) ? 1 : 0.3;
  ctx.fillStyle = fl_(fl, '#5a5460');
  ctx.beginPath(); ctx.arc(0, bob, 11.5, Math.PI + 0.15, -0.15); ctx.quadraticCurveTo(0, bob - 11 + 14 * blink, -11.1, bob - 2.3); ctx.fill();
};
XDRAW.salamander = (e, fl) => {
  ctx.rotate(e.ang || 0);
  const wg = Math.sin(time * 16 + e.seed) * 0.5;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,120,40,.18)'; ell(ctx, 0, 0, 20, 12); ctx.restore();
  ctx.strokeStyle = OL; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.quadraticCurveTo(-16, wg * 10, -24, -wg * 6); ctx.stroke();
  ctx.strokeStyle = fl_(fl, '#c8401a'); ctx.lineWidth = 4; ctx.stroke();
  ctx.lineWidth = 1.3;
  for (const [x, s, ph] of [[5, 1, 0], [5, -1, Math.PI], [-6, 1, Math.PI], [-6, -1, 0]]) { const k = Math.sin(time * 16 + ph) * 3; ctx.beginPath(); ctx.ellipse(x + k, s * 8, 3.5, 2, s * 0.6, 0, TAU); fs(ctx, fl_(fl, '#a0321a'), OL); }
  ctx.beginPath(); ctx.ellipse(0, 0, 12, 6.5, 0, 0, TAU); fs(ctx, fl_(fl, '#d84a1a'), OL);
  ctx.fillStyle = '#ffcf3a'; for (const [x, y] of [[-6, -2], [-1, 2], [4, -2], [-3, -4]]) circ(ctx, x, y, 1.5);
  ctx.beginPath(); ctx.ellipse(13, 0, 6, 5, 0, 0, TAU); fs(ctx, fl_(fl, '#e05a24'), OL);
  ctx.fillStyle = '#ffe07a'; circ(ctx, 15, -3, 1.6); circ(ctx, 15, 3, 1.6); ctx.fillStyle = '#1a0a04'; circ(ctx, 15.6, -3, 0.8); circ(ctx, 15.6, 3, 0.8);
};
XDRAW.archer = (e, fl) => {
  const aim = e.state === 'aim', a = aim ? e.ang : angTo(e, p);
  if (aim) {
    ctx.save(); ctx.rotate(a); ctx.strokeStyle = `rgba(${DGR('255,60,60')},${0.25 + (1 - e.t / 0.9) * 0.45})`; ctx.lineWidth = e.t < 0.3 ? 3 : 1.5; ctx.setLineDash([8, 6]);
    ln(ctx, 14, 0, 600, 0); ctx.setLineDash([]); ctx.restore();
  }
  const bob = Math.sin(time * 5 + e.seed) * 1;
  ctx.fillStyle = '#2a2a30'; ctx.fillRect(-6, 8, 4, 8); ctx.fillRect(2, 8, 4, 8);
  ctx.beginPath(); ctx.moveTo(-10, 12); ctx.lineTo(-8, -6 + bob); ctx.lineTo(8, -6 + bob); ctx.lineTo(10, 12); ctx.closePath(); fs(ctx, fl_(fl, '#3a4a44'), OL);
  ctx.fillStyle = '#6a5a3a'; ctx.fillRect(-9, 3, 18, 2.5);
  ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 3; ln(ctx, -6, -2 + bob, -11, -14 + bob); ctx.lineWidth = 1.3;
  ctx.fillStyle = '#d8ccb0'; for (const x of [-12, -10]) { ctx.beginPath(); ctx.moveTo(x, -15 + bob); ctx.lineTo(x - 1.5, -19 + bob); ctx.lineTo(x + 1.5, -19 + bob); ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, -10 + bob, 8, 0, TAU); fs(ctx, fl_(fl, '#a8b4ac'), OL);
  ctx.beginPath(); ctx.arc(0, -11 + bob, 9.5, Math.PI * 0.9, Math.PI * 2.1); ctx.lineTo(7, -4 + bob); ctx.lineTo(-7, -4 + bob); ctx.closePath(); fs(ctx, fl_(fl, '#2a3a34'), OL);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(120,230,255,.6)'; circ(ctx, -3, -9 + bob, 2.8); circ(ctx, 3, -9 + bob, 2.8); ctx.restore();
  ctx.fillStyle = '#dff8ff'; circ(ctx, -3, -9 + bob, 1.2); circ(ctx, 3, -9 + bob, 1.2);
  ctx.save(); ctx.rotate(a); ctx.translate(10, 0);
  ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(-6, 0, 12, -1.1, 1.1); ctx.stroke();
  const pull = aim ? (1 - e.t / 0.9) * 6 : 0;
  ctx.strokeStyle = '#e8e0d0'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-6 + Math.cos(-1.1) * 12, Math.sin(-1.1) * 12); ctx.lineTo(-pull - 1, 0); ctx.lineTo(-6 + Math.cos(1.1) * 12, Math.sin(1.1) * 12); ctx.stroke();
  if (aim) { ctx.strokeStyle = '#c8b890'; ctx.lineWidth = 1.4; ln(ctx, -pull - 1, 0, 12 - pull, 0); ctx.fillStyle = '#c8c8d0'; ctx.beginPath(); ctx.moveTo(15 - pull, 0); ctx.lineTo(11 - pull, -2.5); ctx.lineTo(11 - pull, 2.5); ctx.fill(); }
  ctx.restore();
};
XDRAW.troll = (e, fl) => {
  const wind = e.state === 'wind', bob = Math.sin(time * 3 + e.seed) * 1.5, lift = wind ? 1 - clamp(e.t / 0.85, 0, 1) : 0;
  ctx.scale(p.x >= e.x ? 1 : -1, 1);
  ctx.fillStyle = '#4a5a3a'; ctx.fillRect(-14, 14, 9, 10); ctx.fillRect(5, 14, 9, 10);
  ctx.beginPath(); ctx.ellipse(0, 2 + bob, 22, 19, 0, 0, TAU); fs(ctx, fl_(fl, '#6a7a5a'), OL);
  ctx.fillStyle = fl_(fl, '#8a9a72'); ell(ctx, 2, 6 + bob, 13, 11);
  ctx.fillStyle = '#4a8a3a'; for (const [x, y, r] of [[-14, -8, 5], [-8, -14, 4], [14, -6, 3.5]]) ell(ctx, x, y + bob, r, r * 0.7);
  ctx.beginPath(); ctx.moveTo(-16, 12 + bob); ctx.lineTo(16, 12 + bob); ctx.lineTo(12, 22); ctx.lineTo(-12, 22); ctx.closePath(); fs(ctx, '#6a4a2a', OL);
  const armY = wind ? -26 - lift * 10 : 8;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 21, (armY + 2) / 2 + bob, 6.5, wind ? 14 : 12, s * (wind ? -0.3 : 0.2), 0, TAU); fs(ctx, fl_(fl, '#6a7a5a'), OL); ctx.beginPath(); ctx.arc(s * 21, armY + 6 + bob, 6, 0, TAU); fs(ctx, fl_(fl, '#5a6a4a'), OL); }
  const hy = -18 + bob;
  ctx.beginPath(); ctx.arc(2, hy, 11, 0, TAU); fs(ctx, fl_(fl, '#7a8a62'), OL);
  ctx.beginPath(); ctx.ellipse(7, hy + 2, 5, 4, 0.3, 0, TAU); fs(ctx, fl_(fl, '#8a9a6a'), OL);
  ctx.fillStyle = '#1a1a0a'; circ(ctx, 0, hy - 3, 1.7); circ(ctx, 7, hy - 4, 1.5);
  ctx.fillStyle = '#ffe07a'; circ(ctx, 0.3, hy - 3.3, 0.6);
  ctx.strokeStyle = OL; ctx.lineWidth = 1.6; ln(ctx, -3, hy - 6, 2, hy - 5);
  ctx.fillStyle = '#f4ecd8'; for (const x of [-2, 6]) { ctx.beginPath(); ctx.moveTo(x, hy + 5); ctx.lineTo(x + 1, hy + 1); ctx.lineTo(x + 2.5, hy + 5); ctx.closePath(); ctx.fill(); ctx.lineWidth = 0.8; ctx.stroke(); }
  if (wind) {
    const by = -44 - lift * 10 + bob;
    ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = i * TAU / 9, q = 14 * (i % 2 ? 0.84 : 1); ctx.lineTo(Math.cos(a) * q, by + Math.sin(a) * q); } ctx.closePath(); ctx.lineWidth = 1.5; fs(ctx, '#8a7e70', OL);
    ctx.fillStyle = 'rgba(255,255,255,.2)'; ell(ctx, -4, by - 5, 5, 3);
  }
};
XDRAW.valkyrie = (e, fl) => {
  const dash = e.state === 'dash', aim = e.state === 'aim', flap = Math.sin(time * (dash ? 20 : 7) + e.seed), bob = Math.sin(time * 3 + e.seed) * 3;
  if (aim) {
    ctx.save(); ctx.rotate(e.ang); ctx.fillStyle = `rgba(${DGR('200,230,255')},${0.12 + (1 - e.t / 0.75) * 0.2})`; ctx.fillRect(0, -10, 235, 20);
    ctx.strokeStyle = `rgba(${DGR('200,230,255')},.6)`; ctx.lineWidth = 1.5; ctx.setLineDash([6, 5]); ctx.strokeRect(0, -10, 235, 20); ctx.setLineDash([]); ctx.restore();
  }
  const al = ctx.globalAlpha; ctx.globalAlpha = al * 0.88;
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ell(ctx, 0, 26, 12, 4);
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(s * 5, -4 + bob); ctx.rotate(s * (0.25 + flap * 0.3));
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(s * (8 + i * 4), -2 + i * 3, 9 - i, 3.2, s * (0.4 + i * 0.25), 0, TAU); fs(ctx, fl_(fl, i % 2 ? '#d8e8ff' : '#f4f8ff'), 'rgba(40,60,90,.8)'); }
    ctx.restore();
  }
  ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(-8, 14 + bob); ctx.lineTo(-6, 0 + bob); ctx.lineTo(6, 0 + bob); ctx.lineTo(8, 14 + bob); ctx.quadraticCurveTo(0, 18 + bob, -8, 14 + bob); fs(ctx, fl_(fl, '#8aa4c8'), OL);
  ctx.beginPath(); ctx.ellipse(0, -1 + bob, 7, 7, 0, 0, TAU); fs(ctx, fl_(fl, '#c8d4e4'), OL);
  ctx.strokeStyle = '#ffd86a'; ctx.lineWidth = 1.2; ln(ctx, -5, 1 + bob, 5, 1 + bob);
  ctx.save(); ctx.rotate(dash ? (e.ang || 0) : -0.6); ctx.strokeStyle = '#a8865a'; ctx.lineWidth = 2; ln(ctx, -16, 0, 18, 0);
  ctx.fillStyle = '#e8f4ff'; ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(17, -3); ctx.lineTo(17, 3); ctx.closePath(); ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL; ctx.stroke(); ctx.restore();
  const hy = -12 + bob;
  ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(0, hy, 6.5, 0, TAU); fs(ctx, fl_(fl, '#e8eef8'), OL);
  ctx.beginPath(); ctx.arc(0, hy - 1, 7, Math.PI, 0); ctx.closePath(); fs(ctx, fl_(fl, '#b8c4d4'), OL);
  ctx.fillStyle = '#2a3a5a'; ctx.fillRect(-4, hy - 1, 8, 2.4); ctx.fillStyle = '#bfe8ff'; circ(ctx, -2, hy, 0.9); circ(ctx, 2, hy, 0.9);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 6, hy - 3); ctx.quadraticCurveTo(s * 13, hy - 10, s * 12, hy - 14); ctx.quadraticCurveTo(s * 9, hy - 8, s * 4, hy - 6); ctx.closePath(); fs(ctx, '#f4f8ff', OL); }
  ctx.globalAlpha = al;
};
XDRAW.mimic = (e, fl) => {
  const c = CHEST_STYLE[e.tier || 0];
  if (e.sleep) { ctx.scale(1 / 1.0, 1); drawChest(ctx, e.tier || 0, 0, 6 + Math.sin(time * 2 + e.seed) * 0.4, 1.05, false, time); return; }
  const hop = e.state === 'hop' ? Math.sin((1 - e.t / 0.38) * Math.PI) * 8 : 0, chew = Math.abs(Math.sin(time * 9)) ;
  ctx.translate(0, -hop);
  ctx.save(); ctx.scale(1.05, 1.05);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ell(ctx, 0, 16 + hop, 20, 5);
  const gr = ctx.createLinearGradient(0, -6, 0, 14); gr.addColorStop(0, c.body); gr.addColorStop(1, c.body2);
  rr(ctx, -18, -6, 36, 21, 3); fs(ctx, fl ? '#fff' : gr, OL);
  ctx.fillStyle = c.band; ctx.fillRect(-13, -6, 4, 21); ctx.fillRect(9, -6, 4, 21);
  ctx.save(); ctx.translate(0, -6); ctx.rotate(0); const lidA = 0.35 + chew * 0.35;
  ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-19, -18 * lidA - 6); ctx.quadraticCurveTo(0, -24 * lidA - 10, 19, -18 * lidA - 6); ctx.lineTo(18, 0); ctx.closePath(); fs(ctx, fl ? '#fff' : shade(c.body, -30), OL);
  ctx.restore();
  ctx.fillStyle = '#3a0a12'; ctx.beginPath(); ctx.moveTo(-16, -6); ctx.lineTo(16, -6); ctx.lineTo(16, -6 - 14 * lidA); ctx.lineTo(-16, -6 - 14 * lidA); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c83a4a'; ell(ctx, 3, -6 - 3 * lidA, 7, 3);
  ctx.fillStyle = '#f4ecd8';
  for (let i = 0; i < 7; i++) { const x = -15 + i * 5; ctx.beginPath(); ctx.moveTo(x, -6); ctx.lineTo(x + 2.5, -11); ctx.lineTo(x + 5, -6); ctx.fill(); ctx.beginPath(); ctx.moveTo(x, -6 - 14 * lidA); ctx.lineTo(x + 2.5, -6 - 14 * lidA + 5); ctx.lineTo(x + 5, -6 - 14 * lidA); ctx.fill(); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,220,60,.8)'; circ(ctx, -6, -6 - 10 * lidA, 2.2); circ(ctx, 6, -6 - 10 * lidA, 2.2); ctx.restore();
  ctx.restore();
};

const _x_bulletCol = bulletCol;
bulletCol = function (k) { return k === 'arrow' ? '#d8d0c0' : k === 'feather' ? '#e8f4ff' : _x_bulletCol(k); };
const _x_drawEBullet = drawEBullet;
drawEBullet = function (b) {
  if (b.kind === 'arrow') {
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx));
    ctx.strokeStyle = `rgba(${DGR('255,90,60')},.35)`; ctx.lineWidth = 6; ln(ctx, -18, 0, 4, 0);
    ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 2; ln(ctx, -14, 0, 6, 0);
    ctx.fillStyle = '#e8e8f0'; ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(4, -3.5); ctx.lineTo(4, 3.5); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#e83a3a'; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-18, -3.5); ctx.lineTo(-11, 0); ctx.lineTo(-18, 3.5); ctx.closePath(); ctx.fill();
    ctx.restore(); return;
  }
  if (b.kind === 'feather') {
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx) + Math.sin(time * 6 + b.x) * 0.4);
    ctx.fillStyle = `rgba(${DGR('190,225,255')},.35)`; circ(ctx, 0, 0, b.r + 4);
    ctx.beginPath(); ctx.ellipse(0, 0, 8, 3.4, 0, 0, TAU); ctx.fillStyle = '#f4f8ff'; ctx.fill(); ctx.strokeStyle = '#4a6a9a'; ctx.lineWidth = 1; ctx.stroke(); ln(ctx, -8, 0, 7, 0);
    ctx.restore(); return;
  }
  _x_drawEBullet(b);
};

/* ---------------- Truhen: Glücksfunke (Pity) & Mengenkauf ---------------- */
const PITY_MAX = 10;
let _lastLootBest = -1;
const _x_rollChest = rollChest;
rollChest = function (id) {
  const D = chestDef(id), s = ST();
  let loot = _x_rollChest(id);
  const best = () => Math.max(-1, ...loot.filter(l => l.k === 'weapon').map(l => l.item.rar));
  if ((save.pity || 0) >= PITY_MAX - 1 && best() < 2) {
    const w = rollWeapon(Math.min(2, rarCap(D.lootCh)), D.luck + 0.1, D.types || null, D.lootCh);
    loot = mergeLoot(loot.concat([{ k: 'weapon', item: w, pity: true }]));
  }
  const b = best();
  save.pity = b >= 2 ? 0 : (save.pity || 0) + 1;
  _lastLootBest = Math.max(b, D.tier >= 3 ? 1 : 0);
  s.chests++; s.chestsBy[D.daily ? 5 : D.chapter ? 4 : D.tier]++;
  return loot;
};
function pityHtml() {
  const n = save.pity || 0;
  return `<div class="pity"><span>{luck} Glücksfunke</span><div class="pbar"><i style="width:${n / (PITY_MAX - 1) * 100}%"></i></div><b>${n}/${PITY_MAX - 1}</b>
    <div class="small">Spätestens jede ${PITY_MAX}. Truhe enthält eine epische Waffe oder besser.</div></div>`;
}
const _x_renderChests = renderChests;
renderChests = function () {
  _x_renderChests();
  const body = $('pageBody'); if (!body) return;
  const d = document.createElement('div'); d.innerHTML = pityHtml(); body.insertBefore(d.firstElementChild, body.firstChild);
  body.querySelectorAll('[data-buy]').forEach(b => {
    const id = +b.dataset.buy; if (id > 3) return;
    const D = chestDef(id), cost = Math.floor(D.price * 5 * 0.9);
    const x = document.createElement('button'); x.className = 'btn small ' + (D.cur === 'gold' ? 'gold' : 'blue');
    x.textContent = `5× ${D.cur === 'gold' ? '{gold}' : '{gem}'} ${fmt(cost)} (−10%)`; x.disabled = save[D.cur] < cost;
    x.onclick = () => {
      if (save[D.cur] < cost) return; save[D.cur] -= cost; persist(); updateMenu();
      const ids = [id, id, id, id, id], loot = mergeLoot(ids.flatMap(i => rollChest(i))); applyLoot(loot);
      showLootPanel(`{chest} 5× ${D.name}`, ids, loot); sfx('buy');
    };
    b.after(x);
  });
  questsRender();
};

/* ---------------- Neue Öffnungs-Animation ---------------- */
animateChest = function (c, tier) {
  const g = c.getContext('2d'), t0 = performance.now(), W_ = c.width, H_ = c.height;
  const bestCol = _lastLootBest >= 0 ? RARITY[clamp(_lastLootBest, 0, 4)].col : '#ffd34d', brgb = hexRgb(bestCol);
  const fly = []; let spawned = false;
  const sc0 = W_ / 85, cx = W_ / 2, cy = H_ * 0.7;
  const step = now => {
    if (!c.isConnected) return;
    const t = (now - t0) / 1000;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W_, H_);
    const pre = clamp(t / 0.5, 0, 1), k = clamp((t - 0.5) / 0.22, 0, 1);
    if (t > 0.45) {
      g.save(); g.globalCompositeOperation = 'lighter'; g.translate(cx, cy - 10 * sc0);
      const n = 12, rot = t * 0.4, L = Math.max(W_, H_) * 0.8;
      for (let i = 0; i < n; i++) { const a = rot + i * TAU / n; g.fillStyle = `rgba(${brgb},${0.12 * k})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - 0.09) * L, Math.sin(a - 0.09) * L); g.lineTo(Math.cos(a + 0.09) * L, Math.sin(a + 0.09) * L); g.closePath(); g.fill(); }
      g.restore();
    }
    const sh = t < 0.5 ? Math.sin(t * 60) * pre * pre * 4 * sc0 / 4 : 0;
    const bounce = k > 0 && k < 1 ? 1 + Math.sin(k * Math.PI) * 0.12 : 1;
    drawChest(g, tier, cx + sh, cy, sc0 * bounce * (1 + pre * 0.04), k, t);
    if (t < 0.5 && Math.random() < pre) { fly.push({ x: cx + (Math.random() - 0.5) * 30 * sc0, y: cy - Math.random() * 20 * sc0, vx: 0, vy: -40 * sc0 / 4, life: 0.5, k: 's' }); }
    if (k > 0 && !spawned) {
      spawned = true;
      for (let i = 0; i < 34; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.8, sp = (60 + Math.random() * 110) * sc0 / 4; fly.push({ x: cx, y: cy - 8 * sc0, vx: Math.cos(a) * sp * 3, vy: Math.sin(a) * sp * 3, life: 1.4 + Math.random() * 0.6, k: i % 3 === 0 ? 'g' : i % 3 === 1 ? 'c' : 's', r: Math.random() * 6 }); }
    }
    const dt = 1 / 60;
    for (let i = fly.length - 1; i >= 0; i--) {
      const f = fly[i]; f.life -= dt; if (f.life <= 0) { fly.splice(i, 1); continue; }
      f.x += f.vx * dt; f.y += f.vy * dt; if (f.k !== 's') f.vy += 420 * sc0 / 4 * dt * 3; f.vx *= 0.99;
      g.save(); g.translate(f.x, f.y); g.globalAlpha = clamp(f.life * 2, 0, 1); const z = sc0 * 0.9;
      if (f.k === 'c') { g.rotate(f.r + now / 200); g.scale(z, z * Math.abs(Math.cos(now / 120 + f.r))); g.beginPath(); g.arc(0, 0, 3, 0, TAU); g.fillStyle = '#ffd34d'; g.fill(); g.strokeStyle = '#7a520a'; g.lineWidth = 0.8; g.stroke(); }
      else if (f.k === 'g') { g.rotate(f.r + now / 300); g.scale(z, z); g.beginPath(); g.moveTo(0, -3.5); g.lineTo(2.6, 0); g.lineTo(0, 3.5); g.lineTo(-2.6, 0); g.closePath(); g.fillStyle = bestCol; g.fill(); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 0.6; g.stroke(); }
      else { g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(${brgb},.8)`; g.beginPath(); g.arc(0, 0, sc0 * 0.9, 0, TAU); g.fill(); }
      g.restore();
    }
    if (k > 0 && t < 0.95) { g.fillStyle = `rgba(${brgb},${(0.95 - t) * 1.6})`; g.fillRect(0, 0, W_, H_); }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  setTimeout(() => sfx('chest'), 480);
  if (_lastLootBest >= 3) setTimeout(() => sfx('level'), 650);
};

/* ---------------- Startbildschirm ---------------- */
const _x_updateMenu = updateMenu;
updateMenu = function () {
  _x_updateMenu();
  const b = $('btnEndless'); if (!b) return;
  const ok = endlessUnlocked(), best = ST().bestEndless;
  b.disabled = !ok;
  b.innerHTML = ok ? `{tree} Yggdrasils Tiefe${best ? ` <small>Rekord: ${best}</small>` : ' <small>Endlos</small>'}` : `{lock} Yggdrasils Tiefe <small>ab Kapitel ${ENDLESS_REQ}</small>`;
  questsBadge();
};
if ($('btnEndless')) $('btnEndless').onclick = () => { if (endlessUnlocked()) startEndless(); else toastMenu(`Schließe Kapitel ${ENDLESS_REQ} ab, um Yggdrasils Tiefe freizuschalten.`); };
$('btnStats').onclick = () => openStats();
$('btnSave').onclick = () => openSaveIO();

/* ---------------- Tagestruhen ---------------- */
const _x_validChest = validChest;
validChest = function (id) { if (typeof id === 'number' && (id % 1000 === 4 || id % 1000 === 5)) return true; return _x_validChest(id); };
const _x_chestDef = chestDef;
chestDef = function (id) {
  const b = id % 1000;
  if (b === 4 || b === 5) {
    const lc = Math.floor(id / 1000), big = b === 5;
    return { id: b, tier: big ? 3 : 2, name: big ? 'Große Tagestruhe' : 'Tagestruhe', rolls: big ? 5 : 3, price: 0, cur: 'gems', col: big ? '#ffb85a' : '#6ad8c8', rc: big ? 3 : 2,
      minRar: big ? 2 : 1, luck: big ? 0.3 : 0.15, guaranteed: true, daily: true, lootCh: lc || Math.max(1, save.unlocked) };
  }
  return _x_chestDef(id);
};
const DAILY_OUTFITS = ['dawn', 'dusk'];
const _x_rollChest2 = rollChest;
rollChest = function (id) {
  const D = chestDef(id); let loot = _x_rollChest2(id);
  if (D.daily) {
    const missing = DAILY_OUTFITS.filter(o => !save.outfits.includes(o));
    if (missing.length && Math.random() < (D.id === 5 ? 0.3 : 0.06)) loot = [{ k: 'outfit', id: missing[0] }].concat(loot);
    loot.push({ k: 'gems', n: D.id === 5 ? 25 : 8 }); loot = mergeLoot(loot);
  }
  return loot;
};
const _x_applyLoot2 = applyLoot;
applyLoot = function (list) {
  for (const l of list) if (l.k === 'outfit' && !save.outfits.includes(l.id)) { save.outfits.push(l.id); ST().outfitsFound++; }
  _x_applyLoot2(list.filter(l => l.k !== 'outfit'));
};
const _dwarfImg = {};
function dwarfURL(id, size = 72) {
  const key = id + size; if (_dwarfImg[key]) return _dwarfImg[key];
  const c = document.createElement('canvas'); c.width = c.height = size * 2; const g = c.getContext('2d');
  drawDwarf(g, size, size * 1.25, 1, size / 26, OUTFIT[id], { t: 0, weapon: null });
  return (_dwarfImg[key] = c.toDataURL());
}
const _x_lootCard = lootCard;
lootCard = function (l, i) {
  if (l.k !== 'outfit') return _x_lootCard(l, i);
  const o = OUTFIT[l.id];
  return `<div class="loot r${o.rar} oLoot" style="animation-delay:${0.55 + i * 0.12}s"><img src="${dwarfURL(o.id)}" class="dimg"><b>${o.name}</b><span class="small">${RARITY[o.rar].name}es Outfit · exklusiv!</span></div>`;
};

/* ---------------- Tägliche Aufgaben ---------------- */
const QUEST_POOL = [
  { type: 'kill', txt: n => `Besiege ${n} Gegner`, need: u => 30 + u * 5 },
  { type: 'rooms', txt: n => `Durchquere ${n} Räume`, need: () => 10 },
  { type: 'elite', txt: n => `Besiege ${n} Elite-Gegner`, need: () => 2 },
  { type: 'boss', txt: () => 'Besiege einen Boss oder Champion', need: () => 1 },
  { type: 'gold', txt: n => `Sammle ${fmt(n)} Gold in Läufen`, need: u => 150 * u + 150 },
  { type: 'chest', txt: n => `Öffne ${n} Truhen`, need: () => 2 },
  { type: 'runs', txt: n => `Spiele ${n} Läufe`, need: () => 2 },
  { type: 'endless', txt: n => `Erreiche Tiefe ${n} in Yggdrasils Tiefe`, need: () => 5, cond: () => endlessUnlocked() },
];
function dayKey() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
function questsFresh() {
  const k = dayKey();
  if (save.daily && save.daily.day === k && Array.isArray(save.daily.q)) return save.daily;
  let seed = 0; for (const ch of k) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const rng = mulberry32(seed), pool = QUEST_POOL.filter(q => !q.cond || q.cond()), q = [];
  while (q.length < 3 && pool.length) { const i = Math.floor(rng() * pool.length), d = pool.splice(i, 1)[0]; q.push({ type: d.type, need: d.need(save.unlocked), have: 0, claimed: false }); }
  save.daily = { day: k, q, bonus: false };
  persist();
  return save.daily;
}
function questDef(t) { return QUEST_POOL.find(q => q.type === t); }
function questEvent(type, n, e) {
  const D = questsFresh(); let changed = false;
  for (const q of D.q) {
    if (q.have >= q.need) continue;
    let add = 0;
    if (q.type === type) add = n;
    if (type === 'kill' && e) { if (q.type === 'elite' && e.elite) add = 1; if (q.type === 'boss' && (e.boss || e.champ) && e.type !== 'mirror') add = 1; }
    if (type === 'rooms' && q.type === 'runs') add = 1;
    if (!add) continue;
    if (q.type === 'endless') q.have = Math.max(q.have, Math.min(q.need, n)); else q.have = Math.min(q.need, q.have + add);
    changed = true;
    if (q.have >= q.need && run && state === 'play') toast(`{quest} Tagesaufgabe erfüllt: ${questDef(q.type).txt(q.need)}`, '#9be070');
  }
  if (changed && !run) persist();
}
const _x_rollChest3 = rollChest;
rollChest = function (id) { const D = chestDef(id); if (!D.daily) questEvent('chest', 1); return _x_rollChest3(id); };
function questsReady() { const D = questsFresh(); return D.q.filter(q => q.have >= q.need && !q.claimed).length + (D.q.every(q => q.claimed) && !D.bonus ? 1 : 0); }
function questsBadge() {
  const b = $('btnQuests'); if (!b) return;
  const D = questsFresh(), done = D.q.filter(q => q.have >= q.need).length, r = questsReady();
  b.innerHTML = `{quest} Aufgaben <small>${done}/${D.q.length}</small>${r ? `<i class="dot">${r}</i>` : ''}`;
}
function openQuests() {
  const D = questsFresh();
  const now = new Date(), mid = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1), left = Math.max(0, mid - now) / 1000;
  const rows = D.q.map((q, i) => {
    const f = q.have / q.need, ok = q.have >= q.need;
    return `<div class="quest${q.claimed ? ' claimed' : ok ? ' ready' : ''}"><div class="qtop"><span>${questDef(q.type).txt(q.need)}</span>${chestCanvas(4, 54, 44)}</div>
      <div class="pbar"><i style="width:${f * 100}%"></i><em>${q.type === 'gold' ? fmt(q.have) + ' / ' + fmt(q.need) : q.have + ' / ' + q.need}</em></div>
      ${q.claimed ? '<div class="small center">{check} Abgeholt</div>' : ok ? `<button class="btn gold" data-claim="${i}">{chest} Tagestruhe abholen</button>` : ''}</div>`;
  }).join('');
  const allC = D.q.every(q => q.claimed);
  const html = `<div class="hint center">Drei einfache Aufgaben pro Tag – sie zählen ganz nebenbei beim Spielen. Belohnung: <b style="color:#6ad8c8">Tagestruhen</b>, die es nur hier gibt!</div>
    ${rows}
    <div class="quest bonus${D.bonus ? ' claimed' : allC ? ' ready' : ''}"><div class="qtop"><span>{star} Alle 3 Aufgaben abgeschlossen<br><small>Große Tagestruhe – Chance auf exklusive Outfits!</small></span>${chestCanvas(5, 64, 52)}</div>
      ${D.bonus ? '<div class="small center">{check} Abgeholt</div>' : allC ? '<button class="btn gold" id="qBonus">{chest} Große Tagestruhe öffnen</button>' : `<div class="small center">${D.q.filter(q => q.claimed).length} / 3 abgeholt</div>`}</div>
    <div class="small center" style="opacity:.75">{clock} Neue Aufgaben in ${Math.floor(left / 3600)} h ${Math.floor(left / 60) % 60} min</div>`;
  showPanel('{quest} Tagesaufgaben', html, [{ label: '{check} Schließen', cls: 'green', fn: () => { hidePanel(); updateMenu(); } }]);
  paintCanvases($('panelBody'));
  $('panelBody').querySelectorAll('[data-claim]').forEach(b => b.onclick = () => {
    const q = D.q[+b.dataset.claim]; if (q.claimed || q.have < q.need) return;
    q.claimed = true; ST().quests++; persist(); openChest(4, openQuests);
  });
  if ($('qBonus')) $('qBonus').onclick = () => { if (D.bonus) return; D.bonus = true; persist(); openChest(5, openQuests); };
}
function questsRender() {
  const body = $('pageBody'); if (!body) return;
  const d = document.createElement('div'); d.className = 'dailyInfo';
  d.innerHTML = `<div class="sec">{quest} Tagestruhen</div><div class="row">${chestCanvas(4, 70, 56)}${chestCanvas(5, 70, 56)}<span class="grow small">Gibt es nur als Belohnung für Tagesaufgaben. Große Tagestruhen können exklusive Outfits enthalten.</span><button class="btn small gold" id="dqOpen">Aufgaben</button></div>`;
  body.appendChild(d); paintCanvases(d); $('dqOpen').onclick = openQuests;
}
questsFresh();

/* ---------------- Garderobe mit Seltenheiten ---------------- */
function outfitPrice(o) { return { gems: o.cost, runes: o.runes || 0, mine: o.mine || 0 }; }
renderWardrobe = function () {
  const list = OUTFITS.slice().sort((a, b) => a.rar - b.rar || a.cost - b.cost);
  const cards = list.map(o => {
    const own = save.outfits.includes(o.id), worn = save.outfit === o.id, pr = outfitPrice(o), R_ = RARITY[o.rar];
    const lockMine = pr.mine && save.mineLv < pr.mine, can = save.gems >= pr.gems && save.runes >= pr.runes && !lockMine;
    let act;
    if (worn) act = '<span class="badge">GETRAGEN</span>';
    else if (own) act = `<button class="btn green" data-wear="${o.id}">Anziehen</button>`;
    else if (o.daily) act = '<span class="small dq">{quest} Nur aus Großen Tagestruhen</span>';
    else if (lockMine) act = `<span class="small dq">{lock} Ab Minenstufe ${pr.mine}</span>`;
    else act = `<button class="btn blue" data-buyo="${o.id}" ${can ? '' : 'disabled'}>{gem} ${fmt(pr.gems)}${pr.runes ? ` · {rune} ${pr.runes}` : ''}</button>`;
    return `<div class="ocard r${o.rar}${worn ? ' eq' : ''}${!own ? ' notown' : ''}" style="--rc:${R_.col}"><span class="orar" style="color:${R_.col}">${R_.name}</span><canvas class="ocv" width="120" height="120" data-o="${o.id}"></canvas><b style="color:${R_.col}">${o.name}</b><span class="small">${o.bonusTxt}</span>${act}</div>`;
  }).join('');
  pageSet('{helmet} Garderobe', `<div class="hint center">Outfits gibt es in allen Seltenheiten – von Gewöhnlich bis Mythisch. Ihre Boni gelten immer, wenn du sie trägst.</div><div class="ogrid">${cards}</div>`);
  $('pageBody').querySelectorAll('[data-wear]').forEach(b => b.onclick = () => { save.outfit = b.dataset.wear; persist(); sfx('buy'); renderPage(); });
  $('pageBody').querySelectorAll('[data-buyo]').forEach(b => b.onclick = () => {
    const o = OUTFIT[b.dataset.buyo], pr = outfitPrice(o);
    if (save.gems < pr.gems || save.runes < pr.runes || (pr.mine && save.mineLv < pr.mine)) return;
    save.gems -= pr.gems; save.runes -= pr.runes; save.outfits.push(o.id); save.outfit = o.id; persist(); sfx('loot'); updateMenu(); renderPage();
  });
};
const _x_drawDwarf = drawDwarf;
drawDwarf = function (g, x, y, face, sc, o, st) {
  if (o && o.rar === 4) {
    const t = (st && st.t) || 0;
    g.save(); g.translate(x, y - 6 * sc); g.globalCompositeOperation = 'lighter';
    const rg = g.createRadialGradient(0, 0, 2 * sc, 0, 0, 30 * sc); rg.addColorStop(0, `rgba(${hexRgb(o.glow)},${0.28 + Math.sin(t * 3) * 0.08})`); rg.addColorStop(1, `rgba(${hexRgb(o.glow)},0)`);
    g.fillStyle = rg; g.fillRect(-30 * sc, -30 * sc, 60 * sc, 60 * sc);
    g.strokeStyle = `rgba(${hexRgb(o.glow)},.55)`; g.lineWidth = 1.2 * sc;
    for (let i = 0; i < 3; i++) { const a = t * 1.5 + i * TAU / 3; g.beginPath(); g.arc(Math.cos(a) * 20 * sc, Math.sin(a) * 8 * sc + 6 * sc, 1.6 * sc, 0, TAU); g.stroke(); }
    g.restore();
  }
  _x_drawDwarf(g, x, y, face, sc, o, st);
};
updateMenu();
