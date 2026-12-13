/* ===== Tiefenzwerg 6.7 – Kämpfe mit mehr Würze =====
   · Champions (Miniboss in Raum 5): mehr Leben, wechselnde Angriffe, Phasen mit Gefolge & Schild
   · Elite-Gegner: zufällige Eigenschaft (Flink, Gepanzert, Explosiv, Beschwörer, Schütze, Zäh)
   · Raum-Ereignisse: Nachschub, Steinschlag, Blutmond, Elite-Rudel */

/* ---------- Champions ---------- */
{
  const _sc = spawnChampion;
  spawnChampion = function () {
    const e = _sc.apply(this, arguments);
    e.maxHp *= 1.55; e.hp = e.maxHp; e.dmg *= 1.12;
    e.c67 = { i: 0, ph: 0, shield: 0, dash: 0 };
    return e;
  };
  const PATS = ['ring', 'fan', 'slam', 'dash', 'fan', 'ring', 'slam'];
  champTick = function (e, dt) {
    const C = e.c67 || (e.c67 = { i: 0, ph: 0, shield: 0, dash: 0 });
    const f = e.hp / e.maxHp, rage = f < 0.5, rgb = (LORDS[run.ch] && LORDS[run.ch].hz) || '255,200,120';
    // Phasen: bei 66 % und 33 % ruft er Gefolge und hebt kurz einen Schild
    const ph = f < 0.33 ? 2 : f < 0.66 ? 1 : 0;
    if (ph > C.ph) {
      C.ph = ph; C.shield = 2.6; e.champT = 1.4;
      const pool = CH.enemies.slice(0, 3), n = 2 + ph;
      if (enemies.length < 12) for (let i = 0; i < n; i++) { const a = i * TAU / n; spawnEnemy(pick(pool), clamp(e.x + Math.cos(a) * 90, R.x + 30, R.x + R.w - 30), clamp(e.y + Math.sin(a) * 90, R.y + 40, R.y + R.h - 120), 0.8); }
      toast(`{warn} ${e.name} ruft Verstärkung!`, '#ff8a6a'); sfx('alarm'); shake = Math.max(shake, 9);
      effects.push({ type: 'ring', x: e.x, y: e.y, r: 150, life: 0.6, max: 0.6, col: rgb });
    }
    C.shield = Math.max(0, C.shield - dt);
    if (C.dash > 0) { // Ansturm
      C.dash -= dt; mv(e, Math.cos(C.da) * 430 * dt, Math.sin(C.da) * 430 * dt);
      if (Math.random() < 0.5) spark(e.x, e.y + e.r * 0.6, '#d8c0a0', 2, 80, 2, 0.3);
      if (C.dash <= 0) { const n = rage ? 10 : 6; for (let i = 0; i < n; i++) shootE(e, i * TAU / n, 170, 9); shake = Math.max(shake, 6); }
    }
    e.champT -= dt;
    if (e.champT > 0) return;
    const pat = PATS[C.i++ % PATS.length];
    if (pat === 'ring') { const n = rage ? 16 : 11, a0 = rand(0, TAU); for (let i = 0; i < n; i++) shootE(e, a0 + i * TAU / n, 170, 9); }
    else if (pat === 'fan') { let k = 0; const burst = () => { if (e.hp <= 0 || state !== 'play') return; const a = angTo(e, p), n = rage ? 7 : 5; for (let i = 0; i < n; i++) shootE(e, a + (i - (n - 1) / 2) * 0.16, 235, 8); if (++k < 3) C.next = burst; };
      burst(); C.bT = 0.32; }
    else if (pat === 'slam') { const n = rage ? 5 : 3; for (let i = 0; i < n; i++) { const a = rand(0, TAU), d = i ? rand(50, 120) : 0;
      addHz({ type: 'circle', x: clamp(p.x + Math.cos(a) * d, R.x + 20, R.x + R.w - 20), y: clamp(p.y + Math.sin(a) * d, R.y + 20, R.y + R.h - 20), r: 52, t: 1.0 + i * 0.12, dmg: e.dmg * 0.9, rgb }); } }
    else if (pat === 'dash') { C.da = angTo(e, p); C.dash = 0.55; effects.push({ type: 'ring', x: e.x, y: e.y, r: e.r * 1.6, life: 0.3, max: 0.3, col: '255,90,70' }); addText(e.x, e.y - e.r - 24, '!', '#ff5a4a', true); }
    e.champT = rage ? 1.7 : 2.3;
  };
  // Salven nachladen (ohne setTimeout)
  const _up = update;
  update = function (dt) {
    _up.apply(this, arguments);
    if (state !== 'play' || !run) return;
    for (const e of enemies) if (e.c67 && e.c67.next && e.hp > 0) { e.c67.bT -= dt; if (e.c67.bT <= 0) { const f = e.c67.next; e.c67.next = null; e.c67.bT = 0.32; f(); } }
  };
}

