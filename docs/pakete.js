'use strict';
/* ================= 6.2 · Paket E: Truhen, Enthüllungen, Freyjas Automat, Max-Raum, Götterbaum, Komfort ================= */

function peBestRar(loot) {
  let b = 0;
  for (const l of loot || []) {
    if (l.k === 'weapon' && l.item) b = Math.max(b, l.item.rar);
    else if (l.k === 'outfit' && OUTFIT[l.id]) b = Math.max(b, OUTFIT[l.id].rar);
    else if (l.k === 'cosm' && typeof COSM !== 'undefined' && COSM[l.id]) b = Math.max(b, COSM[l.id].rar);
    else if (CUR[l.k]) b = Math.max(b, CUR[l.k].r || 0);
  }
  return b;
}
function peBestWeapon(loot) {
  let w = null; for (const l of loot || []) if (l.k === 'weapon' && l.item && (!w || l.item.rar > w.rar)) w = l.item; return w;
}
function peOverlay(cls) {
  const ov = document.createElement('div'); ov.className = 'peOv ' + (cls || '');
  const cv = document.createElement('canvas'); ov.appendChild(cv); document.body.appendChild(ov);
  const dpr = Math.min(2, window.devicePixelRatio || 1), w = window.innerWidth, h = window.innerHeight;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  const g = cv.getContext('2d'); g.scale(dpr, dpr);
  return { ov, cv, g, w, h };
}
function peRgb(rar) { return hexRgb(RARITY[rar].col); }

