'use strict';
/* ================= 6.5 · Paket F: Truhen =================
   1) Spannung nur, wenn sich's lohnt: die große Öffnungs-Animation kommt nur bei Episch+; Plunder geht schnell.
   2) Massenöffnung: Truhen-Wand, die nacheinander aufspringt – gute Funde leuchten und gehen zuletzt auf;
      danach eine Highlight-Übersicht (nur das Beste groß), statt hunderter Einzel-Animationen.
   3) Es lohnt sich mehr: Glücks-Garantie (Legendär spätestens alle 40 Truhen, Mythisch alle 300 ab Kapitel 10)
      und Truhen-Meisterschaft (+2 % Gold/Edelsteine/Teile je 50 geöffnete Truhen, bis +40 %). */
const TR2 = { buf: [], mass: false };
const TR2_PITY_L = 40, TR2_PITY_M = 300;
function tr2S() { return save.chestLuck || (save.chestLuck = { leg: 0, myth: 0, total: 0 }); }
function tr2Mast() { const n = tr2S().total; return { lv: Math.min(20, Math.floor(n / 50)), next: 50 - (n % 50), bonus: Math.min(20, Math.floor(n / 50)) * 2 }; }
function tr2Best(loot) { let b = -1; for (const l of loot) { if (l.k === 'weapon') b = Math.max(b, l.item.rar); if (l.k === 'kosm' && typeof KSX !== 'undefined' && KSX[l.id]) b = Math.max(b, KSX[l.id].rar); if (l.k === 'outfit' && OUTFIT[l.id]) b = Math.max(b, OUTFIT[l.id].rar); } return b; }
{
  const _rc = rollChest;
  rollChest = function (id) {
    const out = _rc.apply(this, arguments), D = chestDef(id);
    if (!D.reel) {
      const S = tr2S(); S.total++;
      const M = tr2Mast(); if (M.bonus) for (const l of out) if (l.n && (l.k === 'gold' || l.k === 'gems' || l.k === 'parts')) l.n = Math.round(l.n * (1 + M.bonus / 100));
      let best = tr2Best(out); S.leg++; S.myth++;
      const myCh = (D.lootCh || 1) >= 10;
      const force = (myCh && S.myth >= TR2_PITY_M && best < 4) ? 4 : (S.leg >= TR2_PITY_L && best < 3) ? 3 : -1;
      if (force >= 0) {
        const it = rollWeapon(force, D.luck || 0, D.types || null, Math.max(force === 4 ? 10 : 5, D.lootCh || 1)); it.rar = Math.max(it.rar, force);
        const w = out.find(l => l.k === 'weapon'); if (w) w.item = it; else out.unshift({ k: 'weapon', item: it }); out.pity = true; best = force;
      }
      if (best >= 3) S.leg = 0; if (best >= 4) S.myth = 0;
    }
    TR2.buf.push(out); if (TR2.buf.length > 3000) TR2.buf.splice(0, 1000);
    return out;
  };
}
/* ---------- Einzeltruhe: Spannung nur bei guten Funden ---------- */
{
  const _sl = showLootPanel;
  showLootPanel = function (title, ids, loot, onClose, extraBtns) {
    if (ids.length > 1) return tr2Mass(title, ids, loot, onClose);
    if (tr2Best(loot) < 2 && !save.fastChest) { save.fastChest = true; try { return _sl.apply(this, arguments); } finally { save.fastChest = false; } }
    return _sl.apply(this, arguments);
  };
}
/* ---------- Massenöffnung ---------- */
function tr2Mass(title, ids, loot, onClose) {
  const per = TR2.buf.slice(-ids.length);
  // Einzel-Feiern für diese Funde aus der Warteschlange nehmen – wir feiern gesammelt
  try { const uids = new Set(loot.filter(l => l.k === 'weapon').map(l => l.item.uid)); for (let i = BLESS_Q.length - 1; i >= 0; i--) if (BLESS_Q[i].kind === 'weapon' && uids.has(BLESS_Q[i].item.uid)) BLESS_Q.splice(i, 1); } catch (e) { }
  hidePanel();
  const N = ids.length, SL = Math.min(N, 40), grp = Math.ceil(N / SL);
  const slots = []; for (let i = 0; i < SL; i++) { const a = i * grp, b = Math.min(N, a + grp); if (a >= b) break; let best = -1, tier = 0, pity = false; for (let k = a; k < b; k++) { best = Math.max(best, tr2Best(per[k] || [])); tier = Math.max(tier, ids[k] % 1000 >= 10 ? 3 : ids[k] % 1000); pity = pity || !!(per[k] && per[k].pity); } slots.push({ best, tier, n: b - a, pity }); }
  // Reihenfolge: Plunder zuerst, das Beste zuletzt (aufsteigend)
  const order = slots.map((s, i) => i).sort((x, y) => (slots[x].best - slots[y].best) || (x - y));
  const fastN = order.filter(i => slots[i].best < 2).length;
  let tt = 0.35; order.forEach((i, k) => { const s = slots[i]; if (s.best < 2) { s.at = tt; tt += Math.min(0.07, 1.4 / Math.max(1, fastN)); } else { tt += s.best >= 3 ? 0.55 : 0.3; s.at = tt; } });
  const T_END = tt + 0.7;
  const ov = document.createElement('div'); ov.className = 'tr2Ov';
  ov.innerHTML = rich(`<div class="tr2Head"><b>${title}</b><span class="small">Tippen zum Überspringen</span></div><canvas class="tr2Cv"></canvas><div class="tr2Res"></div>`);
  document.body.appendChild(ov);
  const cv = ov.querySelector('.tr2Cv'), dpr = Math.min(2, window.devicePixelRatio || 1);
  const cols = SL <= 8 ? 4 : SL <= 18 ? 6 : SL <= 28 ? 7 : 8, rows = Math.ceil(slots.length / cols);
  const W = Math.min(window.innerWidth, 520) - 16, cell = W / cols, H = rows * cell * 0.86 + 20;
  cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext('2d'); const P = [];
  const t0 = performance.now(); let raf = 0, phase = 1, skip = false, lastTick = 0;
  const rgb = r => typeof peRgb === 'function' ? peRgb(Math.max(0, r)) : '255,220,140';
  const step = now => {
    if (!ov.isConnected) return;
    const t = skip ? 99 : (now - t0) / 1000;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    slots.forEach((s, i) => {
      const cx = (i % cols + 0.5) * cell, cy = Math.floor(i / cols) * cell * 0.86 + cell * 0.6, open = t >= s.at, k = t - s.at, good = s.best >= 2;
      if (open && !s.done) { s.done = true; if (!skip) { const n = good ? (s.best >= 3 ? 26 : 14) : 5; for (let j = 0; j < n; j++) { const a = Math.random() * TAU, v = (good ? 90 : 50) + Math.random() * (good ? 160 : 70); P.push({ x: cx, y: cy - cell * 0.12, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0.5 + Math.random() * 0.5, t: 0, c: rgb(s.best) }); }
          if (s.best >= 3) sfx('level'); else if (good) sfx('chest'); else if (now - lastTick > 70) { sfx('coin'); lastTick = now; } } }
      if (good && open) { // Lichtsäule
        const a = Math.min(1, k * 3) * (0.55 + Math.sin(t * 4 + i) * 0.15); g.save(); g.globalCompositeOperation = 'lighter';
        const gr = g.createLinearGradient(0, cy - cell * 1.1, 0, cy); gr.addColorStop(0, `rgba(${rgb(s.best)},0)`); gr.addColorStop(1, `rgba(${rgb(s.best)},${a * 0.8})`);
        g.fillStyle = gr; g.fillRect(cx - cell * 0.16, cy - cell * 1.1, cell * 0.32, cell * 1.1);
        g.globalAlpha = a; g.drawImage(glowSpr(RARITY[s.best].col), cx - cell * 0.55, cy - cell * 0.7, cell * 1.1, cell * 1.1); g.restore(); }
      const shake = !open && good && t > s.at - 0.5 ? Math.sin(t * 60) * (s.best >= 3 ? 2.6 : 1.4) : 0;
      const pop = open ? 1 + Math.max(0, 0.18 - k) * 1.6 : 1;
      try { drawChest(g, s.tier, cx + shake, cy, cell / 95 * pop, open, t); } catch (e) { }
      if (open && good) { const yy = cy - cell * 0.62 - Math.min(1, k * 4) * cell * 0.12; g.save(); g.globalAlpha = Math.min(1, k * 4); g.font = `900 ${Math.round(cell * 0.32)}px system-ui`; g.textAlign = 'center'; g.fillStyle = RARITY[s.best].col; g.strokeStyle = '#140a04'; g.lineWidth = 3; g.strokeText('★', cx, yy); g.fillText('★', cx, yy); g.restore(); }
      if (s.n > 1) { g.font = `800 ${Math.round(cell * 0.17)}px system-ui`; g.textAlign = 'right'; g.fillStyle = '#ffe7b8'; g.fillText('×' + s.n, cx + cell * 0.46, cy + cell * 0.3); }
      if (s.pity && open) { g.font = `800 ${Math.round(cell * 0.14)}px system-ui`; g.textAlign = 'center'; g.fillStyle = '#ffd34d'; g.fillText('Garantie!', cx, cy + cell * 0.34); }
    });
    const dt = 1 / 60; for (const q of P) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 260 * dt; }
    for (let i = P.length - 1; i >= 0; i--) if (P[i].t > P[i].life || skip) P.splice(i, 1);
    g.save(); g.globalCompositeOperation = 'lighter'; for (const q of P) { g.fillStyle = `rgba(${q.c},${1 - q.t / q.life})`; g.beginPath(); g.arc(q.x, q.y, 2.2, 0, TAU); g.fill(); } g.restore();
    if (phase === 1 && t >= T_END) { phase = 2; showRes(); }
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  ov.addEventListener('pointerdown', e => { if (phase === 1 && !e.target.closest('button')) skip = true; });
  const close = () => { cancelAnimationFrame(raf); ov.remove(); updateMenu(); if (onClose) onClose(); else renderPage(); };
  function showRes() {
    const ws = loot.filter(l => l.k === 'weapon').map(l => l.item).sort((a, b) => b.rar - a.rar || b.lv - a.lv);
    const ks = loot.filter(l => l.k === 'kosm');
    const top = ws.filter(w => w.rar >= 2).slice(0, 8), cnt = [0, 0, 0, 0, 0]; ws.forEach(w => cnt[w.rar]++);
    const cur = loot.filter(l => CUR[l.k]);
    const res = ov.querySelector('.tr2Res');
    const hs = ov.querySelector('.tr2Head .small'); if (hs) hs.textContent = `${N} Truhen · ${ws.length} Waffen`;
    res.innerHTML = rich(`<div class="sec">{star} Highlights</div>
      ${top.length || ks.length ? `<div class="tr2Hi">${ks.map(l => `<div class="tr2Card r${KSX[l.id].rar}"><canvas class="ksv" width="64" height="64" data-k="${l.id}"></canvas><b>${KSX[l.id].name}</b><span class="small">Neues Kosmetik-Teil</span></div>`).join('')}${top.map(w => `<div class="tr2Card r${w.rar}">${weaponCanvas(w, 64)}<b style="color:${RARITY[w.rar].col}">${weaponName(w)}</b><span class="small">${RARITY[w.rar].name}</span><button class="btn green mini" data-eqw="${w.uid}">Ausrüsten</button></div>`).join('')}</div>`
        : '<div class="hint center">Diesmal nichts Besonderes – aber die Glücks-Garantie kommt näher!</div>'}
      <div class="tr2Cnt">${cnt.map((n, r) => n ? `<span class="pill" style="border-color:${RARITY[r].col};color:${RARITY[r].col}">${n}× ${RARITY[r].name}</span>` : '').join('')}</div>
      <div class="tr2Cnt">${cur.map(l => `<span class="pill">${CUR[l.k].ic || ''} ${fmt(l.n)}</span>`).join('')}</div>
      ${tr2LuckHtml()}
      <div class="btnrow"><button class="btn" id="tr2Arm">{sword} Zum Waffenlager</button><button class="btn green" id="tr2Ok">{check} Einsammeln</button></div>`);
    if (typeof paintCanvases === 'function') paintCanvases(res); if (typeof ksPaint === 'function') ksPaint(res); if (typeof fixIcons === 'function') fixIcons(res);
    res.classList.add('show');
    res.querySelectorAll('[data-eqw]').forEach(b => b.onclick = () => { save.equip = +b.dataset.eqw; persist(); if (p) recalc(); sfx('buy'); b.textContent = 'Ausgerüstet'; b.disabled = true; updateMenu(); });
    res.querySelector('#tr2Ok').onclick = close;
    res.querySelector('#tr2Arm').onclick = () => { close(); setTab('armory'); };
    const best = ws[0];
    if (best && best.rar >= 3 && typeof peReveal === 'function') { const more = ws.filter(w => w.rar >= 3).length - 1; ov.classList.add('dim'); peReveal(best, () => ov.classList.remove('dim'), more > 0 ? more : 0); }
  }
}
/* ---------- Glücks-Garantie & Meisterschaft im Truhen-Tab ---------- */
function tr2LuckHtml() {
  const S = tr2S(), M = tr2Mast(), myCh = save.unlocked >= 10;
  const bar = (v, max, col, txt) => `<div class="tr2Bar"><div class="tr2Fill" style="width:${Math.min(100, v / max * 100)}%;background:${col}"></div><span>${txt}</span></div>`;
  return `<div class="tr2Luck"><b>{star} Truhen-Glück</b>
    ${bar(S.leg, TR2_PITY_L, RARITY[3].col, `Legendär garantiert in ${Math.max(1, TR2_PITY_L - S.leg)} Truhen`)}
    ${myCh ? bar(S.myth, TR2_PITY_M, RARITY[4].col, `Mythisch garantiert in ${Math.max(1, TR2_PITY_M - S.myth)} Truhen`) : ''}
    <div class="small">{crown} Truhen-Meister Stufe ${M.lv}: <b>+${M.bonus} %</b> Gold, Edelsteine & Teile aus Truhen${M.lv < 20 ? ` · nächste Stufe in ${M.next} Truhen` : ' (max)'}</div>
    <div class="small">{star} Seltene Kosmetik-Teile (Hüte, Flügel, Auren) können aus jeder Truhe fallen.</div></div>`;
}
{
  const _rc = renderChests;
  renderChests = function () {
    _rc.apply(this, arguments);
    const pb = $('pageBody'); const d = document.createElement('div'); d.innerHTML = rich(tr2LuckHtml());
    const first = pb.querySelector('.pending') || pb.querySelector('.sec'); if (first) first.before(d.firstElementChild); else pb.prepend(d.firstElementChild);
  };
}