/* ---------- Elite-Eigenschaften ---------- */
const AFX67 = {
  flink: { n: 'Flink', col: '#7af0ff', on: e => { e.speed *= 1.45; } },
  panzer: { n: 'Gepanzert', col: '#c8d2e0', on: e => { e.armor67 = true; } },
  explosiv: { n: 'Explosiv', col: '#ff8a3a', on: () => { } },
  ruf: { n: 'Beschwörer', col: '#c08aff', on: e => { e.sumT = 3; } },
  schuetze: { n: 'Schütze', col: '#ffd84a', on: e => { e.shT = 1.5; } },
  zaeh: { n: 'Zäh', col: '#7ae08a', on: e => { e.maxHp *= 1.25; e.hp = e.maxHp; } },
};
{
  const _me = makeElite;
  makeElite = function (e) {
    _me.apply(this, arguments);
    e.maxHp *= 1.3; e.hp = e.maxHp; e.dmg *= 1.08;
    const k = pick(Object.keys(AFX67)); e.afx = k; AFX67[k].on(e);
  };
  const _de = damageEnemy;
  damageEnemy = function (e, d) {
    if (e && e.armor67 && e.hp > e.maxHp * 0.5 && d > 0) {
      arguments[1] = d * 0.5;
      if (Math.random() < 0.15) spark(e.x, e.y, '#dfe6f0', 3, 110, 2, 0.2);
      const r = _de.apply(this, arguments);
      if (e.hp <= e.maxHp * 0.5 && e.hp > 0) { e.armor67 = false; addText(e.x, e.y - e.r - 20, 'Panzer bricht!', '#dfe6f0', true); spark(e.x, e.y, '#dfe6f0', 14, 200, 3, 0.5); shake = Math.max(shake, 5); }
      return r;
    }
    return _de.apply(this, arguments);
  };
  const _ke = killEnemy;
  killEnemy = function (e) {
    if (e && e.afx === 'explosiv' && !e.boomed) {
      e.boomed = true;
      addHz({ type: 'circle', x: e.x, y: e.y, r: 70, t: 0.75, dmg: e.dmg * 1.1, rgb: '255,140,60' });
      for (let i = 0; i < 8; i++) shootE(e, i * TAU / 8 + 0.2, 150, 8);
    }
    return _ke.apply(this, arguments);
  };
  const _up = update;
  update = function (dt) {
    _up.apply(this, arguments);
    if (state !== 'play' || !run) return;
    for (const e of enemies) {
      if (!e.afx || e.hp <= 0 || e.under || e.spawnT > 0) continue;
      if (e.afx === 'ruf') { e.sumT -= dt; if (e.sumT <= 0) { e.sumT = 6; if (enemies.length < 13) { const pool = CH.enemies.slice(0, 2); for (let i = 0; i < 2; i++) spawnEnemy(pick(pool), e.x + rand(-50, 50), e.y + rand(-40, 40), 0.7); effects.push({ type: 'ring', x: e.x, y: e.y, r: 60, life: 0.4, max: 0.4, col: '190,140,255' }); } } }
      else if (e.afx === 'schuetze') { e.shT -= dt; if (e.shT <= 0) { e.shT = 2.4; const a = angTo(e, p); for (let i = -1; i <= 1; i++) shootE(e, a + i * 0.2, 210, 7); } }
      else if (e.afx === 'zaeh' && e.hp < e.maxHp) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.025 * dt);
    }
  };
  const _dr = drawEnemy;
  drawEnemy = function (e) {
    _dr.apply(this, arguments);
    if (!e.afx || e.under || e.hp <= 0) return;
    const A = AFX67[e.afx];
    if (e.armor67) { ctx.strokeStyle = 'rgba(220,230,245,.55)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 5, 0, TAU); ctx.stroke(); }
    if (e.afx === 'zaeh' && e.hp < e.maxHp && Math.random() < 0.08) spark(e.x, e.y, '#7ae08a', 1, 40, 2, 0.4);
    ctx.save(); ctx.font = '800 10px ' + (window.UI_FONT67 || 'sans-serif'); ctx.textAlign = 'center';
    const y = e.y + e.r + 13; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.strokeText(A.n, e.x, y); ctx.fillStyle = A.col; ctx.fillText(A.n, e.x, y); ctx.restore();
  };
}