/* ---------- 1) Truhen: antippen, Vorahnung, Aufbrechen ---------- */
save.fastChest = !!save.fastChest;
{
  const _rc = rollChest;
  rollChest = function (id) {
    const loot = _rc.apply(this, arguments), D = chestDef(id);
    if (!D.reel && !D.daily && Math.random() < 0.08) { const extra = _rc.apply(this, arguments)[0]; if (extra) { extra.lucky = true; loot.push(extra); loot.lucky = true; } }
    return loot;
  };
}
function peChestOpen(tier, loot, done) {
  const best = peBestRar(loot), O = peOverlay('peChest'), { ov, g, w, h } = O;
  const bar = document.createElement('div'); bar.className = 'peBar';
  bar.innerHTML = rich(`<span class="peTip">Tippe auf die Truhe!</span><label class="peFast"><input type="checkbox" ${save.fastChest ? 'checked' : ''}> immer überspringen</label><button class="btn mini" data-skip>{skip} Überspringen</button>`);
  ov.appendChild(bar);
  if (loot.lucky) { const lb = document.createElement('div'); lb.className = 'peLucky'; lb.innerHTML = rich('{star} Glückstruhe! +1 Bonus-Belohnung'); ov.appendChild(lb); }
  bar.querySelector('input').onchange = e => { save.fastChest = e.target.checked; persist(); };
  const cx = w / 2, cy = h * 0.47, sc = Math.min(w * 0.8, 360) / 85;
  let taps = 0, kick = 0, burst = -1, t0 = performance.now(), lastTap = t0, raf = 0, ended = false, cracks = [];
  const P = [], stageRar = () => Math.min(best, Math.round(best * taps / 3));
  const hint = () => peRgb(stageRar());
  const tap = () => {
    if (burst >= 0) return;
    taps++; kick = 1; lastTap = performance.now();
    const col = hint();
    for (let i = 0; i < 2 + taps; i++) { const a = rand(-Math.PI, 0); cracks.push({ a, len: rand(14, 26) * sc / 4, x: rand(-22, 22), y: rand(-6, 10) }); }
    for (let i = 0; i < 14 + taps * 6; i++) { const a = rand(0, TAU), s = rand(80, 260); P.push({ x: cx + rand(-30, 30), y: cy - 10, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, life: rand(0.4, 0.9), col: `rgb(${col})`, sz: rand(2, 5) }); }
    if (taps === 1) sfx('hit'); else if (taps === 2) sfx('coin'); else sfx('kill');
    if (stageRar() >= 3 && taps >= 2) sfx('zap');
    if (taps >= 3) { burst = performance.now(); sfx('chest'); setTimeout(() => sfx(best >= 3 ? 'level' : 'loot'), 150);
      for (let i = 0; i < 70; i++) { const a = rand(0, TAU), s = rand(160, 520); P.push({ x: cx, y: cy - 20, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 120, life: rand(0.6, 1.3), col: i % 3 ? `rgb(${col})` : '#fff', sz: rand(2, 6) }); } }
  };
  const finish = () => { if (ended) return; ended = true; cancelAnimationFrame(raf); ov.classList.add('out'); setTimeout(() => { ov.remove(); done(); }, 220); };
  ov.addEventListener('pointerdown', e => { if (e.target.closest('.peBar')) return; tap(); });
  bar.querySelector('[data-skip]').onclick = finish;
  let last = performance.now();
  const step = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = (now - t0) / 1000;
    if (burst < 0 && now - lastTap > (taps ? 850 : 1300)) tap(); // tippt von selbst weiter
    kick = Math.max(0, kick - dt * 3.5);
    g.clearRect(0, 0, w, h);
    const col = hint(), bt = burst >= 0 ? (now - burst) / 1000 : 0;
    g.fillStyle = 'rgba(6,4,2,.82)'; g.fillRect(0, 0, w, h);
    // Lichtschein
    const gl = 0.25 + taps * 0.18 + (burst >= 0 ? 0.4 : 0) + Math.sin(t * 6) * 0.05;
    const rg = g.createRadialGradient(cx, cy, 10, cx, cy, Math.min(w, h) * 0.55); rg.addColorStop(0, `rgba(${col},${Math.min(0.85, gl)})`); rg.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = rg; g.fillRect(0, 0, w, h);
    if (burst >= 0) { // Strahlen
      g.save(); g.translate(cx, cy - 20); g.rotate(t * 0.5); g.globalCompositeOperation = 'lighter';
      const n = best >= 4 ? 18 : best >= 3 ? 14 : 10, L = Math.max(w, h) * Math.min(1, bt * 2.5);
      for (let i = 0; i < n; i++) { g.rotate(TAU / n); const lg = g.createLinearGradient(0, 0, 0, -L); lg.addColorStop(0, `rgba(${col},.55)`); lg.addColorStop(1, `rgba(${col},0)`);
        g.fillStyle = lg; g.beginPath(); g.moveTo(-6, 0); g.lineTo(-26, -L); g.lineTo(26, -L); g.lineTo(6, 0); g.closePath(); g.fill(); }
      g.restore();
    }
    // Truhe
    const sh = burst < 0 ? Math.sin(t * 60) * kick * 7 + (taps ? Math.sin(t * 30) * taps * 0.6 : 0) : 0, sz = sc * (1 + kick * 0.08 + (burst >= 0 ? Math.max(0, 0.2 - bt) : 0));
    g.save(); drawChest(g, tier, cx + sh, cy + 30, sz, burst >= 0, t); g.restore();
    // Risse mit Licht
    if (burst < 0 && cracks.length) { g.save(); g.translate(cx + sh, cy + 30 - 10 * sz / 4); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${col},.95)`; g.lineWidth = 2; g.shadowColor = `rgb(${col})`; g.shadowBlur = 12;
      for (const c of cracks) { g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(c.x + Math.cos(c.a) * c.len * 0.5, c.y + Math.sin(c.a) * c.len * 0.5 + 3); g.lineTo(c.x + Math.cos(c.a) * c.len, c.y + Math.sin(c.a) * c.len); g.stroke(); }
      g.restore(); }
    // Partikel
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = P.length - 1; i >= 0; i--) { const q = P[i]; q.life -= dt; if (q.life <= 0) { P.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 420 * dt;
      g.globalAlpha = Math.min(1, q.life * 2); g.fillStyle = q.col; g.fillRect(q.x - q.sz / 2, q.y - q.sz / 2, q.sz, q.sz); }
    g.restore();
    if (burst >= 0 && bt < 0.25) { g.fillStyle = `rgba(255,255,255,${(0.25 - bt) * 3})`; g.fillRect(0, 0, w, h); }
    // Seltenheits-Vorahnung
    const sr = stageRar(); g.textAlign = 'center'; g.font = '900 22px system-ui, sans-serif'; g.fillStyle = RARITY[sr].col; g.shadowColor = '#000'; g.shadowBlur = 6;
    if (taps) g.fillText(burst >= 0 ? RARITY[best].name.toUpperCase() + '!' : '…' + RARITY[sr].name + '?', cx, cy - 150 * Math.min(1, sc / 3.5)); g.shadowBlur = 0;
    if (burst >= 0 && bt > (best >= 3 ? 1.1 : 0.75)) { finish(); return; }
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
}
{
  const _slp = showLootPanel;
  showLootPanel = function (title, ids, loot, onClose, extraBtns) {
    const args = arguments, self = this;
    const D = chestDef(ids[0]);
    const show = () => _slp.apply(self, args);
    if (ids.length === 1 && !D.reel && !save.fastChest && !document.querySelector('.peOv')) { hidePanel(); return peChestOpen(ids[0] % 1000, loot, show); }
    show();
  };
}

/* ---------- 2) Enthüllung legendärer & mythischer Waffen ---------- */
function peReveal(item, done, more) {
  if (!item || document.querySelector('.peReveal')) { done && done(); return; }
  const myth = item.rar >= 4, R = RARITY[item.rar], col = peRgb(item.rar), O = peOverlay('peReveal r' + item.rar), { ov, g, w, h } = O;
  const info = document.createElement('div'); info.className = 'peInfo';
  info.innerHTML = rich(`<div class="peRar" style="color:${R.col}">${R.name.toUpperCase()}</div><div class="peName" style="color:${R.col}">${weaponName(item)}</div>
    <div class="peSub">${WTYPES[item.type].name}${item.elem ? ' · ' + ELEM[item.elem].ic + ' ' + ELEM[item.elem].name : ''}</div>${more ? `<div class="peSub">+${more} weitere Funde</div>` : ''}<div class="peTap">Tippen zum Fortfahren</div>`);
  ov.appendChild(info);
  const cx = w / 2, cy = h * 0.42, T_IN = myth ? 1.5 : 0.9, P = [];
  let t0 = performance.now(), last = t0, raf = 0, ended = false, flashed = false;
  sfx('level');
  const finish = () => { if (ended) return; ended = true; cancelAnimationFrame(raf); ov.classList.add('out'); setTimeout(() => { ov.remove(); done && done(); }, 260); };
  ov.addEventListener('pointerdown', () => { if ((performance.now() - t0) / 1000 > T_IN + 0.5) finish(); });
  const metal = R.metal, ec = item.elem ? ELEM[item.elem].col : null;
  const step = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = (now - t0) / 1000, k = Math.min(1, t / T_IN);
    g.clearRect(0, 0, w, h);
    g.fillStyle = `rgba(4,2,4,${Math.min(0.9, 0.6 + t * 1.5)})`; g.fillRect(0, 0, w, h);
    // Runenkreis zeichnet sich
    const rad = Math.min(w, h) * 0.3;
    g.save(); g.translate(cx, cy); g.globalCompositeOperation = 'lighter';
    g.strokeStyle = `rgba(${col},.85)`; g.lineWidth = 3; g.shadowColor = `rgb(${col})`; g.shadowBlur = 16;
    g.beginPath(); g.arc(0, 0, rad, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, k * 1.4)); g.stroke();
    g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, rad * 0.82, Math.PI / 2, Math.PI / 2 - TAU * Math.min(1, k * 1.2), true); g.stroke();
    g.rotate(t * (myth ? 0.5 : 0.3)); g.lineWidth = 2.2;
    const nR = myth ? 12 : 8;
    for (let i = 0; i < nR; i++) if (i / nR < k * 1.3) { const a = i * TAU / nR; drawRune(g, i, Math.cos(a) * rad * 0.91, Math.sin(a) * rad * 0.91, 4.4); }
    g.shadowBlur = 0; g.restore();
    // Energie sammelt sich
    if (t < T_IN) for (let i = 0; i < (myth ? 6 : 3); i++) { const a = rand(0, TAU), d = rand(rad * 1.2, rad * 2); P.push({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, tx: cx, ty: cy, life: 0.6, in: true, col: Math.random() < 0.3 ? '#fff' : `rgb(${col})` }); }
    if (t >= T_IN && !flashed) { flashed = true; sfx('boom'); setTimeout(() => sfx('chest'), 120); if (navigator.vibrate) try { navigator.vibrate(myth ? [40, 40, 80] : 40); } catch (e) { /* */ }
      for (let i = 0; i < (myth ? 120 : 60); i++) { const a = rand(0, TAU), s = rand(150, 650); P.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.6, 1.6), col: i % 4 ? `rgb(${col})` : '#fff', sz: rand(2, 6) }); }
      info.classList.add('show'); }
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = P.length - 1; i >= 0; i--) { const q = P[i]; q.life -= dt; if (q.life <= 0) { P.splice(i, 1); continue; }
      if (q.in) { q.x += (q.tx - q.x) * dt * 5; q.y += (q.ty - q.y) * dt * 5; g.globalAlpha = 0.9; g.fillStyle = q.col; g.fillRect(q.x - 1.5, q.y - 1.5, 3, 3); }
      else { q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.97; q.vy *= 0.97; q.vy += 60 * dt; g.globalAlpha = Math.min(1, q.life); g.fillStyle = q.col; g.fillRect(q.x - q.sz / 2, q.y - q.sz / 2, q.sz, q.sz); } }
    g.restore();
    if (t >= T_IN) {
      const bt = t - T_IN;
      // Strahlen + Stoßwelle
      g.save(); g.translate(cx, cy); g.globalCompositeOperation = 'lighter'; g.rotate(t * 0.35);
      const n = myth ? 16 : 10, L = Math.max(w, h);
      for (let i = 0; i < n; i++) { g.rotate(TAU / n); const lg = g.createLinearGradient(0, 0, 0, -L); lg.addColorStop(0, `rgba(${col},.45)`); lg.addColorStop(1, `rgba(${col},0)`); g.fillStyle = lg;
        g.beginPath(); g.moveTo(-4, 0); g.lineTo(-30, -L); g.lineTo(30, -L); g.lineTo(4, 0); g.closePath(); g.fill(); }
      g.restore();
      if (bt < 0.8) { g.save(); g.strokeStyle = `rgba(255,255,255,${0.8 - bt})`; g.lineWidth = 6 * (1 - bt); g.beginPath(); g.arc(cx, cy, 20 + bt * Math.max(w, h), 0, TAU); g.stroke(); g.restore(); }
      if (myth) { g.save(); g.translate(cx, cy); drawMythicAura(g, t, rad * 0.62); g.restore(); }
      // Waffe
      const pop = bt < 0.35 ? 0.4 + bt / 0.35 * 0.8 : 1.2 - Math.min(0.2, (bt - 0.35) * 0.6), ws = Math.min(w, h) / 70 * pop;
      g.save(); g.translate(cx, cy + Math.sin(t * 2.2) * 5); g.rotate(Math.sin(t * 1.4) * 0.08);
      g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(R.col), -rad * 0.55, -rad * 0.55, rad * 1.1, rad * 1.1); g.globalCompositeOperation = 'source-over';
      g.scale(ws, ws); g.lineJoin = 'round'; g.lineCap = 'round'; drawWeaponShape(g, item.type, metal, ec); g.restore();
      if (bt < 0.2) { g.fillStyle = `rgba(255,255,255,${(0.2 - bt) * 5})`; g.fillRect(0, 0, w, h); }
      if (bt > (myth ? 6 : 4.5)) { finish(); return; }
    }
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
}
// Die vorhandene Fund-Warteschlange (glanz.js) zeigt Waffen jetzt mit der neuen Enthüllung – und wartet, bis die Truhe offen ist
if (typeof blessShow === 'function') {
  const _bb = blessBlocked; blessBlocked = function () { return _bb.apply(this, arguments) || !!document.querySelector('.peChest'); };
  const _bs = blessShow;
  blessShow = function (E) {
    if (!E || E.kind !== 'weapon' || !E.item) return _bs.apply(this, arguments);
    blessOn = true;
    peReveal(E.item, () => { blessOn = false; blessPump(); }, E.more);
  };
}

/* ---------- 3) Neuer Automat: Freyjas Katzenwalzen + Münzregen ---------- */
if (typeof MACH !== 'undefined') {
  const FO = [
    { id: 'walkuere', machine: 'freyja', rar: 3, name: 'Walküre von Fólkvangr', atk: 0.15, hp: 0.12, aspd: 0.06, bonusTxt: '+15 % Angriff, +12 % Leben, +6 % Tempo', helmet: 'winged', helm: '#f4f0ff',
      body: '#b84a8a', body2: '#6a1a4a', trim: '#ffd8f0', beard: '#ffe0a0', beard2: '#d8a040', beardStyle: 'braided', ring: '#ffd86a', skin: '#f2c8a8', boots: '#4a1a34', cuff: '#ffd8f0',
      cape: '#8a2a6a', capeTrim: '#ffd86a', pauldron: '#f0e0f8', detail: 'crystal', glow: '#ff9ad8' },
    { id: 'brisingamen', machine: 'freyja', rar: 4, name: 'Trägerin von Brísingamen', atk: 0.3, hp: 0.25, crit: 0.1, gold: 0.15, bonusTxt: '+30 % Angriff, +25 % Leben, +10 % Krit, +15 % Gold', helmet: 'crown', helm: '#ffcf5a',
      body: '#f070b8', body2: '#8a1a5a', trim: '#fff0a0', beard: '#fff0d0', beard2: '#e8b860', beardStyle: 'long', ring: '#ff6ac8', skin: '#f4cfb0', boots: '#5a1a3a', cuff: '#fff0a0',
      cape: '#4a0e3a', capeTrim: '#ff9ad8', pauldron: '#ffd86a', detail: 'king', glow: '#ff7ad0' },
  ];
  for (const o of FO) { o.slot = true; o.cost = 0; OUTFITS.push(o); OUTFIT[o.id] = o; }
  OUTFIT.walkuere.perk = 'Walkürenruf: Jeder 8. Kill heilt 6 % Leben';
  OUTFIT.brisingamen.perk = 'Goldtränen: Kills haben 10 % Chance auf Freyjas Goldtränen';
  for (const o of FO) o.bonusTxt += ' · ✦ ' + o.perk;
  const FW = [
    ['falkenbogen', 'crossbow', 'Falkenfeder-Armbrust', 'Zielsuchende Falkenbolzen, +10 % Krit', '#ffb0e0', { homing: true, crit: 0.2 }, 'Falkenflug', 'Freyjas Falkengewand'],
    ['seidstab', 'grimoire', 'Seiðr-Stab', '4 Zauberblüten, die Gegner suchen', '#ff8ad8', { count: 4, atk: 0.42, col: '#ff8ad8' }, 'Seherinnenstab', 'Zauber von Fólkvangr'],
  ];
  GM_WEAPONS.freyja = [];
  for (const [k, base, name, desc, tint, mods, L, M] of FW) {
    const wt = Object.assign({}, WTYPES[base], mods, { name, desc, ic: `{w_${k}}`, base, tint, slot: true, machine: 'freyja' });
    wt.atk = +(wt.atk * 1.12).toFixed(3); WTYPES[k] = wt; LEGEND_NAMES[k] = L; MYTHIC_NAMES[k] = M; GM_WEAPONS.freyja.push(k);
    if (typeof W_HEAD !== 'undefined') W_HEAD[k] = W_HEAD[base];
  }
  const glowAt = (g, x, y, r, c, a = 1) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= a; g.drawImage(glowSpr(c), x - r, y - r, r * 2, r * 2); g.restore(); };
  WF.falkenbogen = g => {
    glowAt(g, 0, -4, 15, '#ff9ad8');
    g.beginPath(); g.moveTo(-2.6, -8); g.lineTo(2.6, -8); g.lineTo(3, 9); g.lineTo(1.6, 13.5); g.lineTo(-1.6, 13.5); g.lineTo(-3, 9); g.closePath(); g.lineWidth = 1.2; fs(g, '#6a2a4a', OL);
    for (const s of [-1, 1]) { // Falkenschwingen als Bogenarme
      g.beginPath(); g.moveTo(0, -6); g.quadraticCurveTo(s * 8, -12, s * 16, -2); for (let i = 0; i < 4; i++) { g.lineTo(s * (14 - i * 3), 1 + i * 0.6); g.lineTo(s * (12.5 - i * 3), -1.5 + i * 0.7); } g.closePath();
      g.lineWidth = 1.1; fs(g, '#c88a5a', OL); g.strokeStyle = '#7a4a2a'; g.lineWidth = 0.6; ln(g, s * 3, -7, s * 13, -3);
    }
    g.strokeStyle = '#ffe0f0'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-15.5, -1); g.lineTo(0, 3.6); g.lineTo(15.5, -1); g.stroke();
    g.strokeStyle = OL; g.lineWidth = 2; ln(g, 0, 3.6, 0, -15); g.strokeStyle = '#ff9ad8'; g.lineWidth = 1; ln(g, 0, 3.6, 0, -15);
    g.beginPath(); g.moveTo(0, -19); g.lineTo(2.4, -14.5); g.lineTo(-2.4, -14.5); g.closePath(); g.lineWidth = 0.8; fs(g, '#ffd8f0', OL);
    g.beginPath(); g.arc(0, 2, 1.8, 0, TAU); fs(g, '#ff6ac8', OL);
  };
  WF.seidstab = g => {
    glowAt(g, 0, -15, 16, '#ff8ad8');
    g.strokeStyle = OL; g.lineWidth = 4.4; ln(g, 0, 17, 0, -10); g.strokeStyle = '#7a4a2a'; g.lineWidth = 2.6; ln(g, 0, 17, 0, -10);
    g.strokeStyle = '#ffd86a'; g.lineWidth = 0.7; for (let y = 10; y < 16; y += 1.6) ln(g, -1.4, y, 1.4, y + 0.8);
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6; g.beginPath(); g.ellipse(Math.cos(a) * 4.6, -15 + Math.sin(a) * 4.6, 3, 4.6, a + Math.PI / 2, 0, TAU); g.lineWidth = 0.9; fs(g, i % 2 ? '#ffb0e0' : '#ff7ac8', OL); }
    g.beginPath(); g.arc(0, -15, 2.8, 0, TAU); g.lineWidth = 0.9; fs(g, '#ffe07a', OL); g.fillStyle = '#fff'; circ(g, -0.8, -15.8, 0.8);
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 3, -7, 1.4, 3, s * 0.7, 0, TAU); g.lineWidth = 0.7; fs(g, '#7ad04a', OL); }
  };
  if (typeof COSM !== 'undefined') Object.assign(COSM, {
    falkenmantel: { m: 'freyja', rar: 4, name: 'Falkengewand', desc: 'Freyjas Federmantel – du schwebst ein wenig',
      back(g, t) { glowAt(g, 0, -6, 36, '#ff9ad8', 0.3); const fl = Math.sin(t * 3) * 0.14;
        for (const s of [-1, 1]) { g.save(); g.translate(s * 5, -6); g.rotate(s * (0.15 + fl)); g.scale(s, 1);
          for (let i = 0; i < 7; i++) { const k = i / 6; g.beginPath(); g.ellipse(10 + k * 14, -6 + k * 12, 3.2, 9 - k * 3, 0.6 + k * 0.5, 0, TAU); g.lineWidth = 1; fs(g, i % 2 ? '#d89a6a' : '#f0c890', OL);
            g.strokeStyle = 'rgba(122,74,42,.7)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(10 + k * 14, -11 + k * 12); g.lineTo(10 + k * 14, -1 + k * 12); g.stroke(); }
          g.restore(); } } },
    herzensglanz: { m: 'freyja', rar: 3, name: 'Herzensglanz', desc: 'Rosenblätter und kleine Herzen umschweben dich',
      front(g, t) { g.save(); g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 6; i++) { const a = t * 0.9 + i * TAU / 6, x = Math.cos(a) * 20, y = -6 + Math.sin(a) * 8 + Math.sin(t * 2 + i) * 3, s = 1.6 + Math.sin(t * 3 + i) * 0.4;
          g.fillStyle = i % 2 ? 'rgba(255,120,200,.85)' : 'rgba(255,200,230,.85)'; g.beginPath(); g.moveTo(x, y + s * 1.6); g.bezierCurveTo(x - s * 2.4, y, x - s, y - s * 1.6, x, y - s * 0.4); g.bezierCurveTo(x + s, y - s * 1.6, x + s * 2.4, y, x, y + s * 1.6); g.fill(); }
        g.restore(); } },
  });
  MACH.freyja = { god: 'Freyja', name: 'Freyjas Katzenwalzen', runes: 'ᚠᚱᛖᛃᚨ', col: '#ff8ad8', dark: '#3a0e2a', jack: 'cat', jackName: 'Katze', outfits: FO.map(o => o.id), weapons: GM_WEAPONS.freyja,
    cosm: ['falkenmantel', 'herzensglanz'], laugh: 'Die Katzen gähnen… diesmal nichts.' };
  GM_ORDER.push('freyja');
  if (typeof SYM_NAME !== 'undefined') SYM_NAME.cat = 'Katze';
  const _gsn = GM_SYM_NAME; GM_SYM_NAME = function (s) { return s === 'cat' ? 'Katzen' : _gsn(s); };
  const _ds = drawSym;
  drawSym = function (g, k) {
    if (k !== 'cat') return _ds.apply(this, arguments);
    g.save(); g.translate(48, 50); g.lineJoin = 'round'; g.lineCap = 'round';
    const ol = '#1a0f08';
    g.shadowColor = '#ff8ad8'; g.shadowBlur = 12;
    g.beginPath(); g.moveTo(-26, 30); g.quadraticCurveTo(-32, 0, -20, -14); g.lineTo(-24, -36); g.lineTo(-8, -22); g.quadraticCurveTo(0, -25, 8, -22); g.lineTo(24, -36); g.lineTo(20, -14); g.quadraticCurveTo(32, 0, 26, 30); g.closePath();
    const gr = g.createLinearGradient(0, -36, 0, 30); gr.addColorStop(0, '#ffb070'); gr.addColorStop(1, '#c85a1a'); g.fillStyle = gr; g.fill(); g.shadowBlur = 0; g.lineWidth = 4; g.strokeStyle = ol; g.stroke();
    g.fillStyle = '#ffd0e8'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 19, -18); g.lineTo(s * 21, -30); g.lineTo(s * 12, -21); g.closePath(); g.fill(); }
    g.strokeStyle = '#8a3a0a'; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 6, -16); g.lineTo(s * 4, -8); g.stroke(); }
    for (const s of [-1, 1]) { g.fillStyle = '#9aff6a'; g.beginPath(); g.ellipse(s * 10, -2, 5, 6, 0, 0, TAU); g.fill(); g.lineWidth = 2.5; g.strokeStyle = ol; g.stroke(); g.fillStyle = ol; g.beginPath(); g.ellipse(s * 10, -2, 1.6, 5, 0, 0, TAU); g.fill(); }
    g.fillStyle = '#ff6a9a'; g.beginPath(); g.moveTo(-3.5, 7); g.lineTo(3.5, 7); g.lineTo(0, 11); g.closePath(); g.fill();
    g.strokeStyle = ol; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 11); g.quadraticCurveTo(-4, 16, -8, 13); g.moveTo(0, 11); g.quadraticCurveTo(4, 16, 8, 13); g.stroke();
    g.strokeStyle = '#fff'; g.lineWidth = 1.5; for (const s of [-1, 1]) for (const dy of [-2, 3]) { g.beginPath(); g.moveTo(s * 12, 9 + dy * 0.6); g.lineTo(s * 30, 6 + dy * 1.6); g.stroke(); }
    g.restore();
  };
  const _gd = gmDecide;
  gmDecide = function (m) { const R_ = _gd.apply(this, arguments); if (m === 'freyja' && R_.res === 'jack' && !R_.great) R_.msg = 'JACKPOT! Freyjas Katzen schnurren!'; return R_; };
  // Walküre / Brísingamen-Effekte
  const _ke = killEnemy;
  killEnemy = function (e) {
    const r = _ke.apply(this, arguments);
    if (run && p && e) {
      if (save.outfit === 'walkuere') { run.peWal = (run.peWal || 0) + 1; if (run.peWal % 8 === 0) { p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.06 * (p.healMul || 1)); spark(p.x, p.y, '#ff9ad8', 8, 120, 2.5, 0.4); } }
      if (save.outfit === 'brisingamen' && Math.random() < 0.1) for (let i = 0; i < 4; i++) dropPickup('gold', e.x + rand(-14, 14), e.y + rand(-10, 10), Math.max(1, Math.round((3 + run.ch * 2) * p.goldMul)));
    }
    return r;
  };
}
// Gewinnregen + Enthüllung im Automaten
if (typeof slotResult === 'function') {
  const _sr = slotResult;
  slotResult = function (R_) {
    const auto = !!gmAuto, r = _sr.apply(this, arguments);
    if (!auto && R_ && curTab === 'slots') {
      if (R_.big) peCoinRain(R_.res === 'jack' || R_.great ? 1 : 0.55);
    }
    return r;
  };
}
function peCoinRain(power) {
  const mc = document.querySelector('.slotMachine'); if (!mc) return;
  const old = mc.querySelector('.peRain'); if (old) old.remove();
  const cv = document.createElement('canvas'); cv.className = 'peRain'; mc.appendChild(cv);
  const w = mc.clientWidth, h = mc.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = w * dpr; cv.height = h * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr);
  const C = [], n = Math.round(60 * power), col = MACH[gmCur()].col;
  for (let i = 0; i < n; i++) C.push({ x: rand(0, w), y: rand(-h, -10), vy: rand(160, 340), vx: rand(-30, 30), r: rand(5, 9), a: rand(0, TAU), va: rand(4, 10), gem: Math.random() < 0.25 });
  const t0 = performance.now(); let last = t0;
  const step = now => {
    if (!cv.isConnected) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = (now - t0) / 1000;
    g.clearRect(0, 0, w, h);
    if (t < 0.6) { g.fillStyle = `rgba(${hexRgb(col)},${(0.6 - t) * 0.5})`; g.fillRect(0, 0, w, h); }
    for (const c of C) { c.y += c.vy * dt; c.x += c.vx * dt; c.a += c.va * dt;
      g.save(); g.translate(c.x, c.y);
      if (c.gem) { g.rotate(c.a * 0.3); g.beginPath(); g.moveTo(0, -c.r); g.lineTo(c.r * 0.8, 0); g.lineTo(0, c.r); g.lineTo(-c.r * 0.8, 0); g.closePath(); g.fillStyle = '#8fe6ff'; g.fill(); g.strokeStyle = '#1a3a5a'; g.lineWidth = 1.2; g.stroke(); }
      else { g.scale(Math.abs(Math.cos(c.a)) * 0.85 + 0.15, 1); g.beginPath(); g.arc(0, 0, c.r, 0, TAU); g.fillStyle = '#ffd34d'; g.fill(); g.strokeStyle = '#8a5a0a'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(-c.r * 0.4, -c.r * 0.5, c.r * 0.3, c.r * 0.6); }
      g.restore(); }
    if (t < 3) requestAnimationFrame(step); else cv.remove();
  };
  requestAnimationFrame(step);
  for (let i = 0; i < 4; i++) setTimeout(() => sfx('coin'), i * 140);
}

/* ---------- 4) Max’ Bananen-Gewölbe: schöner ---------- */
if (typeof bxB === 'function') {
  const _rf = renderFloor;
  renderFloor = function () {
    const c = _rf.apply(this, arguments); if (!bxB()) return c;
    const g = c.getContext('2d'); g.save(); g.setTransform(2, 0, 0, 2, 0, 0);
    const cx = W / 2;
    // roter Teppich vom Tor zur Arena
    const cw = 64, top = R.y, bot = R.y + R.h * 0.42;
    const cg = g.createLinearGradient(cx - cw / 2, 0, cx + cw / 2, 0); cg.addColorStop(0, '#7a1420'); cg.addColorStop(0.5, '#b8283a'); cg.addColorStop(1, '#7a1420');
    g.fillStyle = cg; g.fillRect(cx - cw / 2, top, cw, bot - top);
    g.fillStyle = '#ffd83a'; g.fillRect(cx - cw / 2, top, 4, bot - top); g.fillRect(cx + cw / 2 - 4, top, 4, bot - top);
    g.globalAlpha = 0.35; for (let y = top + 24; y < bot; y += 48) { g.save(); g.translate(cx, y); g.rotate(-0.5); g.scale(1.2, 1.2); if (typeof bxBanana === 'function') bxBanana(g, 22, 6); g.restore(); } g.globalAlpha = 1;
    // Bananen-Girlande an der oberen Wand
    for (let i = 0; i < 2; i++) {
      const x0 = i ? cx + 70 : R.x + 10, x1 = i ? R.x + R.w - 10 : cx - 70, y0 = R.y - 6;
      g.strokeStyle = '#5a3a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, y0 + 34, x1, y0); g.stroke();
      for (let k = 1; k < 8; k++) { const f = k / 8, x = x0 + (x1 - x0) * f, y = y0 + 34 * 2 * f * (1 - f) + 4; g.save(); g.translate(x, y); g.rotate(1.2 + (k % 2 ? 0.3 : -0.3)); if (typeof bxBanana === 'function') bxBanana(g, 14, 4.5); g.restore(); }
    }
    // Bananenkisten in den Ecken
    for (const [x, y] of [[R.x + 18, R.y + R.h - 70], [R.x + R.w - 58, R.y + R.h - 70], [R.x + R.w - 58, R.y + R.h - 112]]) {
      rr(g, x, y, 40, 34, 3); g.fillStyle = '#9a6a3a'; g.fill(); g.strokeStyle = '#3a2410'; g.lineWidth = 2; g.stroke();
      g.strokeStyle = '#6a4420'; g.lineWidth = 1.5; for (let k = 1; k < 3; k++) { g.beginPath(); g.moveTo(x, y + k * 11.3); g.lineTo(x + 40, y + k * 11.3); g.stroke(); }
      g.fillStyle = '#ffd83a'; g.font = '900 9px system-ui'; g.textAlign = 'center'; g.fillText('MAX', x + 20, y + 21);
      for (let k = 0; k < 3; k++) { g.save(); g.translate(x + 8 + k * 12, y - 2); g.rotate(-0.4 + k * 0.3); if (typeof bxBanana === 'function') bxBanana(g, 13, 4); g.restore(); }
    }
    g.restore();
    return c;
  };
  const _dlf = drawLiveFloor;
  drawLiveFloor = function () {
    const r = _dlf.apply(this, arguments); const B = bxB(); if (!B) return r;
    const g = ctx, t = time, cx = W / 2;
    // goldene Bananen-Statuen auf Sockeln
    for (const sx of [R.x + 42, R.x + R.w - 42]) {
      const sy = R.y + 150;
      rr(g, sx - 22, sy + 14, 44, 26, 3); g.fillStyle = '#5a4a3a'; g.fill(); g.strokeStyle = '#1e140c'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#7a6a5a'; g.fillRect(sx - 22, sy + 14, 44, 4); g.fillStyle = '#ffd83a'; g.font = '900 8px system-ui'; g.textAlign = 'center'; g.fillText('MAX', sx, sy + 32);
      g.save(); g.translate(sx, sy - 14); g.rotate(-1.35 + Math.sin(t * 1.2 + sx) * 0.03); g.scale(2.5, 2.5);
      if (typeof bxBanana === 'function') bxBanana(g, 22, 7, 0); g.restore();
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 + Math.sin(t * 2 + sx) * 0.1; g.drawImage(glowSpr('#ffd83a'), sx - 44, sy - 62, 88, 88); g.restore();
      if (Math.sin(t * 3 + sx) > 0.97) spark(sx + rand(-10, 10), sy - 20 + rand(-14, 14), '#fff6b0', 1, 40, 2, 0.4);
    }
    // Neon-Schild über dem Tor
    const fl = Math.sin(t * 23) > 0.92 ? 0.35 : 1, ny = R.y + 84;
    g.save(); g.globalAlpha = fl; g.shadowColor = '#ffd83a'; g.shadowBlur = 16; g.font = '900 20px system-ui, sans-serif'; g.textAlign = 'center';
    g.strokeStyle = '#ffd83a'; g.lineWidth = 2; g.strokeText('★ MAX’ ARENA ★', cx, ny); g.fillStyle = 'rgba(255,240,170,.9)'; g.fillText('★ MAX’ ARENA ★', cx, ny); g.restore();
    // wandernde Scheinwerfer
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const [x0, ph, c] of [[R.x + 20, 0, '255,216,58'], [R.x + R.w - 20, 2.2, '255,130,200']]) {
      const tx = cx + Math.sin(t * 0.7 + ph) * R.w * 0.32, ty = R.y + R.h * 0.42 + Math.cos(t * 0.5 + ph) * 120;
      const lg = g.createLinearGradient(x0, R.y, tx, ty); lg.addColorStop(0, `rgba(${c},.22)`); lg.addColorStop(1, `rgba(${c},.03)`);
      const a = Math.atan2(ty - R.y, tx - x0) + Math.PI / 2, wd = 70;
      g.fillStyle = lg; g.beginPath(); g.moveTo(x0, R.y); g.lineTo(tx + Math.cos(a) * wd, ty + Math.sin(a) * wd); g.lineTo(tx - Math.cos(a) * wd, ty - Math.sin(a) * wd); g.closePath(); g.fill();
      const sg = g.createRadialGradient(tx, ty, 4, tx, ty, wd); sg.addColorStop(0, `rgba(${c},.16)`); sg.addColorStop(1, `rgba(${c},0)`); g.fillStyle = sg; g.beginPath(); g.arc(tx, ty, wd, 0, TAU); g.fill();
    }
    g.restore();
    // Konfetti nach dem Sieg
    if (B.won && GFX.particles !== 0 && Math.random() < 0.5) parts.push({ x: rand(R.x, R.x + R.w), y: R.y, vx: rand(-30, 30), vy: rand(60, 140), life: 2.5, max: 2.5, col: pick(['#ffd83a', '#ff6a9a', '#6ad8ff', '#9aff6a', '#ffffff']), size: rand(3, 5) });
    return r;
  };
}

/* ---------- 5) Götterbaum: Glühwürmchen, Polarlicht, leistbare Knoten ---------- */
{
  const _ta = treeAnimate;
  treeAnimate = function (cv, bg) {
    // Glühwürmchen-Ebene über dem Baum
    const wrap = cv.parentElement; if (!wrap) return _ta.apply(this, arguments);
    let fx = wrap.querySelector('.peTreeFx'); if (!fx) { fx = document.createElement('canvas'); fx.className = 'peTreeFx'; wrap.insertBefore(fx, cv.nextSibling); }
    const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    fx.width = Math.round(w * dpr); fx.height = Math.round(h * dpr);
    const g = fx.getContext('2d'); g.scale(dpr, dpr);
    const F = Array.from({ length: 34 }, () => ({ x: rand(0, w), y: rand(0, h), vx: rand(-8, 8), vy: rand(-12, -3), ph: rand(0, TAU), s: rand(1.2, 2.6), leaf: Math.random() < 0.35 }));
    let last = performance.now(), b0 = 0, b1 = 0;
    const step = now => {
      if (!fx.isConnected || curTab !== 'power') return;
      if (!tzUiDue(now, last) || (typeof cvVisible === 'function' && !cvVisible(fx))) { requestAnimationFrame(step); return; } // 7.4.6: Takt nach Einstellung
      const B = typeof treeBand === 'function' ? treeBand(fx, h) : [0, h]; if (!B) { requestAnimationFrame(step); return; }
      const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = now / 1000;
      g.clearRect(0, Math.min(b0, B[0]) - 2, w, Math.max(b1, B[1]) - Math.min(b0, B[0]) + 4); b0 = B[0]; b1 = B[1];
      g.save(); g.beginPath(); g.rect(0, B[0], w, B[1] - B[0]); g.clip();
      // Polarlicht-Bänder ziehen langsam
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) { const y0 = h * (0.04 + i * 0.05);
        g.beginPath(); g.moveTo(0, y0); for (let x = 0; x <= w; x += 12) g.lineTo(x, y0 + Math.sin(x * 0.012 + t * (0.3 + i * 0.1) + i) * 22);
        g.lineTo(w, y0 + 60); g.lineTo(0, y0 + 60); g.closePath();
        const ag = g.createLinearGradient(0, y0 - 20, 0, y0 + 60); ag.addColorStop(0, `rgba(${['120,255,200', '140,200,255', '200,140,255'][i]},${0.07 + Math.sin(t * 0.8 + i) * 0.03})`); ag.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = ag; g.fill(); }
      for (const f of F) {
        f.x += (f.vx + Math.sin(t + f.ph) * 6) * dt; f.y += f.vy * dt * (f.leaf ? -1.5 : 1);
        if (f.y < -10) f.y = h + 10; if (f.y > h + 10) f.y = -10; if (f.x < -10) f.x = w + 10; if (f.x > w + 10) f.x = -10;
        const a = 0.35 + Math.sin(t * 2.5 + f.ph) * 0.3;
        if (f.leaf) { g.save(); g.translate(f.x, f.y); g.rotate(t * 1.5 + f.ph); g.fillStyle = `rgba(190,235,255,${a})`; ell(g, 0, 0, 1.6, 3.6); g.restore(); }
        else { g.globalAlpha = Math.max(0, a); g.drawImage(glowSpr('#bff0ff'), f.x - f.s * 4, f.y - f.s * 4, f.s * 8, f.s * 8); g.globalAlpha = 1; }
      }
      g.restore(); g.restore();
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    return _ta.apply(this, arguments);
  };
  const _rp = renderPower;
  renderPower = function () {
    const r = _rp.apply(this, arguments);
    try {
      let n = 0;
      document.querySelectorAll('#treeWrap [data-tn]').forEach(el => {
        const k = el.dataset.tn; if (k === 'root' || !UPG[k]) return;
        const st = treeState(k), l = treeLv(k);
        if ((st === 'open' || st === 'own') && save.gold >= upgCost(k, l)) { el.classList.add('peCan'); n++; }
      });
      const head = document.querySelector('.treeHead');
      if (head && n) head.insertAdjacentHTML('beforeend', rich(`<div class="peCanN">{up} ${n} Knoten jetzt kaufbar</div>`));
    } catch (e) { /* ignore */ }
    return r;
  };
}

/* ---------- 6) Komfort: beste Waffe ausrüsten, Neu-Markierung ---------- */
function peWeaponScore(it) {
  const wt = WTYPES[it.type] || {}, ra = RARITY[it.rar] || RARITY[0];
  return weaponPower(it) * (wt.aspd || 1) * (wt.count ? 1 + (wt.count - 1) * 0.55 : 1) * (wt.aoe ? 1.25 : 1) * (wt.chain ? 1.2 : 1) * (wt.pierce ? 1.1 : 1) * (1 + ((wt.crit || 0) + ra.crit) * 1.2);
}
{
  const _ra = renderArmory;
  renderArmory = function () {
    const r = _ra.apply(this, arguments);
    try {
      if (detailUid !== null) return r;
      const best = save.inv.slice().sort((a, b) => peWeaponScore(b) - peWeaponScore(a))[0], cur = equippedItem();
      const body = $('pageBody'), hint = body.querySelector('.armBar') || body.querySelector('.hint');
      if (best && hint) {
        const same = best.uid === cur.uid;
        hint.insertAdjacentHTML(hint.classList.contains('armBar') ? 'beforebegin' : 'afterend', rich(`<div class="peBest">${weaponCanvas(best, 44)}<span class="grow"><small>Stärkste Waffe (geschätzt)</small><br>${weaponTitle(best)}</span>${same ? '<span class="badge">{check} Ausgerüstet</span>' : '<button class="btn green mini" id="peEqBest">{sword} Ausrüsten</button>'}</div>`));
        paintCanvases(body.querySelector('.peBest'));
        const b = $('peEqBest'); if (b) b.onclick = () => { save.equip = best.uid; persist(); sfx('buy'); updateMenu(); renderPage(); };
      }
      // neu erhaltene Waffen markieren
      const seen = save.peSeenUid || 0;
      body.querySelectorAll('[data-det]').forEach(el => { if (+el.dataset.det > seen && +el.dataset.det !== save.equip) el.classList.add('peNew'); });
      save.peSeenUid = Math.max(seen, ...save.inv.map(i => i.uid)); persist();
    } catch (e) { /* ignore */ }
    return r;
  };
}
