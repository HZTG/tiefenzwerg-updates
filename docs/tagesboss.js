'use strict';
/* ================= v2.5: Tagesboss – eigene Arena, Schwierigkeit passt sich an ================= */
const DB_TRIES = 3;
const DB_BOSSES = Object.keys(LORDS).map(Number).sort((a, b) => a - b); // alle Bosse mit eigenem Aussehen
const DB_MODS = {
  armor: { name: 'Gepanzert', txt: '+25 % Boss-Leben', hp: 1.25 },
  rage: { name: 'Wütend', txt: '+15 % Boss-Schaden', dmg: 1.15 },
  swift: { name: 'Flink', txt: '+25 % Boss-Tempo', spd: 1.25 },
  rich: { name: 'Großzügig', txt: '+50 % Juwelen-Belohnung', gem: 1.5 },
  horde: { name: 'Rudelführer', txt: 'Mehr Gegner in Runde 1 und 2', horde: true },
};
const DB_MOD_IDS = Object.keys(DB_MODS);
function dbMod() { return DB_MODS[dbState().mod] || DB_MODS.armor; }

function dbSeed(k) { let s = 0; for (const ch of k) s = (s * 31 + ch.charCodeAt(0)) >>> 0; return s; }
function dbState() {
  const k = dayKey();
  if (!save.dboss || save.dboss.day !== k) {
    const prev = save.dboss || {};
    const rng = mulberry32(dbSeed(k) ^ 0x5bd1e995);
    save.dboss = { day: k, tries: DB_TRIES, won: false, boss: DB_BOSSES[Math.floor(rng() * DB_BOSSES.length)], mod: DB_MOD_IDS[Math.floor(rng() * DB_MOD_IDS.length)],
      wins: prev.wins || 0, best: prev.best || 0 };
    persist();
  }
  if (!DB_MODS[save.dboss.mod]) { save.dboss.mod = DB_MOD_IDS[dbSeed(k) % DB_MOD_IDS.length]; delete save.dboss.title; }
  return save.dboss;
}
/* Stufe: Kapitel-Fortschritt + Minenstufe + bisherige Tagesboss-Siege */
function dbLevel() {
  const D = dbState();
  return 1 + (save.unlocked - 1) * 4 + Math.floor((save.mineLv || 1) / 3) + Math.min(30, D.wins);
}
function dbEffCh() { const D = dbState(); return (save.unlocked - 1) + Math.min(3, D.wins * 0.12); }
function dbReward(L) { return { gems: Math.round((40 + L * 3) * (dbMod().gem || 1)), gold: 300 + L * 120, coins: 2, chest: 5 }; }
function dbArena(bch) {
  const B = CHAPTERS[bch - 1];
  return Object.assign({}, B, { name: 'Arena der Ahnen', short: 'Ahnen-Arena', floor: '#54443a', wall: '#1a120d', rock: '#7d6a58',
    accent: '#ffcf6b', glow: '#ffd88a', dark: 'rgba(10,6,3,0.5)', boss: B.boss });
}