/* ---------- Raum-Ereignisse ---------- */
const EV67 = {
  welle: { n: 'Nachschub', txt: '{warn} Hinterhalt! Es kommt Nachschub …', col: '#ff9a6a' },
  stein: { n: 'Steinschlag', txt: '{warn} Die Decke bröckelt – Steinschlag!', col: '#d8b88a' },
  mond: { n: 'Blutmond', txt: '{warn} Blutmond: Gegner wilder – doppelte Beute!', col: '#ff5a6a' },
  rudel: { n: 'Elite-Rudel', txt: '{crown} Ein Elite-Rudel hält diesen Raum!', col: '#ffcf6b' },
};
let ev67 = null;
{
  const _br = buildRoom;
  buildRoom = function () {
    ev67 = null;
    const r = _br.apply(this, arguments);
    try {
      if (!run || rk() === 5 || rk() === ROOMS || run.room < 2) return r;
      if (typeof ST === 'function' && ST().runs < 2) return r; // Einsteiger in Ruhe lassen
      if (save.tut && save.tut.active) return r;
      if (Math.random() > (run.endless ? 0.38 : 0.3)) return r;
      const live = enemies.filter(e => !e.passive && !e.boss);
      if (live.length < 3) return r;
      const k = pick(['welle', 'welle', 'stein', 'mond', 'rudel']);
      ev67 = { k, t: 0, done: false };
      if (k === 'welle') ev67.n = Math.max(3, Math.round(live.length * 0.6));
      if (k === 'mond') for (const e of enemies) { e.speed *= 1.18; e.dmg *= 1.1; e.gold *= 2; e.xp *= 1.5; }
      if (k === 'rudel') {
        const normal = live.filter(e => !e.elite && e.type !== 'treasure');
        normal.slice(0, Math.floor(normal.length * 0.5)).forEach(e => { e.hp = 0; enemies.splice(enemies.indexOf(e), 1); });
        const rest = enemies.filter(e => !e.passive && !e.boss && !e.elite && e.type !== 'treasure');
        for (let i = 0; i < 3 && rest.length; i++) makeElite(rest.splice(Math.floor(Math.random() * rest.length), 1)[0]);
      }
      if (k === 'stein') ev67.rT = 2.5;
      toast(EV67[k].txt, EV67[k].col);
    } catch (e) { ev67 = null; }
    return r;
  };
  const _up = update;
  update = function (dt) {
    _up.apply(this, arguments);
    if (!ev67 || state !== 'play' || !run) return;
    ev67.t += dt;
    const live = enemies.filter(e => !e.passive && e.hp > 0);
    if (ev67.k === 'welle' && !ev67.done && ev67.t > 3 && (live.length <= 2 || roomCleared)) {
      ev67.done = true; roomCleared = false; roomTime = 0;
      const pool = CH.enemies.slice(0, Math.min(CH.enemies.length, 3 + Math.floor((run.room || 1) * 0.6)));
      for (let i = 0; i < ev67.n; i++) { const s = findSpawn(); spawnEnemy(pick(pool), s.x, s.y, 1.0); effects.push({ type: 'ring', x: s.x, y: s.y, r: 34, life: 0.9, max: 0.9, col: '255,140,100' }); }
      if (Math.random() < 0.5) { const c = enemies.filter(e => !e.boss && !e.elite && e.spawnT > 0); if (c.length) makeElite(pick(c)); }
      toast('{warn} Nachschub stürmt herein!', '#ff9a6a'); sfx('alarm'); shake = Math.max(shake, 6);
    }
    if (ev67.k === 'stein' && !roomCleared) {
      ev67.rT -= dt;
      if (ev67.rT <= 0) {
        ev67.rT = rand(1.4, 2.2);
        const src = live.find(e => !e.boss) || live[0], dmg = src ? src.dmg * 1.1 : 10;
        const n = Math.random() < 0.35 ? 2 : 1;
        for (let i = 0; i < n; i++) {
          const a = rand(0, TAU), d = rand(0, 110), h = { type: 'circle', x: clamp(p.x + Math.cos(a) * d, R.x + 24, R.x + R.w - 24), y: clamp(p.y + Math.sin(a) * d, R.y + 24, R.y + R.h - 24), r: 44, t: 1.15, dmg, rgb: '200,170,130', rock67: true };
          addHz(h);
        }
      }
      // Steine treffen auch Gegner
      for (const h of hazards) if (h.rock67 && h.t <= dt * 1.5 && !h.hitE) { h.hitE = true; for (const e of enemies) if (!e.boss && e.hp > 0 && !e.under && Math.hypot(e.x - h.x, e.y - h.y) < h.r + e.r * 0.5) damageEnemy(e, e.maxHp * 0.35 + p.atk, false, true); }
    }
  };
  const _dh = drawHazards;
  drawHazards = function () {
    if (ev67 && ev67.k === 'mond' && !roomCleared) {
      ctx.save(); const g = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, Math.max(W, H) * 0.75);
      g.addColorStop(0, 'rgba(120,0,10,0)'); g.addColorStop(1, `rgba(140,0,20,${0.22 + Math.sin(time * 2) * 0.04})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
    }
    for (const h of hazards) if (h.rock67 && h.t > 0) { // fallender Stein
      const k = clamp(1 - h.t / h.t0, 0, 1), y = h.y - (1 - k) * 260, s = 8 + k * 6;
      ctx.save(); ctx.globalAlpha = 0.35 + k * 0.65; ctx.fillStyle = '#8a7a66'; ctx.strokeStyle = OL; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(h.x - s, y); ctx.lineTo(h.x - s * 0.4, y - s); ctx.lineTo(h.x + s * 0.7, y - s * 0.8); ctx.lineTo(h.x + s, y + s * 0.2); ctx.lineTo(h.x, y + s); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    return _dh.apply(this, arguments);
  };
  const _sr = startRun;
  startRun = function () { ev67 = null; return _sr.apply(this, arguments); };
}

/* ---------- Ergebnis-Bildschirm: kompakt & übersichtlich ---------- */
{
  const SHORT = { 'Besiegte Gegner': ['Gegner', '{skull}'], 'Gold erhalten': ['Gold', ''], 'Juwelen erhalten': ['Juwelen', ''], 'Minen-Erfahrung': ['Minen-EP', '{w_pick}'], 'Glücksmünzen': ['Glücksmünzen', ''] };
  const SKIP = ['Gefundene Waffen', 'Gesammelte Truhen'];
  function res67() {
    const pb = $('panelBody'), rw = pb.querySelector('.reward'), r = lastReward; if (!rw || !r) return;
    const rows = [...pb.querySelectorAll('.row')].filter(el => el.parentElement === pb || el.parentElement === rw);
    const tiles = [];
    for (const row of rows) {
      const g = row.querySelector('.grow'), b = row.querySelector('b'); if (!g || !b) continue;
      const lab = g.textContent.trim();
      if (!SKIP.includes(lab)) { const S = SHORT[lab]; const o = ['Besiegte Gegner', 'Gold erhalten', 'Juwelen erhalten', 'Minen-Erfahrung'].indexOf(lab); tiles.push([o < 0 ? 9 : o, `<div class="r67T"><b>${S && S[1] ? rich(S[1]) : ''}${b.innerHTML}</b><span>${S ? S[0] : lab}</span></div>`]); }
      row.remove();
    }
    pb.querySelectorAll('.wfound').forEach(el => { if (el.parentElement === pb || el.parentElement === rw) el.remove(); });
    // Beute: Truhen gruppiert, Waffen klein
    const grp = {}; for (const id of r.chests || []) { const k = id % 1000; grp[k] = (grp[k] || 0) + 1; }
    const chests = Object.keys(grp).map(Number).sort((a, b) => b - a).map(k => {
      let nm = ''; try { nm = chestDef(k).name; } catch (e) { }
      const col = k < 10 && RARITY[k] ? RARITY[k].col : '#ffcf6b';
      return `<span class="r67Ch" style="--rc:${col}">${chestCanvas(k, 46, 37)}<b>${grp[k]}×</b><small>${nm}</small></span>`; }).join('');
    const ws = (r.weapons || []).slice().sort((a, b) => b.rar - a.rar), WMAX = 6;
    const weps = ws.slice(0, WMAX).map(w => `<span class="r67W r${w.rar}">${weaponCanvas(w, 40)}</span>`).join('') + (ws.length > WMAX ? `<span class="r67More">+${ws.length - WMAX}</span>` : '');
    const loot = (chests || weps) ? `<div class="r67Loot">${chests ? `<div class="r67LRow"><span class="r67LT">${rich('{chest}')} Truhen</span>${chests}</div>` : ''}${weps ? `<div class="r67LRow"><span class="r67LT">${rich('{blade}')} Waffen</span>${weps}</div>` : ''}</div>` : '';
    const grid = document.createElement('div'); grid.className = 'r67Wrap';
    tiles.sort((a, b) => a[0] - b[0]); grid.innerHTML = `<div class="r67Grid">${tiles.map(t => t[1]).join('')}</div>${loot}`;
    // Minenstufe: Freischaltungen zum Aufklappen
    const mineEl = [...pb.querySelectorAll('.center')].find(el => /Minenstufe/.test(el.textContent) && (el.parentElement === pb || el.parentElement === rw));
    rw.after(grid);
    if (mineEl && r.mine && r.mine.unlocks && r.mine.unlocks.length) {
      const nx = mineEl.nextElementSibling;
      if (nx && nx.classList.contains('small') && /freigeschaltet/i.test(nx.textContent)) {
        const det = document.createElement('details'); det.className = 'r67Mine';
        det.innerHTML = `<summary>${mineEl.innerHTML} <span class="r67N">${r.mine.unlocks.length} neu ▾</span></summary><div class="small">${nx.innerHTML}</div>`;
        mineEl.replaceWith(det); nx.remove();
      }
    }
    paintCanvases(pb); if (typeof fixIcons === 'function') fixIcons(pb);
    pb.closest('.box') && pb.closest('.box').classList.add('r67Box');
  }
  const _sr = showResult;
  showResult = function () { const out = _sr.apply(this, arguments); try { res67(); } catch (e) { } return out; };
}

/* ---------- Massen-Öffnung: kompakter ---------- */
{
  const _tm = tr2Mass;
  tr2Mass = function (title, ids, loot) {
    const out = _tm.apply(this, arguments);
    try {
      const ov = [...document.querySelectorAll('.tr2Ov')].pop(), res = ov && ov.querySelector('.tr2Res'); if (!res) return out;
      const mo = new MutationObserver(() => { if (!res.querySelector('#tr2Ok') || res.dataset.r67) return; res.dataset.r67 = 1; mo.disconnect(); try { tr67(ov, res, loot); } catch (e) { } });
      mo.observe(res, { childList: true });
    } catch (e) { }
    return out;
  };
  function tr67(ov, res, loot) {
    ov.classList.add('r67Done');
    // Highlights: gleiche Waffen zusammenfassen, kompakte Zeilen
    const hi = res.querySelector('.tr2Hi');
    if (hi) {
      const ws = loot.filter(l => l.k === 'weapon').map(l => l.item).filter(w => w.rar >= 2).sort((a, b) => b.rar - a.rar || (b.lv || 0) - (a.lv || 0));
      const G = new Map(); for (const w of ws) { const k = w.type + '|' + w.rar + '|' + (w.elem || ''); if (!G.has(k)) G.set(k, { w, n: 0 }); G.get(k).n++; }
      const kos = [...hi.querySelectorAll('.tr2Card')].filter(c => c.querySelector('canvas.ksv'));
      const rows = [...G.values()].slice(0, 6).map(({ w, n }) => `<div class="tr67Row r${w.rar}" style="--rc:${RARITY[w.rar].col}">${weaponCanvas(w, 44)}<span class="grow"><b>${weaponName(w)}${n > 1 ? ` <i>×${n}</i>` : ''}</b><small>${RARITY[w.rar].name}${WTYPES[w.type] && WTYPES[w.type].name !== weaponName(w) ? ' · ' + WTYPES[w.type].name : ''}</small></span><button class="btn green mini" data-eqw="${w.uid}">Ausrüsten</button></div>`).join('');
      const more = G.size > 6 ? `<div class="small center">+ ${G.size - 6} weitere Funde im Waffenlager</div>` : '';
      hi.className = 'tr67Hi'; hi.innerHTML = rows + more; kos.forEach(c => { c.classList.add('tr67Kos'); hi.prepend(c); });
      paintCanvases(hi); if (typeof ksPaint === 'function') ksPaint(hi);
      hi.querySelectorAll('[data-eqw]').forEach(b => b.onclick = () => { save.equip = +b.dataset.eqw; persist(); if (p) recalc(); sfx('buy'); b.textContent = 'Ausgerüstet'; b.disabled = true; updateMenu(); });
    }
    // Zähler & Währungen in eine Zeile
    const cn = res.querySelectorAll('.tr2Cnt'); if (cn.length > 1) { cn[0].append(...cn[1].childNodes); cn[1].remove(); }
    // Truhen-Glück einklappen
    const lk = res.querySelector('.tr2Luck');
    if (lk) {
      const S = tr2S(), d = document.createElement('details'); d.className = 'tr67Luck';
      d.innerHTML = rich(`<summary>{star} Truhen-Glück <span>Legendär garantiert in ${Math.max(1, TR2_PITY_L - S.leg)} Truhen ▾</span></summary>`);
      lk.querySelector(':scope > b') && lk.querySelector(':scope > b').remove();
      d.appendChild(lk); res.querySelector('.btnrow').before(d);
    }
    if (typeof fixIcons === 'function') fixIcons(res);
  }
}

/* ---------- Tagesaufgaben: 3 knackige Aufgaben, dafür große Beute ---------- */
const DQ67_N = 3;
{
  const set = (type, need) => { const q = QUEST_POOL.find(o => o.type === type); if (q) q.need = need; };
  set('kill', u => 140 + u * 10); set('rooms', () => 30); set('elite', () => 8); set('gold', u => 700 * u + 700);
  set('chest', () => 10); set('runs', () => 5); set('endless', () => 25); set('boss', () => 4);
  set('gems', u => 90 + u * 8); set('zone', () => 6); set('level', u => Math.min(22, 12 + Math.floor(u / 3))); set('win', () => 3);
  questsFresh = function () {
    const k = dayKey();
    if (save.daily && save.daily.day === k && Array.isArray(save.daily.q)) return save.daily;
    let seed = 0; for (const ch of k) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const rng = mulberry32(seed), pool = QUEST_POOL.filter(q => !q.cond || q.cond()), q = [];
    while (q.length < DQ67_N && pool.length) { const i = Math.floor(rng() * pool.length), d = pool.splice(i, 1)[0]; q.push({ type: d.type, need: d.need(save.unlocked), have: 0, claimed: false }); }
    save.daily = { day: k, q, bonus: false, v67: 1 };
    persist();
    return save.daily;
  };
  // bessere Tagestruhen
  const DQ67_RW = { 4: { gems: 30, coins: 1, runes: 0 }, 5: { gems: 80, coins: 3, runes: 6 } };
  const _cd = chestDef;
  chestDef = function (id) { const D = _cd.apply(this, arguments); if (D && D.daily) { if (D.id === 4) { D.rolls = 4; D.luck = 0.25; } else { D.rolls = 6; D.luck = 0.45; D.minRar = 2; } } return D; };
  const _rc = rollChest;
  rollChest = function (id) {
    const out = _rc.apply(this, arguments), D = chestDef(id), R_ = D && D.daily ? DQ67_RW[D.id] : null;
    if (R_) { out.push({ k: 'gems', n: R_.gems }); if (R_.coins) out.push({ k: 'slotCoins', n: R_.coins }); if (R_.runes) out.push({ k: 'runes', n: R_.runes }); return mergeLoot(out); }
    return out;
  };
  const _oq = openQuests;
  openQuests = function () {
    const r = _oq.apply(this, arguments);
    try {
      const pb = $('panelBody'), n = questsFresh().q.length;
      const h = pb.querySelector('.hint'); if (h) h.innerHTML = rich(`${n} knackige Aufgaben pro Tag – dafür mit großer Beute: <b style="color:#6ad8c8">Tagestruhen</b>, Juwelen & Glücksmünzen.`);
      pb.querySelectorAll('.quest').forEach(q => {
        const big = q.classList.contains('bonus'), R_ = DQ67_RW[big ? 5 : 4];
        const d = document.createElement('div'); d.className = 'q67Rw';
        d.innerHTML = rich(`${big ? 'Große Tagestruhe' : 'Tagestruhe'} · {gem} ${R_.gems} · {lcoin} ${R_.coins}${R_.runes ? ` · {rune} ${R_.runes}` : ''}`);
        const top = q.querySelector('.qtop'); top ? top.after(d) : q.prepend(d);
      });
      if (typeof fixIcons === 'function') fixIcons(pb);
    } catch (e) { }
    return r;
  };
}

/* ---------- Lauf-Start: nicht alles auf einmal ---------- */
{
  if (UPG.bragi) UPG.bragi.desc = 'Start mit 1 Fähigkeit · ab Stufe 2: +1 Neu-Würfeln · Stufe 3: +12 % Erfahrung';
  const _sr = startRun;
  startRun = function (ch, endless) {
    const r = _sr.apply(this, arguments);
    try {
      const b = save.up.bragi || 0;
      if (b && p) { levelQueue = Math.min(levelQueue, 1); if (b >= 2) p.rerolls = (p.rerolls || 0) + 1; if (b >= 3) p.xpMul = (p.xpMul || 1) * 1.12; }
    } catch (e) { }
    return r;
  };
  // Erfahrung: in den ersten Räumen knapper, danach etwas mehr – Aufstiege verteilen sich übers Level
  const _ax = addXp;
  addXp = function (v) {
    try {
      if (run && !run.daily && p && v > 0) {
        const fill = (p.xpNext - p.xp) / (p.xpMul || 1);
        if (!(v >= fill - 1 && v > 20)) { const r = run.room; v *= r <= 1 ? 0.5 : r === 2 ? 0.72 : r === 3 ? 0.92 : 1.1; arguments[0] = v; }
      }
    } catch (e) { }
    return _ax.apply(this, arguments);
  };
}
