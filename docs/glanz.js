'use strict';
/* ================= v2.7: Glanz – coolere Waffen-Symbole, Ahnen-Segen bei großen Funden, Truhen & Glücksspiel ================= */

/* ---------- 1) Waffen-Symbole: Glanz, Leuchtkante, Element-Effekte, Lichtstrahlen ---------- */
const WI_SPRITE = new Map();
function wiSprite(type, rar, elem) {
  const key = type + '|' + rar + '|' + (elem || '');
  const hit = WI_SPRITE.get(key);
  if (hit) { WI_SPRITE.delete(key); WI_SPRITE.set(key, hit); return hit; } // zuletzt benutzt nach hinten
  // 7.4.6: Speicher begrenzen, aber nur die am längsten unbenutzten Bilder wegwerfen
  // (vorher wurde bei >180 Varianten alles gelöscht und beim Scrollen alles neu – mit Unschärfe-Filter – gebaut)
  while (WI_SPRITE.size >= 200) WI_SPRITE.delete(WI_SPRITE.keys().next().value);
  const S = 240, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), R_ = RARITY[rar], wt = WTYPES[type] || {};
  // Waffe in Ruhe auf eigene Ebene zeichnen
  const base = document.createElement('canvas'); base.width = base.height = S; const b = base.getContext('2d');
  b.translate(S / 2, S / 2 + 6); b.scale(S / 46, S / 46); b.rotate(0.5);
  drawWeaponShape(b, type, R_.metal, elem ? ELEM[elem].col : null);
  // Glanzstreifen nur auf der Waffe
  b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-atop';
  const sh = b.createLinearGradient(S * 0.15, S * 0.1, S * 0.85, S * 0.9);
  sh.addColorStop(0.28, 'rgba(255,255,255,0)'); sh.addColorStop(0.4, 'rgba(255,255,255,.38)'); sh.addColorStop(0.46, 'rgba(255,255,255,0)');
  b.fillStyle = sh; b.fillRect(0, 0, S, S);
  if (rar >= 3 || wt.tint) { // Runen-Schimmer in Seltenheits- bzw. Level-Farbe von unten
    const tg = b.createLinearGradient(0, S, 0, S * 0.35); tg.addColorStop(0, (wt.tint || R_.col) + '66'); tg.addColorStop(1, 'rgba(0,0,0,0)');
    b.fillStyle = tg; b.fillRect(0, 0, S, S);
  }
  b.globalCompositeOperation = 'source-over';
  // Schatten
  const shd = document.createElement('canvas'); shd.width = shd.height = S; const sx = shd.getContext('2d');
  sx.drawImage(base, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#000'; sx.fillRect(0, 0, S, S);
  g.save(); g.globalAlpha = 0.5; g.filter = 'blur(5px)'; g.drawImage(shd, 5, 9); g.restore();
  // Leuchtkante (ab Episch, Level-/Glückswaffen in ihrer Farbe)
  if (rar >= 2 || wt.tint) {
    const col = rar >= 3 ? R_.col : (wt.tint || R_.col);
    g.save(); g.shadowColor = col; g.shadowBlur = rar >= 3 ? 22 : 14;
    for (let i = 0; i < (rar >= 4 ? 3 : 2); i++) g.drawImage(base, 0, 0);
    g.restore();
  }
  g.drawImage(base, 0, 0);
  WI_SPRITE.set(key, c); return c;
}
function drawWeaponIcon(g, w, h, type, rar, elem, t, opt = {}) {
  const R_ = RARITY[rar], rgb = hexRgb(R_.col), cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2;
  g.save();
  if (!opt.miss) {
    // Hintergrund-Glühen
    const gr = g.createRadialGradient(cx, cy, r * 0.05, cx, cy, r);
    gr.addColorStop(0, `rgba(${rgb},${0.42 + rar * 0.05})`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // Lichtstrahlen ab Episch
    if (rar >= 2) {
      g.save(); g.translate(cx, cy); g.rotate(t * (rar >= 3 ? 0.35 : 0.18)); g.globalCompositeOperation = 'lighter';
      const n = rar >= 3 ? 12 : 8;
      for (let i = 0; i < n; i++) { const a = i * TAU / n; g.fillStyle = `rgba(${rgb},${rar >= 3 ? 0.16 : 0.09})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - 0.11) * r * 1.2, Math.sin(a - 0.11) * r * 1.2); g.lineTo(Math.cos(a + 0.11) * r * 1.2, Math.sin(a + 0.11) * r * 1.2); g.closePath(); g.fill(); }
      g.restore();
    }
    if (rar === 4) { g.save(); g.translate(cx, cy); drawMythicAura(g, t, r * 0.82); g.restore(); }
  }
  // Waffe
  const sp = wiSprite(type, rar, elem), sz = Math.min(w, h) * 1.08;
  if (opt.miss) { g.globalAlpha = 0.22; g.filter = 'brightness(0)'; }
  if (opt.miss && typeof g.filter !== 'string') { // ältere Safari-Versionen kennen keinen Canvas-Filter: Silhouette selbst bauen
    const sc = document.createElement('canvas'); sc.width = sp.width; sc.height = sp.height; const sx = sc.getContext('2d');
    sx.drawImage(sp, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#000'; sx.fillRect(0, 0, sc.width, sc.height);
    g.drawImage(sc, cx - sz / 2, cy - sz / 2, sz, sz);
  } else g.drawImage(sp, cx - sz / 2, cy - sz / 2, sz, sz);
  g.filter = 'none'; g.globalAlpha = 1;
  if (!opt.miss) {
    // Element-Partikel
    if (elem === 'fire') for (let i = 0; i < 6; i++) { const ph = (t * 0.6 + i / 6) % 1, x = cx + Math.sin(i * 2.3 + t) * r * 0.55, y = cy + r * 0.55 - ph * r * 1.1; g.fillStyle = `rgba(255,${140 + i * 15},40,${1 - ph})`; g.beginPath(); g.arc(x, y, r * 0.055 * (1 - ph * 0.5), 0, TAU); g.fill(); }
    if (elem === 'ice') { g.strokeStyle = 'rgba(200,245,255,.9)'; g.lineWidth = Math.max(1, r * 0.03); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + t * 0.4, x = cx + Math.cos(a) * r * 0.7, y = cy + Math.sin(a) * r * 0.7, s = r * 0.08; for (let k = 0; k < 3; k++) { const b = k * Math.PI / 3; g.beginPath(); g.moveTo(x - Math.cos(b) * s, y - Math.sin(b) * s); g.lineTo(x + Math.cos(b) * s, y + Math.sin(b) * s); g.stroke(); } } }
    if (elem === 'bolt') { g.strokeStyle = `rgba(255,240,120,${0.6 + Math.sin(t * 20) * 0.4})`; g.lineWidth = Math.max(1, r * 0.035); for (let i = 0; i < 2; i++) { const a = i * Math.PI + t * 0.8, x = cx + Math.cos(a) * r * 0.66, y = cy + Math.sin(a) * r * 0.66, s = r * 0.12; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x - s * 0.5, y); g.lineTo(x + s * 0.3, y); g.lineTo(x - s * 0.2, y + s); g.stroke(); } }
    // Funkeln ab Legendär
    if (rar >= 3) for (let i = 0; i < 4; i++) { const ph = (t * 0.7 + i * 0.27) % 1, a = i * 1.9 + 0.6, d = r * (0.45 + (i % 2) * 0.25), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, s = r * 0.1 * Math.sin(ph * Math.PI);
      g.fillStyle = `rgba(255,255,255,${Math.sin(ph * Math.PI)})`; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * 0.25, y); g.lineTo(x, y + s); g.lineTo(x - s * 0.25, y); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x - s, y); g.lineTo(x, y + s * 0.25); g.lineTo(x + s, y); g.lineTo(x, y - s * 0.25); g.closePath(); g.fill(); }
  }
  g.restore();
}
const WI_ANIM = new Set();
let wiLast = 0;
/* 7.4.6: Jede leuchtende Waffe wird weiter mit ~30 Bildern/s neu gemalt, aber verteilt auf alle Bilder des Displays
   und mit Zeitbudget – vorher wurden alle sichtbaren Waffen im selben Bild gemalt (bei vielen Mythischen ein Ruckler) */
function wiLoop(ts) {
  wiLast = ts || performance.now();
  const t0 = performance.now(), play = typeof state !== 'undefined' && state === 'play';
  for (const c of WI_ANIM) {
    if (!c.isConnected) { WI_ANIM.delete(c); continue; }
    if (play || !cvVisible(c) || wiLast - (c._wiT || 0) < 31) continue;
    if (performance.now() - t0 > 2.5) break;
    c._wiT = wiLast;
    WI_ANIM.delete(c); WI_ANIM.add(c); // ans Ende – die anderen kommen im nächsten Bild zuerst dran
    const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
    drawWeaponIcon(g, c.width, c.height, c.dataset.wt, +c.dataset.wr, c.dataset.we || null, time, { miss: c.closest('.miss') });
  }
  if (WI_ANIM.size) requestAnimationFrame(wiLoop);
}
const _gz_paintCanvases = paintCanvases;
// 7.4.6: Beim Scrollen hereinkommende Waffen nicht alle im selben Bild malen, sondern mit Zeitbudget nacheinander
const WI_QUEUE = new Set();
function wiQueueRun() {
  const t0 = performance.now();
  for (const c of WI_QUEUE) {
    WI_QUEUE.delete(c);
    if (c.isConnected && c.parentElement) paintCanvases(c.parentElement, true);
    if (performance.now() - t0 > 4) break;
  }
  if (WI_QUEUE.size) requestAnimationFrame(wiQueueRun);
}
const WI_LAZY = typeof IntersectionObserver === 'function' ? new IntersectionObserver(ents => {
  const was = WI_QUEUE.size;
  for (const en of ents) { if (!en.isIntersecting) continue; const c = en.target; WI_LAZY.unobserve(c); WI_QUEUE.add(c); }
  if (!was && WI_QUEUE.size) requestAnimationFrame(wiQueueRun);
}, { rootMargin: '400px' }) : null;
paintCanvases = function (root, skipChests) {
  // viele Waffen (z. B. nach „Alles freischalten“): nur die ersten sofort zeichnen, den Rest beim Scrollen
  let later = [];
  if (WI_LAZY && root && root.querySelectorAll) {
    const all = root.querySelectorAll('canvas.wcv');
    if (all.length > 40) { later = [...all].slice(24); for (const c of later) c.classList.remove('wcv'); }
  }
  try { paintCanvasesNow(root, skipChests); } finally { for (const c of later) { c.classList.add('wcv'); WI_LAZY.observe(c); } }
};
function paintCanvasesNow(root, skipChests) {
  // 7.1: Waffen nicht doppelt zeichnen (der alte Zeichner wird gleich überschrieben)
  const wc = root && root.querySelectorAll ? [...root.querySelectorAll('canvas.wcv')] : [];
  for (const c of wc) c.classList.remove('wcv');
  try { _gz_paintCanvases(root, skipChests); } finally { for (const c of wc) c.classList.add('wcv'); }
  root.querySelectorAll('canvas.wcv').forEach(c => {
    if (!WTYPES[c.dataset.wt]) return;
    const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
    drawWeaponIcon(g, c.width, c.height, c.dataset.wt, +c.dataset.wr, c.dataset.we || null, time, { miss: c.closest('.miss') });
    if (c.width >= 64 && +c.dataset.wr >= 2 && !c.closest('.miss')) { const was = WI_ANIM.size; WI_ANIM.add(c); if (!was) requestAnimationFrame(wiLoop); }
  });
};

/* ---------- 2) Ahnen-Segen: Animation bei legendären & mythischen Funden ---------- */
const BLESS_Q = [];
let blessOn = false;
function celebrate(entry) {
  if (BLESS_Q.length >= 4) { BLESS_Q[BLESS_Q.length - 1].more = (BLESS_Q[BLESS_Q.length - 1].more || 0) + 1; return; }
  BLESS_Q.push(entry); setTimeout(blessPump, 650);
}
function blessBlocked() {
  return blessOn || (typeof state !== 'undefined' && state === 'play') || document.querySelector('.reelOv') || (typeof slotBusy !== 'undefined' && slotBusy);
}
function blessPump() {
  if (!BLESS_Q.length) return;
  if (blessBlocked()) { setTimeout(blessPump, 300); return; }
  blessShow(BLESS_Q.shift());
}
function blessSound(rar) {
  if (!save.sound || !actx) return;
  try {
    const notes = rar >= 4 ? [392, 523, 659, 784, 1047, 1319] : [440, 554, 659, 880, 1109];
    notes.forEach((f, i) => { const t = actx.currentTime + i * 0.085, o = actx.createOscillator(), g = actx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.55); });
  } catch (e) { /* ignore */ }
}
function blessShow(E) {
  blessOn = true;
  const rar = E.rar, R_ = RARITY[rar], rgb = hexRgb(R_.col);
  const ov = document.createElement('div'); ov.className = 'blessOv r' + rar;
  const name = E.name || (E.kind === 'outfit' ? OUTFIT[E.id].name : weaponName(E.item));
  const sub = E.sub ? E.sub : E.kind === 'outfit' ? `${R_.name}es Outfit` : `${R_.name}e Waffe · ${WTYPES[E.item.type].cls}`;
  ov.innerHTML = `<canvas width="540" height="960"></canvas><div class="blessTxt"><b style="color:${R_.col}">${rar >= 4 ? 'MYTHISCH!' : 'LEGENDÄR!'}</b><span>${name}</span><small>${sub}${E.more ? ` · +${E.more} weitere` : ''}</small></div><div class="blessHint">Tippen zum Fortfahren</div>`;
  document.getElementById('wrap').appendChild(ov);
  const cv = ov.querySelector('canvas'), g = cv.getContext('2d');
  let sprite;
  if (E.sprite) sprite = E.sprite;
  else if (E.kind === 'outfit') { sprite = document.createElement('canvas'); sprite.width = sprite.height = 240; drawDwarf(sprite.getContext('2d'), 120, 160, 1, 4.6, OUTFIT[E.id], { t: 0, weapon: equippedItem().type, metal: RARITY[equippedItem().rar].metal }); }
  else sprite = wiSprite(E.item.type, rar, E.item.elem);
  const P = [];
  const burst = (n, sp) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.4 + Math.random()); P.push({ x: 270, y: 430, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, life: 1.4 + Math.random() * 1.2, max: 2.6, s: 3 + Math.random() * 5, sq: Math.random() < 0.55, col: Math.random() < 0.3 ? '255,255,255' : Math.random() < 0.5 ? rgb : hexRgb(rar >= 5 ? '#d8fffb' : rar >= 4 ? '#ff9ad0' : '#fff0a0'), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12 }); } };
  blessSound(rar); if (navigator.vibrate) try { navigator.vibrate([40, 30, 80]); } catch (e) { /* ignore */ }
  const t0 = performance.now(); let last = t0, burst2 = false, done = false;
  burst(110, 520);
  const close = () => { if (done) return; done = true; ov.classList.add('out'); setTimeout(() => { ov.remove(); blessOn = false; blessPump(); }, 320); };
  ov.onclick = () => { if (performance.now() - t0 > 450) close(); };
  const step = now => {
    if (done && !ov.isConnected) return;
    const t = (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000); last = now;
    g.clearRect(0, 0, 540, 960);
    // Farbblitz & Hintergrund
    const fl = Math.max(0, 1 - t * 2.2);
    g.fillStyle = `rgba(${rgb},${0.25 + fl * 0.55})`; g.fillRect(0, 0, 540, 960);
    const vg = g.createRadialGradient(270, 430, 40, 270, 430, 620); vg.addColorStop(0, `rgba(${rgb},.35)`); vg.addColorStop(1, 'rgba(0,0,0,.75)'); g.fillStyle = vg; g.fillRect(0, 0, 540, 960);
    // Strahlen
    g.save(); g.translate(270, 430); g.rotate(t * 0.5); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) { const a = i * TAU / 16; g.fillStyle = `rgba(${rgb},${0.13 * Math.min(1, t * 3)})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - 0.08) * 800, Math.sin(a - 0.08) * 800); g.lineTo(Math.cos(a + 0.08) * 800, Math.sin(a + 0.08) * 800); g.closePath(); g.fill(); }
    g.restore();
    // Druckwellen-Ringe
    for (let k = 0; k < 3; k++) { const rt = t - k * 0.18; if (rt <= 0 || rt > 1.2) continue; g.strokeStyle = `rgba(${rgb},${1 - rt / 1.2})`; g.lineWidth = 10 * (1 - rt / 1.2) + 2; g.beginPath(); g.arc(270, 430, 40 + rt * 420, 0, TAU); g.stroke(); }
    // Gegenstand springt dem Spieler entgegen: klein → groß mit Überschwingen, schwankt & dreht sich
    const k1 = Math.min(1, t / 0.55), ease = 1 - Math.pow(1 - k1, 3), over = t < 0.9 ? Math.sin(Math.min(1, t / 0.9) * Math.PI) * 0.28 : 0;
    const sc = 0.15 + ease * 1.25 + over, wob = Math.sin(t * 7) * Math.max(0, 0.6 - t * 0.4) + Math.sin(t * 2) * 0.06;
    const fy = 430 + Math.sin(t * 2.2) * 8 - (1 - ease) * 60;
    g.save(); g.translate(270, fy); g.rotate(wob); g.scale(sc, sc);
    g.shadowColor = R_.col; g.shadowBlur = 40; g.drawImage(sprite, -150, -150, 300, 300); g.shadowBlur = 0;
    g.restore();
    if (t > 0.5 && !burst2) { burst2 = true; burst(70, 380); }
    // Partikel (eckige Pixel & Funken) mit Schwerkraft
    for (let i = P.length - 1; i >= 0; i--) {
      const q = P[i]; q.life -= dt; if (q.life <= 0) { P.splice(i, 1); continue; }
      q.vy += 260 * dt; q.vx *= 0.985; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt;
      const a = Math.min(1, q.life / 0.6);
      g.fillStyle = `rgba(${q.col},${a})`;
      if (q.sq) { g.save(); g.translate(q.x, q.y); g.rotate(q.rot); g.fillRect(-q.s / 2, -q.s / 2, q.s, q.s); g.restore(); }
      else { g.beginPath(); g.arc(q.x, q.y, q.s * 0.5, 0, TAU); g.fill(); }
    }
    if (t > 3.2) close();
    if (!done || ov.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
/* Auslöser: jede legendäre oder mythische Waffe, die ins Lager kommt */
const _gz_addToInv = addToInv;
addToInv = function (item) {
  const r = _gz_addToInv(item);
  if (item && item.rar >= 3) celebrate({ kind: 'weapon', item: Object.assign({}, item), rar: item.rar });
  return r;
};
/* … und jedes neue legendäre/mythische Outfit */
const _gz_applyLoot = applyLoot;
applyLoot = function (list) {
  const fresh = list.filter(l => l.k === 'outfit' && OUTFIT[l.id] && !save.outfits.includes(l.id) && OUTFIT[l.id].rar >= 3);
  const r = _gz_applyLoot(list);
  fresh.forEach(l => celebrate({ kind: 'outfit', id: l.id, rar: OUTFIT[l.id].rar }));
  return r;
};
slotApply = function (loot) {
  const plain = loot.filter(l => l.k !== 'weapon' && l.k !== 'outfit');
  if (plain.length) applyLoot(plain);
  for (const l of loot) {
    if (l.k === 'outfit' && !save.outfits.includes(l.id)) { save.outfits.push(l.id); ST().outfitsFound++; if (OUTFIT[l.id].rar >= 3) celebrate({ kind: 'outfit', id: l.id, rar: OUTFIT[l.id].rar }); }
    if (l.k === 'weapon') addToInv(l.item);
  }
  ST().slotSpins = (ST().slotSpins || 0) + 1;
  persist();
};

/* ---------- 3) Glücksspiel: Gewinne direkt im Automaten, kein Fenster ---------- */
let slotLastRes = null;
function slotChip(l) {
  if (l.k === 'outfit') { const o = OUTFIT[l.id]; return `<span class="swChip r${o.rar}" style="--rc:${RARITY[o.rar].col}"><canvas class="ocv" width="56" height="56" data-o="${o.id}"></canvas><b>${o.name}</b><button class="btn green mini" data-wearo="${o.id}">Anziehen</button></span>`; }
  if (l.k === 'weapon') return `<span class="swChip r${l.item.rar}" style="--rc:${RARITY[l.item.rar].col}">${weaponCanvas(l.item, 56)}<b>${weaponName(l.item)}</b><button class="btn green mini" data-eqw="${l.item.uid}">Ausrüsten</button></span>`;
  return `<span class="swChip cur"><span class="lic">${CUR[l.k].ic}</span><b>+${fmt(l.n)}</b><small>${CUR[l.k].name}</small></span>`;
}
function slotResHtml() {
  const R_ = slotLastRes;
  if (!R_) return '<div class="smWin empty"><span class="small">Gewinne erscheinen hier.</span></div>';
  return `<div class="smWin${R_.big ? ' big' : ''}${R_.loot.length ? '' : ' none'}">${R_.loot.length ? R_.loot.map(slotChip).join('') : '<span class="small">Kein Gewinn – versuch es nochmal!</span>'}</div>`;
}
const _gz_renderSlots = renderSlots;
renderSlots = function () {
  _gz_renderSlots();
  const btns = $('pageBody').querySelector('.smBtns'); if (!btns) return;
  btns.insertAdjacentHTML('beforebegin', slotResHtml());
  if (slotLastRes) { const m = $('smMsg'); if (m) m.innerHTML = slotLastRes.msg; }
  slotWireChips();
};
function slotWireChips() {
  const PB = $('pageBody');
  PB.querySelectorAll('.smWin [data-eqw]').forEach(b => b.onclick = () => { save.equip = +b.dataset.eqw; persist(); sfx('buy'); b.textContent = 'Ausgerüstet'; b.disabled = true; updateMenu(); });
  PB.querySelectorAll('.smWin [data-wearo]').forEach(b => b.onclick = () => { save.outfit = b.dataset.wearo; persist(); sfx('buy'); b.textContent = 'Angezogen'; b.disabled = true; updateMenu(); });
}
slotResult = function (R_) {
  slotLastRes = R_;
  if (R_.big) sfx('level'); else if (R_.loot.length) sfx('loot'); else sfx('click');
  if (curTab !== 'slots') return;
  const PB = $('pageBody'), st = PB.scrollTop;
  renderPage(); PB.scrollTop = st;
  const mc = PB.querySelector('.slotMachine'); if (mc) { mc.classList.toggle('win', R_.loot.length > 0); mc.classList.toggle('jack', R_.big); }
};
/* Walzen-Anfangszustand nach dem Neuzeichnen = letztes Ergebnis */

/* ---------- 4) Truhen: Premium unter die normalen, Level-Truhen nicht kaufbar ---------- */
const _gz_renderChests = renderChests;
renderChests = function () {
  _gz_renderChests();
  const PB = $('pageBody'), secs = [...PB.querySelectorAll('.sec')];
  const premSec = secs.find(s => /Premium-Truhen/.test(s.textContent)), premGrid = PB.querySelector('.premGrid');
  const shopSec = secs.find(s => /Truhen-Händler/.test(s.textContent));
  const shopGrid = shopSec && shopSec.nextElementSibling;
  if (premSec && premGrid && shopGrid) { shopGrid.after(premSec); premSec.after(premGrid); }
  // Level-Truhen: nur aus Bosskämpfen
  PB.querySelectorAll('[data-buy]').forEach(b => {
    const id = +b.dataset.buy; if (id < 11) return;
    const tag = document.createElement('div'); tag.className = 'chDrop'; tag.textContent = '{skull} Nur von Bossen';
    b.replaceWith(tag);
  });
  const chSec = secs.find(s => /Level-Truhen/.test(s.textContent));
  if (chSec && chSec.nextElementSibling && chSec.nextElementSibling.classList.contains('hint')) chSec.nextElementSibling.textContent = 'Level-Truhen kann man nicht kaufen – Champions und Endbosse des jeweiligen Levels lassen sie fallen.';
};

/* ---------- 5) Waffenlager: Seltenheits-Rauten auf den Kacheln ---------- */
const _gz_armTile = armTile;
armTile = function (g) {
  const it = g[0], el = it.elem ? `<i class="elb e-${it.elem}">${ELEM[it.elem].ic}</i>` : '';
  return _gz_armTile(g).replace('<b style=', `<i class="rpips">${'<u></u>'.repeat(it.rar + 1)}</i>${el}<b style=`);
};

wiSprite.n = 0;
