'use strict';
/* =====================================================================
   6.6 Paket H
   1) Waffen-Vorschau: Wurf-Animation + Tempo im Waffen-Detail
   2) Tagesaufgaben: 5 statt 3, größere Ziele, neue Aufgabentypen
   3) Schmiede: Unter-Reiter, Boss-Waffen sortiert & eingeklappt
   4) Tutorial im ersten Lauf + Menü-Rundgang + Spielhilfe
   ===================================================================== */

/* ---------------- 1) Waffen-Vorschau ---------------- */
const WH = { cv: null, it: null, shots: [], fx: [], cd: 0.3, last: 0, throwT: 0, hitT: 0, nums: [] };
const WH_W = 300, WH_H = 112, WH_DW = { x: 46, y: 80 }, WH_TG = { x: 254, y: 74 };
function whRate(it) { const wt = WTYPES[it.type]; return 1.5 * (1 + ((save.up && save.up.spd) || 0) * 0.05) * wt.aspd; }
function whProjName(wt) { return wt.proj === 'orb' ? 'Magiekugel' : wt.proj === 'bolt' ? 'Bolzen' : wt.proj === 'bomb' ? 'Bogenwurf' : wt.boomer ? 'Bumerang' : 'Wurfwaffe'; }
function whFire() {
  const it = WH.it, wt = WTYPES[it.type], cnt = wt.count || 1, spd = Math.min(wt.spd, 620) * 0.8;
  const base = Math.atan2(WH_TG.y - WH_DW.y + 4, WH_TG.x - WH_DW.x), dT = Math.hypot(WH_TG.x - WH_DW.x, WH_TG.y - WH_DW.y);
  for (let c = 0; c < cnt; c++) {
    const a = base + (cnt > 1 ? (c - (cnt - 1) / 2) * 0.22 : 0);
    let life = wt.boomer ? 1.6 : 1.2; if (wt.proj === 'bomb') life = clamp(dT / spd, 0.3, 1.4);
    WH.shots.push({ x: WH_DW.x + 10, y: WH_DW.y - 14, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r: wt.proj === 'orb' ? 9 : wt.proj === 'bolt' ? 6 : wt.proj === 'bomb' ? 10 : 8,
      spin: 0, kind: it.type, life, life0: life, t: 0, out: 0.42, back: false, hit: new Set(), dm: 1, bomb: wt.proj === 'bomb', homing: !!wt.homing, pierce: !!wt.pierce, bounce: 0, rico: 0 });
  }
  WH.throwT = 0.15;
}
function whHit(s) {
  const wt = WTYPES[s.kind];
  WH.hitT = 0.25; const dmg = Math.round(100 * weaponPower(WH.it));
  WH.nums.push({ x: WH_TG.x + rand(-10, 10), y: WH_TG.y - 30, t: 0, n: dmg });
  for (let i = 0; i < 8; i++) { const a = rand(0, TAU), v = rand(40, 120); WH.fx.push({ x: s.x, y: s.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, c: wt.col || RARITY[WH.it.rar].col }); }
  if (wt.aoe || s.bomb) WH.fx.push({ ring: true, x: WH_TG.x, y: WH_TG.y, t: 0, r: (wt.aoe ? wt.aoe.r : 50) * 0.5, c: wt.col || '#ffb050' });
}
function whStep(dt) {
  const it = WH.it; if (!it) return;
  WH.cd -= dt; WH.throwT = Math.max(0, WH.throwT - dt); WH.hitT = Math.max(0, WH.hitT - dt);
  if (WH.cd <= 0) { whFire(); WH.cd += 1 / whRate(it); if (WH.cd < 0) WH.cd = 0.05; }
  for (let i = WH.shots.length - 1; i >= 0; i--) {
    const s = WH.shots[i]; s.t += dt; s.spin += dt * 14;
    if (s.homing && !s.bomb) { const a = Math.atan2(WH_TG.y - s.y, WH_TG.x - s.x), sp = Math.hypot(s.vx, s.vy), cur = Math.atan2(s.vy, s.vx); let d = a - cur; d = Math.atan2(Math.sin(d), Math.cos(d)); const na = cur + clamp(d, -dt * 5, dt * 5); s.vx = Math.cos(na) * sp; s.vy = Math.sin(na) * sp; }
    if (WTYPES[s.kind].boomer && s.t > s.out) { const a = Math.atan2(WH_DW.y - 14 - s.y, WH_DW.x - s.x), sp = Math.hypot(s.vx, s.vy); s.vx += (Math.cos(a) * sp - s.vx) * Math.min(1, dt * 6); s.vy += (Math.sin(a) * sp - s.vy) * Math.min(1, dt * 6); if (Math.hypot(WH_DW.x - s.x, WH_DW.y - 14 - s.y) < 12) { WH.shots.splice(i, 1); continue; } }
    s.x += s.vx * dt; s.y += s.vy * dt;
    const hitNow = s.bomb ? s.t >= s.life0 : Math.hypot(s.x - WH_TG.x, s.y - (WH_TG.y - 14)) < 20;
    if (hitNow && !s.hit.has('t')) { s.hit.add('t'); whHit(s); if (!s.pierce && !WTYPES[s.kind].boomer) { WH.shots.splice(i, 1); continue; } }
    if (s.x > WH_W + 30 || s.x < -30 || s.t > 3) WH.shots.splice(i, 1);
  }
  for (let i = WH.fx.length - 1; i >= 0; i--) { const f = WH.fx[i]; f.t += dt; if (!f.ring) { f.x += f.vx * dt; f.y += f.vy * dt; } if (f.t > 0.4) WH.fx.splice(i, 1); }
  for (let i = WH.nums.length - 1; i >= 0; i--) { const n = WH.nums[i]; n.t += dt; n.y -= dt * 30; if (n.t > 0.8) WH.nums.splice(i, 1); }
}
function whDraw() {
  const it = WH.it, now = performance.now() / 1000, dt = Math.min(0.05, now - (WH.last || now)); WH.last = now;
  whStep(dt);
  ctx.save(); ctx.setTransform(DPR * scale, 0, 0, DPR * scale, 0, 0);
  ctx.beginPath(); ctx.rect(0, 0, WH_W, WH_H); ctx.clip();
  const g = ctx.createLinearGradient(0, 0, 0, WH_H); g.addColorStop(0, '#2a1c12'); g.addColorStop(1, '#120c08'); ctx.fillStyle = g; ctx.fillRect(0, 0, WH_W, WH_H);
  ctx.fillStyle = 'rgba(255,220,160,.05)'; for (let x = 0; x < WH_W; x += 30) ctx.fillRect(x, 88, 28, 24);
  ctx.strokeStyle = 'rgba(255,220,160,.08)'; ctx.lineWidth = 1; ln(ctx, 0, 88, WH_W, 88);
  // Zielscheibe auf Strohpuppe
  const sh = WH.hitT > 0 ? Math.sin(WH.hitT * 60) * 3 : 0;
  ctx.save(); ctx.translate(WH_TG.x + sh, WH_TG.y);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ell(ctx, 0, 12, 18, 5);
  ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 4; ln(ctx, 0, 12, 0, -10);
  ctx.beginPath(); ctx.arc(0, -16, 16, 0, TAU); ctx.lineWidth = 2; fs(ctx, '#e8d8b0', OL);
  ctx.fillStyle = '#d04a3a'; circ(ctx, 0, -16, 11); ctx.fillStyle = '#e8d8b0'; circ(ctx, 0, -16, 7); ctx.fillStyle = '#d04a3a'; circ(ctx, 0, -16, 3.4);
  if (WH.hitT > 0) { ctx.fillStyle = `rgba(255,255,255,${WH.hitT * 2.4})`; circ(ctx, 0, -16, 16); }
  ctx.restore();
  // Zwerg
  try { drawDwarf(ctx, WH_DW.x, WH_DW.y, 1, 1.25, outfitObj(), { t: time, throwing: WH.throwT, weapon: it.type, metal: RARITY[it.rar].metal, elem: it.elem }); } catch (e) { /* ignore */ }
  // Geschosse mit echter Zeichnung (kurz einen Spieler vortäuschen)
  const op = p; p = { x: WH_DW.x, y: WH_DW.y, rar: it.rar, metal: RARITY[it.rar].metal, elem: it.elem, skills: {}, wtype: it.type, face: 1, mods: {} };
  try { for (const s of WH.shots) { try { drawShot(s); } catch (e) { /* ignore */ } } } finally { p = op; }
  for (const f of WH.fx) { if (f.ring) { ctx.strokeStyle = f.c; ctx.globalAlpha = 1 - f.t / 0.4; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(f.x, f.y - 14, f.r * (0.4 + f.t * 1.6), 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; } else { ctx.fillStyle = f.c; ctx.globalAlpha = 1 - f.t / 0.4; circ(ctx, f.x, f.y, 2.2); ctx.globalAlpha = 1; } }
  ctx.font = '900 13px system-ui, sans-serif'; ctx.textAlign = 'center';
  for (const n of WH.nums) { ctx.globalAlpha = 1 - n.t / 0.8; ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.strokeText(n.n, n.x, n.y); ctx.fillStyle = '#ffe08a'; ctx.fillText(n.n, n.x, n.y); ctx.globalAlpha = 1; }
  ctx.restore();
  const c = WH.cv, gg = c.getContext('2d'), k = DPR * scale;
  gg.clearRect(0, 0, c.width, c.height); gg.drawImage(ctx.canvas, 0, 0, WH_W * k, WH_H * k, 0, 0, c.width, c.height);
}
function whLoop() {
  if (!WH.cv) return;
  if (!WH.cv.isConnected || state !== 'menu') { WH.cv = null; return; }
  const k = DPR * scale, w = Math.ceil(WH_W * k), h = Math.ceil(WH_H * k);
  let snap = null; try { snap = ctx.getImageData(0, 0, w, h); } catch (e) { /* ignore */ }
  try { whDraw(); } catch (e) { WH.cv = null; }
  if (snap) ctx.putImageData(snap, 0, 0);
  requestAnimationFrame(whLoop);
}
{
  const _wd = renderWeaponDetail;
  renderWeaponDetail = function (uid) {
    _wd.apply(this, arguments);
    try {
      const it = save.inv.find(i => i.uid === uid), wd = $('pageBody').querySelector('.wdetail'); if (!it || !wd) return;
      const wt = WTYPES[it.type], rate = whRate(it), eq = equippedItem(), er = eq && eq.uid !== it.uid ? whRate(eq) : 0, diff = er ? Math.round((rate / er - 1) * 100) : 0;
      const d = document.createElement('div'); d.className = 'whPrev';
      d.innerHTML = `<div class="whHead">{speed} Wurf-Vorschau</div><canvas class="whCv" width="${WH_W * 2}" height="${WH_H * 2}"></canvas>
        <div class="whInfo"><span><b>${rate.toFixed(2)}</b> Würfe/s</span><span>${whProjName(wt)}${wt.count ? ` ×${wt.count}` : ''}</span><span>Flug ${wt.spd}</span>
        ${er ? `<span class="${diff > 0 ? 'up' : diff < 0 ? 'dn' : ''}">${diff > 0 ? '+' : ''}${diff} % Tempo ggü. ausgerüstet</span>` : '<span class="up">ausgerüstet</span>'}</div>`;
      wd.after(d);
      const was = !!WH.cv; Object.assign(WH, { cv: d.querySelector('canvas'), it, shots: [], fx: [], nums: [], cd: 0.25, last: 0 }); if (!was) requestAnimationFrame(whLoop);
    } catch (e) { /* ignore */ }
  };
}

/* ---------------- 2) Tagesaufgaben: länger & abwechslungsreicher ---------------- */
const DQ_N = 5;
{
  const set = (type, need) => { const q = QUEST_POOL.find(o => o.type === type); if (q) q.need = need; };
  set('kill', u => 60 + u * 8); set('rooms', () => 20); set('elite', () => 4); set('gold', u => 300 * u + 300);
  set('chest', () => 4); set('runs', () => 3); set('endless', () => 10);
  const b = QUEST_POOL.find(o => o.type === 'boss'); if (b) { b.txt = n => n > 1 ? `Besiege ${n} Bosse oder Champions` : 'Besiege einen Boss oder Champion'; b.need = () => 2; }
  QUEST_POOL.push(
    { type: 'gems', txt: n => `Sammle ${n} Juwelen in Läufen`, need: u => 30 + u * 4 },
    { type: 'zone', txt: n => `Nutze ${n} Segen (Pilzring, Bifröst, Perle, Sonnenuhr …)`, need: () => 3 },
    { type: 'level', txt: n => `Erreiche Stufe ${n} in einem Lauf`, need: u => Math.min(16, 8 + Math.floor(u / 3)) },
    { type: 'win', txt: n => `Schließe ${n} Level ab`, need: () => 1 },
  );
}
questsFresh = function () {
  const k = dayKey();
  if (save.daily && save.daily.day === k && Array.isArray(save.daily.q)) {
    const D = save.daily;
    if (D.q.length < DQ_N && !D.bonus) { // bestehenden Tag auf 5 Aufgaben auffüllen
      const pool = QUEST_POOL.filter(q => (!q.cond || q.cond()) && !D.q.some(o => o.type === q.type));
      while (D.q.length < DQ_N && pool.length) { const d = pool.splice(Math.floor(Math.random() * pool.length), 1)[0]; D.q.push({ type: d.type, need: d.need(save.unlocked), have: 0, claimed: false }); }
      persist();
    }
    return D;
  }
  let seed = 0; for (const ch of k) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const rng = mulberry32(seed), pool = QUEST_POOL.filter(q => !q.cond || q.cond()), q = [];
  while (q.length < DQ_N && pool.length) { const i = Math.floor(rng() * pool.length), d = pool.splice(i, 1)[0]; q.push({ type: d.type, need: d.need(save.unlocked), have: 0, claimed: false }); }
  save.daily = { day: k, q, bonus: false };
  persist();
  return save.daily;
};
questEvent = function (type, n, e) {
  const D = questsFresh(); let changed = false;
  for (const q of D.q) {
    if (q.have >= q.need) continue;
    let add = 0;
    if (q.type === type) add = n;
    if (type === 'kill' && e) { if (q.type === 'elite' && e.elite) add = 1; if (q.type === 'boss' && (e.boss || e.champ) && e.type !== 'mirror') add = 1; }
    if (type === 'rooms' && q.type === 'runs') add = 1;
    if (!add) continue;
    if (q.type === 'endless' || q.type === 'level') q.have = Math.max(q.have, Math.min(q.need, n)); else q.have = Math.min(q.need, q.have + add);
    changed = true;
    if (q.have >= q.need && run && state === 'play') toast(`{quest} Tagesaufgabe erfüllt: ${questDef(q.type).txt(q.need)}`, '#9be070');
  }
  if (changed && !run) persist();
};
{
  const _se = statsEndRun;
  statsEndRun = function (win) { _se.apply(this, arguments); try { questEvent('gems', lastReward.gems || 0); if (p) questEvent('level', p.level); } catch (e) { /* ignore */ } };
  for (const fn of ['shroomReward', 'bifrostHit', 'k2ClamReward', 'k2GiveBuff']) {
    const o = window[fn]; if (typeof o !== 'function') continue;
    window[fn] = function () { const r = o.apply(this, arguments); try { questEvent('zone', 1); } catch (e) { /* ignore */ } return r; };
  }
  // Stufenaufstieg im Lauf zählt direkt
  const _lu = showLevelUp;
  showLevelUp = function () { try { if (p) questEvent('level', p.level); } catch (e) { /* ignore */ } return _lu.apply(this, arguments); };
  const _oq = openQuests;
  openQuests = function () {
    const sp = showPanel, n = questsFresh().q.length;
    showPanel = function (t, html, b) {
      html = html.replace('Drei einfache Aufgaben pro Tag – sie zählen ganz nebenbei beim Spielen.', `${n} Aufgaben pro Tag – sie zählen ganz nebenbei beim Spielen.`)
        .replace('Alle 3 Aufgaben abgeschlossen', `Alle ${n} Aufgaben abgeschlossen`).replace(/(\d+) \/ 3 abgeholt/, `$1 / ${n} abgeholt`);
      return sp.call(this, t, html, b);
    };
    try { return _oq.apply(this, arguments); } finally { showPanel = sp; }
  };
}
/* Die Belohnungsfunktionen der Zonen werden auch intern über ihre globalen Namen aufgerufen – wer sie direkt referenziert, zählt so mit. */

/* ---------------- 3) Schmiede übersichtlicher ---------------- */
const FG_TABS = [
  { id: 'up', ic: '{up}', name: 'Veredeln' },
  { id: 'cast', ic: '{forge}', name: 'Gießen' },
  { id: 'boss', ic: '{crown}', name: 'Boss-Waffen' },
  { id: 'arm', ic: '{shield}', name: 'Rüstung' },
];
{
  const _rf = renderForge;
  renderForge = function () {
    _rf.apply(this, arguments);
    try {
      const body = $('pageBody'); body.classList.remove('fgOpen'); const kids = [...body.children]; let grp = null;
      const map = t => /Boss-Waffen/.test(t) ? 'boss' : /gießen/i.test(t) ? 'cast' : /Rüstungssets|Rüstungen/i.test(t) ? 'arm' : /Veredelung|Element/i.test(t) ? 'up' : null;
      for (const el of kids) {
        if (el.classList.contains('sec')) { const g = map(el.textContent); if (g) grp = g; }
        if (grp) el.dataset.fgg = grp; // 7.4.10: eigenes Merkmal – data-fg tragen schon die Upgrade-Knöpfe
      }
      // Kennzahlen je Reiter
      const sh = save.bshards || {};
      const bossReady = BW_KEYS.filter(k => { const B = BW[k]; return (sh[k] || 0) >= bwNeed(B.ref) && canPay(bwCost(B)); }).length;
      const upNext = ['weapon', 'armor'].filter(k => { const L = k === 'weapon' ? WEAPONS : ARMORS, n = L[save.forge[k] + 1]; return n && save.gems >= n.cost && !(n.mine && (save.mineLv || 1) < n.mine); }).length;
      const castOk = FORGE_CASTS.filter(F => !(F.ch && save.unlocked < F.ch) && canPay(F.cost)).length;
      const badge = { up: upNext, cast: castOk, boss: bossReady, arm: 0 };
      const has = id => body.querySelector(`[data-fgg="${id}"]`);
      let cur = save.fgTab && has(save.fgTab) ? save.fgTab : (bossReady ? 'boss' : 'up');
      const bar = document.createElement('div'); bar.className = 'fgTabs';
      bar.innerHTML = FG_TABS.filter(t => has(t.id)).map(t => `<button data-fgt="${t.id}" class="${t.id === cur ? 'on' : ''}">${t.ic}<span>${t.name}</span>${badge[t.id] ? `<i class="dot">${badge[t.id]}</i>` : ''}</button>`).join('');
      const hero = body.querySelector('.fgHero'); (hero || body.firstChild).after(bar);
      // Boss-Waffen sortieren: bereit → angefangen → besessen → Rest (eingeklappt)
      const rows = [...body.querySelectorAll('.fgBoss')];
      if (rows.length) {
        const info = rows.map(r => { const k = r.querySelector('[data-bw]').dataset.bw, B = BW[k], n = sh[k] || 0, need = bwNeed(B.ref), own = save.inv.some(i => i.type === k);
          return { r, k, score: (r.classList.contains('ready') ? 0 : n >= need ? 1 : n > 0 ? 2 : own ? 3 : 4), f: n / need }; });
        info.sort((a, b) => a.score - b.score || b.f - a.f);
        const anchor = rows[0].previousElementSibling; let last = anchor;
        info.forEach(o => { last.after(o.r); last = o.r; });
        const vis = info.filter(o => o.score < 3).length, rest = info.filter(o => o.score >= 3).slice(Math.max(0, 4 - vis));
        if (rest.length) {
          rest.forEach(o => o.r.classList.add('fgFold'));
          const more = document.createElement('button'); more.className = 'btn fgMore'; more.dataset.fgg = 'boss';
          more.textContent = `▾ ${rest.length} weitere Boss-Waffen zeigen`;
          more.onclick = () => { body.classList.toggle('fgOpen'); more.textContent = body.classList.contains('fgOpen') ? '▴ weniger zeigen' : `▾ ${rest.length} weitere Boss-Waffen zeigen`; };
          last.after(more);
        }
      }
      const show = id => { cur = id; save.fgTab = id; body.querySelectorAll('[data-fgg]').forEach(el => el.classList.toggle('fgHide', el.dataset.fgg !== id)); bar.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.fgt === id)); };
      bar.querySelectorAll('[data-fgt]').forEach(b => b.onclick = () => { sfx('click'); show(b.dataset.fgt); });
      show(cur);
    } catch (e) { /* ignore */ }
  };
}