let dbPending = null;
function startDaily() {
  const D = dbState();
  if (D.won || D.tries <= 0) return;
  D.tries--; persist();
  const L = dbLevel();
  dbPending = { lvl: L, c: dbEffCh(), boss: D.boss, mod: dbMod() };
  startRun(D.boss);
  levelQueue += 2;
  if (!save.up.bragi) setTimeout(() => { if (state === 'play' && levelQueue > 0) showLevelUp(); }, 650);
  toast(`{skull} Tagesboss: ${CHAPTERS[D.boss - 1].boss} – Stufe ${L}`, '#ff9a6a');
}
/* makePlayer läuft in startRun nach dem Anlegen von run, aber vor dem ersten Raum */
const _tb_makePlayer = makePlayer;
makePlayer = function () {
  if (dbPending && run && !run.daily) {
    run.daily = dbPending; dbPending = null;
    CH = dbArena(run.daily.boss);
  }
  const r = _tb_makePlayer();
  if (run && run.daily && !run.daily.pf) {
    const b = baseStats(), c = run.daily.c;
    const dps = b.atk * b.aspd * (1 + b.crit * (b.critMul - 1));
    const lvHp = 3000 * (1 + c * 0.85) * 1.8 * 1.35, lvDmg = 85 * (1 + c * 0.4) * 1.32 * 1.3;
    run.daily.pf = {
      hp: clamp(Math.sqrt(dps * 75 / lvHp), 0.65, 1.7),
      dmg: clamp(Math.sqrt((b.hp * 0.14 / 0.8) / lvDmg), 0.65, 1.5),
    };
  }
  return r;
};
const _tb_rk = rk;
rk = function () { if (run && run.daily) return [0, 1, 5, 10][run.room] || 10; return _tb_rk(); };
const _tb_moreRooms = moreRooms;
moreRooms = function () { if (run && run.daily) return run.room < 3; return _tb_moreRooms(); };
const _tb_diffMult = diffMult;
diffMult = function () {
  if (!run || !run.daily) return _tb_diffMult();
  const c = run.daily.c, pf = run.daily.pf || { hp: 1, dmg: 1 }, rf = [1, 1.25, 1.5, 1.8][run.room] || 1.8;
  const lvl = 1 + Math.min(30, (dbState().wins || 0)) * 0.03;
  return { hp: (1 + c * 0.85) * rf * 1.35 * pf.hp * lvl, dmg: (1 + c * 0.4) * (1 + run.room * 0.08) * 1.3 * pf.dmg * (1 + (lvl - 1) * 0.5) };
};
const _tb_spawnLord = spawnLord;
spawnLord = function () {
  const e = _tb_spawnLord();
  if (run && run.daily) { const M = run.daily.mod || {}; e.maxHp *= 1.1 * (M.hp || 1); e.hp = e.maxHp; e.dmg *= M.dmg || 1; e.speed *= M.spd || 1; e.daily = true; }
  return e;
};
/* Arena-Boden: goldene Einlegearbeit, Ahnen-Runenkreis, Wappenschilde */
const _tb_spawnChampion = spawnChampion;
spawnChampion = function () {
  const e = _tb_spawnChampion();
  if (run && run.daily) { const M = run.daily.mod || {}; e.maxHp *= M.hp || 1; e.hp = e.maxHp; e.dmg *= M.dmg || 1; e.speed *= M.spd || 1; }
  return e;
};
const _tb_buildRoom = buildRoom;
buildRoom = function () {
  _tb_buildRoom();
  if (run && run.daily && run.daily.mod && run.daily.mod.horde && run.room <= 2) {
    const pool = CH.enemies.slice(0, 4);
    for (let i = 0; i < (run.room === 1 ? 5 : 3); i++) { const s = findSpawn(); spawnEnemy(pick(pool), s.x, s.y); }
  }
};
const _tb_renderFloor = renderFloor;
renderFloor = function () {
  const c = _tb_renderFloor();
  if (!run || !run.daily) return c;
  const g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0);
  const rng = mulberry32(run.room * 77 + 3), cx = W / 2, cy = R.y + R.h / 2;
  g.save();
  g.strokeStyle = 'rgba(255,207,107,.55)'; g.lineWidth = 3; g.strokeRect(R.x + 10, R.y + 10, R.w - 20, R.h - 20);
  g.strokeStyle = 'rgba(255,207,107,.25)'; g.lineWidth = 1.5; g.strokeRect(R.x + 18, R.y + 18, R.w - 36, R.h - 36);
  if (run.room === 3) rmRuneCircle(g, cx, cy - 60, 170, rng, 0.35);
  else rmRuneCircle(g, cx, cy, 120, rng, 0.22);
  const shield = (x, y, col) => {
    g.save(); g.translate(x, y);
    g.beginPath(); g.arc(0, 0, 17, 0, TAU); g.fillStyle = col; g.fill(); g.lineWidth = 3; g.strokeStyle = '#c9a24a'; g.stroke();
    g.beginPath(); g.moveTo(-17, 0); g.lineTo(17, 0); g.moveTo(0, -17); g.lineTo(0, 17); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.stroke();
    g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fillStyle = '#e8d08a'; g.fill(); g.restore();
  };
  const cols = ['#7a2020', '#20406a', '#2a5a2a', '#5a2a6a'];
  [[R.x + 34, R.y + 34], [R.x + R.w - 34, R.y + 34], [R.x + 34, R.y + R.h - 34], [R.x + R.w - 34, R.y + R.h - 34]].forEach(([x, y], i) => shield(x, y, cols[i]));
  g.restore();
  return c;
};

/* Ergebnis: Kapitel-Fortschritt bleibt unberührt, Tagesbelohnung kommt dazu */
const _tb_endRun = endRun;
endRun = function (win) {
  if (!run || !run.daily) return _tb_endRun(win);
  const had = save.cleared[run.ch], un = save.unlocked;
  save.cleared[run.ch] = true; // kein „Erstes Mal“-Bonus und keine Freischaltung
  _tb_endRun(win);
  if (had) save.cleared[run.ch] = had; else delete save.cleared[run.ch];
  save.unlocked = un;
  const D = dbState();
  if (win && !D.won) {
    const rw = dbReward(run.daily.lvl);
    D.won = true; D.wins++; D.best = Math.max(D.best || 0, run.daily.lvl);
    save.gems += rw.gems; save.gold += rw.gold; save.slotCoins = (save.slotCoins || 0) + rw.coins; save.pending.push(rw.chest);
    lastReward.daily = rw;
  }
  persist();
};
const _tb_showResult = showResult;
showResult = function (win) {
  _tb_showResult(win);
  if (!run || !run.daily) return;
  const head = $('panelBody').querySelector('.reward'), rw = lastReward.daily;
  if (head) head.innerHTML = win ? `{skull} Tagesboss bezwungen! <span style="color:#ffcf6b">Stufe ${run.daily.lvl}</span>` : `Tagesboss nicht besiegt`;
  if (win && rw) {
    const box = document.createElement('div'); box.className = 'dbReward';
    box.innerHTML = `<div class="sec">{crown} Tagesbelohnung</div>
      <div class="dbRw">${chestCanvas(rw.chest, 74, 58)}<span><b>Große Tagestruhe</b><br><span class="small">kann exklusive Outfits enthalten</span></span></div>
      <div class="dbRw"><span class="pill">{gem} +${rw.gems}</span><span class="pill">{gold} +${fmt(rw.gold)}</span><span class="pill">${slotCoinIc()} +${rw.coins} Glücksmünzen</span></div>
      <div class="small center">Morgen wartet ein neuer Tagesboss – eine Stufe stärker.</div>`;
    $('panelBody').prepend(box); paintCanvases(box);
  }
  $('panelTitle').textContent = win ? 'Tagesboss besiegt!' : 'Ergebnis';
};
const _tb_playerDied = playerDied;
playerDied = function () {
  _tb_playerDied();
  if (!run || !run.daily) return;
  const head = $('panelBody').querySelector('.reward'), D = dbState();
  if (head) head.innerHTML = `{skull} Tagesboss – gefallen in Runde ${run.room}/4<br><span class="small">Verbleibende Versuche heute: ${D.tries}</span>`;
};
function slotCoinIc() { return '{lcoin}'; }
