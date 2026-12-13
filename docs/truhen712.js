'use strict';
/* ===== Tiefenzwerg 7.1.2 – Truhen-Bühne: coole Animation, aber ohne Menü zwischen den Truhen =====
   Die Truhe rüttelt, reißt auf, Strahlen + Funken in der Farbe des besten Fundes, die Beute fliegt heraus.
   Danach einfach tippen → sofort die nächste Truhe (offene Truhen nach dem Lauf, oder im Händler „noch eine“).
   Kein Beute-Fenster dazwischen; legendäre Enthüllung kommt gesammelt erst am Ende (einmal). */
function t712Stage(getNext, onEnd, opt) {
  opt = opt || {};
  let cur = getNext(); if (!cur) { onEnd && onEnd(); return; }
  const O = peOverlay('peChest t712'), { ov, g, w, h } = O;
  const lootEl = document.createElement('div'); lootEl.className = 'q71G t712Loot'; ov.appendChild(lootEl);
  const bar = document.createElement('div'); bar.className = 't712Bar'; ov.appendChild(bar);
  const cx = w / 2, cy = h * 0.34, sc = Math.min(w * 0.62, 280) / 85;
  let taps, burst, t0, lastTap, cracks, best, shown, ended = false, raf = 0, count = 0, last = performance.now();
  const P = [];
  const setBar = () => {
    const nx = opt.peek ? opt.peek() : null;
    bar.innerHTML = rich(`<span class="t712Tip">${shown ? (nx ? `Tippen → ${nx}` : 'Tippen zum Schließen') : 'Tippen zum Beschleunigen'}</span>
      <div class="t712Btns">${opt.allBtn && opt.allBtn() ? `<button class="btn mini blue" data-all>${opt.allBtn()}</button>` : ''}<button class="btn mini" data-end>{check} Fertig</button></div>`);
    if (typeof fixIcons === 'function') fixIcons(bar);
    const a = bar.querySelector('[data-all]'); if (a) a.onclick = e => { e.stopPropagation(); finish(opt.onAll); };
    bar.querySelector('[data-end]').onclick = e => { e.stopPropagation(); finish(); };
  };
  const begin = () => {
    count++; taps = 0; burst = -1; t0 = lastTap = performance.now(); cracks = []; shown = false; P.length = 0;
    best = typeof peBestRar === 'function' ? peBestRar(cur.loot) : 0;
    lootEl.classList.remove('on'); lootEl.innerHTML = ''; setBar();
    if (cur.title) { let tt = ov.querySelector('.t712T'); if (!tt) { tt = document.createElement('div'); tt.className = 't712T'; ov.appendChild(tt); } tt.innerHTML = rich(cur.title + (cur.loot.lucky ? ' · {star} Glückstruhe!' : '')); }
  };
  const tap = () => {
    if (burst >= 0) return;
    taps++; lastTap = performance.now();
    const col = peRgb(Math.min(best, Math.round(best * taps / 3)));
    for (let i = 0; i < 2 + taps; i++) cracks.push({ a: rand(-Math.PI, 0), len: rand(14, 26) * sc / 4, x: rand(-22, 22), y: rand(-6, 10) });
    for (let i = 0; i < 10 + taps * 5; i++) { const a = rand(0, TAU), s = rand(80, 240); P.push({ x: cx + rand(-30, 30), y: cy - 10, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, life: rand(0.4, 0.8), col: `rgb(${col})`, sz: rand(2, 5) }); }
    sfx(taps === 1 ? 'hit' : taps === 2 ? 'coin' : 'kill');
    if (taps >= 3) { burst = performance.now(); sfx('chest'); setTimeout(() => sfx(best >= 3 ? 'level' : 'loot'), 120);
      for (let i = 0; i < 60; i++) { const a = rand(0, TAU), s = rand(160, 480); P.push({ x: cx, y: cy - 20, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 120, life: rand(0.5, 1.1), col: i % 3 ? `rgb(${col})` : '#fff', sz: rand(2, 6) }); } }
  };
  const showLoot = () => {
    shown = true;
    lootEl.innerHTML = rich(cur.loot.map((l, i) => lootCard(l, i)).join(''));
    try { paintCanvases(lootEl); if (typeof ksPaint === 'function') ksPaint(lootEl); if (typeof fixIcons === 'function') fixIcons(lootEl); } catch (e) { }
    lootEl.querySelectorAll('[data-eqw]').forEach(b => b.onclick = ev => { ev.stopPropagation(); save.equip = +b.dataset.eqw; persist(); if (p) recalc(); sfx('buy'); b.textContent = 'Ausgerüstet'; b.disabled = true; updateMenu(); });
    void lootEl.offsetWidth; lootEl.classList.add('on'); setBar();
  };
  const finish = (then) => { if (ended) return; ended = true; cancelAnimationFrame(raf); ov.classList.add('out'); setTimeout(() => { ov.remove(); updateMenu(); if (then) then(); else if (onEnd) onEnd(); if (typeof blessPump === 'function') setTimeout(blessPump, 200); }, 200); };
  ov.addEventListener('pointerdown', e => {
    if (e.target.closest('.t712Bar') || e.target.closest('button')) return;
    if (burst < 0) { tap(); return; }
    if (!shown) { showLoot(); return; }
    const nx = getNext(); if (!nx) { finish(); return; }
    cur = nx; begin();
  });
  begin();
  const step = now => {
    if (ended) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = (now - t0) / 1000;
    const auto = best >= 3 ? 0.42 : best >= 2 ? 0.3 : 0.18;
    if (burst < 0 && now - lastTap > (taps ? auto : auto + 0.1) * 1000) tap();
    const bt = burst >= 0 ? (now - burst) / 1000 : 0;
    if (burst >= 0 && !shown && bt > (best >= 3 ? 0.55 : 0.3)) showLoot();
    const col = peRgb(burst >= 0 ? best : Math.min(best, Math.round(best * taps / 3)));
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(6,4,2,.9)'; g.fillRect(0, 0, w, h);
    const gl = 0.22 + taps * 0.15 + (burst >= 0 ? 0.35 : 0) + Math.sin(t * 6) * 0.05;
    const rg = g.createRadialGradient(cx, cy, 10, cx, cy, Math.min(w, h) * 0.5); rg.addColorStop(0, `rgba(${col},${Math.min(0.85, gl)})`); rg.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = rg; g.fillRect(0, 0, w, h);
    if (burst >= 0) { g.save(); g.translate(cx, cy - 20); g.rotate(t * 0.5); g.globalCompositeOperation = 'lighter';
      const n = best >= 4 ? 18 : best >= 3 ? 14 : 9, L = Math.max(w, h) * 0.7 * Math.min(1, bt * 3);
      for (let i = 0; i < n; i++) { g.rotate(TAU / n); const lg = g.createLinearGradient(0, 0, 0, -L); lg.addColorStop(0, `rgba(${col},.5)`); lg.addColorStop(1, `rgba(${col},0)`); g.fillStyle = lg; g.beginPath(); g.moveTo(-5, 0); g.lineTo(-22, -L); g.lineTo(22, -L); g.lineTo(5, 0); g.closePath(); g.fill(); }
      g.restore(); }
    const kick = Math.max(0, 1 - (now - lastTap) / 280);
    const sh = burst < 0 ? Math.sin(t * 60) * kick * 6 + Math.sin(t * 30) * taps * 0.6 : 0, sz = sc * (1 + kick * 0.07 + (burst >= 0 ? Math.max(0, 0.2 - bt) : 0));
    try { drawChest(g, cur.tier, cx + sh, cy + 30, sz, burst >= 0, t); } catch (e) { }
    if (burst < 0 && cracks.length) { g.save(); g.translate(cx + sh, cy + 30 - 10 * sz / 4); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${col},.95)`; g.lineWidth = 2;
      for (const c of cracks) { g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(c.x + Math.cos(c.a) * c.len * 0.5, c.y + Math.sin(c.a) * c.len * 0.5 + 3); g.lineTo(c.x + Math.cos(c.a) * c.len, c.y + Math.sin(c.a) * c.len); g.stroke(); }
      g.restore(); }
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = P.length - 1; i >= 0; i--) { const q = P[i]; q.life -= dt; if (q.life <= 0) { P.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 420 * dt; g.globalAlpha = Math.min(1, q.life * 2); g.fillStyle = q.col; g.fillRect(q.x - q.sz / 2, q.y - q.sz / 2, q.sz, q.sz); }
    g.restore();
    if (burst >= 0 && bt < 0.2) { g.fillStyle = `rgba(255,255,255,${(0.2 - bt) * 3})`; g.fillRect(0, 0, w, h); }
    if (burst >= 0 && best >= 2) { g.textAlign = 'center'; g.font = '900 22px system-ui, sans-serif'; g.fillStyle = RARITY[best].col; g.globalAlpha = Math.min(1, bt * 4); g.fillText(RARITY[best].name.toUpperCase() + '!', cx, cy - 95); g.globalAlpha = 1; }
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
}
{
  // Händler: Einzeltruhe → Bühne; Tippen nach dem Öffnen kauft & öffnet sofort die nächste gleiche Truhe
  const _oc = openChest;
  openChest = function (id, onClose, extraBtns) {
    const D = chestDef(id);
    if (onClose || extraBtns || D.reel || typeof q71Here !== 'function' || !q71Here()) return _oc.apply(this, arguments);
    let first = true;
    const roll = () => { const loot = rollChest(id); applyLoot(loot); persist(); return { tier: id % 1000, loot, title: `{chest} ${D.name}` }; };
    const can = () => save[D.cur] >= D.price;
    t712Stage(() => { if (first) { first = false; return roll(); } if (!can()) return null; save[D.cur] -= D.price; persist(); updateMenu(); return roll(); },
      () => { if (typeof q71Refresh === 'function') q71Refresh(); else renderPage(); },
      { peek: () => can() ? `noch eine (${D.cur === 'gold' ? '{gold}' : '{gem}'} ${fmt(D.price)})` : null });
  };
  // Offene Truhen nach dem Lauf: eine nach der anderen, ohne Menü dazwischen
  openPending = function (done) {
    if (!save.pending.length) { if (done) done(); return; }
    hidePanel();
    t712Stage(() => { if (!save.pending.length) return null; const id = save.pending.shift(); const loot = rollChest(id); applyLoot(loot); persist(); return { tier: id % 1000, loot, title: `{chest} ${chestDef(id).name}${save.pending.length ? ` · noch ${save.pending.length}` : ''}` }; },
      done, { peek: () => save.pending.length ? `nächste Truhe (${save.pending.length})` : null,
        allBtn: () => save.pending.length > 1 ? `{bolt} Rest öffnen (${save.pending.length})` : '', onAll: () => openAllPending(done) });
  };
}
// Die alte Einzel-Truhen-Animation mit Beute-Fenster nicht mehr doppelt zeigen
{ const _bb = blessBlocked; blessBlocked = function () { return _bb.apply(this, arguments) || !!document.querySelector('.t712'); }; }