/* ---------------- 4) Tutorial, Menü-Rundgang & Spielhilfe ---------------- */
const TUT_STEPS = [
  { id: 'move', txt: '{w_pick} Zieh den Finger über den Bildschirm, um zu laufen.', done: T => T.dist > 140 },
  { id: 'shoot', txt: '{sword} Bleib stehen – dein Zwerg wirft automatisch auf den nächsten Gegner!', done: T => T.kills >= 3 },
  { id: 'dodge', txt: '{skull} Rote Kreise, Linien und Ringe am Boden warnen vor Angriffen – rechtzeitig raus da!', done: T => T.t > 6 },
  { id: 'loot', txt: '{gold} Gold, Juwelen und Herzen sammelst du ein, indem du drüberläufst.', done: T => T.t > 6 || roomCleared },
  { id: 'door', txt: '{up} Raum geschafft! Lauf durch das Tor oben in den nächsten Raum.', when: () => roomCleared, done: T => T.room > T.room0 },
  { id: 'zone', txt: '{star} Leuchtende Kreise und Schätze am Boden geben Belohnungen – probier sie aus!', when: () => roomZones.some(z => !z.used || z.k2z), done: T => T.t > 7 },
  { id: 'boss', txt: '{crown} Im 5. Raum wartet ein Champion, im 10. der Boss des Levels. Besiege ihn, um das nächste Level freizuschalten!', when: () => run.room >= 3, done: T => T.t > 8 },
];
const TUT_TOUR = [
  { sel: '#btnPlay', txt: 'Hier tauchst du in das gewählte Level ab. Mit ‹ › wechselst du zwischen freigeschalteten Leveln.' },
  { sel: '[data-tab="armory"]', txt: 'Waffen: ausrüsten, verbessern, zerlegen – und in der Wurf-Vorschau sehen, wie schnell sie werfen.' },
  { sel: '[data-tab="chests"]', txt: 'Truhen: Gold, Juwelen, Waffenteile und neue Waffen. Viele auf einmal öffnen geht auch!' },
  { sel: '[data-tab="runes"]', txt: 'Runen: dauerhafte Boni. Gleiche Runen lassen sich verschmelzen.' },
  { sel: '[data-tab="power"]', txt: 'Götter: der Weltenbaum mit dauerhaften Verbesserungen für jeden Lauf.' },
  { sel: '[data-tab="wardrobe"]', txt: 'Garderobe: Outfits, Skins und Begleiter. Outfits mit passender Boss-Waffe ergeben ein Set.' },
  { sel: '#btnForge', txt: 'Schmiede: Boss-Waffen aus Splittern, Waffen gießen, Veredelung und Rüstung.' },
  { sel: '#btnQuests', txt: 'Tagesaufgaben: jeden Tag fünf Aufgaben mit Tagestruhen als Belohnung.' },
  { sel: '#modeEnd', txt: 'Tiefe & Tagesboss: weitere Spielmodi, sobald du weit genug bist. Viel Glück, Zwerg!' },
];
let TUT = null;
function tutActive() { return !!TUT; }
function tutStart(force) {
  save.tut = save.tut || {};
  if (!force && (save.tut.run || ST().runs > 0)) return;
  TUT = { i: 0, t: 0, dist: 0, kills: 0, lx: null, ly: null, room0: run ? run.room : 1, room: 1 };
}
function tutEl() {
  let d = $('tutCoach'); if (!d) { d = document.createElement('div'); d.id = 'tutCoach'; d.className = 'tutCoach hidden'; document.body.appendChild(d); }
  return d;
}
function tutTick(dt) {
  if (!TUT) return;
  const d = tutEl();
  if (!run || state !== 'play') { d.classList.add('hidden'); return; }
  const S = TUT_STEPS[TUT.i]; if (!S) { TUT = null; save.tut.run = 1; persist(); d.classList.add('hidden'); return; }
  if (S.when && !S.when()) { d.classList.add('hidden'); return; }
  TUT.t += dt; TUT.room = run.room;
  if (p) { if (TUT.lx != null) TUT.dist += Math.hypot(p.x - TUT.lx, p.y - TUT.ly); TUT.lx = p.x; TUT.ly = p.y; }
  if (d.dataset.step !== S.id) { d.dataset.step = S.id; d.innerHTML = `<b>Tipp ${TUT.i + 1}/${TUT_STEPS.length}</b><span>${S.txt}</span><button id="tutSkip">Überspringen</button>`; $('tutSkip').onclick = () => { TUT = null; save.tut.run = 1; persist(); d.classList.add('hidden'); }; }
  d.classList.remove('hidden');
  if (S.done(TUT)) { TUT.i++; TUT.t = 0; TUT.room0 = run.room; sfx('coin'); }
}
{
  const _sr = startRun;
  startRun = function (ch, endless) { const r = _sr.apply(this, arguments); try { if (!endless && !(run && run.daily)) tutStart(false); } catch (e) { /* ignore */ } return r; };
  const _up = update;
  update = function (dt) { _up.apply(this, arguments); try { tutTick(dt); } catch (e) { TUT = null; } };
  const _ke = killEnemy;
  killEnemy = function (e) { if (TUT) TUT.kills++; return _ke.apply(this, arguments); };
  const _er = endRun;
  endRun = function () {
    const r = _er.apply(this, arguments);
    try { const d = $('tutCoach'); if (d) d.classList.add('hidden'); if (TUT) { TUT = null; save.tut = save.tut || {}; save.tut.run = 1; } if (save.tut && save.tut.run && !save.tut.tour) save.tut.tourDue = 1; persist(); } catch (e) { /* ignore */ }
    return r;
  };
  const _um = updateMenu;
  updateMenu = function () {
    const r = _um.apply(this, arguments);
    try { if (save.tut && save.tut.tourDue && !save.tut.tour && state === 'menu' && $('panel').classList.contains('hidden') && !$('tourBox')) setTimeout(() => { if (state === 'menu' && $('panel').classList.contains('hidden') && curTab === 'home') tourStart(); }, 900); } catch (e) { /* ignore */ }
    return r;
  };
}
function tourStart() {
  if ($('tourBox')) return;
  save.tut = save.tut || {}; save.tut.tour = 1; save.tut.tourDue = 0; persist();
  const ov = document.createElement('div'); ov.id = 'tourBox'; ov.className = 'tourBox';
  ov.innerHTML = '<div class="tourRing"></div><div class="tourTip"><span class="tourTxt"></span><div class="tourBtns"><button class="btn small" id="tourSkip">Überspringen</button><button class="btn small gold" id="tourNext">Weiter</button></div></div>';
  document.body.appendChild(ov);
  let i = 0;
  const show = () => {
    let S = TUT_TOUR[i], el = S && document.querySelector(S.sel);
    while (S && (!el || !el.offsetParent)) { i++; S = TUT_TOUR[i]; el = S && document.querySelector(S.sel); }
    if (!S) { ov.remove(); typeof toastMenu === 'function' && toastMenu('Spielhilfe findest du jederzeit im Zahnrad-Menü.'); return; }
    const r = el.getBoundingClientRect(), ring = ov.querySelector('.tourRing'), tip = ov.querySelector('.tourTip');
    Object.assign(ring.style, { left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px' });
    ov.querySelector('.tourTxt').textContent = `${i + 1}/${TUT_TOUR.length} · ${S.txt}`;
    const below = r.top < window.innerHeight / 2;
    tip.style.top = below ? (r.bottom + 14) + 'px' : ''; tip.style.bottom = below ? '' : (window.innerHeight - r.top + 14) + 'px';
    $('tourNext').textContent = i === TUT_TOUR.length - 1 ? 'Los geht’s!' : 'Weiter';
  };
  ov.querySelector('#tourNext').onclick = () => { sfx('click'); i++; show(); };
  ov.querySelector('#tourSkip').onclick = () => { ov.remove(); };
  show();
}
const HELP = [
  ['{w_pick} Steuerung', 'Zieh den Finger irgendwo über den Bildschirm – dein Zwerg läuft in diese Richtung. Lässt du los, bleibt er stehen und wirft automatisch auf den nächsten Gegner. Laufen und Werfen wechseln sich also ab: ausweichen, stehen bleiben, treffen.'],
  ['{sword} Kampf', 'Jede Waffe hat Schaden, Tempo (Würfe pro Sekunde), Krit-Chance und eine Geschossart. Rote Markierungen am Boden kündigen Angriffe an. Beim Stufenaufstieg im Lauf wählst du eine von drei Fähigkeiten – sie gelten nur für diesen Lauf.'],
  ['{map} Level & Kapitel', 'Jedes Level hat 10 Räume: Raum 5 bewacht ein Champion, Raum 10 der Boss. Besiegst du den Boss, wird das nächste Level frei. Kapitel 1 (Level 1–20) führt unter den Berg, Kapitel 2 (Level 21–40) in die Welt nach der Götterdämmerung.'],
  ['{star} Besondere Orte', 'Pilzring: drin stehen → Stufe & Juwelen. Bifröst-Kreis: drin stehen → Segen für einige Sekunden. In Kapitel 2: Perlmuschel (nur hinein, solange sie offen ist), goldene Spielsteine (alle drei einsammeln), Glühwürmchen-Schwarm (ihm folgen) und Sonnenuhr (auf der Spitze des Sonnenstrahls bleiben).'],
  ['{tree} Spielmodi', 'Level: die Geschichte. Tiefe (Yggdrasils Tiefe): endlos, die Welten wechseln alle 5 Räume. Tagesboss: jeden Tag ein besonderer Boss mit Tagestruhe. Minispiele: kleine Spiele für Münzen und Belohnungen.'],
  ['{chest} Truhen & Beute', 'Truhen enthalten Gold, Juwelen, Waffenteile, Runensteine und Waffen. Level-Truhen bringen eigene Waffen und Runen. Viele Truhen lassen sich auf einmal öffnen – die Highlights werden extra gezeigt.'],
  ['{forge} Schmiede', 'Veredelung (mehr Angriff für alle Waffen) und Rüstung (mehr Leben) kosten Juwelen. Gießen macht aus Waffenteilen neue Waffen. Bosse lassen Splitter fallen – genug davon ergeben ihre Boss-Waffe.'],
  ['{rune} Runen & Götter', 'Runen geben dauerhafte Boni und lassen sich verschmelzen. Im Weltenbaum der Götter schaltest du dauerhafte Verbesserungen frei. Die Minenstufe steigt mit jedem Lauf und öffnet neue Schmiede-Stufen.'],
  ['{helmet} Garderobe & Sets', 'Outfits ändern Aussehen und Werte. Ein Outfit zusammen mit der passenden Boss-Waffe ergibt ein Set mit Extra-Bonus – im Set-Menü kannst du ein fertiges Set direkt anlegen.'],
  ['{quest} Tagesaufgaben', 'Jeden Tag gibt es fünf Aufgaben. Jede erfüllte Aufgabe bringt eine Tagestruhe, alle zusammen eine Große Tagestruhe.'],
];
function openHelp() {
  const html = `<div class="helpList">${HELP.map(([t, x], i) => `<details${i === 0 ? ' open' : ''}><summary>${t}</summary><p>${x}</p></details>`).join('')}</div>
    <div class="btnrow"><button class="btn gold" id="helpTut">{star} Tutorial neu starten</button><button class="btn" id="helpTour">Menü-Rundgang</button></div>`;
  showPanel('{scroll} Spielhilfe', html, [{ label: '{check} Schließen', cls: 'green', fn: () => hidePanel() }]);
  $('helpTut').onclick = () => { save.tut = save.tut || {}; save.tut.run = 0; save.tut.force = 1; persist(); hidePanel(); typeof toastMenu === 'function' && toastMenu('Das Tutorial startet beim nächsten Abtauchen.'); };
  $('helpTour').onclick = () => { hidePanel(); setTab('home'); setTimeout(tourStart, 300); };
}
{
  const _ts = tutStart;
  tutStart = function (force) { if (save.tut && save.tut.force) { save.tut.force = 0; return _ts(true); } return _ts(force); };
  const _os = openSettings;
  openSettings = function () {
    const sp = showPanel;
    showPanel = function (t, html, b) {
      html = html.replace('<div class="setGrid">', `<div class="setGrid"><button class="setTile" id="setHelp"><span class="stIc">{scroll}</span><span class="stT"><b>Spielhilfe & Tutorial</b><small>So funktioniert alles</small></span></button>`);
      return sp.call(this, t, html, b);
    };
    try { _os.apply(this, arguments); } finally { showPanel = sp; }
    const h = $('setHelp'); if (h) h.onclick = () => { sfx('coin'); openHelp(); };
  };
}
